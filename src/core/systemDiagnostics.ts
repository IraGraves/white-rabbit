/**
 * @file systemDiagnostics.ts
 * @description Zero-overhead live runtime diagnostics bridge between Simulation and the
 * Settings -> System debug monitor (RAM, estimated VRAM, FPS/frame time, CPU/GPU submit ms,
 * draw calls, triangles, textures/geometries, S2 terrain tiles, Earth HD tiles, and active
 * streaming/background processes). Profiling only activates while the System tab is open in prod.
 */

import type { HdrRuntimeStatus } from './hdrPipeline';

export interface S2BodyDiagnostic {
  id: string;
  visible: number;
  loaded: number;
  activeReq: number;
  queuedReq: number;
}

export interface EarthHdDiagnostic {
  activeMode: string;
  targetZ: number;
  cached: number;
  visible: number;
  inFlight: number;
  pendingBuilds: number;
}

export interface CameraContextDiagnostic {
  focus: string;
  altitudeKm: number | null;
  latDeg: number | null;
  lonDeg: number | null;
  distAU: number;
  distLy: number;
  fovDeg: number;
  simDate: string;
  summary: string;
}

export interface RuntimeErrorEntry {
  time: string;
  message: string;
}

export interface ActiveProcessDiagnostic {
  label: string;
  detail: string;
  kind: 'download' | 'stream' | 'render' | 'cpu';
}

export interface SystemDiagnosticsSnapshot {
  timestamp: string;
  fps: number;
  frameAvgMs: number;
  frameP95Ms: number;
  cpuUpdateAvgMs: number;
  gpuSubmitAvgMs: number;
  drawCalls: number;
  triangles: number;
  points: number;
  lines: number;
  textures: number;
  geometries: number;
  programs: number;
  heapUsedMB: number | null;
  heapTotalMB: number | null;
  heapLimitMB: number | null;
  deviceRamGB: number | null;
  estimatedVramMB: number;
  s2: {
    visible: number;
    loaded: number;
    activeReq: number;
    queuedReq: number;
    bodies: S2BodyDiagnostic[];
  };
  earthHd: EarthHdDiagnostic;
  stars: {
    visible: number;
    total: number;
    skyTilesLoaded: number;
    skyTilesLoading: number;
    octreeLoaded: number;
    octreeLoading: number;
  };
  galaxies: {
    loadedChunks: number;
    loadingCount: number;
    visible: number;
  };
  activeProcesses: ActiveProcessDiagnostic[];
  topSubsystems: Array<{ name: string; ms: number }>;
  cameraContext: CameraContextDiagnostic;
  activeLayers: string[];
  buildHash: string;
  buildTime: string;
  hdr: HdrRuntimeStatus;
  errorCount: number;
  recentErrors: RuntimeErrorEntry[];
}

declare const __APP_BUILD_HASH__: string | undefined;
declare const __APP_BUILD_TIME__: string | undefined;

export function getAppBuildInfo(): { hash: string; builtAt: string } {
  const hash = typeof __APP_BUILD_HASH__ === 'string' && __APP_BUILD_HASH__ ? __APP_BUILD_HASH__ : 'dev';
  const builtAt = typeof __APP_BUILD_TIME__ === 'string' && __APP_BUILD_TIME__ ? __APP_BUILD_TIME__ : '';
  return { hash, builtAt };
}

const MAX_RECENT_ERRORS = 10;
const recentRuntimeErrors: RuntimeErrorEntry[] = [];
let errorListenersInstalled = false;

function recordRuntimeError(message: string): void {
  const clean = String(message || 'Unknown error').slice(0, 220);
  recentRuntimeErrors.push({
    time: new Date().toISOString().slice(11, 19),
    message: clean,
  });
  if (recentRuntimeErrors.length > MAX_RECENT_ERRORS) {
    recentRuntimeErrors.shift();
  }
}

export function ensureRuntimeErrorCapture(): void {
  if (errorListenersInstalled || typeof window === 'undefined') return;
  errorListenersInstalled = true;
  window.addEventListener('error', (ev) => {
    const msg = ev.message || (ev.error instanceof Error ? ev.error.message : 'Script error');
    recordRuntimeError(msg);
  });
  window.addEventListener('unhandledrejection', (ev) => {
    const reason = ev.reason;
    const msg =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
          ? reason
          : 'Unhandled promise rejection';
    recordRuntimeError(msg);
  });
}

export function getRecentRuntimeErrors(): RuntimeErrorEntry[] {
  return recentRuntimeErrors.slice(-MAX_RECENT_ERRORS);
}

export interface SystemDiagnosticsProvider {
  getSnapshot: () => SystemDiagnosticsSnapshot;
  setProfilingActive: (active: boolean) => void;
}

let activeProvider: SystemDiagnosticsProvider | null = null;

export function registerSystemDiagnosticsProvider(
  provider: SystemDiagnosticsProvider | null
): void {
  activeProvider = provider;
}

export function getLiveSystemDiagnostics(): SystemDiagnosticsSnapshot | null {
  return activeProvider ? activeProvider.getSnapshot() : null;
}

export function setSystemDiagnosticsProfiling(active: boolean): void {
  activeProvider?.setProfilingActive(active);
}
