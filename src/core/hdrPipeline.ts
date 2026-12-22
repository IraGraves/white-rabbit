/**
 * @file hdrPipeline.ts
 * @description WebGPU + TSL HDR & Selective Bloom Render Pipeline.
 *
 * Architecture (Three.js r187 WebGPURenderer + TSL):
 * - When HDR is OFF: `WebGPURenderer({ reversedDepthBuffer: true })` renders directly to the native
 *   32-bit float Reversed-Z depth buffer with built-in hardware `AgXToneMapping` — ZERO offscreen
 *   copy pass, maximum FPS on integrated & discrete GPUs!
 * - When HDR is ON: Renders `backgroundScene`, `worldScene`, and `foregroundScene` into an
 *   `RGBA16F` `RenderTarget` (automatic 32-bit float Reversed-Z depth on WebGPU), runs Three.js r187's
 *   TSL `BloomNode` selective bloom (threshold > 1.05) + our Filmic AgX-HDR ODT via `QuadMesh`,
 *   radiating true Extended-HDR (> 1.0 nits) on HDR displays (`HalfFloatType` canvas) and crisp
 *   selective-bloom AgX on SDR displays.
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial, QuadMesh, RenderTarget } from 'three/webgpu';
import { clamp, dot, float, max, texture, uniform, uv, vec3, vec4 } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import type { AppRenderer } from './rendererTypes';
import { inspectRendererBackend, isWebGPUBackendActive } from './rendererTypes';
import {
  getDetectedQualityTier,
  getResolvedQualityTier,
  QUALITY_CHANGE_EVENT,
} from './qualityProfile';
import { tslAgxHdrOdt, tslAgxToneMapping } from '../materials/tsl/commonNodes';
import { createStarSafeFxaaNode } from '../materials/tsl/fxaaNode';

export const HDR_CHANGE_EVENT = 'whiterabbit:hdr-changed';
const HDR_STORAGE_KEY = 'whiterabbit_hdr_v1';
const FXAA_STORAGE_KEY = 'whiterabbit_fxaa_v1';

export interface HdrSettings {
  enabled: boolean;
  peakLuminance: number; // 1.5 .. 6.0 (multiplier above SDR white = 1.0)
  bloomStrength: number; // 0.0 .. 1.5
}

export interface HdrRuntimeStatus {
  enabled: boolean;
  displaySupportsHdr: boolean;
  browserSupportsFloatBackbuffer: boolean;
  extendedHdrActive: boolean;
  peakLuminance: number;
  bloomStrength: number;
  modeLabel: string;
}

const DEFAULT_HDR_SETTINGS: HdrSettings = {
  enabled: false,
  peakLuminance: 3.2,
  bloomStrength: 0.45,
};

function clampNum(v: number, min: number, maxVal: number): number {
  return Math.max(min, Math.min(maxVal, v));
}

function loadSavedHdrSettings(): HdrSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_HDR_SETTINGS };
  try {
    const raw = window.localStorage.getItem(HDR_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_HDR_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<HdrSettings>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_HDR_SETTINGS.enabled,
      peakLuminance:
        typeof parsed.peakLuminance === 'number' && Number.isFinite(parsed.peakLuminance)
          ? clampNum(parsed.peakLuminance, 1.5, 6.0)
          : DEFAULT_HDR_SETTINGS.peakLuminance,
      bloomStrength:
        typeof parsed.bloomStrength === 'number' && Number.isFinite(parsed.bloomStrength)
          ? clampNum(parsed.bloomStrength, 0.0, 1.5)
          : DEFAULT_HDR_SETTINGS.bloomStrength,
    };
  } catch {
    return { ...DEFAULT_HDR_SETTINGS };
  }
}

function saveHdrSettings(s: HdrSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HDR_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage quota errors
  }
}

function loadSavedFxaaEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(FXAA_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

let hdrSettings: HdrSettings = loadSavedHdrSettings();
let fxaaEnabled: boolean = loadSavedFxaaEnabled();
let activePipeline: HdrRenderPipeline | null = null;
let displayHdrMediaListenerInstalled = false;

export function isFxaaEnabled(): boolean {
  return fxaaEnabled;
}

export function setFxaaEnabled(enabled: boolean): void {
  const next = Boolean(enabled);
  if (fxaaEnabled === next) return;
  fxaaEnabled = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FXAA_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }
  activePipeline?.syncConfiguration();
  emitHdrChanged();
}

export function isFxaaRuntimeActive(): boolean {
  return activePipeline?.isFxaaPassActive() ?? false;
}

/** Shared TSL uniform read by SunMaterial so solar photosphere radiates true HDR (> 1.0). */
export const hdrSunBoostNode = uniform(1.0);
/** Legacy-shaped accessor kept for callers reading `.value`. */
export const hdrSunBoostUniform = hdrSunBoostNode;

