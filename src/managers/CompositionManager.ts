import * as THREE from 'three';
import { HdrRenderPipeline, isHdrEnabled } from '../core/hdrPipeline';
import { Logger } from '../utils/logger';

/**
 * @class CompositionManager
 * @description Manages the multi-layer rendering pipeline (Background, World, Foreground).
 *
 * Architecture:
 * - Layer 1: Background (Stars/Skybox) - Rendered FIRST, No Depth Write, Rotation Locked.
 * - Layer 2: World (Planets/Moons) - Rendered SECOND, Clear Depth, Logarithmic Depth.
 * - Layer 3: Foreground (Cockpit/Probes/UI) - Rendered LAST, Clear Depth, Linear Depth (simulated via tight near/far).
 */
export class CompositionManager {
  renderer: THREE.WebGLRenderer;
  worldCamera: THREE.PerspectiveCamera;

  // Scenes
  backgroundScene: THREE.Scene;
  worldScene: THREE.Scene;
  foregroundScene: THREE.Scene;

  // Cameras
  backgroundCamera: THREE.PerspectiveCamera;
  foregroundCamera: THREE.PerspectiveCamera;

  // Optional opt-in 16-bit float HDR & selective bloom pipeline
  private readonly hdrPipeline: HdrRenderPipeline;

  // Lightweight cumulative multi-pass render stats (zero per-frame allocations)
  public lastFrameStats = {
    totalCalls: 0,
    totalTriangles: 0,
    totalPoints: 0,
    totalLines: 0,
    bgCalls: 0,
    worldCalls: 0,
    fgCalls: 0,
  };

  constructor(renderer: THREE.WebGLRenderer, worldCamera: THREE.PerspectiveCamera) {
    this.renderer = renderer;
    this.worldCamera = worldCamera;

    // 1. Background Layer
    this.backgroundScene = new THREE.Scene();
    this.backgroundCamera = worldCamera.clone();
    this.backgroundCamera.near = 1e-7; // Keep consistent with world for stars
    this.backgroundCamera.far = 1e14; // Far enough for Milky Way / 100+ kly scale

    // 2. World Layer (We will assign the existing scene to this later or use this one)
    this.worldScene = new THREE.Scene();

    // 3. Foreground Layer
    this.foregroundScene = new THREE.Scene();
    this.foregroundCamera = worldCamera.clone();
    // Optimization for precision close up, but ensure enough depth for mission rendering
    this.foregroundCamera.near = 1e-10; // 30cm - Sufficient for 4m probe
    this.foregroundCamera.far = 1e6; // Increased from 1000 to prevent premature clipping

    // Disable auto-clear to allow manual composition
    this.renderer.autoClear = false;

    this.hdrPipeline = new HdrRenderPipeline(this.renderer);

    Logger.log('CompositionManager initialized');
  }

  /**
   * Syncs internal cameras with the main World camera.
   */
  updateCameras() {
    const aspect = this.worldCamera.aspect;
    const fov = this.worldCamera.fov;

    // 1. Background Camera: Matches Rotation, Position locked at 0,0,0
    this.backgroundCamera.quaternion.copy(this.worldCamera.quaternion);
    this.backgroundCamera.position.set(0, 0, 0);
    if (this.backgroundCamera.aspect !== aspect || this.backgroundCamera.fov !== fov) {
      this.backgroundCamera.aspect = aspect;
      this.backgroundCamera.fov = fov;
      this.backgroundCamera.updateProjectionMatrix();
    }

    // 2. Foreground Camera: Fully synced but locked to origin
    // Probes are positioned relative to the camera (ProbePos - CameraWorldPos)
    this.foregroundCamera.position.set(0, 0, 0);
    this.foregroundCamera.quaternion.copy(this.worldCamera.quaternion);
    if (this.foregroundCamera.aspect !== aspect || this.foregroundCamera.fov !== fov) {
      this.foregroundCamera.aspect = aspect;
      this.foregroundCamera.fov = fov;
      this.foregroundCamera.updateProjectionMatrix();
    }
  }

