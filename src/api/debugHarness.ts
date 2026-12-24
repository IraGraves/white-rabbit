import { cockpitAaModes } from '../features/aliceCockpitAa';
import { cockpitNavSnapshot } from '../features/aliceCockpitNav';
import { setQaTimeMs } from '../core/qaClock';
import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import { appEvents } from '../core/eventBus';
import {
  inspectRendererBackend,
  readRenderPassInfo,
  type AppRenderer,
} from '../core/rendererTypes';
import type { LazySubsystemHub } from '../core/lazySubsystems';
import type { SubsystemRegistry } from '../core/subsystem';
import {
  getAliceCockpitOptics,
  setAliceCockpitAaMode,
  setAliceCockpitInstrumentFocus,
  setAliceCockpitScreenTestPattern,
  setAliceCockpitThrustPreview,
  getAliceCockpitLightingDiagnostics,
  getAliceCockpitRuntimeAnchors,
  isAliceCockpitActive,
  setAliceCockpitCameraOverride,
  setAliceCockpitHeadLook,
  getAliceCockpitCabinLightMode,
  setAliceCockpitCabinLightMode,
  setAliceCockpitLookProfile,
  setAliceCockpitShadowMode,
} from '../features/aliceCockpit';
import type {
  CockpitCameraOverride,
  CockpitLookProfile,
  CockpitShadowMode,
} from '../features/aliceCockpitLookProfiles';
import { getActiveStarCloseup } from '../core/starCloseup';
import {
  getActiveBinaryStarOrbits,
  loadGaiaDr4Binaries,
} from '../features/binaryStarOrbits';
import {
  getCameraMode,
  setCameraMode,
  setSurfaceFovDeg,
  toggleCinemaMode,
  type CameraMode,
} from '../features/cameraNavigation';
import {
  earthAtlasState,
  resetEarthAtlasState,
  updateEarthAtlasState,
  type EarthAtlasState,
} from '../features/earthAtlasState';
import {
  exitFocusMode,
  focusOnObject,
  getFocusedObject,
  setStationaryFocus,
} from '../features/focusMode';
import {
  cancelSmoothDeepSpaceFlight,
  clearActiveDeepSpaceTarget,
  flyToExtragalacticLandmark,
  getActiveDeepSpaceTarget,
} from '../features/extragalacticUniverse';
import { flyToGalacticDso3D } from '../features/galacticDeepSky3D';
import {
  getActiveGalaxyCloseup3D,
  loadNamedGalaxiesCatalog,
  pickAnyExtragalacticGalaxyAtScreen,
} from '../features/galaxyCloseup3D';
import { ensureMissionLoaded, updateMissionTrajectories, updateMissions } from '../features/missions';
import { clearAllCutaways, getActiveCutawayBodies, setCutawayActiveForBody } from '../features/planetaryCutaways';
import { getActivePlanetaryMeasure, type MeasureSubMode } from '../features/planetaryMeasure';
import type { CompositionManager } from '../managers/CompositionManager';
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
  renderer: AppRenderer;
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
  getRenderCounters: () => { invoked: number; completed: number };
  getPerfSnapshot?: () => Record<string, unknown>;
  syncScene?: () => void;
  composition?: CompositionManager | null;
  subsystems?: SubsystemRegistry;
  lazySubsystems?: LazySubsystemHub | null;
  getStarStreamingTelemetry?: () => Record<string, unknown>;
  getSolarSystemRealismTelemetry?: () => unknown;
}

export interface SimDebugCheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

export interface SimDebugApi {
  setAliceCockpitHeadLook: typeof setAliceCockpitHeadLook;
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

    const rInfo = readRenderPassInfo(ctx.renderer);
    const progCount = (ctx.renderer.info as unknown as { programs?: unknown[] })?.programs?.length ?? 0;
    const backendInfo = inspectRendererBackend(ctx.renderer);