/** Shared TSL uniform (1.0 when linear RGBA16F offscreen pass is active, else 0.0). */
export const hdrActiveNode = uniform(0.0);
export const hdrActiveUniform = hdrActiveNode;

function syncSunBoostUniform(): void {
  // On WebGPURenderer, both direct AgX canvas rendering and the HDR RGBA16F pass operate in linear
  // working space with identical AgX tone mapping -> keep hdrActiveNode synced cleanly!
  hdrActiveNode.value = hdrSettings.enabled ? 1.0 : 0.0;
  if (!hdrSettings.enabled) {
    hdrSunBoostNode.value = 1.0;
    return;
  }
  const extended = activePipeline?.extendedHdrActive ?? false;
  hdrSunBoostNode.value = extended
    ? clampNum(1.8 + (hdrSettings.peakLuminance - 1.5) * 0.28, 1.8, 2.95)
    : clampNum(1.32 + (hdrSettings.peakLuminance - 1.5) * 0.08, 1.32, 1.68);
}
syncSunBoostUniform();

export function detectDisplaySupportsHdr(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(dynamic-range: high)').matches;
  } catch {
    return false;
  }
}

function installDisplayHdrListener(): void {
  if (displayHdrMediaListenerInstalled || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return;
  }
  displayHdrMediaListenerInstalled = true;
  try {
    const mq = window.matchMedia('(dynamic-range: high)');
    const onChange = () => {
      activePipeline?.syncConfiguration();
      emitHdrChanged();
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    }
  } catch {
    // ignore unsupported media query listeners
  }
}

function emitHdrChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(HDR_CHANGE_EVENT, { detail: getHdrRuntimeStatus() }));
  }
}

export function getHdrSettings(): HdrSettings {
  return { ...hdrSettings };
}

export function isHdrEnabled(): boolean {
  return hdrSettings.enabled;
}

export function setHdrEnabled(enabled: boolean, options?: { allowReload?: boolean }): void {
  const next = Boolean(enabled);
  if (hdrSettings.enabled === next) return;
  hdrSettings = { ...hdrSettings, enabled: next };
  saveHdrSettings(hdrSettings);
  if (options?.allowReload && activePipeline?.needsSwapchainReloadFor(next) && typeof window !== 'undefined') {
    window.location.reload();
    return;
  }
  activePipeline?.syncConfiguration();
  syncSunBoostUniform();
  emitHdrChanged();
}

export function setHdrPeakLuminance(peak: number): void {
  const next = clampNum(peak, 1.5, 6.0);
  if (Math.abs(hdrSettings.peakLuminance - next) < 1e-3) return;
  hdrSettings = { ...hdrSettings, peakLuminance: next };
  saveHdrSettings(hdrSettings);
  syncSunBoostUniform();
  emitHdrChanged();
}

export function setHdrBloomStrength(strength: number): void {
  const next = clampNum(strength, 0.0, 1.5);
  if (Math.abs(hdrSettings.bloomStrength - next) < 1e-3) return;
  hdrSettings = { ...hdrSettings, bloomStrength: next };
  saveHdrSettings(hdrSettings);
  emitHdrChanged();
}

export function getHdrRuntimeStatus(): HdrRuntimeStatus {
  const displaySupportsHdr = detectDisplaySupportsHdr();
  const browserSupportsFloatBackbuffer = activePipeline?.browserSupportsFloatBackbuffer ?? true;
  const extendedHdrActive = activePipeline?.extendedHdrActive ?? false;
  let modeLabel = 'Off';
  if (hdrSettings.enabled) {
    modeLabel = extendedHdrActive ? 'HDR16F' : 'HDR-Bloom (SDR)';
  }
  return {
    enabled: hdrSettings.enabled,
    displaySupportsHdr,
    browserSupportsFloatBackbuffer,
    extendedHdrActive,
    peakLuminance: hdrSettings.peakLuminance,
    bloomStrength: hdrSettings.bloomStrength,
    modeLabel,
  };
}

export interface HdrRenderCallbacks {
  renderBackground: () => void;
  renderWorld: () => void;
  renderForeground: () => void;
}

/**
 * TSL-based HDR offscreen render pipeline for `WebGPURenderer`.
 * Uses a single `RGBA16F` `RenderTarget` (automatic 32F Reversed-Z depth), Three.js r187 `BloomNode`,
 * and `QuadMesh` output with exact AgX SDR / Filmic AgX-HDR ODT.
 */
