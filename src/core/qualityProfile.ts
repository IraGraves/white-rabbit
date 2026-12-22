/**
 * @file qualityProfile.ts
 * @description Adaptive Graphics Quality & Integrated-GPU Performance Profile.
 *
 * Automatically detects integrated / mobile / software GPUs via WebGL UNMASKED_RENDERER_WEBGL
 * and tunes WebGL render resolution budget, S2 tile SSE/cache limits, bicubic filtering, and
 * Earth cloud shader cost so low-power & ultrawide integrated-GPU machines stay smooth (30-60 FPS)
 * while discrete GPUs run at full Ultra fidelity. Users can override live anytime in Settings.
 */
import { inspectRendererBackend, type AppRenderer } from './rendererTypes';

export type GraphicsQualityMode = 'auto' | 'performance' | 'balanced' | 'ultra';
export type ResolvedQualityTier = 'performance' | 'balanced' | 'ultra';
export type DrsTargetFps = 0 | 30 | 45 | 60;

export interface DrsRuntimeState {
  enabled: boolean;
  targetFps: DrsTargetFps;
  currentScale: number;
  motionLodActive: boolean;
  cameraMoving: boolean;
  idleSuperResActive: boolean;
  smoothedFps: number;
}

export interface QualityTierSettings {
  tier: ResolvedQualityTier;
  /** Maximum WebGL framebuffer pixels (CSS UI remains 100% native crisp DOM). */
  maxRenderPixels: number;
  /** Maximum DPR cap before pixel-budget clamping. */
  maxDpr: number;
  /** S2 terrain Screen-Space Error threshold (higher = fewer tiles & lower VRAM). */
  s2SseThreshold: number;
  /** S2 LRU tile cache size cap. */
  s2MaxCacheSize: number;
  /** S2 color bicubic de-blocking smoothness (0 = fast 1-tap bilinear, 2 = full cubic). */
  s2ColorSmoothness: number;
  /** Skip 4-tap bicubic + 3D Perlin wisps on Earth's 8K cloud deck to save fragment fillrate. */
  fastEarthClouds: boolean;
}

const TIER_PRESETS: Record<ResolvedQualityTier, QualityTierSettings> = {
  performance: {
    tier: 'performance',
    maxRenderPixels: 1_550_000,
    maxDpr: 1.0,
    s2SseThreshold: 50,
    s2MaxCacheSize: 240,
    s2ColorSmoothness: 0.0,
    fastEarthClouds: true,
  },
  balanced: {
    tier: 'balanced',
    maxRenderPixels: 2_500_000,
    maxDpr: 1.5,
    s2SseThreshold: 44,
    s2MaxCacheSize: 420,
    s2ColorSmoothness: 1.0,
    fastEarthClouds: false,
  },
  ultra: {
    tier: 'ultra',
    maxRenderPixels: 9_000_000,
    maxDpr: 2.0,
    s2SseThreshold: 38,
    s2MaxCacheSize: 800,
    s2ColorSmoothness: 2.0,
    fastEarthClouds: false,
  },
};

export const QUALITY_CHANGE_EVENT = 'whiterabbit:quality-changed';
const STORAGE_KEY = 'whiterabbit_graphics_quality';
const RES_SCALE_STORAGE_KEY = 'whiterabbit_resolution_scale';
const IDLE_SUPERRES_STORAGE_KEY = 'whiterabbit_idle_superres';
const DRS_TARGET_STORAGE_KEY = 'whiterabbit_drs_target_fps';

let currentMode: GraphicsQualityMode = readStoredMode();
let resolutionScaleOverride: number | null = readStoredResolutionScale();
let idleSuperResEnabled: boolean = readStoredIdleSuperRes();
let drsTargetFpsOverride: DrsTargetFps | null = readStoredDrsTargetFps();
let drsAutoDefaultFps: DrsTargetFps = 0;
let drsScale = 1.0;
let drsSmoothedFrameMs = 16.67;
let drsLastStepMs = 0;
let drsLastDropMs = 0;
let runtimeCameraMoving = false;
let runtimeIdleSuperResActive = false;
let detectedTier: ResolvedQualityTier = 'ultra';
let detectedGpuName = 'WebGL2';