  private hasVisibleForegroundRenderables(): boolean {
    const children = this.foregroundScene.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (!child.visible) continue;
      if ((child as THREE.Light).isLight) continue;
      // Ignore bare Object3D light targets (e.g., DirectionalLight.target) with no children
      if (
        child.children.length === 0 &&
        !(child as THREE.Mesh).isMesh &&
        !(child as THREE.Points).isPoints &&
        !(child as THREE.Line).isLine &&
        !(child as THREE.Sprite).isSprite
      ) {
        continue;
      }
      return true;
    }
    return false;
  }

  resize(width: number, height: number) {
    this.renderer.setSize(width, height);
    const aspect = width / height;

    this.worldCamera.aspect = aspect;
    this.worldCamera.updateProjectionMatrix();

    this.backgroundCamera.aspect = aspect;
    this.backgroundCamera.updateProjectionMatrix();

    this.foregroundCamera.aspect = aspect;
    this.foregroundCamera.updateProjectionMatrix();

    this.hdrPipeline.onResize();
  }

  /**
   * Main render loop.
   */
  render() {
    // WebXR Stereoscopic Path: use worldCamera (which Three.js replaces with ArrayCamera for L/R eyes!)
    if (this.renderer.xr.isPresenting) {
      this.renderer.clear();
      this.renderer.render(this.backgroundScene, this.worldCamera);

      this.renderer.clearDepth();
      this.renderer.render(this.worldScene, this.worldCamera);

      if (this.hasVisibleForegroundRenderables()) {
        this.renderer.clearDepth();
        this.renderer.render(this.foregroundScene, this.worldCamera);
      }
      return;
    }

    this.updateCameras();

    const info = this.renderer.info.render;
    const stats = this.lastFrameStats;

    // Unified linear RGBA16F + 32-bit float Reversed-Z depth + AgX pipeline
    // (used for BOTH HDR mode and hardware Reversed-Z SDR mode; skips bloom when HDR is off)
    if (isHdrEnabled() || this.hdrPipeline.usesReversedDepthFloatTarget) {
      let totalCalls = 0;
      let totalTriangles = 0;
      let totalPoints = 0;
      let totalLines = 0;
      stats.fgCalls = 0;

      this.hdrPipeline.render({
        renderBackground: () => {
          this.renderer.render(this.backgroundScene, this.backgroundCamera);
          stats.bgCalls = info.calls;
          totalCalls += info.calls;
          totalTriangles += info.triangles;
          totalPoints += info.points;
          totalLines += info.lines;
        },
        renderWorld: () => {
          this.renderer.render(this.worldScene, this.worldCamera);
          stats.worldCalls = info.calls;
          totalCalls += info.calls;
          totalTriangles += info.triangles;
          totalPoints += info.points;
          totalLines += info.lines;
        },
        renderForeground: () => {
          if (this.hasVisibleForegroundRenderables()) {
            this.renderer.clearDepth();
            this.renderer.render(this.foregroundScene, this.foregroundCamera);
            stats.fgCalls = info.calls;
            totalCalls += info.calls;
            totalTriangles += info.triangles;
            totalPoints += info.points;
            totalLines += info.lines;
          }
        },
      });
      stats.totalCalls = totalCalls;
      stats.totalTriangles = totalTriangles;
      stats.totalPoints = totalPoints;
      stats.totalLines = totalLines;
      return;
    }

    // 1. Clear Screen
    this.renderer.clear();

    // 2. Render Background
    // We want no depth write ideally, but since we render first, just standard render works.
    // Ensure background objects don't write generic deep depth?
    // Usually stars have depthWrite: false.
    this.renderer.render(this.backgroundScene, this.backgroundCamera);
    stats.bgCalls = info.calls;
    let totalCalls = info.calls;
    let totalTriangles = info.triangles;
    let totalPoints = info.points;
    let totalLines = info.lines;

    // 3. Render World
    this.renderer.clearDepth();
    this.renderer.render(this.worldScene, this.worldCamera);
    stats.worldCalls = info.calls;
    totalCalls += info.calls;
    totalTriangles += info.triangles;
    totalPoints += info.points;
    totalLines += info.lines;

    // 4. Render Foreground (skip empty clearDepth + render pass when no probes/foreground meshes are visible)
    stats.fgCalls = 0;
    if (this.hasVisibleForegroundRenderables()) {
      this.renderer.clearDepth();
      this.renderer.render(this.foregroundScene, this.foregroundCamera);
      stats.fgCalls = info.calls;
      totalCalls += info.calls;
      totalTriangles += info.triangles;
      totalPoints += info.points;
      totalLines += info.lines;
    }
    stats.totalCalls = totalCalls;
    stats.totalTriangles = totalTriangles;
    stats.totalPoints = totalPoints;
    stats.totalLines = totalLines;
  }
}
