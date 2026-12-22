/**
 * @file solarSystemRealism.ts
 * @description Unified close-up & medium-range astrophysical VFX subsystem for Solar System bodies:
 *
 *  1. Sun Close-Up Realism:
 *     - Volumetric camera-facing 3D K-Corona, helmet streamers & polar magnetic plumes
 *     - 14 arched 3D magnetic solar prominences / coronal loops & eruptive solar flares
 *     - Live `uRealTime` & `uCloseup` driving SDO-grade photosphere granulation
 *  2. Planetary Rings & Saturn Close-Up:
 *     - Real-time analytic oblate planet shadow + phase scattering uniforms for Saturn, Uranus, Neptune
 *     - Real-time Saturn Ring Shadow cast directly across Saturn's cloud bands (cutaway-aware)
 *     - 2,800 glittering 3D orbiting ring-ice boulders materializing near Saturn's ring plane
 *  3. Gas & Ice Giant Atmospheres + Polar Auroras:
 *     - Physically-lit Rayleigh/Mie limb scattering shells (Jupiter, Saturn, Uranus, Neptune, Venus proxy)
 *     - Shimmering polar auroral ovals on Jupiter (electric cyan-violet) & Saturn (UV-magenta-cyan)
 *  4. Active Moons & Dwarf Planets:
 *     - Io: glowing nightside volcanic lava hotspots (Loki, Pele, Tvashtar, Prometheus) + limb SO₂ plumes
 *     - Enceladus: South Polar Tiger-Stripe cryovolcanic water-ice geyser plumes
 *     - Pluto: iconic New Horizons backlit electric-blue nitrogen atmospheric haze
 *     - Triton: subtle cryogenic nitrogen limb haze
 *
 * Strictly distance-gated (near-zero GPU/CPU cost when far away), 100% compatible with
 * planetary cutaways (`isCutawayActiveForBody`), S2 globes, and logarithmic depth buffer.
 */
