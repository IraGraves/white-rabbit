/**
 * @file vrMode.ts
 * @description WebXR VR Mode tailored for Pico 4 (6DoF Dual-Controller) & PCVR headsets.
 *
 * Smart VR Controls:
 * - 1× Grip (L or R): "Grab the Universe" — rotate/orbit the focused world or solar system with your hand
 * - 2× Grip (L + R): Two-handed Pinch-to-Scale & Twist (Google Earth VR style zoom + spin)
 * - Right Laser + Index Trigger: Point & click planets, moons, Sun, or 3D Wrist Menu buttons
 * - Left Thumbstick ↑/↓: Logarithmic zoom (10m probe close-up -> 100,000 ly Milky Way)
 * - Left Thumbstick ←/→: Time-warp speed scrub (Left Stick Click = Pause/Play)
 * - Right Thumbstick: Smooth orbit yaw/pitch around current focus target
 * - Right A button: Toggle curved 3D Wrist Quick-Menu (attached to Left hand)
 * - Right B button: Exit Focus / Return Home
 * - Left X button: Toggle Pause / Play
 * - Left Y button: Toggle Real Scale (1x) vs Visual Scale
 */

import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE, REAL_PLANET_SCALE_FACTOR } from '../config';
import { getActiveStarCloseup } from '../core/starCloseup';
import { missionData } from '../data/missions';
import { exitFocusMode, focusOnObject, isFocusModeActive } from './focusMode';
import { ensureProbeLoaded, getMissionState, getProbeForFocus, updateMissionProbes } from './missions';
import { TrajectoryLoader } from '../services/TrajectoryLoader';
import { isWebGPUBackendActive, type AppRenderer } from '../core/rendererTypes';
import type { CelestialBodyData, CustomWindow, OriginAwareControls, PlanetWrapper } from '../types';

export interface VRModeDeps {
  renderer: AppRenderer;
  worldScene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OriginAwareControls;
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
}

interface MenuButtonRect {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  isActive?: () => boolean;
  action: () => void;
}

interface ControllerSlot {
  index: number;
  grip: THREE.Group;
  ray: THREE.Group;
  handedness: 'left' | 'right' | 'none';
  inputSource: XRInputSource | null;
  triggerDown: boolean;
  gripDown: boolean;
  prevButtons: boolean[];
}

export class VRModeController {
  private readonly deps: VRModeDeps;
  private readonly vrRig = new THREE.Group();
  private readonly controllers: ControllerSlot[] = [];

  private session: XRSession | null = null;
  private isPresenting = false;

  // Laser pointer & reticle (mounted on right controller)
  private laserLine: THREE.Line;
  private laserHitDot: THREE.Mesh;
  private hoverLabelSprite: THREE.Sprite;
  private hoverLabelCanvas: HTMLCanvasElement;
  private hoverLabelCtx: CanvasRenderingContext2D;
  private hoverLabelTex: THREE.CanvasTexture;
  private lastHoverText = '';

  // 3D Wrist Quick-Menu (anchored to left controller)
  private menuMesh: THREE.Mesh;
  private menuCanvas: HTMLCanvasElement;
  private menuCtx: CanvasRenderingContext2D;
  private menuTex: THREE.CanvasTexture;
  private menuVisible = false;
  private menuButtons: MenuButtonRect[] = [];
  private hoveredButtonId: string | null = null;
  private lastMenuRedrawMs = 0;

  // Grab / Two-hand pinch state
  private singleGrabHand: 'left' | 'right' | null = null;
  private prevSingleHandPos = new THREE.Vector3();
  private prevTwoHandDist = 0;
  private prevTwoHandAngle = 0;
  private twoHandActive = false;

  // Reusable scratch math objects (zero per-frame GC churn)
  private readonly _raycaster = new THREE.Raycaster();
  private readonly _tempMatrix = new THREE.Matrix4();
  private readonly _rayOrigin = new THREE.Vector3();
  private readonly _rayDir = new THREE.Vector3();
  private readonly _handPosL = new THREE.Vector3();
  private readonly _handPosR = new THREE.Vector3();
  private readonly _handDelta = new THREE.Vector3();
  private readonly _offset = new THREE.Vector3();
  private readonly _sph = new THREE.Spherical();
  private readonly _hitPoint = new THREE.Vector3();
  private readonly _bodyWorldPos = new THREE.Vector3();
  private readonly _toBody = new THREE.Vector3();
  private readonly _prevCamPos = new THREE.Vector3();

  private statusListeners: Array<(active: boolean) => void> = [];

