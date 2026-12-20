import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { S2PlanetId } from '../../../../src/config/tilesetUrls';
import type { S2Tileset } from '../../../../src/core/tiles/S2Tileset';
import { TILE_STATE, type S2Tile } from '../../../../src/core/tiles/S2Tile';
import type { Viewer } from './Viewer';

export interface S2TileSummaryEntry {
  id: string;
  zoom: number;
  isVirtual: boolean;
  state: number;
  visible: boolean;
  refined: boolean;
}

export interface S2TileSummary {
  frame: number;
  camera: {
    latDeg: number;
    lonDeg: number;
    altitudeMeters: number;
    terrainHeightMeters: number | null;
    distFromCenter: number;
    meanRadius: number;
  };
  scheduler: {
    active: number;
    queued: number;
    onScreenActive: number;
    onScreenQueued: number;
  };
  stats: S2Tileset['stats'];
  visibleByZoom: Record<number, number>;
  loadedByZoom: Record<number, number>;
  loadingByZoom: Record<number, number>;
  failedByZoom: Record<number, number>;
  minVisibleZoom: number | null;
  maxVisibleZoom: number | null;
  visibleVirtualCount: number;
  loadingTileIds: string[];
  visibleTiles: S2TileSummaryEntry[];
}

export interface S2DebugApi {
  viewer: Viewer;
  tileset: S2Tileset;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  getCameraInfo: () => S2TileSummary['camera'];
  setCameraLatLonAlt: (
    latDeg: number,
    lonDeg: number,
    altMeters: number,
    tiltDeg?: number,
    headingDeg?: number
  ) => S2TileSummary['camera'];
  setAltitude: (altMeters: number) => S2TileSummary['camera'];
  panDeg: (dLatDeg: number, dLonDeg: number) => S2TileSummary['camera'];
  setSunAngles: (azimuthDeg: number, elevationDeg: number) => void;
  setDebug: (patch: Partial<S2Tileset['debug']>) => void;
  setShading: (patch: Partial<S2Tileset['shading']>) => void;
  setVirtualLanding: (patch: Partial<S2Tileset['virtualLanding']>) => void;
  loadPlanet: (planetId: S2PlanetId) => void;
  getTileSummary: () => S2TileSummary;
  waitUntilSettled: (
    timeoutMs?: number,
    onScreenOnly?: boolean
  ) => Promise<{
    settled: boolean;
    elapsedMs: number;
    summary: S2TileSummary;
  }>;
  benchmarkPan: (
    steps?: number,
    stepLonDeg?: number,
    settleTimeoutMs?: number
  ) => Promise<
    Array<{
      step: number;
      lonDeg: number;
      immediateMinZoom: number | null;
      immediateMaxZoom: number | null;
      immediateOnScreenLoading: number;
      settled: boolean;
      onScreenSettleMs: number;
      finalVisibleByZoom: Record<number, number>;
    }>
  >;
}

declare global {
  interface Window {
    __s2Debug?: S2DebugApi;
  }
}

/**
 * Converts geographic (latDeg, lonDeg) into GLTF Y-up unit direction:
 * ECEF(x, y, z) = (cosLat*cosLon, cosLat*sinLon, sinLat)
 * GLTF(x, y, z) = (ECEF.x, ECEF.z, -ECEF.y)
 */
function latLonToGltfDir(latDeg: number, lonDeg: number): THREE.Vector3 {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  const cosLat = Math.cos(lat);
  const ex = cosLat * Math.cos(lon);
  const ey = cosLat * Math.sin(lon);
  const ez = Math.sin(lat);
  return new THREE.Vector3(ex, ez, -ey).normalize();
}

function gltfDirToLatLon(dir: THREE.Vector3): { latDeg: number; lonDeg: number } {
  const n = dir.clone().normalize();
  const ex = n.x;
  const ey = -n.z;
  const ez = n.y;
  const latDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(ez, -1, 1)));
  const lonDeg = THREE.MathUtils.radToDeg(Math.atan2(ey, ex));
  return { latDeg, lonDeg };
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

