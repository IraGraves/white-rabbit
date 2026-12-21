/**
 * @file systemDiagnostics.ts
 * @description Zero-overhead live runtime diagnostics bridge between Simulation and the
 * Settings -> System debug monitor (RAM, estimated VRAM, FPS/frame time, CPU/GPU submit ms,
 * draw calls, triangles, textures/geometries, S2 terrain tiles, Earth HD tiles, and active
 * streaming/background processes). Profiling only activates while the System tab is open in prod.
 */

export interface S2BodyDiagnostic {
  id: string;
  visible: number;
  loaded: number;
  activeReq: number;
  queuedReq: number;
}

export interface EarthHdDiagnostic {
  activeMode: string;
  cached: number;
  visible: number;
  inFlight: number;
  pendingBuilds: number;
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
