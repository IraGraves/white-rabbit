import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { S2Tileset } from '../../../../src/core/tiles/S2Tileset';
import type { S2Tile } from '../../../../src/core/tiles/S2Tile';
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

  public interface: Interface;

  constructor(
    container: HTMLElement,
    baseUrl: string = '/scripts/texture-pipeline/output/tiles_out'
  ) {
    this.container = container;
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

    // Resize handler
    window.addEventListener('resize', this.onWindowResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));

    // Initialize Tileset
    // Pointing to the generator output directly
    this.s2Tileset = new S2Tileset(this.scene, this.camera, baseUrl, this.renderer);
    this.s2Tileset.onLoaded = (ts) => {
      const scale = ts.meanRadius / 1737400;
      this.refSphere.scale.setScalar(scale);
      if (Math.abs(scale - 1.0) > 0.05) {
        const targetDist = ts.meanRadius * 2.88;
        this.camera.position.setLength(targetDist);
        this.adaptiveScalingAltitude = ts.meanRadius * 1.15;
        this.controls.update();
      }
    };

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
    } else {
      this.controls.enablePan = true;
      this.controls.zoomSpeed = 1.0;
      this.controls.minDistance = 0.1;
    }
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

    if (this.isFocusMode && this.s2Tileset) {
      // Force Center
      this.controls.target.set(0, 0, 0);

      // Adaptive Zoom Sensitivity & Exact 3D Terrain Landing Clearance (zero per-frame allocations)
      const dist = this.camera.position.length();
      const R = this.s2Tileset.meanRadius;

      this.tempCamDir.copy(this.camera.position).normalize();
      const localEllipsoidR = this.tempEllipVec
        .copy(this.tempCamDir)
        .multiply(this.s2Tileset.ellipsoidRadii)
        .length();
      const exactTerrainH = this.s2Tileset.sampleSurfaceHeightMeters(
        this.tempCamDir,
        Math.max(0, dist - localEllipsoidR),
        dist,
        localEllipsoidR
      );

      let surfaceR = localEllipsoidR + 100;
      if (exactTerrainH !== null) {
        // Allow descending down to 5 meters above the exact 3D crater floor / ridge
        surfaceR = localEllipsoidR + exactTerrainH + 5;
      } else if (this.hoveredTile) {
        surfaceR = R + Math.max(100, this.hoveredTile.maxHeight + 100);
      }

      const alt = Math.max(1, dist - surfaceR);

      // Surface Collision Prevention
      this.controls.minDistance = surfaceR;

      // Logarithmic Zoom Sensitivity & Adaptive Rotation (smooth all the way down to 5 m!)
      const scalingStartAlt = this.adaptiveScalingAltitude;

      if (alt < scalingStartAlt) {
        const ratio = alt / scalingStartAlt;
        const zoomRatio = Math.min(1.0, alt / 200000);
        this.controls.zoomSpeed = Math.max(0.00015, Math.pow(zoomRatio, 1.35));
        this.controls.rotateSpeed = Math.max(0.00008, ratio);
      } else {
        this.controls.zoomSpeed = 1.0;
        this.controls.rotateSpeed = 1.0;
      }
    }

    this.controls.update();

    if (this.s2Tileset) {
      if (this.dirLight) {
        this.s2Tileset.sunDirection.copy(this.dirLight.position).normalize();
        this.s2Tileset.sunIntensity = this.dirLight.intensity;
      }
      if (this.ambLight) {
        this.s2Tileset.ambientIntensity = this.ambLight.intensity;
      }
      this.s2Tileset.update();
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
    this.start();
  }
}