import * as THREE from 'three';
import {
  abs,
  acos,
  atan,
  clamp,
  cos,
  cross,
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  instancedBufferAttribute,
  length,
  max,
  min,
  mix,
  modelViewMatrix,
  normalLocal,
  normalView,
  normalize,
  positionLocal,
  positionView,
  pow,
  sin,
  smoothstep,
  sqrt,
  texture,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { MeshBasicNodeMaterial, PointsNodeMaterial } from 'three/webgpu';
import { config } from '../config';
import type { FrameUpdateContext, ISimulationSubsystem } from '../core/subsystem';
import type { SunCustomUniforms } from '../materials/SunMaterial';
import { makeInstancedAttr } from '../materials/tsl/billboardPoints';
import { type TslNode, tslValueNoise2D, tslValueNoise3D } from '../materials/tsl/commonNodes';
import type { S2BodyGlobe } from '../systems/lod/S2BodyGlobe';
import type { PlanetaryRingUniforms } from '../systems/rings';
import type { MoonWrapper, PlanetWrapper } from '../types';
import { isCutawayActiveForBody } from './planetaryCutaways';

export type SolarPhenomenonTier = 'eruptive_flare' | 'active_loop' | 'quiescent_prominence';

export interface SolarSystemRealismTelemetry {
  sunCloseupFactor: number;
  sunFlaresVisible: boolean;
  activeSolarFlaresCount: number;
  solarCycleActivity: number;
  sunCoronaVisible: boolean;
  saturnCloseupFactor: number;
  saturnRingBouldersVisible: boolean;
  activeRingUniformCount: number;
  activeJupiterTransits: string[];
  activeAtmospheres: string[];
  activeAuroras: string[];
  activeMoonEffects: string[];
}

export interface SolarFlareLifecycleState {
  tier: SolarPhenomenonTier;
  active: boolean;
  epoch: number;
  /** Normalized progress 0..1 within the active lifetime */
  progress: number;
  /** Physical radial arch growth 0..1 (rises from photosphere, peaks, settles) */
  growth: number;
  /** Opacity / plasma density envelope 0..1 */
  opacity: number;
  /** Impulsive white-hot flare heat surge 0..1 (peaks sharply on eruptive flares) */
  heatSurge: number;
  /** Solar active-belt latitude in degrees (follows Spörer's Law butterfly belts) */
  latDeg: number;
  /** Solar heliographic longitude in degrees (0°..360°) */
  lonDeg: number;
  /** Local Joy's Law dipole tilt angle relative to East-West parallel (radians) */
  azimuthRad: number;
  /** True for high-latitude Polar Crown prominences (±46°..±66°) */
  isPolarCrown: boolean;
  /** Deterministic phase seed 0..1 for plasma filament turbulence */
  phaseSeed: number;
  /** Flare brightness gain (higher for M/X-class eruptive flares) */
  flareGain: number;
  /** Active duration in simulation seconds */
  activeDurationSec: number;
  /** Quiet dormancy interval before next eruption in simulation seconds */
  quietDurationSec: number;
  /** Current 11-year Schwabe solar cycle activity index (0.15 at Solar Min -> 1.0 at Solar Max) */
  solarCycleActivity: number;
}

function hashFlareSeed(slotIndex: number, epoch: number, salt: number): number {
  let h = (Math.imul(slotIndex + 1, 374761393) + Math.imul(epoch | 0, 668265263) + Math.imul(salt, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smooth01(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Known Solar Cycle 25 minimum (Dec 2019 = 2019.95) & average 11.04-year Schwabe cycle
const SOLAR_CYCLE_25_MIN_UNIX_SEC = Date.UTC(2019, 11, 15) * 0.001;
const SCHWABE_PERIOD_SEC = 11.04 * 365.25 * 86400;

/**
 * Computes the deterministic 11-year Schwabe solar cycle activity index in [0.15, 1.0]
 * plus normalized cycle phase [0, 1) (0 = Solar Minimum, ~0.38 = Solar Maximum, asymmetric rise/fall).
 */
export function getSolarCycleState(simTimeSec: number): { activity: number; phase: number } {
  const raw = (simTimeSec - SOLAR_CYCLE_25_MIN_UNIX_SEC) / SCHWABE_PERIOD_SEC;
  const phase = ((raw % 1) + 1) % 1;
  // Asymmetric real Schwabe curve: faster ~4.2 yr rise to maximum (~0.38), slower ~6.8 yr decline
  const peakPhase = 0.38;
  const normWave =
    phase <= peakPhase
      ? Math.sin((phase / peakPhase) * Math.PI * 0.5) ** 1.35
      : Math.cos(((phase - peakPhase) / (1 - peakPhase)) * Math.PI * 0.5) ** 1.45;
  return {
    activity: 0.15 + 0.85 * clamp01(normWave),
    phase,
  };
}

/**
 * Deterministic long-lived Solar Active Region (AR complex, 10–20 days lifetime) inside
 * Spörer's Law butterfly latitude belts so flares & coronal loops cluster realistically
 * rather than scattering uniformly like confetti around 360°.
 */
function getSolarActiveRegion(
  simTimeSec: number,
  regionIdx: number,
  cyclePhase: number
): { latDeg: number; lonDeg: number; hemi: number; arEpoch: number } {
  const sLife = hashFlareSeed(regionIdx + 40, 0, 53);
  const sOff = hashFlareSeed(regionIdx + 40, 0, 67);
  const arLifeSec = (10 + sLife * 10) * 86400; // 10..20 days per active region
  const shifted = simTimeSec + sOff * arLifeSec;
  const arEpoch = Math.floor(shifted / arLifeSec);

  const rHemi = hashFlareSeed(regionIdx + 40, arEpoch, 71);
  const rLat = hashFlareSeed(regionIdx + 40, arEpoch, 79);
  const rLon = hashFlareSeed(regionIdx + 40, arEpoch, 83);
  const hemi = (regionIdx + (rHemi < 0.5 ? 0 : 1)) % 2 === 0 ? 1 : -1;
  // Spörer's Law butterfly migration: ±28° early in cycle -> ±11° near cycle end
  const beltCenter = 28 - cyclePhase * 17;
  const latDeg = hemi * THREE.MathUtils.clamp(beltCenter + (rLat - 0.5) * 14, 7, 35);
  const lonDeg = rLon * 360;
  return { latDeg, lonDeg, hemi, arEpoch };
}

/**
 * Evaluates the deterministic, astrophysically-paced lifecycle of a single solar slot at an
 * arbitrary simulation timestamp (`simTimeSec`, Unix seconds), across 3 real solar classes
 * calibrated to NASA SDO / GOES physics:
 *
 * - `eruptive_flare` (C/M/X-class): 15–120 min active lifetime, 4–16 h quiet interval,
 *   clustered in 4 long-lived Active Regions with Joy's Law East–West dipole alignment.
 * - `active_loop` (Active-region coronal loops): 12–48 h lifetime, 8–24 h quiet interval,
 *   clustered in Active Regions with Joy's Law alignment.
 * - `quiescent_prominence` (Long-lived filaments & Polar Crown prominences): 3–14 days lifetime,
 *   1–4 days quiet interval — half in mid-latitudes (±18°..±40°), half in the high-latitude
 *   Polar Crown belt (±46°..±66°) migrating poleward toward Solar Maximum.
 */
export function evaluateSolarFlareLifecycle(
  simTimeSec: number,
  slotIndex: number,
  tierOrLegacyEruptive: SolarPhenomenonTier | boolean,
  minActivityThreshold = 0
): SolarFlareLifecycleState {
  const tier: SolarPhenomenonTier =
    typeof tierOrLegacyEruptive === 'boolean'
      ? tierOrLegacyEruptive
        ? 'eruptive_flare'
        : 'quiescent_prominence'
      : tierOrLegacyEruptive;

  const { activity: solarCycleActivity, phase: cyclePhase } = getSolarCycleState(simTimeSec);

  const s1 = hashFlareSeed(slotIndex, 0, 11);
  const s2 = hashFlareSeed(slotIndex, 0, 23);
  const s3 = hashFlareSeed(slotIndex, 0, 37);

  // Realistic astrophysical timescales (in simulation seconds)
  let activeDurationSec: number;
  let quietDurationSec: number;

  if (tier === 'eruptive_flare') {
    activeDurationSec = 900 + s1 * 6300; // 15 min .. 120 min (GOES C/M/X solar flares)
    quietDurationSec = 14400 + s2 * 43200; // 4 h .. 16 h between eruptions
  } else if (tier === 'active_loop') {
    activeDurationSec = 43200 + s1 * 129600; // 12 h .. 48 h (active-region magnetic arches)
    quietDurationSec = 28800 + s2 * 57600; // 8 h .. 24 h
  } else {
    activeDurationSec = 259200 + s1 * 950400; // 3 days .. 14 days (quiescent prominences!)
    quietDurationSec = 86400 + s2 * 259200; // 1 day .. 4 days
  }

  const cycleSec = activeDurationSec + quietDurationSec;
  const phaseOffsetSec = s3 * cycleSec;
  const shifted = simTimeSec + phaseOffsetSec;
  const epoch = Math.floor(shifted / cycleSec);
  const ageSec = shifted - epoch * cycleSec;

  // Deterministic spawn position & Joy's Law magnetic dipole orientation for this (slot, epoch)
  const rHemi = hashFlareSeed(slotIndex, epoch, 101);
  const rLat = hashFlareSeed(slotIndex, epoch, 107);
  const rLon = hashFlareSeed(slotIndex, epoch, 113);
  const rAz = hashFlareSeed(slotIndex, epoch, 127);
  const rPhase = hashFlareSeed(slotIndex, epoch, 131);
  const rGain = hashFlareSeed(slotIndex, epoch, 137);

  let latDeg: number;
  let lonDeg: number;
  let azimuthRad: number;
  let isPolarCrown = false;

  if (tier === 'eruptive_flare' || tier === 'active_loop') {
    // Cluster active loops & flares tightly inside 4 long-lived Active Regions (AR complexes)
    const regionIdx = ((slotIndex + Math.abs(epoch)) % 4 + 4) % 4;
    const ar = getSolarActiveRegion(simTimeSec, regionIdx, cyclePhase);
    latDeg = ar.hemi * THREE.MathUtils.clamp(Math.abs(ar.latDeg) + (rLat - 0.5) * 9, 6, 37);
    lonDeg = ((ar.lonDeg + (rLon - 0.5) * 18) % 360 + 360) % 360;
    // Joy's Law: predominantly East–West aligned with slight equatorward leading-polarity tilt (~10°–22°)
    const joyDeg = -ar.hemi * (10 + 12 * (Math.abs(latDeg) / 35)) + (rAz - 0.5) * 28;
    azimuthRad = THREE.MathUtils.degToRad(joyDeg);
  } else {
    // Quiescent prominences: half high-latitude Polar Crown (±46°..±66°), half mid-latitude filaments (±18°..±40°)
    isPolarCrown = slotIndex % 2 === 0;
    const hemi = rHemi < 0.5 ? 1 : -1;
    if (isPolarCrown) {
      // "Rush to the Poles": polar crown rises closer to ±64° around Solar Max
      const crownBase = 48 + solarCycleActivity * 11;
      latDeg = hemi * THREE.MathUtils.clamp(crownBase + (rLat - 0.5) * 12, 45, 67);
    } else {
      latDeg = hemi * (18 + rLat * 22);
    }
    lonDeg = rLon * 360;
    // Quiescent filaments & polar crowns hug parallels predominantly East–West (±22° natural meander)
    azimuthRad = THREE.MathUtils.degToRad((rAz - 0.5) * 44);
  }

  const flareGain =
    tier === 'eruptive_flare'
      ? 0.90 + rGain * 0.65
      : tier === 'active_loop'
        ? 0.45 + rGain * 0.30
        : 0.22 + rGain * 0.22;

  // Smoothly suppress excess high-activity slots during Solar Minimum
  const cycleGate =
    minActivityThreshold <= 0
      ? 1.0
      : smooth01(minActivityThreshold - 0.12, minActivityThreshold + 0.12, solarCycleActivity);

  if (cycleGate <= 0.01 || ageSec < 0 || ageSec >= activeDurationSec) {
    return {
      tier,
      active: false,
      epoch,
      progress: 0,
      growth: 0,
      opacity: 0,
      heatSurge: 0,
      latDeg,
      lonDeg,
      azimuthRad,
      isPolarCrown,
      phaseSeed: rPhase,
      flareGain,
      activeDurationSec,
      quietDurationSec,
      solarCycleActivity,
    };
  }

  const u = clamp01(ageSec / activeDurationSec);
  let growth: number;
  let opacity: number;
  let heatSurge: number;

  if (tier === 'eruptive_flare') {
    // Classic GOES / SDO eruptive flare curve: fast impulsive rise (0..0.14), gradual exponential decay
    const rise = smooth01(0.0, 0.14, u);
    const decay =
      u <= 0.16 ? 1.0 : Math.exp(-3.4 * ((u - 0.16) / 0.84)) * (1.0 - smooth01(0.84, 1.0, u));
    growth = smooth01(0.0, 0.20, u) * (1.0 - 0.40 * smooth01(0.45, 1.0, u));
    opacity = clamp01(rise * decay * 1.2 * cycleGate);
    // Dramatic white-hot reconnection flash right around peak (u ≈ 0.08..0.28)
    const flashRise = smooth01(0.02, 0.12, u);
    const flashFall = 1.0 - smooth01(0.16, 0.54, u);
    heatSurge = clamp01(flashRise * flashFall * (0.72 + 0.28 * rGain));
  } else if (tier === 'active_loop') {
    // Active-region coronal magnetic loop: smooth rise, luminous arch, gradual plasma drain
    const rise = smooth01(0.0, 0.20, u);
    const fall = 1.0 - smooth01(0.72, 1.0, u);
    growth = smooth01(0.0, 0.24, u) * (1.0 - 0.30 * smooth01(0.75, 1.0, u));
    opacity = clamp01(rise * fall * cycleGate);
    heatSurge = clamp01(Math.sin(u * Math.PI) * 0.34);
  } else {
    // Long-lived quiescent prominence (3–14 days): slow emergence, long steady arch, soft dissolution
    const rise = smooth01(0.0, 0.15, u);
    const fall = 1.0 - smooth01(0.82, 1.0, u);
    growth = smooth01(0.0, 0.18, u) * (1.0 - 0.22 * smooth01(0.84, 1.0, u));
    opacity = clamp01(rise * fall * 0.92 * cycleGate);
    heatSurge = clamp01(Math.sin(u * Math.PI) * 0.15);
  }

  return {
    tier,
    active: opacity > 0.008,
    epoch,
    progress: u,
    growth,
    opacity,
    heatSurge,
    latDeg,
    lonDeg,
    azimuthRad,
    isPolarCrown,
    phaseSeed: rPhase,
    flareGain,
    activeDurationSec,
    quietDurationSec,
    solarCycleActivity,
  };
}

interface AtmosphereEntry {
  name: string;
  mesh: THREE.Mesh;
  parentMesh: THREE.Mesh;
  radius: number;
  uniforms: {
    uSunDirLocal: { value: THREE.Vector3 };
    uCamPosNorm: { value: THREE.Vector3 };
    uCutawayEnabled: { value: number };
  };
  skipWhenS2Revealed: boolean;
}

interface AuroraEntry {
  name: string;
  mesh: THREE.Mesh;
  parentMesh: THREE.Mesh;
  radius: number;
  uniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
    uCutawayEnabled: { value: number };
  };
}

interface RingEntry {
  name: string;
  ringMesh: THREE.Mesh;
  parentMesh: THREE.Mesh;
  radius: number;
  uniforms: PlanetaryRingUniforms;
}

interface ProminenceUniforms {
  uTime: { value: number };
  uCloseup: { value: number };
  uPhase: { value: number };
  uFlareGain: { value: number };
  uGrowth: { value: number };
  uLifecycle: { value: number };
  uHeatSurge: { value: number };
}

interface ProminenceEntry {
  slotIndex: number;
  tier: SolarPhenomenonTier;
  minActivityThreshold: number;
  mesh: THREE.Mesh;
  mat: MeshBasicNodeMaterial;
  uniforms: ProminenceUniforms;
  lastEpoch: number;
  inCutawayOctant: boolean;
}

const ATMOSPHERE_SPECS: Array<{
  name: string;
  scale: number;
  dayColor: number;
  twilightColor: number;
  intensity: number;
  rimPower: number;
  backlitBoost: number;
  skipWhenS2Revealed: boolean;
}> = [
  {
    name: 'Venus',
    scale: 1.032,
    dayColor: 0xf7dca2,
    twilightColor: 0xe89042,
    intensity: 0.56,
    rimPower: 3.1,
    backlitBoost: 0.35,
    skipWhenS2Revealed: true,
  },
  {
    name: 'Jupiter',
    scale: 1.022,
    dayColor: 0xe2c8a2,
    twilightColor: 0x6ba0e0,
    intensity: 0.46,
    rimPower: 3.3,
    backlitBoost: 0.28,
    skipWhenS2Revealed: false,
  },
  {
    name: 'Saturn',
    scale: 1.025,
    dayColor: 0xf0dba6,
    twilightColor: 0x7eb2da,
    intensity: 0.44,
    rimPower: 3.4,
    backlitBoost: 0.28,
    skipWhenS2Revealed: false,
  },
  {
    name: 'Uranus',
    scale: 1.034,
    dayColor: 0x7ee6f2,
    twilightColor: 0x3a94c8,
    intensity: 0.56,
    rimPower: 3.0,
    backlitBoost: 0.30,
    skipWhenS2Revealed: false,
  },
  {
    name: 'Neptune',
    scale: 1.034,
    dayColor: 0x4b8cff,
    twilightColor: 0x2048b8,
    intensity: 0.62,
    rimPower: 2.9,
    backlitBoost: 0.32,
    skipWhenS2Revealed: false,
  },
  {
    name: 'Pluto',
    scale: 1.045,
    dayColor: 0x5ab8ff,
    twilightColor: 0x3582ff,
    intensity: 0.58,
    rimPower: 3.6,
    backlitBoost: 0.95, // Iconic New Horizons backlit electric-blue nitrogen haze!
    skipWhenS2Revealed: false,
  },
];

function createSeededRng(seedStart: number): () => number {
  let s = seedStart >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class SolarSystemRealismController implements ISimulationSubsystem {
  public readonly name = 'solarSystemRealism';

  private readonly sun: THREE.Mesh;
  private readonly planets: PlanetWrapper[];
  private readonly sunBaseRadius = 4.65;

  // --- Sun Corona & Solar Prominences/Flares ---
  private sunCoronaPlane: THREE.Mesh | null = null;
  private sunCoronaMat: MeshBasicNodeMaterial | null = null;
  private sunCoronaUniforms: {
    uTime: { value: number };
    uSimDays: { value: number };
    uCloseup: { value: number };
    uCutaway: { value: number };
    uPlaneQuat: { value: THREE.Vector4 };
    uCamPosLocal: { value: THREE.Vector3 };
  } | null = null;
  private sunProminencesGroup: THREE.Group | null = null;
  private sunProminenceEntries: ProminenceEntry[] = [];
  private sunProminenceGeos: THREE.BufferGeometry[] = [];
  private sunCloseupFactor = 0;
  private activeSolarFlaresCount = 0;
  private lastSolarCycleActivity = 0.85;

  // --- Planetary Rings & Saturn Close-Up ---
  private ringEntries: RingEntry[] = [];
  private saturnRadius = 9.0;
  private saturnRingShadowMesh: THREE.Mesh | null = null;
  private saturnRingShadowMat: MeshBasicNodeMaterial | null = null;
  private saturnRingShadowUniforms: {
    uSunDirLocal: { value: THREE.Vector3 };
    uCutawayEnabled: { value: number };
  } | null = null;
  private saturnBouldersPoints: THREE.Sprite | null = null;
  private saturnBouldersMat: PointsNodeMaterial | null = null;
  private saturnBouldersUniforms: {
    uTime: { value: number };
    uFade: { value: number };
    uSunDirLocal: { value: THREE.Vector3 };
    uCamPosLocal: { value: THREE.Vector3 };
  } | null = null;
  private saturnCloseupFactor = 0;

  // --- Jupiter Galilean Moon-Shadow Transits (Io, Europa, Ganymede, Callisto) ---
  private jupiterMesh: THREE.Mesh | null = null;
  private jupiterRadius = 11.0;
  private galileanMoons: Array<{ name: string; mesh: THREE.Mesh; radius: number; penumbraFrac: number }> = [];
  private jupiterMoonShadowMesh: THREE.Mesh | null = null;
  private jupiterMoonShadowMat: MeshBasicNodeMaterial | null = null;
  private jupiterMoonShadowUniforms: {
    uSunDirLocal: { value: THREE.Vector3 };
    uCutawayEnabled: { value: number };
    uMoons: Array<{ value: THREE.Vector4 }>;
    uMoonPenumbra: { value: THREE.Vector4 };
  } | null = null;
  private activeJupiterTransits: string[] = [];

  // --- Gas/Ice Giant & Pluto Atmospheres + Auroras ---
  private atmospheres: AtmosphereEntry[] = [];
  private auroras: AuroraEntry[] = [];

  // --- Iconic Active Moons (Io, Enceladus, Triton) ---
  private ioMesh: THREE.Mesh | null = null;
  private ioRadius = 0.28;
  private ioLavaMesh: THREE.Mesh | null = null;
  private ioLavaMat: MeshBasicNodeMaterial | null = null;
  private ioLavaUniforms: {
    uSunDirLocal: { value: THREE.Vector3 };
    uTime: { value: number };
    uCutawayEnabled: { value: number };
  } | null = null;
  private ioPlumesPoints: THREE.Sprite | null = null;
  private ioPlumesMat: PointsNodeMaterial | null = null;
  private ioPlumesUniforms: { uFade: { value: number }; uTime: { value: number } } | null = null;

  private enceladusMesh: THREE.Mesh | null = null;
  private enceladusRadius = 0.04;
  private enceladusPlumesPoints: THREE.Sprite | null = null;
  private enceladusPlumesMat: PointsNodeMaterial | null = null;
  private enceladusPlumesUniforms: { uFade: { value: number }; uTime: { value: number } } | null = null;

  private tritonMesh: THREE.Mesh | null = null;
  private tritonRadius = 0.21;
  private tritonHazeMesh: THREE.Mesh | null = null;
  private tritonHazeMat: MeshBasicNodeMaterial | null = null;
  private tritonHazeUniforms: {
    uSunDirLocal: { value: THREE.Vector3 };
    uOpacity: { value: number };
  } | null = null;

  private elapsedRealTime = 0;
  private ringSimSec = 0;
  private lastSimDateMs = Number.NaN;
  private activeMoonEffects: string[] = [];

  // Reusable scratch objects (0 GC per frame!)
  private readonly tmpSunWorld = new THREE.Vector3();
  private readonly tmpBodyWorld = new THREE.Vector3();
  private readonly tmpCamWorld = new THREE.Vector3();
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpVec2 = new THREE.Vector3();
  private readonly tmpEast = new THREE.Vector3();
  private readonly tmpNorth = new THREE.Vector3();
  private readonly tmpArchX = new THREE.Vector3();
  private readonly tmpArchZ = new THREE.Vector3();
  private readonly tmpBasis = new THREE.Matrix4();
  private readonly tmpInvQuat = new THREE.Quaternion();
  private readonly tmpWorldQuat = new THREE.Quaternion();
  private readonly tmpWorldScale = new THREE.Vector3();

  constructor(sun: THREE.Mesh, planets: PlanetWrapper[]) {
    this.sun = sun;
    this.planets = planets;

    this.initSunVfx();
    this.initPlanetarySystems();
  }

  // =========================================================================
  // 1. SUN VOLUMETRIC CORONA + 3D ARCHED PROMINENCES & SOLAR FLARES
  // =========================================================================
  private initSunVfx(): void {
    // 1A. Volumetric camera-facing K-Corona & Helmet Streamers Billboard
    // Radius = 4.65 * 5.6 = ~26.0 local units (matches sun.scale automatically!)
    const coronaPlaneSize = this.sunBaseRadius * 11.2;
    const coronaGeo = new THREE.PlaneGeometry(coronaPlaneSize, coronaPlaneSize, 1, 1);

    const uCoronaTime = uniform(0);
    const uCoronaSimDays = uniform(0);
    const uCoronaCloseup = uniform(0);
    const uCoronaCutaway = uniform(0);
    const uCoronaSunRadius = uniform(this.sunBaseRadius);
    const uCoronaPlaneQuat = uniform(new THREE.Vector4(0, 0, 0, 1));
    const uCoronaCamPosLocal = uniform(new THREE.Vector3(0, 0, 30));

    this.sunCoronaUniforms = {
      uTime: uCoronaTime,
      uSimDays: uCoronaSimDays,
      uCloseup: uCoronaCloseup,
      uCutaway: uCoronaCutaway,
      uPlaneQuat: uCoronaPlaneQuat,
      uCamPosLocal: uCoronaCamPosLocal,
    };

    const qxyz = uCoronaPlaneQuat.xyz;
    const sunLocalPosV = varying(
      vec3(
        positionLocal.add(
          cross(qxyz, cross(qxyz, positionLocal).add(positionLocal.mul(uCoronaPlaneQuat.w))).mul(2.0)
        )
      ),
      'vSunCoronaLocalPos'
    );

    const sunCoronaColorNode = Fn(() => {
      const p = uv().sub(0.5).mul(2.0);
      const rNorm = length(p);
      If(rNorm.greaterThan(1.0), () => {
        Discard();
      });

      const rSun = rNorm.mul(5.6);
      const outsideDisk = smoothstep(0.94, 1.03, rSun);
      If(outsideDisk.lessThan(0.002), () => {
        Discard();
      });

      const octantKeep = float(1.0).toVar();
      If(uCoronaCutaway.greaterThan(0.5), () => {
        const R = max(1e-4, uCoronaSunRadius);
        const invR = float(1.0).div(R);
        const C = uCoronaCamPosLocal.mul(invR);
        const d = length(C);
        const camDir = C.div(max(1e-4, d));
        const perpDir = normalize(sunLocalPosV);
        const cosTerm = min(0.96, float(1.0).div(max(1.01, d)));
        const sinTerm = sqrt(max(0.0, float(1.0).sub(cosTerm.mul(cosTerm))));
        const rimTarget = camDir.mul(cosTerm).add(perpDir.mul(sinTerm)).mul(0.985);
        const D = normalize(rimTarget.sub(C));

        const solidMargin = float(-1.0).toVar();

        const b = dot(C, D);
        const disc = b.mul(b).sub(dot(C, C).sub(1.0));
        If(disc.greaterThanEqual(0.0), () => {
          const sd = sqrt(disc);
          const t1 = b.negate().sub(sd);
          const t2 = b.negate().add(sd);
          If(t1.greaterThan(0.0), () => {
            const p1 = C.add(D.mul(t1));
            solidMargin.assign(max(solidMargin, min(min(p1.x, p1.y), p1.z).negate()));
          });
          If(t2.greaterThan(0.0), () => {
            const p2 = C.add(D.mul(t2));
            solidMargin.assign(max(solidMargin, min(min(p2.x, p2.y), p2.z).negate()));
          });
        });

        If(abs(D.x).greaterThan(1e-5), () => {
          const tx = C.x.negate().div(D.x);
          If(tx.greaterThan(0.0), () => {
            const hx = C.add(D.mul(tx));
            solidMargin.assign(max(solidMargin, min(min(hx.y, hx.z), float(1.005).sub(length(hx)))));
          });
        });
        If(abs(D.y).greaterThan(1e-5), () => {
          const ty = C.y.negate().div(D.y);
          If(ty.greaterThan(0.0), () => {
            const hy = C.add(D.mul(ty));
            solidMargin.assign(max(solidMargin, min(min(hy.x, hy.z), float(1.005).sub(length(hy)))));
          });
        });
        If(abs(D.z).greaterThan(1e-5), () => {
          const tz = C.z.negate().div(D.z);
          If(tz.greaterThan(0.0), () => {
            const hz = C.add(D.mul(tz));
            solidMargin.assign(max(solidMargin, min(min(hz.x, hz.y), float(1.005).sub(length(hz)))));
          });
        });

        octantKeep.assign(smoothstep(-0.01, 0.022, solidMargin));
        If(octantKeep.lessThan(0.004), () => {
          Discard();
        });
      });

      // True 3D heliographic unit direction in the Sun's rotating magnetic frame:
      // corotates 1:1 with the Sun's 25.38-day axial spin and gives real 3D parallax when orbiting!
      const dir3 = normalize(sunLocalPosV.add(vec3(1e-5, 1e-5, 1e-5)));
      const eqWeight = float(1.0).sub(abs(dir3.y));
      const eqBias = float(0.56).add(pow(eqWeight, 1.35).mul(0.44));
      const evolve = uCoronaSimDays.mul(0.16);
      const windFlow = uCoronaTime.mul(0.1).add(uCoronaSimDays.mul(0.52));

      const s1 = smoothstep(
        0.18,
        0.84,
        tslValueNoise3D(
          dir3.mul(3.2).add(vec3(evolve.mul(0.35), uCoronaTime.mul(-0.015), evolve.mul(-0.28)))
        )
      );
      const s2 = smoothstep(
        0.2,
        0.82,
        tslValueNoise3D(
          dir3
            .mul(7.8)
            .add(dir3.mul(rSun.mul(0.24)))
            .add(vec3(uCoronaTime.mul(-0.03), evolve.mul(0.55), uCoronaTime.mul(0.025)))
        )
      );
      const fineRays = smoothstep(
        0.22,
        0.8,
        tslValueNoise3D(dir3.mul(17.5).sub(dir3.mul(rSun.mul(0.48).sub(windFlow))))
      );
      const streamers = float(0.36)
        .add(s1.mul(0.64))
        .mul(float(0.52).add(s2.mul(0.48)))
        .mul(float(0.62).add(fineRays.mul(0.38)))
        .mul(eqBias);

      const innerGlow = exp(rSun.sub(1.0).negate().mul(4.6));
      const midCorona = exp(rSun.sub(1.0).negate().mul(mix(2.2, 1.08, uCoronaCloseup))).mul(streamers);
      const outerFade = float(1.0).sub(smoothstep(3.4, 5.5, rSun));
      const distStrength = mix(0.32, 1.15, uCoronaCloseup);

      const colChromo = vec3(1.0, 0.32, 0.05);
      const colInner = vec3(1.0, 0.68, 0.24);
      const colOuter = vec3(1.0, 0.88, 0.66);

      const col = colChromo
        .mul(innerGlow)
        .mul(float(0.75).add(uCoronaCloseup.mul(0.5)))
        .add(
          mix(colInner, colOuter, smoothstep(1.08, 3.1, rSun))
            .mul(midCorona)
            .mul(float(0.72).add(uCoronaCloseup.mul(0.78)))
        );

      const alpha = clamp(
        innerGlow
          .mul(0.78)
          .add(midCorona.mul(0.78))
          .mul(outsideDisk)
          .mul(outerFade)
          .mul(distStrength)
          .mul(octantKeep),
        0.0,
        0.94
      );
      If(alpha.lessThan(0.002), () => {
        Discard();
      });
      return vec4(col.mul(alpha), alpha);
    })();

    this.sunCoronaMat = new MeshBasicNodeMaterial({
      colorNode: sunCoronaColorNode,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.sunCoronaPlane = new THREE.Mesh(coronaGeo, this.sunCoronaMat);
    this.sunCoronaPlane.name = 'SunVolumetricCorona';
    this.sunCoronaPlane.raycast = () => {};
    this.sunCoronaPlane.frustumCulled = false;
    this.sun.add(this.sunCoronaPlane);

    // 1B. Dynamic Time-Evolving 3D Solar Prominences & Eruptive Flares
    // 20 active slots (10 eruptive flares + 10 quiescent prominences) that realistically emerge,
    // erupt radially outward, flash white-hot, decay, and respawn at new active regions over sim time!
    this.sunProminencesGroup = new THREE.Group();
    this.sunProminencesGroup.name = 'SunSolarProminences';
    this.sunProminencesGroup.visible = false;
    this.sun.add(this.sunProminencesGroup);

    const createProminenceMaterial = (
      initialPhase: number,
      initialFlareGain: number
    ): { mat: MeshBasicNodeMaterial; uniforms: ProminenceUniforms } => {
      const uTime = uniform(0);
      const uCloseup = uniform(0);
      const uPhase = uniform(initialPhase);
      const uFlareGain = uniform(initialFlareGain);
      const uGrowth = uniform(1.0);
      const uLifecycle = uniform(1.0);
      const uHeatSurge = uniform(0.0);

      const rBase = float(this.sunBaseRadius * 0.982);
      const rOrig = length(positionLocal);
      const lift = max(0.0, rOrig.sub(rBase));
      const growScale = mix(0.12, float(1.0).add(uHeatSurge.mul(0.24)), clamp(uGrowth, 0.0, 1.0));
      const dirPos = normalize(positionLocal);
      const grownPos = dirPos.mul(rBase.add(lift.mul(growScale)));
      const apexMask = sin(uv().x.mul(Math.PI));
      const displaced = grownPos.add(
        normalLocal.mul(
          sin(uv().x.mul(10.0).sub(uTime.mul(1.4)).add(uPhase.mul(Math.PI * 2)))
            .mul(0.024)
            .mul(apexMask)
            .mul(clamp(uGrowth, 0.15, 1.0))
        )
      );

      const vRadialView = varying(
        vec3(normalize(modelViewMatrix.mul(vec4(dirPos, 0.0)).xyz)),
        'vPromRadialView'
      );

      const colorNode = Fn(() => {
        If(uLifecycle.lessThan(0.005), () => {
          Discard();
        });

        const along = uv().x;
        const footFade = smoothstep(0.0, 0.18, along).mul(smoothstep(1.0, 0.82, along));
        const viewDir = normalize(positionView.negate());
        const limbWeight = smoothstep(0.14, 0.68, float(1.0).sub(abs(dot(normalize(vRadialView), viewDir))));
        const ndotv = abs(dot(normalize(normalView), viewDir));

        const wispy = tslValueNoise2D(
          vec2(along.mul(16.0).sub(uTime.mul(0.55)).add(uPhase.mul(19.0)), uv().y.mul(7.0).add(uPhase.mul(5.0)))
        )
          .mul(0.65)
          .add(
            tslValueNoise2D(vec2(along.mul(34.0).add(uTime.mul(0.9)), uv().y.mul(14.0).sub(uTime.mul(0.3)))).mul(0.35)
          );
        const coreProfile = pow(clamp(ndotv, 0.0, 1.0), 1.65).mul(float(0.48).add(wispy.mul(0.95)));

        const flow1 = sin(
          along.mul(14.0).sub(uTime.mul(float(1.1).add(uFlareGain.mul(0.7)))).add(uPhase.mul(25.0))
        )
          .mul(0.5)
          .add(0.5);
        const flow2 = sin(along.mul(29.0).add(uTime.mul(1.6)).sub(uPhase.mul(17.0)))
          .mul(0.5)
          .add(0.5);
        const filament = float(0.35).add(pow(flow1.mul(0.62).add(flow2.mul(0.38)), 1.35).mul(0.65));

        const shimmer = sin(uTime.mul(0.85).add(uPhase.mul(Math.PI * 2)))
          .mul(0.5)
          .add(0.5)
          .mul(0.18)
          .mul(uFlareGain);
        const flareWave = uHeatSurge.mul(float(0.85).add(uFlareGain.mul(0.45))).add(shimmer);

        const colCrimson = vec3(0.98, 0.16, 0.03);
        const colFlame = vec3(1.0, 0.46, 0.08);
        const colHot = vec3(1.0, 0.93, 0.68);

        const heat = clamp(wispy.mul(0.52).add(filament.mul(0.42)).add(flareWave.mul(0.62)), 0.0, 1.35);
        const lowCol = mix(colCrimson, colFlame, clamp(heat.div(0.65), 0.0, 1.0));
        const highCol = mix(colFlame, colHot, clamp(heat.sub(0.65).div(0.55), 0.0, 1.0));
        const col = mix(lowCol, highCol, smoothstep(0.64, 0.66, heat));

        const alpha = footFade
          .mul(coreProfile)
          .mul(float(0.14).add(limbWeight.mul(0.86)))
          .mul(float(0.48).add(filament.mul(0.42)).add(flareWave.mul(0.42)))
          .mul(uLifecycle)
          .mul(uCloseup);
        If(alpha.lessThan(0.004), () => {
          Discard();
        });
        return vec4(col.mul(float(0.88).add(flareWave.mul(0.68))), clamp(alpha, 0.0, 0.92));
      })();

      const mat = new MeshBasicNodeMaterial({
        positionNode: displaced,
        colorNode,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });

      return {
        mat,
        uniforms: { uTime, uCloseup, uPhase, uFlareGain, uGrowth, uLifecycle, uHeatSurge },
      };
    };

    // Build 6 varied canonical arch geometries anchored around local North Pole (0, R, 0).
    // Each of the 20 dynamic slots shares one canonical shape and rotates cleanly onto any
    // (lat, lon, azimuth) via quaternion whenever a new flare epoch spawns — 0 runtime geometry allocs!
    const rng = createSeededRng(20260711);
    const R = this.sunBaseRadius;
    // SDO-calibrated solar prominence & flare proportions (R_sun = 695,700 km):
    //  0: Compact Active Loop         (~38,000 km tall, 6.5° span, slender 15,000 km filament)
    //  1: Standard Active Loop        (~61,000 km tall, 9.5° span, 19,000 km filament)
    //  2: Mid-Latitude Prominence     (~87,000 km tall, 13° span, 22,000 km filament)
    //  3: Polar Crown Prominence      (~101,000 km tall, 15.5° span, 24,000 km filament)
    //  4: Intense M-Class Flare Loop  (~122,000 km -> 150,000 km at peak eruption)
    //  5: Rare Monster X-Class Arch   (~191,000 km -> 240,000 km at peak — only 2 slots!)
    const shapeSpecs = [
      { spanDeg: 6.5, heightRatio: 0.055, tubeRatio: 0.011, skew: 0.14, lean: -0.09 },
      { spanDeg: 9.5, heightRatio: 0.088, tubeRatio: 0.014, skew: -0.18, lean: 0.14 },
      { spanDeg: 13.0, heightRatio: 0.125, tubeRatio: 0.016, skew: 0.16, lean: 0.12 },
      { spanDeg: 15.5, heightRatio: 0.145, tubeRatio: 0.017, skew: -0.14, lean: -0.16 },
      { spanDeg: 11.5, heightRatio: 0.175, tubeRatio: 0.019, skew: 0.20, lean: -0.10 },
      { spanDeg: 18.0, heightRatio: 0.275, tubeRatio: 0.023, skew: -0.18, lean: 0.16 },
    ];

    const poleNormal = new THREE.Vector3(0, 1, 0);
    const archAxis = new THREE.Vector3(1, 0, 0);
    const archTilt = new THREE.Vector3(0, 0, 1);

    for (const spec of shapeSpecs) {
      const spanAngle = THREE.MathUtils.degToRad(spec.spanDeg);
      const archHeight = R * spec.heightRatio;
      const tubeRadius = R * spec.tubeRatio;
      const ctrlPts: THREE.Vector3[] = [];
      const steps = 9;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const theta = (t - 0.5) * spanAngle;
        const lift = Math.sin(t * Math.PI) ** 0.85 * archHeight;
        const rHere = R * 0.982 + lift;
        const dir = poleNormal
          .clone()
          .multiplyScalar(Math.cos(theta))
          .addScaledVector(archAxis, Math.sin(theta) + spec.skew * Math.sin(t * Math.PI) * 0.12)
          .addScaledVector(archTilt, spec.lean * Math.sin(t * Math.PI) * 0.16)
          .normalize();
        ctrlPts.push(dir.multiplyScalar(rHere));
      }
      const curve = new THREE.CatmullRomCurve3(ctrlPts);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, tubeRadius, 8, false);
      this.sunProminenceGeos.push(tubeGeo);
    }

    // 20 astrophysical slots across 3 real solar timescale tiers + 11-year Schwabe cycle gating:
    //  - Slots  0..5  (6): Eruptive Flares (15–120 min, intense white-hot GOES reconnection flashes)
    //  - Slots  6..11 (6): Active Coronal Loops (12–48 h over sunspot active regions)
    //  - Slots 12..19 (8): Long-lived Quiescent Prominences (3–14 days, rotating steadily with the Sun!)
    const slotConfigs: Array<{
      tier: SolarPhenomenonTier;
      geoIdx: number;
      minActivity: number;
    }> = [
      // 6 Eruptive Flares (mostly compact/M-class, only 2 rare monster X-class arches!)
      { tier: 'eruptive_flare', geoIdx: 4, minActivity: 0.0 },
      { tier: 'eruptive_flare', geoIdx: 1, minActivity: 0.30 },
      { tier: 'eruptive_flare', geoIdx: 5, minActivity: 0.45 },
      { tier: 'eruptive_flare', geoIdx: 4, minActivity: 0.58 },
      { tier: 'eruptive_flare', geoIdx: 0, minActivity: 0.70 },
      { tier: 'eruptive_flare', geoIdx: 5, minActivity: 0.82 },
      // 6 Active Coronal Loops (compact & standard SDO active-region loops)
      { tier: 'active_loop', geoIdx: 0, minActivity: 0.0 },
      { tier: 'active_loop', geoIdx: 1, minActivity: 0.25 },
      { tier: 'active_loop', geoIdx: 0, minActivity: 0.42 },
      { tier: 'active_loop', geoIdx: 1, minActivity: 0.56 },
      { tier: 'active_loop', geoIdx: 2, minActivity: 0.68 },
      { tier: 'active_loop', geoIdx: 0, minActivity: 0.80 },
      // 8 Long-lived Quiescent Prominences (3–14 days; even slots = Polar Crown, odd = mid-latitude)
      { tier: 'quiescent_prominence', geoIdx: 3, minActivity: 0.0 },
      { tier: 'quiescent_prominence', geoIdx: 2, minActivity: 0.0 },
      { tier: 'quiescent_prominence', geoIdx: 3, minActivity: 0.22 },
      { tier: 'quiescent_prominence', geoIdx: 1, minActivity: 0.34 },
      { tier: 'quiescent_prominence', geoIdx: 2, minActivity: 0.48 },
      { tier: 'quiescent_prominence', geoIdx: 1, minActivity: 0.60 },
      { tier: 'quiescent_prominence', geoIdx: 3, minActivity: 0.72 },
      { tier: 'quiescent_prominence', geoIdx: 2, minActivity: 0.84 },
    ];

    for (let i = 0; i < slotConfigs.length; i++) {
      const cfg = slotConfigs[i];
      const flareGain =
        cfg.tier === 'eruptive_flare' ? 1.1 : cfg.tier === 'active_loop' ? 0.55 : 0.28;
      const { mat, uniforms } = createProminenceMaterial(rng(), flareGain);

      const loopMesh = new THREE.Mesh(this.sunProminenceGeos[cfg.geoIdx], mat);
      loopMesh.raycast = () => {};
      loopMesh.visible = false;
      this.sunProminencesGroup.add(loopMesh);
      this.sunProminenceEntries.push({
        slotIndex: i,
        tier: cfg.tier,
        minActivityThreshold: cfg.minActivity,
        mesh: loopMesh,
        mat,
        uniforms,
        lastEpoch: Number.NaN,
        inCutawayOctant: false,
      });
    }
  }

  // =========================================================================
  // 2. PLANETARY RINGS, SATURN ICE BOULDERS, ATMOSPHERES, AURORAS & MOONS
  // =========================================================================
  private initPlanetarySystems(): void {
    const sharedAtmoGeo = new THREE.SphereGeometry(1.0, 64, 48);

    for (const p of this.planets) {
      const name = p.data.name;
      const radius = p.data.radius || 1;

      // Collect upgraded physical ring materials (Saturn, Uranus, Neptune)
      const ringMesh = p.mesh.userData.planetaryRing as THREE.Mesh | undefined;
      if (ringMesh?.userData.ringUniforms) {
        this.ringEntries.push({
          name,
          ringMesh,
          parentMesh: p.mesh,
          radius,
          uniforms: ringMesh.userData.ringUniforms as PlanetaryRingUniforms,
        });
      }

      // Jupiter Galilean moon-shadow transits (Io, Europa, Ganymede, Callisto)
      if (name === 'Jupiter' && p.moons && p.moons.length > 0) {
        // Real physical solar-disc + upper-haze penumbra half-width as a fraction of moon radius at 5.2 AU:
        // Io (~350k km): crisp ~24% feather; Europa (~600k km): ~36%; Ganymede (~1M km): ~38%; Callisto (~1.81M km): wide soft ~62%
        const galileanPenumbra: Record<string, number> = {
          Io: 0.24,
          Europa: 0.36,
          Ganymede: 0.38,
          Callisto: 0.62,
        };
        this.jupiterMesh = p.mesh;
        this.jupiterRadius = radius;
        this.galileanMoons = p.moons
          .filter((m) => m.data.name in galileanPenumbra)
          .slice(0, 4)
          .map((m) => ({
            name: m.data.name,
            mesh: m.mesh,
            radius: m.data.radius || 0.25,
            penumbraFrac: galileanPenumbra[m.data.name] ?? 0.34,
          }));
        if (this.galileanMoons.length > 0) {
          this.initJupiterMoonShadows(p.mesh, radius);
        }
      }

      // Saturn bespoke ring shadow cast onto Saturn's cloud bands + 3D orbiting ring-ice boulders
      if (name === 'Saturn' && p.data.ring && ringMesh?.userData.ringUniforms) {
        this.saturnRadius = radius;
        const satUniforms = ringMesh.userData.ringUniforms as PlanetaryRingUniforms;
        this.initSaturnRingShadow(p.mesh, radius, p.data.ring.inner, p.data.ring.outer, satUniforms.uMap.value);
        this.initSaturnRingBoulders(p.mesh, p.data.ring.inner, p.data.ring.outer);
      }

      // Atmospheric Rayleigh/Mie limb scattering shells (Venus, Jupiter, Saturn, Uranus, Neptune, Pluto)
      const atmoSpec = ATMOSPHERE_SPECS.find((s) => s.name === name);
      if (atmoSpec) {
        this.addAtmosphereShell(p.mesh, radius, sharedAtmoGeo, atmoSpec);
      }

      // Polar Auroral Ovals (Jupiter & Saturn)
      if (name === 'Jupiter') {
        this.addPolarAurora(p.mesh, radius, 0x38d8ff, 0x9b5cff, 1.0);
      } else if (name === 'Saturn') {
        this.addPolarAurora(p.mesh, radius, 0xc864ff, 0x4de6ff, 0.72);
      }

      // Iconic Active Moons
      if (p.moons) {
        for (const m of p.moons) {
          this.initMoonRealism(m);
        }
      }
    }
  }

  /**
   * Projects Saturn's real-time ring shadow (B ring, Cassini Division, A ring) directly onto
   * Saturn's oblate cloud deck using exact ray-plane intersection in Saturn-local space!
   */
  private initSaturnRingShadow(
    saturnMesh: THREE.Mesh,
    radius: number,
    innerR: number,
    outerR: number,
    ringTex: THREE.Texture
  ): void {
    const geo = new THREE.SphereGeometry(radius * 1.0035, 64, 48);
    const uSunDirLocal = uniform(new THREE.Vector3(1, 0.25, 0).normalize());
    const uCutawayEnabled = uniform(0.0);
    this.saturnRingShadowUniforms = { uSunDirLocal, uCutawayEnabled };

    const vLocalPos = varying(vec3(positionLocal), 'vSatShLocalPos');
    const vLocalNormal = varying(vec3(normalize(normalLocal)), 'vSatShLocalNorm');
    const innerF = float(innerR);
    const outerF = float(outerR);
    const spanF = float(Math.max(outerR - innerR, 0.0001));

    const saturnShadowColor = Fn(() => {
      const sp = normalize(vLocalPos);
      If(
        uCutawayEnabled
          .greaterThan(0.5)
          .and(sp.x.greaterThan(0.0))
          .and(sp.y.greaterThan(0.0))
          .and(sp.z.greaterThan(0.0)),
        () => {
          Discard();
        }
      );

      const sunDir = normalize(uSunDirLocal);
      const ndotl = dot(normalize(vLocalNormal), sunDir);
      const dayMask = smoothstep(-0.04, 0.16, ndotl);
      If(dayMask.lessThan(0.005).or(abs(sunDir.y).lessThan(0.004)), () => {
        Discard();
      });

      const t = vLocalPos.y.negate().div(sunDir.y);
      If(t.lessThanEqual(0.0), () => {
        Discard();
      });

      const hit = vLocalPos.add(sunDir.mul(t));
      const hitR = length(hit.xz);
      If(hitR.lessThan(innerF).or(hitR.greaterThan(outerF)), () => {
        Discard();
      });

      const uCoord = hitR.sub(innerF).div(spanF);
      // 3-tap solar-disc penumbra filter scaled by ray distance t so outer A-ring shadows soften naturally
      // while keeping the Cassini Division sunlight slit crisp & alias-free across Saturn's cloud bands.
      const penHalfU = clamp(t.mul(0.00052).div(spanF), 0.0006, 0.0045);
      const tauC = texture(ringTex, vec2(uCoord, 0.5)).level(float(0)).a;
      const tauL = texture(ringTex, vec2(clamp(uCoord.sub(penHalfU), 0.0, 1.0), 0.5)).level(float(0)).a;
      const tauR = texture(ringTex, vec2(clamp(uCoord.add(penHalfU), 0.0, 1.0), 0.5)).level(float(0)).a;
      const ringOpticalDepth = tauC.mul(0.52).add(tauL.mul(0.24)).add(tauR.mul(0.24));
      const shadowAlpha = clamp(ringOpticalDepth.mul(0.84).mul(dayMask), 0.0, 0.85);
      If(shadowAlpha.lessThan(0.01), () => {
        Discard();
      });
      return vec4(0.01, 0.012, 0.018, shadowAlpha);
    })();

    this.saturnRingShadowMat = new MeshBasicNodeMaterial({
      colorNode: saturnShadowColor,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    this.saturnRingShadowMesh = new THREE.Mesh(geo, this.saturnRingShadowMat);
    this.saturnRingShadowMesh.name = 'SaturnRingShadowOverlay';
    this.saturnRingShadowMesh.raycast = () => {};
    saturnMesh.add(this.saturnRingShadowMesh);
  }

  /**
   * Analytical real-time Galilean moon-shadow transits (Io, Europa, Ganymede, Callisto) projected
   * across Jupiter's 3D cloud deck with physically sharp umbra & solar-disc penumbra.
   */
  private initJupiterMoonShadows(jupiterMesh: THREE.Mesh, radius: number): void {
    const geo = new THREE.SphereGeometry(radius * 1.0028, 64, 48);
    const uSunDirLocal = uniform(new THREE.Vector3(1, 0, 0));
    const uCutawayEnabled = uniform(0.0);
    const uMoon0 = uniform(new THREE.Vector4(0, 0, 0, 0));
    const uMoon1 = uniform(new THREE.Vector4(0, 0, 0, 0));
    const uMoon2 = uniform(new THREE.Vector4(0, 0, 0, 0));
    const uMoon3 = uniform(new THREE.Vector4(0, 0, 0, 0));
    const uMoonPenumbra = uniform(new THREE.Vector4(0.24, 0.36, 0.38, 0.62));
    const moonUniforms = [uMoon0, uMoon1, uMoon2, uMoon3];
    this.jupiterMoonShadowUniforms = {
      uSunDirLocal,
      uCutawayEnabled,
      uMoons: moonUniforms,
      uMoonPenumbra,
    };

    const vLocalPos = varying(vec3(positionLocal), 'vJupShLocalPos');
    const vLocalNormal = varying(vec3(normalize(normalLocal)), 'vJupShLocalNorm');

    const evalMoonShadow = (
      surfPos: TslNode,
      sunDir: TslNode,
      moonVec: TslNode,
      penFrac: TslNode
    ): TslNode => {
      const mRad = moonVec.w;
      const toMoon = moonVec.xyz.sub(surfPos);
      const tProj = dot(toMoon, sunDir);
      const perp2 = max(dot(toMoon, toMoon).sub(tProj.mul(tProj)), 0.0);
      const perp = sqrt(perp2);
      // Physical solar-disc penumbra (0.000895 rad at 5.2 AU) + ammonia cloud-haze scatter softening:
      // Io stays compact & crisp with a delicate feathered rim; outer Europa/Ganymede/Callisto soften progressively!
      const penHalf = max(mRad.mul(penFrac), min(tProj.mul(0.00095), mRad.mul(0.75)));
      const umbraR = max(mRad.sub(penHalf.mul(0.85)), 0.0);
      const outerR = mRad.add(penHalf.mul(1.15));
      const penT = clamp(perp.sub(umbraR).div(max(outerR.sub(umbraR), 1e-5)), 0.0, 1.0);
      const penCubic = penT.mul(penT).mul(float(3.0).sub(penT.mul(2.0)));
      const penLimb = pow(penCubic, 1.25);
      const shadowVis = mRad
        .greaterThan(0.0001)
        .and(tProj.greaterThan(0.0))
        .and(perp.lessThan(outerR))
        .select(penLimb, float(1.0));
      return shadowVis;
    };

    const jupiterShadowColor = Fn(() => {
      const sp = normalize(vLocalPos);
      If(
        uCutawayEnabled
          .greaterThan(0.5)
          .and(sp.x.greaterThan(0.0))
          .and(sp.y.greaterThan(0.0))
          .and(sp.z.greaterThan(0.0)),
        () => {
          Discard();
        }
      );

      const sunDir = normalize(uSunDirLocal);
      const ndotl = dot(normalize(vLocalNormal), sunDir);
      const dayMask = smoothstep(-0.04, 0.14, ndotl);
      If(dayMask.lessThan(0.005), () => {
        Discard();
      });

      const vis0 = evalMoonShadow(vLocalPos, sunDir, uMoon0, uMoonPenumbra.x);
      const vis1 = evalMoonShadow(vLocalPos, sunDir, uMoon1, uMoonPenumbra.y);
      const vis2 = evalMoonShadow(vLocalPos, sunDir, uMoon2, uMoonPenumbra.z);
      const vis3 = evalMoonShadow(vLocalPos, sunDir, uMoon3, uMoonPenumbra.w);
      const combinedVis = vis0.mul(vis1).mul(vis2).mul(vis3);
      const darkness = float(1.0).sub(combinedVis);
      // Deep realistic umbra core (~93% extinction) tapering smoothly through the feathered penumbra into clouds
      const shadowAlpha = clamp(darkness.mul(0.93).mul(dayMask), 0.0, 0.93);
      If(shadowAlpha.lessThan(0.006), () => {
        Discard();
      });
      return vec4(0.002, 0.003, 0.006, shadowAlpha);
    })();

    this.jupiterMoonShadowMat = new MeshBasicNodeMaterial({
      colorNode: jupiterShadowColor,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    this.jupiterMoonShadowMesh = new THREE.Mesh(geo, this.jupiterMoonShadowMat);
    this.jupiterMoonShadowMesh.name = 'JupiterGalileanShadowOverlay';
    this.jupiterMoonShadowMesh.raycast = () => {};
    this.jupiterMoonShadowMesh.visible = false;
    jupiterMesh.add(this.jupiterMoonShadowMesh);
  }

  /**
   * Creates 2,800 glittering 3D sunlit water-ice ring boulders & snowballs orbiting Saturn
   * in differential Keplerian motion — strictly visible only on close approach to Saturn's rings!
   */
  private initSaturnRingBoulders(saturnMesh: THREE.Mesh, innerR: number, outerR: number): void {
    const count = 2800;
    const rng = createSeededRng(16100725); // Galileo's 1610 Saturn observation
    const aOrbit = new Float32Array(count * 3); // (radius, baseAngle, yOffset)
    const aMeta = new Float32Array(count * 3); // (size, brightness, angularSpeed)

    for (let i = 0; i < count; i++) {
      // Sample mostly in dense B Ring (u=0.22..0.56) and A Ring (u=0.63..0.90), skipping Cassini & Encke gaps
      let u = 0.22 + rng() * 0.68;
      if (u > 0.56 && u < 0.625) {
        u = rng() < 0.5 ? 0.25 + rng() * 0.3 : 0.635 + rng() * 0.25;
      }
      if (Math.abs(u - 0.824) < 0.008) {
        u += 0.015;
      }
      const r = innerR + u * (outerR - innerR);
      const angle = rng() * Math.PI * 2;
      // Ultra-thin ring plane thickness (~10-50m in reality, scaled subtly for dramatic 3D parallax!)
      const yOff = (rng() - 0.5) * 0.085;
      const size = 1.6 + rng() ** 2.6 * 4.8;
      const bright = 0.68 + rng() * 0.35;
      // Physical NASA/Cassini Keplerian angular velocity of Saturn's rings:
      // GM_Saturn = 3.7931187e16 m^3/s^2, R_eq = 60,268 km -> omega(r) = 0.000419 / (r / R_S)^1.5 rad/s
      // (Inner C-ring: ~5.75 h/orbit; B-ring: ~9.65 h; outer A-ring: ~14.2 h — calm & authentic at 1x real time!)
      const rRatio = Math.max(1.15, r / Math.max(1e-4, this.saturnRadius));
      const omega = 0.000419 / rRatio ** 1.5;

      const i3 = i * 3;
      aOrbit[i3] = r;
      aOrbit[i3 + 1] = angle;
      aOrbit[i3 + 2] = yOff;
      aMeta[i3] = size;
      aMeta[i3 + 1] = bright;
      aMeta[i3 + 2] = omega;
    }

    const uTime = uniform(0);
    const uFade = uniform(0);
    const uSunDirLocal = uniform(new THREE.Vector3(1, 0.2, 0).normalize());
    const uCamPosLocal = uniform(new THREE.Vector3(0, 10, 20));
    const uPlanetRadius = float(this.saturnRadius);
    this.saturnBouldersUniforms = { uTime, uFade, uSunDirLocal, uCamPosLocal };

    const orbitAttr = instancedBufferAttribute<'vec3'>(makeInstancedAttr(aOrbit, 3));
    const metaAttr = instancedBufferAttribute<'vec3'>(makeInstancedAttr(aMeta, 3));

    const ang = orbitAttr.y.add(uTime.mul(metaAttr.z));
    const pLocal = vec3(cos(ang).mul(orbitAttr.x), orbitAttr.z, sin(ang).mul(orbitAttr.x));

    const mvPos = modelViewMatrix.mul(vec4(pLocal, 1.0));
    const distEye = max(mvPos.z.negate(), 0.001);
    const sizeNode = clamp(metaAttr.x.mul(float(14.0).div(distEye.add(2.5))), 1.0, 9.0);

    const boulderShadowV = varying(
      Fn(() => {
        const sunDir = normalize(uSunDirLocal);
        const pEllip = vec3(pLocal.x, pLocal.y.div(0.902), pLocal.z);
        const sEllip = normalize(vec3(sunDir.x, sunDir.y.div(0.902), sunDir.z));
        const proj = dot(pEllip, sEllip);
        const sh = float(1.0).toVar();
        If(proj.lessThan(0.0), () => {
          const perp = length(pEllip.sub(sEllip.mul(proj)));
          sh.assign(smoothstep(uPlanetRadius.mul(0.97), uPlanetRadius.mul(1.03), perp));
        });
        return sh;
      })(),
      'vSatBoulderShadow'
    );

    const boulderAlphaV = varying(
      float(uFade.mul(float(0.28).add(float(1.0).sub(smoothstep(1.2, 16.0, length(pLocal.sub(uCamPosLocal)))).mul(0.72)))),
      'vSatBoulderAlpha'
    );
    const boulderBrightV = varying(float(metaAttr.y), 'vSatBoulderBright');

    const boulderColorNode = Fn(() => {
      const pUv = uv().sub(0.5);
      const d = length(pUv);
      If(d.greaterThan(0.5), () => {
        Discard();
      });
      const shape = smoothstep(0.5, 0.16, d);
      const glint = smoothstep(0.28, 0.0, length(pUv.add(vec2(0.1, -0.1))));
      const col = mix(vec3(0.86, 0.8, 0.7), vec3(1.0, 0.97, 0.91), glint.mul(0.7))
        .mul(boulderBrightV)
        .mul(float(0.08).add(boulderShadowV.mul(0.92)));
      const alpha = shape.mul(boulderAlphaV).mul(0.85);
      If(alpha.lessThan(0.01), () => {
        Discard();
      });
      return vec4(col, alpha);
    })();

    this.saturnBouldersMat = new PointsNodeMaterial({
      positionNode: pLocal,
      sizeNode,
      colorNode: boulderColorNode,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
    });

    this.saturnBouldersPoints = new THREE.Sprite(this.saturnBouldersMat);
    this.saturnBouldersPoints.count = count;
    this.saturnBouldersPoints.name = 'SaturnRingIceBoulders';
    this.saturnBouldersPoints.frustumCulled = false;
    this.saturnBouldersPoints.visible = false;
    this.saturnBouldersPoints.raycast = () => {};
    saturnMesh.add(this.saturnBouldersPoints);
  }

  /**
   * Adds a seamless single-horizon Rayleigh/Mie atmospheric limb scattering shell to a planet or Pluto.
   * Uses exact analytical ray-sphere closest approach (`rMin`) so luminance peaks continuously right at
   * the physical planet horizon (`r = 1.0`) and decays exponentially to exact `0.000` before the outer
   * shell edge — completely eliminating any "double-rim / onion-skin" artifact!
   */
  private addAtmosphereShell(
    parentMesh: THREE.Mesh,
    radius: number,
    sharedGeo: THREE.SphereGeometry,
    spec: (typeof ATMOSPHERE_SPECS)[number]
  ): void {
    const uSunDirLocal = uniform(new THREE.Vector3(1, 0, 0));
    const uCamPosNorm = uniform(new THREE.Vector3(0, 0, 5));
    const uCutawayEnabled = uniform(0.0);
    const dayCol = uniform(new THREE.Color(spec.dayColor));
    const twiCol = uniform(new THREE.Color(spec.twilightColor));
    const intensityF = float(spec.intensity);
    const rimPowF = float(spec.rimPower);
    const backlitF = float(spec.backlitBoost);
    const shellScaleF = float(spec.scale);
    const shellSpanF = float(Math.max(spec.scale - 1.0, 0.005));

    const vLocalPos = varying(vec3(positionLocal), 'vAtmoLocalPos');

    const atmoColorNode = Fn(() => {
      const unitP = normalize(vLocalPos);
      If(
        uCutawayEnabled
          .greaterThan(0.5)
          .and(unitP.x.greaterThan(0.0))
          .and(unitP.y.greaterThan(0.0))
          .and(unitP.z.greaterThan(0.0)),
        () => {
          Discard();
        }
      );

      // Analytical closest-approach ray-sphere profile in unit-planet-radius space (surface=1.0, outer=shellScale)
      const ro = uCamPosNorm;
      const entryPt = unitP.mul(shellScaleF);
      const rd = normalize(entryPt.sub(ro));
      const b = dot(ro, rd);
      const perp = ro.sub(rd.mul(b));
      const rMin = length(perp);

      // Continuous peak at rMin = 1.0 (planet horizon):
      // - Inside disk (rMin < 1.0): subtle grazing atmospheric haze toward the limb, zero center veil
      // - Outside limb (1.0 <= rMin <= shellScale): exponential atmospheric scale-height decay to EXACT 0.0
      const onDisk = pow(smoothstep(0.68, 1.0, rMin), rimPowF.mul(0.85)).mul(0.62);
      const hOff = max(rMin.sub(1.0), 0.0);
      const offExp = exp(hOff.negate().div(shellSpanF.mul(0.28)));
      const offOuterFade = float(1.0).sub(smoothstep(shellSpanF.mul(0.45), shellSpanF.mul(0.96), hOff));
      const offLimb = offExp.mul(offOuterFade).mul(0.62);
      const limbProfile = rMin.lessThan(1.0).select(onDisk, offLimb);

      // Evaluate solar illumination at the dominant scattering anchor (tangent point or surface hit)
      const tAnchor = b.negate();
      const anchorDir = normalize(ro.add(rd.mul(max(tAnchor, 0.0))));
      const sunDir = normalize(uSunDirLocal);
      const ndotl = dot(anchorDir, sunDir);

      const dayWeight = smoothstep(-0.24, 0.36, ndotl);
      const twiArg = ndotl.add(0.04).div(0.24);
      const twilightBand = exp(twiArg.mul(twiArg).negate());
      const backlitRing = smoothstep(-0.42, 0.08, ndotl)
        .mul(float(1.0).sub(smoothstep(0.08, 0.52, ndotl)))
        .mul(backlitF);

      const baseCol = mix(twiCol, dayCol, smoothstep(-0.12, 0.42, ndotl));
      const col = mix(baseCol, twiCol.mul(1.22), twilightBand.mul(0.45));

      const strength = limbProfile.mul(dayWeight.mul(intensityF).add(backlitRing.mul(0.48)));
      If(strength.lessThan(0.002), () => {
        Discard();
      });
      // AdditiveBlending with alpha=1.0 prevents quadratic dimming and yields a silky exponential horizon glow
      return vec4(col.mul(clamp(strength, 0.0, 0.85)), 1.0);
    })();

    const mat = new MeshBasicNodeMaterial({
      colorNode: atmoColorNode,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });

    const mesh = new THREE.Mesh(sharedGeo, mat);
    mesh.name = `${spec.name}AtmosphereHalo`;
    mesh.scale.setScalar(radius * spec.scale);
    mesh.raycast = () => {};
    parentMesh.add(mesh);

    this.atmospheres.push({
      name: spec.name,
      mesh,
      parentMesh,
      radius,
      uniforms: { uSunDirLocal, uCamPosNorm, uCutawayEnabled },
      skipWhenS2Revealed: spec.skipWhenS2Revealed,
    });
  }

  /**
   * Adds shimmering North & South magnetic polar auroral ovals to Jupiter and Saturn.
   */
  private addPolarAurora(
    parentMesh: THREE.Mesh,
    radius: number,
    primaryHex: number,
    secondaryHex: number,
    strength: number
  ): void {
    const geo = new THREE.SphereGeometry(radius * 1.016, 48, 36);
    const uTime = uniform(0);
    const uOpacity = uniform(0);
    const uCutawayEnabled = uniform(0.0);
    const colPrimary = uniform(new THREE.Color(primaryHex));
    const colSecondary = uniform(new THREE.Color(secondaryHex));
    const strengthF = float(strength);

    const vUnitPos = varying(vec3(normalize(positionLocal)), 'vAuroraUnitPos');

    const auroraColorNode = Fn(() => {
      const sp = normalize(vUnitPos);
      If(
        uCutawayEnabled
          .greaterThan(0.5)
          .and(sp.x.greaterThan(0.0))
          .and(sp.y.greaterThan(0.0))
          .and(sp.z.greaterThan(0.0)),
        () => {
          Discard();
        }
      );

      const absY = abs(sp.y);
      If(absY.lessThan(0.86), () => {
        Discard();
      });
      const poleCapFade = smoothstep(0.996, 0.968, absY);
      const lon = atan(sp.z, sp.x);
      const ovalCenter = float(0.938)
        .add(sin(lon.mul(2.0).add(0.8)).mul(0.015))
        .add(cos(lon.mul(3.0).sub(uTime.mul(0.38))).mul(0.007));
      const bandDist = abs(absY.sub(ovalCenter));
      const bandNorm = bandDist.div(0.022);
      const oval = exp(bandNorm.mul(bandNorm).negate()).mul(poleCapFade);

      const curtain = float(0.56).add(
        sin(lon.mul(5.0).add(uTime.mul(0.85)))
          .mul(cos(lon.mul(3.0).sub(uTime.mul(0.52))))
          .mul(0.44)
      );
      const shimmer = float(0.8).add(sin(lon.mul(8.0).sub(uTime.mul(1.4))).mul(0.2));
      const intensity = oval.mul(clamp(curtain.mul(shimmer), 0.0, 1.15));

      const col = mix(colSecondary, colPrimary, clamp(curtain, 0.0, 1.0));
      const alpha = intensity.mul(uOpacity).mul(strengthF);
      If(alpha.lessThan(0.005), () => {
        Discard();
      });
      return vec4(col.mul(1.2), clamp(alpha, 0.0, 0.78));
    })();

    const mat = new MeshBasicNodeMaterial({
      colorNode: auroraColorNode,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `${parentMesh.name || 'Giant'}PolarAurora`;
    mesh.raycast = () => {};
    mesh.visible = false;
    parentMesh.add(mesh);

    this.auroras.push({
      name: parentMesh.name || (primaryHex === 0x38d8ff ? 'Jupiter' : 'Saturn'),
      mesh,
      parentMesh,
      radius,
      uniforms: { uTime, uOpacity, uCutawayEnabled },
    });
  }

  /**
   * Initializes bespoke active moon realism:
   *  - Io: glowing nightside lava hotspots (Loki, Pele, Tvashtar, Prometheus) + SO₂ volcanic plumes
   *  - Enceladus: Cassini South Polar Tiger-Stripe cryovolcanic geyser plumes
   *  - Triton: thin cryogenic nitrogen limb haze
   */
  private initMoonRealism(m: MoonWrapper): void {
    const name = m.data.name;
    const r = m.data.radius || 0.1;

    if (name === 'Io') {
      this.ioMesh = m.mesh;
      this.ioRadius = r;

      // Nightside incandescent volcanic lava calderas (Loki Patera, Pele, Tvashtar, Prometheus, Amirani)
      const lavaGeo = new THREE.SphereGeometry(r * 1.005, 48, 36);
      const uSunDirLocal = uniform(new THREE.Vector3(1, 0, 0));
      const uTime = uniform(0);
      const uCutawayEnabled = uniform(0);
      this.ioLavaUniforms = { uSunDirLocal, uTime, uCutawayEnabled };

      const vUnitPos = varying(vec3(normalize(positionLocal)), 'vIoLavaUnitPos');

      const hotspotNode = (sp: TslNode, cx: number, cy: number, cz: number, rad: number) => {
        const len = Math.hypot(cx, cy, cz);
        const d = acos(clamp(dot(sp, vec3(cx / len, cy / len, cz / len)), -1.0, 1.0));
        const ratio = d.div(rad);
        return exp(ratio.mul(ratio).negate());
      };

      const ioLavaColorNode = Fn(() => {
        const sp = normalize(vUnitPos);
        If(
          uCutawayEnabled
            .greaterThan(0.5)
            .and(sp.x.greaterThan(0.0))
            .and(sp.y.greaterThan(0.0))
            .and(sp.z.greaterThan(0.0)),
          () => {
            Discard();
          }
        );

        const ndotl = dot(sp, normalize(uSunDirLocal));
        const nightMask = smoothstep(0.28, -0.18, ndotl);
        If(nightMask.lessThan(0.01), () => {
          Discard();
        });

        const pulse = float(0.85).add(sin(uTime.mul(1.6)).mul(0.15));
        const glowSum = hotspotNode(sp, 0.62, 0.22, -0.75, 0.085)
          .mul(1.15)
          .add(hotspotNode(sp, -0.32, -0.32, -0.89, 0.06).mul(0.95))
          .add(hotspotNode(sp, 0.44, 0.88, -0.18, 0.055).mul(1.0))
          .add(hotspotNode(sp, -0.88, -0.04, 0.47, 0.05).mul(0.85))
          .add(hotspotNode(sp, -0.66, 0.38, -0.65, 0.045).mul(0.78))
          .add(hotspotNode(sp, 0.18, -0.46, 0.87, 0.048).mul(0.82));

        const glow = glowSum.mul(nightMask).mul(pulse);
        If(glow.lessThan(0.015), () => {
          Discard();
        });

        const col = mix(vec3(1.0, 0.22, 0.02), vec3(1.0, 0.88, 0.45), clamp(glow.mul(0.85), 0.0, 1.0));
        return vec4(col, clamp(glow.mul(0.92), 0.0, 0.95));
      })();

      this.ioLavaMat = new MeshBasicNodeMaterial({
        colorNode: ioLavaColorNode,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.ioLavaMesh = new THREE.Mesh(lavaGeo, this.ioLavaMat);
      this.ioLavaMesh.name = 'IoVolcanicHotspots';
      this.ioLavaMesh.raycast = () => {};
      this.ioLavaMesh.visible = false;
      m.mesh.add(this.ioLavaMesh);

      // Sunlit SO₂ umbrella plumes at Tvashtar & Pele (visible on close approach)
      const rng = createSeededRng(19790305);
      const plumeCenters = [
        new THREE.Vector3(0.44, 0.88, -0.18).normalize(), // Tvashtar (330 km high!)
        new THREE.Vector3(-0.32, -0.32, -0.89).normalize(), // Pele (300 km high!)
      ];
      const count = 420;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const cA = new THREE.Color(0x9ec8ff);
      const cB = new THREE.Color(0xffe094);
      const tmpC = new THREE.Color();

      for (let i = 0; i < count; i++) {
        const base = plumeCenters[i % plumeCenters.length];
        const ref = Math.abs(base.y) > 0.85 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
        const t1 = new THREE.Vector3().crossVectors(ref, base).normalize();
        const t2 = new THREE.Vector3().crossVectors(base, t1).normalize();
        const h = rng(); // 0..1 ballistic arc progress
        const ang = rng() * Math.PI * 2;
        const spread = (0.04 + 0.2 * h ** 0.75) * r;
        const alt = (0.01 + Math.sin(h * Math.PI * 0.82) * 0.17) * r;
        const p3 = base
          .clone()
          .multiplyScalar(r + alt)
          .addScaledVector(t1, Math.cos(ang) * spread)
          .addScaledVector(t2, Math.sin(ang) * spread);
        pos[i * 3] = p3.x;
        pos[i * 3 + 1] = p3.y;
        pos[i * 3 + 2] = p3.z;
        tmpC.copy(cB).lerp(cA, h);
        col[i * 3] = tmpC.r;
        col[i * 3 + 1] = tmpC.g;
        col[i * 3 + 2] = tmpC.b;
      }

      const ioPlume = this.createPlumePointsCloud(pos, col, 0.085);
      this.ioPlumesMat = ioPlume.mat;
      this.ioPlumesUniforms = ioPlume.uniforms;
      this.ioPlumesPoints = ioPlume.sprite;
      this.ioPlumesPoints.name = 'IoVolcanicPlumes';
      this.ioPlumesPoints.visible = false;
      this.ioPlumesPoints.raycast = () => {};
      m.mesh.add(this.ioPlumesPoints);
    } else if (name === 'Enceladus') {
      this.enceladusMesh = m.mesh;
      this.enceladusRadius = r;

      // Cassini iconic South Polar Tiger-Stripe Cryovolcanic Water-Ice Plumes!
      const rng = createSeededRng(20050714);
      const count = 900;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const vents = [
        new THREE.Vector3(0.14, -0.985, 0.08).normalize(),
        new THREE.Vector3(-0.12, -0.988, 0.09).normalize(),
        new THREE.Vector3(0.05, -0.992, -0.11).normalize(),
        new THREE.Vector3(-0.08, -0.986, -0.14).normalize(),
      ];
      const cCore = new THREE.Color(0xeef8ff);
      const cOuter = new THREE.Color(0x88ccff);
      const tmpC = new THREE.Color();

      for (let i = 0; i < count; i++) {
        const vent = vents[i % vents.length];
        const t = rng() ** 1.35; // denser near south-polar fissures, fanning smoothly outward
        const height = r * (0.02 + t * 0.92);
        const coneR = r * (0.02 + t * 0.36) * Math.sqrt(rng());
        const phi = rng() * Math.PI * 2;
        const p3 = vent
          .clone()
          .multiplyScalar(r + height)
          .add(new THREE.Vector3(Math.cos(phi) * coneR, 0, Math.sin(phi) * coneR));
        pos[i * 3] = p3.x;
        pos[i * 3 + 1] = p3.y;
        pos[i * 3 + 2] = p3.z;
        tmpC.copy(cCore).lerp(cOuter, t);
        col[i * 3] = tmpC.r;
        col[i * 3 + 1] = tmpC.g;
        col[i * 3 + 2] = tmpC.b;
      }

      const encPlume = this.createPlumePointsCloud(pos, col, 0.55);
      this.enceladusPlumesMat = encPlume.mat;
      this.enceladusPlumesUniforms = encPlume.uniforms;
      this.enceladusPlumesPoints = encPlume.sprite;
      this.enceladusPlumesPoints.name = 'EnceladusCryoPlumes';
      this.enceladusPlumesPoints.visible = false;
      this.enceladusPlumesPoints.raycast = () => {};
      m.mesh.add(this.enceladusPlumesPoints);
    } else if (name === 'Triton') {
      this.tritonMesh = m.mesh;
      this.tritonRadius = r;
      const geo = new THREE.SphereGeometry(r * 1.038, 40, 32);
      const uSunDirLocal = uniform(new THREE.Vector3(1, 0, 0));
      const uOpacity = uniform(0);
      this.tritonHazeUniforms = { uSunDirLocal, uOpacity };

      const vNormalLocal = varying(vec3(normalize(normalLocal)), 'vTritonNormalLocal');
      const tritonColorNode = Fn(() => {
        const viewDir = normalize(positionView.negate());
        const ndotv = clamp(dot(normalize(normalView), viewDir), 0.0, 1.0);
        const rim = pow(float(1.0).sub(ndotv), 3.8);
        const day = smoothstep(-0.25, 0.35, dot(normalize(vNormalLocal), normalize(uSunDirLocal)));
        const alpha = rim.mul(day).mul(uOpacity).mul(0.52);
        If(alpha.lessThan(0.004), () => {
          Discard();
        });
        return vec4(0.68, 0.88, 1.0, alpha);
      })();

      this.tritonHazeMat = new MeshBasicNodeMaterial({
        colorNode: tritonColorNode,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.tritonHazeMesh = new THREE.Mesh(geo, this.tritonHazeMat);
      this.tritonHazeMesh.name = 'TritonNitrogenHaze';
      this.tritonHazeMesh.visible = false;
      this.tritonHazeMesh.raycast = () => {};
      m.mesh.add(this.tritonHazeMesh);
    }
  }

  private createPlumePointsCloud(
    positions: Float32Array,
    colors: Float32Array,
    baseOpacity: number
  ): {
    sprite: THREE.Sprite;
    mat: PointsNodeMaterial;
    uniforms: { uFade: { value: number }; uTime: { value: number } };
  } {
    const count = Math.floor(positions.length / 3);
    const uFade = uniform(0);
    const uTime = uniform(0);

    const aPos = instancedBufferAttribute<'vec3'>(makeInstancedAttr(positions, 3));
    const aCol = instancedBufferAttribute<'vec3'>(makeInstancedAttr(colors, 3));

    const p = aPos.mul(
      float(1.0).add(sin(uTime.mul(1.8).add(aPos.x.mul(40.0)).add(aPos.z.mul(40.0))).mul(0.025))
    );
    const mvPos = modelViewMatrix.mul(vec4(p, 1.0));
    const distEye = max(mvPos.z.negate(), 0.001);
    const sizeNode = clamp(float(3.8).div(distEye.add(0.08)), 1.5, 14.0);

    const vCol = varying(vec3(aCol), 'vPlumeCol');
    const vTwinkle = varying(
      float(float(0.72).add(sin(uTime.mul(2.4).add(aPos.y.mul(55.0))).mul(0.28))),
      'vPlumeTwinkle'
    );

    const colorNode = Fn(() => {
      const d = length(uv().sub(0.5));
      If(d.greaterThan(0.5), () => {
        Discard();
      });
      const soft = pow(max(0.0, float(1.0).sub(d.mul(2.0))), 2.4);
      const alpha = soft.mul(uFade).mul(vTwinkle).mul(baseOpacity);
      If(alpha.lessThan(0.004), () => {
        Discard();
      });
      return vec4(vCol, alpha);
    })();

    const mat = new PointsNodeMaterial({
      positionNode: p,
      sizeNode,
      colorNode,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const sprite = new THREE.Sprite(mat);
    sprite.count = count;
    sprite.frustumCulled = false;
    return { sprite, mat, uniforms: { uFade, uTime } };
  }

  // =========================================================================
  // PER-FRAME DISTANCE-GATED UPDATE LOOP
  // =========================================================================
  public update(ctx: FrameUpdateContext): void {
    const dt = Math.min(ctx.delta, 0.1);
    this.elapsedRealTime += dt;

    // Advance planetary ring orbital phase strictly in physical simulation seconds (freezes when paused,
    // orbits at exact 6-14h Keplerian periods at 1x real time, and accelerates smoothly in timelapse!)
    const simMs = ctx.date.getTime();
    if (Number.isFinite(this.lastSimDateMs)) {
      const deltaSimSec = (simMs - this.lastSimDateMs) * 0.001;
      if (Math.abs(deltaSimSec) > 86400 * 30) {
        // Large date jump: wrap cleanly to keep float32 shader precision sharp
        this.ringSimSec = (this.ringSimSec + (deltaSimSec % 3600000)) % 3600000;
      } else {
        this.ringSimSec += deltaSimSec;
        if (Math.abs(this.ringSimSec) > 3600000) {
          this.ringSimSec = this.ringSimSec % 3600000;
        }
      }
    }
    this.lastSimDateMs = simMs;

    ctx.camera.getWorldPosition(this.tmpCamWorld);
    this.sun.getWorldPosition(this.tmpSunWorld);

    // 1. Update Sun Photosphere, Corona & Dynamic Time-Evolving 3D Prominences/Flares
    this.updateSun(ctx.camera, ctx.date);

    // 2. Update Physical Planetary Rings (Saturn, Uranus, Neptune) & Saturn Close-Up
    this.updateRingsAndSaturn(ctx.ambientLight?.intensity ?? 0.2);

    // 2b. Update Jupiter Galilean Moon-Shadow Transits
    this.updateJupiterMoonShadows();

    // 3. Update Gas/Ice Giant & Pluto Atmospheres + Polar Auroras
    this.updateAtmospheresAndAuroras();

    // 4. Update Iconic Active Moons (Io, Enceladus, Triton)
    this.updateActiveMoons();
  }

  private updateSun(camera: THREE.Camera, simDate: Date): void {
    if (!this.sun.visible) {
      if (this.sunCoronaPlane) this.sunCoronaPlane.visible = false;
      if (this.sunProminencesGroup) this.sunProminencesGroup.visible = false;
      this.activeSolarFlaresCount = 0;
      return;
    }

    this.sun.getWorldScale(this.tmpWorldScale);
    const sunWorldRadius = Math.max(1e-5, this.sunBaseRadius * this.tmpWorldScale.x);
    const camDistSun = this.tmpCamWorld.distanceTo(this.tmpSunWorld);
    const distInRadii = camDistSun / sunWorldRadius;

    // Smooth close-up ramp: 0 beyond 28 R_sun, 1 within 7 R_sun
    const closeup = THREE.MathUtils.clamp(1 - (distInRadii - 6.5) / 22.0, 0, 1);
    this.sunCloseupFactor = closeup;

    // Drive real-time photosphere boiling & closeup detail uniforms
    const sunUniforms = this.sun.userData.customUniforms as SunCustomUniforms | undefined;
    if (sunUniforms) {
      if (sunUniforms.uRealTime) sunUniforms.uRealTime.value = this.elapsedRealTime;
      if (sunUniforms.uCloseup) sunUniforms.uCloseup.value = closeup;
    }

    const sunCutaway = isCutawayActiveForBody('sun');

    // Keep volumetric corona billboard facing the camera in Sun's local rotated frame
    if (this.sunCoronaPlane && this.sunCoronaUniforms) {
      const showCorona = distInRadii < 1800 && config.showPlanets;
      this.sunCoronaPlane.visible = showCorona;
      if (showCorona) {
        this.sun.getWorldQuaternion(this.tmpWorldQuat);
        this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
        this.sunCoronaPlane.quaternion.copy(this.tmpInvQuat).multiply(camera.quaternion);
        this.sunCoronaUniforms.uTime.value = this.elapsedRealTime;
        // Wrapped simulation days (mod 10000 d) for Float32-safe multi-day coronal streamer evolution
        const simDaysRaw = (simDate.getTime() - 946728000000) / 86_400_000;
        this.sunCoronaUniforms.uSimDays.value = ((simDaysRaw % 10000) + 10000) % 10000;
        this.sunCoronaUniforms.uCloseup.value = closeup;
        this.sunCoronaUniforms.uCutaway.value = sunCutaway ? 1.0 : 0.0;
        const pq = this.sunCoronaPlane.quaternion;
        this.sunCoronaUniforms.uPlaneQuat.value.set(pq.x, pq.y, pq.z, pq.w);
        this.tmpVec2
          .copy(this.tmpCamWorld)
          .sub(this.tmpSunWorld)
          .divideScalar(Math.max(1e-6, this.tmpWorldScale.x))
          .applyQuaternion(this.tmpInvQuat);
        this.sunCoronaUniforms.uCamPosLocal.value.copy(this.tmpVec2);
      }
    }

    // 3D Dynamic Time-Evolving Solar Prominences & Eruptive Flares: strictly close-up (< 24 R_sun)
    if (this.sunProminencesGroup && this.sunProminenceEntries.length > 0) {
      const flareFade = THREE.MathUtils.clamp(1 - (distInRadii - 4.0) / 18.0, 0, 1);
      const showFlares = flareFade > 0.01 && config.showPlanets;
      this.sunProminencesGroup.visible = showFlares;
      if (showFlares) {
        const simTimeSec = simDate.getTime() * 0.001;
        this.lastSolarCycleActivity = getSolarCycleState(simTimeSec).activity;
        let activeCount = 0;

        for (const entry of this.sunProminenceEntries) {
          const state = evaluateSolarFlareLifecycle(
            simTimeSec,
            entry.slotIndex,
            entry.tier,
            entry.minActivityThreshold
          );

          // Respawn flare at its deterministic Active Region / Polar Crown coordinates with exact Joy's Law orientation
          if (state.epoch !== entry.lastEpoch) {
            entry.lastEpoch = state.epoch;
            const lat = THREE.MathUtils.degToRad(state.latDeg);
            const lon = THREE.MathUtils.degToRad(state.lonDeg);
            // Exact right-handed tangent frame at (lat, lon):
            //   normal = radial outward (+Y of canonical arch)
            //   east   = parallel of latitude (+X before Joy's Law tilt)
            //   north  = meridian tangent poleward
            this.tmpVec
              .set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon))
              .normalize();
            this.tmpEast.set(-Math.sin(lon), 0, Math.cos(lon)).normalize();
            this.tmpNorth.crossVectors(this.tmpEast, this.tmpVec).normalize();

            const cosT = Math.cos(state.azimuthRad);
            const sinT = Math.sin(state.azimuthRad);
            this.tmpArchX
              .copy(this.tmpEast)
              .multiplyScalar(cosT)
              .addScaledVector(this.tmpNorth, sinT)
              .normalize();
            this.tmpArchZ.crossVectors(this.tmpArchX, this.tmpVec).normalize();

            this.tmpBasis.makeBasis(this.tmpArchX, this.tmpVec, this.tmpArchZ);
            entry.mesh.quaternion.setFromRotationMatrix(this.tmpBasis);

            entry.inCutawayOctant = this.tmpVec.x > 0 && this.tmpVec.y > 0 && this.tmpVec.z > 0;
            entry.uniforms.uPhase.value = state.phaseSeed;
            entry.uniforms.uFlareGain.value = state.flareGain;
          }

          const visible = state.active && !(sunCutaway && entry.inCutawayOctant);
          entry.mesh.visible = visible;
          if (visible) {
            activeCount++;
            entry.uniforms.uTime.value = this.elapsedRealTime;
            entry.uniforms.uCloseup.value = flareFade;
            entry.uniforms.uGrowth.value = state.growth;
            entry.uniforms.uLifecycle.value = state.opacity;
            entry.uniforms.uHeatSurge.value = state.heatSurge;
          }
        }
        this.activeSolarFlaresCount = activeCount;
      } else {
        this.activeSolarFlaresCount = 0;
      }
    }
  }

  private updateRingsAndSaturn(ambientLightIntensity: number): void {
    const ambient = Math.max(0.03, ambientLightIntensity * 0.18);

    for (const r of this.ringEntries) {
      if (!r.parentMesh.visible) continue;
      r.parentMesh.getWorldPosition(this.tmpBodyWorld);
      r.parentMesh.getWorldQuaternion(this.tmpWorldQuat);
      r.parentMesh.getWorldScale(this.tmpWorldScale);
      const worldScale = Math.max(1e-6, this.tmpWorldScale.x);

      // Compute Sun direction & Camera position in planet-local coordinates
      this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
      this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat);
      r.uniforms.uSunDirLocal.value.copy(this.tmpVec);

      this.tmpVec2
        .copy(this.tmpCamWorld)
        .sub(this.tmpBodyWorld)
        .divideScalar(worldScale)
        .applyQuaternion(this.tmpInvQuat);
      r.uniforms.uCamPosLocal.value.copy(this.tmpVec2);

      const camDistRadii = this.tmpVec2.length() / Math.max(1e-5, r.radius);
      const closeup = THREE.MathUtils.clamp(1 - (camDistRadii - 3.2) / 11.0, 0, 1);
      r.uniforms.uCloseup.value = closeup;
      r.uniforms.uAmbient.value = ambient;
      r.uniforms.uTime.value = this.ringSimSec;

      if (r.name === 'Saturn') {
        this.saturnCloseupFactor = closeup;

        // Sync Saturn ring shadow onto Saturn's cloud deck
        if (this.saturnRingShadowMesh && this.saturnRingShadowUniforms) {
          const showRingShadow = camDistRadii < 160 && config.showPlanets;
          this.saturnRingShadowMesh.visible = showRingShadow;
          if (showRingShadow) {
            this.saturnRingShadowUniforms.uSunDirLocal.value.copy(this.tmpVec);
            this.saturnRingShadowUniforms.uCutawayEnabled.value = isCutawayActiveForBody('saturn')
              ? 1.0
              : 0.0;
          }
        }

        // Sync Saturn 3D orbiting ring-ice boulders (only when diving close to Saturn's rings!)
        if (this.saturnBouldersPoints && this.saturnBouldersUniforms) {
          const boulderFade = THREE.MathUtils.clamp(1 - (camDistRadii - 2.6) / 5.2, 0, 1);
          const showBoulders = boulderFade > 0.01 && config.showPlanets;
          this.saturnBouldersPoints.visible = showBoulders;
          if (showBoulders) {
            this.saturnBouldersUniforms.uTime.value = this.ringSimSec;
            this.saturnBouldersUniforms.uFade.value = boulderFade;
            this.saturnBouldersUniforms.uSunDirLocal.value.copy(this.tmpVec);
            this.saturnBouldersUniforms.uCamPosLocal.value.copy(this.tmpVec2);
          }
        }
      }
    }
  }

  private updateJupiterMoonShadows(): void {
    this.activeJupiterTransits.length = 0;
    if (!this.jupiterMesh || !this.jupiterMoonShadowMesh || !this.jupiterMoonShadowUniforms) {
      return;
    }
    if (!this.jupiterMesh.visible || !config.showPlanets) {
      this.jupiterMoonShadowMesh.visible = false;
      return;
    }

    this.jupiterMesh.getWorldPosition(this.tmpBodyWorld);
    this.jupiterMesh.getWorldScale(this.tmpWorldScale);
    const jupScale = Math.max(1e-6, this.tmpWorldScale.x);
    const jupWorldR = this.jupiterRadius * jupScale;
    const camDistRadii = this.tmpCamWorld.distanceTo(this.tmpBodyWorld) / Math.max(1e-6, jupWorldR);
    if (camDistRadii > 180) {
      this.jupiterMoonShadowMesh.visible = false;
      return;
    }

    this.jupiterMesh.getWorldQuaternion(this.tmpWorldQuat);
    this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
    // Sun direction in Jupiter-local space
    this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat);
    this.jupiterMoonShadowUniforms.uSunDirLocal.value.copy(this.tmpVec);
    this.jupiterMoonShadowUniforms.uCutawayEnabled.value = isCutawayActiveForBody('jupiter') ? 1.0 : 0.0;

    let anyTransitPossible = false;
    const maxImpactR = this.jupiterRadius * 1.18;
    const penVec = this.jupiterMoonShadowUniforms.uMoonPenumbra.value;

    for (let i = 0; i < 4; i++) {
      const m = this.galileanMoons[i];
      const uSlot = this.jupiterMoonShadowUniforms.uMoons[i].value;
      if (!m || !m.mesh.visible) {
        uSlot.set(0, 0, 0, 0);
        continue;
      }
      if (i === 0) penVec.x = m.penumbraFrac;
      else if (i === 1) penVec.y = m.penumbraFrac;
      else if (i === 2) penVec.z = m.penumbraFrac;
      else penVec.w = m.penumbraFrac;
      m.mesh.getWorldPosition(this.tmpVec2);
      m.mesh.getWorldScale(this.tmpWorldScale);
      const moonLocalR = (m.radius * Math.max(1e-6, this.tmpWorldScale.x)) / jupScale;

      // Convert moon position into Jupiter-local frame
      this.tmpVec2.sub(this.tmpBodyWorld).divideScalar(jupScale).applyQuaternion(this.tmpInvQuat);
      const projOnSun = this.tmpVec2.dot(this.tmpVec);
      if (projOnSun > 0) {
        // Perpendicular distance from Jupiter center to sun-moon shadow axis
        const perpSq = Math.max(0, this.tmpVec2.lengthSq() - projOnSun * projOnSun);
        const perpDist = Math.sqrt(perpSq);
        if (perpDist <= maxImpactR + moonLocalR * 1.5) {
          uSlot.set(this.tmpVec2.x, this.tmpVec2.y, this.tmpVec2.z, moonLocalR);
          anyTransitPossible = true;
          if (perpDist <= this.jupiterRadius + moonLocalR) {
            this.activeJupiterTransits.push(m.name);
          }
          continue;
        }
      }
      uSlot.set(0, 0, 0, 0);
    }

    this.jupiterMoonShadowMesh.visible = anyTransitPossible;
  }

  private updateAtmospheresAndAuroras(): void {
    for (const a of this.atmospheres) {
      if (!a.parentMesh.visible || !config.showPlanets) {
        a.mesh.visible = false;
        continue;
      }
      if (a.skipWhenS2Revealed) {
        const s2 = a.parentMesh.userData.s2Globe as S2BodyGlobe | undefined;
        if (s2?.getStatus().revealed) {
          a.mesh.visible = false;
          continue;
        }
      }
      a.parentMesh.getWorldPosition(this.tmpBodyWorld);
      a.parentMesh.getWorldScale(this.tmpWorldScale);
      const worldR = Math.max(1e-6, a.radius * this.tmpWorldScale.x);
      const distRadii = this.tmpCamWorld.distanceTo(this.tmpBodyWorld) / worldR;
      const show = distRadii < 160;
      a.mesh.visible = show;
      if (!show) continue;

      a.parentMesh.getWorldQuaternion(this.tmpWorldQuat);
      this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
      this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat);
      a.uniforms.uSunDirLocal.value.copy(this.tmpVec);
      // Camera position in unit-planet-radius local frame (surface = 1.0, outer atmo = spec.scale)
      this.tmpVec2
        .copy(this.tmpCamWorld)
        .sub(this.tmpBodyWorld)
        .divideScalar(worldR)
        .applyQuaternion(this.tmpInvQuat);
      a.uniforms.uCamPosNorm.value.copy(this.tmpVec2);
      a.uniforms.uCutawayEnabled.value = isCutawayActiveForBody(a.name) ? 1.0 : 0.0;
    }

    for (const au of this.auroras) {
      if (!au.parentMesh.visible || !config.showPlanets) {
        au.mesh.visible = false;
        continue;
      }
      au.parentMesh.getWorldPosition(this.tmpBodyWorld);
      au.parentMesh.getWorldScale(this.tmpWorldScale);
      const worldR = Math.max(1e-6, au.radius * this.tmpWorldScale.x);
      const distRadii = this.tmpCamWorld.distanceTo(this.tmpBodyWorld) / worldR;
      const fade = THREE.MathUtils.clamp(1 - (distRadii - 4.0) / 14.0, 0, 1);
      au.mesh.visible = fade > 0.01;
      if (au.mesh.visible) {
        au.uniforms.uTime.value = this.elapsedRealTime;
        au.uniforms.uOpacity.value = fade;
        au.uniforms.uCutawayEnabled.value = isCutawayActiveForBody(au.name) ? 1.0 : 0.0;
      }
    }
  }

  private updateActiveMoons(): void {
    this.activeMoonEffects.length = 0;

    // Io: Volcanic Hotspots & SO₂ Umbrella Plumes
    if (this.ioMesh && this.ioMesh.visible && config.showPlanets) {
      this.ioMesh.getWorldPosition(this.tmpBodyWorld);
      this.ioMesh.getWorldScale(this.tmpWorldScale);
      const worldR = Math.max(1e-6, this.ioRadius * this.tmpWorldScale.x);
      const distRadii = this.tmpCamWorld.distanceTo(this.tmpBodyWorld) / worldR;
      const fade = THREE.MathUtils.clamp(1 - (distRadii - 3.5) / 16.0, 0, 1);
      const show = fade > 0.01;
      if (this.ioLavaMesh && this.ioLavaUniforms) {
        this.ioLavaMesh.visible = show;
        if (show) {
          this.ioMesh.getWorldQuaternion(this.tmpWorldQuat);
          this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
          this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat);
          this.ioLavaUniforms.uSunDirLocal.value.copy(this.tmpVec);
          this.ioLavaUniforms.uTime.value = this.elapsedRealTime;
          this.ioLavaUniforms.uCutawayEnabled.value = isCutawayActiveForBody('io') ? 1.0 : 0.0;
        }
      }
      if (this.ioPlumesPoints && this.ioPlumesUniforms) {
        this.ioPlumesPoints.visible = show;
        if (show) {
          this.ioPlumesUniforms.uFade.value = fade;
          this.ioPlumesUniforms.uTime.value = this.elapsedRealTime;
        }
      }
      if (show) this.activeMoonEffects.push('Io');
    } else {
      if (this.ioLavaMesh) this.ioLavaMesh.visible = false;
      if (this.ioPlumesPoints) this.ioPlumesPoints.visible = false;
    }

    // Enceladus: South Polar Cryovolcanic Plumes
    if (this.enceladusMesh && this.enceladusMesh.visible && config.showPlanets) {
      this.enceladusMesh.getWorldPosition(this.tmpBodyWorld);
      this.enceladusMesh.getWorldScale(this.tmpWorldScale);
      const worldR = Math.max(1e-6, this.enceladusRadius * this.tmpWorldScale.x);
      const distRadii = this.tmpCamWorld.distanceTo(this.tmpBodyWorld) / worldR;
      const fade = THREE.MathUtils.clamp(1 - (distRadii - 4.0) / 34.0, 0, 1);
      const show = fade > 0.01;
      if (this.enceladusPlumesPoints && this.enceladusPlumesUniforms) {
        this.enceladusPlumesPoints.visible = show;
        if (show) {
          this.enceladusPlumesUniforms.uFade.value = fade;
          this.enceladusPlumesUniforms.uTime.value = this.elapsedRealTime;
          this.activeMoonEffects.push('Enceladus');
        }
      }
    } else if (this.enceladusPlumesPoints) {
      this.enceladusPlumesPoints.visible = false;
    }

    // Triton: Thin Nitrogen Limb Haze
    if (this.tritonMesh && this.tritonMesh.visible && config.showPlanets) {
      this.tritonMesh.getWorldPosition(this.tmpBodyWorld);
      this.tritonMesh.getWorldScale(this.tmpWorldScale);
      const worldR = Math.max(1e-6, this.tritonRadius * this.tmpWorldScale.x);
      const distRadii = this.tmpCamWorld.distanceTo(this.tmpBodyWorld) / worldR;
      const fade = THREE.MathUtils.clamp(1 - (distRadii - 4.0) / 18.0, 0, 1);
      const show = fade > 0.01;
      if (this.tritonHazeMesh && this.tritonHazeUniforms) {
        this.tritonHazeMesh.visible = show;
        if (show) {
          this.tritonMesh.getWorldQuaternion(this.tmpWorldQuat);
          this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
          this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat);
          this.tritonHazeUniforms.uSunDirLocal.value.copy(this.tmpVec);
          this.tritonHazeUniforms.uOpacity.value = fade;
          this.activeMoonEffects.push('Triton');
        }
      }
    } else if (this.tritonHazeMesh) {
      this.tritonHazeMesh.visible = false;
    }
  }

  public getTelemetry(): SolarSystemRealismTelemetry {
    return {
      sunCloseupFactor: Number(this.sunCloseupFactor.toFixed(3)),
      sunFlaresVisible: Boolean(this.sunProminencesGroup?.visible),
      activeSolarFlaresCount: this.activeSolarFlaresCount,
      solarCycleActivity: Number(this.lastSolarCycleActivity.toFixed(3)),
      sunCoronaVisible: Boolean(this.sunCoronaPlane?.visible),
      saturnCloseupFactor: Number(this.saturnCloseupFactor.toFixed(3)),
      saturnRingBouldersVisible: Boolean(this.saturnBouldersPoints?.visible),
      activeRingUniformCount: this.ringEntries.length,
      activeJupiterTransits: [...this.activeJupiterTransits],
      activeAtmospheres: this.atmospheres.filter((a) => a.mesh.visible).map((a) => a.name),
      activeAuroras: this.auroras.filter((a) => a.mesh.visible).map((a) => a.name),
      activeMoonEffects: [...this.activeMoonEffects],
    };
  }

  public dispose(): void {
    this.sunCoronaPlane?.geometry.dispose();
    this.sunCoronaMat?.dispose();
    this.sunCoronaPlane?.parent?.remove(this.sunCoronaPlane);

    for (const e of this.sunProminenceEntries) {
      e.mat.dispose();
    }
    for (const g of this.sunProminenceGeos) {
      g.dispose();
    }
    this.sunProminencesGroup?.parent?.remove(this.sunProminencesGroup);

    this.saturnRingShadowMesh?.geometry.dispose();
    this.saturnRingShadowMat?.dispose();
    this.saturnRingShadowMesh?.parent?.remove(this.saturnRingShadowMesh);

    this.jupiterMoonShadowMesh?.geometry.dispose();
    this.jupiterMoonShadowMat?.dispose();
    this.jupiterMoonShadowMesh?.parent?.remove(this.jupiterMoonShadowMesh);

    this.saturnBouldersMat?.dispose();
    this.saturnBouldersPoints?.parent?.remove(this.saturnBouldersPoints);

    for (const a of this.atmospheres) {
      (a.mesh.material as THREE.Material).dispose();
      a.mesh.parent?.remove(a.mesh);
    }
    for (const au of this.auroras) {
      au.mesh.geometry.dispose();
      (au.mesh.material as THREE.Material).dispose();
      au.mesh.parent?.remove(au.mesh);
    }

    this.ioLavaMesh?.geometry.dispose();
    this.ioLavaMat?.dispose();
    this.ioLavaMesh?.parent?.remove(this.ioLavaMesh);
    this.ioPlumesMat?.dispose();
    this.ioPlumesPoints?.parent?.remove(this.ioPlumesPoints);

    this.enceladusPlumesMat?.dispose();
    this.enceladusPlumesPoints?.parent?.remove(this.enceladusPlumesPoints);

    this.tritonHazeMesh?.geometry.dispose();
    this.tritonHazeMat?.dispose();
    this.tritonHazeMesh?.parent?.remove(this.tritonHazeMesh);
  }
}
