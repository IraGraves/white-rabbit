/**
 * @file Simulation.ts
 * @description Main simulation class that orchestrates the entire White Rabbit application.
 *
 * This class serves as the core orchestrator, managing the initialization, animation loop,
 * and coordination of all simulation subsystems. It instantiates the Three.js scene, creates
 * celestial bodies, sets up the GUI, and manages the frame-by-frame update cycle.
 *
 * Key responsibilities:
 * - Initializing the Three.js scene, camera, renderer, and controls
 * - Creating planets, moons, stars, and other celestial objects
 * - Setting up GUI, tooltips, focus mode, and mission trajectories
 * - Running the main animation loop and updating all subsystems
 * - Managing magnetic field animations and coordinate system transformations
 * - Exposing the SimulationControl API for programmatic access
 *
 * The simulation uses a class-based architecture for better encapsulation and state management.
 */

import Stats from 'stats.js';
import * as THREE from 'three';
import { SimulationControl } from '../api/SimulationControl';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import { OriginAwareArcballControls } from '../controls/OriginAwareArcballControls';
import { initAutoRealScaleListener } from '../features/autoScale';
import {
  BinaryStarOrbitsController,
  setActiveBinaryStarOrbits,
} from '../features/binaryStarOrbits';
import { CameraNavigationController, getCameraMode } from '../features/cameraNavigation';
import { EarthConstellationsController } from '../features/earthConstellations';
import { EarthAtmosphereFlowController } from '../features/earthAtmosphereFlow';
import { earthAtlasState } from '../features/earthAtlasState';
import { EarthGeoLayersController } from '../features/earthGeoLayers';
import { EarthMapOverlayController } from '../features/earthMapOverlay';
import { EarthPcGlobeController } from '../features/earthPcGlobe';
import { EarthScienceLayersController } from '../features/earthScienceLayers';
import { setupEarthAtlasWindow } from '../ui/modules/earthAtlasWindow';
import { getActiveCutawayBodies, PlanetaryCutawaysController } from '../features/planetaryCutaways';
import { PlanetaryMeasureController } from '../features/planetaryMeasure';
import { SolarSystemRealismController } from '../features/solarSystemRealism';
import { ExoplanetsController, resizeExoplanetOrbits } from '../features/exoplanets';
import {
  ExtragalacticUniverseController,
  getActiveDeepSpaceTarget,
  isSmoothDeepSpaceFlightActive,
} from '../features/extragalacticUniverse';
import {
  GalaxyCloseup3DController,
  setActiveGalaxyCloseup3D,
} from '../features/galaxyCloseup3D';
import { GalacticDeepSky3DController } from '../features/galacticDeepSky3D';
import {
  getFocusedObject,
  getFocusedSurfaceMetrics,
  isFocusAnimating,
  setupFocusMode,
  updateFocusMode,
} from '../features/focusMode';
import { PlanetaryNomenclatureController } from '../features/planetaryNomenclature';
import { PlanetaryGraticuleController } from '../features/planetaryGraticule';
import { SmallBodiesController } from '../features/smallBodies';
import { SolarBoundariesController } from '../features/solarBoundaries';
import { SpacecraftFleetsController } from '../features/spacecraftFleets';
import { TourEngine } from '../features/tourEngine';
import {
  initializeMissions,
  resizeMissionVisuals,
  setMissionProbeScene,
  setupMissionInteraction,
  syncMissionProbes,
  updateMissionProbes,
  updateMissions,
  updateMissionTrajectories,
  updateMissionVisuals,
} from '../features/missions';
import { updateCoordinateSystem } from '../systems/coordinates';
import { createHabitableZone } from '../systems/habitableZone';
import {
  createMagneticField,
  createSunMagneticField,
  createSunMagneticFieldBasic,
} from '../systems/magneticFields';
import { resizeMoons, updateAllMoonOrbitGradients } from '../systems/moons';
import { getRegisteredS2Globes, getTourHeadlamp, updateAllS2Globes } from '../systems/lod/S2BodyGlobe';
import {
  computeDrsPixelRatio,
  computeIdlePixelRatio,
  detectHardwareQuality,
  isDrsActive,
  isIdleSuperResEnabled,
  QUALITY_CHANGE_EVENT,
  setRuntimeMotionState,
  stepDrsController,
} from './qualityProfile';
import { getHdrRuntimeStatus } from './hdrPipeline';
import {
  ensureRuntimeErrorCapture,
  getAppBuildInfo,
  getRecentRuntimeErrors,
  registerSystemDiagnosticsProvider,
  type ActiveProcessDiagnostic,
  type CameraContextDiagnostic,
  type S2BodyDiagnostic,
  type SystemDiagnosticsSnapshot,
} from './systemDiagnostics';
import { warmupS2Shaders } from '../materials/S2ShaderCache';
import { musicSystem } from '../systems/music';
import { resizeHeliocentricOrbits, updateAllOrbitGradients } from '../systems/orbits';
import { createRabbit } from '../systems/rabbit';
import { resizeRelativeOrbits, updateRelativeOrbits } from '../systems/relativeOrbits';
import { setupTooltipSystem } from '../systems/tooltips';
import { alignZodiacSigns, createZodiacSigns } from '../systems/zodiacSigns';
import type { GUIControls, PlanetWrapper, RabbitSystem } from '../types';
import { initI18n } from '../i18n';
import { setupGUI, updateUI } from '../ui/gui';
import { updateReferencePlane } from '../ui/modules/visual/sceneUpdates';
import { Logger } from '../utils/logger';
import { createDeepSkyObjects } from './deepSky';
import { createMilkyWayBackdrop, type MilkyWayController } from './milkyWay';
import {
  createMilkyWay3D,
  getGalacticCenterLocalPos,
  worldScenePosToGalacticCenterLy,
  type MilkyWay3DController,
} from './milkyWay3D';
import {
  ProceduralGalaxyStarsController,
  setActiveProceduralGalaxyStars,
} from './proceduralGalaxyStars';
import {
  ProceduralUniverseGalaxiesController,
  setActiveProceduralUniverseGalaxies,
} from './proceduralUniverseGalaxies';
import { RealGalaxyCatalogController } from './realGalaxyCatalog';
import { createStarCloseup, type StarCloseupController } from './starCloseup';
import { StarOctreeStreamer } from './starOctreeStreamer';
import { StarSkyTileStreamer } from './starSkyTileStreamer';
import { createPlanets, resizePlanets, updatePlanets } from './planets';
import { createScene } from './scene';
import { createAsterisms, createConstellations, createStarfield } from './stars';
import { appEvents } from './eventBus';
import { LazySubsystemHub } from './lazySubsystems';
import { syncFullSceneFromConfig } from './sceneSync';
import { simStore } from './simulationStore';
import { type FrameUpdateContext, SubsystemRegistry } from './subsystem';
import { CompositionManager } from '../managers/CompositionManager';
import { textureManager } from '../managers/TextureManager'; // Import CompositionManager
import { readRenderPassInfo, type AppRenderer } from './rendererTypes';

export class Simulation {
  private regularRenderInvoked = 0;
  private regularRenderCompleted = 0;

  scene: THREE.Scene | null;
  composition: CompositionManager | null; // Add CompositionManager
  camera: THREE.PerspectiveCamera | null;
  renderer: AppRenderer | null;

  controls: OriginAwareArcballControls | null;
  universeGroup: THREE.Group | null;
  skyBackdropGroup: THREE.Group | null;
  deepSpace3DGroup: THREE.Group | null;
  config: typeof config;
  planets: PlanetWrapper[];
  sun: THREE.Mesh | null;
  orbitGroup: THREE.Group | null;
  relativeOrbitGroup: THREE.Group | null;
  zodiacGroup: THREE.Group | null;
  starsRef: { value: THREE.Group | null };
  milkyWay: MilkyWayController | null;
  milkyWay3D: MilkyWay3DController | null;
  starCloseup: StarCloseupController | null;
  skyTileStreamer: StarSkyTileStreamer | null;
  starOctreeStreamer: StarOctreeStreamer | null;
  proceduralGalaxyStars: ProceduralGalaxyStarsController | null;
  binaryStarOrbits: BinaryStarOrbitsController | null;
  deepSkyGroup: THREE.Group | null;
  uiControls: GUIControls | null;
  rabbit: RabbitSystem | null;
  cameraNavigation: CameraNavigationController | null;
  nomenclature: PlanetaryNomenclatureController | null;
  graticule: PlanetaryGraticuleController | null;
  smallBodies: SmallBodiesController | null;
  solarBoundaries: SolarBoundariesController | null;
  earthConstellations: EarthConstellationsController | null;
  earthGeoLayers: EarthGeoLayersController | null;
  earthPcGlobe: EarthPcGlobeController | null;
  earthScienceLayers: EarthScienceLayersController | null;
  earthAtmosphereFlow: EarthAtmosphereFlowController | null;
  earthMapOverlay: EarthMapOverlayController | null;
  planetaryCutaways: PlanetaryCutawaysController | null;
  planetaryMeasure: PlanetaryMeasureController | null;
  solarSystemRealism: SolarSystemRealismController | null;
  spacecraftFleets: SpacecraftFleetsController | null;
  exoplanets: ExoplanetsController | null;
  extragalactic: ExtragalacticUniverseController | null;
  realGalaxyCatalog: RealGalaxyCatalogController | null;
  proceduralUniverseGalaxies: ProceduralUniverseGalaxiesController | null;
  galaxyCloseup3D: GalaxyCloseup3DController | null;
  galacticDeepSky3D: GalacticDeepSky3DController | null;
  tourEngine: TourEngine | null;
  clock: THREE.Clock;
  magneticFieldTime: number;
  shadowLight: THREE.SpotLight | null;
  sunLight: THREE.PointLight | null;
  magneticFieldsGroup: THREE.Group | null;
  missionGroup: THREE.Group | null;
  cleanupMissionInteraction: (() => void) | null;
  stats: Stats | null;
  ambientLight: THREE.AmbientLight | null;
  private worldHeadlampLight: THREE.DirectionalLight | null;
  private fgHeadlampLight: THREE.DirectionalLight | null;
  private tempHeadlampDir: THREE.Vector3;
  private frameCount: number;
  private currentFps: number;
  private fpsAccumTime: number;
  private fpsAccumFrames: number;
  private readonly frameDeltaRing: Float32Array;
  private readonly cpuUpdateRing: Float32Array;
  private readonly renderMsRing: Float32Array;
  private perfRingIdx: number;
  private perfRingCount: number;
  private lastPerfFrameTs: number;
  private perfCaptureEnabled: boolean;
  private devHarnessActive: boolean;
  private boundOnWindowResize: () => void;
  private fgSunLightCache: THREE.Object3D | null;
  private sunFieldCache: THREE.Object3D | null;
  private sunFieldBasicCache: THREE.Object3D | null;
  readonly subsystems: SubsystemRegistry;
  readonly store: typeof simStore;
  lazySubsystems: LazySubsystemHub | null;
  private readonly cleanups: Array<() => void>;
  private disposed = false;
  private frameCtx: FrameUpdateContext | null;
  private tempSunWorldPos: THREE.Vector3;
  private galacticCenterLocal: THREE.Vector3;
  private tempGalacticPivot: THREE.Vector3;
  private currentAppliedDpr: number;
  private idleSuperResActive: boolean;
  private lastCameraMotionMs: number;
  private lastDrsFrameTs: number;
  private pointerActiveOnCanvas: boolean;
  private readonly lastCamOffset: THREE.Vector3;
  private readonly lastCamQuat: THREE.Quaternion;
  private lastCamFov: number;
  private hasLastCamPose: boolean;
  private readonly tempCamOffset: THREE.Vector3;

