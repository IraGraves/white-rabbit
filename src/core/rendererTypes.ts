/**
 * @file rendererTypes.ts
 * @description Unified WebGPURenderer types, backend selection (?backend=webgl / ?backend=webgpu),
 * hardware diagnostics (supporting both WebGPUBackend and WebGLBackend fallback), and frame stats.
 */
import type * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';

export type AppRenderer = WebGPURenderer;

export interface RendererBackendInfo {
  isWebGPU: boolean;
  backendName: 'WebGPU' | 'WebGL2 (TSL)';
  gpuName: string;
  maxTextureSize: number;
  maxAnisotropy: number;
  msaaSamples: number;
  reversedDepthBuffer: boolean;
  logarithmicDepthBuffer: boolean;
}

const BACKEND_STORAGE_KEY = 'whiterabbit_backend_v1';

export type PreferredBackend = 'webgpu' | 'webgl';

/**
 * Reads the persisted backend preference (`webgpu` default, or `webgl` fallback).
 */
export function getPreferredBackend(): PreferredBackend {
  if (typeof window === 'undefined') return 'webgpu';
  try {
    const params = new URLSearchParams(window.location.search);
    const explicit = (params.get('backend') || '').toLowerCase();
    if (explicit === 'webgl' || explicit === 'webgl2') return 'webgl';
    if (explicit === 'webgpu') return 'webgpu';
    const stored = window.localStorage.getItem(BACKEND_STORAGE_KEY);
    if (stored === 'webgl') return 'webgl';
  } catch {
    // ignore storage/URL errors
  }
  return 'webgpu';
}

/**
 * Persists the user's backend choice and reloads the page to re-initialize the renderer canvas.
 */
export function setPreferredBackend(mode: PreferredBackend): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BACKEND_STORAGE_KEY, mode);
    const url = new URL(window.location.href);
    if (url.searchParams.has('backend')) {
      url.searchParams.delete('backend');
      window.location.href = url.toString();
      return;
    }
  } catch {
    // ignore storage/URL errors
  }
  window.location.reload();
}

/**
 * Checks URL query parameters (?backend=webgl | ?backend=webgpu) and localStorage preference
 * to decide if WebGL2 fallback should be forced on WebGPURenderer.
 */
export function shouldForceWebGLBackend(): boolean {
  return getPreferredBackend() === 'webgl';
}

/**
 * Probes whether the browser exposes WebGPU (`navigator.gpu`).
 */
export function hasBrowserWebGPU(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator && Boolean((navigator as { gpu?: unknown }).gpu);
}

/**
 * Lightweight pre-init WebGPU adapter probe so `createScene()` can classify integrated GPUs
 * (e.g. `AMD RDNA-2`, `INTEL GEN-12`) BEFORE constructing `WebGPURenderer` and avoid allocating
 * expensive 4x MSAA buffers on bandwidth-limited ultrawide integrated GPUs.
 */
export async function probeWebGpuAdapterName(): Promise<string | null> {
  if (!hasBrowserWebGPU()) return null;
  try {
    const gpu = (navigator as unknown as {
      gpu?: {
        requestAdapter?: () => Promise<{
          info?: { description?: string; vendor?: string; architecture?: string };
        } | null>;
      };
    }).gpu;
    const adapter = await gpu?.requestAdapter?.();
    const ai = adapter?.info;
    if (!ai) return null;
    const desc = ai.description?.trim();
    if (desc) return desc;
    const vendor = ai.vendor?.trim();
    const arch = ai.architecture?.trim();
    if (vendor || arch) {
      return [vendor, arch].filter(Boolean).join(' ').toUpperCase();
    }
  } catch {
    // ignore WebGPU probe errors
  }
  return null;
}

/**
 * Returns true if the initialized WebGPURenderer is actively using the WebGPU backend
 * (false when running on its automatic WebGL2 fallback backend).
 */
export function isWebGPUBackendActive(renderer: AppRenderer | null | undefined): boolean {
  if (!renderer) return false;
  const backend = (renderer as unknown as { backend?: { isWebGPUBackend?: boolean } }).backend;
  return Boolean(backend?.isWebGPUBackend);
}