function readStoredDrsTargetFps(): DrsTargetFps | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRS_TARGET_STORAGE_KEY);
    if (raw === null) return null;
    const n = Number(raw);
    if (n === 0 || n === 30 || n === 45 || n === 60) return n;
  } catch {
    // ignore storage errors
  }
  return null;
}

function readStoredResolutionScale(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RES_SCALE_STORAGE_KEY);
    if (!raw || raw === 'auto') return null;
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 0.5 && num <= 1.0) {
      return Number(num.toFixed(2));
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function readStoredIdleSuperRes(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(IDLE_SUPERRES_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

function readStoredMode(): GraphicsQualityMode {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'auto' || raw === 'performance' || raw === 'balanced' || raw === 'ultra') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

/**
 * Classifies GPU renderer string into a sensible automatic default tier.
 * Conservative: discrete desktop GPUs stay on 'ultra'; integrated / software / mobile GPUs
 * scale to 'balanced' or 'performance' (especially on >2.5M-pixel ultrawide/4K monitors).
 */
export function classifyGpuRenderer(
  gpuName: string,
  viewportPixels: number = 1920 * 1080,
  deviceMemoryGB?: number
): ResolvedQualityTier {
  const s = gpuName.toLowerCase();

  // Software renderers or very low RAM devices -> Performance
  if (/swiftshader|llvmpipe|software|microsoft basic render|\bwarp\b/i.test(s)) {
    return 'performance';
  }
  if (typeof deviceMemoryGB === 'number' && deviceMemoryGB > 0 && deviceMemoryGB <= 4) {
    return 'performance';
  }

  // Discrete desktop / workstation GPUs (WebGL model strings + WebGPU anonymized architectures) -> Ultra
  const isDiscreteNvidia =
    /\b(rtx|gtx|titan|quadro|tesla|l40|a100|a6000|a4000|nvidia\s+(blackwell|ada|ampere|turing|pascal|hopper|volta))\b/i.test(
      s
    );
  const isDiscreteAmd =
    /\b(rx\s*[4-9]\d{2,3}|r9\s|r7\s|pro\s*w|firepro|vega\s*(56|64)|radeon\s*vii|rdna-?4)\b/i.test(s);
  const isDiscreteIntel = /\barc\s*[ab]\d{3}\b/i.test(s);
  const isAppleProMax = /\bapple\s+m[1-9]\s+(pro|max|ultra)\b/i.test(s);
  if (isDiscreteNvidia || isDiscreteAmd || isDiscreteIntel || isAppleProMax) {
    return 'ultra';
  }

  // WebGPU anonymized AMD RDNA-3 / RDNA-3.5 (covers both Radeon 780M/890M iGPUs and RX 7000):
  // Classify as 'balanced' so 45 FPS DRS is enabled automatically (fast RX cards stay at 100% while
  // integrated 780M/890M smoothly downscale under load) without forcing MSAA off.
  if (/\bamd\s+rdna-?3(\.5)?\b/i.test(s)) {
    return 'balanced';
  }

  // Integrated / mobile GPUs (WebGL strings + WebGPU anonymized strings like "AMD RDNA-2", "AMD GCN-5",
  // "INTEL GEN-12", "INTEL XE", "QUALCOMM", "ARM", "APPLE")
  const isIntegrated =
    /\b(intel|uhd|iris|hd graphics|radeon|vega\s*[3-9]|vega\s*1[01]|amd\s+(rdna-?[12]|gcn|vega)|mali|adreno|powervr|qualcomm|arm|apple(\s+gpu|\s+m[1-9]|\s+common)?)\b/i.test(
      s
    );
  if (isIntegrated) {
    // Strong mid-range iGPUs (Apple M-series base, Radeon 680M/780M/890M, Iris Xe) on standard displays -> Balanced
    const isStrongIgpu = /\b(apple\s+m[1-9]|iris\s*xe|intel\s+xe|780m|880m|890m|680m)\b/i.test(s);
    if (isStrongIgpu && viewportPixels <= 2_600_000) {
      return 'balanced';
    }
    // Integrated GPU driving a huge ultrawide/4K display (>2.4M px) -> Performance
    return viewportPixels > 2_400_000 ? 'performance' : 'balanced';
  }

  return 'ultra';
}

/**
 * Decides whether hardware 4x MSAA should be allocated on the WebGPU/WebGL canvas.
 * On bandwidth-limited integrated GPUs driving ultrawide/4K displays (`performance` tier),
 * 4x MSAA on an internal HalfFloat + Depth32F render target consumes >200 MB/pass of shared RAM
 * bandwidth, crippling even idle frame rates. Disabling MSAA unless the user explicitly chose Ultra
 * yields a 2.5x-3.5x FPS boost with zero tone-mapping quality loss.
 */
export function shouldEnableCanvasAntialias(detectedPreTier: ResolvedQualityTier): boolean {
  if (currentMode === 'ultra') return true;
  if (currentMode === 'performance') return false;
  return detectedPreTier !== 'performance';
}

export function detectHardwareQuality(renderer: AppRenderer): ResolvedQualityTier {
  const backendInfo = inspectRendererBackend(renderer);
  const gpu = backendInfo.gpuName || backendInfo.backendName;
  detectedGpuName = gpu;
  const vpPx =
    typeof window !== 'undefined'
      ? Math.max(1, window.innerWidth) * Math.max(1, window.innerHeight)
      : 1920 * 1080;
  const mem =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined;
  detectedTier = classifyGpuRenderer(gpu, vpPx, mem);
  // Auto-enable 45 FPS Dynamic Resolution Scaling on integrated / low-power GPUs unless user chose otherwise
  drsAutoDefaultFps = detectedTier === 'ultra' ? 0 : 45;
  return detectedTier;
}

export function getGraphicsQualityMode(): GraphicsQualityMode {
  return currentMode;
}

export function getDetectedQualityTier(): ResolvedQualityTier {
  return detectedTier;
}

export function getDetectedGpuName(): string {
  return detectedGpuName;
}

export function getResolvedQualityTier(): ResolvedQualityTier {
  return currentMode === 'auto' ? detectedTier : currentMode;
}

export function getActiveQualitySettings(): QualityTierSettings {
  return TIER_PRESETS[getResolvedQualityTier()];
}

export function setGraphicsQualityMode(mode: GraphicsQualityMode): void {
  if (currentMode === mode) return;
  currentMode = mode;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent(QUALITY_CHANGE_EVENT, {
        detail: { mode, resolved: getResolvedQualityTier() },
      })
    );
  }
}

export function getResolutionScaleOverride(): number | null {
  return resolutionScaleOverride;
}

export function setResolutionScaleOverride(scale: number | null): void {
  const next =
    scale === null
      ? null
      : Number(Math.max(0.5, Math.min(1.0, scale)).toFixed(2));
  if (resolutionScaleOverride === next) return;
  resolutionScaleOverride = next;
  if (typeof window !== 'undefined') {
    try {
      if (next === null) {
        window.localStorage.removeItem(RES_SCALE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(RES_SCALE_STORAGE_KEY, String(next));
      }
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent(QUALITY_CHANGE_EVENT, {
        detail: { mode: currentMode, resolved: getResolvedQualityTier(), resolutionScale: next },
      })
    );
  }
}

export function isIdleSuperResEnabled(): boolean {
  return idleSuperResEnabled;
}

export function setIdleSuperResEnabled(enabled: boolean): void {
  const next = Boolean(enabled);
  if (idleSuperResEnabled === next) return;
  idleSuperResEnabled = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(IDLE_SUPERRES_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent(QUALITY_CHANGE_EVENT, {
        detail: { mode: currentMode, resolved: getResolvedQualityTier(), idleSuperRes: next },
      })
    );
  }
}

export function getDrsTargetFps(): DrsTargetFps {
  return drsTargetFpsOverride !== null ? drsTargetFpsOverride : drsAutoDefaultFps;
}

export function isDrsActive(): boolean {
  return getDrsTargetFps() > 0 && resolutionScaleOverride === null;
}

export function setDrsTargetFps(target: DrsTargetFps): void {
  drsTargetFpsOverride = target;
  // Selecting an explicit DRS target clears any fixed manual resolution lock so DRS takes control immediately
  if (target > 0 && resolutionScaleOverride !== null) {
    resolutionScaleOverride = null;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(RES_SCALE_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    }
  }
  if (target === 0) {
    drsScale = 1.0;
  }
  drsLastStepMs = 0;
  drsLastDropMs = 0;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DRS_TARGET_STORAGE_KEY, String(target));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent(QUALITY_CHANGE_EVENT, {
        detail: { mode: currentMode, resolved: getResolvedQualityTier(), drsTargetFps: target },
      })
    );
  }
}

