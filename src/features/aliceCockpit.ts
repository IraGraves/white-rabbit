/**
 * @file aliceCockpit.ts
 * @description ALICE Spaceship Pilot Cockpit 4.0 (toggle with `K`) & 3D Camera-Mounted
 * Spaceship Headlamp Spotlight (toggle with `L`).
 *
 * Full-diegetic Blender 5.0 3D Cockpit + Direct 3D Interaction:
 *  - Sculpted white-ceramic & brushed-titanium 3D cockpit (`AliceCockpit3DScene`) with
 *    live 3D CanvasTexture screens, hovering center Hologram, 3D Astronaut Rabbit bobblehead,
 *    draggable dual-rail 3D Throttle, drag-to-steer 3D Artificial Horizon PFD, interactive
 *    3D Astrogation Radar MFD (+ 18-world glass quick-picker), round Brass Chronometer,
 *    4 flipping brushed-steel toggle switches, illuminated rocker bank & folded 3D Gazette.
 *  - Crisp aviation 3D hover tooltips + compact overhead canopy strip (`ALICE MK-III`) +
 *    optional `⊞` collapsible touch/quick-control deck (hidden by default on desktop so the
 *    pure 3D cockpit shines unobstructed!).
 */
import { isQaTimeFixed, qaSeconds } from '../core/qaClock';
import * as THREE from 'three';
import { CockpitNavigation, cockpitOrbitsActive, setCockpitOrbits } from './aliceCockpitNav';
import { AU_TO_SCENE, config } from '../config';
import { appEvents } from '../core/eventBus';
import type { AppRenderer } from '../core/rendererTypes';
import { getLocale, LOCALE_CHANGE_EVENT } from '../i18n';
import type { CelestialBodyData, OriginAwareControls, PlanetWrapper } from '../types';
import {
  AliceCockpit3DScene,
  type CockpitAaMode,
  cabinLightModes,
  type CabinLightMode,
  type CockpitRaycastHit,
  type CockpitTelemetrySnapshot,
  type PipBoyTab,
} from './aliceCockpit3D';
import {
  computeSingleBodySunVisibility,
  isA4LightingProfile,
  setCockpitLookProfile as setGlobalCockpitLookProfile,
  setCockpitShadowModeOverride,
  type CockpitCameraOverride,
  type CockpitLookProfile,
  type CockpitShadowMode,
} from './aliceCockpitLookProfiles';
import {
  drawAttitudePfd,
  drawNavRadarScope,
  drawRabbitCopilotCrt,
  overheadZoneAt,
  type RadarBlip,
} from './aliceCockpitInstruments';
import { applyScalePreset, getScalePreset } from './autoScale';
import {
  CAMERA_MODE_CHANGE_EVENT,
  type CameraMode,
  getCameraMode,
  getCockpitFlightMetrics,
  getFreeFlySpeed,
  setCameraMode,
  setCockpitSteer,
  setCockpitThrottle,
  setFreeFlySpeed,
} from './cameraNavigation';
import { flyToExtragalacticLandmark } from './extragalacticUniverse';
import { focusOnObject, getFocusedObject, getFocusedSurfaceMetrics, showFocusNotification } from './focusMode';
import { flyToGalacticDso3D } from './galacticDeepSky3D';
import { formatSpeedScenePerSec } from './navigation/hudFormatters';
import {
  hasCutawayForBody,
  isCutawayActiveForBody,
  setCutawayActiveForBody,
} from './planetaryCutaways';
import {
  hasGraticuleForBody,
  isGraticuleVisibleForBody,
  setGraticuleVisibleForBody,
} from './planetaryGraticule';
import {
  hasSurfaceLabelsForBody,
  isSurfaceLabelsVisibleForBody,
  setSurfaceLabelsVisibleForBody,
} from './planetaryNomenclature';

export const COCKPIT_CHANGE_EVENT = 'whiterabbit:cockpit-changed';

export interface AliceCockpitOptions {
  renderer?: AppRenderer | null;
  planets?: PlanetWrapper[];
  sun?: THREE.Mesh | null;
  getVrRig?: () => THREE.Group | null;
  /** Re-applies `config` to the whole 3D scene (orbits, constellations, Milky Way, axes, ...). */
  onSceneSync?: () => void;
}

export interface CockpitDestination {
  id: string;
  label: string;
  labelDe?: string;
  badge: string;
  kind: 'sun' | 'body' | 'dso' | 'extragalactic';
  target: string;
  tip: string;
  tipDe?: string;
}

export const COCKPIT_DESTINATIONS: readonly CockpitDestination[] = [
  {
    id: 'earth',
    label: 'Earth',
    labelDe: 'Erde',
    badge: 'HOME',
    kind: 'body',
    target: 'Earth',
    tip: 'Try Land mode or flip Scanner to slice open Earth’s molten core!',
    tipDe: 'Starte Landung oder schalte den Scanner ein, um den Erdkern zu sehen!',
  },
  {
    id: 'moon',
    label: 'Moon',
    labelDe: 'Mond',
    badge: 'MOON',
    kind: 'body',
    target: 'Moon',
    tip: 'Flip Headlamp (L) ON to illuminate shadowed polar craters!',
    tipDe: 'Schalte die Bordlampe (L) ein, um dunkle Polarkrater auszuleuchten!',
  },
  {
    id: 'mars',
    label: 'Mars',
    labelDe: 'Mars',
    badge: 'PLANET',
    kind: 'body',
    target: 'Mars',
    tip: 'Switch to Land to glide low over Valles Marineris & Olympus Mons!',
    tipDe: 'Wechsle auf Landung für Tiefflüge über Valles Marineris & Olympus Mons!',
  },
  {
    id: 'saturn',
    label: 'Saturn',
    labelDe: 'Saturn',
    badge: 'RINGS',
    kind: 'body',
    target: 'Saturn',
    tip: 'Dip close to the icy rings — sunlight scatters right through!',
    tipDe: 'Fliege dicht an die Eisringe heran — das Sonnenlicht streut direkt hindurch!',
  },
  {
    id: 'jupiter',
    label: 'Jupiter',
    labelDe: 'Jupiter',
    badge: 'GIANT',
    kind: 'body',
    target: 'Jupiter',
    tip: 'Speed up the Chronometer to watch Galilean moon shadows transit!',
    tipDe: 'Beschleunige das Chronometer, um Mondschatten über Jupiter wandern zu sehen!',
  },
  {
    id: 'europa',
    label: 'Europa',
    labelDe: 'Europa',
    badge: 'OCEAN',
    kind: 'body',
    target: 'Europa',
    tip: 'Flip Scanner ON to inspect the global ocean beneath Europa’s ice!',
    tipDe: 'Schalte den Scanner ein für den verborgenen Ozean unter Europas Eis!',
  },
  {
    id: 'enceladus',
    label: 'Enceladus',
    labelDe: 'Enceladus',
    badge: 'GEYSER',
    kind: 'body',
    target: 'Enceladus',
    tip: 'Check the south pole for erupting water-ice geysers!',
    tipDe: 'Schau zum Südpol — dort sprühen aktive Wassereis-Geysire ins All!',
  },
  {
    id: 'titan',
    label: 'Titan',
    labelDe: 'Titan',
    badge: 'HAZE',
    kind: 'body',
    target: 'Titan',
    tip: 'Golden nitrogen haze hides liquid methane seas below.',
    tipDe: 'Goldener Stickstoffdunst verhüllt flüssige Methanseen am Boden.',
  },
  {
    id: 'io',
    label: 'Io',
    labelDe: 'Io',
    badge: 'VOLCANO',
    kind: 'body',
    target: 'Io',
    tip: 'Rotate to the nightside to spot glowing volcanic lava calderas!',
    tipDe: 'Drehe auf die Nachtseite, um glühende Vulkankrater zu entdecken!',
  },
  {
    id: 'sun',
    label: 'Sun',
    labelDe: 'Sonne',
    badge: 'STAR',
    kind: 'sun',
    target: 'Sun',
    tip: 'Watch magnetic plasma loops arch above the churning photosphere!',
    tipDe: 'Beobachte magnetische Plasmabögen über der brodelnden Photosphäre!',
  },
  {
    id: 'mercury',
    label: 'Mercury',
    labelDe: 'Merkur',
    badge: 'PLANET',
    kind: 'body',
    target: 'Mercury',
    tip: 'Scanner reveals Mercury’s giant iron core (85% of its radius)!',
    tipDe: 'Der Scanner zeigt Merkurs riesigen Eisenkern (85 % seines Radius)!',
  },
  {
    id: 'venus',
    label: 'Venus',
    labelDe: 'Venus',
    badge: 'PLANET',
    kind: 'body',
    target: 'Venus',
    tip: 'Thick sulfuric clouds hide a 462 °C volcanic world.',
    tipDe: 'Dichte Schwefelsäurewolken verbergen eine 462 °C heiße Vulkanwelt.',
  },
  {
    id: 'uranus',
    label: 'Uranus',
    labelDe: 'Uranus',
    badge: 'ICE',
    kind: 'body',
    target: 'Uranus',
    tip: 'Tilted 98° on its side with razor-thin dark rings!',
    tipDe: 'Um 98° auf die Seite gekippt — mit hauchdünnen dunklen Ringen!',
  },
  {
    id: 'neptune',
    label: 'Neptune',
    labelDe: 'Neptun',
    badge: 'ICE',
    kind: 'body',
    target: 'Neptune',
    tip: 'Supersonic methane winds — try visiting its moon Triton too!',
    tipDe: 'Überschall-Methanstürme — besuche auch seinen Mond Triton!',
  },
  {
    id: 'pluto',
    label: 'Pluto',
    labelDe: 'Pluto',
    badge: 'DWARF',
    kind: 'body',
    target: 'Pluto',
    tip: 'Spot the bright nitrogen-ice heart Tombaugh Regio!',
    tipDe: 'Entdecke das helle Stickstoffeis-Herz Tombaugh Regio!',
  },
  {
    id: 'm42',
    label: 'Orion Nebula',
    labelDe: 'Orionnebel',
    badge: 'NEBULA',
    kind: 'dso',
    target: 'm42',
    tip: '1,344 ly away — a glowing stellar nursery in 3D!',
    tipDe: '1.344 Lj entfernt — eine leuchtende Sternenwiege in 3D!',
  },
  {
    id: 'sgr_a',
    label: 'Sagittarius A*',
    labelDe: 'Sagittarius A*',
    badge: 'BH',
    kind: 'dso',
    target: 'sgr_a',
    tip: 'Our Milky Way’s 4-million-solar-mass supermassive black hole!',
    tipDe: 'Das 4 Millionen Sonnenmassen schwere Schwarze Loch unserer Milchstraße!',
  },
  {
    id: 'm31',
    label: 'Andromeda M31',
    labelDe: 'Andromeda M31',
    badge: 'GALAXY',
    kind: 'extragalactic',
    target: 'm31',
    tip: '2.54 million light-years away — 1 trillion stars!',
    tipDe: '2,54 Millionen Lichtjahre entfernt — 1 Billion Sterne!',
  },
] as const;

const TIME_WARP_STEPS = [0, 1, 60, 3600, 86400, 86400 * 10, 86400 * 60];

export function readCockpitDials(speed: number) {
  return {
    speed,
    warp: config.stop ? 0 : config.simulationSpeed,
    stars: config.starBrightness,
    exposure: config.gamma,
  };
}

let activeCockpit: AliceCockpitController | null = null;

export function toggleAliceCockpit(): boolean {
  return activeCockpit?.toggleCockpit() ?? false;
}

export function isAliceCockpitActive(): boolean {
  return activeCockpit?.isCockpitActive() ?? false;
}

export function toggleAliceHeadlamp(): boolean {
  return activeCockpit?.toggleHeadlamp() ?? false;
}

export function isAliceHeadlampActive(): boolean {
  return activeCockpit?.isHeadlampActive() ?? false;
}

export function setAliceCockpitLookProfile(profile: CockpitLookProfile): void {
  setGlobalCockpitLookProfile(profile);
  activeCockpit?.cockpit3D.setLookProfile(profile);
}

export function setAliceCockpitShadowMode(mode: CockpitShadowMode): void {
  setCockpitShadowModeOverride(mode);
  activeCockpit?.cockpit3D.setShadowMode(mode);
}

export function setAliceCockpitCameraOverride(override: CockpitCameraOverride | null): void {
  activeCockpit?.cockpit3D.setCameraOverride(override);
}

let cabinLightMode: CabinLightMode = 'flight';

export function getAliceCockpitCabinLightMode(): CabinLightMode {
  return cabinLightMode;
}

export function setAliceCockpitCabinLightMode(mode: CabinLightMode): void {
  if (!cabinLightModes.includes(mode)) throw new RangeError('Unknown cabin lighting mode');
  cabinLightMode = mode;
  activeCockpit?.setCabinLightMode(mode);
}

export function setAliceCockpitHeadLook(yawDeg: number, pitchDeg: number): void {
  activeCockpit?.cockpit3D.setHeadLook((yawDeg * Math.PI) / 180, (pitchDeg * Math.PI) / 180, true);
}

export function setAliceCockpitThrustPreview(value?: number): void {
  activeCockpit?.cockpit3D.setThrustPreview(value);
}

export function getAliceCockpitRuntimeAnchors() {
  return activeCockpit?.cockpit3D.getRuntimeAnchorDiagnostics() ?? {
    loaded: false, screenCount: 0, pivotCount: 0, hasHoloAnchor: false, ok: false,
  };
}

export function setAliceCockpitScreenTestPattern(enabled: boolean): void {
  activeCockpit?.cockpit3D.setAliceCockpitScreenTestPattern(enabled);
}

export function setAliceCockpitInstrumentFocus(screenId: string | null): void {
  activeCockpit?.cockpit3D.setAliceCockpitInstrumentFocus(screenId);
}

export function setAliceCockpitAaMode(mode: CockpitAaMode): void {
  activeCockpit?.cockpit3D.setAliceCockpitAaMode(mode);
}

export function getAliceCockpitOptics() {
  return activeCockpit?.cockpit3D.getOptics() ?? null;
}

