/**
 * @file aliceCockpit3D.ts
 * @description ALICE Spaceship 3D Pilot Cockpit 4.0 — Blender 5.0 GLB + Live WebGPU Rigging.
 *
 * Loads the Draco-compressed sculpted gull-wing white-ceramic & brushed-titanium cockpit
 * (`public/assets/models/alice_cockpit.glb`) and binds:
 *  - Procedural Studio/Space Equirectangular IBL environment for realistic clearcoat ceramic,
 *    champagne-gold, polished brass, brushed titanium & chrome reflections
 *  - 8 live high-resolution `CanvasTexture` 3D screens & gauges:
 *      * `SCREEN_MINI_LEFT`   -> Drive/Speed bars + Mode & Scale softkeys
 *      * `SCREEN_PFD`         -> Artificial Horizon PFD + Speed/Dist tapes + drag-to-steer
 *      * `SCREEN_RADAR`       -> Phosphor Bearing Radar + Autopilot softkeys
 *      * `SCREEN_CHRONO`      -> Horological round brass Chronometer + live warp
 *      * `SCREEN_CRT_ALICE`   -> Retro neon-green Astronaut Rabbit & ALICE comms CRT
 *      * `SCREEN_ALICE_BADGE` -> Engraved brushed-aluminum ALICE chin plaque
 *      * `SCREEN_GAZETTE`     -> Folded 3D Cosmic Gazette broadsheet
 *  - Luminous hovering 3D Holographic Nav-Sphere + additive projector light cone + mini orbiters
 *    anchored right above the Champagne-Gold center projector ring (`HOLO_EMITTER_CENTER`)
 *  - Animated & directly interactive 3D hardware pivots:
 *      * Draggable dual-rail 3D Throttle Lever + 7 segmented cyan/amber/red thrust LEDs
 *      * Spring-bobbing 3D Astronaut White Rabbit figurine head (`PIVOT_RABBIT_HEAD`)
 *      * 4 physically flipping brushed-steel toggle switches + warm amber pilot LEDs
 *      * Illuminated aviation rocker switches, rotary dials & foreground pilot yokes
 *  - Seamless WebXR VR mounting (`attachToVrRig` / `detachFromVrRig`) & synchronous
 *    procedural fallback so headless Vitest unit tests run cleanly without asset I/O.
 */
import { qaSeconds } from '../core/qaClock';
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CockpitResolve, type CockpitAaMode } from './aliceCockpitAa';
export type { CockpitAaMode } from './aliceCockpitAa';
import type { AppRenderer } from '../core/rendererTypes';
import {
  createA4CockpitEnvTexture,
  createGeographicalSphereLinesGeometry,
  createHoloConeGradientTexture,
  createHoloRadialGlowTexture,
  getCockpitLookProfile,
  getDefaultShadowModeForProfile,
  isA44Profile,
  isA4HologramProfile,
  isA4LightingProfile,
  resolveA4EnvMapIntensity,
  type CockpitCameraOverride,
  type CockpitLookProfile,
  type CockpitShadowMode,
} from './aliceCockpitLookProfiles';

declare const __APP_BUILD_TIME__: string | undefined;
import {
  drawAliceNameplate,
  drawAttitudePfd,
  drawBrassChronometerDial,
  drawGazetteFrontPage,
  drawMiniLeftMfd,
  drawNavRadarScope,
  drawOverheadStatus,
  drawRabbitCopilotCrt,
  type AttitudePfdState,
  type ChronometerDialState,
  type MiniLeftMfdState,
  type NavRadarState,
  type OverheadStatusState,
  type RabbitCrtState,
} from './aliceCockpitInstruments';

/** Fixed horizontal half-tangent of the cockpit camera (vertical FOV 56° at 16:9, 39.5° at the design aspect). */
export const COCKPIT_HALF_TAN_H = Math.tan(THREE.MathUtils.degToRad(28)) * (16 / 9);
/** Aspect ratio of the cockpit design reference (1603 x 608). */
export const COCKPIT_DESIGN_ASPECT = 1603 / 608;

export type CockpitInteractiveId =
  | 'key-brake'
  | 'key-headlamp'
  | 'key-scanner'
  | 'key-surprise'
  | 'mfd-left'
  | 'mfd-right'
  | 'prop-gazette'
  | 'throttle'
  | 'screen-mini-left'
  | 'screen-pfd'
  | 'screen-radar'
  | 'screen-chrono'
  | 'screen-crt'
  | 'prop-rabbit'
  | 'sw-orbits'
  | 'sw-grid'
  | 'dial-speed'
  | 'dial-warp'
  | 'rocker-boost'
  | 'rocker-sky'
  | 'rocker-snap'
  | 'rocker-scale'
  | 'rocker-orbit'
  | 'rocker-freefly'
  | 'rocker-land'
  | 'center-fly'
  | 'sw-axes'
  | 'sw-habzone'
  | 'dial-stars'
  | 'dial-exposure'
  | 'wheel-speed'
  | 'rocker-milkyway'
  | 'rocker-magfield'
  | 'screen-overhead';

export interface CockpitRaycastHit {
  id: CockpitInteractiveId;
  uv?: { x: number; y: number };
}

export type PipBoyTab = 'TIP' | 'STAT' | 'NAV' | 'SCAN';

export interface CockpitTelemetrySnapshot {
  mode: string;
  targetName: string;
  altStr: string;
  speedStr: string;
  utcStr: string;
  timeWarpStr: string;
  frameStr: string;
  throttle: number; // -1..1
  headlampActive: boolean;
  scannerActive: boolean;
  isThrusting: boolean;
  rabbitTipTitle: string;
  rabbitTipBody: string;
  rabbitMood: 'curious' | 'excited' | 'calm' | 'alert';
  newsHeadline: string;
  newsSubline: string;
  pipTab?: PipBoyTab;
}

export interface CockpitMotionInput {
  delta: number;
  cameraQuat: THREE.Quaternion;
  sunDirWorld?: THREE.Vector3;
  /** Astronomical sun visibility factor (0 = full planetary shadow / eclipse, 1 = unobstructed sun). */
  sunVisibility?: number;
  yawInput: number;
  pitchInput: number;
  rollInput: number;
  throttle: number; // -1..1
  speedNorm: number; // 0..1
  dials?: { speed: number; warp: number; stars: number; exposure: number };
  headlampActive: boolean;
  scannerActive: boolean;
  orbitsActive?: boolean;
  gridActive?: boolean;
  constellationsActive?: boolean;
  axesActive?: boolean;
  habZoneActive?: boolean;
  milkyWayActive?: boolean;
  magFieldActive?: boolean;
  isRealScale?: boolean;
  mode?: string;
  pointerNdcX: number; // -1..1
  pointerNdcY: number; // -1..1
}

export interface CockpitLiveDisplaysInput {
  pfd: AttitudePfdState;
  radar: NavRadarState;
  miniLeft: MiniLeftMfdState;
  chrono: ChronometerDialState;
  crt: RabbitCrtState;
  dateStr: string;
}

interface CanvasScreenSlot {
  width: number;
  height: number;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
}

interface ToggleSwitchRef {
  id: CockpitInteractiveId;
  pivot: THREE.Object3D;
  ledMat: THREE.MeshStandardMaterial | null;
  baseRotX: number;
  curAngle: number;
  activeColor: number;
}

interface RockerSwitchRef {
  id: CockpitInteractiveId;
  pivot: THREE.Object3D;
  ledMat: THREE.MeshStandardMaterial | null;
  baseRotX: number;
  curAngle: number;
}

/**
 * Generates a lightweight Studio/Space equirectangular reflection texture so WebGPU PBR
 * materials (white ceramic clearcoat, champagne gold, brass, chrome, brushed titanium)
 * reflect soft overhead ice-blue studio light + warm instrument glow + deep starry space.
 */
function createCockpitEnvTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Neutral luxury studio/space environment: keeps pearl-white ceramic pure neutral white
  // and matte charcoal-gunmetal deep neutral graphite (zero blue-plastic cast!)
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1e2128');
  grad.addColorStop(0.26, '#363b45');
  grad.addColorStop(0.48, '#0c0e13');
  grad.addColorStop(0.66, '#14171d');
  grad.addColorStop(1.0, '#090b0f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Crisp neutral pearl-white overhead studio softbox (gives ceramic & chrome clean highlights)
  const softbox = ctx.createRadialGradient(256, 52, 8, 256, 52, 160);
  softbox.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  softbox.addColorStop(0.45, 'rgba(225, 232, 240, 0.48)');
  softbox.addColorStop(1, 'rgba(200, 212, 224, 0)');
  ctx.fillStyle = softbox;
  ctx.fillRect(0, 0, 512, 160);

  // Warm golden-ivory side softboxes (makes champagne-gold & burnished brass gleam richly!)
  const warmL = ctx.createRadialGradient(96, 112, 6, 96, 112, 84);
  warmL.addColorStop(0, 'rgba(255, 236, 202, 0.80)');
  warmL.addColorStop(1, 'rgba(255, 220, 165, 0)');
  ctx.fillStyle = warmL;
  ctx.fillRect(0, 32, 200, 168);

  const warmR = ctx.createRadialGradient(418, 112, 6, 418, 112, 84);
  warmR.addColorStop(0, 'rgba(255, 236, 205, 0.72)');
  warmR.addColorStop(1, 'rgba(255, 220, 170, 0)');
  ctx.fillStyle = warmR;
  ctx.fillRect(320, 32, 192, 168);

  // Delicate narrow ice-blue horizon reflection accent matching the canopy cove LED
  const cyanBand = ctx.createLinearGradient(0, 116, 0, 134);
  cyanBand.addColorStop(0, 'rgba(120, 220, 255, 0)');
  cyanBand.addColorStop(0.5, 'rgba(130, 224, 255, 0.28)');
  cyanBand.addColorStop(1, 'rgba(120, 220, 255, 0)');
  ctx.fillStyle = cyanBand;
  ctx.fillRect(0, 116, 512, 18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const cabinLightModes = ['flight', 'observatory', 'cozy', 'reading', 'night'] as const;
export type CabinLightMode = typeof cabinLightModes[number];

const cabinLights = {
  flight:      { ambient: 1,     cove: 1,    local: 0,    color: 0xffffff },
  observatory: { ambient: 0.065, cove: 0.06, local: 0,    color: 0xffc694 },
  cozy:        { ambient: 0.55,  cove: 0.85, local: 0.09, color: 0xffb46b },
  reading:     { ambient: 0.21,  cove: 0.24, local: 0.48, color: 0xffc186 },
  night:       { ambient: 0.025, cove: 0.03, local: 0.01, color: 0xff8945 },
};

export class AliceCockpit3DScene {
  private cabinMode: CabinLightMode = 'flight';
  private readonly cabinLocal = new THREE.PointLight(0xffbc78, 0, 1.28, 2);
  private readonly originalEmission = new WeakMap<THREE.MeshStandardMaterial, number>();

  public setCabinLightMode(mode: CabinLightMode): void {
    if (mode === this.cabinMode) return;
    this.cabinMode = mode;
    this.applyLightingForProfile(true);
    this.applyGlbMaterialsForProfile(true);
  }

  private applyCabinLight(): void {
    const mode = this.cabinMode;
    const { ambient, color, local } = cabinLights[mode];
    this.cabinLocal.intensity = local;
    this.cabinLocal.visible = local > 0;
    this.cabinLocal.color.setHex(color);
    if (mode === 'reading') this.cabinLocal.position.set(0.439, 0.138, 0.208);
    else this.cabinLocal.position.set(0, -0.51, -0.66);
    if (mode === 'flight') return;
    this.scene.environmentIntensity *= ambient;
    this.cabinKeyLight.color.setHex(color);
    this.hemiLight.color.setHex(color);
    this.cabinKeyLight.intensity *= ambient;
    this.hemiLight.intensity *= ambient;
    this.rimLight.intensity *= ambient;
    this.instrumentBounceLight.intensity *= ambient;
    this.consoleGlowLight.intensity *= ambient;
  }

  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly cockpitRoot: THREE.Group;

  private readonly motionPivot: THREE.Group;
  private readonly fallbackGroup: THREE.Group;
  private glbRoot: THREE.Group | null = null;
  private glbLoaded = false;

  private readonly hemiLight: THREE.HemisphereLight;
  private readonly cabinKeyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly ionBounceLight = new THREE.PointLight(0x397dff, 0, 2.45, 2);
  private thrustPreview?: number;
  private hasExterior = false;
  private readonly shadowSunDir = new THREE.Vector3();
  private sunShadowRefreshes = 0;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly consoleGlowLight: THREE.PointLight;
  private readonly instrumentBounceLight: THREE.PointLight;
  private readonly headlampRimLight: THREE.PointLight;
  private readonly defaultEnvTex: THREE.CanvasTexture | null;
  private readonly a4EnvTex: THREE.CanvasTexture | null;
  private lookProfile: CockpitLookProfile;
  private shadowMode: CockpitShadowMode;
  private shadowRefreshCount = 0;
  private lastControlShadowHash = '';
  private lastSunVisibility = 1.0;
  private cameraOverride: CockpitCameraOverride | null = null;
  private headLookYaw = 0;
  private headLookPitch = 0;
  private readonly headLookQuat = new THREE.Quaternion();
  private readonly headLookEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  private lastResizeWidth = 1920;
  private lastResizeHeight = 1080;
  private holoAnchorLocalPos = new THREE.Vector3(0, -0.14, -0.88);
  private holoScanRing: THREE.Mesh | null = null;

  // Center holographic Nav-Sphere assembly (floats above Champagne-Gold projector ring)
  private holoRoot: THREE.Group;
  private attitudeBall: THREE.Group;
  private attitudeRing: THREE.Mesh;
  private holoOrbiters: THREE.Group;

  // Rigged animated 3D pivots (bound from GLB or fallback)
  private yokeLeftPivot: THREE.Object3D | null = null;
  private yokeRightPivot: THREE.Object3D | null = null;
  private throttleLeverPivot: THREE.Object3D | null = null;
  private throttleLeverBaseRotX = 0;
  private throttleLedMats: THREE.MeshStandardMaterial[] = [];
  private rabbitHeadPivot: THREE.Object3D | null = null;
  private rabbitBounceVel = 0;
  private rabbitBounceAngle = 0;
  private gazettePropObj: THREE.Object3D | null = null;
  private gazetteBaseY = -0.188;
  private gazetteLift = 0;
  private readonly dials: Array<{
    pivot: THREE.Object3D;
    rest: THREE.Quaternion;
    key: keyof NonNullable<CockpitMotionInput['dials']>;
    wheel: boolean;
    angle: number;
  }> = [];
  private readonly toggleSwitches: ToggleSwitchRef[] = [];
  private readonly rockerSwitches: RockerSwitchRef[] = [];
  private interactiveMeshes: THREE.Object3D[] = [];

  // 8 High-Resolution Live 3D CanvasTexture Screens
  private readonly screenMiniLeft: CanvasScreenSlot | null;
  private readonly screenPfd: CanvasScreenSlot | null;
  private readonly screenRadar: CanvasScreenSlot | null;
  private readonly screenChrono: CanvasScreenSlot | null;
  private readonly screenCrt: CanvasScreenSlot | null;
  private readonly screenBadge: CanvasScreenSlot | null;
  private readonly screenGazette: CanvasScreenSlot | null;
  private readonly screenOverhead: CanvasScreenSlot | null;
  private lastGazetteDate = '';
  /** Called once the Blender GLB cockpit is mounted (the app hides its HTML status bar then). */
  public onGlbLoaded: (() => void) | null = null;

  // Smooth inertia state
  private smoothPitch = 0;
  private smoothYaw = 0;
  private smoothRoll = 0;
  private smoothThrust = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private liveSeconds = 0;

  private get animClock(): number {
    return qaSeconds(this.liveSeconds);
  }
  private hoveredId: CockpitInteractiveId | null = null;
  private vrAttachedRig: THREE.Group | null = null;
  private dracoLoader: DRACOLoader | null = null;
  private disposed = false;

  // Reusable scratch math objects (zero per-frame GC)
  private readonly _prevCamQuat = new THREE.Quaternion();
  private readonly _hasPrevQuat = { value: false };
  private readonly _invQuat = new THREE.Quaternion();
  private readonly _deltaQuat = new THREE.Quaternion();
  private readonly _sunLocal = new THREE.Vector3();
  private readonly _raycaster = new THREE.Raycaster();
  private readonly _ndc = new THREE.Vector2();
  private readonly _euler = new THREE.Euler(0, 0, 0, 'YXZ');

  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly profileScreenDisposables: Array<{ dispose: () => void }> = [];
  private readonly profileHoloDisposables: Array<{ dispose: () => void }> = [];

  constructor(initialProfile?: CockpitLookProfile) {
    this.scene = new THREE.Scene();
    this.lookProfile = initialProfile ?? getCockpitLookProfile();
    this.shadowMode = getDefaultShadowModeForProfile(this.lookProfile);

    // Studio/Space procedural IBL environment for gleaming white ceramic, gold, brass & chrome
    this.defaultEnvTex = createCockpitEnvTexture();
    if (this.defaultEnvTex) this.track(this.defaultEnvTex);
    this.a4EnvTex = createA4CockpitEnvTexture();
    if (this.a4EnvTex) this.track(this.a4EnvTex);

    const activeEnv = isA4LightingProfile(this.lookProfile)
      ? (this.a4EnvTex ?? this.defaultEnvTex)
      : this.defaultEnvTex;
    if (activeEnv) {
      this.scene.environment = activeEnv;
      this.scene.environmentIntensity = isA4LightingProfile(this.lookProfile) ? 0.78 : 0.95;
    }

    // Pilot eye at the cockpit origin looking down -Z (identical to the Blender build camera)
    this.camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.03, 30);
    this.camera.position.set(0, 0, 0);
    this.camera.lookAt(0, 0, -1);

    this.cockpitRoot = new THREE.Group();
    this.cockpitRoot.name = 'ALICE_Cockpit3D_Root';
    this.motionPivot = new THREE.Group();
    this.motionPivot.name = 'ALICE_Cockpit3D_MotionPivot';
    this.cockpitRoot.add(this.motionPivot);
    this.scene.add(this.cockpitRoot);

    // --- 1. Neutral cabin lighting: fixed studio key from above the pilot + soft fills, plus a gentle
    //        space-synced sun so the ceramic still reacts to the real Sun direction. ---
    this.hemiLight = new THREE.HemisphereLight(0xe8eef6, 0x14171d, 0.95);
    this.cockpitRoot.add(this.hemiLight);

    this.cabinKeyLight = new THREE.DirectionalLight(0xffffff, 1.75);
    this.cabinKeyLight.position.set(-0.6, 1.5, 0.7);
    this.cabinKeyLight.shadow.mapSize.set(1024, 1024);
    this.cabinKeyLight.shadow.camera.near = 0.1;
    this.cabinKeyLight.shadow.camera.far = 6.0;
    this.cabinKeyLight.shadow.camera.left = -1.55;
    this.cabinKeyLight.shadow.camera.right = 1.55;
    this.cabinKeyLight.shadow.camera.top = 0.95;
    this.cabinKeyLight.shadow.camera.bottom = -0.95;
    this.cabinKeyLight.shadow.bias = -0.0003;
    this.cabinKeyLight.shadow.normalBias = 0.004;
    // Attach cabinKeyLight + its target to motionPivot so subtle cabin idleBreath/parallax
    // moves rigidly with the cockpit and never invalidates a cached shadow map!
    this.motionPivot.add(this.cabinKeyLight);
    this.motionPivot.add(this.cabinKeyLight.target);

    this.sunLight = new THREE.DirectionalLight(0xfffaf2, 0.9);
    this.sunLight.position.set(-2.0, 3.4, 1.6);
    this.cockpitRoot.add(this.sunLight, this.sunLight.target);
    // Cover both winglets and the aft deck for any incident direction.
    Object.assign(this.sunLight.shadow.camera, {
      left: -3.7, right: 3.7, top: 3.7, bottom: -3.7, near: 0.1, far: 10,
    });
    this.sunLight.shadow.camera.updateProjectionMatrix();
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.normalBias = 0.006;
    this.sunLight.shadow.bias = -0.00025;
    this.sunLight.shadow.autoUpdate = false;
    this.ionBounceLight.position.set(0, 0.58, 2.55);

    this.rimLight = new THREE.DirectionalLight(0xdfeaff, 0.55);
    this.rimLight.position.set(2.6, 1.2, 0.4);
    this.cockpitRoot.add(this.rimLight);

    // Tight localized cyan hologram glow right around the center gold ring (never washes out the hull!)
    this.consoleGlowLight = new THREE.PointLight(0x46dcff, 0.95, 0.82, 2.0);
    this.consoleGlowLight.position.set(0, -0.14, -0.88);
    this.motionPivot.add(this.consoleGlowLight);

    // Subtle localized instrument fascia bounce light (active only in A4.2 / A4.3 lighting profiles)
    this.instrumentBounceLight = new THREE.PointLight(0x6ad6ff, 0, 0.62, 2.0);
    this.instrumentBounceLight.position.set(0, -0.22, -0.78);
    this.motionPivot.add(this.instrumentBounceLight);

    this.headlampRimLight = new THREE.PointLight(0xeef8ff, 0, 4.0, 1.6);
    this.headlampRimLight.position.set(0, -0.04, -1.45);
    this.motionPivot.add(this.headlampRimLight, this.cabinLocal);

    // --- 2. Create Live 3D CanvasTexture Slots ---
    this.screenMiniLeft = this.createScreenSlot(477, 224, 768);
    this.screenPfd = this.createScreenSlot(568, 320, 1024);
    this.screenRadar = this.createScreenSlot(537, 320, 1024);
    this.screenChrono = this.createScreenSlot(256, 256, 1024);
    this.screenCrt = this.createScreenSlot(607, 212, 1536);
    this.screenBadge = this.createScreenSlot(294, 64, 768);
    this.screenGazette = this.createScreenSlot(512, 384, 1024);
    this.screenOverhead = this.createScreenSlot(1062, 58, 2048);

    if (this.screenBadge) {
      drawAliceNameplate(this.screenBadge.ctx, this.screenBadge.width, this.screenBadge.height);
      this.screenBadge.tex.needsUpdate = true;
    }
    if (this.screenGazette) {
      drawGazetteFrontPage(
        this.screenGazette.ctx,
        this.screenGazette.width,
        this.screenGazette.height,
        '2026-12-23'
      );
      this.screenGazette.tex.needsUpdate = true;
    }

    // --- 3. Center Luminous 3D Attitude Holosphere + Projector Light Cone + Mini-Orbiters ---
    const holo = isA4HologramProfile(this.lookProfile)
      ? this.buildA4CenterHologram(isA44Profile(this.lookProfile))
      : this.buildCenterHologram();
    this.holoRoot = holo.root;
    this.attitudeBall = holo.ball;
    this.attitudeRing = holo.ring;
    this.holoOrbiters = holo.orbiters;
    this.holoRoot.position.set(0, -0.165, -0.91);
    this.motionPivot.add(this.holoRoot);

    this.applyLightingForProfile();

    // --- 4. Synchronous Lightweight Fallback Graph (ensures Vitest & instant frame-1 readiness) ---
    this.fallbackGroup = new THREE.Group();
    this.fallbackGroup.name = 'ALICE_Fallback_Cockpit';
    this.motionPivot.add(this.fallbackGroup);
    this.buildFallbackCockpit();

    // --- 5. Async Load High-Craft Blender 5.0 Draco GLB in Browser ---
    this.loadBlenderCockpitGlb();
  }

  private track<T extends { dispose: () => void }>(obj: T): T {
    this.disposables.push(obj);
    return obj;
  }

  private disposeTrackedList(list: Array<{ dispose: () => void }>): void {
    for (const d of list) {
      d.dispose();
    }
    list.length = 0;
  }

  private disposeObject3DResources(root: THREE.Object3D): void {
    const sharedTextures = new Set<THREE.Texture | null>([
      this.defaultEnvTex,
      this.a4EnvTex,
      this.screenMiniLeft?.tex ?? null,
      this.screenPfd?.tex ?? null,
      this.screenRadar?.tex ?? null,
      this.screenChrono?.tex ?? null,
      this.screenCrt?.tex ?? null,
      this.screenBadge?.tex ?? null,
      this.screenGazette?.tex ?? null,
      this.screenOverhead?.tex ?? null,
    ]);
    const seenGeos = new Set<THREE.BufferGeometry>();
    const seenMats = new Set<THREE.Material>();
    const seenTex = new Set<THREE.Texture>();

    const disposeMatTextures = (mat: THREE.Material) => {
      const m = mat as unknown as Record<string, unknown>;
      for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap']) {
        const val = m[key];
        if (val && (val as THREE.Texture).isTexture && !sharedTextures.has(val as THREE.Texture)) {
          seenTex.add(val as THREE.Texture);
        }
      }
    };

    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && (mesh.geometry as THREE.BufferGeometry).isBufferGeometry) {
        seenGeos.add(mesh.geometry);
      }
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (mat) {
            disposeMatTextures(mat);
            seenMats.add(mat);
          }
        }
      }
    });

    for (const t of seenTex) t.dispose();
    for (const m of seenMats) m.dispose();
    for (const g of seenGeos) g.dispose();
  }

  private readonly screenTextures = new Set<THREE.CanvasTexture>();
  private screenAnisotropy = 16;
  private testPattern = false;

  public setAliceCockpitScreenTestPattern(enabled: boolean): void {
    if (this.testPattern === enabled) return;
    this.testPattern = enabled;
    this.rebindScreensForProfile();
  }

  private configureScreen(tex: THREE.CanvasTexture): void {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = this.screenAnisotropy;
    this.screenTextures.add(tex);
    tex.addEventListener('dispose', () => this.screenTextures.delete(tex));
  }

  private createScreenSlot(width: number, height: number, pixels: number): CanvasScreenSlot | null {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    // Keep instrument coordinates and font sizes in logical units.
    canvas.width = pixels;
    canvas.height = Math.round(pixels * height / width);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(canvas.width / width, canvas.height / height);
    ctx.textRendering = 'geometricPrecision';
    const tex = this.track(new THREE.CanvasTexture(canvas));
    this.configureScreen(tex);
    return { canvas, width, height, ctx, tex };
  }

  private patternTexture(id: string, slot: CanvasScreenSlot): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    const { width: w, height: h } = slot.canvas;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const step = Math.max(12, Math.round(h / 10));
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -Math.floor(w / (2 * step)) * step; x <= w / 2; x += step) {
      ctx.moveTo(x, -h / 2);
      ctx.lineTo(x, h / 2);
    }
    for (let y = -Math.floor(h / (2 * step)) * step; y <= h / 2; y += step) {
      ctx.moveTo(-w / 2, y);
      ctx.lineTo(w / 2, y);
    }
    ctx.stroke();
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3;
    for (let r = step; r < h / 2; r += step) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#ff4070';
    ctx.beginPath();
    for (const sign of [-1, 1]) {
      ctx.moveTo(-w / 2, sign * h / 2);
      ctx.lineTo(w / 2, -sign * h / 2);
    }
    ctx.stroke();
    const font = Math.round(Math.min(w / 24, h / 8));
    ctx.font = 'bold ' + font + 'px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffff00';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 6;
    const label = id + ' ' + w + ' x ' + h;
    ctx.strokeText(label, 0, -h * 0.21);
    ctx.fillText(label, 0, -h * 0.21);
    const tex = new THREE.CanvasTexture(canvas);
    this.configureScreen(tex);
    this.profileScreenDisposables.push(tex);
    return tex;
  }

  /**
   * Builds the iconic hovering cyan 3D Holographic Nav-Sphere + upward translucent projector
   * light cone + 3 tiny orbiting holo-planets floating right above the Champagne-Gold ring!
   */
  private buildCenterHologram(): {
    root: THREE.Group;
    ball: THREE.Group;
    ring: THREE.Mesh;
    orbiters: THREE.Group;
  } {
    const root = new THREE.Group();
    root.name = 'ALICE_Center_Hologram';

    // Upward delicate additive cyan projector cone rising from the dark optical pit!
    const coneGeo = this.track(new THREE.CylinderGeometry(0.108, 0.026, 0.138, 32, 1, true));
    const coneMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x4ae6ff,
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = -0.068;
    root.add(cone);

    // Focused pinpoint emitter glow (keeps the dark concentric optical rings clearly visible!)
    const flareGeo = this.track(new THREE.CircleGeometry(0.042, 28));
    const flareMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x56e4ff,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const flare = new THREE.Mesh(flareGeo, flareMat);
    flare.rotation.x = -Math.PI * 0.5;
    flare.position.y = -0.125;
    root.add(flare);

    // Main rotating holographic wireframe attitude sphere
    const ball = new THREE.Group();
    root.add(ball);

    const sphereGeo = this.track(new THREE.SphereGeometry(0.088, 22, 14));
    const wireMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x62eeff,
        wireframe: true,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ball.add(new THREE.Mesh(sphereGeo, wireMat));

    const coreGeo = this.track(new THREE.SphereGeometry(0.072, 18, 14));
    const coreMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x22b8ff,
        transparent: true,
        opacity: 0.13,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ball.add(new THREE.Mesh(coreGeo, coreMat));

    // Luminous ecliptic meridian ring
    const ringGeo = this.track(new THREE.TorusGeometry(0.106, 0.0022, 8, 48));
    const ringMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x9ef6ff,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.44;
    root.add(ring);

    // Tilted outer orbital holo-tracks + 3 tiny glowing holo-moons/planets matching reference!
    const orbiters = new THREE.Group();
    root.add(orbiters);

    const orbitRadii = [0.128, 0.152, 0.172];
    const orbitTilts = [0.36, -0.44, 0.22];
    const orbDotGeo = this.track(new THREE.SphereGeometry(0.0055, 10, 10));
    const orbDotMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0xc8fbff,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    for (let i = 0; i < orbitRadii.length; i++) {
      const trackPivot = new THREE.Group();
      trackPivot.rotation.z = orbitTilts[i];
      trackPivot.rotation.y = i * 2.1;

      const tGeo = this.track(new THREE.TorusGeometry(orbitRadii[i], 0.001, 6, 44));
      const tMat = this.track(
        new THREE.MeshBasicMaterial({
          color: 0x62dcff,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const tMesh = new THREE.Mesh(tGeo, tMat);
      tMesh.rotation.x = Math.PI * 0.5;
      trackPivot.add(tMesh);

      const dot = new THREE.Mesh(orbDotGeo, orbDotMat);
      dot.position.set(orbitRadii[i], 0, 0);
      trackPivot.add(dot);
      orbiters.add(trackPivot);
    }

    return { root, ball, ring, orbiters };
  }

  /**
   * Phase A4.3 refined hologram: filigree geographical lat/lon graticule (no triangle diagonals),
   * vertical-gradient projection cone, SDR-friendly radial cyan glow sprite, subtle animated
   * scan ring & delicate orbital tracks. Preserves all animations and outside visibility.
   */
  private buildA4CenterHologram(refinedA44 = false): {
    root: THREE.Group;
    ball: THREE.Group;
    ring: THREE.Mesh;
    orbiters: THREE.Group;
  } {
    const root = new THREE.Group();
    root.name = refinedA44 ? 'ALICE_Center_Hologram_A4_4' : 'ALICE_Center_Hologram_A4_3';
    this.holoScanRing = null;

    // 1. Vertical-gradient translucent projection cone rising cleanly from the optical pit
    const coneTex = createHoloConeGradientTexture();
    if (coneTex) this.track(coneTex);
    const coneGeo = this.track(new THREE.CylinderGeometry(0.102, 0.022, 0.136, 40, 1, true));
    const coneMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x56e4ff,
        ...(coneTex ? { map: coneTex, alphaMap: coneTex } : {}),
        transparent: true,
        opacity: refinedA44 ? 0.18 : 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = -0.068;
    root.add(cone);

    if (refinedA44) {
      // Soft inner core projection beam bridging optical emitter smoothly into the sphere
      const innerConeGeo = this.track(new THREE.CylinderGeometry(0.068, 0.014, 0.132, 32, 1, true));
      const innerConeMat = this.track(
        new THREE.MeshBasicMaterial({
          color: 0x8ef4ff,
          ...(coneTex ? { map: coneTex, alphaMap: coneTex } : {}),
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const innerCone = new THREE.Mesh(innerConeGeo, innerConeMat);
      innerCone.position.y = -0.068;
      root.add(innerCone);
    }

    // 2. Concentrated optical emitter hotspot at projector base
    const flareGeo = this.track(new THREE.CircleGeometry(refinedA44 ? 0.040 : 0.036, 32));
    const flareMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x7ef2ff,
        transparent: true,
        opacity: refinedA44 ? 0.34 : 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const flare = new THREE.Mesh(flareGeo, flareMat);
    flare.rotation.x = -Math.PI * 0.5;
    flare.position.y = -0.124;
    root.add(flare);

    // 3. Soft SDR-friendly radial cyan glow sprite behind sphere (gentle aura without excessive bloom)
    const glowTex = createHoloRadialGlowTexture();
    if (glowTex) {
      this.track(glowTex);
      const glowMat = this.track(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: 0x5be8ff,
          transparent: true,
          opacity: refinedA44 ? 0.62 : 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const glowSprite = new THREE.Sprite(glowMat);
      glowSprite.scale.set(refinedA44 ? 0.30 : 0.28, refinedA44 ? 0.30 : 0.28, 1);
      root.add(glowSprite);
    }

    // 4. Main rotating holographic attitude sphere: clean geographical lat/lon lines (zero diagonals!)
    const ball = new THREE.Group();
    root.add(ball);

    if (refinedA44) {
      // Subtle dark-cyan optical contrast backing so filigree lines remain crisp over sunlit Earth/clouds
      // while preserving full transparency and outside visibility!
      const backingGeo = this.track(new THREE.SphereGeometry(0.085, 24, 18));
      const backingMat = this.track(
        new THREE.MeshBasicMaterial({
          color: 0x041826,
          transparent: true,
          opacity: 0.22,
          blending: THREE.NormalBlending,
          depthWrite: false,
        })
      );
      ball.add(new THREE.Mesh(backingGeo, backingMat));
    }

    const gratGeo = this.track(createGeographicalSphereLinesGeometry(0.088, 18, 9, 48));
    const gratMat = this.track(
      new THREE.LineBasicMaterial({
        color: refinedA44 ? 0x70eeff : 0x5ce8ff,
        transparent: true,
        opacity: refinedA44 ? 0.48 : 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ball.add(new THREE.LineSegments(gratGeo, gratMat));

    // Crisp equatorial accent ring on the sphere
    const eqGeo = this.track(new THREE.TorusGeometry(0.0885, 0.0011, 8, 64));
    const eqMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x9cf7ff,
        transparent: true,
        opacity: refinedA44 ? 0.64 : 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const eqMesh = new THREE.Mesh(eqGeo, eqMat);
    eqMesh.rotation.x = Math.PI * 0.5;
    ball.add(eqMesh);

    // Subtle translucent volumetric inner core
    const coreGeo = this.track(new THREE.SphereGeometry(0.080, 24, 18));
    const coreMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x1ca8e8,
        transparent: true,
        opacity: refinedA44 ? 0.065 : 0.055,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    ball.add(new THREE.Mesh(coreGeo, coreMat));

    // Subtle animated latitude scan ring inside the sphere
    const scanGeo = this.track(new THREE.TorusGeometry(0.089, 0.0009, 6, 48));
    const scanMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0xbefbff,
        transparent: true,
        opacity: refinedA44 ? 0.42 : 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const scanRing = new THREE.Mesh(scanGeo, scanMat);
    scanRing.rotation.x = Math.PI * 0.5;
    ball.add(scanRing);
    this.holoScanRing = scanRing;

    // 5. Refined luminous ecliptic meridian ring
    const ringGeo = this.track(new THREE.TorusGeometry(0.106, 0.0014, 8, 64));
    const ringMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x9cf6ff,
        transparent: true,
        opacity: refinedA44 ? 0.50 : 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.44;
    root.add(ring);

    // 6. Delicate outer orbital holo-tracks + 3 tiny glowing holo-moons
    const orbiters = new THREE.Group();
    root.add(orbiters);

    const orbitRadii = [0.128, 0.150, 0.170];
    const orbitTilts = [0.36, -0.44, 0.22];
    const orbDotGeo = this.track(new THREE.SphereGeometry(0.0046, 10, 10));
    const orbDotMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0xd0fcff,
        transparent: true,
        opacity: refinedA44 ? 0.88 : 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    for (let i = 0; i < orbitRadii.length; i++) {
      const trackPivot = new THREE.Group();
      trackPivot.rotation.z = orbitTilts[i];
      trackPivot.rotation.y = i * 2.1;

      const tGeo = this.track(new THREE.TorusGeometry(orbitRadii[i], 0.00075, 6, 56));
      const tMat = this.track(
        new THREE.MeshBasicMaterial({
          color: 0x58dcff,
          transparent: true,
          opacity: refinedA44 ? 0.20 : 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const tMesh = new THREE.Mesh(tGeo, tMat);
      tMesh.rotation.x = Math.PI * 0.5;
      trackPivot.add(tMesh);

      const dot = new THREE.Mesh(orbDotGeo, orbDotMat);
      dot.position.set(orbitRadii[i], 0, 0);
      trackPivot.add(dot);
      orbiters.add(trackPivot);
    }

    return { root, ball, ring, orbiters };
  }

  private applyShadowMode(): void {
    const a4 = isA4LightingProfile(this.lookProfile);
    this.sunLight.castShadow = this.hasExterior && this.shadowMode !== 'none';
    this.shadowSunDir.set(0, 0, 0);
    if (!a4 || this.shadowMode === 'none') {
      this.cabinKeyLight.castShadow = false;
      this.cabinKeyLight.shadow.autoUpdate = false;
      this.cabinKeyLight.shadow.needsUpdate = false;
      return;
    }

    const desiredSize = this.shadowMode === 'cached_512' ? 512 : 1024;
    if (this.cabinKeyLight.shadow.mapSize.x !== desiredSize) {
      this.cabinKeyLight.shadow.map?.dispose();
      this.cabinKeyLight.shadow.map = null;
      this.cabinKeyLight.shadow.mapSize.set(desiredSize, desiredSize);
    }

    this.cabinKeyLight.castShadow = true;
    const isCached = this.shadowMode === 'cached_1024' || this.shadowMode === 'cached_512';
    this.cabinKeyLight.shadow.autoUpdate = !isCached;
    this.cabinKeyLight.shadow.needsUpdate = true;
    this.shadowRefreshCount += 1;
  }

  private invalidateShadowCacheIfControlsMoved(): void {
    if (this.shadowMode !== 'cached_1024' && this.shadowMode !== 'cached_512') return;
    if (!this.cabinKeyLight.castShadow) return;

    // Quantized state hash of interactive shadow-casting cockpit controls (ignores micro-noise < 0.004 rad).
    // Note: decorative rabbit bobblehead idle nod is intentionally excluded so idle animation never churns the shadow cache!
    const q = (v: number) => Math.round(v * 250);
    const parts: number[] = [
      this.yokeLeftPivot ? q(this.yokeLeftPivot.rotation.x) : 0,
      this.yokeLeftPivot ? q(this.yokeLeftPivot.rotation.z) : 0,
      this.throttleLeverPivot ? q(this.throttleLeverPivot.rotation.x) : 0,
      Math.round(this.gazetteLift * 100),
    ];
    for (let i = 0; i < this.toggleSwitches.length; i++) {
      parts.push(q(this.toggleSwitches[i].curAngle));
    }
    for (let i = 0; i < this.rockerSwitches.length; i++) {
      parts.push(q(this.rockerSwitches[i].curAngle));
    }
    const hash = parts.join(',');
    if (hash !== this.lastControlShadowHash) {
      this.lastControlShadowHash = hash;
      this.cabinKeyLight.shadow.needsUpdate = true;
      this.shadowRefreshCount += 1;
    }
  }

  private applyLightingForProfile(modeOnly = false): void {
    const a4 = isA4LightingProfile(this.lookProfile);
    const a4Holo = isA4HologramProfile(this.lookProfile);
    const a44 = isA44Profile(this.lookProfile);
    const activeEnv = a4 ? (this.a4EnvTex ?? this.defaultEnvTex) : this.defaultEnvTex;
    if (activeEnv) {
      this.scene.environment = activeEnv;
    }
    this.scene.environmentIntensity = activeEnv ? (a4 ? 0.78 : 0.95) : 1;

    if (a4) {
      const eclipseFactor = 1 - this.lastSunVisibility;
      this.hemiLight.color.setHex(0xdbe4f0);
      this.hemiLight.groundColor.setHex(0x0b0e14);
      this.hemiLight.intensity = a44 ? 0.32 + eclipseFactor * 0.08 : 0.36;

      this.cabinKeyLight.color.setHex(0xfffcf7);
      this.cabinKeyLight.intensity = a44 ? 0.80 : 0.92;
      this.cabinKeyLight.position.set(-0.45, 1.55, 0.55);
      if (!modeOnly) this.applyShadowMode();

      this.sunLight.color.setHex(0xfff3df);
      this.sunLight.intensity = (a44 ? 1.95 : 1.75) * this.lastSunVisibility;

      this.rimLight.color.setHex(0xd4e4ff);
      this.rimLight.intensity = a44 ? 0.22 + eclipseFactor * 0.08 : 0.28;
      this.rimLight.position.set(2.4, 1.1, 0.35);

      // Tightly anchored on the optical projector ring — illuminates base only, zero footwell bleed!
      this.consoleGlowLight.color.setHex(0x46dcff);
      this.consoleGlowLight.position.set(
        this.holoAnchorLocalPos.x,
        this.holoAnchorLocalPos.y - 0.035,
        this.holoAnchorLocalPos.z
      );
      this.consoleGlowLight.distance = a44 ? 0.31 : a4Holo ? 0.30 : 0.32;
      this.consoleGlowLight.intensity = a44 ? 0.24 : a4Holo ? 0.22 : 0.16;

      this.instrumentBounceLight.intensity = a44 ? 0.09 + eclipseFactor * 0.08 : 0.09;
    } else {
      this.hemiLight.color.setHex(0xe8eef6);
      this.hemiLight.groundColor.setHex(0x14171d);
      this.hemiLight.intensity = 0.95;

      this.cabinKeyLight.color.setHex(0xffffff);
      this.cabinKeyLight.intensity = 1.75;
      this.cabinKeyLight.position.set(-0.6, 1.5, 0.7);
      if (!modeOnly) this.applyShadowMode();

      this.sunLight.color.setHex(0xfffaf2);
      this.sunLight.intensity = 0.9;

      this.rimLight.color.setHex(0xdfeaff);
      this.rimLight.intensity = 0.55;
      this.rimLight.position.set(2.6, 1.2, 0.4);

      this.consoleGlowLight.color.setHex(0x46dcff);
      this.consoleGlowLight.position.set(0, -0.14, -0.88);
      this.consoleGlowLight.distance = 0.82;
      this.consoleGlowLight.intensity = 0.95;

      this.instrumentBounceLight.intensity = 0;
    }
    this.applyCabinLight();
  }

  private applyGlbMaterialsForProfile(modeOnly = false): void {
    if (!this.glbRoot) return;
    const a4 = isA4LightingProfile(this.lookProfile);
    const activeEnv = a4 ? (this.a4EnvTex ?? this.defaultEnvTex) : this.defaultEnvTex;

    const NO_SHADOW_CAST_RE = /^(SCREEN_|LED_|THROTTLE_LED_|Overhead_LED_|Holo_Optical_Ring_|Holo_Recessed_CyanRim|Holo_Emitter_Hotspot|A5_FloorTub|A5_RearBulkhead|A5_PilotSeat|A5_Trim)/;

    this.glbRoot.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh || !m.material) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      let isFloorOrFoot = false;
      for (const mat of mats) {
        const std = mat as THREE.MeshStandardMaterial;
        if (std.name === 'Mat_Floor' || std.name === 'Mat_Footwell') isFloorOrFoot = true;
        if (std.isMeshStandardMaterial && !m.name.startsWith('SCREEN_')) {
          if (std.name === 'Mat_CabinCove' || std.name === 'Mat_ReadingLamp') {
            const base = this.originalEmission.get(std) ?? std.emissiveIntensity;
            this.originalEmission.set(std, base);
            std.emissiveIntensity = std.name === 'Mat_ReadingLamp' && this.cabinMode === 'reading'
              ? 3.2 : base * cabinLights[this.cabinMode].cove;
          }
          if (a4) {
            // Assign envMap explicitly so Three.js r187 WebGPU honors per-material envMapIntensity!
            std.envMap = activeEnv;
            std.envMapIntensity = resolveA4EnvMapIntensity(std.name, std.metalness) * cabinLights[this.cabinMode].ambient;
            if (!modeOnly) std.needsUpdate = true;
          } else {
            std.envMap = null;
            std.envMapIntensity = std.metalness > 0.6 ? 1.55 : 1.05;
            if (isFloorOrFoot) std.envMapIntensity = 0.12;
            if (!modeOnly) std.needsUpdate = true;
          }
        }
      }
      if (a4 || m.name.startsWith('EXT_') || m.parent?.name.startsWith('EXT_')) {
        m.castShadow = !isFloorOrFoot && !NO_SHADOW_CAST_RE.test(m.name);
        m.receiveShadow = !m.name.startsWith('SCREEN_') && !m.name.startsWith('LED_') && !m.name.startsWith('THROTTLE_LED_');
      } else {
        m.castShadow = false;
        m.receiveShadow = false;
      }
    });

    // Re-bind live screens to match the profile (matte Gazette + subtle anti-glare glass on A4.2/A4.3)
    if (!modeOnly) this.rebindScreensForProfile();
  }

  private rebindScreensForProfile(): void {
    if (!this.glbRoot) return;
    // Dispose previous profile-specific screen materials so profile switches never accumulate GPU resources
    this.disposeTrackedList(this.profileScreenDisposables);
    const a4 = isA4LightingProfile(this.lookProfile);
    const activeEnv = a4 ? (this.a4EnvTex ?? this.defaultEnvTex) : this.defaultEnvTex;

    const bindOne = (
      meshName: string,
      slot: CanvasScreenSlot | null,
      kind: 'display' | 'badge' | 'gazette'
    ) => {
      const obj = this.glbRoot?.getObjectByName(meshName) as THREE.Mesh | undefined;
      if (!obj || !obj.isMesh || !slot) return;
      let mat: THREE.Material;
      if (this.testPattern) {
        mat = new THREE.MeshBasicMaterial({ map: this.patternTexture(meshName, slot), toneMapped: false });
      } else if (!a4) {
        if (kind === 'badge') {
          mat = new THREE.MeshStandardMaterial({
            map: slot.tex,
            emissiveMap: slot.tex,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 0.12,
            roughness: 0.16,
            metalness: 0.04,
          });
        } else if (kind === 'gazette') {
          mat = new THREE.MeshStandardMaterial({
            map: slot.tex,
            emissiveMap: slot.tex,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 0.18,
            roughness: 0.16,
            metalness: 0.04,
          });
        } else {
          mat = new THREE.MeshBasicMaterial({ map: slot.tex, color: 0xffffff });
        }
      } else if (kind === 'gazette') {
        // Matte newsprint paper (fixes Phase A4.0 audit finding: no glossy 0.16 paper!)
        mat = new THREE.MeshStandardMaterial({
          map: slot.tex,
          emissiveMap: slot.tex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.02,
          roughness: 0.90,
          metalness: 0.0,
          envMap: activeEnv,
          envMapIntensity: 0.12,
        });
      } else if (kind === 'badge') {
        mat = new THREE.MeshStandardMaterial({
          map: slot.tex,
          emissiveMap: slot.tex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.06,
          roughness: 0.34,
          metalness: 0.72,
          envMap: activeEnv,
          envMapIntensity: 0.95,
        });
      } else {
        // Subtle anti-glare instrument glass: self-luminous for 100% legibility in sun & eclipse,
        // with delicate clearcoat reflection depth.
        mat = new THREE.MeshPhysicalMaterial({
          map: slot.tex,
          emissiveMap: slot.tex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.92,
          roughness: 0.14,
          metalness: 0.0,
          clearcoat: 0.45,
          clearcoatRoughness: 0.12,
          envMap: activeEnv,
          envMapIntensity: 0.22,
        });
      }
      this.profileScreenDisposables.push(mat);
      obj.material = mat;
    };

    bindOne('SCREEN_MINI_LEFT', this.screenMiniLeft, 'display');
    bindOne('SCREEN_PFD', this.screenPfd, 'display');
    bindOne('SCREEN_RADAR', this.screenRadar, 'display');
    bindOne('SCREEN_CHRONO', this.screenChrono, 'display');
    bindOne('SCREEN_CRT_ALICE', this.screenCrt, 'display');
    bindOne('SCREEN_ALICE_BADGE', this.screenBadge, 'badge');
    bindOne('SCREEN_GAZETTE', this.screenGazette, 'gazette');
    bindOne('SCREEN_OVERHEAD', this.screenOverhead, 'display');
  }

  public getLookProfile(): CockpitLookProfile {
    return this.lookProfile;
  }

  public setLookProfile(profile: CockpitLookProfile): void {
    if (this.lookProfile === profile) return;
    const prevHoloKey = isA44Profile(this.lookProfile) ? 'a4_4' : isA4HologramProfile(this.lookProfile) ? 'a4_3' : 'default';
    const nextHoloKey = isA44Profile(profile) ? 'a4_4' : isA4HologramProfile(profile) ? 'a4_3' : 'default';
    this.lookProfile = profile;
    this.shadowMode = getDefaultShadowModeForProfile(profile);

    if (prevHoloKey !== nextHoloKey) {
      const pos = this.holoRoot.position.clone();
      const scl = this.holoRoot.scale.clone();
      this.motionPivot.remove(this.holoRoot);
      this.disposeObject3DResources(this.holoRoot);
      this.disposeTrackedList(this.profileHoloDisposables);
      const next =
        nextHoloKey === 'default'
          ? this.buildCenterHologram()
          : this.buildA4CenterHologram(nextHoloKey === 'a4_4');
      this.holoRoot = next.root;
      this.attitudeBall = next.ball;
      this.attitudeRing = next.ring;
      this.holoOrbiters = next.orbiters;
      this.holoRoot.position.copy(pos);
      this.holoRoot.scale.copy(scl);
      this.motionPivot.add(this.holoRoot);
    }

    this.applyLightingForProfile();
    this.applyGlbMaterialsForProfile();
  }

  public setShadowMode(mode: CockpitShadowMode): void {
    this.shadowMode = mode;
    this.applyShadowMode();
  }

  public getShadowMode(): CockpitShadowMode {
    return this.shadowMode;
  }

  public setThrustPreview(value?: number): void {
    this.thrustPreview = value === undefined ? undefined : THREE.MathUtils.clamp(value, 0, 1);
  }

  public setHeadLook(yawRad: number, pitchRad: number, qa = false): void {
    const limit = qa ? Math.PI : Math.PI * 0.78;
    this.headLookYaw = THREE.MathUtils.clamp(yawRad, -limit, limit);
    this.headLookPitch = THREE.MathUtils.clamp(pitchRad, -Math.PI * 0.42, Math.PI * 0.36);
    this.headLookEuler.set(this.headLookPitch, this.headLookYaw, 0, 'YXZ');
    this.headLookQuat.setFromEuler(this.headLookEuler);
    if (!this.cameraOverride && !this.focusMoving) {
      this.camera.quaternion.copy(this.headLookQuat);
    }
  }

  public getHeadLook(): { yawRad: number; pitchRad: number } {
    return { yawRad: this.headLookYaw, pitchRad: this.headLookPitch };
  }

  private focusId: string | null = null;
  private focusMoving = false;
  private readonly focusCenter = new THREE.Vector3();
  private readonly focusPosition = new THREE.Vector3();
  private readonly focusRotation = new THREE.Quaternion();
  private readonly focusMatrix = new THREE.Matrix4();

  public get instrumentFocus(): string | null {
    return this.focusId;
  }

  public setAliceCockpitInstrumentFocus(screenId: string | null): void {
    if (screenId !== null && (!screenId.startsWith('SCREEN_') || !this.glbRoot?.getObjectByName(screenId))) return;
    if (screenId === this.focusId) return;
    this.focusId = screenId;
    this.focusMoving = true;
  }

  /** Exit stops frame updates, so complete the return before the next activation. */
  public resetInstrumentView(): void {
    if (!this.focusMoving) return;
    this.focusId = null;
    this.focusMoving = false;
    this.resize(this.lastResizeWidth, this.lastResizeHeight);
  }

  private updateFocus(dt: number): void {
    if (!this.focusMoving || this.cameraOverride || this.vrAttachedRig) return;
    const mesh = this.focusId ? this.glbRoot?.getObjectByName(this.focusId) as THREE.Mesh : null;
    const pos = this.focusPosition;
    const rot = this.focusRotation;
    if (mesh?.isMesh) {
      mesh.updateWorldMatrix(true, false);
      const geo = mesh.geometry;
      if (!geo.boundingBox) geo.computeBoundingBox();
      const bounds = geo.boundingBox!;
      const center = bounds.getCenter(this.focusCenter).applyMatrix4(mesh.matrixWorld);
      const span = bounds.getSize(pos);
      const distance = Math.max(0.09, 0.68 * Math.max(span.x / this.camera.aspect, span.y)
        / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
      pos.set(0, 0, 1).transformDirection(mesh.matrixWorld);
      if (pos.dot(center) > 0) pos.negate();
      pos.multiplyScalar(distance).add(center);
      rot.setFromRotationMatrix(this.focusMatrix.lookAt(pos, center, this.camera.up));
    } else {
      pos.set(0, 0, Math.max(0, 1.35 - this.camera.aspect) * 0.3);
      rot.copy(this.headLookQuat);
    }
    const blend = 1 - Math.exp(-9 * dt);
    this.camera.position.lerp(pos, blend);
    this.camera.quaternion.slerp(rot, blend);
    if (!mesh && this.camera.position.distanceToSquared(pos) < 1e-10 && this.camera.quaternion.angleTo(rot) < 1e-5) {
      this.camera.position.copy(pos);
      this.camera.quaternion.copy(rot);
      this.focusMoving = false;
    }
  }

  public getHeadLookQuaternion(): THREE.Quaternion | null {
    if (this.focusMoving && !this.cameraOverride && !this.vrAttachedRig) return this.camera.quaternion;
    if (Math.abs(this.headLookYaw) < 1e-4 && Math.abs(this.headLookPitch) < 1e-4) return null;
    return this.headLookQuat;
  }

  public setCameraOverride(override: CockpitCameraOverride | null): void {
    this.cameraOverride = override;
    if (override) {
      if (override.fov !== undefined) {
        this.camera.fov = override.fov;
        this.camera.updateProjectionMatrix();
      }
      if (override.pos) {
        this.camera.position.set(override.pos[0], override.pos[1], override.pos[2]);
      }
      if (override.target) {
        this.camera.lookAt(override.target[0], override.target[1], override.target[2]);
      }
    } else {
      this.resize(this.lastResizeWidth, this.lastResizeHeight);
    }
  }

  public getLightingDiagnostics(): Record<string, unknown> {
    return {
      lookProfile: this.lookProfile,
      shadowMode: this.shadowMode,
      shadowAutoUpdate: this.cabinKeyLight.shadow.autoUpdate,
      shadowMapSize: this.cabinKeyLight.shadow.mapSize.x,
      shadowRefreshCount: this.shadowRefreshCount,
      sunVisibility: Number(this.lastSunVisibility.toFixed(4)),
      sunLocalDir: [
        Number(this._sunLocal.x.toFixed(3)),
        Number(this._sunLocal.y.toFixed(3)),
        Number(this._sunLocal.z.toFixed(3)),
      ],
      headYawDeg: THREE.MathUtils.radToDeg(this.headLookYaw),
      sunShadowRefreshes: this.sunShadowRefreshes,
      sunCastShadow: this.sunLight.castShadow,
      ionBounceIntensity: this.ionBounceLight.intensity,
      sunIntensity: Number(this.sunLight.intensity.toFixed(3)),
      cabinMode: this.cabinMode,
      localLightIntensity: this.cabinLocal.intensity,
      cabinKeyIntensity: Number(this.cabinKeyLight.intensity.toFixed(3)),
      cabinKeyCastShadow: this.cabinKeyLight.castShadow,
      hemiIntensity: Number(this.hemiLight.intensity.toFixed(3)),
      rimIntensity: Number(this.rimLight.intensity.toFixed(3)),
      instrumentBounceIntensity: Number(this.instrumentBounceLight.intensity.toFixed(3)),
      consoleGlowIntensity: Number(this.consoleGlowLight.intensity.toFixed(3)),
      consoleGlowDistance: this.consoleGlowLight.distance,
      environmentIntensity: this.scene.environmentIntensity,
    };
  }

  /**
   * Compact procedural placeholder keeping all 8 baseline interactive IDs & >= 24 meshes
   * immediately available synchronously (and in Vitest headless unit tests).
   */
  private buildFallbackCockpit(): void {
    const whiteMat = this.track(new THREE.MeshStandardMaterial({ color: 0xeaf0f6, roughness: 0.24, metalness: 0.08 }));
    const darkMat = this.track(new THREE.MeshStandardMaterial({ color: 0x151d28, roughness: 0.45, metalness: 0.4 }));
    const accentMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x4ae6ff, emissive: 0x1cc8ff, emissiveIntensity: 1.5, roughness: 0.2 })
    );

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.22, -0.34, -0.56),
      new THREE.Vector3(-0.92, 0.30, -0.84),
      new THREE.Vector3(0, 0.52, -0.94),
      new THREE.Vector3(0.92, 0.30, -0.84),
      new THREE.Vector3(1.22, -0.34, -0.56),
    ]);
    this.fallbackGroup.add(new THREE.Mesh(this.track(new THREE.TubeGeometry(archCurve, 32, 0.03, 10, false)), whiteMat));
    this.fallbackGroup.add(new THREE.Mesh(this.track(new THREE.TubeGeometry(archCurve, 32, 0.005, 6, false)), accentMat));

    const dashGeo = this.track(new THREE.BoxGeometry(2.2, 0.28, 0.52));
    const dash = new THREE.Mesh(dashGeo, darkMat);
    dash.position.set(0, -0.44, -0.88);
    this.fallbackGroup.add(dash);

    const registerPlaceholder = (
      id: CockpitInteractiveId,
      pos: THREE.Vector3,
      size: [number, number, number],
      mat: THREE.Material
    ) => {
      const m = new THREE.Mesh(this.track(new THREE.BoxGeometry(...size)), mat);
      m.position.copy(pos);
      m.userData.cockpitAction = id;
      this.fallbackGroup.add(m);
      this.interactiveMeshes.push(m);
      return m;
    };

    registerPlaceholder('mfd-left', new THREE.Vector3(-0.30, -0.30, -0.95), [0.24, 0.15, 0.02], darkMat);
    registerPlaceholder('mfd-right', new THREE.Vector3(0.30, -0.30, -0.95), [0.24, 0.15, 0.02], darkMat);
    registerPlaceholder('prop-gazette', new THREE.Vector3(-0.55, -0.19, -1.03), [0.24, 0.02, 0.16], whiteMat);
    this.throttleLeverPivot = registerPlaceholder('throttle', new THREE.Vector3(-0.72, -0.34, -0.78), [0.10, 0.08, 0.08], whiteMat);
    registerPlaceholder('key-brake', new THREE.Vector3(-0.08, -0.38, -0.74), [0.03, 0.02, 0.03], accentMat);
    registerPlaceholder('key-headlamp', new THREE.Vector3(0.64, -0.38, -0.74), [0.03, 0.02, 0.03], accentMat);
    registerPlaceholder('key-scanner', new THREE.Vector3(0.69, -0.38, -0.74), [0.03, 0.02, 0.03], accentMat);
    registerPlaceholder('key-surprise', new THREE.Vector3(0.08, -0.38, -0.74), [0.03, 0.02, 0.03], accentMat);

    // Extra structural trim meshes so fallback graph stays rich (>24 meshes)
    const trimGeo = this.track(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10));
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(trimGeo, i % 2 === 0 ? whiteMat : accentMat);
      m.position.set(-0.55 + i * 0.10, -0.44, -0.76);
      this.fallbackGroup.add(m);
    }
  }

  /**
   * Asynchronously loads the sculpted Blender 5.0 Draco-compressed `alice_cockpit.glb`
   * and binds all live screens, interactive hitboxes, LEDs & animated pivots.
   */
  private loadBlenderCockpitGlb(): void {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    // Skip network fetch inside jsdom / vitest environments
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;

    const baseUrl = import.meta.env?.BASE_URL ?? './';
    // Cache-bust per build: GitHub Pages caches static assets (max-age=600), which otherwise
    // pairs fresh JS (new camera) with a stale cockpit model after a deploy.
    const buildTag =
      typeof __APP_BUILD_TIME__ === 'string' && __APP_BUILD_TIME__ ? __APP_BUILD_TIME__.replace(/\D/g, '') : '';
    const glbUrl = `${baseUrl}assets/models/alice_cockpit.glb${buildTag ? `?v=${buildTag}` : ''}`;

    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath(`${baseUrl}draco/`);
    loader.setDRACOLoader(draco);
    this.dracoLoader = draco;

    loader.load(
      glbUrl,
      (gltf) => {
        if (this.disposed) {
          this.disposeObject3DResources(gltf.scene);
          return;
        }
        this.mountLoadedGlb(gltf.scene);
      },
      undefined,
      (err) => {
        console.warn('[ALICE Cockpit 3D] Could not load alice_cockpit.glb, keeping fallback:', err);
      }
    );
  }

  private mountLoadedGlb(root: THREE.Group): void {
    this.glbRoot = root;
    this.hasExterior = !!root.getObjectByName('EXT_ALICE_Fuselage');
    if (this.hasExterior) {
      this.motionPivot.add(this.sunLight, this.sunLight.target, this.ionBounceLight);
      this.applyShadowMode();
    }
    this.glbRoot.name = 'ALICE_Blender_GLB';
    this.glbLoaded = true;

    // Hide fallback placeholder once GLB is mounted
    this.fallbackGroup.visible = false;
    this.motionPivot.add(root);

    // Reset rigged collections so all raycasts target the crisp Blender 5.0 GLB meshes
    this.interactiveMeshes = [];
    this.throttleLedMats = [];
    this.toggleSwitches.length = 0;
    this.rockerSwitches.length = 0;

    // Helper: assign cockpitAction to an object & all descendant meshes
    const markInteractive = (obj: THREE.Object3D | null | undefined, id: CockpitInteractiveId) => {
      if (!obj) return;
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.cockpitAction = id;
          this.interactiveMeshes.push(child);
        }
      });
    };

    // Helper: register interactive hitboxes for live 3D CanvasTexture displays
    // (actual profile-specific screen materials are created once in rebindScreensForProfile())
    const registerScreenHitbox = (meshName: string, actionId?: CockpitInteractiveId) => {
      const obj = root.getObjectByName(meshName) as THREE.Mesh | undefined;
      if (!obj || !obj.isMesh) return;
      if (actionId) {
        obj.userData.cockpitAction = actionId;
        this.interactiveMeshes.push(obj);
      }
    };

    // 1. Register interactive hitboxes for all 8 live 3D CanvasTexture displays
    registerScreenHitbox('SCREEN_MINI_LEFT', 'screen-mini-left');
    registerScreenHitbox('SCREEN_PFD', 'screen-pfd');
    registerScreenHitbox('SCREEN_RADAR', 'screen-radar');
    registerScreenHitbox('SCREEN_CHRONO', 'screen-chrono');
    registerScreenHitbox('SCREEN_CRT_ALICE', 'screen-crt');
    registerScreenHitbox('SCREEN_ALICE_BADGE');
    registerScreenHitbox('SCREEN_GAZETTE', 'prop-gazette');
    registerScreenHitbox('SCREEN_OVERHEAD', 'screen-overhead');

    // 2. Anchor the 3D Hologram right on `HOLO_EMITTER_CENTER` (its scale encodes the hologram size)
    const holoAnchor = root.getObjectByName('HOLO_EMITTER_CENTER');
    if (holoAnchor) {
      holoAnchor.updateWorldMatrix(true, false);
      this.holoRoot.position.copy(holoAnchor.position);
      this.holoRoot.scale.copy(holoAnchor.scale);
      this.holoAnchorLocalPos.copy(holoAnchor.position);
    }

    // 3. Bind animated 3D Yokes, Throttle Lever, Thrust LEDs, Rabbit Figurine & Gazette Prop
    this.yokeLeftPivot = root.getObjectByName('PIVOT_YOKE_L') ?? null;
    this.yokeRightPivot = root.getObjectByName('PIVOT_YOKE_R') ?? null;

    this.throttleLeverPivot = root.getObjectByName('PIVOT_THROTTLE_LEVER') ?? null;
    if (this.throttleLeverPivot) {
      this.throttleLeverBaseRotX = this.throttleLeverPivot.rotation.x;
      markInteractive(this.throttleLeverPivot, 'throttle');
    }
    markInteractive(root.getObjectByName('Station_Throttle_Quadrant'), 'throttle');

    for (let i = 0; i < 7; i++) {
      const ledMesh = root.getObjectByName(`THROTTLE_LED_${i}`) as THREE.Mesh | undefined;
      if (ledMesh?.isMesh) {
        const mat = this.track(
          new THREE.MeshStandardMaterial({
            color: 0x4ae6ff,
            emissive: 0x1cc8ff,
            emissiveIntensity: 0.2,
            roughness: 0.25,
          })
        );
        ledMesh.material = mat;
        this.throttleLedMats.push(mat);
      }
    }

    this.gazettePropObj = root.getObjectByName('PROP_GAZETTE') ?? null;
    if (this.gazettePropObj) {
      this.gazetteBaseY = this.gazettePropObj.position.y;
      markInteractive(this.gazettePropObj, 'prop-gazette');
    }

    const rabbitBase = root.getObjectByName('PROP_RABBIT_FIGURINE') ?? null;
    this.rabbitHeadPivot = root.getObjectByName('PIVOT_RABBIT_HEAD') ?? null;
    markInteractive(rabbitBase, 'prop-rabbit');

    // Also make the round Brass Chronometer bezel clickable
    markInteractive(root.getObjectByName('Station_Brass_Chronometer'), 'screen-chrono');

    // 4. Bind Rotary Dials (Speed & Time Warp)
    this.dials.length = 0;
    for (const [name, id, key] of [
      ['PIVOT_DIAL_SPEED', 'dial-speed', 'speed'],
      ['PIVOT_DIAL_WARP', 'dial-warp', 'warp'],
      ['PIVOT_DIAL_STARS', 'dial-stars', 'stars'],
      ['PIVOT_DIAL_EXPOSURE', 'dial-exposure', 'exposure'],
      ['PIVOT_WHEEL_SPEED', 'wheel-speed', 'speed'],
    ] as const) {
      const pivot = root.getObjectByName(name);
      if (!pivot) continue;
      this.dials.push({ pivot, rest: pivot.quaternion.clone(), key, wheel: id === 'wheel-speed', angle: 0 });
      markInteractive(pivot, id);
    }
    markInteractive(root.getObjectByName('Thumbwheel_Frame'), 'wheel-speed');

    // 5. Bind Physical Brushed-Steel Toggle Switches + Individual Emissive Pilot LEDs!
    const toggleSpecs: Array<{
      pivotName: string;
      ledName: string;
      id: CockpitInteractiveId;
      activeColor: number;
    }> = [
      { pivotName: 'PIVOT_SW_LAMP', ledName: 'LED_SW_LAMP', id: 'key-headlamp', activeColor: 0xffc642 },
      { pivotName: 'PIVOT_SW_SCANNER', ledName: 'LED_SW_SCANNER', id: 'key-scanner', activeColor: 0x3ef59b },
      { pivotName: 'PIVOT_SW_ORBITS', ledName: 'LED_SW_ORBITS', id: 'sw-orbits', activeColor: 0x48e4ff },
      { pivotName: 'PIVOT_SW_GRID', ledName: 'LED_SW_GRID', id: 'sw-grid', activeColor: 0x48e4ff },
      { pivotName: 'PIVOT_CENTER_SW_BRAKE', ledName: 'LED_CENTER_SW_BRAKE', id: 'key-brake', activeColor: 0xff4c5e },
      { pivotName: 'PIVOT_CENTER_SW_SURPRISE', ledName: 'LED_CENTER_SW_SURPRISE', id: 'key-surprise', activeColor: 0xc48cff },
      { pivotName: 'PIVOT_SW_AXES', ledName: 'LED_SW_AXES', id: 'sw-axes', activeColor: 0x48e4ff },
      { pivotName: 'PIVOT_SW_HABZONE', ledName: 'LED_SW_HABZONE', id: 'sw-habzone', activeColor: 0x3ef59b },
    ];
    for (const spec of toggleSpecs) {
      const mount = root.getObjectByName(`${spec.pivotName}_Mount`);
      const piv = root.getObjectByName(spec.pivotName);
      if (!piv) continue;
      markInteractive(mount ?? piv, spec.id);
      let ledMat: THREE.MeshStandardMaterial | null = null;
      const ledMesh = root.getObjectByName(spec.ledName) as THREE.Mesh | undefined;
      if (ledMesh?.isMesh) {
        ledMat = this.track(
          new THREE.MeshStandardMaterial({
            color: spec.activeColor,
            emissive: spec.activeColor,
            emissiveIntensity: 0.25,
            roughness: 0.2,
          })
        );
        ledMesh.material = ledMat;
      }
      this.toggleSwitches.push({
        id: spec.id,
        pivot: piv,
        ledMat,
        baseRotX: piv.rotation.x,
        curAngle: -0.35,
        activeColor: spec.activeColor,
      });
    }

    // 6. Bind Illuminated Aviation Rocker Switches (Far-Left, Center, Far-Right)
    const rockerSpecs: Array<{ pivotName: string; id: CockpitInteractiveId; ledColor: number }> = [
      { pivotName: 'PIVOT_ROCKER_STOP', id: 'key-brake', ledColor: 0xff4658 },
      { pivotName: 'PIVOT_ROCKER_BOOST', id: 'rocker-boost', ledColor: 0xffbf38 },
      { pivotName: 'PIVOT_CENTER_FLY', id: 'center-fly', ledColor: 0x4ae6ff },
      { pivotName: 'PIVOT_CENTER_SURPRISE_KEY', id: 'key-surprise', ledColor: 0xffc642 },
      { pivotName: 'PIVOT_ROCKER_SKY', id: 'rocker-sky', ledColor: 0xffb838 },
      { pivotName: 'PIVOT_ROCKER_SNAP', id: 'rocker-snap', ledColor: 0x4ae6ff },
      { pivotName: 'PIVOT_ROCKER_SCALE', id: 'rocker-scale', ledColor: 0x42f59a },
      { pivotName: 'PIVOT_ROCKER_ORBIT', id: 'rocker-orbit', ledColor: 0x4ae6ff },
      { pivotName: 'PIVOT_ROCKER_FREEFLY', id: 'rocker-freefly', ledColor: 0xffc642 },
      { pivotName: 'PIVOT_ROCKER_LAND', id: 'rocker-land', ledColor: 0x42f59a },
      { pivotName: 'PIVOT_ROCKER_MILKYWAY', id: 'rocker-milkyway', ledColor: 0x9fd8ff },
      { pivotName: 'PIVOT_ROCKER_MAGFIELD', id: 'rocker-magfield', ledColor: 0xffb838 },
    ];
    for (const spec of rockerSpecs) {
      const piv = root.getObjectByName(spec.pivotName);
      if (!piv) continue;
      markInteractive(piv, spec.id);
      let ledMat: THREE.MeshStandardMaterial | null = null;
      const ledMesh = root.getObjectByName(`${spec.pivotName}_LED`) as THREE.Mesh | undefined;
      if (ledMesh?.isMesh) {
        ledMat = this.track(
          new THREE.MeshStandardMaterial({
            color: spec.ledColor,
            emissive: spec.ledColor,
            emissiveIntensity: 0.35,
            roughness: 0.2,
          })
        );
        ledMesh.material = ledMat;
      }
      this.rockerSwitches.push({
        id: spec.id,
        pivot: piv,
        ledMat,
        baseRotX: piv.rotation.x,
        curAngle: 0,
      });
    }

    // Apply active look profile (default = legacy behavior; a4_2/a4_3 = WebGPU per-material envMap + shadows + screens)
    this.applyLightingForProfile();
    this.applyGlbMaterialsForProfile();
    this.filterMaterials();
    this.onGlbLoaded?.();
  }

  public getRuntimeAnchorDiagnostics() {
    const loaded = this.glbRoot !== null && this.glbLoaded;
    let screenCount = 0;
    let pivotCount = 0;
    let hasHoloAnchor = false;
    this.glbRoot?.traverse(({ name }) => {
      if (name.startsWith('SCREEN_')) screenCount++;
      if (name.startsWith('PIVOT_')) pivotCount++;
      if (name === 'HOLO_EMITTER_CENTER') hasHoloAnchor = true;
    });
    return {
      loaded, screenCount, pivotCount, hasHoloAnchor,
      ok: loaded && screenCount === 8 && pivotCount === 119 && hasHoloAnchor,
    };
  }

  public isGlbLoaded(): boolean {
    return this.glbLoaded;
  }

  public setHoveredInteractive(id: CockpitInteractiveId | null): void {
    this.hoveredId = id;
  }

  public triggerRabbitBounce(): void {
    this.rabbitBounceVel = 4.5;
  }

  public raycastInteractiveDetailed(ndcX: number, ndcY: number): CockpitRaycastHit | null {
    this._ndc.set(ndcX, ndcY);
    this._raycaster.setFromCamera(this._ndc, this.camera);
    const hits = this._raycaster.intersectObjects(this.interactiveMeshes, false);
    if (hits.length === 0) return null;
    const hit = hits[0];
    const action = hit.object.userData?.cockpitAction as CockpitInteractiveId | undefined;
    if (!action) return null;
    return {
      id: action,
      uv: hit.uv ? { x: hit.uv.x, y: hit.uv.y } : undefined,
    };
  }

  public raycastInteractive(ndcX: number, ndcY: number): CockpitInteractiveId | null {
    return this.raycastInteractiveDetailed(ndcX, ndcY)?.id ?? null;
  }

  /** True when the pointer is over solid cockpit geometry (used to block world hover-picking through the dash). */
  public hitsCockpit(ndcX: number, ndcY: number): boolean {
    const target = this.glbRoot ?? this.fallbackGroup;
    this._ndc.set(ndcX, ndcY);
    this._raycaster.setFromCamera(this._ndc, this.camera);
    return this._raycaster.intersectObject(target, true).length > 0;
  }

  public resize(width: number, height: number): void {
    this.lastResizeWidth = width;
    this.lastResizeHeight = height;
    const aspect = width / Math.max(1, height);
    this.camera.aspect = aspect;
    if (this.cameraOverride) {
      if (this.cameraOverride.fov !== undefined) this.camera.fov = this.cameraOverride.fov;
      this.camera.updateProjectionMatrix();
      return;
    }
    // Keep the design's horizontal field of view; on very wide screens keep the design's vertical FOV.
    const effAspect = Math.min(aspect, COCKPIT_DESIGN_ASPECT);
    let fov = THREE.MathUtils.radToDeg(2 * Math.atan(COCKPIT_HALF_TAN_H / effAspect));
    let pullback = 0;
    if (aspect < 1.35) {
      // Portrait / narrow: cap the FOV and step back a little so the console stays legible
      pullback = (1.35 - aspect) * 0.3;
    }
    fov = Math.min(fov, 74);
    this.camera.fov = Math.round(fov * 100) / 100;
    if (this.focusMoving && !this.cameraOverride) {
      this.camera.updateProjectionMatrix();
      return;
    }
    this.camera.position.set(0, 0, pullback);
    this.camera.lookAt(0, 0, pullback - 1);
    if (Math.abs(this.headLookYaw) >= 1e-4 || Math.abs(this.headLookPitch) >= 1e-4) {
      this.camera.quaternion.copy(this.headLookQuat);
    }
    this.camera.updateProjectionMatrix();
  }

  public attachToVrRig(vrRig: THREE.Group): void {
    if (this.vrAttachedRig === vrRig) return;
    this.detachFromVrRig();
    this.scene.remove(this.cockpitRoot);
    // The cockpit origin is the pilot's eye point -> place it at seated eye height
    this.cockpitRoot.scale.setScalar(1);
    this.cockpitRoot.position.set(0, 1.2, 0);
    this.cockpitRoot.rotation.set(0, 0, 0);
    vrRig.add(this.cockpitRoot);
    this.vrAttachedRig = vrRig;
  }

  public detachFromVrRig(): void {
    if (!this.vrAttachedRig) return;
    this.vrAttachedRig.remove(this.cockpitRoot);
    this.cockpitRoot.scale.setScalar(1);
    this.cockpitRoot.position.set(0, 0, 0);
    this.cockpitRoot.rotation.set(0, 0, 0);
    this.scene.add(this.cockpitRoot);
    this.vrAttachedRig = null;
  }

  public isAttachedToVr(): boolean {
    return this.vrAttachedRig !== null;
  }

  public update(input: CockpitMotionInput): void {
    const dt = Math.min(Math.max(input.delta, 0.001), 0.05);
    this.liveSeconds += dt;
    if (input.dials) {
      const { speed, warp, stars, exposure } = input.dials;
      const normalized = {
        speed: Math.log10(Math.max(speed, 1e-8) / 1e-8) / Math.log10(5e19),
        warp: 0.5 + 0.5 * Math.sign(warp) * Math.log1p(Math.abs(warp)) / Math.log1p(1e10),
        stars: stars / 1.5,
        exposure: Math.log(exposure / 0.1) / Math.log(50),
      };
      for (const dial of this.dials) {
        dial.angle = (0.5 - THREE.MathUtils.clamp(normalized[dial.key], 0, 1)) * Math.PI * 1.5;
        dial.pivot.quaternion.copy(dial.rest);
        if (dial.wheel) dial.pivot.rotateX(dial.angle);
        else dial.pivot.rotateY(dial.angle); // Blender local +Z becomes glTF +Y.
      }
    }

    // 1. Inertial angular rate from world camera quaternion
    let camYawRate = input.yawInput;
    let camPitchRate = input.pitchInput;
    let camRollRate = input.rollInput;

    if (this._hasPrevQuat.value) {
      this._invQuat.copy(this._prevCamQuat).invert();
      this._deltaQuat.copy(this._invQuat).multiply(input.cameraQuat);
      this._euler.setFromQuaternion(this._deltaQuat, 'YXZ');
      camYawRate += THREE.MathUtils.clamp(this._euler.y / dt, -3, 3) * 0.52;
      camPitchRate += THREE.MathUtils.clamp(this._euler.x / dt, -3, 3) * 0.52;
      camRollRate += THREE.MathUtils.clamp(this._euler.z / dt, -3, 3) * 0.52;
    }
    this._prevCamQuat.copy(input.cameraQuat);
    this._hasPrevQuat.value = true;

    const lerpRate = 1 - Math.exp(-8.5 * dt);
    this.smoothYaw = THREE.MathUtils.lerp(this.smoothYaw, THREE.MathUtils.clamp(camYawRate, -2, 2), lerpRate);
    this.smoothPitch = THREE.MathUtils.lerp(this.smoothPitch, THREE.MathUtils.clamp(camPitchRate, -2, 2), lerpRate);
    this.smoothRoll = THREE.MathUtils.lerp(this.smoothRoll, THREE.MathUtils.clamp(camRollRate, -2, 2), lerpRate);
    this.smoothThrust = THREE.MathUtils.lerp(
      this.smoothThrust,
      THREE.MathUtils.clamp(input.throttle, -1, 1),
      1 - Math.exp(-12 * dt)
    );
    this.smoothPointerX = THREE.MathUtils.lerp(this.smoothPointerX, input.pointerNdcX, 1 - Math.exp(-5.5 * dt));
    this.smoothPointerY = THREE.MathUtils.lerp(this.smoothPointerY, input.pointerNdcY, 1 - Math.exp(-5.5 * dt));

    // 2. Subtle cockpit inertia + parallax (gentle so 3D click targets stay rock-steady!)
    if (!this.vrAttachedRig) {
      const hum = Math.abs(this.smoothThrust) * 0.0014 * Math.sin(this.animClock * 42);
      const idleBreath = Math.sin(this.animClock * 1.1) * 0.0014;
      this.motionPivot.position.set(
        -this.smoothYaw * 0.012 - this.smoothPointerX * 0.007,
        -this.smoothPitch * 0.010 - this.smoothPointerY * 0.005 + idleBreath + hum,
        this.smoothThrust * 0.016
      );
      this.motionPivot.rotation.set(
        -this.smoothPitch * 0.018 + this.smoothThrust * 0.008,
        -this.smoothYaw * 0.018 - this.smoothPointerX * 0.006,
        this.smoothYaw * 0.022 - this.smoothRoll * 0.026
      );
    } else {
      this.motionPivot.position.set(0, 0, 0);
      this.motionPivot.rotation.set(0, 0, 0);
    }

    this.updateFocus(dt);

    // 3. Animate foreground pilot yokes
    const stickPitch = THREE.MathUtils.clamp(-this.smoothPitch * 0.22 - this.smoothThrust * 0.12, -0.30, 0.30);
    const stickRoll = THREE.MathUtils.clamp(-this.smoothYaw * 0.20 + this.smoothRoll * 0.22, -0.30, 0.30);
    if (this.yokeLeftPivot) {
      this.yokeLeftPivot.rotation.x = stickPitch;
      this.yokeLeftPivot.rotation.z = stickRoll;
    }
    if (this.yokeRightPivot) {
      this.yokeRightPivot.rotation.x = stickPitch;
      this.yokeRightPivot.rotation.z = stickRoll;
    }

    // 4. Animate physical 3D dual-rail Throttle Lever & 7 glowing cyan/amber/red Thrust LEDs
    if (this.throttleLeverPivot) {
      // Forward thrust (+1) pitches lever forward (-X in Three.js Y-up), reverse pulls back (+X)
      this.throttleLeverPivot.rotation.x = this.throttleLeverBaseRotX - this.smoothThrust * 0.56;
    }
    const thrustLevel = Math.max(Math.abs(this.smoothThrust), input.speedNorm * 0.35);
    const segCount = this.throttleLedMats.length;
    for (let i = 0; i < segCount; i++) {
      const mat = this.throttleLedMats[i];
      const threshold = (i + 0.3) / Math.max(1, segCount);
      const lit = Math.abs(this.smoothThrust) > 0.02 ? thrustLevel >= threshold : i === 0;
      if (this.smoothThrust < -0.05 && lit) {
        mat.color.setHex(0xff7248);
        mat.emissive.setHex(0xff3e20);
        mat.emissiveIntensity = 2.4;
      } else if (lit) {
        const isWarp = i >= 5;
        mat.color.setHex(isWarp ? 0x98ffe0 : 0x52e8ff);
        mat.emissive.setHex(isWarp ? 0x38ffc4 : 0x1ac4ff);
        mat.emissiveIntensity = 1.6 + i * 0.25;
      } else {
        mat.color.setHex(0x16364c);
        mat.emissive.setHex(0x0c4c70);
        mat.emissiveIntensity = 0.22;
      }
    }

    // 5. Spring-damped Astronaut White Rabbit Bobblehead animation!
    if (this.rabbitHeadPivot) {
      const springK = 52;
      const damp = 6.5;
      const acc = -springK * this.rabbitBounceAngle - damp * this.rabbitBounceVel;
      this.rabbitBounceVel += acc * dt;
      this.rabbitBounceAngle += this.rabbitBounceVel * dt;

      const idleNod = Math.sin(this.animClock * 1.9) * 0.035;
      const thrustNod = this.smoothThrust * 0.16 + this.rabbitBounceAngle;
      const hoverTilt = this.hoveredId === 'prop-rabbit' ? 0.12 : 0;
      this.rabbitHeadPivot.rotation.x = THREE.MathUtils.clamp(idleNod + thrustNod, -0.35, 0.35);
      this.rabbitHeadPivot.rotation.z = THREE.MathUtils.clamp(-this.smoothYaw * 0.24 + hoverTilt, -0.32, 0.32);
    }

    // 6. Gentle hover lift on 3D Folded Gazette
    if (this.gazettePropObj) {
      const targetLift = this.hoveredId === 'prop-gazette' ? 1 : 0;
      this.gazetteLift = THREE.MathUtils.lerp(this.gazetteLift, targetLift, 1 - Math.exp(-14 * dt));
      this.gazettePropObj.position.y = this.gazetteBaseY + this.gazetteLift * 0.022;
    }

    // 7. Physical 3D Brushed-Steel Toggle Switches (flip UP when active, DOWN when off!)
    for (const sw of this.toggleSwitches) {
      const isActive =
        (sw.id === 'key-headlamp' && input.headlampActive) ||
        (sw.id === 'key-scanner' && input.scannerActive) ||
        (sw.id === 'sw-orbits' && Boolean(input.orbitsActive)) ||
        (sw.id === 'sw-grid' && Boolean(input.gridActive)) ||
        (sw.id === 'sw-axes' && Boolean(input.axesActive)) ||
        (sw.id === 'sw-habzone' && Boolean(input.habZoneActive)) ||
        (sw.id === 'key-brake' && Math.abs(this.smoothThrust) < 0.03);
      const isHover = this.hoveredId === sw.id;
      const targetAngle = isActive ? -0.36 : 0.36;
      sw.curAngle = THREE.MathUtils.lerp(sw.curAngle, targetAngle, 1 - Math.exp(-18 * dt));
      sw.pivot.rotation.x = sw.baseRotX + sw.curAngle;
      if (sw.ledMat) {
        sw.ledMat.emissiveIntensity = isActive ? 3.2 : isHover ? 1.15 : 0.18;
      }
    }

    // 8. Physical 3D Aviation Rocker Switches
    for (const rk of this.rockerSwitches) {
      const isActive =
        (rk.id === 'rocker-sky' && Boolean(input.constellationsActive)) ||
        (rk.id === 'rocker-scale' && Boolean(input.isRealScale)) ||
        (rk.id === 'rocker-orbit' && input.mode === 'orbit') ||
        (rk.id === 'rocker-freefly' && input.mode === 'freefly') ||
        (rk.id === 'rocker-land' && input.mode === 'surface') ||
        (rk.id === 'rocker-milkyway' && Boolean(input.milkyWayActive)) ||
        (rk.id === 'rocker-magfield' && Boolean(input.magFieldActive)) ||
        (rk.id === 'key-brake' && Math.abs(this.smoothThrust) < 0.03);
      const isHover = this.hoveredId === rk.id;
      const targetAngle = isActive ? -0.14 : 0.12;
      rk.curAngle = THREE.MathUtils.lerp(rk.curAngle, targetAngle, 1 - Math.exp(-18 * dt));
      rk.pivot.rotation.x = rk.baseRotX + rk.curAngle;
      if (rk.ledMat) {
        rk.ledMat.emissiveIntensity = isActive ? 3.2 : isHover ? 1.25 : 0.22;
      }
    }

    // 9. Animate center 3D Hologram (attitude sphere + ecliptic ring + orbiting holo-planets!)
    this._invQuat.copy(input.cameraQuat).invert();
    this.attitudeBall.quaternion.copy(this._invQuat);
    this.attitudeRing.rotation.z = this.animClock * 0.24;
    this.holoOrbiters.rotation.y = this.animClock * 0.42;
    if (this.holoScanRing) {
      const scanPhase = Math.sin(this.animClock * 0.85);
      this.holoScanRing.position.y = scanPhase * 0.068;
      const rScale = Math.sqrt(Math.max(0.08, 1 - scanPhase * scanPhase * 0.60));
      this.holoScanRing.scale.set(rScale, rScale, 1);
    }

    // 10. Dynamic space-synced sunlight & headlamp rim light
    if (input.sunDirWorld && input.sunDirWorld.lengthSq() > 1e-6) {
      this._sunLocal.copy(input.sunDirWorld).applyQuaternion(this._invQuat).normalize();
      this.sunLight.position.copy(this._sunLocal).multiplyScalar(6.0);
    }
    if (this.hasExterior) {
      // The short falloff ends aft of the pilot. Preview never moves controls.
      const drive = this.thrustPreview ?? THREE.MathUtils.clamp(input.throttle, 0, 1);
      this.ionBounceLight.intensity = 0.38 * drive;
      this.lastSunVisibility = THREE.MathUtils.clamp(input.sunVisibility ?? 1, 0, 1);
      if (!isA4LightingProfile(this.lookProfile)) this.sunLight.intensity = 0.9 * this.lastSunVisibility;
      // Cache independently of the cabin key. Ignore sub-pixel sun drift.
      if (this.sunLight.castShadow && this.lastSunVisibility > 0 &&
          (this.shadowMode === 'live_1024' || this.shadowSunDir.distanceToSquared(this._sunLocal) > 1e-5)) {
        this.shadowSunDir.copy(this._sunLocal);
        this.sunLight.shadow.needsUpdate = true;
        this.sunShadowRefreshes++;
      }
    }
    this.headlampRimLight.intensity = THREE.MathUtils.lerp(
      this.headlampRimLight.intensity,
      input.headlampActive ? (isA4LightingProfile(this.lookProfile) ? 1.45 : 2.4) : 0,
      1 - Math.exp(-10 * dt)
    );
    if (isA4LightingProfile(this.lookProfile)) {
      const a44 = isA44Profile(this.lookProfile);
      const targetVis = input.sunVisibility !== undefined ? THREE.MathUtils.clamp(input.sunVisibility, 0, 1) : 1.0;
      this.lastSunVisibility = targetVis;
      const eclipseFactor = 1 - targetVis;
      this.sunLight.intensity = (a44 ? 1.95 : 1.75) * targetVis;
      if (a44) {
        this.hemiLight.intensity = 0.32 + eclipseFactor * 0.08;
        this.rimLight.intensity = 0.22 + eclipseFactor * 0.08;
        this.instrumentBounceLight.intensity = 0.09 + eclipseFactor * 0.08;
      }
      const baseGlow = a44 ? 0.23 : isA4HologramProfile(this.lookProfile) ? 0.21 : 0.15;
      this.consoleGlowLight.intensity =
        baseGlow + Math.abs(this.smoothThrust) * 0.045 + Math.sin(this.animClock * 2.5) * 0.015;
      this.invalidateShadowCacheIfControlsMoved();
    } else {
      this.lastSunVisibility = 1.0;
      this.consoleGlowLight.intensity =
        0.88 + Math.abs(this.smoothThrust) * 0.45 + Math.sin(this.animClock * 2.5) * 0.08;
    }
    // Scale only values freshly recomputed above. External sunlight stays independent.
    const gain = cabinLights[this.cabinMode].ambient;
    this.consoleGlowLight.intensity *= gain;
    if (isA44Profile(this.lookProfile)) {
      this.hemiLight.intensity *= gain;
      this.rimLight.intensity *= gain;
      this.instrumentBounceLight.intensity *= gain;
    }
  }

  /** Fast (~30 Hz) refresh of primary attitude & radar 3D screens. */
  public redrawFastDisplays(pfd: AttitudePfdState, radar: NavRadarState): void {
    if (this.screenPfd) {
      drawAttitudePfd(this.screenPfd.ctx, this.screenPfd.width, this.screenPfd.height, pfd);
      this.screenPfd.tex.needsUpdate = true;
    }
    if (this.screenRadar) {
      drawNavRadarScope(this.screenRadar.ctx, this.screenRadar.width, this.screenRadar.height, radar);
      this.screenRadar.tex.needsUpdate = true;
    }
  }

  /** Medium (~8 Hz) refresh of Mini-MFD, Brass Chronometer, ALICE CRT, overhead status & Gazette date. */
  public redrawAuxiliaryDisplays(
    input: Pick<CockpitLiveDisplaysInput, 'miniLeft' | 'chrono' | 'crt' | 'dateStr'> & { overhead?: OverheadStatusState }
  ): void {
    if (this.screenOverhead && input.overhead) {
      drawOverheadStatus(
        this.screenOverhead.ctx,
        this.screenOverhead.width,
        this.screenOverhead.height,
        input.overhead
      );
      this.screenOverhead.tex.needsUpdate = true;
    }
    if (this.screenMiniLeft) {
      drawMiniLeftMfd(
        this.screenMiniLeft.ctx,
        this.screenMiniLeft.width,
        this.screenMiniLeft.height,
        input.miniLeft
      );
      this.screenMiniLeft.tex.needsUpdate = true;
    }
    if (this.screenChrono) {
      drawBrassChronometerDial(
        this.screenChrono.ctx,
        this.screenChrono.width,
        this.screenChrono.height,
        input.chrono
      );
      this.screenChrono.tex.needsUpdate = true;
    }
    if (this.screenCrt) {
      drawRabbitCopilotCrt(this.screenCrt.ctx, this.screenCrt.width, this.screenCrt.height, input.crt);
      this.screenCrt.tex.needsUpdate = true;
    }
    if (this.screenGazette && input.dateStr !== this.lastGazetteDate) {
      this.lastGazetteDate = input.dateStr;
      drawGazetteFrontPage(
        this.screenGazette.ctx,
        this.screenGazette.width,
        this.screenGazette.height,
        input.dateStr
      );
      this.screenGazette.tex.needsUpdate = true;
    }
  }

  /** Backwards-compatible helper kept for legacy callers & tests. */
  public redrawMfds(snap: CockpitTelemetrySnapshot): void {
    if (this.screenCrt) {
      drawRabbitCopilotCrt(this.screenCrt.ctx, this.screenCrt.width, this.screenCrt.height, {
        animClock: this.animClock,
        mood: snap.rabbitMood,
        isThrusting: snap.isThrusting,
        isWarp: Math.abs(snap.throttle) > 0.78,
        title: snap.rabbitTipTitle,
        body: snap.rabbitTipBody,
        headlampActive: snap.headlampActive,
        scannerActive: snap.scannerActive,
      });
      this.screenCrt.tex.needsUpdate = true;
    }
  }

  private aaMode: CockpitAaMode = 'baseline';
  private resolve: CockpitResolve | null = null;
  private overlayCalls = 0;
  private destinationSamples = 0;
  private readonly originalRoughness = new WeakMap<THREE.MeshStandardMaterial, number>();

  private filterMaterials(): void {
    this.glbRoot?.traverse(obj => {
      if (!(obj instanceof THREE.Mesh) || obj.name.startsWith('SCREEN_')) return;
      for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) {
        if (!(mat instanceof THREE.MeshStandardMaterial) || mat.metalness < 0.3) continue;
        const original = this.originalRoughness.get(mat) ?? mat.roughness;
        this.originalRoughness.set(mat, original);
        mat.roughness = this.aaMode === 'filtered_materials' ? Math.max(original, 0.42) : original;
      }
    });
  }

  public setAliceCockpitAaMode(mode: CockpitAaMode): void {
    if (mode === this.aaMode) return;
    this.resolve?.dispose();
    this.resolve = mode === 'msaa4' || mode === 'supersample_1_5x' ? new CockpitResolve(mode) : null;
    this.aaMode = mode;
    this.filterMaterials();
  }

  public getOptics() {
    const orbit = this.toggleSwitches.find(sw => sw.id === 'sw-orbits');
    const project = (obj?: THREE.Object3D) => obj?.getWorldPosition(new THREE.Vector3()).project(this.camera).toArray();
    return {
      aaMode: this.aaMode, overlayCalls: this.overlayCalls, destinationSamples: this.destinationSamples,
      instrumentFocus: this.focusId,
      testPattern: this.testPattern, anisotropy: this.screenAnisotropy,
      orbitAngle: orbit?.curAngle, orbitNdc: project(orbit?.pivot),
      dials: this.dials.map(({ pivot, angle }) => ({ name: pivot.name, angle, ndc: project(pivot) })),
    };
  }

  public render(renderer: AppRenderer): void {
    if (this.vrAttachedRig) return;
    const caps = (renderer as AppRenderer & { capabilities?: { getMaxAnisotropy?: () => number } }).capabilities;
    const max = renderer.getMaxAnisotropy?.() || caps?.getMaxAnisotropy?.() || 16;
    if (max !== this.screenAnisotropy) {
      this.screenAnisotropy = max;
      for (const tex of this.screenTextures) {
        tex.anisotropy = max;
        tex.needsUpdate = true;
      }
    }
    const prevAutoClear = renderer.autoClear;
    this.destinationSamples = renderer.getRenderTarget()?.samples ?? renderer.samples;
    const calls = renderer.info.render.drawCalls;
    renderer.autoClear = false;
    try {
      if (this.resolve) this.resolve.render(renderer, this.scene, this.camera);
      else {
        renderer.clearDepth();
        renderer.render(this.scene, this.camera);
      }
      this.overlayCalls = renderer.info.render.drawCalls - calls;
    } finally {
      renderer.autoClear = prevAutoClear;
    }
  }

  public dispose(): void {
    this.resolve?.dispose();
    this.disposed = true;
    this.detachFromVrRig();
    this.dracoLoader?.dispose();
    this.dracoLoader = null;
    this.sunLight.shadow.dispose();
    this.cabinKeyLight.shadow.map?.dispose();
    this.cabinKeyLight.shadow.map = null;
    if (this.glbRoot) {
      this.motionPivot.remove(this.glbRoot);
      this.disposeObject3DResources(this.glbRoot);
      this.glbRoot = null;
      this.glbLoaded = false;
    }
    this.disposeTrackedList(this.profileScreenDisposables);
    this.disposeTrackedList(this.profileHoloDisposables);
    this.disposeTrackedList(this.disposables);
  }
}
