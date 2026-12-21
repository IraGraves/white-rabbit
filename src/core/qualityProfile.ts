/**
 * @file qualityProfile.ts
 * @description Adaptive Graphics Quality & Integrated-GPU Performance Profile.
 *
 * Automatically detects integrated / mobile / software GPUs via WebGL UNMASKED_RENDERER_WEBGL
 * and tunes WebGL render resolution budget, S2 tile SSE/cache limits, bicubic filtering, and
 * Earth cloud shader cost so low-power & ultrawide integrated-GPU machines stay smooth (30-60 FPS)
 * while discrete GPUs run at full Ultra fidelity. Users can override live anytime in Settings.
 */
import type * as THREE from 'three';

export type GraphicsQualityMode = 'auto' | 'performance' | 'balanced' | 'ultra';
export type ResolvedQualityTier = 'performance' | 'balanced' | 'ultra';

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

let currentMode: GraphicsQualityMode = readStoredMode();
let resolutionScaleOverride: number | null = readStoredResolutionScale();
let idleSuperResEnabled: boolean = readStoredIdleSuperRes();
let detectedTier: ResolvedQualityTier = 'ultra';
let detectedGpuName = 'WebGL2';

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
  if (/swiftshader|llvmpipe|software|microsoft basic render/i.test(s)) {
    return 'performance';
  }
  if (typeof deviceMemoryGB === 'number' && deviceMemoryGB > 0 && deviceMemoryGB <= 4) {
    return 'performance';
  }

  // Discrete desktop / workstation GPUs -> Ultra
  const isDiscreteNvidia = /\b(rtx|gtx|titan|quadro|tesla|l40|a100|a6000|a4000)\b/i.test(s);
  const isDiscreteAmd = /\b(rx\s*[4-9]\d{2,3}|r9\s|r7\s|pro\s*w|firepro|vega\s*(56|64)|radeon\s*vii)\b/i.test(s);
  const isDiscreteIntel = /\barc\s*[ab]\d{3}\b/i.test(s);
  const isAppleProMax = /\bapple\s+m[1-9]\s+(pro|max|ultra)\b/i.test(s);
  if (isDiscreteNvidia || isDiscreteAmd || isDiscreteIntel || isAppleProMax) {
    return 'ultra';
  }

  // Integrated / mobile GPUs (generic "AMD Radeon(TM) Graphics", Intel UHD/Iris, Mali, Adreno, Apple GPU)
  const isIntegrated =
    /\b(intel|uhd|iris|hd graphics|radeon|vega\s*[3-9]|vega\s*1[01]|mali|adreno|powervr|apple gpu|apple m[1-9])\b/i.test(
      s
    );
  if (isIntegrated) {
    // Strong mid-range iGPUs (Apple M-series base, Radeon 680M/780M/890M, Iris Xe) on standard displays -> Balanced
    const isStrongIgpu = /\b(apple\s+m[1-9]|iris\s*xe|780m|880m|890m|680m)\b/i.test(s);
    if (isStrongIgpu && viewportPixels <= 2_600_000) {
      return 'balanced';
    }
    // Generic integrated GPU driving a huge ultrawide/4K display (>2.4M px) -> Performance
    return viewportPixels > 2_400_000 ? 'performance' : 'balanced';
  }

  return 'ultra';
}

export function detectHardwareQuality(renderer: THREE.WebGLRenderer): ResolvedQualityTier {
  const gl = renderer.getContext();
  let gpu = 'WebGL2';
  if (gl) {
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      gpu = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || 'WebGL2');
    }
  }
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