export function getAliceCockpitLightingDiagnostics(): Record<string, unknown> | null {
  return activeCockpit?.cockpit3D.getLightingDiagnostics() ?? null;
}

/** Synthesizes a subtle, tactile cockpit toggle click or chime without external audio files. */
function playCockpitTone(freq: number, durationSec = 0.055, type: OscillatorType = 'sine', gainVal = 0.036): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!playCockpitTone._ctx) {
      playCockpitTone._ctx = new AudioCtx();
    }
    const ctx = playCockpitTone._ctx;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 1.1), now + durationSec);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // AudioContext blocked or unavailable in headless environments
  }
}
playCockpitTone._ctx = null as AudioContext | null;

function isGerman(): boolean {
  return getLocale() === 'de';
}

export class AliceCockpitController {
  private readonly camera: THREE.Camera;
  private readonly controls: OriginAwareControls;
  private readonly options: AliceCockpitOptions;
  private readonly navigation = new CockpitNavigation();
  public readonly cockpit3D: AliceCockpit3DScene;

  private cockpitActive = false;
  private headPointerId: number | null = null;
  private readonly headHint = document.createElement('span');
  private headlampActive = false;
  private quickDeckOpen = false;
  private pickerOpen = false;
  private destIndex = 0;
  private tipIndex = 0;
  private pipTabIndex = 0;
  private readonly pipTabs: readonly PipBoyTab[] = ['TIP', 'STAT', 'NAV', 'SCAN'];

  private throttleVal = 0; // -1..+1
  private stickSteerX = 0; // -1..+1
  private stickSteerY = 0; // -1..+1
  private rollHold = 0; // -1..+1
  private isDraggingThrottle = false;
  private isDraggingStick = false;

  // Direct 3D drag states on the Blender 5.0 3D instruments
  private dragging3dThrottle = false;
  private drag3dStartY = 0;
  private drag3dStartThrottle = 0;
  private drag3dMoved = false;
  private dragging3dPfd = false;
  private drag3dPfdStartX = 0;
  private drag3dPfdStartY = 0;
  private lastChronoClickMs = 0;
  private lastHoveredHit: CockpitRaycastHit | null = null;

  private lastHudMs = 0;
  private lastGaugeMs = 0;
  private lastFrameMs = 0;
  private liveSeconds = 0;

  private get animClock(): number {
    return qaSeconds(this.liveSeconds);
  }
  private pointerNdcX = 0;
  private pointerNdcY = 0;

  private readonly headlampLight: THREE.SpotLight;
  private readonly headlampTarget: THREE.Object3D;
  private readonly _sunDirTmp = new THREE.Vector3(1, 0.25, 0.5);
  private readonly _camPosTmp = new THREE.Vector3();
  private readonly _realCamPosTmp = new THREE.Vector3();
  private readonly _sunPosTmp = new THREE.Vector3();
  private readonly _bodyPosTmp = new THREE.Vector3();
  private readonly _relTmp = new THREE.Vector3();
  private readonly _eclipseSunVecTmp = new THREE.Vector3();
  private readonly _eclipseBodyVecTmp = new THREE.Vector3();
  private readonly _invQuatTmp = new THREE.Quaternion();
  private readonly _eulerTmp = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly _radarBlips: RadarBlip[] = [];

  // DOM overlay elements
  private readonly overlayEl: HTMLDivElement;
  private readonly reticleEl: HTMLDivElement;
  private readonly tooltip3dEl: HTMLDivElement;
  private readonly pickerEl: HTMLDivElement;
  private readonly deckEl: HTMLDivElement;
  private readonly deckToggleBtn: HTMLButtonElement;

  // Overhead canopy status bar
  private readonly topTelemetryEl: HTMLSpanElement;
  private readonly topFrameEl: HTMLSpanElement;

  // Collapsible 2D Touch / Quick-Control Deck elements (hidden by default on desktop!)
  private readonly throttleTrackEl: HTMLDivElement;
  private readonly throttleHandleEl: HTMLDivElement;
  private readonly throttleLedEls: HTMLSpanElement[];
  private readonly throttleStateEl: HTMLSpanElement;
  private readonly speedReadoutEl: HTMLSpanElement;
  private readonly pfdCanvas: HTMLCanvasElement;
  private readonly pfdCtx: CanvasRenderingContext2D | null;
  private readonly pfdAttReadoutEl: HTMLSpanElement;
  private readonly radarCanvas: HTMLCanvasElement;
  private readonly radarCtx: CanvasRenderingContext2D | null;
  private readonly destNameEl: HTMLSpanElement;
  private readonly destBadgeEl: HTMLSpanElement;
  private readonly targetDistEl: HTMLSpanElement;
  private readonly modeBtns = new Map<CameraMode, HTMLButtonElement>();
  private readonly clockDateEl: HTMLSpanElement;
  private readonly clockTimeEl: HTMLSpanElement;
  private readonly timeLabelEl: HTMLSpanElement;
  private readonly timePauseBtn: HTMLButtonElement;
  private readonly scaleToggleBtn: HTMLButtonElement;
  private readonly swLampBtn: HTMLButtonElement;
  private readonly swScanBtn: HTMLButtonElement;
  private readonly swOrbitsBtn: HTMLButtonElement;
  private readonly swGridBtn: HTMLButtonElement;
  private readonly swSkyBtn: HTMLButtonElement;
  private readonly swSnapBtn: HTMLButtonElement;
  private readonly crtCanvas: HTMLCanvasElement;
  private readonly crtCtx: CanvasRenderingContext2D | null;

  private readonly cleanups: Array<() => void> = [];

  constructor(
    camera: THREE.Camera,
    controls: OriginAwareControls,
    scene: THREE.Scene,
    options: AliceCockpitOptions = {}
  ) {
    this.camera = camera;
    this.controls = controls;
    this.options = options;
    activeCockpit = this;

    // 1. Real 3D Spaceship Headlamp mounted directly onto the active world camera
    this.headlampLight = new THREE.SpotLight(0xeef6ff, 0, 200, Math.PI * 0.24, 0.55, 1.2);
    this.headlampLight.position.set(0, 0, 0);
    this.headlampTarget = new THREE.Object3D();
    this.headlampTarget.position.set(0, 0, -10);
    this.headlampLight.target = this.headlampTarget;
    this.headlampLight.visible = false;

    camera.add(this.headlampLight);
    camera.add(this.headlampTarget);
    if (!camera.parent) {
      scene.add(camera);
    }

    // 2. High-craft Blender 5.0 + Live WebGPU 3D ALICE Cockpit Interior
    this.cockpit3D = new AliceCockpit3DScene();
    if (typeof window !== 'undefined') {
      this.cockpit3D.resize(window.innerWidth, window.innerHeight);
    }
    this.cockpit3D.onGlbLoaded = () => {
      // The flight status now lives on the 3D overhead pod -> hide the HTML fallback bar
      this.overlayEl?.classList.add('alice-glb-ready');
    };

    // 3. Slim Overhead Canopy Status Strip + 3D Hover Tooltip + 18-World Quick Picker + Optional ⊞ Touch Deck
    this.overlayEl = document.createElement('div');
    this.overlayEl.className = 'alice-cockpit-overlay';
    this.overlayEl.setAttribute('aria-label', 'ALICE Pilot Cockpit Instruments');
    this.overlayEl.innerHTML = this.buildCockpitMarkup();
    this.headHint.hidden = true;
    this.headHint.style.cssText = `
      position:absolute; bottom:4%; left:50%; transform:translateX(-50%); pointer-events:none;
      font:11px/1.5 system-ui; color:#fff1d8; background:#141820aa; border-radius:12px;
      padding:3px 10px; width:max-content; max-width:90%; text-align:center; opacity:0;`;
    this.overlayEl.appendChild(this.headHint);
    document.body.appendChild(this.overlayEl);

    this.reticleEl = this.overlayEl.querySelector('.alice-reticle') as HTMLDivElement;
    this.tooltip3dEl = this.overlayEl.querySelector('.alice-3d-tooltip') as HTMLDivElement;
    this.pickerEl = this.overlayEl.querySelector('.alice-dest-picker') as HTMLDivElement;
    this.deckEl = this.overlayEl.querySelector('.alice-flight-deck') as HTMLDivElement;
    this.deckToggleBtn = this.overlayEl.querySelector('[data-act="toggle-deck"]') as HTMLButtonElement;

    this.topTelemetryEl = this.overlayEl.querySelector('.alice-top-telemetry') as HTMLSpanElement;
    this.topFrameEl = this.overlayEl.querySelector('.alice-top-frame') as HTMLSpanElement;

    this.throttleTrackEl = this.overlayEl.querySelector('.alice-throttle-track') as HTMLDivElement;
    this.throttleHandleEl = this.overlayEl.querySelector('.alice-throttle-handle') as HTMLDivElement;
    this.throttleLedEls = Array.from(this.overlayEl.querySelectorAll<HTMLSpanElement>('.alice-tled'));
    this.throttleStateEl = this.overlayEl.querySelector('.alice-throttle-state') as HTMLSpanElement;
    this.speedReadoutEl = this.overlayEl.querySelector('.alice-speed-readout') as HTMLSpanElement;

    this.pfdCanvas = this.overlayEl.querySelector('.alice-pfd-canvas') as HTMLCanvasElement;
    this.pfdCtx = this.pfdCanvas.getContext('2d');
    this.pfdAttReadoutEl = this.overlayEl.querySelector('.alice-pfd-readout') as HTMLSpanElement;

    this.radarCanvas = this.overlayEl.querySelector('.alice-radar-canvas') as HTMLCanvasElement;
    this.radarCtx = this.radarCanvas.getContext('2d');
    this.destNameEl = this.overlayEl.querySelector('.alice-dest-name') as HTMLSpanElement;
    this.destBadgeEl = this.overlayEl.querySelector('.alice-dest-badge') as HTMLSpanElement;
    this.targetDistEl = this.overlayEl.querySelector('.alice-target-dist') as HTMLSpanElement;

    this.clockDateEl = this.overlayEl.querySelector('.alice-clock-date') as HTMLSpanElement;
    this.clockTimeEl = this.overlayEl.querySelector('.alice-clock-time') as HTMLSpanElement;
    this.timeLabelEl = this.overlayEl.querySelector('.alice-time-label') as HTMLSpanElement;
    this.timePauseBtn = this.overlayEl.querySelector('[data-act="time-toggle"]') as HTMLButtonElement;
    this.scaleToggleBtn = this.overlayEl.querySelector('[data-act="scale-toggle"]') as HTMLButtonElement;

    this.swLampBtn = this.overlayEl.querySelector('[data-act="headlamp"]') as HTMLButtonElement;
    this.swScanBtn = this.overlayEl.querySelector('[data-act="scanner"]') as HTMLButtonElement;
    this.swOrbitsBtn = this.overlayEl.querySelector('[data-act="orbits"]') as HTMLButtonElement;
    this.swGridBtn = this.overlayEl.querySelector('[data-act="grid"]') as HTMLButtonElement;
    this.swSkyBtn = this.overlayEl.querySelector('[data-act="constellations"]') as HTMLButtonElement;
    this.swSnapBtn = this.overlayEl.querySelector('[data-act="snap"]') as HTMLButtonElement;

    this.crtCanvas = this.overlayEl.querySelector('.alice-crt-canvas') as HTMLCanvasElement;
    this.crtCtx = this.crtCanvas.getContext('2d');

    this.overlayEl.querySelectorAll<HTMLButtonElement>('.alice-mode-btn').forEach((btn) => {
      const m = btn.dataset.mode as CameraMode;
      if (m) this.modeBtns.set(m, btn);
    });

    this.renderDestinationPickerItems();
    this.applyLocaleLabels();
    this.bindEvents();
    this.syncDestinationUi();
    this.setCabinLightMode(cabinLightMode);
    this.syncThrottleUi();
    this.syncButtonsUi();
  }

