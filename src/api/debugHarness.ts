import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import {
  getCameraMode,
  setCameraMode,
  toggleCinemaMode,
  type CameraMode,
} from '../features/cameraNavigation';
import {
  focusOnObject,
  getFocusedObject,
  setStationaryFocus,
} from '../features/focusMode';
import { updateMissionTrajectories } from '../features/missions';
import { setCutawayActiveForBody } from '../features/planetaryCutaways';
import {
  flyToSurfaceLatLon,
  setSurfaceLabelsVisibleForBody,
} from '../features/planetaryNomenclature';
import {
  BUILTIN_TOURS,
  getActiveTourState,
  loadAndStartTourById,
  setActiveTourHighlights,
  shareActiveTour,
  startBuiltinTour,
  startCustomTour,
  stepActiveTour,
  stopActiveTour,
  togglePauseActiveTour,
  type TourDefinition,
} from '../features/tourEngine';
import type { TourHighlightSpec } from '../features/tourHighlights';
import { getLocale, setLocale, type LocaleCode } from '../i18n';
import { getRegisteredS2Globes, setTourHeadlamp } from '../systems/lod/S2BodyGlobe';
import { musicSystem } from '../systems/music';
import { updateRelativeOrbits } from '../systems/relativeOrbits';
import type {
  CustomWindow,
  FocusableObject,
  OriginAwareControls,
  PlanetWrapper,
} from '../types';
import {
  updateEarthDisplay,
  updateOrbitColors,
  updateReferencePlane,
} from '../ui/modules/visual/sceneUpdates';
import { windowManager } from '../ui/WindowManager';

export interface SimDebugContext {
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  controls: OriginAwareControls;
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
  shadowLight: THREE.SpotLight | null;
  orbitGroup: THREE.Group;
  relativeOrbitGroup: THREE.Group;
  zodiacSignsGroup: THREE.Group;
  universeGroup: THREE.Group;
  renderNow: () => void;
  getFrameCount: () => number;
  getFps: () => number;
  getPerfSnapshot?: () => Record<string, unknown>;
}

export interface SimDebugCheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

export interface SimDebugApi {
  getTelemetry: () => Record<string, unknown>;
  focusBody: (name: string, distMul?: number) => boolean;
  setCoordinateSystem: (mode: 'Heliocentric' | 'Geocentric' | 'Tychonic' | 'Barycentric') => void;
  runSelfTest: () => Promise<{ passed: number; failed: number; checks: SimDebugCheckResult[] }>;
}

declare global {
  interface Window {
    __simDebug?: SimDebugApi;
  }
}