export function resetDrsRuntime(initialScale = 1.0): void {
  drsScale = Math.max(0.5, Math.min(1.0, Math.round(initialScale * 20) / 20));
  drsSmoothedFrameMs = 16.67;
  drsLastStepMs = 0;
  drsLastDropMs = 0;
  runtimeCameraMoving = false;
  runtimeIdleSuperResActive = false;
}

export function setRuntimeMotionState(moving: boolean, idleSuperResActive: boolean): void {
  runtimeCameraMoving = moving;
  runtimeIdleSuperResActive = idleSuperResActive;
}

/**
 * Motion-Adaptive Shader LOD: true while the camera is actively moving on non-Ultra tiers or
 * whenever DRS has stepped down below 85% — temporarily simplifies cloud relief, atmosphere
 * raymarch steps, and S2 bicubic/SSE streaming, snapping right back to full quality at rest.
 */
export function isMotionLodActive(): boolean {
  if (!runtimeCameraMoving || runtimeIdleSuperResActive) return false;
  if (getResolvedQualityTier() !== 'ultra') return true;
  return isDrsActive() && drsScale <= 0.85;
}

/**
 * Advances the FPS-driven Dynamic Resolution Scaling (DRS) controller by one frame.
 * Uses quantized 5% steps, asymmetric hysteresis (quick drop / patient rise), and cooldowns
 * so WebGPU swapchain / HDR render targets never oscillate or reallocate rapidly.
 */