  private buildCockpitMarkup(): string {
    const ledBars = Array.from({ length: 9 }, (_, i) => `<span class="alice-tled" data-idx="${i}"></span>`).join('');
    return `
      <!-- Subtle translucent HUD center crosshair on cockpit canopy glass -->
      <div class="alice-reticle" aria-hidden="true">
        <div class="alice-reticle-ring"></div>
        <div class="alice-reticle-cross alice-reticle-h"></div>
        <div class="alice-reticle-cross alice-reticle-v"></div>
        <div class="alice-reticle-dot"></div>
      </div>

      <!-- Crisp Aviation 3D Hover Tooltip (appears when pointing at 3D switches, dials & MFDs) -->
      <div class="alice-3d-tooltip" role="status" aria-live="polite"></div>

      <!-- Glassmorphic 18-World Astrogation Quick-Picker Popover (opened from 3D Radar MFD) -->
      <div class="alice-dest-picker" role="dialog" aria-label="ALICE Astrogation Target Selector">
        <div class="alice-picker-hdr">
          <span class="alice-picker-title" data-i18n-slot="picker-title">ASTROGATION · ZIELWAHL</span>
          <div class="alice-picker-actions">
            <button type="button" class="alice-picker-surprise" data-act="surprise">✨ <span data-i18n-slot="picker-random">Zufall</span></button>
            <button type="button" class="alice-picker-close" data-act="close-picker" aria-label="Close">✕</button>
          </div>
        </div>
        <div class="alice-picker-grid"></div>
      </div>

      <!-- Compact Overhead Canopy Frame Bar (nests cleanly inside the 3D top canopy status pod) -->
      <div class="alice-overhead-bar" role="region" aria-label="ALICE Canopy Status Bar">
        <div class="alice-overhead-left">
          <span class="alice-serial-badge"><span class="alice-live-dot"></span>ALICE MK-IV</span>
          <span class="alice-top-telemetry">ERDE · 0 km</span>
          <span class="alice-top-frame">HELIO</span>
        </div>
        <div class="alice-overhead-right">
          <button type="button" class="alice-top-btn alice-top-gazette" data-act="open-news" title="The Cosmic Gazette (J)">
            🗞 <span data-i18n-slot="gazette-short">Gazette</span>
          </button>
          <button type="button" class="alice-top-btn" data-act="cabin-light">☼</button>
          <button type="button" class="alice-top-btn alice-top-deck" data-act="toggle-deck" title="Kompakte Schnell-Steuerleiste ein-/ausblenden">
            ⊞
          </button>
          <button type="button" class="alice-top-btn alice-top-exit" data-act="exit" title="Cockpit verlassen (K)">
            ✕ <span data-i18n-slot="exit">Aussteigen (K)</span>
          </button>
        </div>
      </div>

      <!-- Optional Collapsible 2D Quick-Control Deck (Hidden by default on desktop — toggled via ⊞ or auto on small screens) -->
      <div class="alice-flight-deck" role="region" aria-label="ALICE Quick Flight Console">
        <div class="alice-deck-rim" aria-hidden="true"></div>
        <div class="alice-deck-grid">
          <section class="alice-bay alice-bay-throttle" aria-label="Ion Throttle Quadrant">
            <header class="alice-bay-hdr">
              <span class="alice-screw"></span>
              <span class="alice-bay-title" data-i18n-slot="bay-thrust">SCHUB</span>
              <span class="alice-throttle-state" data-state="stop">STOP</span>
              <span class="alice-screw"></span>
            </header>
            <div class="alice-throttle-body">
              <div class="alice-tled-col" aria-hidden="true">${ledBars}</div>
              <div class="alice-throttle-quadrant">
                <div class="alice-throttle-scale" aria-hidden="true"><span>WARP</span><span>0</span><span>REV</span></div>
                <div class="alice-throttle-track" role="slider" tabindex="0" aria-label="Ion Thrust Lever" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0">
                  <div class="alice-throttle-slot"></div>
                  <div class="alice-throttle-detent"></div>
                  <div class="alice-throttle-handle" style="top:50%"><span class="alice-handle-grip"></span></div>
                </div>
              </div>
              <div class="alice-throttle-side">
                <button type="button" class="alice-stop-guard" data-act="brake" title="Not-Stopp / Full Stop"><span class="alice-stop-cap">STOP</span></button>
                <div class="alice-speed-stepper">
                  <button type="button" class="alice-step-btn" data-act="speed-up">+</button>
                  <span class="alice-speed-readout">12 u/s</span>
                  <button type="button" class="alice-step-btn" data-act="speed-down">−</button>
                </div>
              </div>
            </div>
          </section>

          <section class="alice-bay alice-bay-pfd" aria-label="Artificial Horizon & Flight Stick">
            <header class="alice-bay-hdr">
              <span class="alice-screw"></span>
              <span class="alice-bay-title" data-i18n-slot="bay-attitude">FLUGLAGE</span>
              <span class="alice-pfd-readout">HDG 000°</span>
              <span class="alice-screw"></span>
            </header>
            <div class="alice-pfd-bezel"><canvas class="alice-pfd-canvas" width="166" height="118"></canvas></div>
            <div class="alice-trim-row">
              <button type="button" class="alice-trim-btn" data-roll="1">↺ Q</button>
              <button type="button" class="alice-trim-btn alice-trim-center" data-act="steer-zero">═</button>
              <button type="button" class="alice-trim-btn" data-roll="-1">E ↻</button>
            </div>
          </section>

          <section class="alice-bay alice-bay-nav" aria-label="Astrogation Computer & Radar">
            <header class="alice-bay-hdr">
              <span class="alice-screw"></span>
              <span class="alice-bay-title" data-i18n-slot="bay-nav">ASTROGATION</span>
              <span class="alice-target-dist">0.00 AU</span>
              <span class="alice-screw"></span>
            </header>
            <div class="alice-nav-body">
              <div class="alice-radar-bezel"><canvas class="alice-radar-canvas" width="114" height="114"></canvas></div>
              <div class="alice-nav-controls">
                <div class="alice-mode-bank" role="group">
                  <button type="button" class="alice-mode-btn" data-mode="orbit"><span class="alice-ind-dot"></span><span data-i18n-slot="mode-orbit">ORBIT</span></button>
                  <button type="button" class="alice-mode-btn" data-mode="freefly"><span class="alice-ind-dot"></span><span data-i18n-slot="mode-freefly">FREIFLUG</span></button>
                  <button type="button" class="alice-mode-btn" data-mode="surface"><span class="alice-ind-dot"></span><span data-i18n-slot="mode-surface">LANDUNG</span></button>
                </div>
                <div class="alice-dest-carousel">
                  <button type="button" class="alice-rocker-btn" data-act="dest-prev">‹</button>
                  <button type="button" class="alice-dest-screen" data-act="toggle-picker">
                    <span class="alice-dest-badge">HOME</span>
                    <span class="alice-dest-name">Erde</span>
                  </button>
                  <button type="button" class="alice-rocker-btn" data-act="dest-next">›</button>
                </div>
                <div class="alice-nav-actions">
                  <button type="button" class="alice-fly-key" data-act="dest-fly">▶ <span data-i18n-slot="btn-fly">FLIEGEN</span></button>
                  <button type="button" class="alice-jump-key" data-act="surprise">✨</button>
                </div>
              </div>
            </div>
          </section>

          <section class="alice-bay alice-bay-chrono" aria-label="Mission Chronometer & Scale">
            <header class="alice-bay-hdr">
              <span class="alice-screw"></span>
              <span class="alice-bay-title" data-i18n-slot="bay-chrono">CHRONOMETER</span>
              <span class="alice-time-label">1×</span>
              <span class="alice-screw"></span>
            </header>
            <div class="alice-clock-lcd">
              <span class="alice-clock-date">2026-12-23</span>
              <span class="alice-clock-time">00:00:00 UTC</span>
            </div>
            <div class="alice-chrono-rocker">
              <button type="button" class="alice-rocker-btn" data-act="time-slower">⏪</button>
              <button type="button" class="alice-rocker-btn alice-rocker-play" data-act="time-toggle">▶</button>
              <button type="button" class="alice-rocker-btn" data-act="time-faster">⏩</button>
              <button type="button" class="alice-rocker-btn alice-rocker-now" data-act="time-now"><span data-i18n-slot="btn-now">JETZT</span></button>
            </div>
            <button type="button" class="alice-scale-switch" data-act="scale-toggle">
              <span class="alice-scale-led"></span>
              <span class="alice-scale-label">500× ÜBERSICHT</span>
            </button>
          </section>

          <section class="alice-bay alice-bay-systems" aria-label="Ship Avionics Toggle Switches">
            <header class="alice-bay-hdr">
              <span class="alice-screw"></span>
              <span class="alice-bay-title" data-i18n-slot="bay-systems">BORDSYSTEME</span>
              <span class="alice-screw"></span>
            </header>
            <div class="alice-toggle-grid">
              <button type="button" class="alice-flip-sw alice-sw-amber" data-act="headlamp"><span class="alice-flip-led"></span><span class="alice-flip-housing"><span class="alice-flip-bat"></span></span><span class="alice-flip-lbl" data-i18n-slot="sw-lamp">LAMPE</span></button>
              <button type="button" class="alice-flip-sw alice-sw-green" data-act="scanner"><span class="alice-flip-led"></span><span class="alice-flip-housing"><span class="alice-flip-bat"></span></span><span class="alice-flip-lbl" data-i18n-slot="sw-scan">SCANNER</span></button>
              <button type="button" class="alice-flip-sw alice-sw-cyan" data-act="orbits"><span class="alice-flip-led"></span><span class="alice-flip-housing"><span class="alice-flip-bat"></span></span><span class="alice-flip-lbl" data-i18n-slot="sw-orbits">ORBITS</span></button>
              <button type="button" class="alice-flip-sw alice-sw-cyan" data-act="grid"><span class="alice-flip-led"></span><span class="alice-flip-housing"><span class="alice-flip-bat"></span></span><span class="alice-flip-lbl" data-i18n-slot="sw-grid">GRADNETZ</span></button>
              <button type="button" class="alice-flip-sw alice-sw-violet" data-act="constellations"><span class="alice-flip-led"></span><span class="alice-flip-housing"><span class="alice-flip-bat"></span></span><span class="alice-flip-lbl" data-i18n-slot="sw-sky">STERNBILD</span></button>
              <button type="button" class="alice-flip-sw alice-sw-amber alice-sw-momentary" data-act="snap"><span class="alice-flip-led"></span><span class="alice-flip-housing"><span class="alice-flip-bat"></span></span><span class="alice-flip-lbl" data-i18n-slot="sw-snap">FOTO</span></button>
            </div>
          </section>

          <section class="alice-bay alice-bay-crt" aria-label="White Rabbit Co-Pilot Comms">
            <header class="alice-bay-hdr">
              <span class="alice-screw"></span>
              <span class="alice-bay-title" data-i18n-slot="bay-comms">BORD-FUNK</span>
              <span class="alice-crt-ch">CH-01</span>
              <span class="alice-screw"></span>
            </header>
            <button type="button" class="alice-crt-bezel" data-act="next-tip"><canvas class="alice-crt-canvas" width="210" height="106"></canvas></button>
            <button type="button" class="alice-gazette-slot" data-act="open-news">🗞 <span data-i18n-slot="btn-gazette">THE COSMIC GAZETTE</span></button>
          </section>
        </div>
      </div>
    `;
  }

  private renderDestinationPickerItems(): void {
    const grid = this.pickerEl.querySelector('.alice-picker-grid');
    if (!grid) return;
    const de = isGerman();
    grid.innerHTML = COCKPIT_DESTINATIONS.map((d, idx) => {
      const name = de && d.labelDe ? d.labelDe : d.label;
      const activeCls = idx === this.destIndex ? ' active' : '';
      return `<button type="button" class="alice-picker-item${activeCls}" data-pick-idx="${idx}">
        <span class="alice-picker-badge">${d.badge}</span>
        <span class="alice-picker-name">${name}</span>
      </button>`;
    }).join('');
  }

  private setPickerOpen(open: boolean): void {
    this.pickerOpen = open;
    this.pickerEl.classList.toggle('open', open);
    if (open) {
      this.tooltip3dEl.classList.remove('visible');
      this.renderDestinationPickerItems();
    }
  }

  private applyLocaleLabels(): void {
    const de = isGerman();
    const map: Record<string, string> = de
      ? {
          'gazette-short': 'Gazette',
          exit: 'Aussteigen (K)',
          'picker-title': 'ASTROGATION · ZIELWAHL',
          'picker-random': 'Zufall',
          'bay-thrust': 'SCHUB',
          'bay-attitude': 'FLUGLAGE',
          'bay-nav': 'ASTROGATION',
          'bay-chrono': 'CHRONOMETER',
          'bay-systems': 'BORDSYSTEME',
          'bay-comms': 'BORD-FUNK',
          'mode-orbit': 'ORBIT',
          'mode-freefly': 'FREIFLUG',
          'mode-surface': 'LANDUNG',
          'btn-fly': 'FLIEGEN',
          'btn-now': 'JETZT',
          'sw-lamp': 'LAMPE',
          'sw-scan': 'SCANNER',
          'sw-orbits': 'ORBITS',
          'sw-grid': 'GRADNETZ',
          'sw-sky': 'STERNBILD',
          'sw-snap': 'FOTO',
          'btn-gazette': 'THE COSMIC GAZETTE',
        }
      : {
          'gazette-short': 'Gazette',
          exit: 'Exit (K)',
          'picker-title': 'ASTROGATION · DESTINATIONS',
          'picker-random': 'Random',
          'bay-thrust': 'THRUST',
          'bay-attitude': 'ATTITUDE',
          'bay-nav': 'ASTROGATION',
          'bay-chrono': 'CHRONOMETER',
          'bay-systems': 'SYSTEMS',
          'bay-comms': 'CO-PILOT',
          'mode-orbit': 'ORBIT',
          'mode-freefly': 'FREE-FLY',
          'mode-surface': 'LAND',
          'btn-fly': 'FLY',
          'btn-now': 'NOW',
          'sw-lamp': 'LAMP',
          'sw-scan': 'SCAN',
          'sw-orbits': 'ORBITS',
          'sw-grid': 'GRID',
          'sw-sky': 'SKY',
          'sw-snap': 'SNAP',
          'btn-gazette': 'THE COSMIC GAZETTE',
        };
    for (const [slot, label] of Object.entries(map)) {
      const el = this.overlayEl.querySelector<HTMLElement>(`[data-i18n-slot="${slot}"]`);
      if (el) el.textContent = label;
    }
    this.renderDestinationPickerItems();
    this.syncDestinationUi();
    this.syncButtonsUi();
  }

