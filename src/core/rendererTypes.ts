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
  reversedDepthBuffer: boolean;
  logarithmicDepthBuffer: boolean;
}

/**
 * Checks URL query parameters (?backend=webgl | ?backend=webgpu) to decide if
 * WebGL2 fallback should be forced on WebGPURenderer.
 */
export function shouldForceWebGLBackend(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const explicit = (params.get('backend') || '').toLowerCase();
    if (explicit === 'webgl' || explicit === 'webgl2') return true;
    if (explicit === 'webgpu') return false;
  } catch {
    // ignore URL parsing errors
  }
  return false;
}

/**
 * Probes whether the browser exposes WebGPU (`navigator.gpu`).
 */
export function hasBrowserWebGPU(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator && Boolean((navigator as { gpu?: unknown }).gpu);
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