export function stepDrsController(
  frameDeltaMs: number,
  nowMs: number,
  isMoving: boolean
): number {
  // Ignore tab-background or zero-delta spikes so EMA stays trustworthy
  if (Number.isFinite(frameDeltaMs) && frameDeltaMs >= 2 && frameDeltaMs <= 250) {
    const alpha = isMoving ? 0.14 : 0.08;
    drsSmoothedFrameMs = drsSmoothedFrameMs * (1 - alpha) + frameDeltaMs * alpha;
  }

  if (!isDrsActive()) {
    drsScale = 1.0;
    return 1.0;
  }

  const targetMs = 1000 / getDrsTargetFps();
  const elapsed = drsLastStepMs > 0 ? nowMs - drsLastStepMs : 10000;
  const sinceDrop = drsLastDropMs > 0 ? nowMs - drsLastDropMs : 10000;

  // Responsive drop when frame time exceeds target + 12% hysteresis
  if (drsSmoothedFrameMs > targetMs * 1.12 && drsScale > 0.5 && elapsed >= 350) {
    const stepDown = drsSmoothedFrameMs > targetMs * 1.48 ? 0.1 : 0.05;
    drsScale = Math.max(0.5, Number((Math.round((drsScale - stepDown) * 20) / 20).toFixed(2)));
    drsLastStepMs = nowMs;
    drsLastDropMs = nowMs;
  } else if (drsSmoothedFrameMs <= targetMs * 0.8 && drsScale < 1.0 && elapsed >= 450) {
    // Fast step-up (+10% / 450ms) when GPU has abundant headroom (e.g. 60 Hz VSync at 45 FPS DRS,
    // or flying from a heavy planet surface into a lightweight star system -> 50% to 100% in ~2.2s)
    drsScale = Math.min(1.0, Number((Math.round((drsScale + 0.1) * 20) / 20).toFixed(2)));
    drsLastStepMs = nowMs;
  } else if (
    drsSmoothedFrameMs <= targetMs * 1.03 &&
    drsScale < 1.0 &&
    elapsed >= (sinceDrop < 4500 ? 2200 : 850)
  ) {
    // VSync-ceiling step-up: on 60 Hz monitors with 60 FPS DRS, frametime floors at 16.67 ms
    // (= 1.00 * targetMs) even with ample GPU headroom; probe smoothly upward with post-drop backoff
    drsScale = Math.min(1.0, Number((Math.round((drsScale + 0.05) * 20) / 20).toFixed(2)));
    drsLastStepMs = nowMs;
  }

  return drsScale;
}