  private describe3DControl(hit: CockpitRaycastHit): string {
    const de = isGerman();
    const onOff = (v: boolean) => (v ? (de ? 'EIN' : 'ON') : de ? 'AUS' : 'OFF');
    switch (hit.id) {
      case 'throttle':
        return de
          ? `SCHUBHEBEL (${this.throttleStateEl.textContent}) · Ziehen oder Mausrad`
          : `ION THROTTLE (${this.throttleStateEl.textContent}) · Drag or Wheel`;
      case 'screen-pfd':
      case 'mfd-left':
        return de
          ? 'FLUGLAGE / HORIZONT · Ziehen zum Steuern im Freiflug'
          : 'ATTITUDE PFD · Drag on glass to steer in Free-Fly';
      case 'screen-radar':
      case 'mfd-right': {
        // glTF UV origin is top-left: v=0 top, v=1 bottom -> bottom softkeys are uv.y > 0.83
        if (hit.uv && hit.uv.y > 0.83) {
          if (hit.uv.x < 0.14) return de ? 'Vorheriges Ziel ‹' : 'Previous Destination ‹';
          if (hit.uv.x < 0.54) return de ? 'Ziel-Liste öffnen (18 Welten) ▾' : 'Open Destination Picker (18 Worlds) ▾';
          if (hit.uv.x < 0.68) return de ? 'Nächstes Ziel ›' : 'Next Destination ›';
          if (hit.uv.x < 0.88) return de ? 'Autopilot starten ▶ FLIEGEN' : 'Engage Autopilot ▶ FLY';
          return de ? 'Überraschungs-Sprung im Kosmos ✨' : 'Surprise Cosmic Jump ✨';
        }
        return de ? 'ASTROGATIONS-RADAR · Klick für Zielwahl (18 Welten) & Autopilot' : 'ASTROGATION RADAR · Click for 18-World Picker & Autopilot';
      }
      case 'screen-mini-left':
        return de ? 'ANTRIEB & MODUS · Klick für Geschwindigkeit, Modus & 1:1 Maßstab' : 'DRIVE & MODE · Click for Speed, Mode & Scale';
      case 'screen-chrono':
        return de
          ? `MESSING-CHRONOMETER (${this.formatTimeWarp()}) · Klick ⏪/⏸/⏩ · Doppelklick JETZT · Mausrad`
          : `BRASS CHRONOMETER (${this.formatTimeWarp()}) · Click ⏪/⏸/⏩ · DblClick NOW · Wheel`;
      case 'screen-crt':
        return de ? 'ALICE BORD-FUNK · Klicken für nächsten Tipp' : 'ALICE CO-PILOT CRT · Click for next tip';
      case 'prop-gazette':
        return de ? 'THE COSMIC GAZETTE · Klicken zum Lesen (J)' : 'THE COSMIC GAZETTE · Click to read (J)';
      case 'prop-rabbit':
        return de ? 'WEISSES KANINCHEN · Klicken zum Grüßen!' : 'ASTRONAUT WHITE RABBIT · Click to say hi!';
      case 'key-headlamp':
        return de
          ? `BORDLAMPE (L) · ${onOff(this.headlampActive)}`
          : `HEADLAMP (L) · ${onOff(this.headlampActive)}`;
      case 'key-scanner':
        return de
          ? `RÖNTGEN-SCANNER · ${onOff(this.isScannerActiveForFocused())}`
          : `X-RAY SCANNER · ${onOff(this.isScannerActiveForFocused())}`;
      case 'sw-orbits':
        return de
          ? `ORBIT-LINIEN · ${onOff(cockpitOrbitsActive())}`
          : `ORBIT LINES · ${onOff(cockpitOrbitsActive())}`;
      case 'sw-grid':
        return de
          ? `GRADNETZ · ${onOff(this.isGridActiveForFocused())}`
          : `LAT/LON GRID · ${onOff(this.isGridActiveForFocused())}`;
      case 'key-brake':
        return de ? 'NOT-STOPP · Triebwerke sofort stoppen' : 'FULL STOP · Cut thrusters immediately';
      case 'key-surprise':
        return de ? 'ZUFALLSSPRUNG ✨ · Zu einer überraschenden Welt fliegen' : 'SURPRISE JUMP ✨ · Fly to a random world';
      case 'center-fly': {
        const d = COCKPIT_DESTINATIONS[this.destIndex];
        const lbl = de && d.labelDe ? d.labelDe : d.label;
        return de ? `AUTOPILOT ▶ FLIEGEN (${lbl})` : `AUTOPILOT ▶ FLY (${lbl})`;
      }
      case 'dial-speed':
        return de
          ? `REISEGESCHWINDIGKEIT (${formatSpeedScenePerSec(getFreeFlySpeed())}) · Klick / Mausrad`
          : `CRUISE SPEED (${formatSpeedScenePerSec(getFreeFlySpeed())}) · Click / Wheel`;
      case 'dial-warp':
        return de
          ? `ZEITRAFFER (${this.formatTimeWarp()}) · Klick / Mausrad`
          : `TIME WARP (${this.formatTimeWarp()}) · Click / Wheel`;
      case 'rocker-boost':
        return de ? 'SCHUB-STUFE +2.5× · Reisegeschwindigkeit erhöhen' : 'SPEED BOOST +2.5×';
      case 'rocker-sky':
        return de ? `STERNBILDER · ${onOff(Boolean(config.showZodiacs))}` : `CONSTELLATIONS · ${onOff(Boolean(config.showZodiacs))}`;
      case 'rocker-snap':
        return de ? 'FOTO · Raum-Postkarte speichern' : 'SNAP · Save Space Postcard';
      case 'rocker-scale':
        return de
          ? `MASSSTAB · ${getScalePreset() === 'Realistic' ? '1:1 ECHT' : '500× ÜBERSICHT'}`
          : `SCALE · ${getScalePreset() === 'Realistic' ? '1:1 REAL' : '500× OVERVIEW'}`;
      case 'rocker-orbit':
        return 'ORBIT-MODUS';
      case 'rocker-freefly':
        return de ? 'FREIFLUG-MODUS' : 'FREE-FLY MODE';
      case 'rocker-land':
        return de ? 'LANDUNG / TIEFFLUG' : 'SURFACE / LAND MODE';
      case 'rocker-milkyway':
        return de ? `MILCHSTRASSE · ${onOff(Boolean(config.showMilkyWay))}` : `MILKY WAY · ${onOff(Boolean(config.showMilkyWay))}`;
      case 'rocker-magfield':
        return de
          ? `MAGNETFELDER · ${onOff(Boolean(config.showMagneticFields))}`
          : `MAGNETIC FIELDS · ${onOff(Boolean(config.showMagneticFields))}`;
      case 'sw-axes':
        return de ? `ROTATIONSACHSEN · ${onOff(Boolean(config.showAxes))}` : `ROTATION AXES · ${onOff(Boolean(config.showAxes))}`;
      case 'sw-habzone':
        return de
          ? `HABITABLE ZONE · ${onOff(Boolean(config.showHabitableZone))}`
          : `HABITABLE ZONE · ${onOff(Boolean(config.showHabitableZone))}`;
      case 'dial-stars':
        return de
          ? `STERNHELLIGKEIT ${Math.round(config.starBrightness * 100)} % · Klick / Mausrad`
          : `STAR BRIGHTNESS ${Math.round(config.starBrightness * 100)} % · Click / Wheel`;
      case 'dial-exposure':
        return de
          ? `BELICHTUNG ${config.gamma.toFixed(1)} · Klick / Mausrad`
          : `EXPOSURE ${config.gamma.toFixed(1)} · Click / Wheel`;
      case 'wheel-speed':
        return de
          ? `TRIMMRAD REISEGESCHW. (${formatSpeedScenePerSec(getFreeFlySpeed())}) · oben/unten / Mausrad`
          : `CRUISE TRIM WHEEL (${formatSpeedScenePerSec(getFreeFlySpeed())}) · top/bottom / Wheel`;
      case 'screen-overhead': {
        const zone = hit.uv ? overheadZoneAt(hit.uv.x) : null;
        if (zone === 'gazette') return de ? 'THE COSMIC GAZETTE öffnen (J)' : 'Open THE COSMIC GAZETTE (J)';
        if (zone === 'deck') return de ? 'Schnell-Steuerleiste ein/aus' : 'Toggle quick-control deck';
        if (zone === 'exit') return de ? 'Cockpit verlassen (K)' : 'Exit cockpit (K)';
        return de ? 'FLUGSTATUS · Ziel, Distanz & Bordzeit' : 'FLIGHT STATUS · target, distance & ship time';
      }
      default:
        return '';
    }
  }

  private update3DTooltip(hit: CockpitRaycastHit | null, clientX: number, clientY: number): void {
    if (!hit || this.dragging3dThrottle || this.dragging3dPfd || this.pickerOpen) {
      this.tooltip3dEl.classList.remove('visible');
      return;
    }
    const text = this.describe3DControl(hit);
    if (!text) {
      this.tooltip3dEl.classList.remove('visible');
      return;
    }
    this.tooltip3dEl.textContent = text;
    const x = Math.max(120, Math.min(window.innerWidth - 120, clientX));
    const y = Math.max(58, clientY - 26);
    this.tooltip3dEl.style.left = `${x}px`;
    this.tooltip3dEl.style.top = `${y}px`;
    this.tooltip3dEl.classList.add('visible');
  }