  constructor() {
    this.scene = null;
    this.composition = null;
    this.camera = null;

    this.renderer = null;
    this.controls = null;
    this.universeGroup = null;
    this.skyBackdropGroup = null;
    this.deepSpace3DGroup = null;
    this.config = config;
    this.planets = [];
    this.sun = null;
    this.orbitGroup = null;
    this.relativeOrbitGroup = null;
    this.zodiacGroup = null;
    this.starsRef = { value: null };
    this.milkyWay = null;
    this.milkyWay3D = null;
    this.starCloseup = null;
    this.skyTileStreamer = null;
    this.starOctreeStreamer = null;
    this.proceduralGalaxyStars = null;
    this.binaryStarOrbits = null;
    this.deepSkyGroup = null;
    this.uiControls = null;
    this.rabbit = null;
    this.cameraNavigation = null;
    this.nomenclature = null;
    this.graticule = null;
    this.smallBodies = null;
    this.solarBoundaries = null;
    this.earthConstellations = null;
    this.earthGeoLayers = null;
    this.earthPcGlobe = null;
    this.earthScienceLayers = null;
    this.earthAtmosphereFlow = null;
    this.earthMapOverlay = null;
    this.planetaryCutaways = null;
    this.planetaryMeasure = null;
    this.solarSystemRealism = null;
    this.spacecraftFleets = null;
    this.exoplanets = null;
    this.extragalactic = null;
    this.realGalaxyCatalog = null;
    this.proceduralUniverseGalaxies = null;
    this.galaxyCloseup3D = null;
    this.galacticDeepSky3D = null;
    this.tourEngine = null;
    this.clock = new THREE.Clock();
    this.magneticFieldTime = 0;
    this.shadowLight = null;
    this.sunLight = null;
    this.magneticFieldsGroup = null;
    this.missionGroup = null;
    this.cleanupMissionInteraction = null;
    this.stats = null;
    this.ambientLight = null;
    this.worldHeadlampLight = null;
    this.fgHeadlampLight = null;
    this.tempHeadlampDir = new THREE.Vector3();
    this.frameCount = 0;
    this.currentFps = 0;
    this.fpsAccumTime = 0;
    this.fpsAccumFrames = 0;
    this.frameDeltaRing = new Float32Array(120);
    this.cpuUpdateRing = new Float32Array(120);
    this.renderMsRing = new Float32Array(120);
    this.perfRingIdx = 0;
    this.perfRingCount = 0;
    this.lastPerfFrameTs = 0;
    this.perfCaptureEnabled = false;
    this.devHarnessActive = false;
    this.boundOnWindowResize = this.onWindowResize.bind(this);
    this.fgSunLightCache = null;
    this.sunFieldCache = null;
    this.sunFieldBasicCache = null;
    this.subsystems = new SubsystemRegistry();
    this.store = simStore;
    this.lazySubsystems = null;
    this.cleanups = [];
    this.frameCtx = null;
    this.tempSunWorldPos = new THREE.Vector3();
    this.galacticCenterLocal = getGalacticCenterLocalPos();
    this.tempGalacticPivot = new THREE.Vector3();
    this.currentAppliedDpr = 0;
    this.idleSuperResActive = false;
    this.lastCameraMotionMs = 0;
    this.lastDrsFrameTs = 0;
    this.pointerActiveOnCanvas = false;
    this.lastCamOffset = new THREE.Vector3();
    this.lastCamQuat = new THREE.Quaternion();
    this.lastCamFov = 0;
    this.hasLastCamPose = false;
    this.tempCamOffset = new THREE.Vector3();

    // Note: controls created later as OriginAwareArcballControls after universeGroup exists
  }

  /** Applies active Graphics Quality / DRS pixel-ratio scaling to the GPU framebuffer (CSS UI stays 100% crisp). */
  private applyRenderScale(useIdleSuperRes = false, force = false) {
    if (!this.renderer || !this.composition) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const effDpr = useIdleSuperRes
      ? computeIdlePixelRatio(w, h)
      : computeDrsPixelRatio(w, h);
    if (
      !force &&
      Math.abs(effDpr - this.currentAppliedDpr) < 0.004 &&
      this.idleSuperResActive === useIdleSuperRes
    ) {
      return;
    }
    this.currentAppliedDpr = effDpr;
    this.idleSuperResActive = useIdleSuperRes;
    this.renderer.setPixelRatio(effDpr);
    this.composition.resize(w, h);
    const starMgr = this.starsRef.value?.userData?.manager as
      | { pixelRatioUniform?: { value: number } }
      | undefined;
    if (starMgr?.pixelRatioUniform) {
      starMgr.pixelRatioUniform.value = effDpr;
    }
  }

  private markCameraMotion() {
    this.lastCameraMotionMs = performance.now();
    if (this.idleSuperResActive) {
      this.applyRenderScale(false);
    }
  }

