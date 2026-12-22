import * as THREE from 'three';
import { HdrRenderPipeline, isHdrEnabled } from '../core/hdrPipeline';
import { readRenderPassInfo, type AppRenderer } from '../core/rendererTypes';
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
  renderer: AppRenderer;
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

  constructor(renderer: AppRenderer, worldCamera: THREE.PerspectiveCamera) {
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
  render(renderOverlay?: () => void) {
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

    const stats = this.lastFrameStats;

    // Opt-in linear RGBA16F HDR + selective TSL Bloom pipeline, or lightweight star-safe FXAA when MSAA is off
    if (
      isHdrEnabled() ||
      this.hdrPipeline.usesReversedDepthFloatTarget ||
      this.hdrPipeline.isFxaaPassActive()
    ) {
      let totalCalls = 0;
      let totalTriangles = 0;
      let totalPoints = 0;
      let totalLines = 0;
      stats.fgCalls = 0;

      this.hdrPipeline.render({
        renderBackground: () => {
          this.renderer.render(this.backgroundScene, this.backgroundCamera);
          const info = readRenderPassInfo(this.renderer);
          stats.bgCalls = info.calls;
          totalCalls += info.calls;
          totalTriangles += info.triangles;
          totalPoints += info.points;
          totalLines += info.lines;
        },
        renderWorld: () => {
          this.renderer.render(this.worldScene, this.worldCamera);
          const info = readRenderPassInfo(this.renderer);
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
            const info = readRenderPassInfo(this.renderer);
            stats.fgCalls = info.calls;
            totalCalls += info.calls;
            totalTriangles += info.triangles;
            totalPoints += info.points;
            totalLines += info.lines;
          }
          renderOverlay?.();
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
    this.renderer.render(this.backgroundScene, this.backgroundCamera);
    const bgInfo = readRenderPassInfo(this.renderer);
    stats.bgCalls = bgInfo.calls;
    let totalCalls = bgInfo.calls;
    let totalTriangles = bgInfo.triangles;
    let totalPoints = bgInfo.points;
    let totalLines = bgInfo.lines;

    // 3. Render World
    this.renderer.clearDepth();
    this.renderer.render(this.worldScene, this.worldCamera);
    const worldInfo = readRenderPassInfo(this.renderer);
    stats.worldCalls = worldInfo.calls;
    totalCalls += worldInfo.calls;
    totalTriangles += worldInfo.triangles;
    totalPoints += worldInfo.points;
    totalLines += worldInfo.lines;

    // 4. Render Foreground (skip empty clearDepth + render pass when no probes/foreground meshes are visible)
    stats.fgCalls = 0;
    if (this.hasVisibleForegroundRenderables()) {
      this.renderer.clearDepth();
      this.renderer.render(this.foregroundScene, this.foregroundCamera);
      const fgInfo = readRenderPassInfo(this.renderer);
      stats.fgCalls = fgInfo.calls;
      totalCalls += fgInfo.calls;
      totalTriangles += fgInfo.triangles;
      totalPoints += fgInfo.points;
      totalLines += fgInfo.lines;
    }
    renderOverlay?.();
    stats.totalCalls = totalCalls;
    stats.totalTriangles = totalTriangles;
    stats.totalPoints = totalPoints;
    stats.totalLines = totalLines;
  }
}