export function attachS2DebugApi(
  viewer: Viewer,
  initialTileset: S2Tileset,
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls
): S2DebugApi {
  const getTileset = (): S2Tileset => viewer.getTileset() ?? initialTileset;

  const getCameraInfo = (): S2TileSummary['camera'] => {
    const tileset = getTileset();
    const distFromCenter = camera.position.length();
    const dir = camera.position.clone().normalize();
    const { latDeg, lonDeg } = gltfDirToLatLon(dir);
    const localEllipsoidR = dir.clone().multiply(tileset.ellipsoidRadii).length();
    const approxAlt = Math.max(0, distFromCenter - localEllipsoidR);
    const terrainHeightMeters = tileset.sampleSurfaceHeightMeters(dir, approxAlt);
    const surfaceR = localEllipsoidR + (terrainHeightMeters ?? 0);
    return {
      latDeg: Number(latDeg.toFixed(4)),
      lonDeg: Number(lonDeg.toFixed(4)),
      altitudeMeters: Math.round(distFromCenter - surfaceR),
      terrainHeightMeters:
        terrainHeightMeters !== null ? Number(terrainHeightMeters.toFixed(2)) : null,
      distFromCenter: Math.round(distFromCenter),
      meanRadius: Math.round(tileset.meanRadius),
    };
  };

  const setCameraLatLonAlt = (
    latDeg: number,
    lonDeg: number,
    altMeters: number,
    tiltDeg: number = 0,
    headingDeg: number = 0
  ) => {
    const tileset = getTileset();
    const dir = latLonToGltfDir(latDeg, lonDeg);
    const localEllipsoidR = dir.clone().multiply(tileset.ellipsoidRadii).length();
    const terrainH = tileset.sampleSurfaceHeightMeters(dir, Math.max(0, altMeters)) ?? 0;
    const surfacePoint = dir.clone().multiplyScalar(localEllipsoidR + terrainH);

    if (Math.abs(tiltDeg) < 0.05) {
      viewer.setFocusMode(true);
      controls.target.set(0, 0, 0);
      camera.position.copy(dir).multiplyScalar(localEllipsoidR + terrainH + Math.max(5, altMeters));
    } else {
      // Oblique view looking at the surface point from a tilted approach vector
      viewer.setFocusMode(false);
      const upRef = Math.abs(dir.y) > 0.98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const east = new THREE.Vector3().crossVectors(upRef, dir).normalize();
      const north = new THREE.Vector3().crossVectors(dir, east).normalize();
      const head = THREE.MathUtils.degToRad(headingDeg);
      const horiz = east
        .clone()
        .multiplyScalar(Math.sin(head))
        .addScaledVector(north, Math.cos(head))
        .normalize();
      const tilt = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(tiltDeg, 0, 82));
      const offsetDir = dir
        .clone()
        .multiplyScalar(Math.cos(tilt))
        .addScaledVector(horiz, Math.sin(tilt))
        .normalize();
      controls.target.copy(surfacePoint);
      camera.position.copy(surfacePoint).addScaledVector(offsetDir, Math.max(5, altMeters));
      camera.up.copy(dir);
    }

    const prevDamping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = prevDamping;
    tileset.update();
    return getCameraInfo();
  };

  const setAltitude = (altMeters: number) => {
    const { latDeg, lonDeg } = gltfDirToLatLon(camera.position);
    return setCameraLatLonAlt(latDeg, lonDeg, altMeters);
  };

  const panDeg = (dLatDeg: number, dLonDeg: number) => {
    const info = getCameraInfo();
    const nextLat = THREE.MathUtils.clamp(info.latDeg + dLatDeg, -89.5, 89.5);
    const nextLon = info.lonDeg + dLonDeg;
    return setCameraLatLonAlt(nextLat, nextLon, Math.max(10, info.altitudeMeters));
  };

  const setSunAngles = (azimuthDeg: number, elevationDeg: number) => {
    const tileset = getTileset();
    const dir = latLonToGltfDir(elevationDeg, azimuthDeg);
    if (viewer.dirLight) {
      viewer.dirLight.position.copy(dir).multiplyScalar(100);
    }
    tileset.sunDirection.copy(dir);
  };

  const getTileSummary = (): S2TileSummary => {
    const tileset = getTileset();
    const visibleByZoom: Record<number, number> = {};
    const loadedByZoom: Record<number, number> = {};
    const loadingByZoom: Record<number, number> = {};
    const failedByZoom: Record<number, number> = {};
    const loadingTileIds: string[] = [];
    const visibleTiles: S2TileSummaryEntry[] = [];
    let minVisibleZoom: number | null = null;
    let maxVisibleZoom: number | null = null;
    let visibleVirtualCount = 0;

    const visit = (tile: S2Tile) => {
      const z = tile.zoom;
      if (tile.state === TILE_STATE.LOADED) {
        loadedByZoom[z] = (loadedByZoom[z] ?? 0) + 1;
      } else if (tile.state === TILE_STATE.LOADING) {
        loadingByZoom[z] = (loadingByZoom[z] ?? 0) + 1;
        loadingTileIds.push(tile.id);
      } else if (tile.state === TILE_STATE.FAILED) {
        failedByZoom[z] = (failedByZoom[z] ?? 0) + 1;
      }

      const isVisible = !!(tile.sceneObject && tile.sceneObject.visible);
      if (isVisible) {
        visibleByZoom[z] = (visibleByZoom[z] ?? 0) + 1;
        if (minVisibleZoom === null || z < minVisibleZoom) minVisibleZoom = z;
        if (maxVisibleZoom === null || z > maxVisibleZoom) maxVisibleZoom = z;
        if (tile.isVirtual) visibleVirtualCount++;
        visibleTiles.push({
          id: tile.id,
          zoom: z,
          isVirtual: tile.isVirtual,
          state: tile.state,
          visible: true,
          refined: tile.isCurrentlyRefined,
        });
      }

      for (const child of tile.children) {
        visit(child);
      }
    };

    for (const root of tileset.rootTiles) {
      visit(root);
    }

    return {
      frame: tileset.frameCount,
      camera: getCameraInfo(),
      scheduler: { ...tileset.scheduler.stats },
      stats: { ...tileset.stats },
      visibleByZoom,
      loadedByZoom,
      loadingByZoom,
      failedByZoom,
      minVisibleZoom,
      maxVisibleZoom,
      visibleVirtualCount,
      loadingTileIds,
      visibleTiles,
    };
  };

  const waitUntilSettled = async (timeoutMs: number = 5000, onScreenOnly: boolean = false) => {
    const t0 = performance.now();
    let stableFrames = 0;
    while (performance.now() - t0 < timeoutMs) {
      await nextFrame();
      const tileset = getTileset();
      const s = tileset.scheduler.stats;
      const pending = onScreenOnly
        ? s.onScreenActive + s.onScreenQueued
        : s.active + s.queued;
      if (pending === 0 && tileset.rootTiles.length === 6) {
        stableFrames++;
        if (stableFrames >= 3) {
          return {
            settled: true,
            elapsedMs: Math.round(performance.now() - t0),
            summary: getTileSummary(),
          };
        }
      } else {
        stableFrames = 0;
      }
    }
    return {
      settled: false,
      elapsedMs: Math.round(performance.now() - t0),
      summary: getTileSummary(),
    };
  };

  const benchmarkPan = async (
    steps: number = 6,
    stepLonDeg: number = 1.5,
    settleTimeoutMs: number = 3000
  ) => {
    const results = [];
    for (let i = 1; i <= steps; i++) {
      const cam = panDeg(0, stepLonDeg);
      await nextFrame();
      const immediate = getTileSummary();
      const res = await waitUntilSettled(settleTimeoutMs, true);
      results.push({
        step: i,
        lonDeg: cam.lonDeg,
        immediateMinZoom: immediate.minVisibleZoom,
        immediateMaxZoom: immediate.maxVisibleZoom,
        immediateOnScreenLoading:
          immediate.scheduler.onScreenActive + immediate.scheduler.onScreenQueued,
        settled: res.settled,
        onScreenSettleMs: res.elapsedMs,
        finalVisibleByZoom: res.summary.visibleByZoom,
      });
    }
    return results;
  };

  const api: S2DebugApi = {
    viewer,
    tileset: initialTileset,
    camera,
    controls,
    getCameraInfo,
    setCameraLatLonAlt,
    setAltitude,
    panDeg,
    setSunAngles,
    setDebug: (patch) => Object.assign(getTileset().debug, patch),
    setShading: (patch) => Object.assign(getTileset().shading, patch),
    setVirtualLanding: (patch) => Object.assign(getTileset().virtualLanding, patch),
    loadPlanet: (planetId) => viewer.loadPlanet(planetId),
    getTileSummary,
    waitUntilSettled,
    benchmarkPan,
  };

  window.__s2Debug = api;

  // Dev-only MCP bridge: stripped completely from production builds
  if (import.meta.env.DEV) {
    void import('../../../../src/api/mcpClientBridge').then(({ attachMcpClientBridge }) => {
      attachMcpClientBridge('s2-viewer', {
    s2_status: () => getTileSummary(),
    s2_set_camera: async (args) => {
      if (typeof args.dLatDeg === 'number' || typeof args.dLonDeg === 'number') {
        panDeg(Number(args.dLatDeg) || 0, Number(args.dLonDeg) || 0);
      } else if (
        typeof args.latDeg === 'number' &&
        typeof args.lonDeg === 'number' &&
        typeof args.altMeters === 'number'
      ) {
        setCameraLatLonAlt(
          args.latDeg,
          args.lonDeg,
          args.altMeters,
          typeof args.tiltDeg === 'number' ? args.tiltDeg : 0,
          typeof args.headingDeg === 'number' ? args.headingDeg : 0
        );
      } else if (typeof args.altMeters === 'number') {
        setAltitude(args.altMeters);
      }
      if (args.waitForSettle !== false) {
        const res = await waitUntilSettled(
          typeof args.timeoutMs === 'number' ? args.timeoutMs : 4000,
          Boolean(args.onScreenOnly)
        );
        return res;
      }
      return { settled: false, elapsedMs: 0, summary: getTileSummary() };
    },
    s2_set_sun: (args) => {
      setSunAngles(Number(args.azimuthDeg) || 45, Number(args.elevationDeg) || 20);
      return { sunDirection: getTileset().sunDirection.toArray() };
    },
    s2_set_options: (args) => {
      const tileset = getTileset();
      if (args.debug && typeof args.debug === 'object') {
        Object.assign(tileset.debug, args.debug);
      }
      if (args.shading && typeof args.shading === 'object') {
        Object.assign(tileset.shading, args.shading);
      }
      if (args.virtualLanding && typeof args.virtualLanding === 'object') {
        Object.assign(tileset.virtualLanding, args.virtualLanding);
      }
      if (typeof args.maxScreenSpaceError === 'number') {
        tileset.maxScreenSpaceError = args.maxScreenSpaceError;
      }
      tileset.update();
      return {
        debug: { ...tileset.debug },
        shading: { ...tileset.shading },
        virtualLanding: { ...tileset.virtualLanding },
        maxScreenSpaceError: tileset.maxScreenSpaceError,
      };
    },
    s2_inspect_tile: (args) => {
      const tileset = getTileset();
      const face = Number(args.face);
      const zoom = Number(args.zoom);
      const x = Number(args.x);
      const y = Number(args.y);
      const found = tileset.findTile(face, zoom, x, y);
      if (found.tile) {
        return { found: true, status: tileset.getTileStatus(found.tile) };
      }
      return {
        found: false,
        reason: found.reason,
        closest: found.closest ? tileset.getTileStatus(found.closest) : null,
      };
    },
    s2_benchmark_pan: async (args) => {
      const steps = typeof args.steps === 'number' ? Math.max(1, Math.min(20, args.steps)) : 6;
      const stepLonDeg = typeof args.stepLonDeg === 'number' ? args.stepLonDeg : 1.5;
      const timeoutMs = typeof args.timeoutMs === 'number' ? args.timeoutMs : 3000;
      const rows = await benchmarkPan(steps, stepLonDeg, timeoutMs);
      return { steps, stepLonDeg, rows };
    },
    capture_canvas: () => {
      viewer.renderNow();
      const canvas = viewer.renderer.domElement;
      const dataUrl = canvas.toDataURL('image/png');
      return {
        width: canvas.width,
        height: canvas.height,
        mimeType: 'image/png',
        base64: dataUrl.replace(/^data:image\/png;base64,/, ''),
      };
    },
      });
    });
  }

  // Optional URL-driven camera/lighting/HUD/benchmark controls for reproducible testing & inspection:
  // Examples:
  //   ?lat=10&lon=10&alt=180000&sunAz=35&sunEl=18&hud=1
  //   ?lat=10&lon=10&alt=250&tilt=60&heading=45&sunAz=35&sunEl=18
  //   ?lat=10&lon=10&alt=180000&bench=pan:6:1.5
  const params = new URLSearchParams(window.location.search);
  const parseNum = (key: string): number | null => {
    const raw = params.get(key);
    if (raw === null || raw.trim() === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };

  const latParam = parseNum('lat');
  const lonParam = parseNum('lon');
  const altParam = parseNum('alt');
  const tiltParam = parseNum('tilt') ?? 0;
  const headingParam = parseNum('heading') ?? 0;
  const sunAzParam = parseNum('sunAz');
  const sunElParam = parseNum('sunEl');
  const benchParam = params.get('bench');
  const showHud = params.get('hud') === '1' || !!benchParam;

  if (params.get('colorByLevel') === '1') initialTileset.debug.colorByLevel = true;
  if (params.get('wireframe') === '1') initialTileset.debug.wireframe = true;
  if (sunAzParam !== null && sunElParam !== null) {
    setSunAngles(sunAzParam, sunElParam);
  }

  let hudEl: HTMLPreElement | null = null;
  let lastBenchResult: unknown = null;
  if (showHud) {
    hudEl = document.createElement('pre');
    hudEl.id = 's2-debug-hud';
    Object.assign(hudEl.style, {
      position: 'fixed',
      left: '10px',
      bottom: '10px',
      maxWidth: '460px',
      maxHeight: '45vh',
      overflow: 'auto',
      margin: '0',
      padding: '8px 10px',
      background: 'rgba(10, 12, 16, 0.82)',
      color: '#d8f3dc',
      fontFamily: 'ui-monospace, Consolas, monospace',
      fontSize: '11px',
      lineHeight: '1.35',
      border: '1px solid rgba(255,255,255,0.16)',
      borderRadius: '6px',
      zIndex: '9999',
      pointerEvents: 'auto',
      whiteSpace: 'pre-wrap',
    });
    document.body.appendChild(hudEl);

    const refreshHud = () => {
      if (!hudEl) return;
      const s = getTileSummary();
      const compact: Record<string, unknown> = {
        frame: s.frame,
        camera: s.camera,
        scheduler: s.scheduler,
        visibleByZoom: s.visibleByZoom,
        loadingByZoom: s.loadingByZoom,
        minMaxZoom: [s.minVisibleZoom, s.maxVisibleZoom],
        virtualVisible: s.visibleVirtualCount,
        loadedTotal: s.stats.loaded,
      };
      if (lastBenchResult !== null) {
        compact.benchmark = lastBenchResult;
      }
      hudEl.textContent = JSON.stringify(compact, null, 2);
    };
    window.setInterval(refreshHud, 250);
  }

  const applyUrlCameraAndBench = async () => {
    if (latParam !== null && lonParam !== null && altParam !== null) {
      setCameraLatLonAlt(latParam, lonParam, altParam, tiltParam, headingParam);
      // After real L6 DEM loads under camera, snap once more to exact terrain-relative altitude
      await waitUntilSettled(4000);
      setCameraLatLonAlt(latParam, lonParam, altParam, tiltParam, headingParam);
      await waitUntilSettled(2500);
    } else if (altParam !== null) {
      setAltitude(altParam);
      await waitUntilSettled(4000);
    }

    if (benchParam && benchParam.startsWith('pan')) {
      const parts = benchParam.split(':');
      const steps = parts[1] ? Math.max(1, Number(parts[1]) || 6) : 6;
      const stepDeg = parts[2] ? Number(parts[2]) || 1.5 : 1.5;
      lastBenchResult = { status: 'running', steps, stepDeg };
      const rows = await benchmarkPan(steps, stepDeg, 3000);
      lastBenchResult = { status: 'done', steps, stepDeg, rows };
      console.log('[S2Debug Benchmark Pan]', JSON.stringify(rows));
    }
  };

  if (latParam !== null || altParam !== null || benchParam) {
    const prevOnLoaded = initialTileset.onLoaded;
    initialTileset.onLoaded = (ts) => {
      prevOnLoaded?.(ts);
      void applyUrlCameraAndBench();
    };
  }

  return api;
}