  /**
   * Combined FPS-Driven Dynamic Resolution Scaling (DRS), Motion-Adaptive Shader LOD, and
   * Zero-Jank Dynamic Idle Super-Resolution:
   * - While moving: measures real frametime EMA and adapts render scale (50%..100%) to hold the
   *   target FPS smoothly, while enabling lightweight Motion-LOD on heavy shaders.
   * - ~380 ms after the camera settles: upgrades seamlessly to crisp native Idle Super-Resolution
   *   and restores full shader fidelity.
   */
  private updateDynamicIdleResolution() {
    if (!this.camera || !this.renderer || !this.composition) return;

    const now = performance.now();
    const rawFrameDeltaMs = this.lastDrsFrameTs > 0 ? now - this.lastDrsFrameTs : 16.67;
    this.lastDrsFrameTs = now;

    const vPos = this.controls?.getVirtualPosition?.();
    const vTarget = this.controls?.getVirtualTarget?.();
    if (vPos && vTarget) {
      this.tempCamOffset.subVectors(vPos, vTarget);
    } else {
      this.tempCamOffset.copy(this.camera.position);
    }

    let moving =
      this.pointerActiveOnCanvas ||
      isFocusAnimating() ||
      isSmoothDeepSpaceFlightActive() ||
      (!config.stop && Math.abs(config.simulationSpeed) >= 3600);

    if (!moving && this.hasLastCamPose) {
      const refMag = Math.max(this.lastCamOffset.length(), 1e-6);
      const posRelDelta = this.tempCamOffset.distanceTo(this.lastCamOffset) / refMag;
      const quatDot = Math.abs(this.camera.quaternion.dot(this.lastCamQuat));
      const fovDelta = Math.abs(this.camera.fov - this.lastCamFov);
      // Tolerate residual exponential Arcball damping tails so Idle Super-Resolution kicks in promptly at rest
      if (posRelDelta > 1.5e-4 || quatDot < 0.999995 || fovDelta > 1e-3) {
        moving = true;
      }
    }

    this.lastCamOffset.copy(this.tempCamOffset);
    this.lastCamQuat.copy(this.camera.quaternion);
    this.lastCamFov = this.camera.fov;
    this.hasLastCamPose = true;

    if (moving) {
      this.markCameraMotion();
    }

    const idleEnabled = isIdleSuperResEnabled();
    const settled = !moving && now - this.lastCameraMotionMs >= 380;

    // Advance FPS-driven DRS whenever we are NOT locked in stationary Idle Super-Resolution
    if (!settled || !idleEnabled) {
      stepDrsController(rawFrameDeltaMs, now, moving);
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const motionDpr = computeDrsPixelRatio(w, h);
    const idleDpr = computeIdlePixelRatio(w, h);
    const useIdle = idleEnabled && settled && idleDpr > motionDpr + 0.015;

    setRuntimeMotionState(moving || !settled, useIdle);

    if (useIdle) {
      this.applyRenderScale(true);
    } else if (this.idleSuperResActive || isDrsActive()) {
      this.applyRenderScale(false);
    }
  }

  /** Handles browser window resize, updating camera aspect ratio and resolution-dependent systems. */
  onWindowResize() {
    if (!this.camera || !this.renderer || !this.composition) return;
    this.lastCameraMotionMs = performance.now();
    this.applyRenderScale(false, true);

    resizeMissionVisuals(window.innerWidth, window.innerHeight);
    resizeRelativeOrbits(window.innerWidth, window.innerHeight);
    resizeHeliocentricOrbits(window.innerWidth, window.innerHeight);
    resizeExoplanetOrbits(window.innerWidth, window.innerHeight);
    resizeMoons(window.innerWidth, window.innerHeight);
    resizePlanets(window.innerWidth, window.innerHeight);
  }

  /** Initializes the entire simulation: scene, planets, GUI, stars, and starts the animation loop. */
  async init(): Promise<void> {
    try {
      this.stats = new Stats();
      this.stats.dom.style.display = 'none';
      this.stats.dom.id = 'fps-stats';
      document.body.appendChild(this.stats.dom);

      Logger.log('White Rabbit Version: 1.3 (Class-based Init)');
      const loading = document.getElementById('loading');
      if (loading) {
        loading.textContent = `Initializing... (Base: ${import.meta.env.BASE_URL})`;
      }

      // 1. Setup Scene
      if (loading) loading.textContent = 'Creating Scene...';
      const {
        scene,
        camera,
        renderer,
        orbitGroup,
        zodiacGroup,
        sunLight,
        shadowLight,
        ambientLight,
      } = await createScene();

      this.scene = scene;
      this.camera = camera;
      this.renderer = renderer;
      this.orbitGroup = orbitGroup;
      this.zodiacGroup = zodiacGroup;
      this.shadowLight = shadowLight;
      this.sunLight = sunLight;
      this.ambientLight = ambientLight;

      // 1.1 Init CompositionManager & Adaptive GPU Quality Profile
      detectHardwareQuality(renderer);
      this.composition = new CompositionManager(renderer, camera);
      this.composition.worldScene = scene; // Use the created scene as World Layer
      this.lastCameraMotionMs = performance.now();
      this.applyRenderScale(false, true);
      const onQualityChange = () => {
        this.lastCameraMotionMs = performance.now();
        this.applyRenderScale(false, true);
      };
      window.addEventListener(QUALITY_CHANGE_EVENT, onQualityChange);
      this.cleanups.push(() => window.removeEventListener(QUALITY_CHANGE_EVENT, onQualityChange));

      const domEl = renderer.domElement;
      const onCanvasPointerDown = () => {
        this.pointerActiveOnCanvas = true;
        this.markCameraMotion();
      };
      const onGlobalPointerUp = () => {
        if (this.pointerActiveOnCanvas) {
          this.pointerActiveOnCanvas = false;
          this.lastCameraMotionMs = performance.now();
        }
      };
      const onCanvasWheel = () => this.markCameraMotion();
      domEl.addEventListener('pointerdown', onCanvasPointerDown, { passive: true });
      domEl.addEventListener('touchstart', onCanvasPointerDown, { passive: true });
      domEl.addEventListener('wheel', onCanvasWheel, { passive: true });
      window.addEventListener('pointerup', onGlobalPointerUp, { passive: true });
      window.addEventListener('pointercancel', onGlobalPointerUp, { passive: true });
      window.addEventListener('touchend', onGlobalPointerUp, { passive: true });
      this.cleanups.push(() => {
        domEl.removeEventListener('pointerdown', onCanvasPointerDown);
        domEl.removeEventListener('touchstart', onCanvasPointerDown);
        domEl.removeEventListener('wheel', onCanvasWheel);
        window.removeEventListener('pointerup', onGlobalPointerUp);
        window.removeEventListener('pointercancel', onGlobalPointerUp);
        window.removeEventListener('touchend', onGlobalPointerUp);
      });

      // Add Sun Light to Foreground Scene (to light probes)
      const fgSunLight = sunLight.clone();
      fgSunLight.name = 'ForegroundSunLight';
      this.composition.foregroundScene.add(fgSunLight);

      window.scene = scene; // Expose for debugging

      // Create Universe Group (Root for all celestial objects)
      this.universeGroup = new THREE.Group();
      this.composition.worldScene.add(this.universeGroup);

      // Background Scene groups:
      // - skyBackdropGroup: infinite-distance backdrop (Milky Way, DSO reticles, Zodiac icons) -> rotated with Ecliptic/Equatorial, locked at origin
      // - deepSpace3DGroup: true 3D interstellar space (867k Gaia stars, asterisms, constellations) -> synced 1:1 with universeGroup position & tilt!
      this.skyBackdropGroup = new THREE.Group();
      this.skyBackdropGroup.name = 'SkyBackdropGroup';
      this.composition.backgroundScene.add(this.skyBackdropGroup);

      this.deepSpace3DGroup = new THREE.Group();
      this.deepSpace3DGroup.name = 'DeepSpace3DGroup';
      this.composition.backgroundScene.add(this.deepSpace3DGroup);

      // Add lights to universeGroup
      this.universeGroup.add(sunLight);
      this.universeGroup.add(shadowLight);
      // AmbientLight in scene.ts was added to worldScene and acts globally on layers 0 & 1.
      // Camera-aligned Planetarium Headlamp lights (intensity 0 by default -> zero overhead unless active)
      this.worldHeadlampLight = new THREE.DirectionalLight(0xf4f8ff, 0);
      this.composition.worldScene.add(this.worldHeadlampLight);
      this.composition.worldScene.add(this.worldHeadlampLight.target);
      this.fgHeadlampLight = new THREE.DirectionalLight(0xf4f8ff, 0);
      this.composition.foregroundScene.add(this.fgHeadlampLight);
      this.composition.foregroundScene.add(this.fgHeadlampLight.target);

      // Add groups to universe / background
      this.universeGroup.add(orbitGroup);
      this.deepSpace3DGroup.add(zodiacGroup);

      // Create OriginAwareArcballControls - extends ArcballControls with origin-aware positioning
      // Intercepts camera movement and moves universe group instead for float32 precision
      if (scene && this.universeGroup) {
        this.controls = new OriginAwareArcballControls(
          camera,
          renderer.domElement,
          scene,
          this.universeGroup
        );
        // Force initial update to calculate correct rotation/up vector before first render
        this.controls.update();
      }
      if (this.controls) {
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        if (typeof this.controls.setGizmosVisible === 'function') {
          this.controls.setGizmosVisible(false);
        }
      }
      if (this.controls) window.controls = this.controls; // Expose for debugging

      const asterismsGroup = new THREE.Group();
      this.deepSpace3DGroup.add(asterismsGroup);
      asterismsGroup.visible = config.showAsterisms;

      zodiacGroup.visible = config.showZodiacs;

      const constellationsGroup = new THREE.Group();
      this.deepSpace3DGroup.add(constellationsGroup);
      constellationsGroup.visible = config.showConstellations;

      // 1.5 Create Zodiac Signs
      const textureLoader = new THREE.TextureLoader();
      const zodiacSignsGroup = createZodiacSigns(this.skyBackdropGroup, textureLoader);

      // 1.6 Create Habitable Zone
      const habitableZone = createHabitableZone(this.universeGroup);

      // 2. Create Planets & Sun (Immediate)
      if (loading) loading.textContent = 'Loading Planets...';
      const { planets, sun } = createPlanets(this.universeGroup, orbitGroup, renderer);
      this.planets = planets;
      this.sun = sun;

      // 2.5 Create Magnetic Fields
      this.setupMagneticFields();

      this.relativeOrbitGroup = new THREE.Group();
      this.universeGroup.add(this.relativeOrbitGroup);

      // 2.5 Create 3D close-up spectral star renderer (Float64 camera-relative in root scene, 0 GPU cost when far)
      this.starCloseup = createStarCloseup(this.scene);

      // 3. Setup GUI & Interactions (Immediate)
      if (loading) loading.textContent = 'Setting up GUI...';

      if (this.controls && this.magneticFieldsGroup && this.universeGroup) {
        this.uiControls = setupGUI(
          planets,
          sun,
          orbitGroup,
          this.relativeOrbitGroup,
          zodiacGroup,
          asterismsGroup,
          this.starsRef,
          renderer,
          camera,
          this.controls,
          zodiacSignsGroup,
          habitableZone,
          this.magneticFieldsGroup, // Use the stored group
          this.universeGroup,
          constellationsGroup,
          this.ambientLight // Pass ambientLight
        );
        void initI18n();
      }

      setupTooltipSystem(camera, planets, sun, this.starsRef, zodiacGroup, asterismsGroup);
      const syncScene = () =>
        syncFullSceneFromConfig({
          sun,
          planets,
          orbitGroup: this.orbitGroup,
          relativeOrbitGroup: this.relativeOrbitGroup,
          universeGroup: this.universeGroup,
          magneticFieldsGroup: this.magneticFieldsGroup,
          habitableZone,
          zodiacGroup,
          asterismsGroup,
          constellationsGroup,
          zodiacSignsGroup,
          starsRef: this.starsRef,
          renderer: this.renderer,
          getMilkyWay: () => this.milkyWay,
          getMilkyWay3D: () => this.milkyWay3D,
          getDeepSkyGroup: () => this.deepSkyGroup,
          getSmallBodies: () => this.smallBodies,
          getEarthConstellations: () => this.earthConstellations,
          getSolarBoundaries: () => this.solarBoundaries,
          getSpacecraftFleets: () => this.spacecraftFleets,
          getExoplanets: () => this.exoplanets,
        });

      if (this.controls) {
        setupFocusMode(camera, this.controls, planets, sun, this.starsRef);
        initAutoRealScaleListener();
        this.cameraNavigation = new CameraNavigationController({
          camera,
          controls: this.controls,
          domElement: renderer.domElement,
          planets,
          sun,
          onShareStateRestored: syncScene,
        });
        this.nomenclature = new PlanetaryNomenclatureController(planets, this.controls);
        this.subsystems.register({
          name: 'nomenclature',
          update: (ctx) => this.nomenclature?.update(ctx.camera),
        });
        this.graticule = new PlanetaryGraticuleController(sun, planets);
        this.subsystems.register({
          name: 'graticule',
          update: (ctx) => this.graticule?.update(ctx.camera),
          dispose: () => this.graticule?.dispose(),
        });
        if (this.universeGroup) {
          this.smallBodies = new SmallBodiesController(this.universeGroup);
          const earthWrapper = planets.find((p) => p.data.name === 'Earth');
          if (earthWrapper) {
            this.earthConstellations = new EarthConstellationsController(
              this.universeGroup,
              earthWrapper.mesh,
              earthWrapper.data.radius || 1
            );
          }
          this.spacecraftFleets = new SpacecraftFleetsController(this.universeGroup, planets, sun);
          this.solarBoundaries = new SolarBoundariesController(this.universeGroup);
          this.earthGeoLayers = new EarthGeoLayersController(planets, this.controls);
          this.earthPcGlobe = new EarthPcGlobeController(planets, this.controls);
          this.earthScienceLayers = new EarthScienceLayersController(planets, this.controls);
          this.earthAtmosphereFlow = new EarthAtmosphereFlowController(planets);
          this.earthMapOverlay = new EarthMapOverlayController(planets);
          setupEarthAtlasWindow(planets);
          this.planetaryCutaways = new PlanetaryCutawaysController(planets, sun, 4.65);
          this.planetaryMeasure = this.renderer
            ? new PlanetaryMeasureController(this.renderer.domElement)
            : null;
          this.solarSystemRealism = new SolarSystemRealismController(sun, planets);

          this.subsystems
            .register({
              name: 'earthGeoLayers',
              update: (ctx) => this.earthGeoLayers?.update(ctx.camera),
            })
            .register({
              name: 'earthPcGlobe',
              update: (ctx) => this.earthPcGlobe?.update(ctx.camera, ctx.delta),
            })
            .register({
              name: 'earthScienceLayers',
              update: (ctx) => this.earthScienceLayers?.update(ctx.camera, ctx.delta),
            })
            .register({
              name: 'earthAtmosphereFlow',
              update: (ctx) => this.earthAtmosphereFlow?.update(ctx.delta, this.renderer),
            })
            .register({
              name: 'earthMapOverlay',
              update: (ctx) => this.earthMapOverlay?.update(ctx.camera, ctx.sun, ctx.ambientLight),
            })
            .register({
              name: 'planetaryCutaways',
              update: (ctx) => this.planetaryCutaways?.update(ctx.camera, ctx.sun, ctx.date),
            })
            .register(this.solarSystemRealism)
            .register({
              name: 'planetaryMeasure',
              update: (ctx) => this.planetaryMeasure?.update(ctx),
              dispose: () => this.planetaryMeasure?.dispose(),
            })
            .register({
              name: 'smallBodies',
              update: (ctx) => this.smallBodies?.update(ctx.date, this.renderer),
            })
            .register({
              name: 'solarBoundaries',
              update: (ctx) => this.solarBoundaries?.update(ctx.delta),
            })
            .register({
              name: 'earthConstellations',
              update: (ctx) => this.earthConstellations?.update(ctx.date),
            })
            .register({
              name: 'spacecraftFleets',
              update: (ctx) => this.spacecraftFleets?.update(ctx.date, ctx.camera),
            });
        }
        if (this.deepSpace3DGroup) {
          this.exoplanets = new ExoplanetsController(this.deepSpace3DGroup, this.scene ?? undefined);
          this.subsystems.register({
            name: 'exoplanets',
            update: (ctx) => this.exoplanets?.update(ctx.date, ctx.virtualCamPos ?? undefined),
          });
        }
        if (this.scene) {
          this.extragalactic = new ExtragalacticUniverseController(this.scene);
          this.realGalaxyCatalog = new RealGalaxyCatalogController(this.scene);
          this.proceduralUniverseGalaxies = new ProceduralUniverseGalaxiesController(this.scene);
          setActiveProceduralUniverseGalaxies(this.proceduralUniverseGalaxies);
          this.galaxyCloseup3D = new GalaxyCloseup3DController(this.scene);
          setActiveGalaxyCloseup3D(this.galaxyCloseup3D);
          this.galacticDeepSky3D = new GalacticDeepSky3DController(this.scene);
          this.binaryStarOrbits = new BinaryStarOrbitsController(this.scene);
          setActiveBinaryStarOrbits(this.binaryStarOrbits);
          this.subsystems
            .register(this.binaryStarOrbits)
            .register(this.realGalaxyCatalog)
            .register(this.proceduralUniverseGalaxies)
            .register(this.galaxyCloseup3D)
            .register({
              name: 'extragalactic',
              update: (ctx) => {
                if (ctx.virtualCamPos && ctx.universeRotation) {
                  this.extragalactic?.update(ctx.camera, ctx.virtualCamPos, ctx.universeRotation);
                }
              },
            })
            .register({
              name: 'galacticDeepSky3D',
              update: (ctx) => {
                if (ctx.virtualCamPos && ctx.universeRotation) {
                  this.galacticDeepSky3D?.update(ctx.virtualCamPos, ctx.universeRotation, ctx.delta);
                }
              },
            });
          if (this.skyBackdropGroup) {
            this.skyTileStreamer = new StarSkyTileStreamer(this.skyBackdropGroup, this.starsRef);
            this.subsystems.register(this.skyTileStreamer);
          }
          if (this.composition) {
            this.starOctreeStreamer = new StarOctreeStreamer(
              this.composition.backgroundScene,
              this.starsRef
            );
            this.subsystems.register(this.starOctreeStreamer);
            this.proceduralGalaxyStars = new ProceduralGalaxyStarsController(
              this.composition.backgroundScene,
              this.starsRef
            );
            setActiveProceduralGalaxyStars(this.proceduralGalaxyStars);
            this.subsystems.register(this.proceduralGalaxyStars);
          }

          // Centralized lazy loader hub for Looking Glass Sky View, ALICE Cockpit, Farah Easter Egg & VR Mode
          this.lazySubsystems = new LazySubsystemHub({
            renderer,
            scene: this.scene,
            composition: this.composition,
            camera,
            controls: this.controls,
            planets,
            sun,
            starsRef: this.starsRef,
            subsystems: this.subsystems,
            getHideableSkyGroups: () => [
              this.missionGroup,
              this.orbitGroup,
              this.relativeOrbitGroup,
              this.spacecraftFleets?.group,
              this.earthConstellations?.group,
              this.smallBodies?.group,
            ],
            onSceneSync: syncScene,
          });
          this.cleanups.push(() => this.lazySubsystems?.dispose());
        }
        if (this.universeGroup && this.orbitGroup && this.relativeOrbitGroup) {
          this.tourEngine = new TourEngine({
            camera,
            controls: this.controls,
            planets,
            sun,
            universeGroup: this.universeGroup,
            orbitGroup: this.orbitGroup,
            relativeOrbitGroup: this.relativeOrbitGroup,
            ambientLight: this.ambientLight,
            onSceneSync: syncScene,
          });
          this.subsystems.register({
            name: 'tourEngine',
            update: (ctx) => this.tourEngine?.update(ctx.camera, ctx.delta),
          });
        }

        // Sync runtime visibility toggles via strongly-typed EventBus (bridged with window CustomEvents)
        this.cleanups.push(
          appEvents.on('whiterabbit:layer-toggle', (detail) => {
            if (!detail) return;
            if (detail.key === 'showSmallBodies') this.smallBodies?.setVisible(detail.visible);
            else if (detail.key === 'showEarthConstellations')
              this.earthConstellations?.setVisible(detail.visible);
            else if (detail.key === 'showEarthDebris')
              this.earthConstellations?.setDebrisVisible(detail.visible);
            else if (detail.key === 'showHeliosphere')
              this.solarBoundaries?.setHeliosphereVisible(detail.visible);
            else if (detail.key === 'showOortCloud')
              this.solarBoundaries?.setOortCloudVisible(detail.visible);
            else if (detail.key === 'showSpacecraftFleets')
              this.spacecraftFleets?.setVisible(detail.visible);
            else if (detail.key === 'showExoplanets') this.exoplanets?.setVisible(detail.visible);
          })
        );
      }

      // Create dedicated group for missions
      // We add it to universeGroup so it moves with the rest of the solar system during origin rebasing
      this.missionGroup = new THREE.Group();
      if (this.universeGroup) {
        this.universeGroup.add(this.missionGroup);
      }
      initializeMissions(this.missionGroup);
      // IDENTITY RULE: Probes must be direct children of Scene (not missionGroup)
      // This ensures probe.matrixWorld matches probe.matrix (no parent transforms)
      // The rebased coordinates are: probe.position = helio - virtualCameraPos
      setMissionProbeScene(this.composition.foregroundScene); // NEW: Probes in Foreground Scene

      // Setup Mission Interaction (Click to Select)
      // We pass the domElement to listen for clicks
      if (this.camera) {
        this.cleanupMissionInteraction = setupMissionInteraction(
          this.camera,
          this.missionGroup,
          this.renderer ? this.renderer.domElement : document.body
        );
      }

      window.updateMissions = () => {
        updateMissions();
        syncMissionProbes();
      };

      // Listen for mission visibility changes via EventBus to toggle linked celestial bodies (e.g. Tesla Roadster)
      this.cleanups.push(
        appEvents.on('mission-visibility-changed', (detail) => {
          if (detail && detail.missionId === 'teslaRoadster') {
            const roadster = this.planets.find((p) => p.data.name === 'Tesla Roadster');
            if (roadster) {
              const isVisible = config.showMissions.teslaRoadster;
              if (roadster.group) {
                roadster.group.visible = isVisible;
              }
              if (roadster.orbitLine) {
                roadster.orbitLine.visible = isVisible;
              }
            }
          }
        })
      );

      // Initialize relative orbits
      updateRelativeOrbits(orbitGroup, this.relativeOrbitGroup, planets, sun);

      // 3.1 Setup Simulation Control API
      if (this.controls && this.magneticFieldsGroup && this.universeGroup) {
        window.SimulationControl = new SimulationControl(
          planets,
          sun,
          orbitGroup,
          zodiacGroup,
          asterismsGroup,
          this.starsRef,
          camera,
          this.controls,
          zodiacSignsGroup,
          habitableZone,
          this.magneticFieldsGroup,
          this.universeGroup,
          this.jumpToDate
        );
      }

      // Force initial resolution update & bind unified window resize handler (composition + all Line2 systems)
      window.addEventListener('resize', this.boundOnWindowResize);
      this.cleanups.push(() => window.removeEventListener('resize', this.boundOnWindowResize));
      this.onWindowResize();

      // Apply configured initial reference plane (e.g. 'Ecliptic' -23.44° tilt) so scene matches UI state
      if (this.universeGroup) {
        updateReferencePlane(config.referencePlane, this.universeGroup);
      }

      // Register live System Diagnostics provider (works in both dev & production; profiling turns on only when System tab is open)
      ensureRuntimeErrorCapture();
      registerSystemDiagnosticsProvider({
        getSnapshot: () => this.buildSystemDiagnosticsSnapshot(),
        setProfilingActive: (active: boolean) => {
          const shouldCapture = active || this.devHarnessActive;
          this.perfCaptureEnabled = shouldCapture;
          this.subsystems.profilingEnabled = shouldCapture;
          if (!shouldCapture) {
            this.lastPerfFrameTs = 0;
          }
        },
      });
      this.cleanups.push(() => registerSystemDiagnosticsProvider(null));

      // Attach dev-only / opt-in URL debug & MCP harness (stripped from normal prod boot)
      const wantsDebugHarness =
        import.meta.env.DEV ||
        (typeof window !== 'undefined' &&
          (window.location.search.includes('debugHud=1') ||
            window.location.search.includes('selftest=')));
      if (
        wantsDebugHarness &&
        this.renderer &&
        this.camera &&
        this.controls &&
        this.sun &&
        this.orbitGroup &&
        this.relativeOrbitGroup &&
        this.universeGroup
      ) {
        this.devHarnessActive = true;
        this.perfCaptureEnabled = true;
        this.subsystems.profilingEnabled = true;
        const harnessCtx = {
          renderer: this.renderer,
          camera: this.camera,
          controls: this.controls,
          planets: this.planets,
          sun: this.sun,
          shadowLight: this.shadowLight,
          orbitGroup: this.orbitGroup,
          relativeOrbitGroup: this.relativeOrbitGroup,
          zodiacSignsGroup,
          universeGroup: this.universeGroup,
          renderNow: () => this.renderSceneFrame(),
          getFrameCount: () => this.frameCount,
          getFps: () => this.currentFps,
          getPerfSnapshot: () => this.getPerfSnapshot(),
          getRenderCounters: () => ({
            invoked: this.regularRenderInvoked,
            completed: this.regularRenderCompleted,
          }),
          syncScene,
          composition: this.composition,
          subsystems: this.subsystems,
          lazySubsystems: this.lazySubsystems,
          getStarStreamingTelemetry: () => ({
            skyTiles: this.skyTileStreamer?.getTelemetry() ?? null,
            octree: this.starOctreeStreamer?.getTelemetry() ?? null,
            proceduralGalaxy: this.proceduralGalaxyStars?.getTelemetry() ?? null,
            binaryOrbits: this.binaryStarOrbits?.getTelemetry() ?? null,
            realGalaxies: this.realGalaxyCatalog?.getTelemetry() ?? null,
            proceduralGalaxies: this.proceduralUniverseGalaxies?.getTelemetry() ?? null,
            galaxyCloseup: this.galaxyCloseup3D?.getTelemetry() ?? null,
          }),
          getSolarSystemRealismTelemetry: () => this.solarSystemRealism?.getTelemetry() ?? null,
        };
        void import('../api/debugHarness').then(({ attachSimDebugHarness }) => {
          attachSimDebugHarness(harnessCtx);
        });
      }

      // 3.5 Setup Rabbit Intro (VR Mode is handled lazily by LazySubsystemHub)
      this.rabbit = createRabbit(renderer);

      // 4. Remove Loading Screen (Immediate)
      if (loading) {
        loading.style.opacity = '0';
        loading.style.pointerEvents = 'none';
      }

      // 6. Initialize Music System (After page is interactive)
      setTimeout(() => {
        musicSystem.init();
      }, 100);

      // 7. Load Milky Way Backdrop (inner skybox) + 3D Milky Way Galaxy (outer crossfade) + Deep-Sky Objects + 3D Gaia Stars
      this.milkyWay = createMilkyWayBackdrop(this.skyBackdropGroup);
      this.milkyWay3D = createMilkyWay3D(this.deepSpace3DGroup);
      const dsoPromise = createDeepSkyObjects(this.skyBackdropGroup);

      Promise.all([createStarfield(this.deepSpace3DGroup), dsoPromise])
        .then(([{ stars, rawData, manager }, { group: deepSkyGroup }]) => {
          this.deepSkyGroup = deepSkyGroup;
          if (stars) {
            stars.userData.milkyWay = this.milkyWay;
            stars.userData.milkyWay3D = this.milkyWay3D;
            stars.userData.deepSkyGroup = deepSkyGroup;
            stars.userData.skyTileStreamer = this.skyTileStreamer;
            stars.userData.starOctreeStreamer = this.starOctreeStreamer;
            stars.userData.proceduralGalaxyStars = this.proceduralGalaxyStars;
            stars.userData.binaryStarOrbits = this.binaryStarOrbits;
            stars.userData.realGalaxyCatalog = this.realGalaxyCatalog;
            stars.userData.proceduralUniverseGalaxies = this.proceduralUniverseGalaxies;
            stars.userData.galaxyCloseup3D = this.galaxyCloseup3D;
            this.starsRef.value = stars;
            window.dispatchEvent(new CustomEvent('whiterabbit:stars-changed'));
            manager.setEpoch(config.date);
            if (this.camera) manager.setFov(this.camera.fov);
            createAsterisms(zodiacGroup, asterismsGroup, rawData, manager);
            createConstellations(constellationsGroup); // Add boundaries to dedicated group
            alignZodiacSigns(zodiacSignsGroup);
          }
        })
        .catch((err) => Logger.error('Error loading stars / deep-sky catalog:', err));

      // Start Animation Loop via Three.js setAnimationLoop (seamless WebXR 72/90Hz + desktop rAF)
      renderer.setAnimationLoop(() => {
        this.update();
      });

      // Asynchronously pre-warm S2 terrain & atmosphere shaders during post-startup idle time
      // so focusing any S2 body (Moon, Mars, Earth, Venus, etc.) has zero shader compile stutter.
      if (config.enableS2Terrain) {
        const targetScene = this.scene;
        setTimeout(() => {
          if (this.renderer && this.camera && config.enableS2Terrain) {
            void warmupS2Shaders(this.renderer, this.camera, targetScene, {
              prioritySurfaceMode: 1,
              priorityHasAlbedo: false,
              landingDelayMs: 2500,
              includeLanding: true,
            });
          }
        }, 2500);
      }
    } catch (error) {
      Logger.error('Initialization error:', error);
      const loadingEl = document.getElementById('loading');
      if (loadingEl) {
        loadingEl.textContent = `Error loading simulation: ${error instanceof Error ? error.message : 'Unknown error'}`;
        loadingEl.style.color = 'red';
      }
    }
  }

  /** Creates magnetic field visualizations for the Sun and all bodies with magnetic field data. */
  setupMagneticFields() {
    this.magneticFieldsGroup = new THREE.Group();
    this.magneticFieldsGroup.visible = config.showMagneticFields;
    if (!this.universeGroup) return;
    this.universeGroup.add(this.magneticFieldsGroup);

    // Sun field - Basic
    if (this.sun) {
      const sunFieldBasic = createSunMagneticFieldBasic(this.sun);
      if (sunFieldBasic) {
        sunFieldBasic.visible = config.showSunMagneticFieldBasic;
        this.universeGroup.add(sunFieldBasic);
      }
    }

    // Sun field - Parker Spiral
    if (this.sun) {
      const sunField = createSunMagneticField(this.sun);
      if (sunField) {
        sunField.visible = config.showSunMagneticField;
        this.universeGroup.add(sunField);
      }
    }

    this.planets.forEach((p) => {
      if (p.data.magneticField) {
        const field = createMagneticField(p.data, p.data.radius);
        if (field) p.mesh.add(field);
      }
      p.moons?.forEach((m) => {
        if (m.data.magneticField) {
          const field = createMagneticField(m.data, m.data.radius);
          if (field) m.mesh.add(field);
        }
      });
    });
  }

  /** Main animation loop callback - runs update() on each frame. */
  animate = () => {
    requestAnimationFrame(this.animate);
    this.update();
  };

  /** Per-frame update: advances time, updates all subsystems, and renders the scene. */
  update() {
    if (!this.scene || !this.camera || !this.renderer) return;

    if (this.stats) {
      if (this.config.showFPS) {
        if (this.stats.dom.style.display === 'none') {
          this.stats.dom.style.display = 'block';
        }
        this.stats.begin();
      } else {
        if (this.stats.dom.style.display !== 'none') {
          this.stats.dom.style.display = 'none';
        }
      }
    }

    const perfStart = this.perfCaptureEnabled ? performance.now() : 0;
    const delta = this.clock.getDelta();
    this.frameCount++;
    this.fpsAccumTime += delta;
    this.fpsAccumFrames++;
    if (this.fpsAccumTime >= 0.5) {
      this.currentFps = Math.round(this.fpsAccumFrames / this.fpsAccumTime);
      this.fpsAccumTime = 0;
      this.fpsAccumFrames = 0;
    }

    if (!config.stop) {
      const secondsToAdd = config.simulationSpeed * delta;
      config.date.setTime(config.date.getTime() + secondsToAdd * 1000);
      this.magneticFieldTime += delta * config.simulationSpeed * 0.00025;
    }

    if (this.uiControls) {
      updateUI(this.uiControls.uiState, this.uiControls);
    }
    if (this.sun) {
      updatePlanets(this.planets, this.sun, this.shadowLight, this.sunLight, this.camera || null);
    }
    if (this.universeGroup && this.sun) {
      updateCoordinateSystem(this.universeGroup, this.planets, this.sun);
    }
    if (this.orbitGroup && this.relativeOrbitGroup && this.sun) {
      updateRelativeOrbits(this.orbitGroup, this.relativeOrbitGroup, this.planets, this.sun);
    }
    if (this.orbitGroup) {
      updateAllOrbitGradients(this.orbitGroup, this.planets);
    }
    updateAllMoonOrbitGradients(this.planets);
    this.rabbit?.update(delta);
    this.lazySubsystems?.vrMode?.update(delta);

    // Update controls first to ensure universe position is final for this frame
    this.controls?.update();

    if (this.controls) {
      if (this.camera) {
        updateFocusMode(this.camera, this.controls);
      }
      this.cameraNavigation?.update(delta);

      // Adaptive deep-space zoom speed + seamless Sun <-> Sagittarius A* pivot glide
      // when not focused on a celestial body: zooming out centers rotation on Sgr A*,
      // and zooming back in smoothly glides straight back into the Orion Spur & Sun!
      if (!getFocusedObject()) {
        const orbitDistScene = this.controls
          .getVirtualPosition()
          .distanceTo(this.controls.target);
        const orbitDistLy = (orbitDistScene / PARSEC_TO_SCENE) * 3.261563777;

        if (this.universeGroup) {
          // Only smoothly shift the Milky Way overview pivot (Sun <-> Sgr A*) when manually orbiting
          // the Milky Way itself — NEVER during deep-space flights (e.g. M87 -> M1 Crab Nebula)
          // or when inspecting an extragalactic galaxy or 3D galactic nebula/cluster!
          const targetDistLy =
            (this.controls.target.length() / PARSEC_TO_SCENE) * 3.261563777;
          if (
            targetDistLy < 35000 &&
            !isSmoothDeepSpaceFlightActive() &&
            !this.galacticDeepSky3D?.isActive()
          ) {
            const p = Math.max(0, Math.min(1, (orbitDistLy - 12000) / (75000 - 12000)));
            const pivotBlend = p * p * (3 - 2 * p);
            this.tempGalacticPivot
              .copy(this.galacticCenterLocal)
              .applyEuler(this.universeGroup.rotation)
              .multiplyScalar(pivotBlend);
            this.controls.applyGalacticPivot(this.tempGalacticPivot);
          }
        }

        const distAU = orbitDistScene / AU_TO_SCENE;
        if (distAU > 250000000) {
          this.controls.scaleFactor = 1.66;
        } else if (distAU > 5000000) {
          this.controls.scaleFactor = 1.56;
        } else if (distAU > 100000) {
          this.controls.scaleFactor = 1.46;
        } else if (distAU > 2500) {
          this.controls.scaleFactor = 1.35;
        } else if (distAU > 50) {
          this.controls.scaleFactor = 1.22;
        } else {
          this.controls.scaleFactor = 1.1;
        }
      }
    }
    // Sync background sky backdrop tilt & true 3D interstellar space (stars + constellations)
    // with universeGroup so flying past the Oort Cloud moves directly through all 867k 3D Gaia stars!
    if (this.universeGroup) {
      if (this.skyBackdropGroup) {
        this.skyBackdropGroup.rotation.copy(this.universeGroup.rotation);
      }
      if (this.deepSpace3DGroup) {
        this.deepSpace3DGroup.rotation.copy(this.universeGroup.rotation);
        this.deepSpace3DGroup.position.copy(this.universeGroup.position);
      }
    }

    // Seamless inner ESO 4K skybox <-> outer 3D Milky Way Spiral Galaxy crossfade (800 ly -> 14,000 ly)
    if (this.controls) {
      const camDistLy = (this.controls.getVirtualPosition().length() / PARSEC_TO_SCENE) * 3.261563777;
      if (this.milkyWay) {
        const t = Math.max(0, Math.min(1, (camDistLy - 1500) / (14000 - 1500)));
        const skyFade = 1.0 - t * t * (3 - 2 * t);
        this.milkyWay.setDistanceFade(skyFade);
        const tp = Math.max(0, Math.min(1, (camDistLy - 3.0) / (120.0 - 3.0)));
        this.milkyWay.setParallaxSoften?.(tp * tp * (3 - 2 * tp));
      }
      const starMgr = this.starsRef.value?.userData?.manager as
        | { setGalacticDistanceFade?: (fade: number) => void }
        | undefined;
      if (starMgr?.setGalacticDistanceFade) {
        // Dissolve the local HYG/Gaia catalog sphere smoothly across 800 ly -> 5,200 ly -> 9,500 ly
        // so it merges organically into the procedural Orion Spur & 3D Milky Way star cloud with zero leftover knot.
        const tMid = Math.max(0, Math.min(1, (camDistLy - 800) / (5200 - 800)));
        const sMid = tMid * tMid * (3 - 2 * tMid);
        const tFar = Math.max(0, Math.min(1, (camDistLy - 5000) / (9500 - 5000)));
        const sFar = tFar * tFar * (3 - 2 * tFar);
        const localCatalogFade = (1.0 - sMid * 0.96) * (1.0 - sFar);
        starMgr.setGalacticDistanceFade(localCatalogFade);
      }
      if (this.milkyWay3D) {
        const gcCamPosLy =
          camDistLy > 750 && this.universeGroup
            ? worldScenePosToGalacticCenterLy(
                this.controls.getVirtualPosition(),
                this.universeGroup.rotation.x
              )
            : null;
        this.milkyWay3D.updateDistance(
          camDistLy,
          this.renderer?.getPixelRatio() ?? 1,
          gcCamPosLy,
          Boolean(this.galacticDeepSky3D?.isActive())
        );
      }
    }
    // VirtualCameraControls handles camera-at-origin internally by moving universeGroup

    // Update 3D close-up spectral star photosphere + corona (Float64 camera-relative, zero jitter at 5,000+ ly)
    if (this.starCloseup && this.controls && this.universeGroup) {
      this.starCloseup.update(
        delta,
        this.controls.getVirtualPosition(),
        this.universeGroup.rotation,
        this.starsRef.value?.userData?.starData
      );
    }

    // Update S2 3D Tiles Globes & all registered 3D subsystems AFTER controls & focus update
    if (this.sun && this.camera) {
      updateAllS2Globes(this.camera, this.sun, this.ambientLight);
      const virtualCamPos = this.controls?.getVirtualPosition() ?? null;
      const universeRotation = this.universeGroup?.rotation ?? null;
      if (!this.frameCtx) {
        this.frameCtx = {
          delta,
          date: this.config.date,
          camera: this.camera,
          sun: this.sun,
          ambientLight: this.ambientLight,
          virtualCamPos,
          universeRotation,
        };
      } else {
        this.frameCtx.delta = delta;
        this.frameCtx.date = this.config.date;
        this.frameCtx.camera = this.camera;
        this.frameCtx.sun = this.sun;
        this.frameCtx.ambientLight = this.ambientLight;
        this.frameCtx.virtualCamPos = virtualCamPos;
        this.frameCtx.universeRotation = universeRotation;
      }
      this.subsystems.updateAll(this.frameCtx);

      // Sync camera-aligned Planetarium Headlamp DirectionalLights for non-S2 worlds & spacecraft
      if (this.worldHeadlampLight && this.fgHeadlampLight) {
        const hl = getTourHeadlamp();
        this.worldHeadlampLight.intensity = hl.intensity * 1.35;
        this.fgHeadlampLight.intensity = hl.intensity * 1.35;
        if (hl.intensity > 0.001) {
          this.worldHeadlampLight.color.copy(hl.color);
          this.fgHeadlampLight.color.copy(hl.color);
          this.camera.getWorldDirection(this.tempHeadlampDir);
          this.worldHeadlampLight.position.copy(this.tempHeadlampDir).multiplyScalar(-10);
          this.worldHeadlampLight.target.position.set(0, 0, 0);
          this.worldHeadlampLight.target.updateMatrixWorld();
          this.fgHeadlampLight.position.copy(this.tempHeadlampDir).multiplyScalar(-10);
          this.fgHeadlampLight.target.position.set(0, 0, 0);
          this.fgHeadlampLight.target.updateMatrixWorld();
        }
      }
    }

    // Update Mission Trajectories (re-calculate if coordinate system or planet scale changed)
    // Must happen AFTER controls update so we can compensate for universe movement correctly.
    // Note: orbit-only missions (e.g. Tesla Roadster) have no line inside missionGroup, so always
    // run updateMissionProbes when either missionGroup has lines OR Tesla Roadster is enabled!
    const hasActiveMissions =
      (this.missionGroup?.children.length ?? 0) > 0 || Boolean(this.config.showMissions?.teslaRoadster);
    if (this.config.coordinateSystem && hasActiveMissions) {
      if (this.scene && (this.missionGroup?.children.length ?? 0) > 0) {
        updateMissionTrajectories(this.scene);
        updateMissionVisuals(this.config.date.getTime(), this.camera || undefined);
      }
      updateMissionProbes(this.config.date); // Update probe positions (including Tesla Roadster!)
    }

    // Sync Foreground Light with World Sun (cached reference + scratch vector, zero per-frame allocations)
    if (this.composition && this.sun && this.camera) {
      if (!this.fgSunLightCache) {
        this.fgSunLightCache =
          this.composition.foregroundScene.getObjectByName('ForegroundSunLight') ?? null;
      }
      if (this.fgSunLightCache) {
        this.sun.getWorldPosition(this.tempSunWorldPos);
        this.fgSunLightCache.position.subVectors(this.tempSunWorldPos, this.camera.position);
      }
    }

    // Update GPU 3D proper motion epoch & FOV-adaptive star PSF (zero CPU loops!)
    const starMgr = this.starsRef.value?.userData?.manager;
    if (starMgr) {
      starMgr.setEpoch(config.date);
      if (this.camera) starMgr.setFov(this.camera.fov);
    }

    this.updateDynamicIdleResolution();

    const perfBeforeRender = this.perfCaptureEnabled ? performance.now() : 0;
    this.renderSceneFrame(true);
    const perfAfterRender = this.perfCaptureEnabled ? performance.now() : 0;

    this.updateMagneticFieldsAnimations();
    // LookingGlassSkyController uses surface mode, including while its UI loads.
    const classes = typeof document !== 'undefined' ? document.body?.classList : undefined;
    const lookingGlass =
      getCameraMode() === 'surface' || classes?.contains('looking-glass-active') || classes?.contains('skyView');
    if (!classes?.contains('alice-cockpit-open') && !lookingGlass) {
      this.rabbit?.render();
    }

    if (this.perfCaptureEnabled) {
      const idx = this.perfRingIdx;
      const frameDelta = this.lastPerfFrameTs > 0 ? perfStart - this.lastPerfFrameTs : delta * 1000;
      this.lastPerfFrameTs = perfStart;
      this.frameDeltaRing[idx] = frameDelta;
      this.cpuUpdateRing[idx] = perfBeforeRender - perfStart;
      this.renderMsRing[idx] = perfAfterRender - perfBeforeRender;
      this.perfRingIdx = (idx + 1) % this.frameDeltaRing.length;
      if (this.perfRingCount < this.frameDeltaRing.length) this.perfRingCount++;
    }

    if (this.stats && this.config.showFPS) {
      this.stats.end();
    }
  }

  private renderSceneFrame(regular = false): void {
    if (this.scene && this.camera && this.renderer && this.composition) {
      const cockpit = this.lazySubsystems?.aliceCockpit as
        | { render?: (r: AppRenderer) => void; getHeadLookQuaternion?: () => THREE.Quaternion | null }
        | null
        | undefined;
      const cockpitOverlay = cockpit?.render
        ? () => cockpit.render?.(this.renderer!)
        : undefined;
      // Phase A5.2a: Coherent Free Head-Look rotates both world/background cameras and cockpit overlay camera identically
      const headQuat = cockpit?.getHeadLookQuaternion?.() ?? null;
      const savedQuat = headQuat ? this.camera.quaternion.clone() : null;
      if (headQuat) {
        this.camera.quaternion.multiply(headQuat);
        this.camera.updateMatrixWorld();
      }
      if (regular) this.regularRenderInvoked++;
      this.composition.render(cockpitOverlay);
      if (regular) this.regularRenderCompleted++;
      if (savedQuat) {
        this.camera.quaternion.copy(savedQuat);
        this.camera.updateMatrixWorld();
      }
    }
  }

  /**
   * Jumps the simulation to a specific date.
   * @param {string|Date} date - Target date.
   * @param {boolean} pause - Whether to pause after jumping (default true).
   */
  jumpToDate = (date: string | Date, pause: boolean = true) => {
    const targetDate = new Date(date);
    if (Number.isNaN(targetDate.getTime())) {
      Logger.error('Invalid date passed to jumpToDate:', date);
      return;
    }

    config.date = targetDate;
    if (pause) {
      config.simulationSpeed = 0;
    }

    // Force updates immediately to reflect the new state
    if (this.sun) {
      updatePlanets(this.planets, this.sun, this.shadowLight);
    }
    if (this.universeGroup && this.sun) {
      updateCoordinateSystem(this.universeGroup, this.planets, this.sun);
    }
    if (this.orbitGroup && this.relativeOrbitGroup && this.sun) {
      updateRelativeOrbits(this.orbitGroup, this.relativeOrbitGroup, this.planets, this.sun);
    }
    if (this.scene) {
      updateMissionTrajectories(this.scene, true);
    }
    if (this.camera && this.controls) {
      updateFocusMode(this.camera, this.controls);
    }

    // Update GPU proper-motion star & asterism epoch immediately on date jump
    this.starsRef.value?.userData?.manager?.setEpoch(config.date);

    // Update UI controls if they exist
    if (this.uiControls) {
      updateUI(this.uiControls.uiState, this.uiControls);
    }

    Logger.log(`Jumped to date: ${targetDate.toISOString()}`);
  };

  updateMagneticFieldsAnimations() {
    // Update Sun Magnetic Field Animation (cached references + zero per-vertex allocations)
    if (!this.universeGroup) return;

    if (!this.sunFieldCache) {
      this.sunFieldCache = this.universeGroup.getObjectByName('MagneticField') ?? null;
    }
    const sunField = this.sunFieldCache;

    if (sunField?.visible && sunField.userData.material) {
      sunField.userData.material.uniforms.uTime.value = this.magneticFieldTime;
      if (this.sun) {
        sunField.rotation.y = this.sun.rotation.y;
      }
    }

    if (!this.sunFieldBasicCache) {
      this.sunFieldBasicCache =
        this.universeGroup.getObjectByName('SunMagneticFieldBasic') ?? null;
    }
    const sunFieldBasic = this.sunFieldBasicCache;

    if (sunFieldBasic?.visible) {
      const time = this.magneticFieldTime + sunFieldBasic.userData.timeOffset;
      if (sunFieldBasic.userData.shaderUniforms) {
        const hoursSinceJ2000 = (config.date.getTime() - 946728000000) / 3_600_000;
        sunFieldBasic.userData.shaderUniforms.uTime.value = hoursSinceJ2000;
        if (this.sun) {
          sunFieldBasic.rotation.y = this.sun.rotation.y;
        }
      }
      const children = sunFieldBasic.children;
      for (let c = 0; c < children.length; c++) {
        const line = children[c] as THREE.Line;
        if (line.userData.isPolar && line.userData.basePoints) {
          const positions = line.geometry.attributes.position;
          const basePoints = line.userData.basePoints;
          for (let i = 0; i < basePoints.length; i++) {
            const basePoint = basePoints[i];
            const flutter = Math.sin(time * 0.3 + i * 0.1) * 0.1;
            positions.setXYZ(i, basePoint.x + flutter, basePoint.y, basePoint.z + flutter);
          }
          positions.needsUpdate = true;
        }
      }
    }
  }

  /** Returns rolling frame timing, multi-pass render counts, and subsystem CPU breakdown (DEV profiler). */
  getPerfSnapshot(): Record<string, unknown> {
    const summarize = (ring: Float32Array, count: number) => {
      if (count === 0) return { avgMs: 0, p50Ms: 0, p95Ms: 0, maxMs: 0 };
      const vals = Array.from(ring.subarray(0, count)).sort((a, b) => a - b);
      let sum = 0;
      for (let i = 0; i < count; i++) sum += vals[i];
      const p50 = vals[Math.min(count - 1, Math.floor(count * 0.5))];
      const p95 = vals[Math.min(count - 1, Math.floor(count * 0.95))];
      return {
        avgMs: Number((sum / count).toFixed(2)),
        p50Ms: Number(p50.toFixed(2)),
        p95Ms: Number(p95.toFixed(2)),
        maxMs: Number(vals[count - 1].toFixed(2)),
      };
    };
    return {
      samples: this.perfRingCount,
      frame: summarize(this.frameDeltaRing, this.perfRingCount),
      cpuUpdate: summarize(this.cpuUpdateRing, this.perfRingCount),
      gpuSubmitRender: summarize(this.renderMsRing, this.perfRingCount),
      renderPasses: this.composition ? { ...this.composition.lastFrameStats } : null,
      subsystemsMs: this.subsystems.getTimingsSnapshot(),
    };
  }

  /** Builds a live runtime resource & performance snapshot for the Settings -> System debug tab. */
  private buildSystemDiagnosticsSnapshot(): SystemDiagnosticsSnapshot {
    const perf = this.getPerfSnapshot() as {
      frame: { avgMs: number; p95Ms: number };
      cpuUpdate: { avgMs: number };
      gpuSubmitRender: { avgMs: number };
      subsystemsMs: Record<string, number>;
    };
    const renderPasses = this.composition?.lastFrameStats ?? null;
    const renderInfo = this.renderer ? readRenderPassInfo(this.renderer) : null;
    const memInfo = this.renderer?.info.memory;
    const programs = (this.renderer?.info as unknown as { programs?: unknown[] })?.programs?.length ?? 0;

    const perfMem = (
      performance as Performance & {
        memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number };
      }
    ).memory;
    const heapUsedMB = perfMem ? Number((perfMem.usedJSHeapSize / (1024 * 1024)).toFixed(1)) : null;
    const heapTotalMB = perfMem ? Number((perfMem.totalJSHeapSize / (1024 * 1024)).toFixed(1)) : null;
    const heapLimitMB = perfMem ? Number((perfMem.jsHeapSizeLimit / (1024 * 1024)).toFixed(0)) : null;
    const deviceRamGB =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null;

    // Aggregate S2 terrain globes
    let s2Visible = 0;
    let s2Loaded = 0;
    let s2ActiveReq = 0;
    let s2QueuedReq = 0;
    const s2Bodies: S2BodyDiagnostic[] = [];
    for (const globe of getRegisteredS2Globes()) {
      const st = globe.getStatus();
      if (st.active || st.loaded > 0 || st.activeReq > 0 || st.queuedReq > 0) {
        s2Visible += st.visible;
        s2Loaded += st.loaded;
        s2ActiveReq += st.activeReq;
        s2QueuedReq += st.queuedReq;
        s2Bodies.push({
          id: st.planetId,
          visible: st.visible,
          loaded: st.loaded,
          activeReq: st.activeReq,
          queuedReq: st.queuedReq,
        });
      }
    }
    s2Bodies.sort((a, b) => b.visible - a.visible || b.loaded - a.loaded);

    const earthHd = this.earthMapOverlay?.getStats() ?? {
      activeMode: 'off',
      targetZ: 0,
      cached: 0,
      visible: 0,
      inFlight: 0,
      pendingBuilds: 0,
    };

    const starMgr = this.starsRef.value?.userData?.manager as
      | { getCounts?: () => { total: number; visible: number } }
      | undefined;
    const starCounts = starMgr?.getCounts ? starMgr.getCounts() : { visible: 0, total: 0 };
    const skyTel = this.skyTileStreamer?.getTelemetry();
    const octTel = this.starOctreeStreamer?.getTelemetry();
    const galTel = this.realGalaxyCatalog?.getTelemetry();

    const textures = memInfo?.textures ?? 0;
    const geometries = memInfo?.geometries ?? 0;

    // Transparent VRAM estimate (WebGL hides physical VRAM):
    // S2 tiles (~0.55 MB avg compressed KTX2 + 259x259 Float32 DEM), Earth HD tiles (~0.35 MB),
    // remaining GPU textures (~0.45 MB avg), geometries (~0.18 MB avg) + 24 MB framebuffer/MSAA base.
    const otherTextures = Math.max(0, textures - s2Loaded * 2 - earthHd.cached);
    const estimatedVramMB = Math.round(
      24 + s2Loaded * 0.55 + earthHd.cached * 0.35 + otherTextures * 0.45 + geometries * 0.18
    );

    const activeProcesses: ActiveProcessDiagnostic[] = [];
    if (s2ActiveReq + s2QueuedReq > 0) {
      activeProcesses.push({
        label: 'S2 Tiles',
        detail: `↓ ${s2ActiveReq} active · ${s2QueuedReq} queued`,
        kind: 'download',
      });
    }
    if (earthHd.inFlight + earthHd.pendingBuilds > 0) {
      activeProcesses.push({
        label: 'Earth HD',
        detail: `↓ ${earthHd.inFlight} net · ${earthHd.pendingBuilds} build`,
        kind: 'download',
      });
    }
    if ((skyTel?.loadingCount ?? 0) > 0) {
      activeProcesses.push({
        label: 'Gaia Sky',
        detail: `↓ ${skyTel!.loadingCount} tiles`,
        kind: 'stream',
      });
    }
    if ((octTel?.loadingCount ?? 0) > 0) {
      activeProcesses.push({
        label: 'Gaia 3D Octree',
        detail: `↓ ${octTel!.loadingCount} cells`,
        kind: 'stream',
      });
    }
    if ((galTel?.loadingCount ?? 0) > 0) {
      activeProcesses.push({
        label: 'Galaxy Catalog',
        detail: `↓ ${galTel!.loadingCount} chunks`,
        kind: 'stream',
      });
    }
    if (s2Visible > 0) {
      const topBody = s2Bodies[0];
      activeProcesses.push({
        label: `S2 ${topBody ? topBody.id.charAt(0).toUpperCase() + topBody.id.slice(1) : 'Globe'}`,
        detail: `${s2Visible} tiles active`,
        kind: 'render',
      });
    }
    if (earthHd.visible > 0) {
      const zTag = earthHd.targetZ > 0 ? ` Z${earthHd.targetZ}` : '';
      activeProcesses.push({
        label: earthAtlasState.mapOverlay !== 'off' ? `Map ${earthAtlasState.mapOverlay}${zTag}` : `Earth Auto-HD${zTag}`,
        detail: `${earthHd.visible} tiles`,
        kind: 'render',
      });
    }
    if (skyTel?.active && (skyTel.starsVisible ?? 0) > 0) {
      activeProcesses.push({
        label: 'Gaia Sky Stream',
        detail: `${(skyTel.starsVisible ?? 0).toLocaleString()} ★`,
        kind: 'stream',
      });
    }
    if (octTel?.active && (octTel.starsVisible ?? 0) > 0) {
      activeProcesses.push({
        label: 'Gaia 3D Octree',
        detail: `${(octTel.starsVisible ?? 0).toLocaleString()} ★`,
        kind: 'stream',
      });
    }
    const sbCompute = this.smallBodies?.getComputeStats();
    if (sbCompute?.active && sbCompute.asteroidCount > 0) {
      activeProcesses.push({
        label: 'WebGPU Compute · Asteroids',
        detail: `${sbCompute.asteroidCount.toLocaleString()} Kepler (${sbCompute.dispatches}×)`,
        kind: 'render',
      });
    }
    const windCompute = this.earthAtmosphereFlow?.getWindComputeStats();
    if (windCompute?.active && windCompute.particleCount > 0) {
      activeProcesses.push({
        label: 'WebGPU Compute · Winds',
        detail: `${windCompute.particleCount.toLocaleString()} pts (${windCompute.dispatches}×)`,
        kind: 'render',
      });
    }

    const topSubsystems = Object.entries(perf.subsystemsMs || {})
      .filter(([, ms]) => ms >= 0.05)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, ms]) => ({ name, ms: Number(ms.toFixed(2)) }));

    // Build compact Camera & Active Layer context for instant screenshot / bug-report debugging
    const vCam = this.controls?.getVirtualPosition?.() ?? this.camera?.position ?? new THREE.Vector3();
    const distScene = vCam.length();
    const distAU = Number((distScene / AU_TO_SCENE).toFixed(3));
    const distLy = Number(((distScene / PARSEC_TO_SCENE) * 3.261563777).toFixed(4));
    const fovDeg = Number((this.camera?.fov ?? 60).toFixed(1));
    const simDate = config.date.toISOString().slice(0, 10);

    const focused = getFocusedObject();
    const deepTarget = focused ? null : getActiveDeepSpaceTarget();
    let focusName = 'Free';
    let altitudeKm: number | null = null;
    let latDeg: number | null = null;
    let lonDeg: number | null = null;

    if (focused) {
      focusName = (focused.data as { name?: string })?.name || focused.type;
      if (this.camera && this.controls) {
        const surf = getFocusedSurfaceMetrics(this.camera, this.controls);
        if (surf) {
          altitudeKm = Number((surf.altitudeMeters / 1000).toFixed(1));
          if (focused.mesh) {
            const invQ = new THREE.Quaternion();
            focused.mesh.getWorldQuaternion(invQ).invert();
            const localDir = surf.surfaceNormal.clone().applyQuaternion(invQ).normalize();
            latDeg = Number(((Math.asin(Math.max(-1, Math.min(1, localDir.y))) * 180) / Math.PI).toFixed(2));
            lonDeg = Number(((Math.atan2(-localDir.z, localDir.x) * 180) / Math.PI).toFixed(2));
          }
        }
      }
    } else if (deepTarget) {
      focusName = deepTarget.name;
    }

    const fmtAlt = (km: number): string =>
      km >= 10000
        ? `${(km / 1000).toFixed(0)}k km`
        : km >= 100
          ? `${Math.round(km)} km`
          : `${km.toFixed(1)} km`;
    const fmtLatLon = (lat: number, lon: number): string =>
      `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;

    let camSummary: string;
    if (focused && altitudeKm !== null) {
      camSummary = `${focusName} · Alt ${fmtAlt(altitudeKm)}${latDeg !== null && lonDeg !== null ? ` · ${fmtLatLon(latDeg, lonDeg)}` : ''} · FOV ${fovDeg}°`;
    } else if (distLy >= 0.5) {
      const lyStr = distLy >= 1e6 ? `${(distLy / 1e6).toFixed(1)} Mly` : distLy >= 1000 ? `${(distLy / 1000).toFixed(1)} kly` : `${distLy.toFixed(1)} ly`;
      camSummary = `${focusName} · ${lyStr} · FOV ${fovDeg}°`;
    } else {
      camSummary = `${focusName} · ${distAU.toFixed(2)} AU · ${simDate} · FOV ${fovDeg}°`;
    }

    const cameraContext: CameraContextDiagnostic = {
      focus: focusName,
      altitudeKm,
      latDeg,
      lonDeg,
      distAU,
      distLy,
      fovDeg,
      simDate,
      summary: camSummary,
    };

    const activeLayers: string[] = [];
    if (earthAtlasState.pcGlobeMetric !== 'none') {
      activeLayers.push(`PC Globe: ${earthAtlasState.pcGlobeMetric} (${earthAtlasState.pcGlobeYear})`);
    }
    if (earthAtlasState.mapOverlay !== 'off') {
      const yrTag = earthAtlasState.mapOverlay === 'nasa_pop' ? ` ${Math.round(earthAtlasState.nasaPopYear)}` : '';
      const zTag = earthHd.targetZ > 0 ? ` Z${earthHd.targetZ}` : '';
      activeLayers.push(`Overlay: ${earthAtlasState.mapOverlay}${yrTag}${zTag}`);
    } else if (earthHd.visible > 0) {
      activeLayers.push(`Auto-HD${earthHd.targetZ > 0 ? ` Z${earthHd.targetZ}` : ''}`);
    }
    if (config.earthSeasons && s2Bodies.some((b) => b.id === 'earth')) {
      activeLayers.push('Seasons');
    }
    if (config.earthClouds && s2Bodies.some((b) => b.id === 'earth')) {
      activeLayers.push(config.earthLiveClouds ? 'Live Clouds' : 'Clouds');
    }
    const cutaways = getActiveCutawayBodies();
    if (cutaways.length > 0) {
      activeLayers.push(`Cutaway: ${cutaways.join(',')}`);
    }
    const hdrStatus = getHdrRuntimeStatus();
    if (hdrStatus.enabled) {
      activeLayers.push(hdrStatus.extendedHdrActive ? `HDR (${hdrStatus.peakLuminance.toFixed(1)}×)` : 'HDR-Bloom');
    }

    const buildInfo = getAppBuildInfo();
    const recentErrors = getRecentRuntimeErrors();

    return {
      timestamp: new Date().toISOString(),
      fps: this.currentFps,
      frameAvgMs: perf.frame.avgMs,
      frameP95Ms: perf.frame.p95Ms,
      cpuUpdateAvgMs: perf.cpuUpdate.avgMs,
      gpuSubmitAvgMs: perf.gpuSubmitRender.avgMs,
      drawCalls: renderPasses?.totalCalls ?? renderInfo?.calls ?? 0,
      triangles: renderPasses?.totalTriangles ?? renderInfo?.triangles ?? 0,
      points: renderPasses?.totalPoints ?? renderInfo?.points ?? 0,
      lines: renderPasses?.totalLines ?? renderInfo?.lines ?? 0,
      textures,
      geometries,
      programs,
      heapUsedMB,
      heapTotalMB,
      heapLimitMB,
      deviceRamGB,
      estimatedVramMB,
      s2: {
        visible: s2Visible,
        loaded: s2Loaded,
        activeReq: s2ActiveReq,
        queuedReq: s2QueuedReq,
        bodies: s2Bodies.slice(0, 4),
      },
      earthHd,
      stars: {
        visible: starCounts.visible,
        total: starCounts.total,
        skyTilesLoaded: (skyTel?.prepackedTilesLoaded ?? 0) + (skyTel?.liveTilesLoaded ?? 0),
        skyTilesLoading: skyTel?.loadingCount ?? 0,
        octreeLoaded: octTel?.cellsLoaded ?? 0,
        octreeLoading: octTel?.loadingCount ?? 0,
      },
      galaxies: {
        loadedChunks: galTel?.chunksLoaded ?? 0,
        loadingCount: galTel?.loadingCount ?? 0,
        visible: galTel?.galaxiesVisible ?? 0,
      },
      activeProcesses,
      topSubsystems,
      cameraContext,
      activeLayers,
      buildHash: buildInfo.hash,
      buildTime: buildInfo.builtAt,
      hdr: hdrStatus,
      errorCount: recentErrors.length,
      recentErrors,
    };
  }

  /** Cleanly tears down the animation loop, subsystems, workers, GPU textures/buffers, and renderer. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.renderer?.setAnimationLoop(null);
    this.subsystems.disposeAll();
    this.spacecraftFleets?.dispose();
    this.cleanupMissionInteraction?.();
    this.cleanupMissionInteraction = null;
    for (let i = this.cleanups.length - 1; i >= 0; i--) {
      this.cleanups[i]();
    }
    this.cleanups.length = 0;

    // Release all registered S2 terrain globes & tile GPU textures
    for (const globe of getRegisteredS2Globes()) {
      try {
        (globe as { dispose?: () => void }).dispose?.();
      } catch {
        // ignore partial teardown errors
      }
    }

    // Release HDR/FXAA render targets and Basis WASM worker pool
    this.composition?.dispose();
    textureManager.dispose();

    // Release scene geometries, materials & attached textures across all composition layers
    const disposeSceneResources = (root: THREE.Object3D | null | undefined) => {
      if (!root) return;
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
          try {
            mesh.geometry.dispose();
          } catch {
            // ignore shared/already-disposed geometry
          }
        }
        const mats = mesh.material
          ? Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material]
          : [];
        for (const m of mats) {
          if (!m) continue;
          const rec = m as unknown as Record<string, unknown>;
          for (const key of [
            'map',
            'normalMap',
            'roughnessMap',
            'metalnessMap',
            'emissiveMap',
            'alphaMap',
            'aoMap',
            'bumpMap',
          ]) {
            const tex = rec[key] as { dispose?: () => void } | undefined;
            if (tex && typeof tex.dispose === 'function') {
              try {
                tex.dispose();
              } catch {
                // ignore
              }
            }
          }
          if (typeof m.dispose === 'function') {
            try {
              m.dispose();
            } catch {
              // ignore
            }
          }
        }
      });
    };
    disposeSceneResources(this.composition?.worldScene ?? this.scene);
    disposeSceneResources(this.composition?.backgroundScene);
    disposeSceneResources(this.composition?.foregroundScene);

    // Tear down WebGPU device / WebGL2 context explicitly so Chromium frees VRAM immediately on reload
    if (this.renderer) {
      const anyRenderer = this.renderer as unknown as {
        dispose?: () => void;
        backend?: { device?: { destroy?: () => void }; gl?: WebGL2RenderingContext };
        getContext?: () => WebGL2RenderingContext | null;
      };
      try {
        anyRenderer.dispose?.();
      } catch {
        // ignore
      }
      try {
        anyRenderer.backend?.device?.destroy?.();
      } catch {
        // ignore
      }
      try {
        const gl = anyRenderer.backend?.gl ?? anyRenderer.getContext?.();
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // ignore
      }
    }

    this.stats?.dom.remove();
  }
}