export function getDrsRuntimeState(): DrsRuntimeState {
  return {
    enabled: isDrsActive(),
    targetFps: getDrsTargetFps(),
    currentScale: isDrsActive() ? drsScale : 1.0,
    motionLodActive: isMotionLodActive(),
    cameraMoving: runtimeCameraMoving,
    idleSuperResActive: runtimeIdleSuperResActive,
    smoothedFps: drsSmoothedFrameMs > 0.5 ? Math.round(1000 / drsSmoothedFrameMs) : 60,
  };
}

/**
 * Computes the active pixelRatio when FPS-driven DRS is enabled (scaling smoothly between
 * 50% and 100% of native DPR cap), falling back to static preset pixel budgeting when DRS is off.
 */
export function computeDrsPixelRatio(
  cssWidth: number,
  cssHeight: number,
  nativeDpr: number = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
): number {
  if (!isDrsActive()) {
    return computeEffectivePixelRatio(cssWidth, cssHeight, nativeDpr);
  }
  const settings = getActiveQualitySettings();
  const clampedNative = Math.max(nativeDpr, 1);
  const ceilingDpr = Math.min(clampedNative, Math.max(settings.maxDpr, 1.0));
  return Math.max(0.5, Math.min(2.0, Number((ceilingDpr * drsScale).toFixed(3))));
}

/**
 * Computes the effective Three.js pixelRatio for active camera motion, respecting any manual
 * user resolution scale override (50%-100%) or the active quality tier's pixel budget.
 */
export function computeEffectivePixelRatio(
  cssWidth: number,
  cssHeight: number,
  nativeDpr: number = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
): number {
  const settings = getActiveQualitySettings();
  const clampedNative = Math.max(nativeDpr, 1);
  if (resolutionScaleOverride !== null) {
    const manualMax = Math.min(clampedNative, Math.max(settings.maxDpr, 1.0));
    return Math.max(0.5, Math.min(2.0, Number((manualMax * resolutionScaleOverride).toFixed(3))));
  }
  const baseDpr = Math.min(clampedNative, settings.maxDpr);
  const w = Math.max(cssWidth, 1);
  const h = Math.max(cssHeight, 1);
  const rawPixels = w * h * baseDpr * baseDpr;
  if (rawPixels <= settings.maxRenderPixels) {
    return baseDpr;
  }
  const scaled = Math.sqrt(settings.maxRenderPixels / (w * h));
  return Math.max(0.5, Math.min(baseDpr, Number(scaled.toFixed(3))));
}

/**
 * Computes the crisp stationary target pixelRatio for Dynamic Idle Super-Resolution.
 * Promotes ultrawide/4K iGPU screens smoothly to full native 1.0x sharpness (capped safely at ~5.5M px)
 * while the camera is resting, then drops back instantly during interaction.
 */
export function computeIdlePixelRatio(
  cssWidth: number,
  cssHeight: number,
  nativeDpr: number = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
): number {
  const motionDpr = computeEffectivePixelRatio(cssWidth, cssHeight, nativeDpr);
  if (!idleSuperResEnabled) return motionDpr;
  const settings = getActiveQualitySettings();
  const baseDpr = Math.min(Math.max(nativeDpr, 1), settings.maxDpr);
  const w = Math.max(cssWidth, 1);
  const h = Math.max(cssHeight, 1);
  const idleMaxPixels = Math.max(settings.maxRenderPixels * 3.6, 5_500_000);
  const rawPixels = w * h * baseDpr * baseDpr;
  const target =
    rawPixels <= idleMaxPixels
      ? baseDpr
      : Math.max(motionDpr, Math.min(baseDpr, Number(Math.sqrt(idleMaxPixels / (w * h)).toFixed(3))));
  return Math.max(motionDpr, target);
}
