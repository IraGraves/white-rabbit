import * as THREE from 'three';
import { config } from '../../config';
import { getS2TilesetUrl, type S2PlanetId } from '../../config/tilesetUrls';
import { S2Tileset } from '../../core/tiles/S2Tileset';

export interface S2BodyGlobeOptions {
  planetId: S2PlanetId;
  parentMesh: THREE.Mesh;
  bodyRadius: number;
  renderer: THREE.WebGLRenderer;
}

interface PlanetShadingPreset {
  defaultMeanRadiusMeters: number;
  roughness: number;
  regolithFactor: number;
  reliefStrength: number;
  microBumpStrength: number;
  detailStrength: number;
  sunIntensity: number;
}

const SHADING_PRESETS: Record<S2PlanetId, PlanetShadingPreset> = {
  moon: {
    defaultMeanRadiusMeters: 1737400,
    roughness: 0.95,
    regolithFactor: 0.35,
    reliefStrength: 1.0,
    microBumpStrength: 0.12,
    detailStrength: 0.75,
    sunIntensity: 2.2,
  },
  mars: {
    defaultMeanRadiusMeters: 3389500,
    roughness: 0.92,
    regolithFactor: 0.16,
    reliefStrength: 1.0,
    microBumpStrength: 0.08,
    detailStrength: 0.65,
    sunIntensity: 2.0,
  },
};

const ACTIVATE_RADIUS_MULT = 28; // Activate S2 tiles when camera < 28x visual radius (~60px diameter)
const DEACTIVATE_RADIUS_MULT = 42; // Hysteresis: revert to lightweight sphere above 42x radius

const registeredGlobes: S2BodyGlobe[] = [];
const meshToGlobe = new WeakMap<THREE.Object3D, S2BodyGlobe>();

const tempBodyPos = new THREE.Vector3();
const tempBodyScale = new THREE.Vector3();
const tempCamPos = new THREE.Vector3();
const tempSunPos = new THREE.Vector3();
const tempSunDir = new THREE.Vector3();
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

  private readonly renderer: THREE.WebGLRenderer;
  private readonly preset: PlanetShadingPreset;
  private tileset: S2Tileset | null = null;
  private isActive: boolean = false;
  private isRevealed: boolean = false;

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
    const ts = new S2Tileset(this.group, camera, baseUrl, this.renderer);
    ts.shading.roughness = this.preset.roughness;
    ts.shading.regolithFactor = this.preset.regolithFactor;
    ts.shading.reliefStrength = this.preset.reliefStrength;
    ts.shading.microBumpStrength = this.preset.microBumpStrength;
    ts.shading.detailStrength = this.preset.detailStrength;
    ts.sunIntensity = this.preset.sunIntensity;

    ts.onLoaded = (loadedTs) => {
      if (loadedTs.meanRadius > 1000) {
        this.group.scale.setScalar(this.bodyRadius / loadedTs.meanRadius);
      }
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
  }

  private deactivate(): void {
    if (!this.isActive && !this.isRevealed) return;
    this.isActive = false;
    this.isRevealed = false;
    this.group.visible = false;
    this.setProxyVisible(true);
    this.tileset?.pauseAndTrimFineTiles();
  }

  public isS2Active(): boolean {
    return this.isActive && this.isRevealed;
  }

  public getTileset(): S2Tileset | null {
    return this.tileset;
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

    if (!this.isActive) {
      if (distInRadii > ACTIVATE_RADIUS_MULT) {
        return;
      }
      this.isActive = true;
      this.isRevealed = false;
    } else if (distInRadii > DEACTIVATE_RADIUS_MULT) {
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

    // Sync subtle ambient intensity with global Visual -> Ambient Light slider
    if (ambientLight) {
      ts.ambientIntensity = Math.min(0.35, Math.max(0.004, ambientLight.intensity * 0.016));
    }

    ts.update();

    // Wait for visible Level-0 root coverage before hiding the proxy sphere (zero flash!)
    if (!this.isRevealed && ts.hasInitialCoverage()) {
      this.isRevealed = true;
      this.group.visible = true;
      this.setProxyVisible(false);
    } else if (this.isRevealed) {
      this.group.visible = true;
      this.setProxyVisible(false);
    }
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

  public dispose(): void {
    this.deactivate();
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