  private bindEvents(): void {
    // 1. Tactile DOM buttons (Overhead bar, Destination Picker, Optional Quick-Deck)
    this.overlayEl.addEventListener('click', (e) => {
      const pickBtn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-pick-idx]');
      if (pickBtn) {
        e.stopPropagation();
        const idx = Number(pickBtn.dataset.pickIdx);
        if (Number.isFinite(idx) && idx >= 0 && idx < COCKPIT_DESTINATIONS.length) {
          this.destIndex = idx;
          this.syncDestinationUi();
          this.setPickerOpen(false);
          playCockpitTone(660, 0.08, 'sine');
          this.flyToDestination(COCKPIT_DESTINATIONS[this.destIndex]);
        }
        return;
      }

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-act],[data-mode]');
      if (!target) return;
      e.stopPropagation();

      const mode = target.dataset.mode as CameraMode | undefined;
      if (mode) {
        playCockpitTone(520, 0.05);
        setCameraMode(mode);
        if (mode !== 'freefly') {
          this.resetThrottle();
          this.resetSteer();
        }
        this.syncButtonsUi();
        return;
      }

      const act = target.dataset.act;
      if (!act) return;
      this.handleControlAction(act);
    });

    // 2. Collapsible Quick-Deck Vertical Throttle Pointer Drag
    const setThrottleFromClientY = (clientY: number) => {
      const rect = this.throttleTrackEl.getBoundingClientRect();
      if (rect.height <= 4) return;
      const norm = 1 - ((clientY - rect.top) / rect.height) * 2;
      let clamped = Math.max(-1, Math.min(1, norm));
      if (Math.abs(clamped) < 0.07) clamped = 0;
      this.applyThrottle(clamped);
    };

    this.throttleTrackEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.isDraggingThrottle = true;
      try {
        this.throttleTrackEl.setPointerCapture?.(e.pointerId);
      } catch {
        // Synthetic pointerId
      }
      setThrottleFromClientY(e.clientY);
      playCockpitTone(340 + Math.abs(this.throttleVal) * 220, 0.035, 'triangle', 0.025);
    });
    this.throttleTrackEl.addEventListener('pointermove', (e) => {
      if (!this.isDraggingThrottle) return;
      e.stopPropagation();
      setThrottleFromClientY(e.clientY);
    });
    const endDeckThrottle = (e: PointerEvent) => {
      if (!this.isDraggingThrottle) return;
      this.isDraggingThrottle = false;
      try {
        this.throttleTrackEl.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore
      }
    };
    this.throttleTrackEl.addEventListener('pointerup', endDeckThrottle);
    this.throttleTrackEl.addEventListener('pointercancel', endDeckThrottle);

    // 3. Collapsible Quick-Deck Artificial Horizon Drag
    const setStickFromDeckPointer = (clientX: number, clientY: number) => {
      const rect = this.pfdCanvas.getBoundingClientRect();
      if (rect.width <= 4 || rect.height <= 4) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.54;
      const maxR = Math.min(rect.width, rect.height) * 0.42;
      let nx = (clientX - cx) / Math.max(10, maxR);
      let ny = (clientY - cy) / Math.max(10, maxR);
      const len = Math.hypot(nx, ny);
      if (len > 1) {
        nx /= len;
        ny /= len;
      }
      this.stickSteerX = nx;
      this.stickSteerY = ny;
      if (getCameraMode() !== 'freefly') {
        setCameraMode('freefly');
        this.syncButtonsUi();
      }
      setCockpitSteer(-nx, -ny, this.rollHold);
    };

    this.pfdCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.isDraggingStick = true;
      try {
        this.pfdCanvas.setPointerCapture?.(e.pointerId);
      } catch {
        // Synthetic
      }
      setStickFromDeckPointer(e.clientX, e.clientY);
    });
    this.pfdCanvas.addEventListener('pointermove', (e) => {
      if (!this.isDraggingStick) return;
      e.stopPropagation();
      setStickFromDeckPointer(e.clientX, e.clientY);
    });
    const endDeckStick = (e: PointerEvent) => {
      if (!this.isDraggingStick) return;
      this.isDraggingStick = false;
      try {
        this.pfdCanvas.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore
      }
      this.stickSteerX = 0;
      this.stickSteerY = 0;
      setCockpitSteer(0, 0, this.rollHold);
    };
    this.pfdCanvas.addEventListener('pointerup', endDeckStick);
    this.pfdCanvas.addEventListener('pointercancel', endDeckStick);

    // 4. Roll Hold Trim Buttons in Quick-Deck
    this.overlayEl.querySelectorAll<HTMLButtonElement>('[data-roll]').forEach((btn) => {
      const dir = Number(btn.dataset.roll) || 0;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (getCameraMode() !== 'freefly') {
          setCameraMode('freefly');
          this.syncButtonsUi();
        }
        this.rollHold = dir;
        btn.classList.add('active');
        setCockpitSteer(-this.stickSteerX, -this.stickSteerY, this.rollHold);
      });
      const stopRoll = () => {
        if (this.rollHold === dir) {
          this.rollHold = 0;
          setCockpitSteer(-this.stickSteerX, -this.stickSteerY, 0);
        }
        btn.classList.remove('active');
      };
      btn.addEventListener('pointerup', stopRoll);
      btn.addEventListener('pointerleave', stopRoll);
      btn.addEventListener('pointercancel', stopRoll);
    });

    // 5. Keyboard shortcuts (K = cockpit, L = headlamp, Escape closes destination picker)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyK') {
        e.preventDefault();
        this.toggleCockpit();
      } else if (this.cockpitActive && e.code === 'KeyI' && !e.altKey && !e.shiftKey &&
                 !e.defaultPrevented && !(e.target as HTMLElement | null)?.isContentEditable) {
        e.preventDefault();
        this.handleControlAction('cabin-light');
      } else if (e.code === 'KeyL') {
        e.preventDefault();
        this.toggleHeadlamp();
      } else if (e.code === 'Escape' && this.pickerOpen) {
        this.setPickerOpen(false);
      }
    };
    // Consume only the study's Escape before navigation exits free flight or body focus.
    const onFocusEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !this.cockpitActive || !this.cockpit3D.instrumentFocus) return;
      if ((event.target as HTMLElement | null)?.closest?.('input,textarea,select,[contenteditable=true]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      this.cockpit3D.setAliceCockpitInstrumentFocus(null);
    };
    window.addEventListener('keydown', onFocusEscape, true);
    window.addEventListener('keydown', onKeyDown);

    // 6. Resize sync for 3D cockpit camera
    const onResize = () => {
      this.cockpit3D.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // 7. Full 3D Raycast Hover, Click, Drag & Wheel Interaction directly on ALL Blender 5.0 3D Instruments!
    const isOverDomUi = (target: EventTarget | null) =>
      Boolean(
        (target as HTMLElement | null)?.closest(
          '.alice-flight-deck,.alice-overhead-bar,.alice-dest-picker,.ui-window,.wr-quickbar'
        )
      );

    const onPointerMove = (e: PointerEvent) => {
      if (!this.cockpitActive) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      this.pointerNdcX = (e.clientX / w) * 2 - 1;
      this.pointerNdcY = -((e.clientY / h) * 2 - 1);

      // Block world hover-picking (stars, planets) while the pointer is over the cockpit hull
      if (!this.cockpit3D.isAttachedToVr()) {
        const overHull =
          this.dragging3dThrottle ||
          this.dragging3dPfd ||
          (!isOverDomUi(e.target) && this.cockpit3D.hitsCockpit(this.pointerNdcX, this.pointerNdcY));
        if (overHull) document.body.dataset.cockpitHover = '1';
        else delete document.body.dataset.cockpitHover;
      }
      // Active 3D Throttle Lever Drag!
      if (this.dragging3dThrottle) {
        const dy = this.drag3dStartY - e.clientY; // drag UP = more forward thrust!
        if (Math.abs(dy) > 4) this.drag3dMoved = true;
        let next = Math.max(-1, Math.min(1, this.drag3dStartThrottle + dy / 110));
        if (Math.abs(next) < 0.06) next = 0;
        this.applyThrottle(next);
        this.tooltip3dEl.classList.remove('visible');
        return;
      }

      // Active 3D Artificial Horizon PFD Drag-to-Steer!
      if (this.dragging3dPfd) {
        let nx = (e.clientX - this.drag3dPfdStartX) / 68;
        let ny = (e.clientY - this.drag3dPfdStartY) / 56;
        const len = Math.hypot(nx, ny);
        if (len > 1) {
          nx /= len;
          ny /= len;
        }
        this.stickSteerX = nx;
        this.stickSteerY = ny;
        if (getCameraMode() !== 'freefly') {
          setCameraMode('freefly');
          this.syncButtonsUi();
        }
        setCockpitSteer(-nx, -ny, this.rollHold);
        this.tooltip3dEl.classList.remove('visible');
        return;
      }

      if (isOverDomUi(e.target)) {
        this.lastHoveredHit = null;
        this.cockpit3D.setHoveredInteractive(null);
        this.tooltip3dEl.classList.remove('visible');
        return;
      }

      const hit = this.cockpit3D.raycastInteractiveDetailed(this.pointerNdcX, this.pointerNdcY);
      this.lastHoveredHit = hit;
      this.cockpit3D.setHoveredInteractive(hit?.id ?? null);
      if (document.body) {
        document.body.style.cursor =
          hit?.id === 'throttle'
            ? 'ns-resize'
            : hit?.id === 'screen-pfd'
              ? 'grab'
              : hit
                ? 'pointer'
                : '';
      }
      this.update3DTooltip(hit, e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!this.cockpitActive || e.button !== 0) return;
      if (isOverDomUi(e.target)) return;

      // Close destination picker if clicking outside it
      if (this.pickerOpen) {
        this.setPickerOpen(false);
      }

      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const hit = this.cockpit3D.raycastInteractiveDetailed((e.clientX / w) * 2 - 1, -((e.clientY / h) * 2 - 1));
      if (!hit) return;

      e.stopPropagation();

      // Start 3D Throttle drag
      if (hit.id === 'throttle') {
        e.preventDefault();
        this.dragging3dThrottle = true;
        this.drag3dStartY = e.clientY;
        this.drag3dStartThrottle = this.throttleVal;
        this.drag3dMoved = false;
        playCockpitTone(380, 0.04, 'triangle', 0.025);
        return;
      }

      // Start 3D PFD drag-to-steer (or click bottom softkeys: uv.y > 0.87 in glTF top-down UV space)
      if (hit.id === 'screen-pfd') {
        if (hit.uv && hit.uv.y > 0.87) {
          this.handle3DPfdSoftkey(hit.uv.x);
          return;
        }
        e.preventDefault();
        this.dragging3dPfd = true;
        this.drag3dPfdStartX = e.clientX;
        this.drag3dPfdStartY = e.clientY;
        if (document.body) document.body.style.cursor = 'grabbing';
        return;
      }

      this.handle3DInteractiveHit(hit);
    };

    const onPointerUp = () => {
      if (this.dragging3dThrottle) {
        this.dragging3dThrottle = false;
        if (!this.drag3dMoved) {
          // Simple click on 3D throttle toggles gentle cruise thrust <-> STOP
          const next = Math.abs(this.throttleVal) > 0.08 ? 0 : 0.48;
          this.applyThrottle(next);
          playCockpitTone(next > 0 ? 480 : 240, 0.07, 'triangle');
        }
      }
      if (this.dragging3dPfd) {
        this.dragging3dPfd = false;
        this.stickSteerX = 0;
        this.stickSteerY = 0;
        setCockpitSteer(0, 0, this.rollHold);
        if (document.body) document.body.style.cursor = '';
      }
    };

    // Mousewheel directly over 3D Throttle, Brass Chronometer, Speed Dial or Warp Dial!
    const onWheel = (e: WheelEvent) => {
      if (!this.cockpitActive || !this.lastHoveredHit) return;
      if (isOverDomUi(e.target)) return;
      const id = this.lastHoveredHit.id;
      const dir: 1 | -1 = e.deltaY < 0 ? 1 : -1;
      if (id === 'throttle') {
        e.preventDefault();
        e.stopPropagation();
        let next = Math.max(-1, Math.min(1, this.throttleVal + dir * 0.12));
        if (Math.abs(next) < 0.05) next = 0;
        this.applyThrottle(next);
      } else if (id === 'screen-chrono' || id === 'dial-warp') {
        e.preventDefault();
        e.stopPropagation();
        playCockpitTone(dir > 0 ? 620 : 380, 0.04);
        this.stepTimeWarp(dir);
      } else if (id === 'dial-speed' || id === 'screen-mini-left' || id === 'wheel-speed') {
        e.preventDefault();
        e.stopPropagation();
        playCockpitTone(dir > 0 ? 600 : 400, 0.04);
        setFreeFlySpeed(dir > 0 ? getFreeFlySpeed() * 1.8 : getFreeFlySpeed() / 1.8);
        this.syncButtonsUi();
      } else if (id === 'dial-stars') {
        e.preventDefault();
        e.stopPropagation();
        this.handleControlAction(dir > 0 ? 'stars-up' : 'stars-down');
      } else if (id === 'dial-exposure') {
        e.preventDefault();
        e.stopPropagation();
        this.handleControlAction(dir > 0 ? 'exposure-up' : 'exposure-down');
      }
    };

    // Free head movement relative to the spaceship.
    let headLookLastX = 0;
    let headLookLastY = 0;
    const onHeadLookDown = (e: PointerEvent) => {
      if (!this.cockpitActive || this.headPointerId !== null) return;
      // Touch gestures will need a separate multi-pointer recognizer.
      if (e.pointerType !== 'mouse') return;
      if ((e.altKey && e.button === 0) || e.button === 1) {
        this.headPointerId = e.pointerId;
        this.hideHeadHint();
        headLookLastX = e.clientX;
        headLookLastY = e.clientY;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    const onHeadLookMove = (e: PointerEvent) => {
      if (e.pointerId !== this.headPointerId || !this.cockpitActive) return;
      const dx = e.clientX - headLookLastX;
      const dy = e.clientY - headLookLastY;
      headLookLastX = e.clientX;
      headLookLastY = e.clientY;
      const cur = this.cockpit3D.getHeadLook();
      this.cockpit3D.setHeadLook(cur.yawRad - dx * 0.0045, cur.pitchRad - dy * 0.0045);
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const resetHeadPointer = () => {
      this.headPointerId = null;
    };
    const onHeadLookUp = (e: PointerEvent) => {
      if (e.pointerId === this.headPointerId) resetHeadPointer();
    };
    const onHeadLookDblClick = (e: MouseEvent) => {
      if (this.cockpitActive && e.altKey) {
        this.hideHeadHint();
        this.cockpit3D.setHeadLook(0, 0);
      }
    };

    window.addEventListener('pointerdown', onHeadLookDown, true);
    window.addEventListener('pointermove', onHeadLookMove, true);
    window.addEventListener('pointerup', onHeadLookUp, true);
    window.addEventListener('pointercancel', onHeadLookUp, true);
    window.addEventListener('blur', resetHeadPointer);
    window.addEventListener('dblclick', onHeadLookDblClick, true);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerUp, true);
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });

    const onModeChange = () => {
      if (getCameraMode() !== 'freefly') {
        this.resetThrottle();
        this.resetSteer();
      }
      this.syncButtonsUi();
    };
    window.addEventListener(CAMERA_MODE_CHANGE_EVENT, onModeChange);

    const onLocaleChange = () => {
      this.applyLocaleLabels();
      this.lastHudMs = 0;
    };
    window.addEventListener(LOCALE_CHANGE_EVENT, onLocaleChange);

    const onDisplaySync = () => {
      if (this.cockpitActive) {
        this.navigation.save();
        this.syncButtonsUi();
      }
    };
    window.addEventListener('whiterabbit:display-sync', onDisplaySync);

    this.cleanups.push(() => {
      window.removeEventListener('keydown', onFocusEscape, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onHeadLookDown, true);
      window.removeEventListener('pointermove', onHeadLookMove, true);
      window.removeEventListener('pointerup', onHeadLookUp, true);
      window.removeEventListener('pointercancel', onHeadLookUp, true);
      window.removeEventListener('blur', resetHeadPointer);
      window.removeEventListener('dblclick', onHeadLookDblClick, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('wheel', onWheel, true);
      window.removeEventListener(CAMERA_MODE_CHANGE_EVENT, onModeChange);
      window.removeEventListener(LOCALE_CHANGE_EVENT, onLocaleChange);
      window.removeEventListener('whiterabbit:display-sync', onDisplaySync);
    });
  }

  private handle3DPfdSoftkey(u: number): void {
    if (u < 0.25) {
      // Brief roll left nudge
      if (getCameraMode() !== 'freefly') setCameraMode('freefly');
      setCockpitSteer(0, 0, 1);
      playCockpitTone(440, 0.05);
      window.setTimeout(() => setCockpitSteer(0, 0, 0), 260);
    } else if (u < 0.5) {
      playCockpitTone(520, 0.05);
      this.resetSteer();
    } else if (u < 0.75) {
      if (getCameraMode() !== 'freefly') setCameraMode('freefly');
      setCockpitSteer(0, 0, -1);
      playCockpitTone(440, 0.05);
      window.setTimeout(() => setCockpitSteer(0, 0, 0), 260);
    } else {
      playCockpitTone(560, 0.05);
      setCameraMode('freefly');
      this.syncButtonsUi();
    }
  }

  private handle3DInteractiveHit(hit: CockpitRaycastHit): void {
    const uv = hit.uv;
    switch (hit.id) {
      case 'key-brake':
        this.handleControlAction('brake');
        break;
      case 'key-headlamp':
        this.handleControlAction('headlamp');
        break;
      case 'key-scanner':
        this.handleControlAction('scanner');
        break;
      case 'sw-orbits':
        this.handleControlAction('orbits');
        break;
      case 'sw-grid':
        this.handleControlAction('grid');
        break;
      case 'key-surprise':
        this.handleControlAction('surprise');
        break;
      case 'center-fly':
        this.handleControlAction('dest-fly');
        break;
      case 'dial-speed':
      case 'rocker-boost':
        this.handleControlAction('speed-up');
        break;
      case 'dial-warp':
        this.handleControlAction('time-faster');
        break;
      case 'rocker-sky':
        this.handleControlAction('constellations');
        break;
      case 'rocker-snap':
        this.handleControlAction('snap');
        break;
      case 'rocker-scale':
        this.handleControlAction('scale-toggle');
        break;
      case 'rocker-orbit':
        playCockpitTone(520, 0.05);
        setCameraMode('orbit');
        this.resetThrottle();
        this.syncButtonsUi();
        break;
      case 'rocker-freefly':
        playCockpitTone(560, 0.05);
        setCameraMode('freefly');
        this.syncButtonsUi();
        break;
      case 'rocker-land':
        playCockpitTone(580, 0.05);
        setCameraMode('surface');
        this.resetThrottle();
        this.syncButtonsUi();
        break;
      case 'rocker-milkyway':
        this.handleControlAction('milkyway');
        break;
      case 'rocker-magfield':
        this.handleControlAction('magfield');
        break;
      case 'sw-axes':
        this.handleControlAction('axes');
        break;
      case 'sw-habzone':
        this.handleControlAction('habzone');
        break;
      case 'dial-stars':
        this.handleControlAction(config.starBrightness >= 1.45 ? 'stars-reset' : 'stars-up');
        break;
      case 'dial-exposure':
        this.handleControlAction(config.gamma >= 2.0 ? 'exposure-reset' : 'exposure-up');
        break;
      case 'wheel-speed':
        // glTF top-down UV: upper half speeds up, lower half slows down
        this.handleControlAction(uv && uv.y > 0.5 ? 'speed-down' : 'speed-up');
        break;
      case 'screen-overhead': {
        const zone = uv ? overheadZoneAt(uv.x) : null;
        if (zone === 'gazette') this.handleControlAction('open-news');
        else if (zone === 'deck') this.handleControlAction('toggle-deck');
        else if (zone === 'exit') this.handleControlAction('exit');
        else this.handleControlAction('next-tip');
        break;
      }
      case 'mfd-left':
      case 'prop-gazette':
        this.handleControlAction('open-news');
        break;
      case 'prop-rabbit':
        this.cockpit3D.triggerRabbitBounce();
        playCockpitTone(780, 0.07, 'triangle');
        this.handleControlAction('next-tip');
        break;
      case 'mfd-right':
      case 'screen-crt':
        this.handleControlAction('next-tip');
        break;
      case 'screen-mini-left': {
        if (!uv) {
          this.handleControlAction('scale-toggle');
          return;
        }
        // glTF top-down UV: uv.y=0 top, uv.y=1 bottom
        if (uv.x < 0.4) {
          this.handleControlAction(uv.y < 0.5 ? 'speed-up' : 'speed-down');
        } else if (uv.y < 0.35) {
          setCameraMode('orbit');
          this.resetThrottle();
          playCockpitTone(520, 0.05);
          this.syncButtonsUi();
        } else if (uv.y < 0.52) {
          setCameraMode('freefly');
          playCockpitTone(560, 0.05);
          this.syncButtonsUi();
        } else if (uv.y < 0.70) {
          setCameraMode('surface');
          this.resetThrottle();
          playCockpitTone(580, 0.05);
          this.syncButtonsUi();
        } else {
          this.handleControlAction('scale-toggle');
        }
        break;
      }
      case 'screen-radar': {
        if (!uv) {
          this.setPickerOpen(!this.pickerOpen);
          return;
        }
        // glTF top-down UV: bottom softkey strip is uv.y > 0.83
        if (uv.y > 0.83) {
          if (uv.x < 0.14) this.handleControlAction('dest-prev');
          else if (uv.x < 0.54) {
            playCockpitTone(560, 0.05);
            this.setPickerOpen(!this.pickerOpen);
          } else if (uv.x < 0.68) this.handleControlAction('dest-next');
          else if (uv.x < 0.88) this.handleControlAction('dest-fly');
          else this.handleControlAction('surprise');
        } else {
          // Clicking anywhere on the radar opens the 18-world quick-picker!
          playCockpitTone(560, 0.05);
          this.setPickerOpen(!this.pickerOpen);
        }
        break;
      }
      case 'screen-chrono': {
        const now = performance.now();
        if (now - this.lastChronoClickMs < 320) {
          this.lastChronoClickMs = 0;
          this.handleControlAction('time-now');
          return;
        }
        this.lastChronoClickMs = now;
        if (!uv) {
          this.handleControlAction('time-toggle');
        } else if (uv.x < 0.34) {
          this.handleControlAction('time-slower');
        } else if (uv.x > 0.66) {
          this.handleControlAction('time-faster');
        } else {
          this.handleControlAction('time-toggle');
        }
        break;
      }
    }
  }

  /** Applies changed `config` flags to the live scene and notifies UI panels. */
  private applySceneConfig(): void {
    try {
      this.options.onSceneSync?.();
    } catch (err) {
      console.warn('[ALICE Cockpit] scene sync failed', err);
    }
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
  }

  private applyThrottle(val: number): void {
    this.throttleVal = Math.max(-1, Math.min(1, val));
    if (Math.abs(this.throttleVal) > 0.03 && getCameraMode() !== 'freefly') {
      setCameraMode('freefly');
    }
    setCockpitThrottle(this.throttleVal);
    this.syncThrottleUi();
    this.syncButtonsUi();
  }

  private resetThrottle(): void {
    this.throttleVal = 0;
    setCockpitThrottle(0);
    this.syncThrottleUi();
  }

  private resetSteer(): void {
    this.stickSteerX = 0;
    this.stickSteerY = 0;
    this.rollHold = 0;
    setCockpitSteer(0, 0, 0);
  }

  private syncThrottleUi(): void {
    const val = this.throttleVal;
    const pctTop = ((1 - val) * 0.5) * 100;
    this.throttleHandleEl.style.top = `${pctTop.toFixed(1)}%`;
    this.throttleTrackEl.setAttribute('aria-valuenow', String(Math.round(val * 100)));

    for (let i = 0; i < this.throttleLedEls.length; i++) {
      const led = this.throttleLedEls[i];
      let lit = false;
      let tone = 'idle';
      if (val > 0.03) {
        const activeCount = Math.ceil(val * 4);
        if (i < 4 && 4 - i <= activeCount) {
          lit = true;
          tone = i === 0 ? 'warp' : i === 1 ? 'impulse' : 'cruise';
        }
      } else if (val < -0.03) {
        const activeCount = Math.ceil(Math.abs(val) * 4);
        if (i > 4 && i - 4 <= activeCount) {
          lit = true;
          tone = 'rev';
        }
      } else if (i === 4) {
        lit = true;
        tone = 'center';
      }
      led.dataset.lit = lit ? tone : '';
    }

    const abs = Math.abs(val);
    if (abs < 0.03) {
      this.throttleStateEl.textContent = 'STOP';
      this.throttleStateEl.dataset.state = 'stop';
    } else if (val < 0) {
      this.throttleStateEl.textContent = `REV ${Math.round(abs * 100)}%`;
      this.throttleStateEl.dataset.state = 'rev';
    } else if (abs < 0.4) {
      this.throttleStateEl.textContent = `CRUISE ${Math.round(abs * 100)}%`;
      this.throttleStateEl.dataset.state = 'cruise';
    } else if (abs < 0.8) {
      this.throttleStateEl.textContent = `IMPULS ${Math.round(abs * 100)}%`;
      this.throttleStateEl.dataset.state = 'impulse';
    } else {
      this.throttleStateEl.textContent = `WARP ${Math.round(abs * 100)}%`;
      this.throttleStateEl.dataset.state = 'warp';
    }
  }

  private handleControlAction(act: string): void {
    const de = isGerman();
    switch (act) {
      case 'exit':
        playCockpitTone(320, 0.06);
        this.toggleCockpit();
        break;
      case 'cabin-light': {
        const next = (cabinLightModes.indexOf(cabinLightMode) + 1) % cabinLightModes.length;
        setAliceCockpitCabinLightMode(cabinLightModes[next]);
        break;
      }
      case 'toggle-deck':
        playCockpitTone(520, 0.05);
        this.quickDeckOpen = !this.quickDeckOpen;
        this.deckEl.classList.toggle('deck-expanded', this.quickDeckOpen);
        this.deckToggleBtn.classList.toggle('active', this.quickDeckOpen);
        break;
      case 'toggle-picker':
        playCockpitTone(540, 0.05);
        this.setPickerOpen(!this.pickerOpen);
        break;
      case 'close-picker':
        this.setPickerOpen(false);
        break;
      case 'brake':
        playCockpitTone(210, 0.08, 'triangle');
        this.resetThrottle();
        this.resetSteer();
        showFocusNotification(de ? 'ALICE Triebwerke: VOLLSTOPP' : 'ALICE Thrusters: FULL STOP');
        break;
      case 'steer-zero':
        playCockpitTone(460, 0.04);
        this.resetSteer();
        break;
      case 'speed-up':
        playCockpitTone(620, 0.045);
        setFreeFlySpeed(getFreeFlySpeed() * 2.5);
        this.syncButtonsUi();
        break;
      case 'speed-down':
        playCockpitTone(380, 0.045);
        setFreeFlySpeed(getFreeFlySpeed() / 2.5);
        this.syncButtonsUi();
        break;
      case 'dest-prev':
        playCockpitTone(480, 0.04);
        this.destIndex = (this.destIndex - 1 + COCKPIT_DESTINATIONS.length) % COCKPIT_DESTINATIONS.length;
        this.syncDestinationUi();
        break;
      case 'dest-next':
        playCockpitTone(540, 0.04);
        this.destIndex = (this.destIndex + 1) % COCKPIT_DESTINATIONS.length;
        this.syncDestinationUi();
        break;
      case 'dest-fly':
        playCockpitTone(660, 0.09, 'sine');
        this.setPickerOpen(false);
        this.flyToDestination(COCKPIT_DESTINATIONS[this.destIndex]);
        break;
      case 'surprise': {
        playCockpitTone(740, 0.1, 'triangle');
        this.setPickerOpen(false);
        const nextIdx =
          (this.destIndex + 1 + Math.floor(Math.random() * (COCKPIT_DESTINATIONS.length - 1))) %
          COCKPIT_DESTINATIONS.length;
        this.destIndex = nextIdx;
        this.syncDestinationUi();
        this.flyToDestination(COCKPIT_DESTINATIONS[this.destIndex]);
        break;
      }
      case 'headlamp':
        playCockpitTone(this.headlampActive ? 360 : 680, 0.06);
        this.toggleHeadlamp();
        this.syncButtonsUi();
        break;
      case 'scanner':
        playCockpitTone(590, 0.065);
        this.togglePlanetaryScanner();
        this.syncButtonsUi();
        break;
      case 'orbits': {
        const next = !cockpitOrbitsActive();
        setCockpitOrbits(next);
        playCockpitTone(next ? 640 : 380, 0.05);
        this.applySceneConfig();
        this.syncButtonsUi();
        break;
      }
      case 'milkyway':
      case 'magfield':
      case 'axes':
      case 'habzone': {
        const key = (
          { milkyway: 'showMilkyWay', magfield: 'showMagneticFields', axes: 'showAxes', habzone: 'showHabitableZone' } as const
        )[act];
        const next = !config[key];
        config[key] = next;
        playCockpitTone(next ? 660 : 400, 0.05);
        this.applySceneConfig();
        const labels: Record<typeof key, [string, string]> = {
          showMilkyWay: ['Milchstraße', 'Milky Way'],
          showMagneticFields: ['Magnetfelder', 'Magnetic fields'],
          showAxes: ['Rotationsachsen', 'Rotation axes'],
          showHabitableZone: ['Habitable Zone', 'Habitable zone'],
        };
        const [lde, len] = labels[key];
        showFocusNotification(de ? `${lde} ${next ? 'EIN' : 'AUS'}` : `${len} ${next ? 'ON' : 'OFF'}`);
        this.syncButtonsUi();
        break;
      }
      case 'stars-up':
      case 'stars-down':
      case 'stars-reset': {
        const step = act === 'stars-up' ? 0.1 : act === 'stars-down' ? -0.1 : 0;
        config.starBrightness =
          act === 'stars-reset' ? 0.6 : Math.round(Math.max(0.1, Math.min(1.5, config.starBrightness + step)) * 100) / 100;
        playCockpitTone(500 + config.starBrightness * 200, 0.04);
        this.applySceneConfig();
        showFocusNotification(
          de
            ? `Sternhelligkeit ${Math.round(config.starBrightness * 100)} %`
            : `Star brightness ${Math.round(config.starBrightness * 100)} %`
        );
        break;
      }
      case 'exposure-up':
      case 'exposure-down':
      case 'exposure-reset': {
        const step = act === 'exposure-up' ? 0.1 : act === 'exposure-down' ? -0.1 : 0;
        config.gamma = act === 'exposure-reset' ? 1.0 : Math.round(Math.max(0.4, Math.min(2.0, config.gamma + step)) * 10) / 10;
        playCockpitTone(420 + config.gamma * 160, 0.04);
        this.applySceneConfig();
        if (this.options.renderer) this.options.renderer.toneMappingExposure = config.gamma;
        showFocusNotification(de ? `Belichtung ${config.gamma.toFixed(1)}` : `Exposure ${config.gamma.toFixed(1)}`);
        break;
      }
      case 'grid': {
        const focused = getFocusedObject();
        const name = focused ? (focused.data as Partial<CelestialBodyData>).name : undefined;
        if (name && hasGraticuleForBody(name)) {
          const next = !isGraticuleVisibleForBody(name);
          setGraticuleVisibleForBody(name, next);
          playCockpitTone(next ? 660 : 400, 0.05);
          showFocusNotification(
            de ? `Gradnetz ${next ? 'EIN' : 'AUS'} · ${name}` : `Lat/Lon Grid ${next ? 'ON' : 'OFF'} · ${name}`
          );
        } else {
          const next = !config.showLatLonGrid;
          config.showLatLonGrid = next;
          playCockpitTone(next ? 660 : 400, 0.05);
          window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
          showFocusNotification(de ? `Globales Gradnetz ${next ? 'EIN' : 'AUS'}` : `Global Grid ${next ? 'ON' : 'OFF'}`);
        }
        this.syncButtonsUi();
        break;
      }
      case 'constellations': {
        const next = !config.showZodiacs;
        config.showZodiacs = next;
        config.showZodiacSigns = next;
        playCockpitTone(next ? 680 : 390, 0.05);
        this.applySceneConfig();
        this.syncButtonsUi();
        break;
      }
      case 'snap':
        playCockpitTone(880, 0.05);
        this.swSnapBtn.classList.add('active');
        window.setTimeout(() => this.swSnapBtn.classList.remove('active'), 360);
        this.capturePostcardSnapshot();
        break;
      case 'time-toggle':
        playCockpitTone(500, 0.05);
        if (config.stop || config.simulationSpeed === 0) {
          config.stop = false;
          if (config.simulationSpeed === 0) config.simulationSpeed = 1;
        } else {
          config.stop = true;
        }
        this.syncButtonsUi();
        break;
      case 'time-faster':
        playCockpitTone(640, 0.05);
        this.stepTimeWarp(1);
        break;
      case 'time-slower':
        playCockpitTone(380, 0.05);
        this.stepTimeWarp(-1);
        break;
      case 'time-now':
        playCockpitTone(720, 0.06);
        config.date = new Date();
        config.stop = false;
        config.simulationSpeed = 1;
        window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
        this.syncButtonsUi();
        showFocusNotification(de ? 'Chronometer: Echtzeit (Jetzt)' : 'Chronometer: Real Time (Now)');
        break;
      case 'scale-toggle': {
        const cur = getScalePreset();
        const nextPreset = cur === 'Realistic' ? 'Artistic' : 'Realistic';
        playCockpitTone(nextPreset === 'Realistic' ? 700 : 460, 0.06);
        applyScalePreset(nextPreset);
        this.syncButtonsUi();
        break;
      }
      case 'open-news':
        playCockpitTone(560, 0.06);
        appEvents.emit('whiterabbit:open-space-news');
        break;
      case 'next-tip':
        playCockpitTone(600, 0.05);
        this.pipTabIndex = (this.pipTabIndex + 1) % this.pipTabs.length;
        if (this.pipTabIndex === 0) {
          this.tipIndex = (this.tipIndex + 1) % COCKPIT_DESTINATIONS.length;
        }
        this.lastHudMs = 0;
        break;
    }
  }

  private syncDestinationUi(): void {
    const d = COCKPIT_DESTINATIONS[this.destIndex];
    this.destNameEl.textContent = isGerman() && d.labelDe ? d.labelDe : d.label;
    this.destBadgeEl.textContent = d.badge;
    this.lastGaugeMs = 0;
  }

  public flyToDestination(dest: CockpitDestination): void {
    this.resetThrottle();
    this.resetSteer();
    if (getCameraMode() !== 'orbit') {
      setCameraMode('orbit');
    }

    const planets = this.options.planets ?? [];
    const sun = this.options.sun ?? null;
    const label = isGerman() && dest.labelDe ? dest.labelDe : dest.label;

    if (dest.kind === 'sun' && sun) {
      focusOnObject(
        { mesh: sun, data: (sun.userData?.data ?? { name: 'Sun', radius: 1 }) as CelestialBodyData, type: 'sun' },
        this.camera,
        this.controls
      );
      showFocusNotification(`ALICE Autopilot → ${label}`);
      return;
    }

    if (dest.kind === 'body') {
      const planet = planets.find((p) => p.data.name.toLowerCase() === dest.target.toLowerCase());
      if (planet) {
        focusOnObject({ mesh: planet.mesh, data: planet.data, type: 'planet' }, this.camera, this.controls);
        showFocusNotification(`ALICE Autopilot → ${label}`);
        return;
      }
      for (const p of planets) {
        const moon = p.moons?.find((m) => m.data.name.toLowerCase() === dest.target.toLowerCase());
        if (moon) {
          focusOnObject({ mesh: moon.mesh, data: moon.data, type: 'moon' }, this.camera, this.controls);
          showFocusNotification(`ALICE Autopilot → ${label}`);
          return;
        }
      }
    }

    if (dest.kind === 'dso') {
      flyToGalacticDso3D(dest.target, this.controls);
      showFocusNotification(`ALICE Autopilot → ${label}`);
      return;
    }

    if (dest.kind === 'extragalactic') {
      flyToExtragalacticLandmark(dest.target, this.controls);
      showFocusNotification(`ALICE Autopilot → ${label}`);
    }
  }

  private isScannerActiveForFocused(): boolean {
    const focused = getFocusedObject();
    const name = focused ? (focused.data as Partial<CelestialBodyData>).name : undefined;
    if (!name) return false;
    return isCutawayActiveForBody(name) || isSurfaceLabelsVisibleForBody(name);
  }

  private isGridActiveForFocused(): boolean {
    const focused = getFocusedObject();
    const name = focused ? (focused.data as Partial<CelestialBodyData>).name : undefined;
    if (name && hasGraticuleForBody(name)) {
      return isGraticuleVisibleForBody(name);
    }
    return config.showLatLonGrid;
  }

  private togglePlanetaryScanner(): void {
    const de = isGerman();
    const focused = getFocusedObject();
    const name = focused ? (focused.data as Partial<CelestialBodyData>).name : undefined;
    if (!name) {
      showFocusNotification(
        de ? 'Fokussiere einen Planeten oder Mond für den Scanner' : 'Focus a planet or moon to use ALICE Scanner'
      );
      return;
    }
    const canCut = hasCutawayForBody(name);
    const canLbl = hasSurfaceLabelsForBody(name);
    if (!canCut && !canLbl) {
      showFocusNotification(
        de ? `Keine Scannerdaten für ${name} verfügbar` : `No interior or surface scan data for ${name}`
      );
      return;
    }
    const next = !this.isScannerActiveForFocused();
    if (canCut) setCutawayActiveForBody(name, next);
    if (canLbl) setSurfaceLabelsVisibleForBody(name, next);
    showFocusNotification(
      de ? `ALICE Scanner ${next ? 'EIN' : 'AUS'} · ${name}` : `ALICE Scanner ${next ? 'ON' : 'OFF'} · ${name}`
    );
  }

  private stepTimeWarp(dir: 1 | -1): void {
    const cur = config.stop ? 0 : Math.abs(config.simulationSpeed);
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < TIME_WARP_STEPS.length; i++) {
      const dist = Math.abs(TIME_WARP_STEPS[i] - cur);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    const nextIdx = Math.max(0, Math.min(TIME_WARP_STEPS.length - 1, bestIdx + dir));
    const nextSpeed = TIME_WARP_STEPS[nextIdx];
    config.simulationSpeed = nextSpeed;
    config.stop = nextSpeed === 0;
    this.syncButtonsUi();
  }

  private formatTimeWarp(): string {
    const de = isGerman();
    if (config.stop || config.simulationSpeed === 0) return de ? 'PAUSE' : 'PAUSED';
    const s = Math.abs(config.simulationSpeed);
    const sign = config.simulationSpeed < 0 ? '-' : '';
    if (s < 60) return `${sign}${Math.round(s)}×`;
    if (s < 3600) return `${sign}${Math.round(s / 60)}m/s`;
    if (s < 86400) return `${sign}${(s / 3600).toFixed(s < 7200 ? 1 : 0)}h/s`;
    return `${sign}${Math.round(s / 86400)}${de ? 'T/s' : 'd/s'}`;
  }

  private capturePostcardSnapshot(): void {
    const de = isGerman();
    const canvas = this.options.renderer?.domElement ?? document.querySelector('canvas');
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      const stamp = config.date.toISOString().slice(0, 10);
      a.download = `alice-postcard-${stamp}.png`;
      a.href = url;
      a.click();
      showFocusNotification(de ? 'ALICE Postkarte gespeichert!' : 'ALICE Postcard saved!');
    } catch {
      showFocusNotification(de ? 'Snapshot auf diesem Canvas nicht verfügbar' : 'Postcard capture unavailable');
    }
  }

  private syncButtonsUi(): void {
    const de = isGerman();
    const mode = getCameraMode();
    for (const [m, btn] of this.modeBtns.entries()) {
      btn.classList.toggle('active', m === mode);
    }

    this.swLampBtn.classList.toggle('active', this.headlampActive);
    this.swScanBtn.classList.toggle('active', this.isScannerActiveForFocused());
    this.swOrbitsBtn.classList.toggle('active', cockpitOrbitsActive());
    this.swGridBtn.classList.toggle('active', this.isGridActiveForFocused());
    this.swSkyBtn.classList.toggle('active', Boolean(config.showZodiacs));

    const warpStr = this.formatTimeWarp();
    this.timeLabelEl.textContent = warpStr;
    this.timePauseBtn.textContent = config.stop || config.simulationSpeed === 0 ? '▶' : '⏸';
    this.speedReadoutEl.textContent = formatSpeedScenePerSec(getFreeFlySpeed());

    const isReal = getScalePreset() === 'Realistic';
    this.scaleToggleBtn.classList.toggle('active', isReal);
    const scaleLbl = this.scaleToggleBtn.querySelector('.alice-scale-label');
    if (scaleLbl) {
      scaleLbl.textContent = isReal
        ? de
          ? '1:1 ECHT'
          : '1:1 REAL'
        : de
          ? '500× ÜBERSICHT'
          : '500× OVERVIEW';
    }
  }

  public isCockpitActive(): boolean {
    return this.cockpitActive;
  }

  public isHeadlampActive(): boolean {
    return this.headlampActive;
  }

  private hideHeadHint(): void {
    this.headHint.getAnimations().forEach((animation) => animation.cancel());
    this.headHint.hidden = true;
  }

  public toggleCockpit(): boolean {
    const de = isGerman();
    this.cockpitActive = !this.cockpitActive;
    if (this.cockpitActive) {
      this.navigation.enter(this.options.planets, this.options.sun);
      this.applySceneConfig();
    } else {
      this.navigation.leave(() => this.applySceneConfig());
      this.cockpit3D.resetInstrumentView();
    }
    this.headPointerId = null;
    this.hideHeadHint();
    if (this.cockpitActive && !isQaTimeFixed()) {
      this.headHint.textContent = de
        ? 'Alt+Drag / Mittelklick: Umsehen · Alt+Doppelklick: Zentrieren'
        : 'Alt+Drag / Middle-drag: Look around · Alt+Double-click: Center';
      this.headHint.hidden = false;
      this.headHint.animate([{ opacity: 0.78 }, { opacity: 0 }], {
        delay: 3500, duration: 900, fill: 'backwards',
      });
    }
    this.overlayEl.classList.toggle('visible', this.cockpitActive);
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('alice-cockpit-open', this.cockpitActive);
      if (!this.cockpitActive) {
        document.body.style.cursor = '';
        delete document.body.dataset.cockpitHover;
      }
    }
    if (!this.cockpitActive) {
      this.resetThrottle();
      this.resetSteer();
      this.setPickerOpen(false);
      this.tooltip3dEl.classList.remove('visible');
      this.cockpit3D.detachFromVrRig();
    } else {
      playCockpitTone(520, 0.08, 'triangle');
      this.applyLocaleLabels();
      this.syncButtonsUi();
      this.lastHudMs = 0;
      this.lastGaugeMs = 0;
    }
    showFocusNotification(
      this.cockpitActive
        ? de
          ? 'ALICE Cockpit EIN (K · L = Bordlampe)'
          : 'ALICE Cockpit ON (K · L = Headlamp)'
        : de
          ? 'ALICE Cockpit AUS'
          : 'ALICE Cockpit OFF'
    );
    window.dispatchEvent(
      new CustomEvent(COCKPIT_CHANGE_EVENT, {
        detail: { active: this.cockpitActive, headlamp: this.headlampActive },
      })
    );
    return this.cockpitActive;
  }

  public toggleHeadlamp(): boolean {
    const de = isGerman();
    this.headlampActive = !this.headlampActive;
    this.headlampLight.visible = this.headlampActive;
    this.headlampLight.intensity = this.headlampActive ? 2.6 : 0;
    this.syncButtonsUi();
    showFocusNotification(
      this.headlampActive
        ? de
          ? 'ALICE Bordlampe EIN (L)'
          : 'ALICE Headlamp ON (L)'
        : de
          ? 'ALICE Bordlampe AUS'
          : 'ALICE Headlamp OFF'
    );
    window.dispatchEvent(
      new CustomEvent(COCKPIT_CHANGE_EVENT, {
        detail: { active: this.cockpitActive, headlamp: this.headlampActive },
      })
    );
    return this.headlampActive;
  }

  private buildContextualRabbitTip(
    targetName: string,
    mode: CameraMode
  ): {
    title: string;
    body: string;
    mood: CockpitTelemetrySnapshot['rabbitMood'];
  } {
    const de = isGerman();
    const matchDest = COCKPIT_DESTINATIONS.find(
      (d) =>
        d.label.toLowerCase() === targetName.toLowerCase() ||
        d.target.toLowerCase() === targetName.toLowerCase() ||
        (d.labelDe && d.labelDe.toLowerCase() === targetName.toLowerCase())
    );
    if (matchDest && this.pipTabIndex === 0) {
      const lbl = de && matchDest.labelDe ? matchDest.labelDe : matchDest.label;
      const tip = de && matchDest.tipDe ? matchDest.tipDe : matchDest.tip;
      return {
        title: `${de ? 'ZIEL' : 'TARGET'} · ${lbl.toUpperCase()}`,
        body: tip,
        mood: this.isScannerActiveForFocused() ? 'excited' : 'curious',
      };
    }
    if (mode === 'surface') {
      return {
        title: de ? 'TIEFFLUG AKTIV' : 'SURFACE FLIGHT',
        body: de
          ? 'Gleite mit WASD über das Gelände oder blicke dich frei um!'
          : 'Glide above the terrain with WASD or look around 360°!',
        mood: 'excited',
      };
    }
    if (mode === 'freefly') {
      return {
        title: de ? 'FREIFLUG AKTIV' : 'FREE-FLY ENGAGED',
        body: de
          ? 'Ziehe den 3D-Schubhebel und steuere direkt im Horizont-MFD!'
          : 'Drag the 3D Throttle lever and steer right on the Horizon MFD!',
        mood: 'curious',
      };
    }
    const tipDest = COCKPIT_DESTINATIONS[this.tipIndex % COCKPIT_DESTINATIONS.length];
    const lbl = de && tipDest.labelDe ? tipDest.labelDe : tipDest.label;
    const tip = de && tipDest.tipDe ? tipDest.tipDe : tipDest.tip;
    return {
      title: `SYSTEM READY · ${lbl.toUpperCase()}`,
      body: tip,
      mood: 'calm',
    };
  }

  private computeRadarBlips(
    camPos: THREE.Vector3,
    camQuat: THREE.Quaternion,
    focusedMesh: THREE.Object3D | null,
    targetName: string
  ): number {
    this._radarBlips.length = 0;
    this._invQuatTmp.copy(camQuat).invert();

    let sunBearingDeg = 0;
    const pushBlip = (worldPos: THREE.Vector3, kind: RadarBlip['kind'], label: string): number => {
      this._relTmp.subVectors(worldPos, camPos);
      const dist = this._relTmp.length();
      if (dist < 1e-6) return 0;
      this._relTmp.applyQuaternion(this._invQuatTmp);
      const angle = Math.atan2(this._relTmp.x, -this._relTmp.z);
      const distAu = dist / AU_TO_SCENE;
      const radial = Math.min(0.92, Math.max(0.16, 0.22 + Math.log10(1 + distAu * 12) * 0.34));
      this._radarBlips.push({
        x: Math.sin(angle) * radial,
        y: -Math.cos(angle) * radial,
        kind,
        label,
      });
      return ((angle * 180) / Math.PI + 360) % 360;
    };

    if (this.options.sun) {
      this.options.sun.getWorldPosition(this._bodyPosTmp);
      sunBearingDeg = pushBlip(this._bodyPosTmp, 'sun', 'SUN');
    }

    const planets = this.options.planets ?? [];
    for (let i = 0; i < planets.length; i++) {
      const p = planets[i];
      if (focusedMesh && p.mesh === focusedMesh) continue;
      p.mesh.getWorldPosition(this._bodyPosTmp);
      pushBlip(this._bodyPosTmp, 'planet', p.data.name);
    }

    if (focusedMesh && focusedMesh !== this.options.sun) {
      focusedMesh.getWorldPosition(this._bodyPosTmp);
      pushBlip(this._bodyPosTmp, 'target', targetName);
    }

    return sunBearingDeg;
  }

  public update(delta?: number): void {
    if (!this.headHint.hidden && isQaTimeFixed()) this.hideHeadHint();
    // 1. Dynamically adapt headlamp reach to current target distance
    if (this.headlampActive) {
      const metrics = getFocusedSurfaceMetrics(this.camera, this.controls);
      const reach = metrics ? Math.max(0.05, (metrics.altitudeScene + metrics.visualRadius * 1.5) * 3.5) : 120;
      this.headlampLight.distance = reach;
      this.headlampLight.intensity = 2.8;
    }

    if (!this.cockpitActive) return;

    const now = performance.now();
    const dt = delta ?? (this.lastFrameMs > 0 ? Math.min(0.05, (now - this.lastFrameMs) / 1000) : 0.016);
    this.lastFrameMs = now;
    this.liveSeconds += dt;

    // 2. Automatically mount/unmount 3D cockpit onto WebXR vrRig when entering/exiting VR
    const isXr = Boolean(this.options.renderer?.xr?.isPresenting);
    const vrRig = isXr ? (this.options.getVrRig?.() ?? null) : null;
    if (vrRig && !this.cockpit3D.isAttachedToVr()) {
      this.cockpit3D.attachToVrRig(vrRig);
    } else if (!vrRig && this.cockpit3D.isAttachedToVr()) {
      this.cockpit3D.detachFromVrRig();
    }

    // 3. Compute live world Sun direction for space-accurate lighting across ALICE ceramic hull
    const camQuat = this.controls.getVirtualOrientation?.() ?? this.camera.quaternion;
    const camPos = this.controls.getVirtualPosition?.() ?? this.camera.position;
    this._camPosTmp.copy(camPos);
    const useA4Lighting = isA4LightingProfile(this.cockpit3D.getLookProfile());
    let sunVisibility = 1.0;

    if (useA4Lighting) {
      // Phase A4.2: use consistent real-camera world space (fixes OriginAware S - 2C double-subtraction)
      // and compute astronomical planetary/lunar eclipse visibility against rendered scene radii.
      this.camera.getWorldPosition(this._realCamPosTmp);
      if (this.options.sun) {
        this.options.sun.getWorldPosition(this._sunPosTmp);
        this._sunDirTmp.subVectors(this._sunPosTmp, this._realCamPosTmp);
      } else {
        this._sunPosTmp.set(0, 0, 0);
        this._sunDirTmp.copy(this._camPosTmp).negate();
      }
      if (this._sunDirTmp.lengthSq() < 1e-6) {
        this._sunDirTmp.set(0.7, 0.4, 0.5);
      }
      this._sunDirTmp.normalize();

      if (this.options.sun && this.options.planets) {
        const sunScale = Math.max(
          this.options.sun.scale.x,
          this.options.sun.scale.y,
          this.options.sun.scale.z,
          1e-6
        );
        const sunGeomRadius =
          (this.options.sun.geometry as THREE.SphereGeometry | undefined)?.parameters?.radius ?? 1.0;
        const sunRadius = sunGeomRadius * sunScale;

        for (const p of this.options.planets) {
          if (p.mesh) {
            p.mesh.getWorldPosition(this._bodyPosTmp);
            const r = p.data.radius * Math.max(p.mesh.scale.x, p.mesh.scale.y, p.mesh.scale.z, 1e-6);
            const vis = computeSingleBodySunVisibility(
              this._realCamPosTmp,
              this._sunPosTmp,
              sunRadius,
              this._bodyPosTmp,
              r,
              this._eclipseSunVecTmp,
              this._eclipseBodyVecTmp
            );
            if (vis < sunVisibility) sunVisibility = vis;
            if (sunVisibility <= 0.001) break;
          }
          if (p.moons) {
            for (const m of p.moons) {
              if (!m.mesh) continue;
              m.mesh.getWorldPosition(this._bodyPosTmp);
              const mr = m.data.radius * Math.max(m.mesh.scale.x, m.mesh.scale.y, m.mesh.scale.z, 1e-6);
              const mVis = computeSingleBodySunVisibility(
                this._realCamPosTmp,
                this._sunPosTmp,
                sunRadius,
                this._bodyPosTmp,
                mr,
                this._eclipseSunVecTmp,
                this._eclipseBodyVecTmp
              );
              if (mVis < sunVisibility) sunVisibility = mVis;
              if (sunVisibility <= 0.001) break;
            }
          }
          if (sunVisibility <= 0.001) break;
        }
      }
    } else {
      if (this.options.sun) {
        this.options.sun.getWorldPosition(this._sunPosTmp);
        this._sunDirTmp.subVectors(this._sunPosTmp, this._camPosTmp);
      } else {
        this._sunDirTmp.copy(this._camPosTmp).negate();
      }
      if (this._sunDirTmp.lengthSq() < 1e-6) {
        this._sunDirTmp.set(0.7, 0.4, 0.5);
      }
      this._sunDirTmp.normalize();
    }

    const flight = getCockpitFlightMetrics();
    const speedNorm =
      flight.freeFlySpeed > 1e-9
        ? Math.min(1, flight.currentSpeedScenePerSec / Math.max(flight.freeFlySpeed, 1e-9))
        : 0;
    const mode = getCameraMode();
    const isRealScale = getScalePreset() === 'Realistic';

    // 4. Update Blender 5.0 3D ALICE cockpit animation (yokes, throttle, rabbit head, switches, holo!)
    this.cockpit3D.update({
      delta: dt,
      cameraQuat: camQuat,
      sunDirWorld: this._sunDirTmp,
      sunVisibility,
      yawInput: flight.yawInput,
      pitchInput: flight.pitchInput,
      rollInput: flight.rollInput,
      throttle: flight.throttle,
      speedNorm,
      dials: readCockpitDials(flight.freeFlySpeed),
      headlampActive: this.headlampActive,
      scannerActive: this.isScannerActiveForFocused(),
      orbitsActive: cockpitOrbitsActive(),
      gridActive: this.isGridActiveForFocused(),
      constellationsActive: Boolean(config.showZodiacs),
      axesActive: Boolean(config.showAxes),
      habZoneActive: Boolean(config.showHabitableZone),
      milkyWayActive: Boolean(config.showMilkyWay),
      magFieldActive: Boolean(config.showMagneticFields),
      isRealScale,
      mode,
      pointerNdcX: this.pointerNdcX,
      pointerNdcY: this.pointerNdcY,
    });

    // 5. Refresh high-frequency 3D PFD & Astrogation Radar (~30 Hz)
    const focused = getFocusedObject();
    const targetName = focused ? (focused.data as Partial<CelestialBodyData>).name || 'Target' : 'Deep Space';
    const metrics = getFocusedSurfaceMetrics(this.camera, this.controls);
    const altStr = metrics
      ? metrics.altitudeMeters < 1000
        ? `${Math.round(metrics.altitudeMeters)} m`
        : `${Math.round(metrics.altitudeMeters / 1000).toLocaleString('en-US')} km`
      : `${(camPos.length() / AU_TO_SCENE).toFixed(2)} AU`;

    const de = isGerman();
    const curDest = COCKPIT_DESTINATIONS[this.destIndex];
    const destLabel = de && curDest.labelDe ? curDest.labelDe : curDest.label;

    if (now - this.lastGaugeMs >= 33) {
      this.lastGaugeMs = now;
      this._eulerTmp.setFromQuaternion(camQuat, 'YXZ');
      const headingDeg = (((-this._eulerTmp.y * 180) / Math.PI) % 360 + 360) % 360;
      const pitchRad = this._eulerTmp.x;
      const rollRad = this._eulerTmp.z;

      const pfdState = {
        pitchRad,
        rollRad,
        headingDeg,
        steerX: this.stickSteerX,
        steerY: this.stickSteerY,
        throttle: flight.throttle,
        speedStr: formatSpeedScenePerSec(
          flight.currentSpeedScenePerSec > 1e-9 ? flight.currentSpeedScenePerSec : flight.freeFlySpeed
        ),
        altStr,
        mode: mode.toUpperCase(),
      };
      const sunBearingDeg = this.computeRadarBlips(this._camPosTmp, camQuat, focused?.mesh ?? null, targetName);
      const radarState = {
        sweepRad: (this.animClock * 1.45) % (Math.PI * 2),
        blips: this._radarBlips,
        targetName,
        targetDistStr: altStr,
        sunBearingDeg,
        destLabel,
        destBadge: curDest.badge,
        isGerman: de,
      };

      // Paint directly onto the 3D Blender MFD CanvasTextures!
      this.cockpit3D.redrawFastDisplays(pfdState, radarState);

      // Paint optional 2D deck gauges only when expanded
      if (this.quickDeckOpen) {
        if (this.pfdCtx) drawAttitudePfd(this.pfdCtx, this.pfdCanvas.width, this.pfdCanvas.height, pfdState);
        if (this.radarCtx) drawNavRadarScope(this.radarCtx, this.radarCanvas.width, this.radarCanvas.height, radarState);
        this.pfdAttReadoutEl.textContent = `HDG ${String(Math.round(headingDeg) % 360).padStart(3, '0')}°`;
      }
    }

    // 6. Refresh Mini-Left MFD, Brass Chronometer, ALICE CRT, Gazette Date & Overhead Status (~8 Hz)
    if (now - this.lastHudMs < 120) return;
    this.lastHudMs = now;

    const iso = config.date.toISOString().replace('T', ' ').slice(0, 19);
    const datePart = iso.slice(0, 10);
    const timePart = iso.slice(11, 19);
    const warpStr = this.formatTimeWarp();
    const tip = this.buildContextualRabbitTip(targetName, mode);
    const crtState = {
      animClock: this.animClock,
      mood: tip.mood,
      isThrusting: Math.abs(flight.throttle) > 0.03 || flight.currentSpeedScenePerSec > 1e-8,
      isWarp: Math.abs(flight.throttle) > 0.78,
      title: tip.title,
      body: tip.body,
      headlampActive: this.headlampActive,
      scannerActive: this.isScannerActiveForFocused(),
    };

    const logSpeedNorm = Math.max(0.08, Math.min(1, (Math.log10(Math.max(1e-4, flight.freeFlySpeed)) + 4) / 9));
    this.cockpit3D.redrawAuxiliaryDisplays({
      miniLeft: {
        throttle: flight.throttle,
        speedNorm: logSpeedNorm,
        speedStr: formatSpeedScenePerSec(flight.freeFlySpeed),
        mode,
        isRealScale,
        isGerman: de,
      },
      chrono: {
        dateStr: datePart,
        timeStr: timePart,
        secondsFrac: config.date.getUTCSeconds() + config.date.getUTCMilliseconds() / 1000,
        warpStr,
        paused: config.stop || config.simulationSpeed === 0,
      },
      crt: crtState,
      dateStr: datePart,
      overhead: {
        ship: 'ALICE MK-IV',
        target: targetName.toUpperCase(),
        dist: altStr,
        time: `${timePart.slice(0, 5)} · ${warpStr}`,
        gazette: 'Gazette (J)',
        exit: de ? 'Aussteigen (K)' : 'Exit (K)',
        deckActive: this.quickDeckOpen,
        hoverZone:
          this.lastHoveredHit?.id === 'screen-overhead' && this.lastHoveredHit.uv
            ? overheadZoneAt(this.lastHoveredHit.uv.x)
            : null,
      },
    });

    if (this.quickDeckOpen && this.crtCtx) {
      drawRabbitCopilotCrt(this.crtCtx, this.crtCanvas.width, this.crtCanvas.height, crtState);
    }

    this.topTelemetryEl.textContent = `${targetName.toUpperCase()} · ${altStr}`;
    this.topFrameEl.textContent = config.coordinateSystem.slice(0, 5).toUpperCase();
    this.targetDistEl.textContent = altStr;
    this.clockDateEl.textContent = datePart;
    this.clockTimeEl.textContent = `${timePart} UTC`;
    this.syncButtonsUi();

    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camQuat);
    const pitchPx = Math.max(-22, Math.min(22, fwd.y * 24));
    this.reticleEl.style.transform = `translate(-50%, calc(-50% + ${pitchPx.toFixed(1)}px))`;
  }

  public setCabinLightMode(mode: CabinLightMode): void {
    this.cockpit3D.setCabinLightMode(mode);
    const button = this.overlayEl.querySelector<HTMLButtonElement>('[data-act="cabin-light"]');
    if (button) {
      button.title = `${isGerman() ? "Kabinenlicht" : "Cabin light"} (I) · ${mode}`;
      button.setAttribute('aria-label', button.title);
    }
  }

  public setHeadLook(yawRad: number, pitchRad: number): void {
    this.cockpit3D.setHeadLook(yawRad, pitchRad);
  }

  public getHeadLookQuaternion(): THREE.Quaternion | null {
    if (!this.cockpitActive) return null;
    return this.cockpit3D.getHeadLookQuaternion();
  }

  public render(renderer?: AppRenderer | null): void {
    if (!this.cockpitActive) return;
    const r = renderer ?? this.options.renderer;
    if (!r) return;
    this.cockpit3D.render(r);
  }

  public dispose(): void {
    if (this.cockpitActive) {
      this.cockpitActive = false;
      this.navigation.leave(() => this.applySceneConfig());
    }
    this.resetThrottle();
    this.resetSteer();
    for (const fn of this.cleanups) fn();
    this.cleanups.length = 0;
    this.cockpit3D.dispose();
    this.overlayEl.remove();
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('alice-cockpit-open');
    }
    if (activeCockpit === this) {
      activeCockpit = null;
    }
  }
}