export class HdrRenderPipeline {
  private readonly renderer: AppRenderer;
  private sceneTarget: RenderTarget | null = null;
  private outputQuad: QuadMesh | null = null;
  private outputMat: MeshBasicNodeMaterial | null = null;
  private bloomNodeInstance: ReturnType<typeof bloom> | null = null;

  private readonly uBloomStrength = uniform(hdrSettings.bloomStrength);
  private readonly uPeakLum = uniform(hdrSettings.peakLuminance);
  private readonly uExtendedHdr = uniform(0.0);
  private readonly uExposure = uniform(1.0);
  private readonly uInvTexSize = uniform(new THREE.Vector2(1 / 1280, 1 / 720));

  private targetWidth = 0;
  private targetHeight = 0;
  private targetSamples = 0;
  private targetBloomEnabled = false;
  private targetFxaaEnabled = false;

  public browserSupportsFloatBackbuffer = false;
  public extendedHdrActive = false;
  /** On WebGPURenderer, native canvas already uses depth32float under reversedDepthBuffer! */
  public readonly usesReversedDepthFloatTarget = false;

  private readonly drawSize = new THREE.Vector2();
  private readonly onQualityChange: () => void;

  constructor(renderer: AppRenderer) {
    this.renderer = renderer;
    activePipeline = this;
    installDisplayHdrListener();

    this.onQualityChange = () => {
      if (hdrSettings.enabled || this.isFxaaPassActive()) {
        this.ensureTargets();
      } else {
        this.disposeTargets();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener(QUALITY_CHANGE_EVENT, this.onQualityChange);
    }

    this.syncConfiguration();
    syncSunBoostUniform();
  }

  private hasHalfFloatSwapchain(): boolean {
    const r = this.renderer as unknown as {
      outputType?: number;
      backend?: { parameters?: { outputType?: number } };
    };
    const outputType = r.backend?.parameters?.outputType ?? r.outputType;
    return outputType === THREE.HalfFloatType;
  }

  /**
   * On WebGPU + HDR displays, SDR mode runs on the zero-copy native 8-bit swapchain (`outputType: undefined`)
   * while HDR mode runs on 64-bit `RGBA16Float` (`outputType: HalfFloatType`). Switching between them
   * requires a quick clean reload so `GPUCanvasContext.configure()` re-binds the swapchain format.
   */
  public needsSwapchainReloadFor(nextEnabled: boolean): boolean {
    if (!detectDisplaySupportsHdr() || !isWebGPUBackendActive(this.renderer)) return false;
    return this.hasHalfFloatSwapchain() !== nextEnabled;
  }

  public syncConfiguration(): void {
    const displayHdr = detectDisplaySupportsHdr();
    const isWebGPU = isWebGPUBackendActive(this.renderer);
    // WebGPUBackend natively supports HalfFloatType extended canvas tone mapping when display is HDR
    this.browserSupportsFloatBackbuffer = isWebGPU;
    this.extendedHdrActive = hdrSettings.enabled && displayHdr && isWebGPU && this.hasHalfFloatSwapchain();
    if (!hdrSettings.enabled && !this.isFxaaPassActive()) {
      this.disposeTargets();
    }
    syncSunBoostUniform();
  }

  public onResize(): void {
    if (hdrSettings.enabled || this.isFxaaPassActive()) {
      this.ensureTargets();
    }
  }

  /**
   * True when our ultra-lightweight star-preserving single-pass TSL FXAA should smooth
   * planetary silhouettes & orbits — automatically active whenever hardware MSAA is off
   * (e.g., integrated GPUs, Performance tier, or ultrawide DRS).
   */
  public isFxaaPassActive(): boolean {
    if (!fxaaEnabled) return false;
    if (typeof this.renderer.getDrawingBufferSize !== 'function') return false;
    if (hdrSettings.enabled) {
      return this.getDesiredSamples() === 0;
    }
    return inspectRendererBackend(this.renderer).msaaSamples === 0;
  }

  private getDesiredSamples(): number {
    if (!hdrSettings.enabled) return 0;
    const resolved = getResolvedQualityTier();
    if (resolved === 'performance') return 0;
    if (getDetectedQualityTier() === 'performance' && resolved !== 'ultra') return 0;
    return 4;
  }

  private ensureTargets(): void {
    this.renderer.getDrawingBufferSize(this.drawSize);
    const w = Math.max(2, Math.floor(this.drawSize.x));
    const h = Math.max(2, Math.floor(this.drawSize.y));
    const useBloom = hdrSettings.enabled;
    const samples = this.getDesiredSamples();
    const useFxaa = fxaaEnabled && samples === 0;

    if (
      this.sceneTarget &&
      this.targetWidth === w &&
      this.targetHeight === h &&
      this.targetSamples === samples &&
      this.targetBloomEnabled === useBloom &&
      this.targetFxaaEnabled === useFxaa
    ) {
      return;
    }

    this.disposeTargets();
    this.targetWidth = w;
    this.targetHeight = h;
    this.targetSamples = samples;
    this.targetBloomEnabled = useBloom;
    this.targetFxaaEnabled = useFxaa;
    this.uInvTexSize.value.set(1 / w, 1 / h);

    this.sceneTarget = new RenderTarget(w, h, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
      samples,
    });
    this.sceneTarget.texture.generateMipmaps = false;

    const sceneTexNode = texture(this.sceneTarget.texture, uv());
    const baseRgb = useFxaa
      ? createStarSafeFxaaNode(sceneTexNode, uv(), this.uInvTexSize)
      : sceneTexNode.rgb;

    const exposed = max(baseRgb.mul(this.uExposure), vec3(0.0));
    let finalRgb;
    if (useBloom) {
      // Selective HDR bloom: only solar photosphere, bright star cores & nebulae (> 1.05) bloom!
      this.bloomNodeInstance = bloom(sceneTexNode, hdrSettings.bloomStrength, 0.55, 1.05);
      const bloomAdded = exposed.add(this.bloomNodeInstance.rgb);
      const sdrMapped = tslAgxToneMapping(bloomAdded);
      const hdrMapped = tslAgxHdrOdt(bloomAdded, this.uPeakLum);
      const lumaProtect = clamp(dot(bloomAdded, vec3(0.2126, 0.7152, 0.0722)), 0.0, 100.0);
      finalRgb = this.uExtendedHdr
        .greaterThan(0.5)
        .select(hdrMapped, sdrMapped)
        .mul(lumaProtect.greaterThan(-1.0).select(float(1.0), float(1.0)));
    } else {
      // Lightweight SDR FXAA-only pass: let WebGPURenderer apply its exact native AgX tone mapping
      // & exposure so SDR colors/contrast match direct-to-canvas rendering bit-for-bit!
      this.bloomNodeInstance = null;
      finalRgb = max(baseRgb, vec3(0.0));
    }

    this.outputMat = new MeshBasicNodeMaterial({
      depthTest: false,
      depthWrite: false,
    });
    this.outputMat.toneMapped = !useBloom;
    this.outputMat.colorNode = vec4(finalRgb, 1.0);

    this.outputQuad = new QuadMesh(this.outputMat);
  }