    return {
      frame: ctx.getFrameCount(),
      cameraPose: {
        position: (ctx.controls.getVirtualPosition?.() ?? ctx.camera.position).toArray(),
        quaternion: ctx.camera.quaternion.toArray(),
      },
      fps: ctx.getFps(),
      backend: backendInfo.backendName,
      gpu: backendInfo.gpuName,
      reversedDepthBuffer: backendInfo.reversedDepthBuffer,
      memory: {
        geometries: ctx.renderer.info.memory.geometries,
        textures: ctx.renderer.info.memory.textures,
        programs: progCount,
        heapUsedMB: perfMem ? Number((perfMem.usedJSHeapSize / 1048576).toFixed(1)) : null,
        heapTotalMB: perfMem ? Number((perfMem.totalJSHeapSize / 1048576).toFixed(1)) : null,
      },
      render: {
        calls: renderPasses?.totalCalls ?? rInfo.calls,
        triangles: renderPasses?.totalTriangles ?? rInfo.triangles,
        points: renderPasses?.totalPoints ?? rInfo.points,
        lines: renderPasses?.totalLines ?? rInfo.lines,
        passes: renderPasses ?? null,
      },
      perf: perfSnapshot,
      renderCounters: ctx.getRenderCounters(),
      cameraMode: getCameraMode(),
      cockpitActive: isAliceCockpitActive(),
      cockpitOptics: getAliceCockpitOptics(),
      cockpitNav: cockpitNavSnapshot(),
      frameDrawCalls: ctx.renderer.info.render.drawCalls,
      canvasSamples: ctx.renderer.samples,
      cockpitCabinLightMode: getAliceCockpitCabinLightMode(),
      cockpitRuntimeAnchors: getAliceCockpitRuntimeAnchors(),
      cockpitLighting: getAliceCockpitLightingDiagnostics(),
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
      starStreaming: ctx.getStarStreamingTelemetry?.() ?? null,
      solarSystemRealism: ctx.getSolarSystemRealismTelemetry?.() ?? null,
      planetaryMeasure: getActivePlanetaryMeasure()?.getTelemetry() ?? null,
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
    const trimmedLower = name.trim().toLowerCase();
    if (trimmedLower === 'sun') {
      focusOnObject(
        { type: 'sun', mesh: ctx.sun, data: { name: 'Sun', radius: 4.65 } } as unknown as FocusableObject,
        ctx.camera,
        ctx.controls
      );
      if (distMul && Number.isFinite(distMul) && distMul > 1.0) {
        const sunPos = new THREE.Vector3();
        ctx.sun.getWorldPosition(sunPos);
        const effR = 4.65 * config.sunScale;
        const dir = new THREE.Vector3(0.45, 0.28, 0.85).normalize();
        ctx.controls.setVirtualTarget?.(sunPos);
        ctx.controls.setVirtualPosition?.(sunPos.clone().addScaledVector(dir, effR * distMul));
      }
      return true;
    }
    const found = findBodyByName(ctx.planets, name);
    if (!found) {
      // Allow focusing any Gaia DR4 Binary or Black Hole (e.g., "Sirius A / B", "Gaia-BH1", "Gaia-BH3")
      const binCtrl = getActiveBinaryStarOrbits();
      const lower = name.trim().toLowerCase();
      if (
        binCtrl &&
        /^(gaia[\s-]?bh|sirius|alpha centauri|procyon|61 cygni|albireo|castor|achird|porrima|dr4-pair)/.test(
          lower
        )
      ) {
        void loadGaiaDr4Binaries().then((list) => {
          const match = list.find(
            (b) =>
              b.id.toLowerCase() === lower ||
              b.name.toLowerCase() === lower ||
              b.matchStarName?.toLowerCase() === lower ||
              b.candidateId?.toLowerCase() === lower
          );
          if (match) {
            getActiveStarCloseup()?.clear();
            const target = binCtrl.activateSystem(match);
            focusOnObject(target as FocusableObject, ctx.camera, ctx.controls);
          }
        });
        return true;
      }
      return false;
    }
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

  interface SimSnapshot {
    dateMs: number;
    stop: boolean;
    simulationSpeed: number;
    planetScale: number;
    sunScale: number;
    coordinateSystem: typeof config.coordinateSystem;
    referencePlane: typeof config.referencePlane;
    enableS2Terrain: boolean;
    showPlanetColors: boolean;
    showSmallBodies: boolean;
    showEarthConstellations: boolean;
    showEarthDebris: boolean;
    showSpacecraftFleets: boolean;
    showExoplanets: boolean;
    showExtragalactic: boolean;
    showCosmicWeb: boolean;
    showHeliosphere: boolean;
    showOortCloud: boolean;
    showMissions: Record<string, boolean>;
    earthAtlas: EarthAtlasState;
    cutawayBodies: string[];
    focusBodyName: string | null;
    camPos: [number, number, number] | null;
    camTarget: [number, number, number] | null;
  }

  const snapshots = new Map<string, SimSnapshot>();

  const resetHomeView = () => {
    if (getCameraMode() === 'surface') {
      setCameraMode('orbit');
    }
    exitFocusMode(ctx.controls, true);
    ctx.controls.resetMomentum?.();
    ctx.controls.setVirtualTarget?.(new THREE.Vector3(0, 0, 0));
    ctx.controls.setVirtualPosition?.(new THREE.Vector3(0, 200, 400));
  };

  const saveSnapshot = (slot = 'default'): SimSnapshot => {
    const focus = getFocusedObject();
    const focusBodyName =
      focus?.data && 'name' in focus.data && typeof focus.data.name === 'string'
        ? focus.data.name
        : null;
    const vPos = ctx.controls.getVirtualPosition?.();
    const vTarget = ctx.controls.getVirtualTarget?.();
    const snap: SimSnapshot = {
      dateMs: config.date.getTime(),
      stop: config.stop,
      simulationSpeed: config.simulationSpeed,
      planetScale: config.planetScale,
      sunScale: config.sunScale,
      coordinateSystem: config.coordinateSystem,
      referencePlane: config.referencePlane,
      enableS2Terrain: config.enableS2Terrain,
      showPlanetColors: config.showPlanetColors,
      showSmallBodies: config.showSmallBodies,
      showEarthConstellations: config.showEarthConstellations,
      showEarthDebris: config.showEarthDebris,
      showSpacecraftFleets: config.showSpacecraftFleets,
      showExoplanets: config.showExoplanets,
      showExtragalactic: config.showExtragalactic,
      showCosmicWeb: config.showCosmicWeb,
      showHeliosphere: config.showHeliosphere,
      showOortCloud: config.showOortCloud,
      showMissions: { ...config.showMissions },
      earthAtlas: { ...earthAtlasState },
      cutawayBodies: getActiveCutawayBodies(),
      focusBodyName,
      camPos: vPos ? [vPos.x, vPos.y, vPos.z] : null,
      camTarget: vTarget ? [vTarget.x, vTarget.y, vTarget.z] : null,
    };
    snapshots.set(slot, snap);
    return snap;
  };

  const restoreSnapshot = (slot = 'default'): boolean => {
    const snap = snapshots.get(slot);
    if (!snap) return false;
    if (getCameraMode() === 'surface') {
      setCameraMode('orbit');
    }
    config.date.setTime(snap.dateMs);
    config.stop = snap.stop;
    config.simulationSpeed = snap.simulationSpeed;
    config.planetScale = snap.planetScale;
    config.sunScale = snap.sunScale;
    config.coordinateSystem = snap.coordinateSystem;
    config.referencePlane = snap.referencePlane;
    config.enableS2Terrain = snap.enableS2Terrain;
    config.showPlanetColors = snap.showPlanetColors;
    config.showSmallBodies = snap.showSmallBodies;
    config.showEarthConstellations = snap.showEarthConstellations;
    config.showEarthDebris = snap.showEarthDebris;
    config.showSpacecraftFleets = snap.showSpacecraftFleets;
    config.showExoplanets = snap.showExoplanets;
    config.showExtragalactic = snap.showExtragalactic;
    config.showCosmicWeb = snap.showCosmicWeb;
    config.showHeliosphere = snap.showHeliosphere;
    config.showOortCloud = snap.showOortCloud;
    for (const [k, v] of Object.entries(snap.showMissions)) {
      config.showMissions[k] = v;
    }
    clearAllCutaways();
    for (const b of snap.cutawayBodies) setCutawayActiveForBody(b, true);
    updateEarthAtlasState(snap.earthAtlas);
    ctx.syncScene?.();
    if (snap.focusBodyName) {
      focusBody(snap.focusBodyName);
    } else {
      exitFocusMode(ctx.controls, true);
      if (snap.camTarget) {
        ctx.controls.setVirtualTarget?.(new THREE.Vector3(...snap.camTarget));
      }
      if (snap.camPos) {
        ctx.controls.setVirtualPosition?.(new THREE.Vector3(...snap.camPos));
      }
    }
    return true;
  };

  const inspectSceneGraph = () => {
    const countScene = (root: THREE.Object3D | undefined) => {
      if (!root) return { nodes: 0, visibleMeshes: 0, visiblePoints: 0, visibleLines: 0 };
      let nodes = 0;
      let visibleMeshes = 0;
      let visiblePoints = 0;
      let visibleLines = 0;
      root.traverseVisible((obj) => {
        nodes++;
        if ((obj as THREE.Mesh).isMesh) visibleMeshes++;
        else if ((obj as THREE.Points).isPoints) visiblePoints++;
        else if ((obj as THREE.Line).isLine) visibleLines++;
      });
      return { nodes, visibleMeshes, visiblePoints, visibleLines };
    };
    const comp = ctx.composition;
    const backendInfo = inspectRendererBackend(ctx.renderer);
    let glErrorLabel = 'NO_ERROR';
    if (!backendInfo.isWebGPU) {
      const gl = (ctx.renderer as unknown as { backend?: { gl?: WebGL2RenderingContext } }).backend?.gl;
      if (gl) {
        const glErr = gl.getError();
        glErrorLabel = glErr === gl.NO_ERROR ? 'NO_ERROR' : `0x${glErr.toString(16)}`;
      }
    }
    const progCount = (ctx.renderer.info as unknown as { programs?: unknown[] })?.programs?.length ?? 0;
    return {
      backend: backendInfo.backendName,
      glError: glErrorLabel,
      scenes: {
        background: countScene(comp?.backgroundScene),
        world: countScene(comp?.worldScene ?? ctx.universeGroup),
        foreground: countScene(comp?.foregroundScene),
      },
      memory: {
        geometries: ctx.renderer.info.memory.geometries,
        textures: ctx.renderer.info.memory.textures,
        programs: progCount,
      },
      subsystems: {
        registered: ctx.subsystems?.listNames() ?? [],
        timingsMs: ctx.subsystems?.getTimingsSnapshot() ?? {},
        lazyLoaded: ctx.lazySubsystems?.getLoadedStatus() ?? {},
      },
      activeFeatures: {
        cameraMode: getCameraMode(),
        cutaways: getActiveCutawayBodies(),
        tour: getActiveTourState(),
        earthAtlas: { ...earthAtlasState },
        activeMissions: Object.entries(config.showMissions)
          .filter(([, on]) => on)
          .map(([id]) => id),
        guides: {
          smallBodies: config.showSmallBodies,
          earthConstellations: config.showEarthConstellations,
          earthDebris: config.showEarthDebris,
          spacecraftFleets: config.showSpacecraftFleets,
          exoplanets: config.showExoplanets,
          extragalactic: config.showExtragalactic,
          cosmicWeb: config.showCosmicWeb,
          heliosphere: config.showHeliosphere,
          oortCloud: config.showOortCloud,
        },
      },
    };
  };

  const runSelfTest = async () => {
    saveSnapshot('__selftest__');
    const checks: SimDebugCheckResult[] = [];
    try {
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

      // 6. Close focus on Moon activates S2 3D Tiles cleanly
      config.enableS2Terrain = true;
      const focused = focusBody('Moon', 3.2);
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

      // 7. S2 Inactive L0 Trim check (switching Moon -> Mars trims inactive Moon to <= 6 L0 tiles)
      focusBody('Mars', 3.2);
      const tMars = performance.now();
      let moonAfter: { active?: boolean; loaded?: number } | undefined;
      let marsAfter: { active?: boolean; loaded?: number } | undefined;
      while (performance.now() - tMars < 4000) {
        await nextFrames(4);
        const globes = getTelemetry().s2Globes as Record<
          string,
          { active?: boolean; loaded?: number }
        >;
        moonAfter = globes.moon;
        marsAfter = globes.mars;
        if (!moonAfter?.active && marsAfter?.active) break;
      }
      checks.push({
        name: 's2InactiveL0Trim',
        ok: !moonAfter?.active && (moonAfter?.loaded ?? 0) <= 6,
        detail: `moonActive=${moonAfter?.active} moonLoaded=${moonAfter?.loaded} marsActive=${marsAfter?.active}`,
      });

      // 8. Lazy mission on-demand loading (Apollo 11)
      try {
        const line = await ensureMissionLoaded('apollo11');
        checks.push({
          name: 'lazyMissionLoad',
          ok: Boolean(line),
          detail: line ? `loaded=${line.name}` : 'null',
        });
      } catch (e) {
        checks.push({ name: 'lazyMissionLoad', ok: false, detail: String(e) });
      }

      // 9. Earth Atlas + Cutaway toggle & clean reset
      try {
        updateEarthAtlasState({ pcGlobeMetric: 'life', showAuroraOval: true });
        setCutawayActiveForBody('earth', true);
        await nextFrames(2);
        const activeCut = getActiveCutawayBodies().includes('earth');
        setCutawayActiveForBody('earth', false);
        resetEarthAtlasState();
        checks.push({
          name: 'earthAtlasAndCutaway',
          ok: activeCut && earthAtlasState.pcGlobeMetric === 'none',
          detail: `cutawayWasActive=${activeCut} resetMetric=${earthAtlasState.pcGlobeMetric}`,
        });
      } catch (e) {
        checks.push({ name: 'earthAtlasAndCutaway', ok: false, detail: String(e) });
      }

      // 10. GPU backend error status check
      const bInfo = inspectRendererBackend(ctx.renderer);
      if (bInfo.isWebGPU) {
        checks.push({
          name: 'webglNoError',
          ok: true,
          detail: `WebGPU (${bInfo.gpuName})`,
        });
      } else {
        const gl = (ctx.renderer as unknown as { backend?: { gl?: WebGL2RenderingContext } }).backend?.gl;
        const glErr = gl ? gl.getError() : 0;
        checks.push({
          name: 'webglNoError',
          ok: !gl || glErr === gl.NO_ERROR,
          detail: !gl || glErr === gl.NO_ERROR ? 'NO_ERROR' : `0x${glErr.toString(16)}`,
        });
      }
    } finally {
      restoreSnapshot('__selftest__');
      await nextFrames(2);
    }

    const passed = checks.filter((c) => c.ok).length;
    const failed = checks.length - passed;
    return { passed, failed, checks };
  };

  const api: SimDebugApi = {
    setAliceCockpitHeadLook,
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
      const { cockpitThrustPreview } = args as { cockpitThrustPreview?: number | null };
      if (cockpitThrustPreview === null) setAliceCockpitThrustPreview();
      else if (typeof cockpitThrustPreview === 'number' && Number.isFinite(cockpitThrustPreview)) {
        setAliceCockpitThrustPreview(cockpitThrustPreview);
      }
      const mode = cockpitAaModes.find(value => value === args.cockpitAaMode);
      if (mode) setAliceCockpitAaMode(mode);
      if (typeof args.cockpitScreenTestPattern === 'boolean') setAliceCockpitScreenTestPattern(args.cockpitScreenTestPattern);
      if (typeof args.cockpitInstrumentFocus === 'string' || args.cockpitInstrumentFocus === null) {
        setAliceCockpitInstrumentFocus(args.cockpitInstrumentFocus);
      }
      if (args.qaTimeMs === null || typeof args.qaTimeMs === 'number') setQaTimeMs(args.qaTimeMs);
      if (
        args.cockpitLookProfile === 'default' ||
        args.cockpitLookProfile === 'a4_2' ||
        args.cockpitLookProfile === 'a4_3' ||
        args.cockpitLookProfile === 'a4_4'
      ) {
        setAliceCockpitLookProfile(args.cockpitLookProfile as CockpitLookProfile);
      }
      if (
        args.cockpitShadowMode === 'live_1024' ||
        args.cockpitShadowMode === 'none' ||
        args.cockpitShadowMode === 'cached_1024' ||
        args.cockpitShadowMode === 'cached_512'
      ) {
        setAliceCockpitShadowMode(args.cockpitShadowMode as CockpitShadowMode);
      }
      if (args.cockpitCameraOverride === null || (typeof args.cockpitCameraOverride === 'object' && args.cockpitCameraOverride !== undefined)) {
        setAliceCockpitCameraOverride(args.cockpitCameraOverride as CockpitCameraOverride | null);
      }
      if (args.cockpitCabinLightMode !== undefined) {
        setAliceCockpitCabinLightMode(args.cockpitCabinLightMode as ReturnType<typeof getAliceCockpitCabinLightMode>);
      }
      if (args.cockpitHeadLook === null) {
        setAliceCockpitHeadLook(0, 0);
      } else if (typeof args.cockpitHeadLook === 'object' && args.cockpitHeadLook !== undefined) {
        const hl = args.cockpitHeadLook as { yawDeg?: number; pitchDeg?: number };
        setAliceCockpitHeadLook(Number(hl.yawDeg ?? 0), Number(hl.pitchDeg ?? 0));
      }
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
      if (args.guides && typeof args.guides === 'object') {
        const g = args.guides as Record<string, unknown>;
        const layerKeys = [
          'showSmallBodies',
          'showEarthConstellations',
          'showEarthDebris',
          'showHeliosphere',
          'showOortCloud',
          'showSpacecraftFleets',
          'showExoplanets',
        ] as const;
        for (const key of layerKeys) {
          if (typeof g[key] === 'boolean') {
            (config as unknown as Record<string, unknown>)[key] = g[key];
            appEvents.emit('whiterabbit:layer-toggle', { key, visible: g[key] as boolean });
          }
        }
        if (typeof g.showExtragalactic === 'boolean') config.showExtragalactic = g.showExtragalactic;
        if (typeof g.showCosmicWeb === 'boolean') config.showCosmicWeb = g.showCosmicWeb;
        appEvents.emit('whiterabbit:display-sync');
      }
      if (args.missions && typeof args.missions === 'object') {
        for (const [mId, visible] of Object.entries(args.missions as Record<string, unknown>)) {
          if (typeof visible === 'boolean') {
            config.showMissions[mId] = visible;
            appEvents.emit('mission-visibility-changed', { missionId: mId });
          }
        }
        updateMissions();
      }
      if (typeof args.flyGalactic3D === 'string' && args.flyGalactic3D.trim()) {
        flyToGalacticDso3D(args.flyGalactic3D.trim(), ctx.controls);
      }
      if (typeof args.flyExtragalactic === 'string' && args.flyExtragalactic.trim()) {
        flyToExtragalacticLandmark(args.flyExtragalactic.trim(), ctx.controls);
      }
      if (typeof args.flyNamedGalaxy === 'string' && args.flyNamedGalaxy.trim()) {
        const q = args.flyNamedGalaxy.trim().toLowerCase();
        const list = await loadNamedGalaxiesCatalog();
        const match = list.find(
          (g) =>
            g.name.toLowerCase() === q ||
            g.id.toLowerCase() === q ||
            g.commonName?.toLowerCase() === q ||
            g.messier?.toLowerCase() === q
        );
        if (match) {
          getActiveGalaxyCloseup3D()?.flyToNamedGalaxy(match, ctx.controls);
        }
      }
      if (args.resetHome === true) {
        resetHomeView();
      }
      return {
        ...getTelemetry(),
        locale: getLocale(),
        cameraMode: getCameraMode(),
      };
    },
    sim_sky_view: async (args) => {
      const action = String(args.action || 'enter');
      if (action === 'exit') {
        setCameraMode('orbit');
        await nextFrames(3);
        return { ok: true, cameraMode: getCameraMode() };
      }
      const ctrl = await ctx.lazySubsystems?.ensureLookingGlassSky();
      if (!ctrl) return { ok: false, error: 'LookingGlassSkyController unavailable' };
      if (action === 'preset' && typeof args.presetId === 'string') {
        ctrl.applyPreset(args.presetId);
      } else {
        ctrl.enterForBody(String(args.body || 'Earth'));
      }
      if (typeof args.fovDeg === 'number' && Number.isFinite(args.fovDeg)) {
        setSurfaceFovDeg(args.fovDeg);
      }
      const waitMs = Math.min(6000, Math.max(0, Number(args.waitMs ?? 800)));
      if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
      return { ok: true, cameraMode: getCameraMode(), telemetry: getTelemetry() };
    },
    sim_earth_atlas: (args) => {
      if (args.reset === true) {
        resetEarthAtlasState();
      } else {
        const patch: Partial<EarthAtlasState> = {};
        for (const key of Object.keys(earthAtlasState) as Array<keyof EarthAtlasState>) {
          if (args[key] !== undefined) {
            (patch as Record<string, unknown>)[key] = args[key];
          }
        }
        if (Object.keys(patch).length > 0) {
          updateEarthAtlasState(patch);
        }
      }
      return { ok: true, state: { ...earthAtlasState } };
    },
    sim_measure: (args) => {
      const ctrl = getActivePlanetaryMeasure();
      if (!ctrl) return { ok: false, error: 'PlanetaryMeasureController not initialized' };
      const op = String(args.op ?? 'status');
      if (op === 'open' || op === 'enable') {
        const mode = args.mode as MeasureSubMode | undefined;
        if (mode === 'distance' || mode === 'area') ctrl.setSubMode(mode);
        ctrl.setMeasureActive(true);
      } else if (op === 'close' || op === 'disable') {
        ctrl.setMeasureActive(false);
      } else if (op === 'toggle') {
        ctrl.toggleMeasureMode(args.mode as MeasureSubMode | undefined);
      } else if (op === 'mode') {
        const mode = args.mode as MeasureSubMode;
        if (mode === 'distance' || mode === 'area') ctrl.setSubMode(mode);
      } else if (op === 'add_point') {
        ctrl.addPointByLatLon(Number(args.lat ?? 0), Number(args.lon ?? 0));
      } else if (op === 'undo') {
        ctrl.undoPoint();
      } else if (op === 'clear') {
        ctrl.clearPoints();
      }
      return { ok: true, telemetry: ctrl.getTelemetry() };
    },
    sim_scene_graph: () => inspectSceneGraph(),
    sim_snapshot: (args) => {
      const act = String(args.action || 'save');
      const slot = typeof args.slot === 'string' && args.slot ? args.slot : 'default';
      if (act === 'restore') {
        const ok = restoreSnapshot(slot);
        return { ok, slot, slots: Array.from(snapshots.keys()) };
      }
      if (act === 'list') {
        return { ok: true, slots: Array.from(snapshots.keys()) };
      }
      const snap = saveSnapshot(slot);
      return { ok: true, slot, saved: snap, slots: Array.from(snapshots.keys()) };
    },
    sim_benchmark: async (args) => {
      const scenario = String(args.scenario || 'current');
      const frames = Math.max(15, Math.min(180, Number(args.frames ?? 60)));
      const sampleScenario = async (label: string) => {
        const deltas: number[] = [];
        let last = performance.now();
        for (let i = 0; i < frames; i++) {
          await nextFrames(1);
          const now = performance.now();
          deltas.push(now - last);
          last = now;
        }
        deltas.sort((a, b) => a - b);
        const avg = deltas.reduce((s, v) => s + v, 0) / deltas.length;
        const p95 = deltas[Math.min(deltas.length - 1, Math.floor(deltas.length * 0.95))];
        const tel = getTelemetry();
        return {
          scenario: label,
          frames,
          rafAvgMs: Number(avg.toFixed(2)),
          rafP95Ms: Number(p95.toFixed(2)),
          rafMaxMs: Number(deltas[deltas.length - 1].toFixed(2)),
          fps: tel.fps,
          memory: tel.memory,
          render: tel.render,
          perf: tel.perf,
        };
      };
      if (scenario === 'current') {
        return sampleScenario('current');
      }
      saveSnapshot('__bench__');
      try {
        const results: Array<Record<string, unknown>> = [];
        const waitForGlobeActive = async (planetId: string, maxMs = 4000) => {
          const t0 = performance.now();
          while (performance.now() - t0 < maxMs) {
            await nextFrames(4);
            const g = (
              getTelemetry().s2Globes as Record<string, { active?: boolean; loaded?: number }>
            )[planetId];
            if (g?.active) break;
          }
          await new Promise((r) => setTimeout(r, 600));
        };
        if (scenario === 'overview' || scenario === 'suite') {
          resetHomeView();
          await new Promise((r) => setTimeout(r, 400));
          results.push(await sampleScenario('overview'));
        }
        if (scenario === 'earth_s2' || scenario === 'suite') {
          focusBody('Earth', 2.2);
          await waitForGlobeActive('earth');
          results.push(await sampleScenario('earth_s2'));
        }
        if (scenario === 'multi_planet_lru' || scenario === 'suite') {
          focusBody('Moon', 2.2);
          await waitForGlobeActive('moon');
          focusBody('Mars', 2.2);
          await waitForGlobeActive('mars');
          const marsRes = await sampleScenario('mars_after_earth_moon');
          const globes = (getTelemetry().s2Globes ?? {}) as Record<
            string,
            { active?: boolean; loaded?: number }
          >;
          results.push({
            ...marsRes,
            s2LoadedSummary: {
              earth: globes.earth?.loaded ?? 0,
              moon: globes.moon?.loaded ?? 0,
              mars: globes.mars?.loaded ?? 0,
            },
          });
        }
        return { ok: true, scenario, results };
      } finally {
        restoreSnapshot('__bench__');
      }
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
        const s2MeanR = globe ? (globe.getDetailedStats(ctx.camera).meanRadiusMeters as number | undefined) : undefined;
        const knownRadiiKm: Record<string, number> = {
          earth: 6371.0,
          moon: 1737.4,
          mars: 3389.5,
          mercury: 2439.7,
          venus: 6051.8,
          io: 1821.6,
          europa: 1560.8,
          ganymede: 2634.1,
          callisto: 2410.3,
          titan: 2574.7,
          enceladus: 252.1,
          triton: 1353.4,
          pluto: 1188.3,
          ceres: 469.7,
          vesta: 262.7,
        };
        const dataRadiusKm = (found.target.data as { realRadiusKm?: number } | undefined)?.realRadiusKm;
        const radiusKm =
          typeof s2MeanR === 'number' && Number.isFinite(s2MeanR) && s2MeanR > 0
            ? s2MeanR / 1000
            : typeof dataRadiusKm === 'number' && Number.isFinite(dataRadiusKm) && dataRadiusKm > 0
              ? dataRadiusKm
              : (knownRadiiKm[bodyName.toLowerCase()] ?? 6371);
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
    sim_set_camera: async (args) => {
      cancelSmoothDeepSpaceFlight();
      clearActiveDeepSpaceTarget();
      exitFocusMode(ctx.controls, true);
      ctx.controls.resetMomentum?.();
      ctx.controls.syncGalacticPivot?.(new THREE.Vector3(0, 0, 0));

      if (args.lookAtSky && typeof args.lookAtSky === 'object') {
        const ls = args.lookAtSky as {
          raDeg?: number;
          decDeg?: number;
          camPos?: [number, number, number];
          camDistLy?: number;
        };
        const ra = THREE.MathUtils.degToRad(Number(ls.raDeg ?? 0));
        const dec = THREE.MathUtils.degToRad(Number(ls.decDeg ?? 0));
        const dir = new THREE.Vector3(
          Math.cos(dec) * Math.cos(ra),
          Math.sin(dec),
          -Math.cos(dec) * Math.sin(ra)
        )
          .applyEuler(ctx.universeGroup.rotation)
          .normalize();
        const camPos =
          typeof ls.camDistLy === 'number' && Number.isFinite(ls.camDistLy) && ls.camDistLy > 0
            ? new THREE.Vector3(0, 0, ls.camDistLy * (PARSEC_TO_SCENE / 3.261563777))
            : Array.isArray(ls.camPos) && ls.camPos.length === 3
              ? new THREE.Vector3(Number(ls.camPos[0]), Number(ls.camPos[1]), Number(ls.camPos[2]))
              : new THREE.Vector3(120, 40, 90);
        const tgtPos = camPos.clone().addScaledVector(dir, 500);
        ctx.controls.setVirtualTarget?.(tgtPos);
        ctx.controls.setVirtualPosition?.(camPos);
      } else {
        const vOrigin =
          Array.isArray(args.virtualOrigin) && args.virtualOrigin.length === 3
            ? new THREE.Vector3(
                Number(args.virtualOrigin[0]),
                Number(args.virtualOrigin[1]),
                Number(args.virtualOrigin[2])
              )
            : new THREE.Vector3(0, 0, 0);
        if (Array.isArray(args.target) && args.target.length === 3) {
          ctx.controls.setVirtualTarget?.(
            vOrigin
              .clone()
              .add(new THREE.Vector3(Number(args.target[0]), Number(args.target[1]), Number(args.target[2])))
          );
        }
        if (Array.isArray(args.cameraPos) && args.cameraPos.length === 3) {
          ctx.controls.setVirtualPosition?.(
            vOrigin
              .clone()
              .add(
                new THREE.Vector3(
                  Number(args.cameraPos[0]),
                  Number(args.cameraPos[1]),
                  Number(args.cameraPos[2])
                )
              )
          );
        }
      }
      if (typeof args.fovDeg === 'number' && Number.isFinite(args.fovDeg) && ctx.camera instanceof THREE.PerspectiveCamera) {
        ctx.camera.fov = THREE.MathUtils.clamp(args.fovDeg, 5, 110);
        ctx.camera.updateProjectionMatrix();
      }
      ctx.controls.update();
      await nextFrames(4);
      const waitMs = Math.min(5000, Math.max(0, Number(args.waitMs ?? 150)));
      if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
      const vCam = ctx.controls.getVirtualPosition?.() ?? ctx.camera.position;
      return {
        ok: true,
        cameraPos: [ctx.camera.position.x, ctx.camera.position.y, ctx.camera.position.z],
        target: [ctx.controls.target.x, ctx.controls.target.y, ctx.controls.target.z],
        virtualCamPos: [vCam.x, vCam.y, vCam.z],
        fovDeg: ctx.camera instanceof THREE.PerspectiveCamera ? ctx.camera.fov : null,
        viewport: { width: window.innerWidth, height: window.innerHeight },
      };
    },
    sim_pointer_test: async (args) => {
      const act = String(args.action || 'click');
      let x = typeof args.x === 'number' ? args.x : Math.round(window.innerWidth / 2);
      let y = typeof args.y === 'number' ? args.y : Math.round(window.innerHeight / 2);
      let projectedFromRaDec: {
        bgScreen: [number, number];
        worldScreen: [number, number];
        inFront: boolean;
      } | null = null;

      if (args.raDec && typeof args.raDec === 'object') {
        const rd = args.raDec as { raDeg?: number; decDeg?: number };
        const ra = THREE.MathUtils.degToRad(Number(rd.raDeg ?? 0));
        const dec = THREE.MathUtils.degToRad(Number(rd.decDeg ?? 0));
        const dir = new THREE.Vector3(
          Math.cos(dec) * Math.cos(ra),
          Math.sin(dec),
          -Math.cos(dec) * Math.sin(ra)
        )
          .applyEuler(ctx.universeGroup.rotation)
          .normalize();
        const pWorld = dir.clone().multiplyScalar(500).add(ctx.camera.position).project(ctx.camera);
        const bgCam = ctx.composition?.backgroundCamera ?? ctx.camera;
        const pBg = dir.clone().multiplyScalar(500).project(bgCam);
        const wx = (pWorld.x * 0.5 + 0.5) * window.innerWidth;
        const wy = (-pWorld.y * 0.5 + 0.5) * window.innerHeight;
        const bx = (pBg.x * 0.5 + 0.5) * window.innerWidth;
        const by = (-pBg.y * 0.5 + 0.5) * window.innerHeight;
        projectedFromRaDec = {
          bgScreen: [Number(bx.toFixed(1)), Number(by.toFixed(1))],
          worldScreen: [Number(wx.toFixed(1)), Number(wy.toFixed(1))],
          inFront: pWorld.z >= -1 && pWorld.z <= 1,
        };
        if (typeof args.x !== 'number') x = Math.round(bx);
        if (typeof args.y !== 'number') y = Math.round(by);
      }

      const canvas = ctx.renderer.domElement;
      const pickHit = pickAnyExtragalacticGalaxyAtScreen(x, y, ctx.camera, 28);

      const fireMouse = (type: string, detail = 0) => {
        const ev = new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y,
          button: 0,
          buttons: type === 'mousedown' ? 1 : 0,
          detail,
          view: window,
        });
        canvas.dispatchEvent(ev);
      };

      // Always move pointer first (triggers hover tooltip)
      fireMouse('mousemove', 0);
      await nextFrames(3);

      if (act === 'click') {
        fireMouse('mousedown', 1);
        fireMouse('mouseup', 1);
        fireMouse('click', 1);
      } else if (act === 'dblclick') {
        fireMouse('mousedown', 1);
        fireMouse('mouseup', 1);
        fireMouse('click', 1);
        fireMouse('mousedown', 2);
        fireMouse('mouseup', 2);
        fireMouse('click', 2);
        fireMouse('dblclick', 2);
      }

      const waitMs = Math.min(5000, Math.max(0, Number(args.waitMs ?? (act === 'dblclick' ? 1800 : 250))));
      if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
      await nextFrames(2);

      const tooltipEl = document.getElementById('tooltip') ?? document.getElementById('object-tooltip');
      const reticleEl = document.getElementById('wr-selection-reticle');
      const reticleTagEl = reticleEl?.querySelector('.wr-ret-tag');
      const ctxBarEl = document.getElementById('wr-context-bar');
      const telEl = document.getElementById('wr-telemetry-strip');
      const deep = getActiveDeepSpaceTarget();
      const focused = getFocusedObject();
      const vCam = ctx.controls.getVirtualPosition?.() ?? ctx.camera.position;

      return {
        ok: true,
        action: act,
        x,
        y,
        projectedFromRaDec,
        pickHit: pickHit
          ? {
              kind: pickHit.kind,
              name: pickHit.name,
              typeLabel: pickHit.typeLabel,
              distMly: pickHit.distMly,
            }
          : null,
        activeDeepSpaceTarget: deep
          ? { id: deep.id, name: deep.name, kind: deep.kind, distMly: deep.distMly }
          : null,
        focusedObject: focused
          ? {
              type: focused.type,
              name: (focused.data as { name?: string })?.name ?? focused.type,
            }
          : null,
        cursor: document.body.style.cursor,
        tooltip: tooltipEl
          ? {
              visible: tooltipEl.style.display !== 'none' && tooltipEl.textContent?.trim().length !== 0,
              text: tooltipEl.textContent?.trim() ?? '',
            }
          : null,
        reticle: reticleEl
          ? {
              visible: reticleEl.classList.contains('visible'),
              text: reticleTagEl?.textContent?.trim() ?? '',
              rect: reticleEl.getBoundingClientRect().toJSON(),
            }
          : null,
        contextBar: ctxBarEl
          ? {
              visible: ctxBarEl.classList.contains('visible'),
              text: ctxBarEl.textContent?.replace(/\s+/g, ' ').trim() ?? '',
            }
          : null,
        telemetryText: telEl?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
        cameraDistLy: Number((vCam.length() / (PARSEC_TO_SCENE / 3.261563777)).toFixed(3)),
      };
    },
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
