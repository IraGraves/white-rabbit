/**
 * @file cameraNavigation.ts
 * @description Unified camera navigation system for White Rabbit:
 *   - 3 switchable camera modes: Orbit (enhanced Arcball), Free-Fly (6-DOF spaceship),
 *     and Surface (horizon-stabilized landing & 360° look-around over S2 3D terrain)
 *   - Smooth keyboard flight & orbital gliding (WASD / R-F / Q-E / Shift / Alt)
 *   - Smooth North / Horizon alignment (N)
 *   - Cinematic Auto-Orbit (O) & Cinema / Hide-UI mode (H)
 *   - Simulation time shortcuts (Space / + / - / Backspace) & quick body jumps (0-9)
 *   - Compact glassmorphic Flight-HUD & keyboard shortcut help overlay (?)
 */
import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import type {
  CelestialBodyData,
  FocusableObject,
  OriginAwareControls,
  PlanetWrapper,
} from '../types';
import { applyScalePreset, getScalePreset } from './autoScale';
import {
  cancelFocusAnimation,
  FOCUS_CHANGE_EVENT,
  focusOnObject,
  getFocusedObject,
  getFocusedSurfaceMetrics,
  isFocusAnimating,
  isStationaryFocusActive,
  setExternalControlsOverride,
  setStationaryFocus,
  showFocusNotification,
} from './focusMode';
import {
  clearAllCutaways,
  getActiveCutawayBodies,
  getActiveInteriorLabelBodies,
  setCutawayActiveForBody,
  setInteriorLabelsVisibleForBody,
} from './planetaryCutaways';
import {
  clearSurfaceLabelOverrides,
  getActiveSurfaceLabelBodies,
  setSurfaceLabelsVisibleForBody,
} from './planetaryNomenclature';
import {
  getActiveSpacecraftBodies,
  getSpacecraftFleetEntries,
  setSpacecraftVisibleForBody,
} from './spacecraftFleets';
import { updateEarthDisplay } from '../ui/modules/visual/sceneUpdates';

const SHARE_API_BASE = 'https://whiterabbit-share-links.live-clouds-mirror.workers.dev';
const SHARE_CDN_BASE = 'https://tiles.whiterabbit.vision/shares';

interface BodyVisualOverride {
  mag?: boolean;
  rings?: boolean;
  axis?: boolean;
  orbit?: boolean;
}

interface ShareableViewPayload {
  v?: number;
  m?: CameraMode;
  f?: string;
  p?: [number, number, number];
  q?: [number, number, number, number];
  st?: boolean;
  d?: string;
  s?: number;
  se?: number;
  pa?: boolean;
  sc?: 'Artistic' | 'Realistic';
  ps?: number;
  ss?: number;
  mg?: number;
  sky?: {
    sb?: number;
    sat?: number;
    g?: number;
    mw?: boolean;
    mwb?: number;
    dso?: boolean;
    exo?: boolean;
    eg?: boolean;
    egl?: boolean;
    z?: boolean;
    c?: boolean;
    a?: boolean;
    zs?: boolean;
  };
  sys?: {
    cs?: string;
    rp?: string;
    os?: boolean;
    op?: boolean;
    od?: boolean;
    om?: boolean;
    ot?: number;
    pc?: boolean;
    dc?: boolean;
    ax?: boolean;
    hz?: boolean;
    mf?: boolean;
    smfb?: boolean;
    smf?: boolean;
    sb?: boolean;
    dp?: boolean;
    lm?: boolean;
    mm?: boolean;
    sm?: boolean;
    su?: boolean;
    pl?: boolean;
    s2?: boolean;
    ecl?: 'off' | 'realistic' | 'highlight';
    mis?: string[];
  };
  earth?: {
    cl?: boolean;
    cs?: boolean;
    lc?: boolean;
    se?: boolean;
    nl?: boolean;
    at?: boolean;
    bo?: boolean;
    sn?: boolean;
    di?: boolean;
    fl?: boolean;
  };
  cut?: string[];
  ilbl?: string[];
  slbl?: string[];
  sat?: string[];
  tr?: boolean;
  ec?: boolean;
  bov?: Record<string, BodyVisualOverride>;
  ui?: {
    cin?: boolean;
    hud?: boolean;
    wins?: string[];
  };
  // Legacy v1 top-level fallbacks
  dso?: boolean;
  exo?: boolean;
  orb?: boolean;
  ecl?: 'off' | 'realistic' | 'highlight';
}

export type CameraMode = 'orbit' | 'freefly' | 'surface';
export const CAMERA_MODE_CHANGE_EVENT = 'whiterabbit:camera-mode-changed';
export const FLIGHT_HUD_CHANGE_EVENT = 'whiterabbit:flight-hud-changed';

export interface CameraNavigationDeps {
  camera: THREE.Camera;
  controls: OriginAwareControls;
  domElement: HTMLElement;
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
  resetHomeView?: () => void;
  onShareStateRestored?: () => void;
}

const SCENE_UNIT_TO_KM = 149597870.7 / AU_TO_SCENE; // ~299,196 km per scene unit (500 units = 1 AU)
const LIGHT_YEAR_IN_SCENE = PARSEC_TO_SCENE / 3.261563777;

const QUICK_PLANET_NAMES = [
  'Sun',
  'Mercury',
  'Venus',
  'Earth',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
  'Moon',
] as const;

let activeController: CameraNavigationController | null = null;

const ZOOM_TO_CURSOR_STORAGE_KEY = 'whiterabbit_zoom_to_cursor';
let zoomToCursorEnabled = (() => {
  try {
    const saved = window.localStorage.getItem(ZOOM_TO_CURSOR_STORAGE_KEY);
    return saved === null ? true : saved !== '0' && saved !== 'false';
  } catch {
    return true;
  }
})();

export function isZoomToCursorEnabled(): boolean {
  return zoomToCursorEnabled;
}

export function setZoomToCursorEnabled(enabled: boolean): void {
  zoomToCursorEnabled = !!enabled;
  try {
    window.localStorage.setItem(ZOOM_TO_CURSOR_STORAGE_KEY, zoomToCursorEnabled ? '1' : '0');
  } catch {
    // ignore storage restrictions
  }
}

export function getCameraMode(): CameraMode {
  return activeController?.getMode() ?? 'orbit';
}

export function setCameraMode(mode: CameraMode): void {
  activeController?.setMode(mode);
}

export function enterSurfaceModeForObject(target: FocusableObject): void {
  activeController?.landOnObject(target);
}

export function landOnBodyLatLon(
  bodyName: string,
  latDeg: number,
  lonDeg: number,
  options?: {
    azimuthDeg?: number;
    pitchDeg?: number;
    altMeters?: number;
    label?: string;
    skyView?: boolean;
  }
): boolean {
  return activeController?.landOnLatLon(bodyName, latDeg, lonDeg, options) ?? false;
}

export function pointSurfaceCameraToward(worldDir: THREE.Vector3): void {
  activeController?.pointSurfaceCameraToward(worldDir);
}

export function getSurfaceFovDeg(): number {
  return activeController?.getSurfaceFovDeg() ?? 60;
}

export function setSurfaceFovDeg(fovDeg: number): void {
  activeController?.setSurfaceFovDeg(fovDeg);
}

export function resetSurfaceFov(): void {
  activeController?.resetSurfaceFov();
}

export function isSurfaceModeActiveForMesh(mesh?: THREE.Object3D): boolean {
  if (!activeController || activeController.getMode() !== 'surface') return false;
  const focused = getFocusedObject();
  if (!focused) return false;
  if (mesh && focused.mesh !== mesh) return false;
  return true;
}

export function alignHorizonNorth(): void {
  activeController?.alignNorth();
}

export function toggleCinemaMode(): void {
  activeController?.toggleCinemaMode();
}

export function toggleControlsHelp(): void {
  activeController?.toggleHelpOverlay();
}

export function isFlightHudVisible(): boolean {
  return activeController?.isHudVisible() ?? false;
}

export function setFlightHudVisible(visible: boolean): void {
  activeController?.setHudVisible(visible);
}

export function toggleFlightHud(): boolean {
  return activeController?.toggleHudVisible() ?? false;
}

export function toggleAutoOrbit(): void {
  activeController?.toggleAutoOrbit();
}

export function isAutoOrbitEnabled(): boolean {
  return activeController?.isAutoOrbitActive() ?? false;
}

export async function copyShareableViewLink(): Promise<string> {
  return (await activeController?.copyShareableViewLink()) ?? '';
}

function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(el.isContentEditable);
}

function formatAltitudeMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '0 m';
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = meters / 1000;
  if (km < 100) return `${km.toFixed(1)} km`;
  if (km < 1_000_000) return `${Math.round(km).toLocaleString('en-US')} km`;
  const au = km / 149_597_870.7;
  if (au < 1000) return `${au.toFixed(2)} AU`;
  const ly = (au * AU_TO_SCENE) / LIGHT_YEAR_IN_SCENE;
  return `${ly.toFixed(2)} ly`;
}

function formatSpeedScenePerSec(scenePerSec: number): string {
  const kmPerSec = scenePerSec * SCENE_UNIT_TO_KM;
  if (kmPerSec < 1) return `${Math.round(kmPerSec * 1000)} m/s`;
  if (kmPerSec < 1000) return `${kmPerSec.toFixed(1)} km/s`;
  const c = kmPerSec / 299792.458;
  if (c < 0.05) return `${Math.round(kmPerSec).toLocaleString('en-US')} km/s`;
  if (c < 100) return `${c.toFixed(2)} c`;
  const auPerSec = scenePerSec / AU_TO_SCENE;
  if (auPerSec < 1000) return `${auPerSec.toFixed(1)} AU/s`;
  const lyPerSec = scenePerSec / LIGHT_YEAR_IN_SCENE;
  return `${lyPerSec.toFixed(2)} ly/s`;
}