/**
 * Safely reads GPU name, max texture size, max anisotropy, and active depth mode
 * from either WebGPUBackend or WebGLBackend without touching raw WebGL calls on WebGPU.
 */
export function inspectRendererBackend(renderer: AppRenderer | null | undefined): RendererBackendInfo {
  const fallback: RendererBackendInfo = {
    isWebGPU: false,
    backendName: 'WebGL2 (TSL)',
    gpuName: 'GPU',
    maxTextureSize: 8192,
    maxAnisotropy: 8,
    msaaSamples: 0,
    reversedDepthBuffer: false,
    logarithmicDepthBuffer: false,
  };
  if (!renderer) return fallback;

  const r = renderer as unknown as {
    backend?: {
      isWebGPUBackend?: boolean;
      isWebGLBackend?: boolean;
      device?: { adapterInfo?: { description?: string; vendor?: string; architecture?: string }; limits?: { maxTextureDimension2D?: number } };
      gl?: WebGL2RenderingContext;
      getMaxAnisotropy?: () => number;
    };
    samples?: number;
    reversedDepthBuffer?: boolean;
    logarithmicDepthBuffer?: boolean;
    getMaxAnisotropy?: () => number;
  };

  const isWebGPU = Boolean(r.backend?.isWebGPUBackend);
  let gpuName = isWebGPU ? 'WebGPU' : 'WebGL2';
  let maxTextureSize = 8192;
  let maxAnisotropy = 8;

  try {
    if (typeof r.getMaxAnisotropy === 'function') {
      maxAnisotropy = r.getMaxAnisotropy();
    } else if (typeof r.backend?.getMaxAnisotropy === 'function') {
      maxAnisotropy = r.backend.getMaxAnisotropy();
    }
  } catch {
    // ignore
  }

  if (isWebGPU) {
    try {
      const dev = r.backend?.device;
      const ai = dev?.adapterInfo;
      const desc = ai?.description?.trim();
      const vendor = ai?.vendor?.trim();
      const arch = ai?.architecture?.trim();
      if (desc) {
        gpuName = desc;
      } else if (vendor || arch) {
        gpuName = [vendor, arch].filter(Boolean).join(' ').toUpperCase();
      }
      if (dev?.limits?.maxTextureDimension2D) {
        maxTextureSize = dev.limits.maxTextureDimension2D;
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const gl = r.backend?.gl;
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          const raw = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL);
          if (typeof raw === 'string' && raw.length > 0) gpuName = raw;
        }
        const texMax = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        if (typeof texMax === 'number' && texMax > 0) maxTextureSize = texMax;
      }
    } catch {
      // ignore
    }
  }

  return {
    isWebGPU,
    backendName: isWebGPU ? 'WebGPU' : 'WebGL2 (TSL)',
    gpuName,
    maxTextureSize,
    maxAnisotropy,
    msaaSamples: typeof r.samples === 'number' ? r.samples : 0,
    reversedDepthBuffer: Boolean(r.reversedDepthBuffer),
    logarithmicDepthBuffer: Boolean(r.logarithmicDepthBuffer),
  };
}

/**
 * Normalized render pass statistics compatible with both WebGPURenderer (drawCalls)
 * and legacy WebGL info objects (calls).
 */
export function readRenderPassInfo(renderer: AppRenderer): {
  calls: number;
  triangles: number;
  points: number;
  lines: number;
} {
  const renderInfo = (renderer.info as unknown as {
    render?: {
      drawCalls?: number;
      calls?: number;
      triangles?: number;
      points?: number;
      lines?: number;
    };
  })?.render;
  return {
    calls: renderInfo?.drawCalls ?? renderInfo?.calls ?? 0,
    triangles: renderInfo?.triangles ?? 0,
    points: renderInfo?.points ?? 0,
    lines: renderInfo?.lines ?? 0,
  };
}

/**
 * Helper to pass `AppRenderer` to APIs typed against `THREE.WebGLRenderer` (such as KTX2Loader.detectSupport).
 */
export function asThreeRenderer(renderer: AppRenderer): THREE.WebGLRenderer {
  return renderer as unknown as THREE.WebGLRenderer;
}
