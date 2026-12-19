import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  getS2TilesetUrl,
  S2_PLANETS,
  type S2PlanetId,
} from '../../../../src/config/tilesetUrls';
import { getS2ShadingPreset } from '../../../../src/systems/lod/S2BodyGlobe';
import {
  getS2AtmospherePreset,
  S2AtmosphereLayer,
} from '../../../../src/systems/lod/S2AtmosphereLayer';
import { S2Tileset } from '../../../../src/core/tiles/S2Tileset';
import type { S2Tile } from '../../../../src/core/tiles/S2Tile';
import { warmupS2Shaders } from '../../../../src/materials/S2ShaderCache';
import { Interface } from './ui';
import { attachS2DebugApi } from './debugApi';

export class Viewer {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private animationFrameId: number | null = null;

  private s2Tileset: S2Tileset | null = null;
  public atmosphereLayer: S2AtmosphereLayer | null = null;
  public refSphere: THREE.Mesh | null = null;
  public dirLight: THREE.DirectionalLight | null = null;
  public ambLight: THREE.AmbientLight | null = null;

  public mouse: THREE.Vector2 = new THREE.Vector2();
  private raycaster: THREE.Raycaster = new THREE.Raycaster();
  private boundAnimate: () => void;
  private tempCamDir: THREE.Vector3 = new THREE.Vector3();
  private tempEllipVec: THREE.Vector3 = new THREE.Vector3();
  private raycastHitBoxes: THREE.Object3D[] = [];
  private pointerDirty: boolean = false;
  public hoveredTile: S2Tile | null = null;
  public isFocusMode: boolean = true;
  public adaptiveScalingAltitude: number = 2000000; // Threshold for fine-control
  public currentPlanet: S2PlanetId | 'custom' = 'moon';
  private targetAlt: number | null = null;
  private lastAppliedDist: number = -1;
  private lastFrameTime: number = performance.now();

  public interface: Interface;

  constructor(
    container: HTMLElement,
    baseUrl: string = '/scripts/texture-pipeline/output/moon_z6',
    initialPlanet: S2PlanetId | 'custom' = 'moon'
  ) {
    this.container = container;
    this.currentPlanet = initialPlanet;
    this.boundAnimate = this.animate.bind(this);

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111111);