function nextFrames(n = 2): Promise<void> {
  return new Promise((resolve) => {
    let rem = n;
    const tick = () => {
      if (--rem <= 0) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function findBodyByName(
  planets: PlanetWrapper[],
  name: string
): { target: FocusableObject; radius: number } | null {
  const lower = name.toLowerCase();
  for (const p of planets) {
    if (p.data.name.toLowerCase() === lower) {
      return {
        target: { type: 'planet', mesh: p.mesh, data: p.data },
        radius: p.data.radius,
      };
    }
    if (p.moons) {
      for (const m of p.moons) {
        if (m.data.name.toLowerCase() === lower) {
          return {
            target: { type: 'moon', mesh: m.mesh, data: m.data },
            radius: m.data.radius,
          };
        }
      }
    }
  }
  return null;
}

export function attachSimDebugHarness(ctx: SimDebugContext): SimDebugApi {
  const getTelemetry = () => {
    const s2Globes: Record<string, unknown> = {};
    for (const globe of getRegisteredS2Globes()) {
      const st = globe.getStatus();
      s2Globes[st.planetId] = st;
    }

    const zodiacNonZero = ctx.zodiacSignsGroup.children.filter(
      (c) => c.position.lengthSq() > 1
    ).length;

    const focus = getFocusedObject();
    const focusName = focus?.data && 'name' in focus.data ? focus.data.name : null;

    const perfMem = (
      performance as Performance & {
        memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number };
      }
    ).memory;
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const nav = navEntries[0];
    const resEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    let totalTransfer = 0;
    let totalDecoded = 0;
    const bySize: Array<{ name: string; transferKB: number; decodedKB: number; ms: number }> = [];
    for (let i = 0; i < resEntries.length; i++) {
      const r = resEntries[i];
      totalTransfer += r.transferSize || 0;
      totalDecoded += r.decodedBodySize || 0;
      if ((r.decodedBodySize || r.transferSize || 0) > 40_000 || r.duration > 150) {
        const shortName = r.name.replace(/^https?:\/\/[^/]+/, '');
        bySize.push({
          name: shortName,
          transferKB: Number(((r.transferSize || 0) / 1024).toFixed(1)),
          decodedKB: Number(((r.decodedBodySize || 0) / 1024).toFixed(1)),
          ms: Number(r.duration.toFixed(1)),
        });
      }
    }
    const topLargest = [...bySize]
      .sort((a, b) => (b.decodedKB || b.transferKB) - (a.decodedKB || a.transferKB))
      .slice(0, 12);
    const topSlowest = [...bySize].sort((a, b) => b.ms - a.ms).slice(0, 10);
    const perfSnapshot = ctx.getPerfSnapshot?.() ?? null;
    const renderPasses = (perfSnapshot as { renderPasses?: Record<string, number> } | null)
      ?.renderPasses;

    return {
      frame: ctx.getFrameCount(),
      fps: ctx.getFps(),
      memory: {
        geometries: ctx.renderer.info.memory.geometries,
        textures: ctx.renderer.info.memory.textures,
        programs: ctx.renderer.info.programs?.length ?? 0,
        heapUsedMB: perfMem ? Number((perfMem.usedJSHeapSize / 1048576).toFixed(1)) : null,
        heapTotalMB: perfMem ? Number((perfMem.totalJSHeapSize / 1048576).toFixed(1)) : null,
      },
      render: {
        calls: renderPasses?.totalCalls ?? ctx.renderer.info.render.calls,
        triangles: renderPasses?.totalTriangles ?? ctx.renderer.info.render.triangles,
        points: renderPasses?.totalPoints ?? ctx.renderer.info.render.points,
        lines: renderPasses?.totalLines ?? ctx.renderer.info.render.lines,
        passes: renderPasses ?? null,
      },
      perf: perfSnapshot,
      loading: {
        domContentLoadedMs: nav ? Number(nav.domContentLoadedEventEnd.toFixed(1)) : null,
        loadEventMs: nav ? Number(nav.loadEventEnd.toFixed(1)) : null,
        resourceCount: resEntries.length,
        totalTransferKB: Number((totalTransfer / 1024).toFixed(1)),
        totalDecodedKB: Number((totalDecoded / 1024).toFixed(1)),
        topLargest,
        topSlowest,
      },
      coordinateSystem: config.coordinateSystem,
      referencePlane: config.referencePlane,
      universeRotXDeg: Number(THREE.MathUtils.radToDeg(ctx.universeGroup.rotation.x).toFixed(2)),
      planetScale: Number(config.planetScale.toFixed(4)),
      cameraDistAU: Number(
        ((ctx.controls.getVirtualPosition?.().length() ?? 0) / AU_TO_SCENE).toFixed(2)
      ),
      cameraDistLy: Number(
        (((ctx.controls.getVirtualPosition?.().length() ?? 0) / PARSEC_TO_SCENE) * 3.26156).toFixed(
          4
        )
      ),
      focusTarget: focusName,
      zodiac: { total: ctx.zodiacSignsGroup.children.length, positioned: zodiacNonZero },
      s2Globes,
      music: {
        enabled: config.music.enabled,
        isPlaying: musicSystem.isPlaying,
        track: config.music.currentTrackName,
        src: musicSystem.audio.currentSrc || musicSystem.audio.src,
        paused: musicSystem.audio.paused,
        ended: musicSystem.audio.ended,
        muted: musicSystem.audio.muted,
        volume: musicSystem.audio.volume,
        currentTime: Number(musicSystem.audio.currentTime.toFixed(2)),
        duration: Number.isFinite(musicSystem.audio.duration)
          ? Number(musicSystem.audio.duration.toFixed(2))
          : null,
        readyState: musicSystem.audio.readyState,
        networkState: musicSystem.audio.networkState,
        error: musicSystem.audio.error
          ? { code: musicSystem.audio.error.code, message: musicSystem.audio.error.message }
          : null,
        canPlayOgg: musicSystem.audio.canPlayType('audio/ogg; codecs="vorbis"'),
      },
    };
  };

  const focusBody = (name: string, distMul?: number): boolean => {
    const found = findBodyByName(ctx.planets, name);
    if (!found) return false;
    focusOnObject(found.target, ctx.camera, ctx.controls);
    if (distMul && Number.isFinite(distMul) && distMul > 1.0 && found.target.mesh) {
      const worldPos = new THREE.Vector3();
      found.target.mesh.getWorldPosition(worldPos);
      const effR = found.radius * config.planetScale;
      const vCam = (ctx.controls.getVirtualPosition?.() ?? ctx.camera.position).clone();
      const dir = vCam.sub(worldPos);
      if (dir.lengthSq() < 1e-9) dir.set(0, 0, 1);
      dir.normalize();
      ctx.controls.setVirtualTarget?.(worldPos);
      ctx.controls.setVirtualPosition?.(worldPos.clone().addScaledVector(dir, effR * distMul));
    }
    return true;
  };

  const setCoordinateSystem = (
    mode: 'Heliocentric' | 'Geocentric' | 'Tychonic' | 'Barycentric'
  ) => {
    config.coordinateSystem = mode;
    updateRelativeOrbits(ctx.orbitGroup, ctx.relativeOrbitGroup, ctx.planets, ctx.sun);
    updateMissionTrajectories({} as THREE.Scene, true);
  };

  const runSelfTest = async () => {
    const checks: SimDebugCheckResult[] = [];

    // 1. Reference plane matches initial universeGroup tilt
    const expectedTiltDeg = config.referencePlane === 'Ecliptic' ? -23.44 : 0;
    const actualTiltDeg = THREE.MathUtils.radToDeg(ctx.universeGroup.rotation.x);
    checks.push({
      name: 'referencePlaneInit',
      ok: Math.abs(actualTiltDeg - expectedTiltDeg) < 0.25,
      detail: `plane=${config.referencePlane} rotX=${actualTiltDeg.toFixed(2)}deg`,
    });

    // 2. Orbit color toggle without TypeError
    try {
      const prevColors = config.showPlanetColors;
      config.showPlanetColors = !prevColors;
      updateOrbitColors(ctx.orbitGroup, ctx.relativeOrbitGroup, ctx.planets);
      config.showPlanetColors = prevColors;
      updateOrbitColors(ctx.orbitGroup, ctx.relativeOrbitGroup, ctx.planets);
      checks.push({ name: 'orbitColorToggle', ok: true, detail: 'toggled cleanly' });
    } catch (e) {
      checks.push({ name: 'orbitColorToggle', ok: false, detail: String(e) });
    }

    // 3. Window resize triggers composition & Line2 updates cleanly
    try {
      window.dispatchEvent(new Event('resize'));
      await nextFrames(2);
      checks.push({
        name: 'windowResize',
        ok: true,
        detail: `${window.innerWidth}x${window.innerHeight}`,
      });
    } catch (e) {
      checks.push({ name: 'windowResize', ok: false, detail: String(e) });
    }

    // 4. Coordinate system switch leak & finite shadow light angle check
    const geomBefore = ctx.renderer.info.memory.geometries;
    setCoordinateSystem('Geocentric');
    await nextFrames(4);
    const shadowAngle = ctx.shadowLight ? ctx.shadowLight.angle : 0;
    const finiteShadows = Number.isFinite(shadowAngle) && shadowAngle < 1.5;
    setCoordinateSystem('Heliocentric');
    await nextFrames(4);
    const geomAfter = ctx.renderer.info.memory.geometries;
    const geomDelta = geomAfter - geomBefore;
    checks.push({
      name: 'geocentricSwitchAndShadows',
      ok: finiteShadows && geomDelta <= 4,
      detail: `finiteShadows=${finiteShadows} angle=${shadowAngle.toFixed(4)} geomDelta=${geomDelta}`,
    });

    // 5. Zodiac signs alignment check (once sprites exist)
    const zCount = ctx.zodiacSignsGroup.children.length;
    const zPositioned = ctx.zodiacSignsGroup.children.filter(
      (c) => c.position.lengthSq() > 1
    ).length;
    checks.push({
      name: 'zodiacAlignment',
      ok: zCount === 0 || zPositioned === zCount,
      detail: `positioned=${zPositioned}/${zCount}`,
    });

    // 6. Close focus on Moon activates S2 3D Tiles cleanly (wait up to 3.5s for 2s fly-in animation)
    const prevS2 = config.enableS2Terrain;
    config.enableS2Terrain = true;
    const focused = focusBody('Moon', 4.0);
    const tFocus = performance.now();
    let moonS2: { active?: boolean; loaded?: number } | undefined;
    while (performance.now() - tFocus < 3500) {
      await nextFrames(4);
      const tel = getTelemetry();
      moonS2 = (tel.s2Globes as Record<string, { active?: boolean; loaded?: number }>).moon;
      if (moonS2?.active) break;
    }
    checks.push({
      name: 'moonS2Focus',
      ok: focused && !!moonS2?.active,
      detail: `focused=${focused} active=${moonS2?.active} loaded=${moonS2?.loaded}`,
    });
    config.enableS2Terrain = prevS2;

    const passed = checks.filter((c) => c.ok).length;
    const failed = checks.length - passed;
    return { passed, failed, checks };
  };

  const api: SimDebugApi = {
    getTelemetry,
    focusBody,
    setCoordinateSystem,
    runSelfTest,
  };
  window.__simDebug = api;

  // Dev-only MCP bridge: stripped completely from production builds
  if (import.meta.env.DEV) {
    void import('./mcpClientBridge').then(({ attachMcpClientBridge }) => {
      attachMcpClientBridge('main-sim', {
    sim_telemetry: () => getTelemetry(),
    sim_focus: async (args) => {
      const name = String(args.body || '');
      const simCtrl = (window as unknown as CustomWindow).SimulationControl;
      if (typeof args.planetScale === 'number' && simCtrl) {
        simCtrl.setPlanetScale(args.planetScale);
      }
      const distMul = typeof args.distMul === 'number' ? args.distMul : undefined;
      const ok = focusBody(name, distMul);
      if (ok && args.waitMs) {
        await new Promise((r) => setTimeout(r, Math.min(5000, Number(args.waitMs) || 500)));
      }
      return { ok, telemetry: getTelemetry() };
    },
    sim_set_state: async (args) => {
      const simCtrl = (window as unknown as CustomWindow).SimulationControl;
      if (typeof args.date === 'string' && simCtrl) {
        simCtrl.jumpToDate(args.date, Boolean(args.paused ?? config.stop));
      }
      if (typeof args.paused === 'boolean') {
        config.stop = args.paused;
      }
      if (typeof args.simulationSpeed === 'number') {
        config.simulationSpeed = args.simulationSpeed;
      }
      if (typeof args.planetScale === 'number' && simCtrl) {
        simCtrl.setPlanetScale(args.planetScale);
      }
      if (
        args.coordinateSystem === 'Heliocentric' ||
        args.coordinateSystem === 'Geocentric' ||
        args.coordinateSystem === 'Tychonic' ||
        args.coordinateSystem === 'Barycentric'
      ) {
        setCoordinateSystem(args.coordinateSystem);
      }
      if (args.referencePlane === 'Ecliptic' || args.referencePlane === 'Equatorial') {
        config.referencePlane = args.referencePlane;
        updateReferencePlane(args.referencePlane, ctx.universeGroup);
      }
      if (typeof args.enableS2Terrain === 'boolean') {
        config.enableS2Terrain = args.enableS2Terrain;
      }
      if (typeof args.showPlanetColors === 'boolean') {
        config.showPlanetColors = args.showPlanetColors;
        updateOrbitColors(ctx.orbitGroup, ctx.relativeOrbitGroup, ctx.planets);
      }
      if (typeof args.locale === 'string') {
        await setLocale(args.locale as LocaleCode, false);
      }
      if (args.cameraMode === 'orbit' || args.cameraMode === 'freefly' || args.cameraMode === 'surface') {
        setCameraMode(args.cameraMode as CameraMode);
      }
      if (typeof args.cinemaMode === 'boolean') {
        const curCinema = document.body.classList.contains('cinema-mode');
        if (curCinema !== args.cinemaMode) toggleCinemaMode();
      }
      if (typeof args.stationaryLock === 'boolean') {
        setStationaryFocus(args.stationaryLock, true);
      }
      if (args.cutaway && typeof args.cutaway === 'object') {
        const cut = args.cutaway as { body?: string; enabled?: boolean };
        if (typeof cut.body === 'string' && typeof cut.enabled === 'boolean') {
          setCutawayActiveForBody(cut.body, cut.enabled);
        }
      }
      if (args.earthLayers && typeof args.earthLayers === 'object') {
        const el = args.earthLayers as Record<string, unknown>;
        if (typeof el.clouds === 'boolean') config.earthClouds = el.clouds;
        if (typeof el.liveClouds === 'boolean') config.earthLiveClouds = el.liveClouds;
        if (typeof el.cloudShadows === 'boolean') config.earthCloudShadows = el.cloudShadows;
        if (typeof el.seasons === 'boolean') config.earthSeasons = el.seasons;
        if (typeof el.nightLights === 'boolean') config.earthNightLights = el.nightLights;
        if (typeof el.atmosphere === 'boolean') config.earthAtmosphere = el.atmosphere;
        if (typeof el.borders === 'boolean') config.earthBorders = el.borders;
        if (typeof el.states === 'boolean') config.earthSubNations = el.states;
        if (typeof el.districts === 'boolean') config.earthDistricts = el.districts;
        if (typeof el.flags === 'boolean') config.earthCapitalFlags = el.flags;
        if (typeof el.labels === 'boolean') setSurfaceLabelsVisibleForBody('Earth', el.labels);
        updateEarthDisplay(ctx.planets);
      }
      if (args.windows && typeof args.windows === 'object') {
        for (const [winId, visible] of Object.entries(args.windows as Record<string, unknown>)) {
          if (visible === true) windowManager.showWindow(winId);
          else if (visible === false) windowManager.hideWindow(winId);
        }
      }
      if (typeof args.gamma === 'number' && Number.isFinite(args.gamma)) {
        config.gamma = Math.max(0.2, Math.min(3.5, args.gamma));
        ctx.renderer.toneMappingExposure = config.gamma;
      }
      if (args.headlamp !== undefined) {
        if (typeof args.headlamp === 'boolean') {
          setTourHeadlamp(args.headlamp ? 0.75 : 0);
        } else if (typeof args.headlamp === 'number') {
          setTourHeadlamp(args.headlamp);
        } else if (args.headlamp && typeof args.headlamp === 'object') {
          const hl = args.headlamp as { intensity?: number; color?: string };
          setTourHeadlamp(hl.intensity ?? 0.75, hl.color);
        }
      }
      if (Array.isArray(args.highlights)) {
        setActiveTourHighlights(args.highlights as TourHighlightSpec[]);
      }
      return {
        ...getTelemetry(),
        locale: getLocale(),
        cameraMode: getCameraMode(),
      };
    },
    sim_fly_latlon: async (args) => {
      const bodyName = String(args.body || 'Earth');
      const latDeg = Number(args.latDeg ?? 0);
      const lonDeg = Number(args.lonDeg ?? 0);
      const found = findBodyByName(ctx.planets, bodyName);
      if (!found) {
        return { ok: false, error: `Unknown body "${bodyName}"` };
      }
      config.enableS2Terrain = true;
      focusOnObject(found.target, ctx.camera, ctx.controls);
      await nextFrames(3);

      // Convert altKm -> altMult (in body radii from center) if provided
      let altMult = typeof args.distMul === 'number' && args.distMul > 1.0 ? args.distMul : 1.35;
      if (typeof args.altKm === 'number' && args.altKm >= 0) {
        const globe = getRegisteredS2Globes().find(
          (g) => g.planetId === bodyName.toLowerCase()
        );
        const radiusKm =
          globe ? (globe.getDetailedStats(ctx.camera).meanRadiusMeters as number) / 1000 : 6371;
        altMult = 1.0 + args.altKm / Math.max(radiusKm, 1);
      }

      flyToSurfaceLatLon(
        found.target.mesh,
        found.radius,
        latDeg,
        lonDeg,
        `${bodyName} (${latDeg.toFixed(2)}°, ${lonDeg.toFixed(2)}°)`,
        ctx.camera,
        ctx.controls,
        altMult
      );

      const waitMs = Math.min(8000, Math.max(0, Number(args.waitMs ?? 1200)));
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
      }
      const globe = getRegisteredS2Globes().find(
        (g) => g.planetId === bodyName.toLowerCase()
      );
      return {
        ok: true,
        body: bodyName,
        latDeg,
        lonDeg,
        altMult: Number(altMult.toFixed(5)),
        s2Stats: globe ? globe.getDetailedStats(ctx.camera) : null,
      };
    },
    sim_s2_stats: (args) => {
      const filterBody = typeof args.body === 'string' ? args.body.toLowerCase() : null;
      const globes: Record<string, unknown> = {};
      for (const globe of getRegisteredS2Globes()) {
        if (filterBody && globe.planetId !== filterBody) continue;
        if (!filterBody && !globe.isS2Active()) continue;
        globes[globe.planetId] = globe.getDetailedStats(ctx.camera);
      }
      return {
        cameraNear: ctx.camera.near,
        rotateSpeed: ctx.controls.rotateSpeed ?? null,
        scaleFactor: ctx.controls.scaleFactor ?? null,
        minDistance: ctx.controls.minDistance ?? null,
        planetScale: config.planetScale,
        globes,
      };
    },
    sim_tour_control: async (args) => {
      const act = String(args.action || 'list');
      if (act === 'list') {
        return {
          state: getActiveTourState(),
          tours: BUILTIN_TOURS.map((t) => ({
            id: t.id,
            title: t.title,
            steps: t.steps.length,
          })),
        };
      }
      if (act === 'start') {
        if (args.customTour && typeof args.customTour === 'object') {
          const ok = startCustomTour(args.customTour as TourDefinition);
          return { ok, state: getActiveTourState() };
        }
        const ok = startBuiltinTour(String(args.tourId || ''));
        return { ok, state: getActiveTourState() };
      }
      if (act === 'loadById') {
        const ok = await loadAndStartTourById(String(args.tourId || ''));
        return { ok, state: getActiveTourState() };
      }
      if (act === 'share') {
        if (args.customTour && typeof args.customTour === 'object') {
          startCustomTour(args.customTour as TourDefinition);
        }
        const shareUrl = await shareActiveTour();
        return { ok: Boolean(shareUrl), shareUrl, state: getActiveTourState() };
      }
      if (act === 'step') {
        const ok = stepActiveTour(Number(args.stepIndex ?? 0));
        return { ok, state: getActiveTourState() };
      }
      if (act === 'pause') {
        const ok = togglePauseActiveTour();
        return { ok, state: getActiveTourState() };
      }
      if (act === 'stop') {
        stopActiveTour();
        return { ok: true, state: getActiveTourState() };
      }
      return { ok: false, error: `Unknown tour action "${act}"` };
    },
    sim_selftest: () => runSelfTest(),
    capture_canvas: () => {
      ctx.renderNow();
      const canvas = ctx.renderer.domElement;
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

  const params = new URLSearchParams(window.location.search);
  const focusParam = params.get('focus');
  const distMulParam = Number(params.get('distMul'));
  const coordParam = params.get('coord') as
    | 'Heliocentric'
    | 'Geocentric'
    | 'Tychonic'
    | 'Barycentric'
    | null;
  const planeParam = params.get('plane') as 'Ecliptic' | 'Equatorial' | null;
  const selfTestParam = params.get('selftest');
  const showHud = params.get('debugHud') === '1' || !!selfTestParam;

  let lastSelfTest: unknown = null;
  let hudEl: HTMLPreElement | null = null;

  if (showHud) {
    hudEl = document.createElement('pre');
    hudEl.id = 'sim-debug-hud';
    Object.assign(hudEl.style, {
      position: 'fixed',
      left: '10px',
      bottom: '64px',
      maxWidth: '460px',
      maxHeight: '50vh',
      overflow: 'auto',
      margin: '0',
      padding: '8px 10px',
      background: 'rgba(10, 12, 16, 0.85)',
      color: '#d8f3dc',
      fontFamily: 'ui-monospace, Consolas, monospace',
      fontSize: '11px',
      lineHeight: '1.35',
      border: '1px solid rgba(255,255,255,0.18)',
      borderRadius: '6px',
      zIndex: '99999',
      pointerEvents: 'auto',
      whiteSpace: 'pre-wrap',
    });
    document.body.appendChild(hudEl);
    window.setInterval(() => {
      if (!hudEl) return;
      const data: Record<string, unknown> = getTelemetry();
      if (lastSelfTest !== null) data.selfTest = lastSelfTest;
      hudEl.textContent = JSON.stringify(data, null, 2);
    }, 300);
  }

  if (planeParam === 'Ecliptic' || planeParam === 'Equatorial') {
    config.referencePlane = planeParam;
    updateReferencePlane(planeParam, ctx.universeGroup);
  }

  if (
    coordParam === 'Heliocentric' ||
    coordParam === 'Geocentric' ||
    coordParam === 'Tychonic' ||
    coordParam === 'Barycentric'
  ) {
    setCoordinateSystem(coordParam);
  }

  if (focusParam) {
    void nextFrames(4).then(() => {
      const simCtrl = (window as unknown as CustomWindow).SimulationControl;
      if (simCtrl && Number.isFinite(distMulParam) && distMulParam > 0 && distMulParam < 10) {
        simCtrl.setPlanetScale(1.0);
      }
      focusBody(focusParam, Number.isFinite(distMulParam) ? distMulParam : undefined);
    });
  }

  if (selfTestParam) {
    lastSelfTest = { status: 'running' };
    void nextFrames(15).then(async () => {
      const res = await runSelfTest();
      lastSelfTest = { status: 'done', ...res };
      console.log('[SimDebug SelfTest]', JSON.stringify(res));
    });
  }

  return api;
}