function buildQuaternionFromForwardUp(
  forward: THREE.Vector3,
  upHint: THREE.Vector3,
  out: THREE.Quaternion
): THREE.Quaternion {
  const fwd = forward.clone().normalize();
  const right = new THREE.Vector3().crossVectors(fwd, upHint);
  if (right.lengthSq() < 1e-10) {
    // Fallback when looking nearly straight along upHint
    const fallback = Math.abs(fwd.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    right.crossVectors(fwd, fallback);
  }
  right.normalize();
  const trueUp = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const m = new THREE.Matrix4().makeBasis(right, trueUp, fwd.clone().negate());
  return out.setFromRotationMatrix(m).normalize();
}

interface AlignAnimation {
  startTime: number;
  duration: number;
  startQuat: THREE.Quaternion;
  endQuat: THREE.Quaternion;
  // For surface mode, we slerp yaw/pitch instead of world quat so horizon stays locked
  isSurface: boolean;
  startYawVec?: THREE.Vector3;
  endYawVec?: THREE.Vector3;
  startPitch?: number;
  endPitch?: number;
}

interface LandingAnimation {
  startTime: number;
  duration: number;
  startPos: THREE.Vector3;
  startQuat: THREE.Quaternion;
  targetNormalLocal: THREE.Vector3; // in body local space so it tracks planet spin smoothly
  targetAltRatio: number;
  targetHeadingLocal: THREE.Vector3; // tangent heading in body local space
}

export class CameraNavigationController {
  private deps: CameraNavigationDeps;
  private mode: CameraMode = 'orbit';
  private autoOrbit = false;
  private sunLock = false;
  private turntableNorth = false;
  private lastSunDirToFocused = new THREE.Vector3();
  private hasLastSunDir = false;
  private cinemaMode = false;
  private helpVisible = false;
  private hudVisible = false;

  // Keyboard state
  private pressedKeys = new Set<string>();
  private lastNonZeroSimSpeed = 1;

  // Free-Fly state
  private freeFlySpeed = 12; // scene units / sec
  private freeFlyVelocity = new THREE.Vector3();
  private freeFlyAngVel = new THREE.Vector2(); // x = yaw, y = pitch (rad/s)

  // Surface Mode state
  private surfaceAltScene = 0.008;
  private surfacePitch = 0.07; // +4 deg above horizon
  private surfaceYawVel = 0;
  private surfacePitchVel = 0;
  private surfaceGlideVel = new THREE.Vector2(); // forward, right
  private surfaceHadStationaryBefore = false;
  private surfaceBaseFov = 60;
  private surfaceTargetFov = 60;
  private landingAnim: LandingAnimation | null = null;

  // Pointer drag state (used in Free-Fly & Surface modes)
  private isPointerDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private isEnteringSurface = false;
  private surfaceTargetMesh: THREE.Object3D | null = null;

  // Smooth align animation (N)
  private alignAnim: AlignAnimation | null = null;

  // UI elements
  private hudEl: HTMLDivElement | null = null;
  private hudModeBtns = new Map<CameraMode, HTMLButtonElement>();
  private hudTelemetryEl: HTMLSpanElement | null = null;
  private hudAutoOrbitBtn: HTMLButtonElement | null = null;
  private hudSunLockBtn: HTMLButtonElement | null = null;
  private hudTurntableBtn: HTMLButtonElement | null = null;
  private hudCinemaExitBtn: HTMLButtonElement | null = null;
  private helpOverlayEl: HTMLDivElement | null = null;
  private lastHudUpdateMs = 0;

  // Reusable scratch vectors to avoid per-frame GC churn
  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();
  private readonly tmpVecC = new THREE.Vector3();
  private readonly tmpVecD = new THREE.Vector3();
  private readonly tmpQuatA = new THREE.Quaternion();
  private readonly tmpQuatB = new THREE.Quaternion();

  constructor(deps: CameraNavigationDeps) {
    this.deps = deps;
    activeController = this;

    this.createHud();
    this.createHelpOverlay();
    this.bindEvents();
    this.syncHudState();

    // Restore shareable #s=<id> (R2 short link) or #view=<base64> bookmark hash on boot & hashchange
    if (typeof window !== 'undefined') {
      if (window.location.hash.startsWith('#s=') || window.location.hash.startsWith('#view=')) {
        window.setTimeout(() => void this.applyUrlHashBookmark(window.location.hash), 600);
      }
      window.addEventListener('hashchange', () => {
        if (window.location.hash.startsWith('#s=') || window.location.hash.startsWith('#view=')) {
          void this.applyUrlHashBookmark(window.location.hash);
        }
      });
    }
  }

  getMode(): CameraMode {
    return this.mode;
  }

  private emitModeChange(): void {
    window.dispatchEvent(new CustomEvent(CAMERA_MODE_CHANGE_EVENT, { detail: { mode: this.mode } }));
    this.syncHudState();
  }

  /**
   * Switches camera navigation mode cleanly with zero camera jumps.
   */
  setMode(nextMode: CameraMode, silent: boolean = false): void {
    if (nextMode === this.mode && !this.landingAnim) return;

    if (nextMode === 'surface') {
      const focused = getFocusedObject();
      if (focused && (focused.type === 'planet' || focused.type === 'moon')) {
        this.landOnObject(focused, silent);
      } else {
        // Default to Earth if nothing landable is currently focused
        const earth = this.deps.planets.find((p) => p.data.name === 'Earth');
        if (earth) {
          this.landOnObject({ mesh: earth.mesh, data: earth.data, type: 'planet' }, silent);
        } else {
          showFocusNotification('Focus a planet or moon first for Surface Mode');
        }
      }
      return;
    }

    const prevMode = this.mode;
    this.landingAnim = null;
    this.alignAnim = null;
    this.isPointerDragging = false;
    this.freeFlyVelocity.set(0, 0, 0);
    this.freeFlyAngVel.set(0, 0);
    this.surfaceYawVel = 0;
    this.surfacePitchVel = 0;
    this.surfaceGlideVel.set(0, 0);

    // Leaving Surface Mode: restore FOV, stationaryLock; only lift & recenter target when returning to Orbit
    if (prevMode === 'surface') {
      this.applyCameraFov(this.surfaceBaseFov);
      this.surfaceTargetFov = this.surfaceBaseFov;
      const focused = getFocusedObject();
      if (focused && !this.surfaceHadStationaryBefore) {
        setStationaryFocus(false, true);
      }
      if (focused && nextMode === 'orbit') {
        const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
        if (metrics) {
          const camPos = this.getCamPos();
          const minOrbitDist = metrics.localSurfaceRadius + metrics.visualRadius * 0.02;
          const dir = camPos.clone().sub(metrics.bodyCenter);
          const dist = dir.length();
          if (dist < minOrbitDist && dist > 1e-12) {
            dir.multiplyScalar(minOrbitDist / dist);
            const liftedPos = metrics.bodyCenter.clone().add(dir);
            this.deps.controls.setVirtualTarget?.(metrics.bodyCenter);
            this.deps.controls.setVirtualPosition?.(liftedPos);
          } else {
            this.deps.controls.setVirtualTarget?.(metrics.bodyCenter);
          }
        }
      }
    }

    this.mode = nextMode;

    if (nextMode === 'orbit') {
      setExternalControlsOverride(false);
      // Place target cleanly on focused body or ahead of current view so Arcball pivots naturally
      const focused = getFocusedObject();
      if (focused) {
        const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
        if (metrics) {
          this.deps.controls.setVirtualTarget?.(metrics.bodyCenter);
        }
      } else {
        const pos = this.getCamPos();
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.getCamQuat());
        const targetDist = Math.max(0.5, Math.min(pos.length(), this.freeFlySpeed * 2.5));
        const newTarget = pos.clone().addScaledVector(fwd, targetDist);
        this.deps.controls.setVirtualPose?.(pos, this.getCamQuat(), newTarget);
      }
      this.deps.controls.resetMomentum?.();
      this.deps.controls.enabled = true;
      if (!silent) showFocusNotification('Orbit Mode');
    } else if (nextMode === 'freefly') {
      this.autoOrbit = false;
      cancelFocusAnimation(this.deps.controls);
      setExternalControlsOverride(true);
      this.deps.controls.resetMomentum?.();
      this.deps.controls.enabled = false;
      this.initFreeFlySpeed();
      if (!silent) showFocusNotification('Free-Fly Mode (WASD + Drag · Wheel = Speed)');
    }

    this.emitModeChange();
  }

  /**
   * Immediately teleports the observer onto exact planetographic coordinates (latDeg, lonDeg)
   * in Surface / Stellarium Sky View mode, aligned to local North with specified compass azimuth & sky pitch.
   */
  landOnLatLon(
    bodyName: string,
    latDeg: number,
    lonDeg: number,
    options: {
      azimuthDeg?: number;
      pitchDeg?: number;
      altMeters?: number;
      label?: string;
      skyView?: boolean;
    } = {}
  ): boolean {
    const target = this.findBodyByName(bodyName);
    if (!target || (target.type !== 'planet' && target.type !== 'moon')) return false;

    const { camera, controls } = this.deps;
    this.autoOrbit = false;
    this.alignAnim = null;
    this.landingAnim = null;
    this.isPointerDragging = false;
    this.surfaceYawVel = 0;
    this.surfacePitchVel = 0;
    this.surfaceGlideVel.set(0, 0);
    this.isEnteringSurface = true;
    this.surfaceTargetMesh = target.mesh;

    try {
      const prevFocused = getFocusedObject();
      if (!prevFocused || prevFocused.mesh !== target.mesh) {
        this.surfaceHadStationaryBefore = false;
        focusOnObject(target, camera, controls);
      } else if (this.mode !== 'surface') {
        this.surfaceHadStationaryBefore = isStationaryFocusActive(target.mesh);
      }
      cancelFocusAnimation(controls);
      setStationaryFocus(true, true);
    } finally {
      this.isEnteringSurface = false;
    }

    if (this.mode !== 'surface' && this.deps.camera instanceof THREE.PerspectiveCamera) {
      this.surfaceBaseFov = this.deps.camera.fov;
      this.surfaceTargetFov = this.surfaceBaseFov;
    } else if (options.skyView) {
      this.surfaceTargetFov = this.surfaceBaseFov;
      this.applyCameraFov(this.surfaceBaseFov);
    }

    setExternalControlsOverride(true);
    controls.resetMomentum?.();
    controls.enabled = false;
    this.mode = 'surface';

    const metrics = getFocusedSurfaceMetrics(camera, controls);
    if (!metrics) return false;

    const latRad = THREE.MathUtils.degToRad(latDeg);
    const lonRad = THREE.MathUtils.degToRad(lonDeg);
    const localNormal = new THREE.Vector3(
      Math.cos(latRad) * Math.cos(lonRad),
      Math.sin(latRad),
      -Math.cos(latRad) * Math.sin(lonRad)
    ).normalize();

    target.mesh.updateWorldMatrix(true, false);
    const bodyQuat = new THREE.Quaternion();
    target.mesh.getWorldQuaternion(bodyQuat);
    const normalWorld = localNormal.clone().applyQuaternion(bodyQuat).normalize();
    const northAxis = new THREE.Vector3(0, 1, 0).applyQuaternion(bodyQuat).normalize();

    let localNorth = northAxis.clone().addScaledVector(normalWorld, -northAxis.dot(normalWorld));
    if (localNorth.lengthSq() < 1e-6) {
      localNorth = new THREE.Vector3(1, 0, 0).applyQuaternion(bodyQuat);
      localNorth.addScaledVector(normalWorld, -localNorth.dot(normalWorld));
    }
    localNorth.normalize();
    const localEast = new THREE.Vector3().crossVectors(localNorth, normalWorld).normalize();

    const azRad = THREE.MathUtils.degToRad(options.azimuthDeg ?? 180);
    const pitchRad = THREE.MathUtils.degToRad(options.pitchDeg ?? (options.skyView ? 24 : 8));
    this.surfacePitch = Math.max(-1.36, Math.min(1.55, pitchRad));

    const horizFwd = localNorth
      .clone()
      .multiplyScalar(Math.cos(azRad))
      .addScaledVector(localEast, Math.sin(azRad))
      .normalize();

    const altMeters = options.altMeters ?? (options.skyView ? 120 : 1200);
    this.surfaceAltScene = Math.max(
      (25 / Math.max(metrics.meanRadiusMeters, 1)) * metrics.visualRadius,
      (altMeters / Math.max(metrics.meanRadiusMeters, 1)) * metrics.visualRadius
    );

    const pos = metrics.bodyCenter
      .clone()
      .addScaledVector(normalWorld, metrics.visualRadius + this.surfaceAltScene);
    const lookDir = horizFwd
      .clone()
      .multiplyScalar(Math.cos(this.surfacePitch))
      .addScaledVector(normalWorld, Math.sin(this.surfacePitch))
      .normalize();
    const quat = buildQuaternionFromForwardUp(lookDir, normalWorld, this.tmpQuatB);
    const lookTarget = pos.clone().addScaledVector(lookDir, Math.max(metrics.visualRadius * 0.2, 1e-4));
    controls.setVirtualPose?.(pos, quat, lookTarget, normalWorld);

    this.syncHudState();
    this.emitModeChange();
    if (options.label) {
      showFocusNotification(`🔭 ${options.label}`);
    }
    return true;
  }

  private applyCameraFov(fovDeg: number): void {
    const clamped = THREE.MathUtils.clamp(fovDeg, 0.35, 115);
    if (this.deps.camera instanceof THREE.PerspectiveCamera) {
      this.deps.camera.fov = clamped;
      this.deps.camera.updateProjectionMatrix();
    }
    if (
      this.deps.controls.object instanceof THREE.PerspectiveCamera &&
      this.deps.controls.object !== this.deps.camera
    ) {
      this.deps.controls.object.fov = clamped;
      this.deps.controls.object.updateProjectionMatrix();
    }
  }

  getSurfaceFovDeg(): number {
    return this.deps.camera instanceof THREE.PerspectiveCamera
      ? this.deps.camera.fov
      : this.surfaceTargetFov;
  }

  setSurfaceFovDeg(fovDeg: number): void {
    this.surfaceTargetFov = THREE.MathUtils.clamp(fovDeg, 0.35, 115);
  }

  resetSurfaceFov(): void {
    this.surfaceTargetFov = this.surfaceBaseFov;
  }

  /** Smoothly points the Surface camera toward an arbitrary world-space direction (e.g. clicking a planet in the sky). */
  pointSurfaceCameraToward(worldDir: THREE.Vector3): void {
    if (this.mode !== 'surface') return;
    const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
    if (!metrics) return;
    const dir = worldDir.clone().normalize();
    const normal = metrics.surfaceNormal.clone().normalize();
    const sinAlt = Math.max(-0.96, Math.min(0.995, dir.dot(normal)));
    this.surfacePitch = Math.max(-1.36, Math.min(1.55, Math.asin(sinAlt)));
    const horiz = dir.clone().addScaledVector(normal, -sinAlt);
    if (horiz.lengthSq() < 1e-8) return;
    horiz.normalize();
    const camPos = this.getCamPos();
    const lookDir = horiz
      .multiplyScalar(Math.cos(this.surfacePitch))
      .addScaledVector(normal, Math.sin(this.surfacePitch))
      .normalize();
    const quat = buildQuaternionFromForwardUp(lookDir, normal, this.tmpQuatB);
    const lookTarget = camPos.clone().addScaledVector(lookDir, Math.max(metrics.visualRadius * 0.2, 1e-4));
    this.deps.controls.setVirtualPose?.(camPos, quat, lookTarget, normal);
  }

  /**
   * Smoothly lands on a planet or moon and enters horizon-stabilized Surface Look-Around Mode.
   */
  landOnObject(target: FocusableObject, silent: boolean = false): void {
    if (target.type !== 'planet' && target.type !== 'moon') {
      showFocusNotification('Surface Mode is available for planets and moons');
      return;
    }

    const { camera, controls } = this.deps;
    const prevFocused = getFocusedObject();
    const alreadyFocused = Boolean(prevFocused && prevFocused.mesh === target.mesh);

    this.autoOrbit = false;
    this.alignAnim = null;
    this.isPointerDragging = false;
    this.surfaceYawVel = 0;
    this.surfacePitchVel = 0;
    this.surfaceGlideVel.set(0, 0);
    this.isEnteringSurface = true;
    this.surfaceTargetMesh = target.mesh;

    try {
      if (!alreadyFocused) {
        this.surfaceHadStationaryBefore = false;
        focusOnObject(target, camera, controls);
        cancelFocusAnimation(controls);
      } else {
        if (this.mode !== 'surface') {
          this.surfaceHadStationaryBefore = isStationaryFocusActive(target.mesh);
        }
        cancelFocusAnimation(controls);
      }

      // Lock spin co-rotation silently so the camera stays above the same terrain
      setStationaryFocus(true, true);
    } finally {
      this.isEnteringSurface = false;
    }
    if (this.mode !== 'surface' && this.deps.camera instanceof THREE.PerspectiveCamera) {
      this.surfaceBaseFov = this.deps.camera.fov;
      this.surfaceTargetFov = this.surfaceBaseFov;
    }
    setExternalControlsOverride(true);
    controls.resetMomentum?.();
    controls.enabled = false;
    this.mode = 'surface';

    const metrics = getFocusedSurfaceMetrics(camera, controls);
    if (!metrics) {
      this.setMode('orbit', true);
      return;
    }

    // Compute target landing spot in the body's local coordinate frame
    target.mesh.updateWorldMatrix(true, false);
    const bodyQuat = new THREE.Quaternion();
    target.mesh.getWorldQuaternion(bodyQuat);
    const invBodyQuat = bodyQuat.clone().invert();

    const startPos = this.getCamPos();
    const startQuat = this.getCamQuat();
    const camOffset = startPos.clone().sub(metrics.bodyCenter);
    const currentDist = camOffset.length();

    // Pick landing normal: if we're already close to this body, land directly beneath our view;
    // otherwise choose a scenic sunlit mid-latitude spot (~32° off sub-solar, ~22° north)
    let targetNormalWorld: THREE.Vector3;
    if (alreadyFocused && currentDist < metrics.visualRadius * 12 && currentDist > 1e-12) {
      targetNormalWorld = camOffset.clone().divideScalar(currentDist);
    } else {
      const sunPos = new THREE.Vector3();
      this.deps.sun.getWorldPosition(sunPos);
      const sunVirtual = controls.localToWorld ? controls.localToWorld(sunPos) : sunPos;
      const toSun = sunVirtual.sub(metrics.bodyCenter);
      if (toSun.lengthSq() < 1e-10) toSun.set(1, 0, 0);
      toSun.normalize();

      const bodyNorth = new THREE.Vector3(0, 1, 0).applyQuaternion(bodyQuat).normalize();
      const east = new THREE.Vector3().crossVectors(bodyNorth, toSun);
      if (east.lengthSq() < 1e-8) east.set(0, 0, 1);
      east.normalize();
      // 35° towards morning/afternoon limb + 24° North -> dramatic oblique lighting!
      targetNormalWorld = toSun
        .clone()
        .multiplyScalar(0.76)
        .addScaledVector(east, 0.45)
        .addScaledVector(bodyNorth, 0.42)
        .normalize();
    }

    // Desired landing altitude: scenic low hover (~0.8% radius, or stay lower if already skimming)
    const desiredAltRatio = Math.min(
      0.008,
      alreadyFocused && metrics.altitudeScene > 0
        ? Math.max(0.0004, (metrics.altitudeScene / metrics.visualRadius) * 0.65)
        : 0.008
    );
    this.surfaceAltScene = Math.max(
      (35 / Math.max(metrics.meanRadiusMeters, 1)) * metrics.visualRadius,
      metrics.visualRadius * desiredAltRatio
    );
    this.surfacePitch = 0.06; // +3.5° gentle upward horizon glance

    // Scenic tangent heading (looking roughly toward sunlit limb / north-east)
    const bodyNorthWorld = new THREE.Vector3(0, 1, 0).applyQuaternion(bodyQuat).normalize();
    let headingWorld = bodyNorthWorld
      .clone()
      .addScaledVector(targetNormalWorld, -bodyNorthWorld.dot(targetNormalWorld));
    if (headingWorld.lengthSq() < 1e-6) {
      headingWorld = new THREE.Vector3(1, 0, 0)
        .applyQuaternion(bodyQuat)
        .addScaledVector(targetNormalWorld, -targetNormalWorld.x);
    }
    headingWorld.normalize();

    // If starting very far away (e.g. from another planet), snap startPos to an orbital approach
    // point 3.2x radius above the landing zone so the 1.4s descent feels like a dramatic atmospheric entry!
    const effectiveStartPos =
      currentDist > metrics.visualRadius * 14
        ? metrics.bodyCenter.clone().addScaledVector(targetNormalWorld, metrics.visualRadius * 3.2)
        : startPos.clone();
    const effectiveStartQuat =
      currentDist > metrics.visualRadius * 14
        ? buildQuaternionFromForwardUp(
            targetNormalWorld.clone().negate(),
            bodyNorthWorld,
            new THREE.Quaternion()
          )
        : startQuat.clone();

    this.landingAnim = {
      startTime: performance.now(),
      duration: 1350,
      startPos: effectiveStartPos,
      startQuat: effectiveStartQuat,
      targetNormalLocal: targetNormalWorld.clone().applyQuaternion(invBodyQuat).normalize(),
      targetAltRatio: desiredAltRatio,
      targetHeadingLocal: headingWorld.clone().applyQuaternion(invBodyQuat).normalize(),
    };

    const name = (target.data as Partial<CelestialBodyData>).name || 'Surface';
    if (!silent) {
      showFocusNotification(`Surface Mode: ${name} (Drag = Look · WASD = Glide · Wheel = Alt)`);
    }
    this.emitModeChange();
  }

  /**
   * Smoothly aligns camera up-vector to the focused body's rotational North pole
   * (or ecliptic North in free space), or faces North along the horizon in Surface Mode.
   */
  alignNorth(): void {
    if (this.landingAnim) return;
    const focused = getFocusedObject();
    const northWorld = new THREE.Vector3(0, 1, 0);
    if (focused && focused.type !== 'star' && focused.type !== 'probe') {
      focused.mesh.updateWorldMatrix(true, false);
      focused.mesh.getWorldQuaternion(this.tmpQuatA);
      northWorld.set(0, 1, 0).applyQuaternion(this.tmpQuatA).normalize();
    }

    if (this.mode === 'surface') {
      const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
      if (!metrics) return;
      const normal = metrics.surfaceNormal;
      const curFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.getCamQuat());
      const curHoriz = curFwd
        .clone()
        .addScaledVector(normal, -curFwd.dot(normal));
      if (curHoriz.lengthSq() < 1e-8) return;
      curHoriz.normalize();

      const targetNorth = northWorld
        .clone()
        .addScaledVector(normal, -northWorld.dot(normal));
      if (targetNorth.lengthSq() < 1e-8) {
        showFocusNotification('At Pole — Horizon leveled');
        this.surfacePitch = 0.06;
        return;
      }
      targetNorth.normalize();

      this.alignAnim = {
        startTime: performance.now(),
        duration: 450,
        startQuat: this.getCamQuat(),
        endQuat: this.getCamQuat(),
        isSurface: true,
        startYawVec: curHoriz,
        endYawVec: targetNorth,
        startPitch: this.surfacePitch,
        endPitch: 0.06,
      };
      showFocusNotification('Aligned North & Horizon');
      return;
    }

    // Orbit or Free-Fly: preserve current look direction, smoothly roll up -> northWorld
    const startQuat = this.getCamQuat();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(startQuat).normalize();
    const endQuat = buildQuaternionFromForwardUp(forward, northWorld, new THREE.Quaternion());
    if (startQuat.dot(endQuat) < 0) {
      endQuat.set(-endQuat.x, -endQuat.y, -endQuat.z, -endQuat.w);
    }

    this.deps.controls.resetMomentum?.();
    this.alignAnim = {
      startTime: performance.now(),
      duration: 420,
      startQuat,
      endQuat,
      isSurface: false,
    };
    showFocusNotification(focused ? 'Aligned to North Pole' : 'Aligned to Ecliptic North');
  }

  isAutoOrbitActive(): boolean {
    return this.autoOrbit;
  }

  toggleAutoOrbit(): void {
    if (this.mode !== 'orbit') {
      this.setMode('orbit', true);
    }
    this.autoOrbit = !this.autoOrbit;
    if (this.autoOrbit) this.sunLock = false;
    this.syncHudState();
    showFocusNotification(this.autoOrbit ? 'Auto-Orbit ON' : 'Auto-Orbit OFF');
  }

  toggleSunLock(): void {
    const focused = getFocusedObject();
    if (!focused || focused.type === 'sun' || focused.type === 'star') {
      showFocusNotification('Focus a planet or moon for Sun/Terminator Lock');
      return;
    }
    if (this.mode !== 'orbit') {
      this.setMode('orbit', true);
    }
    this.sunLock = !this.sunLock;
    this.hasLastSunDir = false;
    if (this.sunLock) this.autoOrbit = false;
    this.syncHudState();
    const name = (focused.data as Partial<CelestialBodyData>).name || 'Target';
    showFocusNotification(this.sunLock ? `Sun / Terminator Lock: ${name}` : 'Sun Lock OFF');
  }

  toggleTurntableNorth(): void {
    if (this.mode !== 'orbit') {
      this.setMode('orbit', true);
    }
    this.turntableNorth = !this.turntableNorth;
    if (this.turntableNorth) {
      this.alignNorth();
    }
    this.syncHudState();
    showFocusNotification(this.turntableNorth ? 'North-Locked Turntable ON' : 'Free Arcball Orbit');
  }

  private collectBodyOverrides(): Record<string, BodyVisualOverride> {
    const out: Record<string, BodyVisualOverride> = {};
    for (const p of this.deps.planets) {
      const ov: BodyVisualOverride = {};
      const mag = p.mesh.getObjectByName('MagneticField');
      if (mag && mag.visible !== config.showMagneticFields) ov.mag = mag.visible;
      const ring = p.mesh.getObjectByName('PlanetaryRing');
      if (ring && !ring.visible) ov.rings = false;
      const axis = p.data.axisLine;
      if (axis && axis.visible !== config.showAxes) ov.axis = axis.visible;
      if (p.data.orbitVisibleOverride !== undefined) ov.orbit = p.data.orbitVisibleOverride;
      if (Object.keys(ov).length > 0) out[p.data.name] = ov;
    }
    const sunAxis = (this.deps.sun as unknown as { axisLine?: THREE.Object3D }).axisLine;
    if (sunAxis && sunAxis.visible !== config.showAxes) {
      out.Sun = { axis: sunAxis.visible };
    }
    return out;
  }

  private applyBodyOverrides(bov: Record<string, BodyVisualOverride>): void {
    for (const [name, ov] of Object.entries(bov)) {
      if (name === 'Sun') {
        const sunAxis = (this.deps.sun as unknown as { axisLine?: THREE.Object3D }).axisLine;
        if (sunAxis && typeof ov.axis === 'boolean') sunAxis.visible = ov.axis;
        continue;
      }
      const p = this.deps.planets.find((pl) => pl.data.name === name);
      if (!p) continue;
      if (typeof ov.mag === 'boolean') {
        const mag = p.mesh.getObjectByName('MagneticField');
        if (mag) mag.visible = ov.mag;
      }
      if (typeof ov.rings === 'boolean') {
        const ring = p.mesh.getObjectByName('PlanetaryRing');
        if (ring) ring.visible = ov.rings;
      }
      if (typeof ov.axis === 'boolean' && p.data.axisLine) {
        p.data.axisLine.visible = ov.axis;
      }
      if (typeof ov.orbit === 'boolean' && p.orbitLine) {
        p.data.orbitVisibleOverride = ov.orbit;
        p.orbitLine.visible = ov.orbit;
      }
    }
  }

  private collectOpenUiWindows(): string[] {
    if (typeof document === 'undefined') return [];
    const tracked = ['object-info', 'time-window', 'visual-tools', 'explorer-window', 'radar-window'];
    const open: string[] = [];
    for (const id of tracked) {
      const el = document.getElementById(id);
      if (el && el.style.display !== 'none') open.push(id);
    }
    return open;
  }

  private buildSharePayload(): ShareableViewPayload {
    const focused = getFocusedObject();
    const focusName = focused ? (focused.data as Partial<CelestialBodyData>).name || '' : '';
    const camPos = this.getCamPos();
    const camQuat = this.getCamQuat();
    const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);

    // Store position relative to focused body center if focused (so link works at any epoch!)
    const relPos = metrics ? camPos.clone().sub(metrics.bodyCenter) : camPos;

    const activeMissions = Object.entries(config.showMissions)
      .filter(([, on]) => Boolean(on))
      .map(([id]) => id);
    const bov = this.collectBodyOverrides();

    const payload: ShareableViewPayload = {
      v: 1,
      m: this.mode,
      f: focusName,
      p: [
        Number(relPos.x.toPrecision(6)),
        Number(relPos.y.toPrecision(6)),
        Number(relPos.z.toPrecision(6)),
      ],
      q: [
        Number(camQuat.x.toFixed(5)),
        Number(camQuat.y.toFixed(5)),
        Number(camQuat.z.toFixed(5)),
        Number(camQuat.w.toFixed(5)),
      ],
      d: config.date.toISOString(),
      s: config.simulationSpeed,
      se: config.speedExponent,
      pa: config.stop,
      sc: getScalePreset() === 'Realistic' ? 'Realistic' : 'Artistic',
      ps: Number(config.planetScale.toPrecision(5)),
      ss: Number(config.sunScale.toPrecision(5)),
      mg: Number(config.magnitudeLimit.toFixed(1)),
      sky: {
        sb: Number(config.starBrightness.toFixed(3)),
        sat: Number(config.starSaturation.toFixed(3)),
        g: Number(config.gamma.toFixed(2)),
        mw: config.showMilkyWay,
        mwb: Number((config.milkyWayBrightness ?? 0.45).toFixed(3)),
        dso: config.showDeepSky,
        exo: config.showExoplanets,
        eg: config.showExtragalactic,
        egl: config.showExtragalacticLabels,
        z: config.showZodiacs,
        c: config.showConstellations,
        a: config.showAsterisms,
        zs: config.showZodiacSigns,
      },
      sys: {
        cs: config.coordinateSystem,
        rp: config.referencePlane,
        os: config.showSunOrbits,
        op: config.showPlanetOrbits,
        od: config.showDwarfPlanetOrbits,
        om: config.showMoonOrbits,
        ot: Number((config.orbitTrailLength ?? 0.62).toFixed(2)),
        pc: config.showPlanetColors,
        dc: config.showDwarfPlanetColors,
        ax: config.showAxes,
        hz: config.showHabitableZone,
        mf: config.showMagneticFields,
        smfb: config.showSunMagneticFieldBasic,
        smf: config.showSunMagneticField,
        sb: config.showSmallBodies,
        dp: config.showDwarfPlanets,
        lm: config.showLargestMoons,
        mm: config.showMajorMoons,
        sm: config.showSmallMoons,
        su: config.showSun,
        pl: config.showPlanets,
        s2: config.enableS2Terrain,
        ecl: config.eclipseShadowMode,
        ...(activeMissions.length > 0 ? { mis: activeMissions } : {}),
      },
      earth: {
        cl: config.earthClouds,
        cs: config.earthCloudShadows,
        lc: config.earthLiveClouds,
        se: config.earthSeasons,
        nl: config.earthNightLights,
        at: config.earthAtmosphere,
        bo: config.earthBorders,
        sn: config.earthSubNations,
        di: config.earthDistricts,
        fl: config.earthCapitalFlags,
      },
      cut: getActiveCutawayBodies(),
      ilbl: getActiveInteriorLabelBodies(),
      slbl: getActiveSurfaceLabelBodies(),
      sat: getActiveSpacecraftBodies(),
      tr: config.showSpacecraftTrails,
      ec: config.showEarthConstellations,
      ...(Object.keys(bov).length > 0 ? { bov } : {}),
      ui: {
        cin: this.cinemaMode,
        hud: this.hudVisible,
        wins: this.collectOpenUiWindows(),
      },
    };

    if (focused && isStationaryFocusActive(focused.mesh)) {
      payload.st = true;
    }
    return payload;
  }

  /**
   * Serializes the full current scene state (camera pose, focus, mode, time/pause, scale preset,
   * all Earth layers, active 17-world cutaways, labels, satellites & deep sky) into a compact
   * short link (#s=<id>) stored in Cloudflare R2, with automatic #view=<base64> offline fallback.
   */
  async copyShareableViewLink(): Promise<string> {
    const payload = this.buildSharePayload();
    const baseHref = `${window.location.origin}${window.location.pathname}`;

    let hash = '';
    let isShort = false;
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 4500);
      const res = await fetch(`${SHARE_API_BASE}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as { id?: string };
        if (data.id && /^[a-z0-9]{6,12}$/i.test(data.id)) {
          hash = `#s=${data.id}`;
          isShort = true;
        }
      }
    } catch {
      // Offline or Worker unreachable -> fall back cleanly to inline #view= hash
    }

    if (!hash) {
      const encoded = btoa(JSON.stringify(payload))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
      hash = `#view=${encoded}`;
    }

    try {
      window.history.replaceState(null, '', hash);
    } catch {
      // ignore in sandboxed contexts
    }
    const fullUrl = `${baseHref}${hash}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(fullUrl).catch(() => {});
    }
    showFocusNotification(
      isShort ? `Short Share Link copied! (${hash})` : 'Shareable View Link copied to clipboard!'
    );
    return fullUrl;
  }

  private async fetchShortSharePayload(id: string): Promise<ShareableViewPayload | null> {
    if (!/^[a-z0-9]{6,12}$/i.test(id)) return null;
    const cleanId = id.toLowerCase();
    // Primary: zero-egress R2 CDN edge hit; Fallback: CORS-enabled Worker reader
    const urls = [`${SHARE_CDN_BASE}/${cleanId}.json`, `${SHARE_API_BASE}/share/${cleanId}`];
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          return (await res.json()) as ShareableViewPayload;
        }
      } catch {
        // Try next endpoint
      }
    }
    return null;
  }

  private async applyUrlHashBookmark(hash: string): Promise<void> {
    try {
      let parsed: ShareableViewPayload | null = null;
      if (hash.startsWith('#s=')) {
        const id = hash.slice(3).split('&')[0].trim();
        parsed = await this.fetchShortSharePayload(id);
      } else if (hash.startsWith('#view=')) {
        const b64 = hash.replace(/^#view=/, '').replace(/-/g, '+').replace(/_/g, '/');
        const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
        parsed = JSON.parse(atob(b64 + pad)) as ShareableViewPayload;
      }
      if (!parsed) return;

      if (parsed.d) {
        const dt = new Date(parsed.d);
        if (!Number.isNaN(dt.getTime())) config.date.setTime(dt.getTime());
      }
      if (typeof parsed.s === 'number' && Number.isFinite(parsed.s)) {
        config.simulationSpeed = parsed.s;
      }
      if (typeof parsed.se === 'number' && Number.isFinite(parsed.se)) {
        config.speedExponent = parsed.se;
      }
      if (typeof parsed.pa === 'boolean') {
        config.stop = parsed.pa;
      }
      if (parsed.sc === 'Artistic' || parsed.sc === 'Realistic') {
        applyScalePreset(parsed.sc);
      }
      if (typeof parsed.ps === 'number' && Number.isFinite(parsed.ps) && parsed.ps > 0) {
        config.planetScale = parsed.ps;
      }
      if (typeof parsed.ss === 'number' && Number.isFinite(parsed.ss) && parsed.ss > 0) {
        config.sunScale = parsed.ss;
      }
      if (typeof parsed.mg === 'number' && Number.isFinite(parsed.mg)) {
        config.magnitudeLimit = parsed.mg;
      }

      // Restore Sky, Stars, Constellations & Deep Space
      if (parsed.sky) {
        const sk = parsed.sky;
        if (typeof sk.sb === 'number' && Number.isFinite(sk.sb)) config.starBrightness = sk.sb;
        if (typeof sk.sat === 'number' && Number.isFinite(sk.sat)) config.starSaturation = sk.sat;
        if (typeof sk.g === 'number' && Number.isFinite(sk.g)) config.gamma = sk.g;
        if (typeof sk.mw === 'boolean') config.showMilkyWay = sk.mw;
        if (typeof sk.mwb === 'number' && Number.isFinite(sk.mwb)) config.milkyWayBrightness = sk.mwb;
        if (typeof sk.dso === 'boolean') config.showDeepSky = sk.dso;
        if (typeof sk.exo === 'boolean') config.showExoplanets = sk.exo;
        if (typeof sk.eg === 'boolean') config.showExtragalactic = sk.eg;
        if (typeof sk.egl === 'boolean') config.showExtragalacticLabels = sk.egl;
        if (typeof sk.z === 'boolean') config.showZodiacs = sk.z;
        if (typeof sk.c === 'boolean') config.showConstellations = sk.c;
        if (typeof sk.a === 'boolean') config.showAsterisms = sk.a;
        if (typeof sk.zs === 'boolean') config.showZodiacSigns = sk.zs;
      }

      // Restore Solar System, Guides, Orbits, Coordinates & Missions
      if (parsed.sys) {
        const sy = parsed.sys;
        if (
          sy.cs === 'Heliocentric' ||
          sy.cs === 'Geocentric' ||
          sy.cs === 'Barycentric' ||
          sy.cs === 'Tychonic'
        ) {
          config.coordinateSystem = sy.cs;
        }
        if (sy.rp === 'Ecliptic' || sy.rp === 'Equatorial') config.referencePlane = sy.rp;
        if (typeof sy.os === 'boolean') config.showSunOrbits = sy.os;
        if (typeof sy.op === 'boolean') config.showPlanetOrbits = sy.op;
        if (typeof sy.od === 'boolean') config.showDwarfPlanetOrbits = sy.od;
        if (typeof sy.om === 'boolean') config.showMoonOrbits = sy.om;
        if (typeof sy.ot === 'number' && Number.isFinite(sy.ot)) config.orbitTrailLength = sy.ot;
        if (typeof sy.pc === 'boolean') config.showPlanetColors = sy.pc;
        if (typeof sy.dc === 'boolean') config.showDwarfPlanetColors = sy.dc;
        if (typeof sy.ax === 'boolean') config.showAxes = sy.ax;
        if (typeof sy.hz === 'boolean') config.showHabitableZone = sy.hz;
        if (typeof sy.mf === 'boolean') config.showMagneticFields = sy.mf;
        if (typeof sy.smfb === 'boolean') config.showSunMagneticFieldBasic = sy.smfb;
        if (typeof sy.smf === 'boolean') config.showSunMagneticField = sy.smf;
        if (typeof sy.sb === 'boolean') config.showSmallBodies = sy.sb;
        if (typeof sy.dp === 'boolean') config.showDwarfPlanets = sy.dp;
        if (typeof sy.lm === 'boolean') config.showLargestMoons = sy.lm;
        if (typeof sy.mm === 'boolean') config.showMajorMoons = sy.mm;
        if (typeof sy.sm === 'boolean') config.showSmallMoons = sy.sm;
        if (typeof sy.su === 'boolean') config.showSun = sy.su;
        if (typeof sy.pl === 'boolean') config.showPlanets = sy.pl;
        if (typeof sy.s2 === 'boolean') config.enableS2Terrain = sy.s2;
        if (sy.ecl === 'off' || sy.ecl === 'realistic' || sy.ecl === 'highlight') {
          config.eclipseShadowMode = sy.ecl;
        }
        // Reset & restore active space missions
        const activeMis = new Set(Array.isArray(sy.mis) ? sy.mis : []);
        for (const mKey of Object.keys(config.showMissions)) {
          (config.showMissions as Record<string, boolean>)[mKey] = activeMis.has(mKey);
        }
      }

      // Restore Earth layers
      if (parsed.earth) {
        const e = parsed.earth;
        if (typeof e.cl === 'boolean') config.earthClouds = e.cl;
        if (typeof e.cs === 'boolean') config.earthCloudShadows = e.cs;
        if (typeof e.lc === 'boolean') config.earthLiveClouds = e.lc;
        if (typeof e.se === 'boolean') config.earthSeasons = e.se;
        if (typeof e.nl === 'boolean') config.earthNightLights = e.nl;
        if (typeof e.at === 'boolean') config.earthAtmosphere = e.at;
        if (typeof e.bo === 'boolean') config.earthBorders = e.bo;
        if (typeof e.sn === 'boolean') config.earthSubNations = e.sn;
        if (typeof e.di === 'boolean') config.earthDistricts = e.di;
        if (typeof e.fl === 'boolean') config.earthCapitalFlags = e.fl;
      }

      // Restore 17-world interior cutaways & layer labels
      if (Array.isArray(parsed.cut)) {
        clearAllCutaways();
        for (const bodyKey of parsed.cut) {
          if (typeof bodyKey === 'string') setCutawayActiveForBody(bodyKey, true);
        }
      }
      if (Array.isArray(parsed.ilbl)) {
        for (const bodyKey of parsed.ilbl) {
          if (typeof bodyKey === 'string') setInteriorLabelsVisibleForBody(bodyKey, true);
        }
      }

      // Restore per-body Surface Labels
      if (Array.isArray(parsed.slbl)) {
        config.showNomenclature = false;
        clearSurfaceLabelOverrides();
        for (const bodyKey of parsed.slbl) {
          if (typeof bodyKey === 'string') setSurfaceLabelsVisibleForBody(bodyKey, true);
        }
      }

      // Restore satellites, trails, constellations & legacy top-level fallbacks
      if (Array.isArray(parsed.sat)) {
        const activeSet = new Set(parsed.sat.map((b) => b.toLowerCase()));
        for (const bodyKey of ['earth', 'moon', 'mars', 'mercury', 'venus', 'ceres']) {
          setSpacecraftVisibleForBody(bodyKey, activeSet.has(bodyKey));
        }
      }
      if (typeof parsed.tr === 'boolean') config.showSpacecraftTrails = parsed.tr;
      if (typeof parsed.ec === 'boolean') {
        config.showEarthConstellations = parsed.ec;
      }
      if (typeof parsed.dso === 'boolean') config.showDeepSky = parsed.dso;
      if (typeof parsed.exo === 'boolean') config.showExoplanets = parsed.exo;
      if (typeof parsed.orb === 'boolean') config.showOrbits = parsed.orb;
      if (parsed.ecl === 'off' || parsed.ecl === 'realistic' || parsed.ecl === 'highlight') {
        config.eclipseShadowMode = parsed.ecl;
      }

      // Apply complete 3D scene refresh from Simulation before applying per-body overrides & camera pose
      this.deps.onShareStateRestored?.();
      if (parsed.bov) {
        this.applyBodyOverrides(parsed.bov);
      }

      updateEarthDisplay(this.deps.planets);
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));

      // Restore UI chrome (Cinema Mode, Flight-HUD visibility & open floating windows)
      if (parsed.ui) {
        if (typeof parsed.ui.hud === 'boolean') {
          this.setHudVisible(parsed.ui.hud);
        }
        if (typeof parsed.ui.cin === 'boolean' && parsed.ui.cin !== this.cinemaMode) {
          this.cinemaMode = parsed.ui.cin;
          document.body.classList.toggle('cinema-mode', this.cinemaMode);
          if (this.cinemaMode) this.setHelpOverlayVisible(false);
          this.syncHudState();
        }
        if (Array.isArray(parsed.ui.wins)) {
          window.dispatchEvent(
            new CustomEvent('whiterabbit:restore-ui-windows', {
              detail: { wins: parsed.ui.wins },
            })
          );
        }
      }

      if (parsed.f) {
        const target = this.findBodyByName(parsed.f);
        if (target) {
          focusOnObject(target, this.deps.camera, this.deps.controls);
          cancelFocusAnimation(this.deps.controls);
          if (parsed.st) {
            setStationaryFocus(true);
          }
        }
      }

      if (parsed.p && parsed.q) {
        const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
        const rel = new THREE.Vector3(parsed.p[0], parsed.p[1], parsed.p[2]);
        const pos = metrics ? metrics.bodyCenter.clone().add(rel) : rel;
        const quat = new THREE.Quaternion(
          parsed.q[0],
          parsed.q[1],
          parsed.q[2],
          parsed.q[3]
        ).normalize();
        const target = metrics
          ? metrics.bodyCenter
          : pos.clone().add(new THREE.Vector3(0, 0, -10).applyQuaternion(quat));
        this.deps.controls.setVirtualPose?.(pos, quat, target);
      }

      if (parsed.m && parsed.m !== 'orbit') {
        this.setMode(parsed.m, true);
      }
      showFocusNotification(parsed.f ? `Restored View: ${parsed.f}` : 'Restored Shared View');
    } catch {
      // Ignore malformed hashes gracefully
    }
  }

  private findBodyByName(name: string): FocusableObject | null {
    const low = name.toLowerCase();
    if (low === 'sun') {
      return { mesh: this.deps.sun, data: { name: 'Sun', radius: 4.65 } as CelestialBodyData, type: 'sun' };
    }
    for (const p of this.deps.planets) {
      if (p.data.name.toLowerCase() === low) {
        return { mesh: p.mesh, data: p.data, type: 'planet' };
      }
      for (const m of p.moons ?? []) {
        if (m.data.name.toLowerCase() === low) {
          return { mesh: m.mesh, data: m.data, type: 'moon' };
        }
      }
    }
    // Also resolve spacecraft orbiters, stations, spaceports & DSN complexes (ISS, Hubble, Madrid (DSN), etc.)
    for (const e of getSpacecraftFleetEntries()) {
      if (e.name.toLowerCase() === low || e.id.toLowerCase() === low) {
        return {
          mesh: e.mesh,
          data: {
            name: e.name,
            radius: Math.max(e.mesh.scale.x * 1.4, 2e-7) / Math.max(config.planetScale, 1e-6),
            requiresRealScale: e.requiresRealScale,
            isExoplanet: true,
          } as unknown as CelestialBodyData,
          type: 'planet',
        };
      }
    }
    return null;
  }

  toggleCinemaMode(): void {
    this.cinemaMode = !this.cinemaMode;
    document.body.classList.toggle('cinema-mode', this.cinemaMode);
    if (this.cinemaMode) {
      this.setHelpOverlayVisible(false);
      showFocusNotification('Cinema Mode — press H to restore UI');
    } else {
      showFocusNotification('UI Restored');
    }
    this.syncHudState();
  }

  toggleHelpOverlay(): void {
    this.setHelpOverlayVisible(!this.helpVisible);
  }

  setHelpOverlayVisible(visible: boolean): void {
    this.helpVisible = visible;
    if (this.helpOverlayEl) {
      this.helpOverlayEl.classList.toggle('visible', visible);
    }
  }

  isHudVisible(): boolean {
    return this.hudVisible;
  }

  setHudVisible(visible: boolean): void {
    this.hudVisible = visible;
    this.syncHudState();
    if (visible) {
      this.updateTelemetryThrottled(true);
    }
    window.dispatchEvent(
      new CustomEvent(FLIGHT_HUD_CHANGE_EVENT, { detail: { visible: this.hudVisible } })
    );
  }

  toggleHudVisible(): boolean {
    this.setHudVisible(!this.hudVisible);
    return this.hudVisible;
  }

  private initFreeFlySpeed(): void {
    const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
    if (metrics) {
      const refDist = Math.max(metrics.altitudeScene * 0.45, metrics.visualRadius * 0.003);
      this.freeFlySpeed = Math.max(1e-7, refDist);
      return;
    }
    const pos = this.getCamPos();
    const dist = Math.max(1, pos.distanceTo(this.deps.controls.target));
    this.freeFlySpeed = Math.max(0.05, dist * 0.35);
  }

  private getCamPos(): THREE.Vector3 {
    return this.deps.controls.getVirtualPosition
      ? this.deps.controls.getVirtualPosition()
      : this.deps.camera.position.clone();
  }

  private getCamQuat(): THREE.Quaternion {
    return this.deps.controls.getVirtualOrientation
      ? this.deps.controls.getVirtualOrientation()
      : this.deps.camera.quaternion.clone();
  }

  /**
   * Main per-frame update — called in Simulation.update(delta) right after updateFocusMode().
   */
  update(delta: number): void {
    const dt = Math.min(Math.max(delta, 0.0001), 0.1);

    // If user lost focus while in surface mode (e.g. object hidden), drop cleanly back to orbit
    if (this.mode === 'surface' && !getFocusedObject()) {
      this.setMode('orbit', true);
    }

    // 1. Active landing glide animation
    if (this.landingAnim) {
      this.updateLandingAnimation();
      this.updateTelemetryThrottled();
      return;
    }

    // 2. Active horizon/north alignment animation
    if (this.alignAnim) {
      this.updateAlignAnimation();
    }

    // 3. Mode-specific movement & orientation
    if (this.mode === 'freefly') {
      this.updateFreeFly(dt);
    } else if (this.mode === 'surface') {
      this.updateSurfaceMode(dt);
    } else {
      this.updateOrbitEnhancements(dt);
    }

    this.updateTelemetryThrottled();
  }

  private updateLandingAnimation(): void {
    const anim = this.landingAnim;
    const focused = getFocusedObject();
    if (!anim || !focused) {
      this.landingAnim = null;
      return;
    }
    const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
    if (!metrics) {
      this.landingAnim = null;
      return;
    }

    const elapsed = performance.now() - anim.startTime;
    const t = Math.min(1, elapsed / anim.duration);
    // Smooth quintic ease-in-out
    const eased = t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

    focused.mesh.updateWorldMatrix(true, false);
    focused.mesh.getWorldQuaternion(this.tmpQuatA);

    const targetNormal = anim.targetNormalLocal.clone().applyQuaternion(this.tmpQuatA).normalize();
    const targetHeading = anim.targetHeadingLocal.clone().applyQuaternion(this.tmpQuatA).normalize();
    // Keep heading strictly tangent to targetNormal
    targetHeading.addScaledVector(targetNormal, -targetHeading.dot(targetNormal)).normalize();

    const targetAltScene = Math.max(
      (35 / Math.max(metrics.meanRadiusMeters, 1)) * metrics.visualRadius,
      metrics.visualRadius * anim.targetAltRatio
    );
    const targetRadius = metrics.localSurfaceRadius + targetAltScene;

    // Spherically interpolate position so we curve gracefully around the globe without clipping!
    const startOffset = anim.startPos.clone().sub(metrics.bodyCenter);
    const startDist = Math.max(startOffset.length(), targetRadius);
    const startDir = startOffset.clone().divideScalar(Math.max(startDist, 1e-12));
    const curDir = startDir.clone().lerp(targetNormal, eased).normalize();
    // Exponential distance deceleration for dramatic landing feel
    const curDist = startDist * Math.pow(targetRadius / startDist, eased);
    const curPos = metrics.bodyCenter.clone().addScaledVector(curDir, curDist);

    // End quaternion: looking across horizon (+3.5° pitch) with targetNormal as up
    const lookDir = targetHeading
      .clone()
      .multiplyScalar(Math.cos(this.surfacePitch))
      .addScaledVector(targetNormal, Math.sin(this.surfacePitch))
      .normalize();
    const endQuat = buildQuaternionFromForwardUp(lookDir, targetNormal, new THREE.Quaternion());
    const curQuat = anim.startQuat.clone().slerp(endQuat, eased).normalize();

    const lookTarget = curPos.clone().addScaledVector(
      new THREE.Vector3(0, 0, -1).applyQuaternion(curQuat),
      Math.max(metrics.visualRadius * 0.2, 1e-4)
    );
    this.deps.controls.setVirtualPose?.(curPos, curQuat, lookTarget, curDir);

    if (t >= 1) {
      this.surfaceAltScene = targetAltScene;
      this.landingAnim = null;
    }
  }

  private updateAlignAnimation(): void {
    const anim = this.alignAnim;
    if (!anim) return;
    const t = Math.min(1, (performance.now() - anim.startTime) / anim.duration);
    const eased = 1 - Math.pow(1 - t, 3);

    if (anim.isSurface && anim.startYawVec && anim.endYawVec) {
      const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
      if (metrics) {
        const normal = metrics.surfaceNormal;
        const blendedHoriz = anim.startYawVec
          .clone()
          .lerp(anim.endYawVec, eased)
          .addScaledVector(normal, 0);
        blendedHoriz.addScaledVector(normal, -blendedHoriz.dot(normal));
        if (blendedHoriz.lengthSq() > 1e-10) {
          blendedHoriz.normalize();
          const pitch =
            (anim.startPitch ?? 0.06) + ((anim.endPitch ?? 0.06) - (anim.startPitch ?? 0.06)) * eased;
          this.surfacePitch = pitch;
          const lookDir = blendedHoriz
            .clone()
            .multiplyScalar(Math.cos(pitch))
            .addScaledVector(normal, Math.sin(pitch))
            .normalize();
          const q = buildQuaternionFromForwardUp(lookDir, normal, this.tmpQuatB);
          const pos = this.getCamPos();
          const tgt = pos.clone().addScaledVector(lookDir, Math.max(metrics.visualRadius * 0.2, 1e-4));
          this.deps.controls.setVirtualPose?.(pos, q, tgt, normal);
        }
      }
    } else {
      const curQuat = anim.startQuat.clone().slerp(anim.endQuat, eased).normalize();
      const pos = this.getCamPos();
      const target = this.deps.controls.getVirtualTarget
        ? this.deps.controls.getVirtualTarget()
        : this.deps.controls.target.clone();
      this.deps.controls.setVirtualPose?.(pos, curQuat, target);
    }

    if (t >= 1) {
      this.alignAnim = null;
    }
  }

  private updateOrbitEnhancements(dt: number): void {
    if (isFocusAnimating()) return;

    const fwdInput = (this.pressedKeys.has('KeyW') ? 1 : 0) - (this.pressedKeys.has('KeyS') ? 1 : 0);
    const yawInput = (this.pressedKeys.has('KeyA') ? 1 : 0) - (this.pressedKeys.has('KeyD') ? 1 : 0);
    const pitchInput = (this.pressedKeys.has('KeyR') ? 1 : 0) - (this.pressedKeys.has('KeyF') ? 1 : 0);
    const rollInput = (this.pressedKeys.has('KeyQ') ? 1 : 0) - (this.pressedKeys.has('KeyE') ? 1 : 0);

    const hasKeyInput = fwdInput !== 0 || yawInput !== 0 || pitchInput !== 0 || rollInput !== 0;

    // Check if user is actively dragging ArcballControls (state !== 0)
    const arcballState = (this.deps.controls as unknown as { _state?: number })._state ?? 0;
    const isArcballDragging = arcballState !== 0;

    // Sun / Terminator Lock: co-rotate camera smoothly with the changing Planet -> Sun angle
    if (this.sunLock) {
      const focused = getFocusedObject();
      const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
      if (!focused || !metrics || focused.type === 'sun' || focused.type === 'star') {
        this.sunLock = false;
        this.hasLastSunDir = false;
        this.syncHudState();
      } else {
        const sunScene = new THREE.Vector3();
        this.deps.sun.getWorldPosition(sunScene);
        const sunVirtual = this.deps.controls.localToWorld
          ? this.deps.controls.localToWorld(sunScene)
          : sunScene;
        const curSunDir = sunVirtual.sub(metrics.bodyCenter).normalize();
        if (this.hasLastSunDir) {
          const dot = Math.max(-1, Math.min(1, this.lastSunDirToFocused.dot(curSunDir)));
          if (dot < 0.99999999) {
            const deltaQ = new THREE.Quaternion().setFromUnitVectors(this.lastSunDirToFocused, curSunDir);
            this.deps.controls.rotateVirtualCameraAroundTarget?.(deltaQ, metrics.bodyCenter);
          }
        }
        this.lastSunDirToFocused.copy(curSunDir);
        this.hasLastSunDir = true;
      }
    }

    // North-Locked Turntable stabilizer: gently damp out roll drift whenever not rolling with Q/E
    if (this.turntableNorth && rollInput === 0 && !this.alignAnim) {
      const focused = getFocusedObject();
      const northWorld = new THREE.Vector3(0, 1, 0);
      if (focused && focused.type !== 'star' && focused.type !== 'probe') {
        focused.mesh.updateWorldMatrix(true, false);
        focused.mesh.getWorldQuaternion(this.tmpQuatA);
        northWorld.set(0, 1, 0).applyQuaternion(this.tmpQuatA).normalize();
      }
      const curQuat = this.getCamQuat();
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(curQuat).normalize();
      if (Math.abs(fwd.dot(northWorld)) < 0.985) {
        const desiredQ = buildQuaternionFromForwardUp(fwd, northWorld, this.tmpQuatB);
        if (curQuat.dot(desiredQ) < 0) {
          desiredQ.set(-desiredQ.x, -desiredQ.y, -desiredQ.z, -desiredQ.w);
        }
        const blend = isArcballDragging ? 1 - Math.exp(-6 * dt) : 1 - Math.exp(-10 * dt);
        curQuat.slerp(desiredQ, blend).normalize();
        const pos = this.getCamPos();
        const tgt = this.deps.controls.getVirtualTarget
          ? this.deps.controls.getVirtualTarget()
          : this.deps.controls.target.clone();
        this.deps.controls.setVirtualPose?.(pos, curQuat, tgt);
      }
    }

    if (!hasKeyInput && (!this.autoOrbit || isArcballDragging)) return;

    const speedMult = this.pressedKeys.has('ShiftLeft') || this.pressedKeys.has('ShiftRight')
      ? 3.0
      : this.pressedKeys.has('AltLeft') || this.pressedKeys.has('AltRight')
        ? 0.25
        : 1.0;

    const camPos = this.getCamPos();
    const camQuat = this.getCamQuat();
    const target = this.deps.controls.getVirtualTarget
      ? this.deps.controls.getVirtualTarget()
      : this.deps.controls.target.clone();

    const offset = this.tmpVecA.subVectors(camPos, target);
    let dist = offset.length();
    if (dist < 1e-12) return;

    const camRight = this.tmpVecB.set(1, 0, 0).applyQuaternion(camQuat).normalize();
    const camUp = this.tmpVecC.set(0, 1, 0).applyQuaternion(camQuat).normalize();

    // Scale angular speed smoothly near surfaces (respects focusMode's altitude-scaled rotateSpeed)
    const baseRotate = Math.max(0.002, Math.min(1.0, this.deps.controls.rotateSpeed ?? 0.5));
    const angularSpeed = 1.1 * baseRotate * speedMult;

    // Horizontal orbit (A/D or gentle Auto-Orbit)
    let yawAngle = yawInput * angularSpeed * dt;
    if (!hasKeyInput && this.autoOrbit && !isArcballDragging) {
      yawAngle = 0.11 * Math.max(0.15, baseRotate) * dt; // ~6 deg/sec cinematic orbit
    }

    const totalRot = this.tmpQuatA.identity();
    if (Math.abs(yawAngle) > 1e-8) {
      // In Auto-Orbit around a focused body, orbit cleanly around its rotational North pole if available
      const orbitAxis =
        !hasKeyInput && this.autoOrbit && getFocusedObject()
          ? new THREE.Vector3(0, 1, 0)
              .applyQuaternion(
                getFocusedObject()!.mesh.getWorldQuaternion(new THREE.Quaternion())
              )
              .normalize()
          : camUp;
      this.tmpQuatB.setFromAxisAngle(orbitAxis, yawAngle);
      totalRot.premultiply(this.tmpQuatB);
    }

    if (pitchInput !== 0) {
      this.tmpQuatB.setFromAxisAngle(camRight, -pitchInput * angularSpeed * dt);
      totalRot.premultiply(this.tmpQuatB);
    }

    offset.applyQuaternion(totalRot);
    camQuat.premultiply(totalRot).normalize();

    // Roll camera around its forward axis (Q/E)
    if (rollInput !== 0) {
      const updatedFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camQuat).normalize();
      this.tmpQuatB.setFromAxisAngle(updatedFwd, -rollInput * 1.15 * speedMult * dt);
      camQuat.premultiply(this.tmpQuatB).normalize();
    }

    // Zoom in/out along view ray (W/S)
    if (fwdInput !== 0) {
      const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
      const minDist = Math.max(this.deps.controls.minDistance ?? 0, 1e-10);
      if (metrics && dist < metrics.visualRadius * 3) {
        // Altitude-proportional zoom near planetary surface
        const alt = Math.max(dist - minDist, metrics.visualRadius * 0.00015);
        const step = alt * 1.35 * speedMult * dt * fwdInput;
        dist = Math.max(minDist, dist - step);
      } else {
        const factor = Math.exp(-fwdInput * 1.25 * speedMult * dt);
        dist = Math.max(minDist, dist * factor);
      }
      offset.normalize().multiplyScalar(dist);
    }

    // Reconstruct position & sync cleanly to ArcballControls
    const newPos = target.clone().add(offset);
    // Keep camera looking along camQuat (which already tracks target cleanly)
    const newUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camQuat).normalize();
    if (hasKeyInput) {
      this.deps.controls.resetMomentum?.();
    }
    this.deps.controls.setVirtualPose?.(newPos, camQuat, target, newUp);
  }

  private updateFreeFly(dt: number): void {
    const pos = this.getCamPos();
    const quat = this.getCamQuat();

    const speedMult = this.pressedKeys.has('ShiftLeft') || this.pressedKeys.has('ShiftRight')
      ? 4.0
      : this.pressedKeys.has('AltLeft') || this.pressedKeys.has('AltRight')
        ? 0.2
        : 1.0;

    // 1. Apply damped mouse yaw/pitch & Q/E roll
    const rollInput = (this.pressedKeys.has('KeyQ') ? 1 : 0) - (this.pressedKeys.has('KeyE') ? 1 : 0);
    const angDamp = Math.exp(-14 * dt);
    this.freeFlyAngVel.multiplyScalar(angDamp);

    if (Math.abs(this.freeFlyAngVel.x) > 1e-6 || Math.abs(this.freeFlyAngVel.y) > 1e-6 || rollInput !== 0) {
      const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(quat).normalize();
      const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(quat).normalize();
      const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(quat).normalize();

      if (Math.abs(this.freeFlyAngVel.x) > 1e-6) {
        this.tmpQuatA.setFromAxisAngle(camUp, this.freeFlyAngVel.x * dt);
        quat.premultiply(this.tmpQuatA);
      }
      if (Math.abs(this.freeFlyAngVel.y) > 1e-6) {
        this.tmpQuatA.setFromAxisAngle(camRight, this.freeFlyAngVel.y * dt);
        quat.premultiply(this.tmpQuatA);
      }
      if (rollInput !== 0) {
        this.tmpQuatA.setFromAxisAngle(camFwd, -rollInput * 1.3 * speedMult * dt);
        quat.premultiply(this.tmpQuatA);
      }
      quat.normalize();
    }

    // 2. Apply damped 6-DOF linear thrust
    const fwdIn = (this.pressedKeys.has('KeyW') ? 1 : 0) - (this.pressedKeys.has('KeyS') ? 1 : 0);
    const rightIn = (this.pressedKeys.has('KeyD') ? 1 : 0) - (this.pressedKeys.has('KeyA') ? 1 : 0);
    const upIn = (this.pressedKeys.has('KeyR') ? 1 : 0) - (this.pressedKeys.has('KeyF') ? 1 : 0);

    const camFwd = this.tmpVecA.set(0, 0, -1).applyQuaternion(quat).normalize();
    const camRight = this.tmpVecB.set(1, 0, 0).applyQuaternion(quat).normalize();
    const camUp = this.tmpVecC.set(0, 1, 0).applyQuaternion(quat).normalize();

    const targetVel = this.tmpVecD.set(0, 0, 0);
    if (fwdIn !== 0 || rightIn !== 0 || upIn !== 0) {
      targetVel
        .addScaledVector(camFwd, fwdIn)
        .addScaledVector(camRight, rightIn)
        .addScaledVector(camUp, upIn);
      if (targetVel.lengthSq() > 1) targetVel.normalize();
      targetVel.multiplyScalar(this.freeFlySpeed * speedMult);
    }

    const linLerp = 1 - Math.exp(-10 * dt);
    this.freeFlyVelocity.lerp(targetVel, linLerp);

    if (this.freeFlyVelocity.lengthSq() > 1e-24) {
      pos.addScaledVector(this.freeFlyVelocity, dt);

      // Gentle collision clamp if focused on a solid body so you don't clip underground
      const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
      if (metrics) {
        const minR = metrics.localSurfaceRadius + (20 / Math.max(metrics.meanRadiusMeters, 1)) * metrics.visualRadius;
        const rel = pos.clone().sub(metrics.bodyCenter);
        const d = rel.length();
        if (d < minR && d > 1e-12) {
          pos.copy(metrics.bodyCenter).addScaledVector(rel.divideScalar(d), minR);
        }
      }
    }

    const lookTarget = pos.clone().addScaledVector(camFwd, Math.max(1e-4, this.freeFlySpeed * 2.0));
    this.deps.controls.setVirtualPose?.(pos, quat, lookTarget, camUp);
  }

  private updateSurfaceMode(dt: number): void {
    const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
    if (!metrics) return;

    const speedMult = this.pressedKeys.has('ShiftLeft') || this.pressedKeys.has('ShiftRight')
      ? 4.0
      : this.pressedKeys.has('AltLeft') || this.pressedKeys.has('AltRight')
        ? 0.2
        : 1.0;

    const camPos = this.getCamPos();
    const camQuat = this.getCamQuat();
    let normal = metrics.surfaceNormal.clone();

    // Extract current horizontal tangent heading from the co-rotated camera orientation
    const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camQuat).normalize();
    let horizFwd = camFwd.clone().addScaledVector(normal, -camFwd.dot(normal));
    if (horizFwd.lengthSq() < 1e-8) {
      // Looking nearly straight up/down: derive horizontal direction from camera's right vector
      const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camQuat);
      horizFwd = new THREE.Vector3().crossVectors(normal, camRight);
    }
    horizFwd.normalize();

    // 1. Smooth mouse look-around (yaw around local normal, pitch clamped to horizon envelope)
    const angDamp = Math.exp(-15 * dt);
    this.surfaceYawVel *= angDamp;
    this.surfacePitchVel *= angDamp;

    if (Math.abs(this.surfaceYawVel) > 1e-6) {
      horizFwd.applyAxisAngle(normal, this.surfaceYawVel * dt).normalize();
    }
    if (Math.abs(this.surfacePitchVel) > 1e-6) {
      this.surfacePitch = Math.max(
        -1.36, // -78° down into craters
        Math.min(1.55, this.surfacePitch + this.surfacePitchVel * dt) // +88.8° up to zenith
      );
    }

    // 1b. Smooth optical telescope / eyepiece FOV damping (0.35° .. 85°)
    if (this.deps.camera instanceof THREE.PerspectiveCamera) {
      const curFov = this.deps.camera.fov;
      if (Math.abs(this.surfaceTargetFov - curFov) > 0.002) {
        const fovLerp = 1 - Math.exp(-14 * dt);
        this.applyCameraFov(curFov + (this.surfaceTargetFov - curFov) * fovLerp);
      }
    }

    // 2. Altitude control (R = climb, F = descend)
    const altIn = (this.pressedKeys.has('KeyR') ? 1 : 0) - (this.pressedKeys.has('KeyF') ? 1 : 0);
    const minClearanceScene = Math.max(
      (25 / Math.max(metrics.meanRadiusMeters, 1)) * metrics.visualRadius,
      metrics.visualRadius * 1e-5
    );
    const maxAltScene = metrics.visualRadius * 0.85;
    if (altIn !== 0) {
      this.surfaceAltScene *= Math.exp(altIn * 1.45 * speedMult * dt);
    }
    this.surfaceAltScene = Math.max(minClearanceScene, Math.min(maxAltScene, this.surfaceAltScene));

    // 3. Tangential surface gliding (WASD) — follows spherical curvature & real S2 terrain!
    const fwdIn = (this.pressedKeys.has('KeyW') ? 1 : 0) - (this.pressedKeys.has('KeyS') ? 1 : 0);
    const rightIn = (this.pressedKeys.has('KeyD') ? 1 : 0) - (this.pressedKeys.has('KeyA') ? 1 : 0);

    const glideSpeed = Math.max(this.surfaceAltScene * 1.15, metrics.visualRadius * 0.00025) * speedMult;
    const targetGlideFwd = fwdIn * glideSpeed;
    const targetGlideRight = rightIn * glideSpeed;
    const glideLerp = 1 - Math.exp(-10 * dt);
    this.surfaceGlideVel.x += (targetGlideFwd - this.surfaceGlideVel.x) * glideLerp;
    this.surfaceGlideVel.y += (targetGlideRight - this.surfaceGlideVel.y) * glideLerp;

    const horizRight = new THREE.Vector3().crossVectors(horizFwd, normal).normalize();
    const newPos = camPos.clone();

    if (this.surfaceGlideVel.lengthSq() > 1e-24) {
      const tangentStep = horizFwd
        .clone()
        .multiplyScalar(this.surfaceGlideVel.x * dt)
        .addScaledVector(horizRight, this.surfaceGlideVel.y * dt);

      const currentRadius = metrics.localSurfaceRadius + this.surfaceAltScene;
      const movedOffset = normal.clone().multiplyScalar(currentRadius).add(tangentStep);
      const newNormal = movedOffset.clone().normalize();

      // Parallel-transport horizFwd smoothly from old normal -> newNormal
      const transportQuat = new THREE.Quaternion().setFromUnitVectors(normal, newNormal);
      horizFwd.applyQuaternion(transportQuat).normalize();
      normal = newNormal;
    }

    // Re-clamp cleanly to real local S2 terrain height + target hover altitude
    const finalRadius = metrics.localSurfaceRadius + this.surfaceAltScene;
    newPos.copy(metrics.bodyCenter).addScaledVector(normal, finalRadius);

    // 4. Reconstruct horizon-locked camera orientation
    const lookDir = horizFwd
      .clone()
      .multiplyScalar(Math.cos(this.surfacePitch))
      .addScaledVector(normal, Math.sin(this.surfacePitch))
      .normalize();

    const newQuat = buildQuaternionFromForwardUp(lookDir, normal, this.tmpQuatB);
    const lookTarget = newPos.clone().addScaledVector(lookDir, Math.max(metrics.visualRadius * 0.2, 1e-4));
    this.deps.controls.setVirtualPose?.(newPos, newQuat, lookTarget, normal);

    // Tighten near-plane dynamically ONLY on very close approaches (< 1e-4 scene units)
    if (this.deps.camera instanceof THREE.PerspectiveCamera) {
      const targetNear =
        this.surfaceAltScene > 0 && this.surfaceAltScene < 1e-4
          ? Math.max(1e-11, this.surfaceAltScene * 0.08)
          : 1e-7;
      if (Math.abs(this.deps.camera.near - targetNear) > targetNear * 0.25) {
        this.deps.camera.near = targetNear;
        this.deps.camera.updateProjectionMatrix();
      }
    }
  }

  private adjustSimSpeed(direction: 'faster' | 'slower' | 'togglePause' | 'reverse'): void {
    const cur = config.simulationSpeed;
    if (direction === 'togglePause') {
      if (cur !== 0) {
        this.lastNonZeroSimSpeed = cur;
        config.simulationSpeed = 0;
        showFocusNotification('Time Paused');
      } else {
        config.simulationSpeed = this.lastNonZeroSimSpeed || 1;
        showFocusNotification(`Time Resumed (${this.formatSimSpeed(config.simulationSpeed)})`);
      }
      return;
    }
    if (direction === 'reverse') {
      config.simulationSpeed = cur === 0 ? -1 : -cur;
      showFocusNotification(`Time Reversed (${this.formatSimSpeed(config.simulationSpeed)})`);
      return;
    }
    if (direction === 'faster') {
      if (cur === 0) {
        config.simulationSpeed = 1;
      } else {
        const sign = Math.sign(cur);
        const mag = Math.log10(Math.abs(cur));
        const nextMag = Math.min(10, Math.floor(mag + 1e-6) + 1);
        config.simulationSpeed = sign * 10 ** nextMag;
      }
      showFocusNotification(`Time Speed: ${this.formatSimSpeed(config.simulationSpeed)}`);
    } else {
      if (cur === 0) {
        config.simulationSpeed = -1;
      } else {
        const sign = Math.sign(cur);
        const mag = Math.log10(Math.abs(cur));
        const nextMag = Math.ceil(mag - 1e-6) - 1;
        config.simulationSpeed = nextMag < 0 ? 0 : sign * 10 ** nextMag;
      }
      showFocusNotification(
        config.simulationSpeed === 0
          ? 'Time Paused'
          : `Time Speed: ${this.formatSimSpeed(config.simulationSpeed)}`
      );
    }
  }

  private formatSimSpeed(speed: number): string {
    if (speed === 0) return 'PAUSED';
    const sign = speed < 0 ? '-' : '';
    const abs = Math.abs(speed);
    if (abs >= 1e9) return `${sign}${Math.round(abs / 1e9)}b×`;
    if (abs >= 1e6) return `${sign}${Math.round(abs / 1e6)}m×`;
    if (abs >= 1000) return `${sign}${Math.round(abs).toLocaleString('en-US')}×`;
    return `${sign}${abs}×`;
  }

  private quickFocusBody(digit: number): void {
    const name = QUICK_PLANET_NAMES[digit];
    if (!name) return;

    if (this.mode === 'surface') {
      this.setMode('orbit', true);
    }

    if (name === 'Sun') {
      focusOnObject(
        { mesh: this.deps.sun, data: { name: 'Sun', radius: 4.65 } as CelestialBodyData, type: 'sun' },
        this.deps.camera,
        this.deps.controls
      );
      return;
    }

    if (name === 'Moon') {
      const earth = this.deps.planets.find((p) => p.data.name === 'Earth');
      const moon = earth?.moons?.find((m) => m.data.name === 'Moon');
      if (moon) {
        focusOnObject(
          { mesh: moon.mesh, data: moon.data, type: 'moon' },
          this.deps.camera,
          this.deps.controls
        );
      }
      return;
    }

    const planet = this.deps.planets.find((p) => p.data.name === name);
    if (planet) {
      focusOnObject(
        { mesh: planet.mesh, data: planet.data, type: 'planet' },
        this.deps.camera,
        this.deps.controls
      );
    }
  }

  /**
   * Smart Hybrid Zoom-to-Cursor (active when zooming IN via mouse wheel in Orbit mode):
   * - Focused on a planet/moon/sun: analytical ray-sphere hit test against the focused globe.
   *   If the cursor is over the surface, smoothly slerps the orbit camera around the body center
   *   toward the surface point under the cursor (Google-Earth feel without ever losing focus).
   *   If the cursor is in empty space beside the body, keeps classic center zoom.
   * - Free Solar System / Interstellar Orbit (no focused body): gently translates both camera
   *   and orbit target toward the cursor ray on the view-perpendicular target plane.
   */
  private applyOrbitZoomToCursor(e: WheelEvent): void {
    if (!zoomToCursorEnabled || e.deltaY >= 0) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;

    const { camera, controls, domElement } = this.deps;
    if (!controls.enabled || isFocusAnimating()) return;

    const rawDelta = Math.abs(e.deltaY);
    if (rawDelta < 1e-4) return;
    const pixelDelta =
      e.deltaMode === 1 ? rawDelta * 28 : e.deltaMode === 2 ? rawDelta * 300 : rawDelta;
    const notches = THREE.MathUtils.clamp(pixelDelta / 100, 0.05, 2.5);
    const blend = Math.min(0.28, notches * 0.14);

    const rect = domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    if (Math.abs(ndcX) > 1.05 || Math.abs(ndcY) > 1.05) return;

    camera.updateMatrixWorld();
    const rayDir = new THREE.Vector3(ndcX, ndcY, 0.5)
      .unproject(camera)
      .sub(camera.position)
      .normalize();
    if (!Number.isFinite(rayDir.x) || rayDir.lengthSq() < 0.5) return;

    const focused = getFocusedObject();
    if (focused) {
      const metrics = getFocusedSurfaceMetrics(camera, controls);
      if (!metrics || !controls.rotateVirtualCameraAroundTarget) return;

      const camPos = controls.getVirtualPosition
        ? controls.getVirtualPosition()
        : camera.position.clone();
      const bodyCenter = metrics.bodyCenter;
      const radius = Math.max(metrics.localSurfaceRadius, metrics.visualRadius, 1e-12);

      const oc = camPos.clone().sub(bodyCenter);
      const distSq = oc.lengthSq();
      if (distSq <= radius * radius * 1.0001) return;

      const b = oc.dot(rayDir);
      const c = distSq - radius * radius;
      const disc = b * b - c;
      if (disc < 0) return; // Cursor in empty space beside planet -> classic center zoom

      const t = -b - Math.sqrt(disc);
      if (t <= 0) return;

      const hitPoint = camPos.clone().addScaledVector(rayDir, t);
      const curDir = oc.clone().normalize();
      const hitDir = hitPoint.sub(bodyCenter).normalize();
      const dot = THREE.MathUtils.clamp(curDir.dot(hitDir), -1, 1);
      if (dot > 0.999999) return;

      const fullQuat = new THREE.Quaternion().setFromUnitVectors(curDir, hitDir);
      const stepQuat = new THREE.Quaternion().slerp(fullQuat, blend);
      controls.rotateVirtualCameraAroundTarget(stepQuat, bodyCenter);
      return;
    }

    // Free Solar System / Star System Orbit (no focused object)
    if (controls.enablePan === false || !controls.offsetVirtualCamera) return;

    const camPos = controls.getVirtualPosition
      ? controls.getVirtualPosition()
      : camera.position.clone();
    const camQuat = controls.getVirtualOrientation
      ? controls.getVirtualOrientation()
      : camera.quaternion.clone();
    const target = controls.getVirtualTarget
      ? controls.getVirtualTarget()
      : controls.target.clone();
    const toTarget = target.clone().sub(camPos);
    const dist = toTarget.length();
    if (dist <= 1e-9 || !Number.isFinite(dist)) return;

    // Protect galactic / interstellar return: beyond 100 AU (outer Kuiper Belt), keep pure
    // center zoom so zooming back in from the Milky Way or extragalactic space ALWAYS lands
    // cleanly back on the Sun & Solar System instead of drifting thousands of light-years off!
    const SOLAR_FULL_DIST = 50 * AU_TO_SCENE;
    const SOLAR_MAX_DIST = 100 * AU_TO_SCENE;
    if (dist >= SOLAR_MAX_DIST) return;
    const solarFade =
      dist <= SOLAR_FULL_DIST
        ? 1
        : 1 - (dist - SOLAR_FULL_DIST) / (SOLAR_MAX_DIST - SOLAR_FULL_DIST);

    const camForward = new THREE.Vector3(0, 0, -1).applyQuaternion(camQuat).normalize();
    const denom = rayDir.dot(camForward);
    if (denom <= 0.08) return;

    const tPlane = toTarget.dot(camForward) / denom;
    if (tPlane <= 0 || !Number.isFinite(tPlane)) return;

    const planeHit = camPos.clone().addScaledVector(rayDir, tPlane);
    const delta = planeHit.sub(target).multiplyScalar(blend * 0.65 * solarFade);
    const maxStep = dist * 0.35;
    if (delta.length() > maxStep) {
      delta.setLength(maxStep);
    }
    if (delta.lengthSq() > 1e-18) {
      controls.offsetVirtualCamera(delta);
    }
  }

  private bindEvents(): void {
    const dom = this.deps.domElement;

    // --- Pointer look / drag in Free-Fly & Surface modes ---
    dom.addEventListener('pointerdown', (e: PointerEvent) => {
      if (this.mode === 'orbit') {
        // Cancel north align if user grabs camera manually
        this.alignAnim = null;
        return;
      }
      if (e.button !== 0 && e.button !== 2) return;
      this.landingAnim = null;
      this.alignAnim = null;
      this.isPointerDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    });

    window.addEventListener('pointermove', (e: PointerEvent) => {
      if (!this.isPointerDragging || this.mode === 'orbit') return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      const sensitivity = this.mode === 'surface' ? 0.042 : 0.038;
      if (this.mode === 'surface') {
        // Natural look-around scaled by optical eyepiece FOV so 1° telescope panning is micro-precise!
        const curFov =
          this.deps.camera instanceof THREE.PerspectiveCamera ? this.deps.camera.fov : 60;
        const fovScale = THREE.MathUtils.clamp(curFov / 60, 0.012, 1.4);
        this.surfaceYawVel += dx * sensitivity * fovScale;
        this.surfacePitchVel += dy * sensitivity * fovScale;
      } else if (this.mode === 'freefly') {
        this.freeFlyAngVel.x += dx * sensitivity;
        this.freeFlyAngVel.y += dy * sensitivity;
      }
    });

    window.addEventListener('pointerup', () => {
      this.isPointerDragging = false;
    });

    dom.addEventListener('contextmenu', (e: MouseEvent) => {
      if (this.mode !== 'orbit') {
        e.preventDefault();
      }
    });

    // --- Wheel in Orbit (Smart Hybrid Zoom-to-Cursor), Free-Fly (cruise speed) & Surface (altitude) ---
    dom.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        if (this.mode === 'orbit') {
          this.applyOrbitZoomToCursor(e);
          return;
        }
        e.preventDefault();
        e.stopPropagation();

        const dir = Math.sign(e.deltaY);
        if (dir === 0) return;

        if (this.mode === 'freefly') {
          const factor = dir < 0 ? 1.32 : 1 / 1.32;
          this.freeFlySpeed = Math.max(1e-8, Math.min(5e11, this.freeFlySpeed * factor));
          this.updateTelemetryThrottled(true);
        } else if (this.mode === 'surface') {
          this.landingAnim = null;
          if (e.altKey) {
            // Alt + Wheel adjusts hover altitude (in addition to R / F keys)
            const factor = dir > 0 ? 1.24 : 1 / 1.24;
            this.surfaceAltScene *= factor;
          } else {
            // Stellarium-style optical eyepiece / telescope zoom (FOV 115° wide down to 0.35°!)
            const factor = dir > 0 ? 1.16 : 1 / 1.16;
            this.surfaceTargetFov = THREE.MathUtils.clamp(this.surfaceTargetFov * factor, 0.35, 115);
          }
          this.updateTelemetryThrottled(true);
        }
      },
      { passive: false }
    );

    // --- Global Keyboard Controls ---
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      if (isEditableTarget(e.target)) return;

      const code = e.code;

      // Movement hold keys
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'KeyQ' ||
        code === 'KeyE' ||
        code === 'KeyR' ||
        code === 'KeyF' ||
        code === 'ShiftLeft' ||
        code === 'ShiftRight' ||
        code === 'AltLeft' ||
        code === 'AltRight'
      ) {
        this.pressedKeys.add(code);
        if (this.landingAnim && code !== 'ShiftLeft' && code !== 'ShiftRight') {
          this.landingAnim = null;
        }
        if (this.autoOrbit && (code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD')) {
          this.autoOrbit = false;
          this.syncHudState();
        }
        return;
      }

      if (e.repeat) return;

      // Escape priority: Help Overlay -> Cinema Mode -> Surface/Free-Fly -> (let focusMode handle Focus Exit)
      if (e.key === 'Escape') {
        if (this.helpVisible) {
          e.preventDefault();
          this.setHelpOverlayVisible(false);
          return;
        }
        if (this.cinemaMode) {
          e.preventDefault();
          this.toggleCinemaMode();
          return;
        }
        if (this.mode !== 'orbit') {
          e.preventDefault();
          this.setMode('orbit');
          return;
        }
        return;
      }

      // ? or F1 -> Help Overlay
      if (e.key === '?' || e.key === 'F1') {
        e.preventDefault();
        this.toggleHelpOverlay();
        return;
      }

      // H -> Cinema Mode
      if (code === 'KeyH') {
        e.preventDefault();
        this.toggleCinemaMode();
        return;
      }

      // N -> Align North / Level Horizon
      if (code === 'KeyN') {
        e.preventDefault();
        this.alignNorth();
        return;
      }

      // C -> Cycle Camera Mode (Orbit -> Free-Fly -> Surface -> Orbit)
      if (code === 'KeyC') {
        e.preventDefault();
        const next: CameraMode =
          this.mode === 'orbit' ? 'freefly' : this.mode === 'freefly' ? 'surface' : 'orbit';
        this.setMode(next);
        return;
      }

      // O -> Auto-Orbit
      if (code === 'KeyO') {
        e.preventDefault();
        this.toggleAutoOrbit();
        return;
      }

      // T -> Sun / Terminator Lock
      if (code === 'KeyT') {
        e.preventDefault();
        this.toggleSunLock();
        return;
      }

      // U -> North-Locked Turntable Orbit
      if (code === 'KeyU') {
        e.preventDefault();
        this.toggleTurntableNorth();
        return;
      }

      // B -> Copy Shareable View Link
      if (code === 'KeyB') {
        e.preventDefault();
        this.copyShareableViewLink();
        return;
      }

      // G -> Toggle Geostationary / Stationary Lock
      if (code === 'KeyG') {
        const focused = getFocusedObject();
        if (focused && (focused.type === 'planet' || focused.type === 'moon' || focused.type === 'sun')) {
          e.preventDefault();
          setStationaryFocus(!isStationaryFocusActive(focused.mesh));
        }
        return;
      }

      // Space -> Pause / Resume simulation time
      if (code === 'Space') {
        e.preventDefault();
        this.adjustSimSpeed('togglePause');
        return;
      }

      // Time speed shortcuts: + / = / . (faster), - / , (slower), Backspace (reverse)
      if (e.key === '+' || e.key === '=' || e.key === '.') {
        e.preventDefault();
        this.adjustSimSpeed('faster');
        return;
      }
      if (e.key === '-' || e.key === ',') {
        e.preventDefault();
        this.adjustSimSpeed('slower');
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        this.adjustSimSpeed('reverse');
        return;
      }

      // 0-9 -> Quick focus jump (Sun, Mercury..Neptune, Moon)
      if (/^Digit[0-9]$/.test(code)) {
        const digit = Number(code.replace('Digit', ''));
        e.preventDefault();
        this.quickFocusBody(digit);
      }
    });

    window.addEventListener('keyup', (e: KeyboardEvent) => {
      this.pressedKeys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.pressedKeys.clear();
      this.isPointerDragging = false;
    });

    window.addEventListener(FOCUS_CHANGE_EVENT, () => {
      if (!this.isEnteringSurface && this.mode === 'surface') {
        const focused = getFocusedObject();
        if (!focused || focused.mesh !== this.surfaceTargetMesh) {
          this.landingAnim = null;
          this.surfaceTargetMesh = null;
          this.mode = 'orbit';
          setExternalControlsOverride(false);
          this.emitModeChange();
          return;
        }
      }
      this.syncHudState();
      this.updateTelemetryThrottled(true);
    });

    // If user clicks Reset Home View externally, return cleanly to Orbit Mode
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Home' && !isEditableTarget(e.target) && this.mode !== 'orbit') {
        this.setMode('orbit', true);
      }
    });
  }

  private createHud(): void {
    const hud = document.createElement('div');
    hud.className = 'flight-hud';
    hud.setAttribute('aria-label', 'Camera Navigation Controls');

    const modesGroup = document.createElement('div');
    modesGroup.className = 'flight-hud-modes';

    const modes: Array<{ id: CameraMode; label: string; title: string }> = [
      { id: 'orbit', label: 'Orbit', title: 'Orbit Camera (Arcball + WASD glide · C to cycle)' },
      { id: 'freefly', label: 'Free-Fly', title: '6-DOF Free-Fly Spaceship Mode (WASD + Drag · Wheel = Speed)' },
      { id: 'surface', label: 'Surface', title: 'Land & Look Around over 3D S2 Terrain (Drag = Look · WASD = Glide)' },
    ];

    for (const m of modes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'flight-hud-mode-btn';
      btn.textContent = m.label;
      btn.title = m.title;
      btn.dataset.mode = m.id;
      btn.onclick = () => {
        btn.blur();
        this.setMode(m.id);
      };
      modesGroup.appendChild(btn);
      this.hudModeBtns.set(m.id, btn);
    }

    const divider1 = document.createElement('span');
    divider1.className = 'flight-hud-divider';

    const telemetry = document.createElement('span');
    telemetry.className = 'flight-hud-telemetry';
    telemetry.textContent = 'Solar System';
    this.hudTelemetryEl = telemetry;

    const divider2 = document.createElement('span');
    divider2.className = 'flight-hud-divider';

    const actions = document.createElement('div');
    actions.className = 'flight-hud-actions';

    const makeIconBtn = (label: string, title: string, onClick: () => void): HTMLButtonElement => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'flight-hud-icon-btn';
      b.textContent = label;
      b.title = title;
      b.onclick = () => {
        b.blur();
        onClick();
      };
      return b;
    };

    const northBtn = makeIconBtn('N', 'Align North / Level Horizon (N)', () => this.alignNorth());
    const turntableBtn = makeIconBtn('⊥', 'North-Locked Turntable Orbit (U)', () => this.toggleTurntableNorth());
    const sunLockBtn = makeIconBtn('☀', 'Sun / Terminator Lock (T)', () => this.toggleSunLock());
    const autoBtn = makeIconBtn('↻', 'Toggle Cinematic Auto-Orbit (O)', () => this.toggleAutoOrbit());
    const shareBtn = makeIconBtn('🔗', 'Copy Shareable View Link (B)', () => this.copyShareableViewLink());
    const cinemaBtn = makeIconBtn('🎬', 'Cinema Mode / Hide UI (H)', () => this.toggleCinemaMode());
    const helpBtn = makeIconBtn('?', 'Keyboard & Mouse Controls (?)', () => this.toggleHelpOverlay());

    this.hudTurntableBtn = turntableBtn;
    this.hudSunLockBtn = sunLockBtn;
    this.hudAutoOrbitBtn = autoBtn;
    actions.append(northBtn, turntableBtn, sunLockBtn, autoBtn, shareBtn, cinemaBtn, helpBtn);

    hud.append(modesGroup, divider1, telemetry, divider2, actions);
    document.body.appendChild(hud);
    this.hudEl = hud;

    // Subtle floating restore pill visible only in Cinema Mode
    const cinemaExit = document.createElement('button');
    cinemaExit.type = 'button';
    cinemaExit.className = 'cinema-restore-pill';
    cinemaExit.textContent = 'Exit Cinema (H)';
    cinemaExit.onclick = () => this.toggleCinemaMode();
    document.body.appendChild(cinemaExit);
    this.hudCinemaExitBtn = cinemaExit;
  }

  private createHelpOverlay(): void {
    const overlay = document.createElement('div');
    overlay.className = 'controls-help-overlay';
    overlay.innerHTML = `
      <div class="controls-help-card" role="dialog" aria-label="Navigation Controls">
        <div class="controls-help-header">
          <div class="controls-help-title">Navigation &amp; Controls</div>
          <button type="button" class="controls-help-close" title="Close (Esc)">×</button>
        </div>
        <div class="controls-help-grid">
          <div class="controls-help-section">
            <div class="controls-help-section-title">Camera Modes</div>
            <div class="controls-help-row"><kbd>C</kbd><span>Cycle Orbit / Free-Fly / Surface</span></div>
            <div class="controls-help-row"><kbd>N</kbd><span>Align North Pole / Level Horizon</span></div>
            <div class="controls-help-row"><kbd>U</kbd><span>North-Locked Turntable Orbit</span></div>
            <div class="controls-help-row"><kbd>T</kbd><span>Sun / Terminator Lock</span></div>
            <div class="controls-help-row"><kbd>O</kbd><span>Toggle Cinematic Auto-Orbit</span></div>
            <div class="controls-help-row"><kbd>B</kbd><span>Copy Shareable View Link</span></div>
            <div class="controls-help-row"><kbd>G</kbd><span>Toggle Geostationary / Stationary Lock</span></div>
            <div class="controls-help-row"><kbd>Home</kbd><span>Reset Solar System Overview</span></div>
            <div class="controls-help-row"><kbd>Esc</kbd><span>Exit Mode / Exit Focus</span></div>
          </div>
          <div class="controls-help-section">
            <div class="controls-help-section-title">Flight &amp; Movement</div>
            <div class="controls-help-row"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>Zoom / Orbit Glide / Fly / Surface Glide</span></div>
            <div class="controls-help-row"><kbd>R</kbd> / <kbd>F</kbd><span>Pitch / Climb / Descend</span></div>
            <div class="controls-help-row"><kbd>Q</kbd> / <kbd>E</kbd><span>Roll Camera Left / Right</span></div>
            <div class="controls-help-row"><kbd>Shift</kbd> / <kbd>Alt</kbd><span>Boost (3–4×) / Fine Precision</span></div>
            <div class="controls-help-row"><kbd>Wheel</kbd><span>Zoom · Free-Fly Speed · Surface Alt</span></div>
            <div class="controls-help-row"><kbd>2× Click</kbd><span>Focus Celestial Body</span></div>
          </div>
          <div class="controls-help-section">
            <div class="controls-help-section-title">Time &amp; Interface</div>
            <div class="controls-help-row"><kbd>Space</kbd><span>Pause / Resume Time</span></div>
            <div class="controls-help-row"><kbd>+</kbd> / <kbd>-</kbd><span>Faster / Slower Simulation</span></div>
            <div class="controls-help-row"><kbd>⌫</kbd><span>Reverse Time Direction</span></div>
            <div class="controls-help-row"><kbd>H</kbd><span>Cinema Mode (Hide / Restore UI)</span></div>
            <div class="controls-help-row"><kbd>?</kbd><span>Toggle This Controls Guide</span></div>
          </div>
          <div class="controls-help-section">
            <div class="controls-help-section-title">Quick Focus Jumps</div>
            <div class="controls-help-row"><kbd>0</kbd><span>Sun</span></div>
            <div class="controls-help-row"><kbd>1</kbd>–<kbd>4</kbd><span>Mercury · Venus · Earth · Mars</span></div>
            <div class="controls-help-row"><kbd>5</kbd>–<kbd>8</kbd><span>Jupiter · Saturn · Uranus · Neptune</span></div>
            <div class="controls-help-row"><kbd>9</kbd><span>Earth's Moon</span></div>
          </div>
        </div>
      </div>
    `;

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.setHelpOverlayVisible(false);
    });
    const closeBtn = overlay.querySelector('.controls-help-close') as HTMLButtonElement | null;
    closeBtn?.addEventListener('click', () => this.setHelpOverlayVisible(false));

    document.body.appendChild(overlay);
    this.helpOverlayEl = overlay;
  }

  private syncHudState(): void {
    for (const [modeId, btn] of this.hudModeBtns.entries()) {
      btn.classList.toggle('active', modeId === this.mode);
    }
    this.hudAutoOrbitBtn?.classList.toggle('active', this.autoOrbit);
    this.hudSunLockBtn?.classList.toggle('active', this.sunLock);
    this.hudTurntableBtn?.classList.toggle('active', this.turntableNorth);
    if (this.hudEl) {
      this.hudEl.dataset.mode = this.mode;
      this.hudEl.classList.toggle('visible', this.hudVisible);
    }
    document.body.classList.toggle('flight-hud-open', this.hudVisible);
    if (this.hudCinemaExitBtn) {
      this.hudCinemaExitBtn.style.display = this.cinemaMode ? 'block' : 'none';
    }
  }

  private updateTelemetryThrottled(force: boolean = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudUpdateMs < 120) return;
    this.lastHudUpdateMs = now;
    if (!this.hudTelemetryEl) return;

    const focused = getFocusedObject();
    const focusedName = focused
      ? (focused.data as Partial<CelestialBodyData>).name || 'Target'
      : null;

    const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);

    if (this.mode === 'freefly') {
      const prefix = focusedName ? `${focusedName} · ` : '';
      // When cruising close to a focused body, display speed in local body-radius-calibrated km/s
      if (metrics && metrics.altitudeScene < metrics.visualRadius * 12) {
        const localKmPerSec =
          (this.freeFlySpeed / Math.max(metrics.visualRadius, 1e-12)) *
          (metrics.meanRadiusMeters / 1000);
        const speedText =
          localKmPerSec < 1
            ? `${Math.round(localKmPerSec * 1000)} m/s`
            : localKmPerSec < 100
              ? `${localKmPerSec.toFixed(1)} km/s`
              : `${Math.round(localKmPerSec).toLocaleString('en-US')} km/s`;
        this.hudTelemetryEl.textContent = `${prefix}${speedText}`;
      } else {
        this.hudTelemetryEl.textContent = `${prefix}${formatSpeedScenePerSec(this.freeFlySpeed)}`;
      }
      return;
    }

    if (focusedName && metrics) {
      const altText = formatAltitudeMeters(metrics.altitudeMeters);
      const lockBadge = isStationaryFocusActive() && this.mode === 'orbit' ? ' · 🛰️' : '';
      this.hudTelemetryEl.textContent = `${focusedName} · ${altText}${lockBadge}`;
      return;
    }

    if (focusedName) {
      this.hudTelemetryEl.textContent = focusedName;
      return;
    }

    // Free overview distance from Sun / Galactic / Extragalactic / Cosmic Horizon scale
    const distScene = this.getCamPos().length();
    const distAU = distScene / AU_TO_SCENE;
    if (distAU < 1000) {
      this.hudTelemetryEl.textContent = `Solar System · ${distAU.toFixed(1)} AU`;
    } else {
      const distLy = distScene / LIGHT_YEAR_IN_SCENE;
      if (distLy < 1000) {
        this.hudTelemetryEl.textContent = `Deep Space · ${distLy.toFixed(1)} ly`;
      } else if (distLy < 1_000_000) {
        this.hudTelemetryEl.textContent = `Milky Way · ${(distLy / 1000).toFixed(1)} kly`;
      } else if (distLy < 1_000_000_000) {
        this.hudTelemetryEl.textContent = `Local Universe · ${(distLy / 1_000_000).toFixed(1)} Mly`;
      } else {
        this.hudTelemetryEl.textContent = `Observable Universe · ${(distLy / 1_000_000_000).toFixed(1)} Gly`;
      }
    }
  }
}
