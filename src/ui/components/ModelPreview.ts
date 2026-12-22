import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import {
  buildProceduralSpacecraft,
  isProceduralSpacecraftPath,
} from '../../features/missions/proceduralSpacecraft';

/**
 * A reusable class to render a 3D model preview in a given DOM container.
 */
export class ModelPreview {
  static instanceCount = 0;
  static modelCache = new Map<string, { scene: THREE.Group }>();

  instanceId: number;
  container: HTMLElement;
  width: number;
  height: number;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: WebGPURenderer;
  private rendererReady = false;
  controls: OrbitControls;
  boundAnimate: () => void;
  animationId: number | null;
  isVisible: boolean;
  resizeObserver: ResizeObserver;
  intersectionObserver: IntersectionObserver;

  constructor(container: HTMLElement) {
    ModelPreview.instanceCount++;
    this.instanceId = ModelPreview.instanceCount;

    this.container = container;
    this.width = container.clientWidth;
    this.height = container.clientHeight || 250; // Default height if not set

    // Scene Setup
    this.scene = new THREE.Scene();
    this.scene.background = null; // Transparent

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      45,
      this.width && this.height ? this.width / this.height : 1.0,
      0.1,
      1000
    );
    this.camera.position.set(2, 2, 4);

    // Use WebGPURenderer's TSL WebGL2 backend for this auxiliary transparent preview canvas so we
    // avoid allocating a second GPUDevice alongside the primary WebGPU simulation canvas.
    this.renderer = new WebGPURenderer({
      antialias: true,
      alpha: true,
      forceWebGL: true,
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.container.appendChild(this.renderer.domElement);
    void this.renderer.init().then(() => {
      if (this.isDisposed) {
        try {
          this.renderer.dispose();
        } catch {
          // ignore cleanup on rapid unmount
        }
        return;
      }
      this.rendererReady = true;
    });

    // Stop propagation of drag events to prevent window moving
    this.renderer.domElement.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.renderer.domElement.addEventListener('mousedown', (e) => e.stopPropagation());

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 2.0;
    this.controls.enableZoom = true;

    // Lighting - multiple lights + hemisphere fill so dark metallic PBR GLBs (Rosetta, ISS, Juno) read crisply
    const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
    this.scene.add(ambientLight);
    const hemiLight = new THREE.HemisphereLight(0xdceaff, 0x3b4860, 1.4);
    this.scene.add(hemiLight);

    // Main light (front-right-top)
    const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
    mainLight.position.set(5, 5, 5);
    this.scene.add(mainLight);

    // Fill light (back-left-top)
    const fillLight = new THREE.DirectionalLight(0xffffff, 1.5);
    fillLight.position.set(-5, 3, -5);
    this.scene.add(fillLight);

    // Rim light (below, for underside illumination)
    const rimLight = new THREE.DirectionalLight(0xffffff, 1.0);
    rimLight.position.set(0, -5, 0);
    this.scene.add(rimLight);

    // Animation Loop
    this.boundAnimate = this.animate.bind(this);
    this.animationId = null;
    this.isVisible = true;
    this.start();

    // Resize Observer
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(this.container);
    // Force initial check in case observer is slow or container has size
    this.onResize();

    // Visibility Observer - pause when not visible (e.g., tab switched)
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible) {
            this.start();
          } else {
            this.stop();
          }
        });
      },
      { threshold: 0 }
    );
    this.intersectionObserver.observe(this.container);
  }

  private static sharedLoader: GLTFLoader | null = null;
  private isDisposed = false;

  private static getSharedLoader(): GLTFLoader {
    if (!ModelPreview.sharedLoader) {
      const loader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/draco/');
      loader.setDRACOLoader(dracoLoader);
      ModelPreview.sharedLoader = loader;
    }
    return ModelPreview.sharedLoader;
  }

  loadModel(path: string): void {
    // Check Cache
    if (ModelPreview.modelCache.has(path)) {
      const gltf = ModelPreview.modelCache.get(path)!;
      this.displayModel(gltf.scene.clone());
      return;
    }

    // Synchronous procedural 3D crewed spacecraft models (Apollo CSM/LM, Orion, Crew Dragon, Shuttle, Vostok)
    if (isProceduralSpacecraftPath(path)) {
      const built = buildProceduralSpacecraft(path);
      if (built) {
        ModelPreview.modelCache.set(path, { scene: built });
        if (!this.isDisposed) {
          this.displayModel(built.clone(true));
        }
        return;
      }
    }

    const loader = ModelPreview.getSharedLoader();

    loader.load(
      path,
      (gltf: { scene: THREE.Group }) => {
        ModelPreview.modelCache.set(path, gltf);
        if (this.isDisposed) return;
        this.displayModel(gltf.scene.clone());
      },
      undefined,
      (error: unknown) => {
        if (this.isDisposed) return;
        console.error('Error loading 3D model:', error);
        this.renderError();
      }
    );
  }

  displayModel(model: THREE.Object3D): void {
    // Clear previous model if any
    const existing = this.scene.getObjectByName('previewModel');
    if (existing) this.scene.remove(existing);

    model.name = 'previewModel';

    // Normalize Size -> Fit in View
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(maxDim) || maxDim <= 1e-9) {
      this.scene.add(model);
      return;
    }

    const scale = 3.0 / maxDim; // Scale to fit in ~3 unit box
    model.scale.setScalar(scale);

    // Recenter around origin
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

    this.scene.add(model);
  }

  renderError() {
    const errDiv = document.createElement('div');
    errDiv.textContent = 'Failed to load model';
    errDiv.style.color = 'red';
    errDiv.style.position = 'absolute';
    errDiv.style.top = '50%';
    errDiv.style.left = '50%';
    errDiv.style.transform = 'translate(-50%, -50%)';
    this.container.appendChild(errDiv);
  }

  start() {
    if (!this.animationId) {
      this.animate();
    }
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  animate() {
    this.animationId = requestAnimationFrame(this.boundAnimate);
    this.controls.update();
    if (this.rendererReady) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  onResize() {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;

    // Only update if dimensions changed significantly
    if (Math.abs(width - this.width) > 1 || Math.abs(height - this.height) > 1) {
      this.width = width;
      this.height = height;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    }
  }

  dispose() {
    this.isDisposed = true;
    this.stop();
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.controls.dispose();

    if (this.rendererReady) {
      this.renderer.dispose();
    }
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