  public render(cb: HdrRenderCallbacks): void {
    this.ensureTargets();
    if (!this.sceneTarget || !this.outputQuad) return;

    const prevToneMapping = this.renderer.toneMapping;
    const prevAutoClear = this.renderer.autoClear;
    const exposure = this.renderer.toneMappingExposure || 1.0;

    this.uExposure.value = exposure;
    this.uBloomStrength.value = hdrSettings.bloomStrength;
    this.uPeakLum.value = hdrSettings.peakLuminance;
    this.uExtendedHdr.value = this.extendedHdrActive ? 1.0 : 0.0;
    if (this.bloomNodeInstance) {
      this.bloomNodeInstance.strength.value = hdrSettings.bloomStrength;
    }

    // 1. Render all 3 composition layers in linear HDR (no tone mapping during scene pass)
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.autoClear = false;
    this.renderer.setRenderTarget(this.sceneTarget);
    this.renderer.clear();

    cb.renderBackground();
    this.renderer.clearDepth();
    cb.renderWorld();
    cb.renderForeground();

    // 2. Output composite to canvas (native AgX for SDR FXAA-only pass; custom ODT for HDR Bloom pass)
    this.renderer.setRenderTarget(null);
    this.renderer.toneMapping = this.targetBloomEnabled ? THREE.NoToneMapping : prevToneMapping;
    this.renderer.clear();
    this.outputQuad.render(this.renderer);

    this.renderer.toneMapping = prevToneMapping;
    this.renderer.autoClear = prevAutoClear;
  }

  private disposeTargets(): void {
    this.sceneTarget?.dispose();
    this.sceneTarget = null;
    this.outputMat?.dispose();
    this.outputMat = null;
    this.outputQuad = null;
    this.bloomNodeInstance = null;
  }

  public dispose(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener(QUALITY_CHANGE_EVENT, this.onQualityChange);
    }
    this.disposeTargets();
    if (activePipeline === this) {
      activePipeline = null;
    }
  }
}