    // Camera
    const { width, height } = container.getBoundingClientRect();
    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 10000000000);
    this.camera.position.set(0, 0, 5000000); // 5000 km out
    this.camera.up.set(0, 0, 1); // Z-up for planetary work usually

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    container.appendChild(this.renderer.domElement);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.screenSpacePanning = false;

    // Lights
    this.ambLight = new THREE.AmbientLight(0xffffff, 0.008); // Subtle space ambient
    this.scene.add(this.ambLight);

    // Sunlight
    this.dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    this.dirLight.position.set(100, 10, 50); // Initial Sun position
    this.scene.add(this.dirLight);

    // Reference Sphere (Moon Size)
    // 1737400 radius
    // Reference Sphere (Moon Size)
    // 1737400 radius
    const geo = new THREE.IcosahedronGeometry(1737400, 4);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x444444,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });
    this.refSphere = new THREE.Mesh(geo, mat);
    this.refSphere.visible = false; // Hidden by default
    this.scene.add(this.refSphere);

    // Resize, pointer & symmetric altitude-wheel handlers
    window.addEventListener('resize', this.onWindowResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.renderer.domElement.addEventListener('wheel', this.onWheel.bind(this), { passive: false });

    // Initialize Tileset
    this.s2Tileset = this.createTileset(baseUrl, initialPlanet, false);
    this.updateDocumentTitle(initialPlanet);

    // Pre-compile all orbital, atmosphere & landing S2 shader variants asynchronously via
    // KHR_parallel_shader_compile and pin them so planet switches have 0 ms shader compile stalls.
    this.scheduleShaderWarmup(initialPlanet);

    // UI
    this.interface = new Interface(this.s2Tileset, this);

    // Expose programmatic camera, lighting & tile-state inspection API on window.__s2Debug
    attachS2DebugApi(this, this.s2Tileset, this.camera, this.controls);

    // WebGL Context Handling
    this.renderer.domElement.addEventListener(
      'webglcontextlost',
      this.onContextLost.bind(this),
      false
    );
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.onContextRestored.bind(this),
      false
    );
  }

  private scheduleShaderWarmup(planetId: S2PlanetId | 'custom'): void {
    const surfaceMode: 0 | 1 | 2 =
      planetId !== 'custom' ? getS2ShadingPreset(planetId).surfaceMode : 0;
    void warmupS2Shaders(this.renderer, this.camera, this.scene, {
      prioritySurfaceMode: surfaceMode,
      priorityHasAlbedo: planetId === 'moon',
      landingDelayMs: 800,
      includeLanding: true,
    });
  }

  public getTileset(): S2Tileset | null {
    return this.s2Tileset;
  }

  private createTileset(
    baseUrl: string,
    planetId: S2PlanetId | 'custom',
    alwaysResetCamera: boolean
  ): S2Tileset {
    const tileset = new S2Tileset(this.scene, this.camera, baseUrl, this.renderer);

    if (planetId !== 'custom') {
      const preset = getS2ShadingPreset(planetId);
      tileset.shading.roughness = preset.roughness;
      tileset.shading.regolithFactor = preset.regolithFactor;
      tileset.shading.reliefStrength = preset.reliefStrength;
      tileset.shading.microBumpStrength = preset.microBumpStrength;
      tileset.shading.detailStrength = preset.detailStrength;
      tileset.shading.surfaceMode = preset.surfaceMode;
      if (this.dirLight) {
        this.dirLight.intensity = preset.sunIntensity;
      }

      if (this.atmosphereLayer) {
        this.atmosphereLayer.dispose();
        this.atmosphereLayer = null;
      }
      if (getS2AtmospherePreset(planetId)) {
        const nominalR = preset.defaultMeanRadiusMeters;
        this.atmosphereLayer = new S2AtmosphereLayer(
          planetId,
          new THREE.Vector3(nominalR, nominalR, nominalR)
        );
        this.scene.add(this.atmosphereLayer.group);
      }
    } else if (this.atmosphereLayer) {
      this.atmosphereLayer.dispose();
      this.atmosphereLayer = null;
    }

    tileset.onLoaded = (ts) => {
      const scale = ts.meanRadius / 1737400;
      if (this.refSphere) {
        this.refSphere.scale.setScalar(scale);
      }
      if (this.atmosphereLayer) {
        this.atmosphereLayer.setEllipsoidRadii(ts.ellipsoidRadii);
      }
      this.adaptiveScalingAltitude = ts.meanRadius * 1.15;
      if (alwaysResetCamera || Math.abs(scale - 1.0) > 0.05) {
        this.frameOrbit(ts.meanRadius);
      }
    };

    return tileset;
  }

  private updateDocumentTitle(planetId: S2PlanetId | 'custom'): void {
    if (planetId === 'custom') {
      document.title = 'S2 Custom Viewer';
      return;
    }
    const meta = S2_PLANETS.find((p) => p.id === planetId);
    document.title = meta ? `S2 Viewer — ${meta.label}` : 'S2 Custom Viewer';
  }

  private frameOrbit(meanRadius: number): void {
    this.setFocusMode(true);
    this.camera.up.set(0, 0, 1);
    const dir = this.camera.position.lengthSq() > 1e-6
      ? this.camera.position.clone().normalize()
      : new THREE.Vector3(0, 0, 1);
    this.camera.position.copy(dir).multiplyScalar(meanRadius * 2.88);
    this.controls.target.set(0, 0, 0);
    this.targetAlt = null;
    this.lastAppliedDist = -1;
    const prevDamping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.enableDamping = prevDamping;
  }

  public resetView(): void {
    const radius = this.s2Tileset?.meanRadius ?? 1737400;
    this.frameOrbit(radius);
  }

  public loadPlanet(planetId: S2PlanetId): void {
    if (this.currentPlanet === planetId && this.s2Tileset) return;

    const prevDebug = this.s2Tileset
      ? {
          showBoundingBoxes: this.s2Tileset.debug.showBoundingBoxes,
          wireframe: this.s2Tileset.debug.wireframe,
          colorByLevel: this.s2Tileset.debug.colorByLevel,
          showNormals: this.s2Tileset.debug.showNormals,
          enableHorizonCulling: this.s2Tileset.debug.enableHorizonCulling,
          disableHeightmap: this.s2Tileset.debug.disableHeightmap,
        }
      : null;

    if (this.s2Tileset) {
      this.s2Tileset.dispose();
      this.s2Tileset = null;
    }
    this.hoveredTile = null;
    this.currentPlanet = planetId;

    const url = getS2TilesetUrl(planetId);
    const nextTileset = this.createTileset(url, planetId, true);
    if (prevDebug) {
      Object.assign(nextTileset.debug, prevDebug);
    }

    // Immediately pre-frame camera using the preset's nominal radius so there is no awkward zoom jump
    const preset = getS2ShadingPreset(planetId);
    this.adaptiveScalingAltitude = preset.defaultMeanRadiusMeters * 1.15;
    if (this.refSphere) {
      this.refSphere.scale.setScalar(preset.defaultMeanRadiusMeters / 1737400);
    }
    this.frameOrbit(preset.defaultMeanRadiusMeters);

    this.s2Tileset = nextTileset;
    this.updateDocumentTitle(planetId);

    // Sync URL (?planet=<id>) cleanly so reloads keep the chosen body
    const params = new URLSearchParams(window.location.search);
    params.delete('url');
    params.delete('lat');
    params.delete('lon');
    params.delete('alt');
    params.delete('tilt');
    params.delete('heading');
    params.set('planet', planetId);
    const nextSearch = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}?${nextSearch}`);

    if (this.interface) {
      this.interface.setTileset(nextTileset);
    }
    if (window.__s2Debug) {
      window.__s2Debug.tileset = nextTileset;
    }
  }

  public start(): void {
    if (!this.animationFrameId) {
      if (this.isFocusMode) {
        this.setFocusMode(true);
      }
      this.animate();
    }
  }

  public setFocusMode(enabled: boolean): void {
    this.isFocusMode = enabled;
    if (enabled) {
      this.controls.target.set(0, 0, 0);
      this.controls.enablePan = false;
      // Use our symmetric logarithmic altitude wheel handler in Focus Mode instead of
      // OrbitControls's center-distance scaling (which is asymmetric near planetary surfaces)
      this.controls.enableZoom = false;
      this.targetAlt = null;
      this.lastAppliedDist = -1;
    } else {
      this.controls.enablePan = true;
      this.controls.enableZoom = true;
      this.controls.zoomSpeed = 1.0;
      this.controls.minDistance = 0.1;
      this.targetAlt = null;
      this.lastAppliedDist = -1;
    }
  }

  private getSurfaceBounds(): { surfaceR: number; minAlt: number; maxAlt: number } {
    const ts = this.s2Tileset;
    if (!ts) {
      return { surfaceR: 1737400, minAlt: 70, maxAlt: 1737400 * 25 };
    }
    const dist = this.camera.position.length();
    const R = ts.meanRadius;
    this.tempCamDir.copy(this.camera.position).normalize();
    const localEllipsoidR = this.tempEllipVec
      .copy(this.tempCamDir)
      .multiply(ts.ellipsoidRadii)
      .length();
    const exactTerrainH = ts.sampleSurfaceHeightMeters(
      this.tempCamDir,
      Math.max(0, dist - localEllipsoidR),
      dist,
      localEllipsoidR
    );

    // Clamp Earth ocean floor bathymetry (-4..-11 km) up to sea level (0 m) so the camera
    // always stops cleanly above the ocean surface instead of diving underwater!
    let surfaceR = localEllipsoidR;
    if (exactTerrainH !== null) {
      const effectiveH = ts.shading.surfaceMode === 1 ? Math.max(0, exactTerrainH) : exactTerrainH;
      surfaceR = localEllipsoidR + effectiveH;
    } else if (this.hoveredTile) {
      const fallbackH = ts.shading.surfaceMode === 1
        ? Math.max(0, this.hoveredTile.maxHeight)
        : this.hoveredTile.maxHeight;
      surfaceR = localEllipsoidR + Math.max(0, fallbackH);
    }

    // Scale minimum surface clearance gently with planet radius (~255 m Earth, ~70 m Moon, ~25 m Phobos)
    const minAlt = Math.max(25, R * 0.00004);
    const maxAlt = R * 25.0;
    return { surfaceR, minAlt, maxAlt };
  }

  private onWheel(event: WheelEvent): void {
    if (!this.isFocusMode || !this.s2Tileset) return;
    event.preventDefault();

    const { surfaceR, minAlt, maxAlt } = this.getSurfaceBounds();
    const dist = this.camera.position.length();
    const currentAlt = Math.max(minAlt, dist - surfaceR);

    if (this.targetAlt === null) {
      this.targetAlt = currentAlt;
    }

    // Normalize wheel delta across mouse notches & trackpads
    let deltaPx = event.deltaY;
    if (event.deltaMode === 1) deltaPx *= 40; // DOM_DELTA_LINE
    else if (event.deltaMode === 2) deltaPx *= 400; // DOM_DELTA_PAGE
    const steps = THREE.MathUtils.clamp(deltaPx / 100, -3, 3);

    // Exact symmetric logarithmic altitude zoom: 1 notch IN (/ 1.20) is the exact inverse of 1 notch OUT (* 1.20)!
    const factor = Math.pow(1.20, steps);
    this.targetAlt = THREE.MathUtils.clamp(this.targetAlt * factor, minAlt, maxAlt);
  }

  public stop(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public renderNow(): void {
    this.renderer.render(this.scene, this.camera);
  }

  private animate(): void {
    this.animationFrameId = requestAnimationFrame(this.boundAnimate);
    const now = performance.now();
    const dt = Math.min(0.1, Math.max(0.001, (now - this.lastFrameTime) * 0.001));
    this.lastFrameTime = now;

    if (this.isFocusMode && this.s2Tileset) {
      // Force Center
      this.controls.target.set(0, 0, 0);

      const { surfaceR, minAlt, maxAlt } = this.getSurfaceBounds();
      const minDist = surfaceR + minAlt;
      this.controls.minDistance = minDist;
      this.controls.maxDistance = surfaceR + maxAlt;

      // Detect external camera jumps (e.g. s2_set_camera / resetView) and sync targetAlt cleanly
      const distBefore = this.camera.position.length();
      if (
        this.targetAlt === null ||
        this.lastAppliedDist < 0 ||
        Math.abs(distBefore - this.lastAppliedDist) > Math.max(1.0, this.lastAppliedDist * 1e-4)
      ) {
        this.targetAlt = THREE.MathUtils.clamp(distBefore - surfaceR, minAlt, maxAlt);
      }

      // Adaptive rotation speed scaled smoothly to altitude
      const altForRot = Math.max(minAlt, distBefore - surfaceR);
      const scalingStartAlt = this.adaptiveScalingAltitude;
      if (altForRot < scalingStartAlt) {
        this.controls.rotateSpeed = Math.max(0.00012, altForRot / scalingStartAlt);
      } else {
        this.controls.rotateSpeed = 1.0;
      }

      // Apply OrbitControls rotation/damping first
      this.controls.update();

      // Now apply symmetric log-space altitude damping + hard surface-clearance clamp
      const dir = this.tempCamDir.copy(this.camera.position).normalize();
      const curDist = this.camera.position.length();
      const curAlt = Math.max(minAlt, curDist - surfaceR);
      const clampedTarget = THREE.MathUtils.clamp(this.targetAlt, minAlt, maxAlt);
      this.targetAlt = clampedTarget;

      const alpha = 1.0 - Math.exp(-dt * 14.0);
      const nextAlt = curAlt * Math.pow(clampedTarget / curAlt, alpha);
      const nextDist = Math.max(minDist, surfaceR + nextAlt);
      this.camera.position.copy(dir).multiplyScalar(nextDist);
      this.lastAppliedDist = nextDist;
    } else {
      this.controls.update();
    }

    if (this.s2Tileset) {
      if (this.dirLight) {
        this.s2Tileset.sunDirection.copy(this.dirLight.position).normalize();
        this.s2Tileset.sunIntensity = this.dirLight.intensity;
      }
      if (this.ambLight) {
        this.s2Tileset.ambientIntensity = this.ambLight.intensity;
      }
      if (this.atmosphereLayer) {
        if (this.s2Tileset.shading.surfaceMode === 1) {
          if (this.s2Tileset.earthCloudMap) {
            this.atmosphereLayer.setCloudTexture(this.s2Tileset.earthCloudMap, true);
          }
          const rawDrift = this.s2Tileset.elapsedTime * this.atmosphereLayer.cloudDriftSpeed;
          this.s2Tileset.cloudDriftCycles = ((rawDrift % 1.0) + 1.0) % 1.0;
          this.s2Tileset.cloudShadowStrength = this.atmosphereLayer.cloudsEnabled
            ? this.atmosphereLayer.cloudOpacity
            : 0.0;
        }
      }
      this.s2Tileset.update();
      if (this.atmosphereLayer) {
        this.atmosphereLayer.update(
          this.camera,
          this.s2Tileset.sunDirection,
          this.s2Tileset.sunIntensity,
          this.s2Tileset.ambientIntensity,
          this.s2Tileset.elapsedTime
        );
      }
    }

    if (this.interface) {
      this.updateRaycasting();
      this.interface.update();
    }

    this.renderer.render(this.scene, this.camera);
  }

  private onWindowResize(): void {
    const { width, height } = this.container.getBoundingClientRect();
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private onMouseMove(event: MouseEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.pointerDirty = true;
  }

  private updateRaycasting(): void {
    if (!this.s2Tileset || !this.pointerDirty) return;
    this.pointerDirty = false;

    // Raycast ONLY against lightweight OBB hitBox proxies (never against 133K-tri undisplaced templateGeometry!)
    this.raycastHitBoxes.length = 0;
    for (const child of this.scene.children) {
      if (child.visible && child.userData.hitBox) {
        this.raycastHitBoxes.push(child.userData.hitBox);
      }
    }
    if (this.raycastHitBoxes.length === 0) {
      this.hoveredTile = null;
      return;
    }

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.raycastHitBoxes, false);

    this.hoveredTile = null;
    if (intersects.length > 0) {
      const hitTile = intersects[0].object.userData.tile as S2Tile | undefined;
      if (hitTile) {
        this.hoveredTile = hitTile;
      }
    }
  }

  private onContextLost(event: Event) {
    event.preventDefault();
    console.warn('Viewer: WebGL Context Lost!');
    this.stop();
  }

  private onContextRestored(_event: Event) {
    console.warn('Viewer: WebGL Context Restored!');
    if (this.s2Tileset) {
      this.s2Tileset.handleContextRestore();
    }
    this.scheduleShaderWarmup(this.currentPlanet);
    this.start();
  }
}