  constructor(deps: VRModeDeps) {
    this.deps = deps;
    this.deps.renderer.xr.enabled = true;
    this.deps.renderer.xr.setReferenceSpaceType('local-floor');

    this.vrRig.name = 'WhiteRabbit_VRRig';
    this.vrRig.visible = false;
    this.deps.worldScene.add(this.vrRig);

    // 1. Setup Laser Pointer & Reticle
    const laserGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -25),
    ]);
    const laserMat = new THREE.LineBasicMaterial({
      color: 0x5cecff,
      transparent: true,
      opacity: 0.78,
      depthTest: true,
    });
    this.laserLine = new THREE.Line(laserGeo, laserMat);
    this.laserLine.frustumCulled = false;

    this.laserHitDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    this.laserHitDot.visible = false;
    this.vrRig.add(this.laserHitDot);

    // 2. Floating 3D Hover Label Sprite
    this.hoverLabelCanvas = document.createElement('canvas');
    this.hoverLabelCanvas.width = 512;
    this.hoverLabelCanvas.height = 128;
    this.hoverLabelCtx = this.hoverLabelCanvas.getContext('2d')!;
    this.hoverLabelTex = new THREE.CanvasTexture(this.hoverLabelCanvas);
    this.hoverLabelSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.hoverLabelTex,
        transparent: true,
        depthTest: false,
      })
    );
    this.hoverLabelSprite.scale.set(0.45, 0.1125, 1);
    this.hoverLabelSprite.visible = false;
    this.vrRig.add(this.hoverLabelSprite);

    // 3. 3D Wrist Quick-Menu Panel
    this.menuCanvas = document.createElement('canvas');
    this.menuCanvas.width = 1024;
    this.menuCanvas.height = 720;
    this.menuCtx = this.menuCanvas.getContext('2d')!;
    this.menuTex = new THREE.CanvasTexture(this.menuCanvas);
    this.menuTex.colorSpace = THREE.SRGBColorSpace;

    const menuGeo = new THREE.PlaneGeometry(0.56, 0.394);
    const menuMat = new THREE.MeshBasicMaterial({
      map: this.menuTex,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.menuMesh = new THREE.Mesh(menuGeo, menuMat);
    this.menuMesh.visible = false;
    this.menuMesh.renderOrder = 999;
    this.vrRig.add(this.menuMesh);

    this.buildMenuButtons();
    this.initControllers();
    this.redrawMenu();
  }

  public onStatusChange(cb: (active: boolean) => void): void {
    this.statusListeners.push(cb);
  }

  public isActive(): boolean {
    return this.isPresenting;
  }

  public async toggleVR(): Promise<void> {
    if (this.session) {
      await this.session.end();
      return;
    }

    if (!('xr' in navigator) || !navigator.xr) {
      this.showVRHint(
        'WebXR not detected in this browser. Open White Rabbit in Pico 4 Browser (via HTTPS or USB "adb reverse tcp:5173 tcp:5173") or PCVR Chrome/Edge.'
      );
      return;
    }

    try {
      const supported = await navigator.xr.isSessionSupported('immersive-vr');
      if (!supported) {
        this.showVRHint(
          'No VR headset detected. Connect your Pico 4 via Pico Browser (HTTPS / adb reverse) or Virtual Desktop / SteamVR PCVR.'
        );
        return;
      }

      const isWebGPU = isWebGPUBackendActive(this.deps.renderer);
      const hasXrGpuBinding = typeof (globalThis as { XRGPUBinding?: unknown }).XRGPUBinding !== 'undefined';

      // Hybrid WebGPU-VR Strategy (Alternative B):
      // 1. Prefer native WebGPU WebXR (`XRGPUBinding` + 'webgpu' session feature) whenever available.
      // 2. If running on WebGPUBackend and the headset browser doesn't yet support `XRGPUBinding`
      //    (e.g. current Pico 4 Browser), seamlessly switch on-demand to the WebGL2-TSL backend
      //    (`?backend=webgl&autovr=1`) where 100% of TSL shaders work identically in VR!
      if (isWebGPU && !hasXrGpuBinding) {
        const url = new URL(window.location.href);
        url.searchParams.set('backend', 'webgl');
        url.searchParams.set('autovr', '1');
        this.showVRHint('Switching to WebGL2-TSL backend for WebXR headset compatibility…');
        window.location.assign(url.toString());
        return;
      }

      const sessionInit: XRSessionInit = {
        optionalFeatures: isWebGPU
          ? ['local-floor', 'bounded-floor', 'hand-tracking', 'webgpu']
          : ['local-floor', 'bounded-floor', 'hand-tracking'],
      };
      const session = await navigator.xr.requestSession('immersive-vr', sessionInit);

      // If WebGPUBackend is active but the browser declined the 'webgpu' XR feature, switch on-demand
      const enabledFeatures = (session as XRSession & { enabledFeatures?: string[] }).enabledFeatures;
      if (isWebGPU && (!enabledFeatures || !enabledFeatures.includes('webgpu'))) {
        await session.end().catch(() => {});
        const url = new URL(window.location.href);
        url.searchParams.set('backend', 'webgl');
        url.searchParams.set('autovr', '1');
        this.showVRHint('Browser declined WebGPU-XR feature — switching to WebGL2-TSL for VR…');
        window.location.assign(url.toString());
        return;
      }
      this.session = session;
      this.isPresenting = true;
      this.vrRig.visible = true;
      this.menuVisible = true;
      this.menuMesh.visible = true;

      // Save current desktop camera position so we restore gracefully on exit
      this._prevCamPos.copy(
        this.deps.controls.getVirtualPosition?.() ?? this.deps.camera.position
      );

      session.addEventListener('end', () => {
        this.session = null;
        this.isPresenting = false;
        this.vrRig.visible = false;
        this.menuMesh.visible = false;
        this.laserHitDot.visible = false;
        this.hoverLabelSprite.visible = false;
        this.singleGrabHand = null;
        this.twoHandActive = false;
        this.deps.controls.enabled = true;
        this.notifyStatus(false);
      });

      this.deps.controls.enabled = false;
      await this.deps.renderer.xr.setSession(session);
      this.notifyStatus(true);
      this.redrawMenu();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.showVRHint(`Could not start VR session: ${msg}`);
    }
  }

  private notifyStatus(active: boolean): void {
    for (const cb of this.statusListeners) cb(active);
  }

  private initControllers(): void {
    for (let i = 0; i < 2; i++) {
      const ray = this.deps.renderer.xr.getController(i);
      const grip = this.deps.renderer.xr.getControllerGrip(i);

      // Sleek minimal 3D controller wand + glowing cyan halo ring (works offline without external GLBs)
      const wand = new THREE.Group();
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.018, 0.11, 14),
        new THREE.MeshStandardMaterial({ color: 0x1e2636, roughness: 0.35, metalness: 0.5 })
      );
      handle.rotation.x = Math.PI * 0.32;
      handle.position.set(0, -0.02, 0.03);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.032, 0.0045, 10, 24),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0x5cecff : 0x8fb8ff })
      );
      ring.position.set(0, 0.015, -0.025);
      wand.add(handle, ring);
      grip.add(wand);

      this.vrRig.add(ray);
      this.vrRig.add(grip);

      const slot: ControllerSlot = {
        index: i,
        grip,
        ray,
        handedness: i === 0 ? 'left' : 'right',
        inputSource: null,
        triggerDown: false,
        gripDown: false,
        prevButtons: [],
      };

      ray.addEventListener('connected', (event: { data?: XRInputSource }) => {
        const src = event.data ?? null;
        slot.inputSource = src;
        if (src?.handedness === 'left' || src?.handedness === 'right') {
          slot.handedness = src.handedness;
        }
        this.attachLaserToRightController();
      });

      ray.addEventListener('disconnected', () => {
        slot.inputSource = null;
        slot.triggerDown = false;
        slot.gripDown = false;
      });

      ray.addEventListener('selectstart', () => {
        slot.triggerDown = true;
        if (slot.handedness === 'right') {
          this.handleLaserTriggerClick(slot);
        }
      });
      ray.addEventListener('selectend', () => {
        slot.triggerDown = false;
      });

      ray.addEventListener('squeezestart', () => {
        slot.gripDown = true;
        this.pulseHaptic(slot, 0.25, 18);
      });
      ray.addEventListener('squeezeend', () => {
        slot.gripDown = false;
      });

      this.controllers.push(slot);
    }

    this.attachLaserToRightController();
  }

  private attachLaserToRightController(): void {
    const rightSlot = this.getHand('right') ?? this.controllers[1];
    if (rightSlot && this.laserLine.parent !== rightSlot.ray) {
      this.laserLine.removeFromParent();
      rightSlot.ray.add(this.laserLine);
    }
  }

  private getHand(hand: 'left' | 'right'): ControllerSlot | undefined {
    return this.controllers.find((c) => c.handedness === hand);
  }

  private pulseHaptic(slot: ControllerSlot | undefined, intensity: number, durationMs: number): void {
    const gp = slot?.inputSource?.gamepad as
      | (Gamepad & { hapticActuators?: Array<{ pulse?: (v: number, d: number) => void }> })
      | undefined;
    try {
      gp?.hapticActuators?.[0]?.pulse?.(intensity, durationMs);
    } catch {
      // Haptics optional
    }
  }

  // ---------------------------------------------------------------------------
  // 3D Wrist Quick-Menu Layout & Actions
  // ---------------------------------------------------------------------------
  private buildMenuButtons(): void {
    const simCtrl = () =>
      (
        window as unknown as CustomWindow & {
          SimulationControl?: {
            setPlanetScale?: (s: number) => void;
            toggleOrbits?: (v: boolean) => void;
            jumpToDate?: (d: Date | string, p?: boolean) => void;
          };
        }
      ).SimulationControl;

    const focusBodyByName = (name: string) => {
      if (name === 'Sun') {
        focusOnObject(
          { mesh: this.deps.sun, data: { name: 'Sun', radius: 4.65 } as CelestialBodyData, type: 'sun' },
          this.deps.camera,
          this.deps.controls
        );
        return;
      }
      for (const p of this.deps.planets) {
        if (p.data.name === name) {
          focusOnObject({ mesh: p.mesh, data: p.data, type: 'planet' }, this.deps.camera, this.deps.controls);
          return;
        }
        for (const m of p.moons ?? []) {
          if (m.data.name === name) {
            focusOnObject({ mesh: m.mesh, data: m.data, type: 'moon' }, this.deps.camera, this.deps.controls);
            return;
          }
        }
      }
    };

    const focusProbeById = async (missionId: string) => {
      config.showMissions[missionId] = true;
      (window as unknown as CustomWindow).updateMissions?.();
      const ok = await ensureProbeLoaded(missionId);
      if (!ok) return;
      let st = getMissionState(missionId, config.date);
      if (!st) {
        const mission = missionData.find((m) => m.id === missionId);
        const range = TrajectoryLoader.getDetailedRange(missionId);
        const targetStr = mission?.timeline?.[1]?.date;
        const targetDate = targetStr
          ? new Date(targetStr)
          : range
            ? new Date((range.start + range.end) * 0.5)
            : null;
        if (targetDate && !Number.isNaN(targetDate.getTime())) {
          simCtrl()?.jumpToDate?.(targetDate, false);
          config.simulationSpeed = 1;
          (window as unknown as CustomWindow).updateMissions?.();
          st = getMissionState(missionId, config.date);
        }
      }
      updateMissionProbes(config.date);
      const probe = getProbeForFocus(missionId);
      if (probe && st) {
        focusOnObject(probe, this.deps.camera, this.deps.controls);
      }
    };

    const goHome = () => {
      if (isFocusModeActive()) exitFocusMode(this.deps.controls, true);
      getActiveStarCloseup()?.clear();
      this.deps.controls.resetMomentum?.();
      this.deps.controls.setVirtualTarget?.(new THREE.Vector3(0, 0, 0));
      this.deps.controls.setVirtualPosition?.(new THREE.Vector3(0, 200, 400));
    };

    const goMilkyWay = () => {
      if (isFocusModeActive()) exitFocusMode(this.deps.controls, true);
      getActiveStarCloseup()?.clear();
      const distScene = (55000 / 3.261563777) * PARSEC_TO_SCENE;
      this.deps.controls.setVirtualTarget?.(new THREE.Vector3(0, 0, 0));
      this.deps.controls.setVirtualPosition?.(new THREE.Vector3(0, distScene * 0.72, distScene * 0.68));
    };

    const destSpecs: Array<{ id: string; label: string; action: () => void }> = [
      { id: 'home', label: '🏠 Home', action: goHome },
      { id: 'earth', label: '🌍 Earth', action: () => focusBodyByName('Earth') },
      { id: 'moon', label: '🌕 Moon S2', action: () => focusBodyByName('Moon') },
      { id: 'mars', label: '🔴 Mars S2', action: () => focusBodyByName('Mars') },
      { id: 'saturn', label: '🪐 Saturn', action: () => focusBodyByName('Saturn') },
      { id: 'jupiter', label: '🟠 Jupiter', action: () => focusBodyByName('Jupiter') },
      { id: 'voyager1', label: '🛰️ Voyager 1', action: () => void focusProbeById('voyager1') },
      { id: 'cassini', label: '🛰️ Cassini', action: () => void focusProbeById('cassini') },
      { id: 'milkyway', label: '🌌 Milky Way', action: goMilkyWay },
      {
        id: 'alice',
        label: '🚀 ALICE',
        action: () => window.dispatchEvent(new CustomEvent('replay-alice-flyby')),
      },
    ];

    const toggleSpecs: Array<{
      id: string;
      label: string;
      isActive: () => boolean;
      action: () => void;
    }> = [
      {
        id: 'pause',
        label: '⏯ Play/Pause',
        isActive: () => !config.stop && config.simulationSpeed !== 0,
        action: () => {
          config.stop = !config.stop;
        },
      },
      {
        id: 'scale',
        label: '📐 Scale 1x',
        isActive: () => Math.abs(config.planetScale - REAL_PLANET_SCALE_FACTOR) < 0.001,
        action: () => {
          const isReal = Math.abs(config.planetScale - REAL_PLANET_SCALE_FACTOR) < 0.001;
          simCtrl()?.setPlanetScale?.(isReal ? 1.0 : REAL_PLANET_SCALE_FACTOR);
        },
      },
      {
        id: 'orbits',
        label: '🛸 Orbits',
        isActive: () => config.showOrbits,
        action: () => {
          simCtrl()?.toggleOrbits?.(!config.showOrbits);
        },
      },
      {
        id: 's2',
        label: '🏔️ S2 Terrain',
        isActive: () => config.enableS2Terrain,
        action: () => {
          config.enableS2Terrain = !config.enableS2Terrain;
        },
      },
      {
        id: 'exitvr',
        label: '🚪 Exit VR',
        isActive: () => false,
        action: () => {
          void this.session?.end();
        },
      },
    ];

    this.menuButtons = [];
    const padX = 36;
    const gap = 14;
    const cols = 5;
    const btnW = (1024 - padX * 2 - gap * (cols - 1)) / cols;
    const btnH = 88;

    destSpecs.forEach((d, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      this.menuButtons.push({
        id: d.id,
        label: d.label,
        x: padX + col * (btnW + gap),
        y: 120 + row * (btnH + gap),
        w: btnW,
        h: btnH,
        action: d.action,
      });
    });

    toggleSpecs.forEach((t, idx) => {
      this.menuButtons.push({
        id: t.id,
        label: t.label,
        x: padX + idx * (btnW + gap),
        y: 365,
        w: btnW,
        h: 82,
        isActive: t.isActive,
        action: t.action,
      });
    });
  }

  private redrawMenu(): void {
    const ctx = this.menuCtx;
    const W = this.menuCanvas.width;
    const H = this.menuCanvas.height;
    ctx.clearRect(0, 0, W, H);

    // Obsidian Glass panel background
    ctx.fillStyle = 'rgba(8, 13, 24, 0.90)';
    this.roundRect(ctx, 8, 8, W - 16, H - 16, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 210, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Header bar
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '600 32px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WHITE RABBIT · PICO 4 VR', 38, 66);

    const dateStr = config.date.toISOString().slice(0, 10);
    const speedLabel = config.stop ? 'PAUSED' : `${Math.round(config.simulationSpeed)}x`;
    ctx.fillStyle = '#7cd8ff';
    ctx.font = '500 24px ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${dateStr}  ·  ${speedLabel}`, W - 38, 64);

    // Section labels
    ctx.fillStyle = 'rgba(170, 200, 230, 0.72)';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('DESTINATIONS', 38, 104);
    ctx.fillText('CONTROLS & DISPLAY', 38, 348);

    // Render clickable buttons
    for (const b of this.menuButtons) {
      const hovered = this.hoveredButtonId === b.id;
      const active = b.isActive?.() ?? false;

      if (hovered) {
        ctx.fillStyle = 'rgba(82, 210, 255, 0.32)';
        ctx.strokeStyle = '#6cf0ff';
      } else if (active) {
        ctx.fillStyle = 'rgba(34, 150, 220, 0.28)';
        ctx.strokeStyle = 'rgba(100, 210, 255, 0.65)';
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      }
      ctx.lineWidth = hovered ? 3.5 : 2;
      this.roundRect(ctx, b.x, b.y, b.w, b.h, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hovered ? '#ffffff' : '#e6f0fb';
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.w * 0.5, b.y + b.h * 0.5);
    }

    // Pico 4 controller quick-reference footer
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    this.roundRect(ctx, 36, 488, W - 72, 196, 18);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#8ad8ff';
    ctx.font = '600 21px system-ui, sans-serif';
    ctx.fillText('PICO 4 SMART CONTROLS', 60, 526);

    ctx.fillStyle = 'rgba(225, 236, 248, 0.88)';
    ctx.font = '400 21px system-ui, sans-serif';
    ctx.fillText('• 1× Grip (L/R): Grab & spin world      • 2× Grips: Pinch-Scale & twist universe', 60, 566);
    ctx.fillText('• L-Stick ↑/↓: Log Zoom   ←/→: Time    • R-Stick: Orbit around target', 60, 602);
    ctx.fillText('• R-Trigger: Laser Focus / Menu Click   • A: Menu  ·  B: Home  ·  X: Pause  ·  Y: 1x Scale', 60, 638);

    const distAU =
      (this.deps.controls.getVirtualPosition?.() ?? this.deps.camera.position).length() / AU_TO_SCENE;
    ctx.fillStyle = 'rgba(135, 195, 230, 0.72)';
    ctx.font = '500 18px ui-monospace, monospace';
    ctx.fillText(
      `Camera dist: ${distAU < 1000 ? `${distAU.toFixed(2)} AU` : `${((distAU * AU_TO_SCENE) / PARSEC_TO_SCENE * 3.26156).toFixed(0)} ly`}`,
      60,
      670
    );

    this.menuTex.needsUpdate = true;
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  private setHoverLabel(text: string | null, worldPos?: THREE.Vector3): void {
    if (!text || !worldPos) {
      this.hoverLabelSprite.visible = false;
      this.lastHoverText = '';
      return;
    }
    this.hoverLabelSprite.visible = true;
    this.hoverLabelSprite.position.copy(worldPos);
    if (text === this.lastHoverText) return;
    this.lastHoverText = text;

    const ctx = this.hoverLabelCtx;
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(8, 14, 26, 0.86)';
    this.roundRect(ctx, 16, 20, 480, 88, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100, 220, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#f0f8ff';
    ctx.font = '600 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 64);
    this.hoverLabelTex.needsUpdate = true;
  }

  // ---------------------------------------------------------------------------
  // Per-Frame VR Update (Thumbsticks, Grab/Pinch, Face Buttons, Laser Picking)
  // ---------------------------------------------------------------------------
  public update(delta: number): void {
    if (!this.isPresenting) return;
    const dt = Math.min(delta, 0.05);

    const leftSlot = this.getHand('left');
    const rightSlot = this.getHand('right');

    // 1. Position 3D Wrist Menu comfortably above Left Controller (tilted toward headset)
    if (this.menuVisible && leftSlot) {
      this.menuMesh.visible = true;
      leftSlot.grip.getWorldPosition(this._handPosL);
      this.menuMesh.position.copy(this._handPosL).add(new THREE.Vector3(0, 0.24, -0.06));
      const xrCam = this.deps.renderer.xr.getCamera();
      this.menuMesh.lookAt(xrCam.position);
    } else {
      this.menuMesh.visible = false;
    }

    // 2. Process Pico 4 Face Buttons & Thumbsticks
    this.handleGamepadInputs(leftSlot, rightSlot, dt);

    // 3. Process 1-Hand Grab & 2-Hand Pinch-to-Scale ("Grab the Universe")
    this.handleGrabAndPinch(leftSlot, rightSlot);

    // 4. Process Right-Hand Laser Hover (3D Wrist Menu first, then 3D Celestial Bodies)
    if (rightSlot) {
      this.updateLaserHover(rightSlot);
    }

    // 5. Refresh 3D Menu clock/stats cleanly (~4 Hz when visible)
    const now = performance.now();
    if (this.menuVisible && now - this.lastMenuRedrawMs > 250) {
      this.lastMenuRedrawMs = now;
      this.redrawMenu();
    }
  }

  private readStick(slot: ControllerSlot | undefined): { x: number; y: number } {
    const axes = slot?.inputSource?.gamepad?.axes;
    if (!axes || axes.length < 2) return { x: 0, y: 0 };
    const rawX = axes.length >= 4 ? axes[2] : axes[0];
    const rawY = axes.length >= 4 ? axes[3] : axes[1];
    const dead = 0.14;
    return {
      x: Math.abs(rawX) > dead ? rawX : 0,
      y: Math.abs(rawY) > dead ? rawY : 0,
    };
  }

  private isButtonJustPressed(slot: ControllerSlot | undefined, btnIdx: number): boolean {
    const btns = slot?.inputSource?.gamepad?.buttons;
    if (!btns || btnIdx >= btns.length) return false;
    const pressed = Boolean(btns[btnIdx]?.pressed);
    const prev = Boolean(slot?.prevButtons[btnIdx]);
    if (slot) slot.prevButtons[btnIdx] = pressed;
    return pressed && !prev;
  }

  private handleGamepadInputs(
    leftSlot: ControllerSlot | undefined,
    rightSlot: ControllerSlot | undefined,
    dt: number
  ): void {
    const controls = this.deps.controls;

    // Face Buttons (standard Pico 4 xr-standard mapping: [3]=StickClick, [4]=X/A, [5]=Y/B)
    if (this.isButtonJustPressed(rightSlot, 4)) {
      // Right A -> Toggle 3D Wrist Menu
      this.menuVisible = !this.menuVisible;
      this.pulseHaptic(rightSlot, 0.2, 18);
      if (this.menuVisible) this.redrawMenu();
    }
    if (this.isButtonJustPressed(rightSlot, 5) || this.isButtonJustPressed(rightSlot, 3)) {
      // Right B or Right Stick Click -> Exit Focus / Return Home
      if (isFocusModeActive()) {
        exitFocusMode(controls, true);
      } else {
        controls.setVirtualTarget?.(new THREE.Vector3(0, 0, 0));
        controls.setVirtualPosition?.(new THREE.Vector3(0, 200, 400));
      }
      this.pulseHaptic(rightSlot, 0.25, 22);
    }
    if (this.isButtonJustPressed(leftSlot, 4) || this.isButtonJustPressed(leftSlot, 3)) {
      // Left X or Left Stick Click -> Pause / Play
      config.stop = !config.stop;
      this.pulseHaptic(leftSlot, 0.2, 18);
      this.redrawMenu();
    }
    if (this.isButtonJustPressed(leftSlot, 5)) {
      // Left Y -> Toggle 1x Real Scale vs Visual Scale
      const simCtrl = (
        window as unknown as CustomWindow & {
          SimulationControl?: { setPlanetScale?: (s: number) => void };
        }
      ).SimulationControl;
      const isReal = Math.abs(config.planetScale - REAL_PLANET_SCALE_FACTOR) < 0.001;
      simCtrl?.setPlanetScale?.(isReal ? 1.0 : REAL_PLANET_SCALE_FACTOR);
      this.pulseHaptic(leftSlot, 0.2, 18);
      this.redrawMenu();
    }

    // Left Thumbstick: Y = Logarithmic Zoom, X = Time Warp
    const lStick = this.readStick(leftSlot);
    if (lStick.y !== 0) {
      this.applyLogZoom(Math.exp(lStick.y * dt * 1.9));
    }
    if (lStick.x !== 0) {
      if (config.stop) config.stop = false;
      const cur = config.simulationSpeed || 1;
      const factor = Math.exp(Math.abs(lStick.x) * dt * 2.2);
      if (lStick.x > 0) {
        config.simulationSpeed = cur < 0 ? cur / factor : Math.min(1e8, Math.max(1, cur) * factor);
      } else {
        config.simulationSpeed = cur > 1 ? cur / factor : Math.max(-1e8, Math.min(-1, cur) * factor);
      }
    }

    // Right Thumbstick: Smooth Orbit Yaw & Pitch around Virtual Target
    const rStick = this.readStick(rightSlot);
    if (rStick.x !== 0 || rStick.y !== 0) {
      this.orbitVirtualCamera(-rStick.x * dt * 1.45, -rStick.y * dt * 1.15);
    }
  }

  private handleGrabAndPinch(
    leftSlot: ControllerSlot | undefined,
    rightSlot: ControllerSlot | undefined
  ): void {
    const leftGrip = Boolean(leftSlot?.gripDown);
    const rightGrip = Boolean(rightSlot?.gripDown);

    // Case 1: BOTH Grips held -> Two-Handed Pinch-to-Scale & Twist!
    if (leftGrip && rightGrip && leftSlot && rightSlot) {
      this.singleGrabHand = null;
      leftSlot.grip.getWorldPosition(this._handPosL);
      rightSlot.grip.getWorldPosition(this._handPosR);

      const dx = this._handPosR.x - this._handPosL.x;
      const dy = this._handPosR.y - this._handPosL.y;
      const dz = this._handPosR.z - this._handPosL.z;
      const dist = Math.max(0.04, Math.hypot(dx, dy, dz));
      const angle = Math.atan2(dz, dx);

      if (this.twoHandActive && this.prevTwoHandDist > 0.04) {
        // Spread hands apart -> ratio < 1 -> zoom IN; pinch together -> zoom OUT
        const ratio = this.prevTwoHandDist / dist;
        if (Math.abs(ratio - 1.0) > 0.001) {
          this.applyLogZoom(Math.pow(ratio, 1.8));
        }
        // Twist hands horizontally -> smooth yaw rotation around target
        let dAngle = angle - this.prevTwoHandAngle;
        if (dAngle > Math.PI) dAngle -= Math.PI * 2;
        if (dAngle < -Math.PI) dAngle += Math.PI * 2;
        if (Math.abs(dAngle) > 0.001) {
          this.orbitVirtualCamera(dAngle * 1.4, 0);
        }
      }
      this.prevTwoHandDist = dist;
      this.prevTwoHandAngle = angle;
      this.twoHandActive = true;
      return;
    }

    this.twoHandActive = false;

    // Case 2: ONE Grip held -> Grab & Spin World directly with that hand!
    const activeHand: 'left' | 'right' | null = rightGrip ? 'right' : leftGrip ? 'left' : null;
    const activeSlot = activeHand === 'right' ? rightSlot : activeHand === 'left' ? leftSlot : undefined;

    if (activeHand && activeSlot) {
      const curPos = activeHand === 'right' ? this._handPosR : this._handPosL;
      activeSlot.grip.getWorldPosition(curPos);

      if (this.singleGrabHand === activeHand) {
        this._handDelta.subVectors(curPos, this.prevSingleHandPos);
        // Drag hand left/right -> orbit yaw, up/down -> orbit pitch, push/pull -> subtle zoom
        if (this._handDelta.lengthSq() > 1e-8) {
          this.orbitVirtualCamera(-this._handDelta.x * 3.2, this._handDelta.y * 2.8);
          if (Math.abs(this._handDelta.z) > 0.001) {
            this.applyLogZoom(Math.exp(this._handDelta.z * 2.2));
          }
        }
      }
      this.prevSingleHandPos.copy(curPos);
      this.singleGrabHand = activeHand;
    } else {
      this.singleGrabHand = null;
    }
  }

  private applyLogZoom(multiplier: number): void {
    const controls = this.deps.controls;
    const camPos = controls.getVirtualPosition?.() ?? this.deps.camera.position;
    const target = controls.getVirtualTarget?.() ?? controls.target;
    this._offset.subVectors(camPos, target);
    const minDist = Math.max(controls.minDistance ?? 1e-9, 3.2e-9);
    const maxDist = 4e11;
    const nextLen = Math.max(minDist, Math.min(maxDist, this._offset.length() * multiplier));
    if (this._offset.lengthSq() > 1e-24) {
      this._offset.setLength(nextLen);
      controls.setVirtualPosition?.(target.clone().add(this._offset));
    }
  }

  private orbitVirtualCamera(deltaYaw: number, deltaPitch: number): void {
    const controls = this.deps.controls;
    const camPos = controls.getVirtualPosition?.() ?? this.deps.camera.position;
    const target = controls.getVirtualTarget?.() ?? controls.target;
    this._offset.subVectors(camPos, target);
    if (this._offset.lengthSq() < 1e-24) return;

    this._sph.setFromVector3(this._offset);
    this._sph.theta += deltaYaw;
    this._sph.phi = Math.max(0.06, Math.min(Math.PI - 0.06, this._sph.phi + deltaPitch));
    this._offset.setFromSpherical(this._sph);
    controls.setVirtualPosition?.(target.clone().add(this._offset));
  }

  // ---------------------------------------------------------------------------
  // Right-Hand Laser Picking (3D Wrist Menu + Celestial Bodies)
  // ---------------------------------------------------------------------------
  private setupRayFromController(slot: ControllerSlot): void {
    this._tempMatrix.identity().extractRotation(slot.ray.matrixWorld);
    this._rayOrigin.setFromMatrixPosition(slot.ray.matrixWorld);
    this._rayDir.set(0, 0, -1).applyMatrix4(this._tempMatrix).normalize();
    this._raycaster.set(this._rayOrigin, this._rayDir);
  }

  private hitTestMenu(slot: ControllerSlot): { button: MenuButtonRect | null; point: THREE.Vector3 | null } {
    if (!this.menuVisible || !this.menuMesh.visible) return { button: null, point: null };
    this.setupRayFromController(slot);
    const hits = this._raycaster.intersectObject(this.menuMesh, false);
    if (hits.length === 0 || !hits[0].uv) return { button: null, point: null };

    const uv = hits[0].uv;
    const px = uv.x * this.menuCanvas.width;
    const py = (1.0 - uv.y) * this.menuCanvas.height;

    for (const b of this.menuButtons) {
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        return { button: b, point: hits[0].point };
      }
    }
    return { button: null, point: hits[0].point };
  }

  private hitTestCelestialBody(slot: ControllerSlot): {
    label: string;
    mesh: THREE.Object3D;
    data: CelestialBodyData;
    type: 'sun' | 'planet' | 'moon';
    point: THREE.Vector3;
  } | null {
    this.setupRayFromController(slot);

    // Angular cone picking (~3.5° cone) so even distant tiny planets/moons are effortless to point at in VR!
    const maxCos = Math.cos(THREE.MathUtils.degToRad(3.5));
    let bestCos = maxCos;
    let bestHit: {
      label: string;
      mesh: THREE.Object3D;
      data: CelestialBodyData;
      type: 'sun' | 'planet' | 'moon';
      point: THREE.Vector3;
    } | null = null;

    const consider = (
      mesh: THREE.Object3D,
      data: CelestialBodyData,
      type: 'sun' | 'planet' | 'moon'
    ) => {
      if (!mesh.visible) return;
      mesh.getWorldPosition(this._bodyWorldPos);
      this._toBody.subVectors(this._bodyWorldPos, this._rayOrigin);
      const dist = this._toBody.length();
      if (dist < 0.05) return;
      this._toBody.divideScalar(dist);
      const cos = this._toBody.dot(this._rayDir);
      if (cos > bestCos) {
        bestCos = cos;
        this._hitPoint.copy(this._rayOrigin).addScaledVector(this._rayDir, Math.min(dist, 4.0));
        bestHit = { label: data.name, mesh, data, type, point: this._hitPoint.clone() };
      }
    };

    consider(this.deps.sun, { name: 'Sun', radius: 4.65 } as CelestialBodyData, 'sun');
    for (const p of this.deps.planets) {
      consider(p.mesh, p.data, 'planet');
      for (const m of p.moons ?? []) {
        consider(m.mesh, m.data as unknown as CelestialBodyData, 'moon');
      }
    }
    return bestHit;
  }

  private updateLaserHover(rightSlot: ControllerSlot): void {
    const menuHit = this.hitTestMenu(rightSlot);
    if (menuHit.point) {
      this.laserHitDot.visible = true;
      this.laserHitDot.position.copy(menuHit.point);
      this.setHoverLabel(null);
      const nextId = menuHit.button?.id ?? null;
      if (nextId !== this.hoveredButtonId) {
        this.hoveredButtonId = nextId;
        this.redrawMenu();
      }
      return;
    }

    if (this.hoveredButtonId !== null) {
      this.hoveredButtonId = null;
      this.redrawMenu();
    }

    const bodyHit = this.hitTestCelestialBody(rightSlot);
    if (bodyHit) {
      this.laserHitDot.visible = false;
      this.setHoverLabel(`${bodyHit.label} (Trigger: Focus)`, bodyHit.point);
    } else {
      this.laserHitDot.visible = false;
      this.setHoverLabel(null);
    }
  }

  private handleLaserTriggerClick(rightSlot: ControllerSlot): void {
    const menuHit = this.hitTestMenu(rightSlot);
    if (menuHit.button) {
      menuHit.button.action();
      this.pulseHaptic(rightSlot, 0.35, 25);
      this.redrawMenu();
      return;
    }

    const bodyHit = this.hitTestCelestialBody(rightSlot);
    if (bodyHit) {
      focusOnObject(
        { mesh: bodyHit.mesh, data: bodyHit.data, type: bodyHit.type },
        this.deps.camera,
        this.deps.controls
      );
      this.pulseHaptic(rightSlot, 0.4, 30);
    }
  }

  private showVRHint(message: string): void {
    let toast = document.getElementById('vr-hint-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'vr-hint-toast';
      toast.style.cssText = `
        position: fixed;
        bottom: 84px;
        left: 50%;
        transform: translateX(-50%);
        max-width: 520px;
        background: rgba(10, 15, 26, 0.92);
        border: 1px solid rgba(110, 210, 255, 0.35);
        backdrop-filter: blur(12px);
        color: #e6f2ff;
        padding: 12px 18px;
        border-radius: 10px;
        font-family: var(--font-family, system-ui, sans-serif);
        font-size: 12.5px;
        line-height: 1.45;
        text-align: center;
        z-index: 2000;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.55);
        transition: opacity 0.25s ease;
      `;
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = '1';
    window.clearTimeout((toast as unknown as { _t?: number })._t);
    (toast as unknown as { _t?: number })._t = window.setTimeout(() => {
      toast!.style.opacity = '0';
    }, 5500);
  }
}
