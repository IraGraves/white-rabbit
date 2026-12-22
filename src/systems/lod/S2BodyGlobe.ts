import * as THREE from 'three';
import { config } from '../../config';
import { getFocusedObject } from '../../features/focusMode';
import { isCutawayActiveForBody } from '../../features/planetaryCutaways';
import { getS2TilesetCacheVersion, getS2TilesetUrl, type S2PlanetId } from '../../config/tilesetUrls';
import { S2Tileset } from '../../core/tiles/S2Tileset';
import { warmupS2Shaders } from '../../materials/S2ShaderCache';
import { getS2AtmospherePreset, S2AtmosphereLayer } from './S2AtmosphereLayer';
import type { AppRenderer } from '../../core/rendererTypes';

export interface S2BodyGlobeOptions {
  planetId: S2PlanetId;
  parentMesh: THREE.Mesh;
  bodyRadius: number;
  renderer: AppRenderer;
}

export interface PlanetShadingPreset {
  defaultMeanRadiusMeters: number;
  roughness: number;
  regolithFactor: number;
  reliefStrength: number;
  microBumpStrength: number;
  detailStrength: number;
  sunIntensity: number;
  surfaceMode: 0 | 1 | 2;
}

const SHADING_PRESETS: Record<S2PlanetId, PlanetShadingPreset> = {
  moon: {
    defaultMeanRadiusMeters: 1737400,
    roughness: 0.95,
    regolithFactor: 0.62,
    reliefStrength: 1.0,
    microBumpStrength: 0.34,
    detailStrength: 0.75,
    sunIntensity: 2.15,
    surfaceMode: 0,
  },
  mars: {
    defaultMeanRadiusMeters: 3389500,
    roughness: 0.95,
    regolithFactor: 0.2,
    reliefStrength: 1.0,
    microBumpStrength: 0.34,
    detailStrength: 1.05,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  mercury: {
    defaultMeanRadiusMeters: 2439700,
    roughness: 0.96,
    regolithFactor: 0.54,
    reliefStrength: 1.0,
    microBumpStrength: 0.3,
    detailStrength: 0.72,
    sunIntensity: 2.15,
    surfaceMode: 0,
  },
  venus: {
    defaultMeanRadiusMeters: 6051800,
    roughness: 0.92,
    regolithFactor: 0.14,
    reliefStrength: 1.45,
    microBumpStrength: 0.44,
    detailStrength: 0.9,
    sunIntensity: 1.95,
    surfaceMode: 0,
  },
  earth: {
    defaultMeanRadiusMeters: 6371000,
    roughness: 0.82,
    regolithFactor: 0.02,
    reliefStrength: 1.85,
    microBumpStrength: 0.34,
    detailStrength: 0.88,
    sunIntensity: 2.0,
    surfaceMode: 1,
  },
  ceres: {
    defaultMeanRadiusMeters: 469700,
    roughness: 0.94,
    regolithFactor: 0.26,
    reliefStrength: 1.0,
    microBumpStrength: 0.28,
    detailStrength: 0.7,
    sunIntensity: 2.1,
    surfaceMode: 0,
  },
  vesta: {
    defaultMeanRadiusMeters: 262700,
    roughness: 0.92,
    regolithFactor: 0.24,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.68,
    sunIntensity: 2.1,
    surfaceMode: 0,
  },
  pluto: {
    defaultMeanRadiusMeters: 1188300,
    roughness: 0.74,
    regolithFactor: 0.08,
    reliefStrength: 1.0,
    microBumpStrength: 0.24,
    detailStrength: 0.5,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  charon: {
    defaultMeanRadiusMeters: 606000,
    roughness: 0.82,
    regolithFactor: 0.14,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.58,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  phobos: {
    defaultMeanRadiusMeters: 11267,
    roughness: 0.96,
    regolithFactor: 0.32,
    reliefStrength: 1.0,
    microBumpStrength: 0.32,
    detailStrength: 0.68,
    sunIntensity: 2.1,
    surfaceMode: 0,
  },
  io: {
    defaultMeanRadiusMeters: 1821600,
    roughness: 0.88,
    regolithFactor: 0.1,
    reliefStrength: 1.0,
    microBumpStrength: 0.22,
    detailStrength: 0.42,
    sunIntensity: 2.0,
    surfaceMode: 2,
  },
  europa: {
    defaultMeanRadiusMeters: 1560800,
    roughness: 0.48,
    regolithFactor: 0.04,
    reliefStrength: 1.0,
    microBumpStrength: 0.2,
    detailStrength: 0.38,
    sunIntensity: 2.0,
    surfaceMode: 2,
  },
  ganymede: {
    defaultMeanRadiusMeters: 2634100,
    roughness: 0.76,
    regolithFactor: 0.12,
    reliefStrength: 1.0,
    microBumpStrength: 0.24,
    detailStrength: 0.52,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  callisto: {
    defaultMeanRadiusMeters: 2410300,
    roughness: 0.86,
    regolithFactor: 0.22,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.62,
    sunIntensity: 2.1,
    surfaceMode: 0,
  },
  mimas: {
    defaultMeanRadiusMeters: 198200,
    roughness: 0.72,
    regolithFactor: 0.16,
    reliefStrength: 1.0,
    microBumpStrength: 0.28,
    detailStrength: 0.55,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  enceladus: {
    defaultMeanRadiusMeters: 252100,
    roughness: 0.44,
    regolithFactor: 0.04,
    reliefStrength: 1.0,
    microBumpStrength: 0.22,
    detailStrength: 0.4,
    sunIntensity: 1.9,
    surfaceMode: 0,
  },
  tethys: {
    defaultMeanRadiusMeters: 531100,
    roughness: 0.58,
    regolithFactor: 0.1,
    reliefStrength: 1.0,
    microBumpStrength: 0.24,
    detailStrength: 0.48,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  dione: {
    defaultMeanRadiusMeters: 561400,
    roughness: 0.64,
    regolithFactor: 0.12,
    reliefStrength: 1.0,
    microBumpStrength: 0.24,
    detailStrength: 0.5,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  rhea: {
    defaultMeanRadiusMeters: 763800,
    roughness: 0.76,
    regolithFactor: 0.18,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.56,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  iapetus: {
    defaultMeanRadiusMeters: 734500,
    roughness: 0.84,
    regolithFactor: 0.18,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.55,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  deimos: {
    defaultMeanRadiusMeters: 6200,
    roughness: 0.96,
    regolithFactor: 0.34,
    reliefStrength: 1.0,
    microBumpStrength: 0.32,
    detailStrength: 0.66,
    sunIntensity: 2.1,
    surfaceMode: 0,
  },
  titan: {
    defaultMeanRadiusMeters: 2574700,
    roughness: 0.72,
    regolithFactor: 0.08,
    reliefStrength: 1.0,
    microBumpStrength: 0.2,
    detailStrength: 0.42,
    sunIntensity: 2.0,
    surfaceMode: 2,
  },
  miranda: {
    defaultMeanRadiusMeters: 235800,
    roughness: 0.74,
    regolithFactor: 0.14,
    reliefStrength: 1.15,
    microBumpStrength: 0.28,
    detailStrength: 0.58,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  ariel: {
    defaultMeanRadiusMeters: 578900,
    roughness: 0.68,
    regolithFactor: 0.12,
    reliefStrength: 1.05,
    microBumpStrength: 0.25,
    detailStrength: 0.52,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  umbriel: {
    defaultMeanRadiusMeters: 584700,
    roughness: 0.88,
    regolithFactor: 0.22,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.56,
    sunIntensity: 2.1,
    surfaceMode: 0,
  },
  titania: {
    defaultMeanRadiusMeters: 788400,
    roughness: 0.78,
    regolithFactor: 0.16,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.54,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  oberon: {
    defaultMeanRadiusMeters: 761400,
    roughness: 0.82,
    regolithFactor: 0.18,
    reliefStrength: 1.0,
    microBumpStrength: 0.26,
    detailStrength: 0.55,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
  triton: {
    defaultMeanRadiusMeters: 1353400,
    roughness: 0.54,
    regolithFactor: 0.06,
    reliefStrength: 1.0,
    microBumpStrength: 0.22,
    detailStrength: 0.44,
    sunIntensity: 2.0,
    surfaceMode: 0,
  },
};

export function getS2ShadingPreset(planetId: S2PlanetId): PlanetShadingPreset {
  return SHADING_PRESETS[planetId];
}

const ACTIVATE_RADIUS_MULT = 48; // Activate S2 tiles when camera < 48x visual radius (~70px on 1440p)
const DEACTIVATE_RADIUS_MULT = 68; // Hysteresis: revert to lightweight sphere above 68x radius
const EARTH_ACTIVATE_RADIUS_MULT = 85; // Earth has atmosphere/glint/night-lights: activate S2 Z0 early (~45px) for invisible swap
const EARTH_DEACTIVATE_RADIUS_MULT = 115;

const registeredGlobes: S2BodyGlobe[] = [];
const MAX_WARM_INACTIVE_GLOBES = 2;
const warmInactiveGlobes: S2BodyGlobe[] = [];

function recordInactiveGlobe(globe: S2BodyGlobe): void {
  const existing = warmInactiveGlobes.indexOf(globe);
  if (existing !== -1) warmInactiveGlobes.splice(existing, 1);
  warmInactiveGlobes.push(globe);
  while (warmInactiveGlobes.length > MAX_WARM_INACTIVE_GLOBES) {
    const oldest = warmInactiveGlobes.shift();
    if (oldest && !oldest.isS2Active()) {
      oldest.evictInactiveTiles();
    }
  }
}

function removeFromWarmInactive(globe: S2BodyGlobe): void {
  const idx = warmInactiveGlobes.indexOf(globe);
  if (idx !== -1) warmInactiveGlobes.splice(idx, 1);
}
const meshToGlobe = new WeakMap<THREE.Object3D, S2BodyGlobe>();

const tempBodyPos = new THREE.Vector3();
const tempBodyScale = new THREE.Vector3();
const tempCamPos = new THREE.Vector3();
const tempSunPos = new THREE.Vector3();
const tempSunDir = new THREE.Vector3();
const tempOccWorldPos = new THREE.Vector3();
const tempOccScale = new THREE.Vector3();
const tempOccLocalPos = new THREE.Vector3();
const tempInvGroupMat = new THREE.Matrix4();
const tempGroupScale = new THREE.Vector3();
const tempSunDirLocal = new THREE.Vector3();
const REAL_SUN_ANG_RADIUS_RAD = 0.004654; // ~0.2666 deg at 1 AU
const tempInvWorld = new THREE.Matrix4();
const tempCamLocal = new THREE.Vector3();
const tempDir = new THREE.Vector3();
const tempEllip = new THREE.Vector3();

/**
 * Hybrid far-sphere <-> S2 3D Tiles globe controller for celestial bodies in White Rabbit.
 *
 * - Keeps the lightweight SphereGeometry proxy visible from afar (zero startup network/GPU cost).
 * - Lazily initializes S2Tileset only when the camera approaches the body.
 * - Crosses over seamlessly once all visible Level-0 faces are loaded (zero black flash).
 * - Automatically inherits orbital position, axial tilt, rotation/tidal locking, Floating Origin
 *   rebasing, and dynamic `config.planetScale` changes via its parent mesh transform.
 */
export class S2BodyGlobe {
  public readonly planetId: S2PlanetId;
  public readonly parentMesh: THREE.Mesh;
  public readonly bodyRadius: number;
  public readonly group: THREE.Group;

  private readonly renderer: AppRenderer;
  private readonly preset: PlanetShadingPreset;
  private tileset: S2Tileset | null = null;
  private atmosphereLayer: S2AtmosphereLayer | null = null;
  private isActive: boolean = false;
  private isRevealed: boolean = false;
  private revealStartMs: number = 0;
  private static readonly REVEAL_DURATION_MS = 520;
  public atmosphereEnabledOverride: boolean | null = null;

  constructor(options: S2BodyGlobeOptions) {
    this.planetId = options.planetId;
    this.parentMesh = options.parentMesh;
    this.bodyRadius = options.bodyRadius;
    this.renderer = options.renderer;
    this.preset = SHADING_PRESETS[options.planetId];

    this.group = new THREE.Group();
    this.group.name = `S2BodyGlobe_${options.planetId}`;
    this.group.visible = false;
    this.group.scale.setScalar(this.bodyRadius / this.preset.defaultMeanRadiusMeters);

    // Mount directly inside the planet/moon mesh so orbital position, axial tilt,
    // rotation, tidal locking, Floating Origin, and planetScale apply automatically.
    this.parentMesh.add(this.group);

    registeredGlobes.push(this);
    meshToGlobe.set(this.parentMesh, this);
  }

  private ensureTileset(camera: THREE.Camera): S2Tileset {
    if (this.tileset) {
      this.tileset.camera = camera;
      return this.tileset;
    }

    const baseUrl = getS2TilesetUrl(this.planetId);
    const ts = new S2Tileset(
      this.group,
      camera,
      baseUrl,
      this.renderer,
      getS2TilesetCacheVersion(this.planetId)
    );

    // Ensure S2 shaders are warmed and pinned on this renderer so switching worlds never recompiles
    let rootObj: THREE.Object3D = this.group;
    while (rootObj.parent) rootObj = rootObj.parent;
    const targetScene = (rootObj as THREE.Scene).isScene ? (rootObj as THREE.Scene) : null;
    void warmupS2Shaders(this.renderer, camera, targetScene, {
      prioritySurfaceMode: this.preset.surfaceMode,
      priorityHasAlbedo: this.planetId === 'moon',
      landingDelayMs: 1200,
      includeLanding: true,
    });
    ts.shading.roughness = this.preset.roughness;
    ts.shading.regolithFactor = this.preset.regolithFactor;
    ts.shading.reliefStrength = this.preset.reliefStrength;
    ts.shading.microBumpStrength = this.preset.microBumpStrength;
    ts.shading.detailStrength = this.preset.detailStrength;
    ts.shading.surfaceMode = this.preset.surfaceMode;
    // Skip airless 8-step lunar crater heightmap self-shadow raymarch on Earth (saves 8 tex fetches/px!)
    ts.shading.selfShadowStrength = this.planetId === 'earth' ? 0.0 : 0.85;
    ts.sunIntensity = this.preset.sunIntensity;

    if (!this.atmosphereLayer && getS2AtmospherePreset(this.planetId)) {
      this.atmosphereLayer = new S2AtmosphereLayer(this.planetId, ts.ellipsoidRadii);
      this.group.add(this.atmosphereLayer.group);
    }

    ts.onLoaded = (loadedTs) => {
      if (loadedTs.meanRadius > 1000) {
        this.group.scale.setScalar(this.bodyRadius / loadedTs.meanRadius);
      }
      this.atmosphereLayer?.setEllipsoidRadii(loadedTs.ellipsoidRadii);
    };

    this.tileset = ts;
    return ts;
  }

  private setProxyVisible(visible: boolean): void {
    const mat = this.parentMesh.material;
    if (Array.isArray(mat)) {
      for (const m of mat) {
        m.visible = visible;
      }
    } else if (mat) {
      mat.visible = visible;
    }
    // Hide the coarse low-res proxy cloud mesh on Earth while high-res S2AtmosphereLayer is active
    // (or whenever the user disabled Earth clouds globally)
    if (this.atmosphereLayer?.preset.hasClouds || this.planetId === 'earth') {
      const proxyClouds = this.parentMesh.getObjectByName('EarthProxyClouds');
      if (proxyClouds) {
        proxyClouds.visible = visible && config.earthClouds;
      }
    }
  }

  private deactivate(): void {
    if (!this.isActive && !this.isRevealed) return;
    this.isActive = false;
    this.isRevealed = false;
    this.revealStartMs = 0;
    if (this.tileset) {
      this.tileset.revealOpacity = 1.0;
    }
    if (this.atmosphereLayer) {
      this.atmosphereLayer.revealFade = 1.0;
    }
    this.group.visible = false;
    this.setProxyVisible(true);
    // Keep only L0 root (6 tiles) for instant revisit, freeing ~85-90% of inactive planet VRAM immediately
    this.tileset?.pauseAndTrimToRoot();
    recordInactiveGlobe(this);
  }

  /** Fully evicts all GPU tiles when this inactive globe falls out of the 2-planet warm LRU pool. */
  public evictInactiveTiles(): void {
    if (this.isActive) return;
    this.tileset?.unloadAllTiles();
  }

  public isS2Active(): boolean {
    return this.isActive && this.isRevealed;
  }

  public getTileset(): S2Tileset | null {
    return this.tileset;
  }

  public getAtmosphereLayer(): S2AtmosphereLayer | null {
    return this.atmosphereLayer;
  }

  public hasAtmosphere(): boolean {
    return getS2AtmospherePreset(this.planetId) !== null;
  }

  /**
   * Samples exact local terrain surface radius (normalized to `meanRadius`) directly beneath the camera,
   * combining real DEM elevation + procedural 3D landing craters for accurate landing collision bounds.
   */
  public sampleSurfaceRadiusMultiplier(camera: THREE.Camera): {
    surfaceMult: number;
    meanRadiusMeters: number;
  } | null {
    if (!this.tileset || !this.isRevealed) return null;
    this.group.updateWorldMatrix(true, false);
    tempInvWorld.copy(this.group.matrixWorld).invert();
    camera.getWorldPosition(tempCamLocal).applyMatrix4(tempInvWorld);
    const camLen = tempCamLocal.length();
    if (camLen <= 1e-3) return null;

    tempDir.copy(tempCamLocal).divideScalar(camLen);
    const rEllipsoid = tempEllip.copy(tempDir).multiply(this.tileset.ellipsoidRadii).length();
    const terrainH = this.tileset.sampleSurfaceHeightMeters(tempDir, camLen - rEllipsoid, camLen, rEllipsoid);
    if (terrainH === null) return null;

    return {
      surfaceMult: (rEllipsoid + terrainH) / this.tileset.meanRadius,
      meanRadiusMeters: this.tileset.meanRadius,
    };
  }

  public update(
    camera: THREE.Camera,
    sunWorldPos: THREE.Vector3,
    ambientLight: THREE.AmbientLight | null
  ): void {
    // Check global toggle & parent visibility (including parent group visibility)
    if (!config.enableS2Terrain || !this.parentMesh.visible) {
      this.deactivate();
      return;
    }
    if (this.parentMesh.parent && !this.parentMesh.parent.visible) {
      this.deactivate();
      return;
    }

    // Compute visual world radius and camera distance
    this.parentMesh.updateWorldMatrix(true, false);
    tempBodyPos.setFromMatrixPosition(this.parentMesh.matrixWorld);
    tempBodyScale.setFromMatrixScale(this.parentMesh.matrixWorld);
    const visualRadius = this.bodyRadius * Math.max(tempBodyScale.x, 1e-12);

    camera.getWorldPosition(tempCamPos);
    const camDist = tempCamPos.distanceTo(tempBodyPos);
    const distInRadii = camDist / Math.max(visualRadius, 1e-12);

    const focused = getFocusedObject();
    const isUnrelatedBackgroundBody =
      Boolean(focused) &&
      focused?.mesh !== this.parentMesh &&
      focused?.mesh?.parent !== this.parentMesh.parent;

    const activateMult = isUnrelatedBackgroundBody
      ? 12
      : this.planetId === 'earth'
        ? EARTH_ACTIVATE_RADIUS_MULT
        : ACTIVATE_RADIUS_MULT;
    const deactivateMult = isUnrelatedBackgroundBody
      ? 16
      : this.planetId === 'earth'
        ? EARTH_DEACTIVATE_RADIUS_MULT
        : DEACTIVATE_RADIUS_MULT;

    if (!this.isActive) {
      if (distInRadii > activateMult) {
        return;
      }
      this.isActive = true;
      this.isRevealed = false;
      removeFromWarmInactive(this);
    } else if (distInRadii > deactivateMult) {
      this.deactivate();
      return;
    }

    const ts = this.ensureTileset(camera);

    // Sync real-time Sun direction in world space (works in all coordinate frames)
    tempSunDir.subVectors(sunWorldPos, tempBodyPos);
    if (tempSunDir.lengthSq() > 1e-12) {
      tempSunDir.normalize();
      ts.sunDirection.copy(tempSunDir);
    }

    // Sync subtle ambient intensity with global Visual -> Ambient Light slider (and Planetarium Tour boosts)
    if (ambientLight) {
      const aInt = ambientLight.intensity;
      const s2Ambient = aInt <= 1.2 ? aInt * 0.016 : 0.0192 + (aInt - 1.2) * 0.16;
      ts.ambientIntensity = Math.min(0.85, Math.max(0.004, s2Ambient));
    }
    ts.headlampIntensity = tourHeadlampIntensity;
    ts.headlampColor.copy(tourHeadlampColor);

    // Update analytical eclipse occluder (Moon -> Earth solar eclipse, Earth -> Moon lunar eclipse)
    this.updateEclipseShadow(ts, sunWorldPos);

    // Sync 1/8 interior cutaway clipping across all cutaway-capable S2 bodies & their atmospheres
    const cutawayActive = isCutawayActiveForBody(this.planetId);
    ts.cutawayEnabled = cutawayActive;
    if (this.atmosphereLayer) {
      this.atmosphereLayer.cutawayEnabled = cutawayActive;
    }

    // Sync Earth's 12-month NASA seasonal phase & cloud drift directly from simulation calendar date
    let simCloudDriftCycles = 0.0;
    if (this.planetId === 'earth') {
      const year = config.date.getUTCFullYear();
      const yearStart = Date.UTC(year, 0, 1);
      const yearEnd = Date.UTC(year + 1, 0, 1);
      const yearFrac = (config.date.getTime() - yearStart) / Math.max(yearEnd - yearStart, 1);
      // Offset by -0.5 months so mid-January = 0.0 (world.200401) and mid-July = 6.0 (world.200407 base)
      ts.seasonMonth = (((yearFrac * 12.0 - 0.5) % 12.0) + 12.0) % 12.0;

      // Couple cloud drift & surface cloud shadows identically to simulation time
      // (240 simulated hours = 10 sim days per revolution, matching EarthProxyClouds in planets.ts)
      const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
      const hoursSinceJ2000 = (config.date.getTime() - j2000Ms) / 3600000;
      simCloudDriftCycles = -hoursSinceJ2000 / 240.0;
      ts.cloudDriftCycles = ((simCloudDriftCycles % 1.0) + 1.0) % 1.0;
      ts.useLiveClouds = config.earthLiveClouds;
      ts.seasonsEnabled = config.earthSeasons;
      ts.nightLightsIntensity = config.earthNightLights ? 1.0 : 0.0;
      if (this.atmosphereLayer) {
        this.atmosphereLayer.cloudsEnabled = config.earthClouds;
        this.atmosphereLayer.atmosphereEnabled = config.earthAtmosphere;
      }
      ts.cloudShadowStrength =
        this.atmosphereLayer && config.earthClouds && config.earthCloudShadows
          ? this.atmosphereLayer.cloudOpacity
          : 0.0;
    } else if (this.atmosphereLayer && this.atmosphereEnabledOverride !== null) {
      this.atmosphereLayer.atmosphereEnabled = this.atmosphereEnabledOverride;
    }

    // Check initial Level-0 root coverage BEFORE ts.update() so the very first revealed frame
    // immediately receives the smooth crossfade opacity (zero 1-frame pop / zero hard snap!).
    if (!this.isRevealed && ts.hasInitialCoverage()) {
      this.isRevealed = true;
      this.revealStartMs = performance.now();
    }

    let revealFade = 1.0;
    if (this.isRevealed) {
      const elapsedMs = performance.now() - this.revealStartMs;
      const t = Math.min(1, Math.max(0, elapsedMs / S2BodyGlobe.REVEAL_DURATION_MS));
      const smooth = t * t * (3 - 2 * t);
      revealFade = smooth >= 0.999 ? 1.0 : Math.max(0.001, smooth);
      ts.revealOpacity = revealFade;
    } else {
      ts.revealOpacity = 0.001;
    }

    ts.update();

    if (this.isRevealed) {
      this.group.visible = true;
      // Keep the fallback proxy sphere visible underneath during the 520ms crossfade, then hide cleanly
      // once S2 tiles reach full opacity (and switch back to opaque depthWrite=true fast-path).
      this.setProxyVisible(revealFade < 0.999);
    }

    if (this.atmosphereLayer && this.isRevealed) {
      this.atmosphereLayer.revealFade = revealFade;
      if (this.planetId === 'earth' && ts.earthCloudMap) {
        this.atmosphereLayer.setCloudTexture(ts.earthCloudMap, true);
      }
      if (this.planetId === 'earth') {
        this.atmosphereLayer.setLiveCloudTexture(ts.earthLiveCloudMap, ts.useLiveClouds);
      }
      this.atmosphereLayer.setEclipseOccluder(
        ts.eclipseOccluder,
        ts.eclipseParams.x,
        ts.eclipseParams.z
      );
      this.atmosphereLayer.update(
        camera,
        ts.sunDirection,
        ts.sunIntensity,
        ts.ambientIntensity,
        ts.elapsedTime,
        simCloudDriftCycles
      );
    }
  }

  /**
   * Computes real-time analytical eclipse umbra/penumbra parameters in this globe's local meter frame.
   * Supports Moon -> Earth solar eclipses (total & annular) and Earth -> Moon lunar eclipses (Blood Moon),
   * scaling cleanly at both 1:1 physical scale and enlarged overview `planetScale`.
   */
  private updateEclipseShadow(ts: S2Tileset, _sunWorldPos: THREE.Vector3): void {
    if (config.eclipseShadowMode === 'off') {
      ts.eclipseOccluder.set(0, 0, 0, 0);
      ts.eclipseParams.z = 0.0;
      return;
    }

    const occluderId: S2PlanetId | null =
      this.planetId === 'earth' ? 'moon' : this.planetId === 'moon' ? 'earth' : null;
    if (!occluderId) {
      ts.eclipseOccluder.set(0, 0, 0, 0);
      return;
    }

    const occGlobe = registeredGlobes.find((g) => g.planetId === occluderId);
    if (!occGlobe) {
      ts.eclipseOccluder.set(0, 0, 0, 0);
      return;
    }

    this.group.updateWorldMatrix(true, false);
    occGlobe.parentMesh.updateWorldMatrix(true, false);

    tempOccWorldPos.setFromMatrixPosition(occGlobe.parentMesh.matrixWorld);
    tempOccScale.setFromMatrixScale(occGlobe.parentMesh.matrixWorld);
    const occVisualRadius = occGlobe.bodyRadius * Math.max(tempOccScale.x, 1e-12);

    tempInvGroupMat.copy(this.group.matrixWorld).invert();
    tempGroupScale.setFromMatrixScale(this.group.matrixWorld);
    const groupScale = Math.max(tempGroupScale.x, 1e-12);

    // Occluder center & radius in this globe's local physical meter coordinate system
    tempOccLocalPos.copy(tempOccWorldPos).applyMatrix4(tempInvGroupMat);
    const occRadiusLocal = occVisualRadius / groupScale;
    tempSunDirLocal.copy(ts.sunDirection).transformDirection(tempInvGroupMat).normalize();

    const distLocal = tempOccLocalPos.length();
    const occAng = distLocal > 1e-3 ? occRadiusLocal / distLocal : 0.0;

    // At 1:1 scale, occAng ~0.0046 rad (Moon on Earth) -> uses exact real solar angular radius (0.004654 rad),
    // preserving the true physical distinction between Total and Annular eclipses!
    // At enlarged overview `planetScale`, scales the penumbra smoothly with visual occluder angle so
    // the shadow cone always stays natural and soft behind the enlarged Moon/Earth sphere.
    const isLunarEclipse = this.planetId === 'moon';
    const sunAngRad = isLunarEclipse
      ? Math.min(Math.max(REAL_SUN_ANG_RADIUS_RAD, occAng * 0.28), 0.12)
      : Math.min(Math.max(REAL_SUN_ANG_RADIUS_RAD, occAng * 0.72), 0.12);

    ts.eclipseOccluder.set(tempOccLocalPos.x, tempOccLocalPos.y, tempOccLocalPos.z, occRadiusLocal);
    ts.eclipseSunDirLocal.copy(tempSunDirLocal);
    ts.eclipseParams.set(
      sunAngRad,
      isLunarEclipse ? 1.0 : 0.0,
      config.eclipseShadowMode === 'highlight' ? 1.0 : 0.0
    );
  }

  public getStatus(): {
    planetId: S2PlanetId;
    active: boolean;
    revealed: boolean;
    loaded: number;
    visible: number;
    activeReq: number;
    queuedReq: number;
  } {
    return {
      planetId: this.planetId,
      active: this.isActive,
      revealed: this.isRevealed,
      loaded: this.tileset?.stats.loaded ?? 0,
      visible: this.tileset?.stats.visible ?? 0,
      activeReq: this.tileset?.scheduler.stats.active ?? 0,
      queuedReq: this.tileset?.scheduler.stats.queued ?? 0,
    };
  }

  /**
   * Deep per-zoom S2 tile breakdown + surface altitude telemetry for main-sim MCP diagnostics.
   */
  public getDetailedStats(camera: THREE.Camera): Record<string, unknown> {
    const ts = this.tileset;
    const base = this.getStatus();
    if (!ts) {
      return { ...base, tilesetLoaded: false };
    }

    const visibleByZoom: Record<string, number> = {};
    let virtualVisible = 0;
    let realVisible = 0;
    let loading = 0;
    let failed = 0;
    let minVisibleZoom = 99;
    let maxVisibleZoom = -1;

    const walk = (tile: (typeof ts.rootTiles)[number]) => {
      if (tile.state === 1) loading++;
      else if (tile.state === 3) failed++;
      if (tile.sceneObject?.visible) {
        const key = String(tile.zoom);
        visibleByZoom[key] = (visibleByZoom[key] || 0) + 1;
        if (tile.isVirtual) virtualVisible++;
        else realVisible++;
        if (tile.zoom < minVisibleZoom) minVisibleZoom = tile.zoom;
        if (tile.zoom > maxVisibleZoom) maxVisibleZoom = tile.zoom;
      }
      for (const c of tile.children) walk(c);
    };
    for (const root of ts.rootTiles) walk(root);

    const sample = this.isActive ? this.sampleSurfaceRadiusMultiplier(camera) : null;
    this.parentMesh.updateWorldMatrix(true, false);
    const bodyPos = new THREE.Vector3().setFromMatrixPosition(this.parentMesh.matrixWorld);
    const bodyScale = new THREE.Vector3().setFromMatrixScale(this.parentMesh.matrixWorld);
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);
    const visualR = Math.max(this.bodyRadius * bodyScale.x, 1e-12);
    const distInRadii = camPos.distanceTo(bodyPos) / visualR;
    const meanR = sample?.meanRadiusMeters ?? ts.meanRadius;
    const surfaceMult = sample?.surfaceMult ?? 1.0;
    const altitudeMeters = Math.max(0, (distInRadii - surfaceMult) * meanR);

    return {
      ...base,
      tilesetUrl: ts.baseUrl,
      faceMaxZoom: [...ts.faceMaxZoom],
      faceSubtreeLevels: [...ts.faceSubtreeLevels],
      virtualLanding: { ...ts.virtualLanding },
      visibleByZoom,
      minVisibleZoom: minVisibleZoom === 99 ? null : minVisibleZoom,
      maxVisibleZoom: maxVisibleZoom === -1 ? null : maxVisibleZoom,
      realVisible,
      virtualVisible,
      loading,
      failed,
      meanRadiusMeters: Math.round(meanR),
      surfaceHeightMeters: sample ? Math.round((sample.surfaceMult - 1.0) * meanR) : null,
      altitudeMeters: Math.round(altitudeMeters),
      distInRadii: Number(distInRadii.toFixed(5)),
    };
  }

  public dispose(): void {
    this.deactivate();
    this.atmosphereLayer?.dispose();
    this.atmosphereLayer = null;
    this.tileset?.dispose();
    this.tileset = null;
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
    const idx = registeredGlobes.indexOf(this);
    if (idx !== -1) {
      registeredGlobes.splice(idx, 1);
    }
    meshToGlobe.delete(this.parentMesh);
  }
}

// Planetarium Headlamp state (camera-aligned fill light for dark night sides, polar craters & outer worlds)
let tourHeadlampIntensity = 0;
const tourHeadlampColor = new THREE.Color(0xf4f8ff);

export function setTourHeadlamp(intensity: number, color?: string | number): void {
  tourHeadlampIntensity = Number.isFinite(intensity) ? Math.max(0, Math.min(3.0, intensity)) : 0;
  if (color !== undefined) {
    try {
      tourHeadlampColor.set(color);
    } catch {
      tourHeadlampColor.set(0xf4f8ff);
    }
  } else if (tourHeadlampIntensity === 0) {
    tourHeadlampColor.set(0xf4f8ff);
  }
}

export function getTourHeadlamp(): { intensity: number; color: THREE.Color } {
  return { intensity: tourHeadlampIntensity, color: tourHeadlampColor };
}

export function getS2GlobeForMesh(mesh: THREE.Object3D | null | undefined): S2BodyGlobe | null {
  if (!mesh) return null;
  return meshToGlobe.get(mesh) ?? null;
}

export function getRegisteredS2Globes(): readonly S2BodyGlobe[] {
  return registeredGlobes;
}

export function updateAllS2Globes(
  camera: THREE.Camera,
  sun: THREE.Mesh,
  ambientLight: THREE.AmbientLight | null
): void {
  if (registeredGlobes.length === 0) return;

  sun.updateWorldMatrix(true, false);
  sun.getWorldPosition(tempSunPos);

  for (const globe of registeredGlobes) {
    globe.update(camera, tempSunPos, ambientLight);
  }
}
