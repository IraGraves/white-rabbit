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
import { config } from '../config';
import type { FrameUpdateContext, ISimulationSubsystem } from '../core/subsystem';
import type { SunCustomUniforms } from '../materials/SunMaterial';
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
    uDayColor: { value: THREE.Color };
    uTwilightColor: { value: THREE.Color };
    uIntensity: { value: number };
    uRimPower: { value: number };
    uCutawayEnabled: { value: number };
    uBacklitBoost: { value: number };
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
    uColorPrimary: { value: THREE.Color };
    uColorSecondary: { value: THREE.Color };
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

interface ProminenceEntry {
  slotIndex: number;
  tier: SolarPhenomenonTier;
  minActivityThreshold: number;
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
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
    scale: 1.024,
    dayColor: 0xdcc49e,
    twilightColor: 0x7ba4d8,
    intensity: 0.44,
    rimPower: 3.4,
    backlitBoost: 0.22,
    skipWhenS2Revealed: false,
  },
  {
    name: 'Saturn',
    scale: 1.026,
    dayColor: 0xeed9a8,
    twilightColor: 0x8fb4d4,
    intensity: 0.42,
    rimPower: 3.5,
    backlitBoost: 0.25,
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
  private sunCoronaMat: THREE.ShaderMaterial | null = null;
  private sunProminencesGroup: THREE.Group | null = null;
  private sunProminenceEntries: ProminenceEntry[] = [];
  private sunProminenceGeos: THREE.BufferGeometry[] = [];
  private sunProminenceMat: THREE.ShaderMaterial | null = null;
  private sunCloseupFactor = 0;
  private activeSolarFlaresCount = 0;
  private lastSolarCycleActivity = 0.85;

  // --- Planetary Rings & Saturn Close-Up ---
  private ringEntries: RingEntry[] = [];
  private saturnRadius = 9.0;
  private saturnRingShadowMesh: THREE.Mesh | null = null;
  private saturnRingShadowMat: THREE.ShaderMaterial | null = null;
  private saturnBouldersPoints: THREE.Points | null = null;
  private saturnBouldersMat: THREE.ShaderMaterial | null = null;
  private saturnCloseupFactor = 0;

  // --- Gas/Ice Giant & Pluto Atmospheres + Auroras ---
  private atmospheres: AtmosphereEntry[] = [];
  private auroras: AuroraEntry[] = [];

  // --- Iconic Active Moons (Io, Enceladus, Triton) ---
  private ioMesh: THREE.Mesh | null = null;
  private ioRadius = 0.28;
  private ioLavaMesh: THREE.Mesh | null = null;
  private ioLavaMat: THREE.ShaderMaterial | null = null;
  private ioPlumesPoints: THREE.Points | null = null;
  private ioPlumesMat: THREE.ShaderMaterial | null = null;

  private enceladusMesh: THREE.Mesh | null = null;
  private enceladusRadius = 0.04;
  private enceladusPlumesPoints: THREE.Points | null = null;
  private enceladusPlumesMat: THREE.ShaderMaterial | null = null;

  private tritonMesh: THREE.Mesh | null = null;
  private tritonRadius = 0.21;
  private tritonHazeMesh: THREE.Mesh | null = null;
  private tritonHazeMat: THREE.ShaderMaterial | null = null;

  private elapsedRealTime = 0;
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
    this.sunCoronaMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCloseup: { value: 0 },
        uCutaway: { value: 0 },
        uSunRadius: { value: this.sunBaseRadius },
        uPlaneQuat: { value: new THREE.Vector4(0, 0, 0, 1) },
        uCamPosLocal: { value: new THREE.Vector3(0, 0, 30) },
      },
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform vec4 uPlaneQuat;
        varying vec2 vUv;
        varying vec3 vSunLocalPos;

        vec3 qrot(vec4 q, vec3 v) {
          return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
        }

        void main() {
          vUv = uv;
          vSunLocalPos = qrot(uPlaneQuat, position);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform float uTime;
        uniform float uCloseup;
        uniform float uCutaway;
        uniform float uSunRadius;
        uniform vec3 uCamPosLocal;
        varying vec2 vUv;
        varying vec3 vSunLocalPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.5);
          return fract(p.x * p.y);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          #include <logdepthbuf_fragment>
          // Map plane [-1, 1] -> radial units in Sun radii (plane half-width = 5.6 R_sun)
          vec2 p = (vUv - 0.5) * 2.0;
          float rNorm = length(p);
          if (rNorm > 1.0) discard;

          float rSun = rNorm * 5.6;
          // Gently suppress interior disk so the photosphere (and cutaway interior!) stays 100% crisp
          float outsideDisk = smoothstep(0.94, 1.03, rSun);
          if (outsideDisk < 0.002) discard;

          // Exact analytical 7/8-Sun + 3-cutaway-wall silhouette test when Sun Cutaway is active:
          // Casts the rim probe ray in Sun-local space right along the apparent solar limb (0.992 R).
          // Wherever the 7/8 sphere OR any of the 3 cutaway walls (x=0, y=0, z=0) is solid, the corona
          // stays 100% pixel-identical to the intact Sun; wherever the missing 1/8 octant opens a
          // silhouette bite into black space, the corona is sliced cleanly at the exact same edge!
          float octantKeep = 1.0;
          if (uCutaway > 0.5) {
            float R = max(1e-4, uSunRadius);
            float invR = 1.0 / R;
            vec3 C = uCamPosLocal * invR;
            float d = length(C);
            vec3 camDir = C / max(1e-4, d);
            vec3 perpDir = normalize(vSunLocalPos);
            float cosTerm = min(0.96, 1.0 / max(1.01, d));
            float sinTerm = sqrt(max(0.0, 1.0 - cosTerm * cosTerm));
            vec3 rimTarget = (camDir * cosTerm + perpDir * sinTerm) * 0.985;
            vec3 D = normalize(rimTarget - C);

            float solidMargin = -1.0;

            // 1. Intersect unit sphere (|C + t*D| = 1); solid if either hit is outside (+,+,+)
            float b = dot(C, D);
            float disc = b * b - (dot(C, C) - 1.0);
            if (disc >= 0.0) {
              float sd = sqrt(disc);
              float t1 = -b - sd;
              float t2 = -b + sd;
              if (t1 > 0.0) {
                vec3 p1 = C + D * t1;
                solidMargin = max(solidMargin, -min(min(p1.x, p1.y), p1.z));
              }
              if (t2 > 0.0) {
                vec3 p2 = C + D * t2;
                solidMargin = max(solidMargin, -min(min(p2.x, p2.y), p2.z));
              }
            }

            // 2. Intersect the 3 flat quarter-disk cutaway walls (x=0, y=0, z=0)
            if (abs(D.x) > 1e-5) {
              float tx = -C.x / D.x;
              if (tx > 0.0) {
                vec3 hx = C + D * tx;
                solidMargin = max(solidMargin, min(min(hx.y, hx.z), 1.005 - length(hx)));
              }
            }
            if (abs(D.y) > 1e-5) {
              float ty = -C.y / D.y;
              if (ty > 0.0) {
                vec3 hy = C + D * ty;
                solidMargin = max(solidMargin, min(min(hy.x, hy.z), 1.005 - length(hy)));
              }
            }
            if (abs(D.z) > 1e-5) {
              float tz = -C.z / D.z;
              if (tz > 0.0) {
                vec3 hz = C + D * tz;
                solidMargin = max(solidMargin, min(min(hz.x, hz.y), 1.005 - length(hz)));
              }
            }

            octantKeep = smoothstep(-0.010, 0.022, solidMargin);
            if (octantKeep < 0.004) discard;
          }

          // Periodic angular coordinates so streamers wrap seamlessly around 2*PI with ZERO seam
          vec2 dir = normalize(p + vec2(1e-5));

          // Equatorial K-corona helmet streamers (stronger near solar equator, delicate polar plumes at poles)
          float eqBias = 0.58 + 0.42 * pow(abs(dir.x), 1.25);
          float s1 = noise2(dir * 3.4 + vec2(uTime * 0.045, -uTime * 0.03));
          float s2 = noise2(dir * 8.5 + vec2(-uTime * 0.075, uTime * 0.05) + rSun * 0.25);
          float fineRays = noise2(dir * 19.0 - dir * (rSun * 0.55 - uTime * 0.12));
          float streamers = (0.42 + 0.58 * s1) * (0.58 + 0.42 * s2) * (0.68 + 0.32 * fineRays) * eqBias;

          // Inner chromosphere / transition region fire right at r = 1.00..1.25 R_sun
          float innerGlow = exp(-(rSun - 1.0) * 4.6);
          // Mid K-corona radial falloff + elongated pearlescent-golden streamers when close up
          float midCorona = exp(-(rSun - 1.0) * mix(2.2, 1.08, uCloseup)) * streamers;
          // Outer soft corona veil fading smoothly to zero before plane edge
          float outerFade = (1.0 - smoothstep(3.4, 5.5, rSun));

          // Subtle from Solar System overview (never washes out inner planets!), majestic & radiant up close
          float distStrength = mix(0.32, 1.15, uCloseup);

          vec3 colChromo = vec3(1.00, 0.32, 0.05);
          vec3 colInner  = vec3(1.00, 0.68, 0.24);
          vec3 colOuter  = vec3(1.00, 0.88, 0.66);

          vec3 col = colChromo * innerGlow * (0.75 + 0.50 * uCloseup)
                   + mix(colInner, colOuter, smoothstep(1.08, 3.1, rSun)) * midCorona * (0.72 + 0.78 * uCloseup);

          float alpha = clamp((innerGlow * 0.78 + midCorona * 0.78) * outsideDisk * outerFade * distStrength * octantKeep, 0.0, 0.94);
          if (alpha < 0.002) discard;
          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,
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

    this.sunProminenceMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCloseup: { value: 0 },
        uSunRadius: { value: this.sunBaseRadius },
        uPhase: { value: 0 },
        uFlareGain: { value: 0.5 },
        uGrowth: { value: 1.0 },
        uLifecycle: { value: 1.0 },
        uHeatSurge: { value: 0.0 },
      },
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform float uTime;
        uniform float uSunRadius;
        uniform float uPhase;
        uniform float uGrowth;
        uniform float uHeatSurge;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vRadialView;

        void main() {
          vUv = uv;
          // Radial physical eruption growth: arches emerge out of the photosphere, expand at peak
          // flare reconnection, and settle smoothly back as the plasma cools and drains.
          float rBase = uSunRadius * 0.982;
          float rOrig = length(position);
          float lift = max(0.0, rOrig - rBase);
          float growScale = mix(0.12, 1.0 + 0.24 * uHeatSurge, clamp(uGrowth, 0.0, 1.0));
          vec3 dirPos = normalize(position);
          vec3 grownPos = dirPos * (rBase + lift * growScale);

          // Subtle living MHD magnetic plasma oscillation along the arch apex (scaled for slender SDO filaments)
          float apexMask = sin(uv.x * 3.14159265);
          vec3 displaced = grownPos + normal * (sin(uv.x * 10.0 - uTime * 1.4 + uPhase * 6.2831) * 0.024 * apexMask * clamp(uGrowth, 0.15, 1.0));
          vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vRadialView = normalize(normalMatrix * dirPos);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform float uTime;
        uniform float uCloseup;
        uniform float uPhase;
        uniform float uFlareGain;
        uniform float uLifecycle;
        uniform float uHeatSurge;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vRadialView;

        float pHash(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.5);
          return fract(p.x * p.y);
        }

        float pNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(pHash(i), pHash(i + vec2(1.0, 0.0)), f.x),
            mix(pHash(i + vec2(0.0, 1.0)), pHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          #include <logdepthbuf_fragment>
          if (uLifecycle < 0.005) discard;

          // Smooth fade at both photosphere footpoints so loops root organically into boiling plasma
          float along = vUv.x;
          float footFade = smoothstep(0.0, 0.18, along) * smoothstep(1.0, 0.82, along);

          // Real SDO / eclipse physics: prominences blaze dramatically off the solar limb and stay
          // ultra-subtle when crossing dead-on against the bright solar disk (no hard bright wires!)
          float limbWeight = smoothstep(0.14, 0.68, 1.0 - abs(dot(normalize(vRadialView), normalize(vViewDir))));

          // Feathered multi-strand plasma sheet profile (crisp luminous SDO AIA 304 Å filaments)
          float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float wispy = pNoise(vec2(along * 16.0 - uTime * 0.55 + uPhase * 19.0, vUv.y * 7.0 + uPhase * 5.0)) * 0.65
                      + pNoise(vec2(along * 34.0 + uTime * 0.9, vUv.y * 14.0 - uTime * 0.3)) * 0.35;
          float coreProfile = pow(clamp(ndotv, 0.0, 1.0), 1.65) * (0.48 + 0.95 * wispy);

          // Flowing magnetic plasma strands streaming along the flux tube
          float flow1 = sin(along * 14.0 - uTime * (1.1 + uFlareGain * 0.7) + uPhase * 25.0) * 0.5 + 0.5;
          float flow2 = sin(along * 29.0 + uTime * 1.6 - uPhase * 17.0) * 0.5 + 0.5;
          float filament = 0.35 + 0.65 * pow(flow1 * 0.62 + flow2 * 0.38, 1.35);

          // Impulsive solar flare heat surge + subtle real-time MHD shimmer
          float shimmer = (0.5 + 0.5 * sin(uTime * 0.85 + uPhase * 6.2831)) * 0.18 * uFlareGain;
          float flareWave = uHeatSurge * (0.85 + 0.45 * uFlareGain) + shimmer;

          vec3 colCrimson = vec3(0.98, 0.16, 0.03);
          vec3 colFlame   = vec3(1.00, 0.46, 0.08);
          vec3 colHot     = vec3(1.00, 0.93, 0.68);

          float heat = clamp(wispy * 0.52 + filament * 0.42 + flareWave * 0.62, 0.0, 1.35);
          vec3 col = heat < 0.65
            ? mix(colCrimson, colFlame, heat / 0.65)
            : mix(colFlame, colHot, clamp((heat - 0.65) / 0.55, 0.0, 1.0));

          float alpha = footFade * coreProfile * (0.14 + 0.86 * limbWeight)
                      * (0.48 + 0.42 * filament + 0.42 * flareWave) * uLifecycle * uCloseup;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col * (0.88 + 0.68 * flareWave), clamp(alpha, 0.0, 0.92));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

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
      const mat = this.sunProminenceMat.clone();
      mat.uniforms.uPhase.value = rng();
      mat.uniforms.uFlareGain.value =
        cfg.tier === 'eruptive_flare' ? 1.1 : cfg.tier === 'active_loop' ? 0.55 : 0.28;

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
    this.saturnRingShadowMat = new THREE.ShaderMaterial({
      uniforms: {
        uRingMap: { value: ringTex },
        uSunDirLocal: { value: new THREE.Vector3(1, 0.25, 0).normalize() },
        uInnerRadius: { value: innerR },
        uOuterRadius: { value: outerR },
        uCutawayEnabled: { value: 0.0 },
      },
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;
        void main() {
          vLocalPos = position;
          vLocalNormal = normalize(normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform sampler2D uRingMap;
        uniform vec3 uSunDirLocal;
        uniform float uInnerRadius;
        uniform float uOuterRadius;
        uniform float uCutawayEnabled;

        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;

        void main() {
          #include <logdepthbuf_fragment>
          vec3 sp = normalize(vLocalPos);
          if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

          vec3 sunDir = normalize(uSunDirLocal);
          float ndotl = dot(normalize(vLocalNormal), sunDir);
          // Only darken the sunlit hemisphere (nightside is already dark!)
          float dayMask = smoothstep(-0.04, 0.16, ndotl);
          if (dayMask < 0.005 || abs(sunDir.y) < 0.004) discard;

          // Trace ray from surface point toward Sun to the equatorial ring plane (y = 0)
          float t = -vLocalPos.y / sunDir.y;
          if (t <= 0.0) discard;

          vec3 hit = vLocalPos + sunDir * t;
          float hitR = length(hit.xz);
          if (hitR < uInnerRadius || hitR > uOuterRadius) discard;

          float u = (hitR - uInnerRadius) / max(uOuterRadius - uInnerRadius, 0.0001);
          float ringOpticalDepth = texture2D(uRingMap, vec2(u, 0.5)).a;
          // Soft Cassini penumbra shadow band across Saturn's clouds
          float shadowAlpha = clamp(ringOpticalDepth * 0.72 * dayMask, 0.0, 0.74);
          if (shadowAlpha < 0.01) discard;
          gl_FragColor = vec4(0.015, 0.015, 0.022, shadowAlpha);
        }
      `,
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
   * Creates 2,800 glittering 3D sunlit water-ice ring boulders & snowballs orbiting Saturn
   * in differential Keplerian motion — strictly visible only on close approach to Saturn's rings!
   */
  private initSaturnRingBoulders(saturnMesh: THREE.Mesh, innerR: number, outerR: number): void {
    const count = 2800;
    const rng = createSeededRng(16100725); // Galileo's 1610 Saturn observation
    const aOrbit = new Float32Array(count * 3); // (radius, baseAngle, yOffset)
    const aMeta = new Float32Array(count * 3); // (size, brightness, angularSpeed)
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Sample mostly in dense B Ring (u=0.22..0.56) and A Ring (u=0.63..0.90), skipping Cassini & Encke gaps
      let u = 0.22 + rng() * 0.68;
      if (u > 0.56 && u < 0.625) {
        u = rng() < 0.5 ? 0.25 + rng() * 0.30 : 0.635 + rng() * 0.25;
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
      // Differential Keplerian angular speed (inner boulders orbit faster than outer ones!)
      const omega = 0.065 / (r / innerR) ** 1.5;

      const i3 = i * 3;
      aOrbit[i3] = r;
      aOrbit[i3 + 1] = angle;
      aOrbit[i3 + 2] = yOff;
      aMeta[i3] = size;
      aMeta[i3 + 1] = bright;
      aMeta[i3 + 2] = omega;
      pos[i3] = Math.cos(angle) * r;
      pos[i3 + 1] = yOff;
      pos[i3 + 2] = Math.sin(angle) * r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aOrbit', new THREE.BufferAttribute(aOrbit, 3));
    geo.setAttribute('aMeta', new THREE.BufferAttribute(aMeta, 3));

    this.saturnBouldersMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFade: { value: 0 },
        uSunDirLocal: { value: new THREE.Vector3(1, 0.2, 0).normalize() },
        uCamPosLocal: { value: new THREE.Vector3(0, 10, 20) },
        uPlanetRadius: { value: this.saturnRadius },
        uPixelRatio: {
          value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2),
        },
      },
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 aOrbit;
        attribute vec3 aMeta;
        uniform float uTime;
        uniform float uFade;
        uniform vec3 uSunDirLocal;
        uniform vec3 uCamPosLocal;
        uniform float uPlanetRadius;
        uniform float uPixelRatio;

        varying float vAlpha;
        varying float vBright;
        varying float vShadow;

        void main() {
          float r = aOrbit.x;
          float ang = aOrbit.y + uTime * aMeta.z;
          vec3 pLocal = vec3(cos(ang) * r, aOrbit.z, sin(ang) * r);

          // Analytic Saturn shadow on every 3D ice boulder
          vec3 sunDir = normalize(uSunDirLocal);
          vec3 pEllip = vec3(pLocal.x, pLocal.y / 0.902, pLocal.z);
          vec3 sEllip = normalize(vec3(sunDir.x, sunDir.y / 0.902, sunDir.z));
          float proj = dot(pEllip, sEllip);
          float sh = 1.0;
          if (proj < 0.0) {
            float perp = length(pEllip - sEllip * proj);
            sh = smoothstep(uPlanetRadius * 0.97, uPlanetRadius * 1.03, perp);
          }

          float camDist = length(pLocal - uCamPosLocal);
          float proximity = 1.0 - smoothstep(1.2, 16.0, camDist);

          vec4 mvPosition = modelViewMatrix * vec4(pLocal, 1.0);
          float distEye = max(-mvPosition.z, 0.001);
          gl_PointSize = clamp(aMeta.x * uPixelRatio * (14.0 / (distEye + 2.5)), 1.0, 9.0);
          gl_Position = projectionMatrix * mvPosition;

          vShadow = sh;
          vBright = aMeta.y;
          vAlpha = uFade * (0.28 + 0.72 * proximity);
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying float vAlpha;
        varying float vBright;
        varying float vShadow;

        void main() {
          #include <logdepthbuf_fragment>
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          // Crisp faceted icy boulder silhouette with subtle sunlit specular gleam
          float shape = smoothstep(0.5, 0.16, d);
          float glint = smoothstep(0.28, 0.0, length(uv + vec2(0.1, -0.1)));
          vec3 col = mix(vec3(0.86, 0.80, 0.70), vec3(1.0, 0.97, 0.91), glint * 0.7) * vBright * (0.08 + 0.92 * vShadow);
          float alpha = shape * vAlpha * 0.85;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    this.saturnBouldersPoints = new THREE.Points(geo, this.saturnBouldersMat);
    this.saturnBouldersPoints.name = 'SaturnRingIceBoulders';
    this.saturnBouldersPoints.frustumCulled = false;
    this.saturnBouldersPoints.visible = false;
    this.saturnBouldersPoints.raycast = () => {};
    saturnMesh.add(this.saturnBouldersPoints);
  }

  /**
   * Adds a physically-lit Rayleigh/Mie atmospheric limb scattering shell to a planet or Pluto.
   */
  private addAtmosphereShell(
    parentMesh: THREE.Mesh,
    radius: number,
    sharedGeo: THREE.SphereGeometry,
    spec: (typeof ATMOSPHERE_SPECS)[number]
  ): void {
    const uniforms = {
      uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
      uDayColor: { value: new THREE.Color(spec.dayColor) },
      uTwilightColor: { value: new THREE.Color(spec.twilightColor) },
      uIntensity: { value: spec.intensity },
      uRimPower: { value: spec.rimPower },
      uCutawayEnabled: { value: 0.0 },
      uBacklitBoost: { value: spec.backlitBoost },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vLocalPos;
        varying vec3 vNormalLocal;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          vLocalPos = position;
          vNormalLocal = normalize(normal);
          vNormalView = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform vec3 uSunDirLocal;
        uniform vec3 uDayColor;
        uniform vec3 uTwilightColor;
        uniform float uIntensity;
        uniform float uRimPower;
        uniform float uCutawayEnabled;
        uniform float uBacklitBoost;

        varying vec3 vLocalPos;
        varying vec3 vNormalLocal;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          #include <logdepthbuf_fragment>
          vec3 sp = normalize(vLocalPos);
          if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

          vec3 n = normalize(vNormalLocal);
          vec3 sunDir = normalize(uSunDirLocal);
          float ndotl = dot(n, sunDir);

          // Grazing limb Fresnel scatter
          float ndotv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, uRimPower);

          // Smooth sunlit day/terminator illumination (zero glowing nightside halo!)
          float dayWeight = smoothstep(-0.26, 0.36, ndotl);
          float twilightBand = exp(-((ndotl + 0.04) / 0.24) * ((ndotl + 0.04) / 0.24));
          // Backlit forward-scatter ring (dramatic on Pluto, Venus & Titan!)
          float backlitRing = smoothstep(-0.42, 0.08, ndotl) * (1.0 - smoothstep(0.08, 0.52, ndotl)) * uBacklitBoost;

          vec3 col = mix(uTwilightColor, uDayColor, smoothstep(-0.14, 0.38, ndotl));
          col = mix(col, uTwilightColor * 1.25, twilightBand * 0.45);

          float alpha = fresnel * (dayWeight * uIntensity + backlitRing * 0.48);
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col * (0.95 + 0.35 * backlitRing), clamp(alpha, 0.0, 0.85));
        }
      `,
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
      uniforms,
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
    const uniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uColorPrimary: { value: new THREE.Color(primaryHex) },
      uColorSecondary: { value: new THREE.Color(secondaryHex) },
      uCutawayEnabled: { value: 0.0 },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vUnitPos;
        void main() {
          vUnitPos = normalize(position);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform float uTime;
        uniform float uOpacity;
        uniform vec3 uColorPrimary;
        uniform vec3 uColorSecondary;
        uniform float uCutawayEnabled;
        varying vec3 vUnitPos;

        void main() {
          #include <logdepthbuf_fragment>
          vec3 sp = normalize(vUnitPos);
          if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

          float absY = abs(sp.y);
          // Auroral oval rings around ~68-78 deg magnetic latitude (both poles), fading smoothly before pole to avoid radial pinching
          if (absY < 0.86) discard;
          float poleCapFade = smoothstep(0.996, 0.968, absY);
          float lon = atan(sp.z, sp.x);
          // Smooth organic magnetic offset + broad flowing auroral curtains (no high-frequency spoke pinching!)
          float ovalCenter = 0.938 + 0.015 * sin(lon * 2.0 + 0.8) + 0.007 * cos(lon * 3.0 - uTime * 0.38);
          float bandDist = abs(absY - ovalCenter);
          float oval = exp(-(bandDist / 0.022) * (bandDist / 0.022)) * poleCapFade;

          float curtain = 0.56 + 0.44 * sin(lon * 5.0 + uTime * 0.85) * cos(lon * 3.0 - uTime * 0.52);
          float shimmer = 0.80 + 0.20 * sin(lon * 8.0 - uTime * 1.4);
          float intensity = oval * clamp(curtain * shimmer, 0.0, 1.15);

          vec3 col = mix(uColorSecondary, uColorPrimary, clamp(curtain, 0.0, 1.0));
          float alpha = intensity * uOpacity * ${strength.toFixed(2)};
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(col * 1.2, clamp(alpha, 0.0, 0.78));
        }
      `,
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
      uniforms,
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
      this.ioLavaMat = new THREE.ShaderMaterial({
        uniforms: {
          uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
          uTime: { value: 0 },
          uCutawayEnabled: { value: 0 },
        },
        vertexShader: /* glsl */ `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vUnitPos;
          void main() {
            vUnitPos = normalize(position);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          #include <common>
          #include <logdepthbuf_pars_fragment>

          uniform vec3 uSunDirLocal;
          uniform float uTime;
          uniform float uCutawayEnabled;
          varying vec3 vUnitPos;

          float hotspot(vec3 p, vec3 center, float rad) {
            float d = acos(clamp(dot(p, normalize(center)), -1.0, 1.0));
            return exp(-((d / rad) * (d / rad)));
          }

          void main() {
            #include <logdepthbuf_fragment>
            vec3 sp = normalize(vUnitPos);
            if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;

            // Volcanic lava glow shines dramatically on Io's nightside & terminator!
            float ndotl = dot(sp, normalize(uSunDirLocal));
            float nightMask = smoothstep(0.28, -0.18, ndotl);
            if (nightMask < 0.01) discard;

            float pulse = 0.85 + 0.15 * sin(uTime * 1.6);
            // Major known Ionian volcanic centers (approximate real lat/lon directions)
            float glow = 0.0;
            glow += hotspot(sp, vec3( 0.62,  0.22, -0.75), 0.085) * 1.15; // Loki Patera (largest lava lake!)
            glow += hotspot(sp, vec3(-0.32, -0.32, -0.89), 0.060) * 0.95; // Pele
            glow += hotspot(sp, vec3( 0.44,  0.88, -0.18), 0.055) * 1.00; // Tvashtar Paterae
            glow += hotspot(sp, vec3(-0.88, -0.04,  0.47), 0.050) * 0.85; // Prometheus
            glow += hotspot(sp, vec3(-0.66,  0.38, -0.65), 0.045) * 0.78; // Amirani
            glow += hotspot(sp, vec3( 0.18, -0.46,  0.87), 0.048) * 0.82; // Pillan / Babbar

            glow *= nightMask * pulse;
            if (glow < 0.015) discard;

            vec3 col = mix(vec3(1.0, 0.22, 0.02), vec3(1.0, 0.88, 0.45), clamp(glow * 0.85, 0.0, 1.0));
            gl_FragColor = vec4(col, clamp(glow * 0.92, 0.0, 0.95));
          }
        `,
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
        const spread = (0.04 + 0.20 * h ** 0.75) * r;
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

      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      this.ioPlumesMat = this.createPlumePointsMaterial(0.085);
      this.ioPlumesPoints = new THREE.Points(pGeo, this.ioPlumesMat);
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

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      this.enceladusPlumesMat = this.createPlumePointsMaterial(0.55);
      this.enceladusPlumesPoints = new THREE.Points(geo, this.enceladusPlumesMat);
      this.enceladusPlumesPoints.name = 'EnceladusCryoPlumes';
      this.enceladusPlumesPoints.visible = false;
      this.enceladusPlumesPoints.raycast = () => {};
      m.mesh.add(this.enceladusPlumesPoints);
    } else if (name === 'Triton') {
      this.tritonMesh = m.mesh;
      this.tritonRadius = r;
      const geo = new THREE.SphereGeometry(r * 1.038, 40, 32);
      this.tritonHazeMat = new THREE.ShaderMaterial({
        uniforms: {
          uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
          uOpacity: { value: 0 },
        },
        vertexShader: /* glsl */ `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vNormalLocal;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            vNormalLocal = normalize(normal);
            vNormalView = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewDir = normalize(-mvPosition.xyz);
            gl_Position = projectionMatrix * mvPosition;
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          #include <common>
          #include <logdepthbuf_pars_fragment>
          uniform vec3 uSunDirLocal;
          uniform float uOpacity;
          varying vec3 vNormalLocal;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            #include <logdepthbuf_fragment>
            float ndotv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
            float rim = pow(1.0 - ndotv, 3.8);
            float day = smoothstep(-0.25, 0.35, dot(normalize(vNormalLocal), normalize(uSunDirLocal)));
            float alpha = rim * day * uOpacity * 0.52;
            if (alpha < 0.004) discard;
            gl_FragColor = vec4(0.68, 0.88, 1.0, alpha);
          }
        `,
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

  private createPlumePointsMaterial(baseOpacity: number): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uFade: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: {
          value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2),
        },
      },
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 aColor;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vColor = aColor;
          // Gentle continuous upward cryovolcanic/volcanic drift shimmer
          vec3 p = position * (1.0 + 0.025 * sin(uTime * 1.8 + position.x * 40.0 + position.z * 40.0));
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          float distEye = max(-mvPosition.z, 0.001);
          gl_PointSize = clamp(uPixelRatio * (3.8 / (distEye + 0.08)), 1.5, 14.0);
          vTwinkle = 0.72 + 0.28 * sin(uTime * 2.4 + position.y * 55.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform float uFade;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          #include <logdepthbuf_fragment>
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 2.4);
          float alpha = soft * uFade * vTwinkle * ${baseOpacity.toFixed(2)};
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  // =========================================================================
  // PER-FRAME DISTANCE-GATED UPDATE LOOP
  // =========================================================================
  public update(ctx: FrameUpdateContext): void {
    const dt = Math.min(ctx.delta, 0.1);
    this.elapsedRealTime += dt;

    ctx.camera.getWorldPosition(this.tmpCamWorld);
    this.sun.getWorldPosition(this.tmpSunWorld);

    // 1. Update Sun Photosphere, Corona & Dynamic Time-Evolving 3D Prominences/Flares
    this.updateSun(ctx.camera, ctx.date);

    // 2. Update Physical Planetary Rings (Saturn, Uranus, Neptune) & Saturn Close-Up
    this.updateRingsAndSaturn(ctx.ambientLight?.intensity ?? 0.2);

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
    if (this.sunCoronaPlane && this.sunCoronaMat) {
      const showCorona = distInRadii < 1800 && config.showPlanets;
      this.sunCoronaPlane.visible = showCorona;
      if (showCorona) {
        this.sun.getWorldQuaternion(this.tmpWorldQuat);
        this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
        this.sunCoronaPlane.quaternion.copy(this.tmpInvQuat).multiply(camera.quaternion);
        this.sunCoronaMat.uniforms.uTime.value = this.elapsedRealTime;
        this.sunCoronaMat.uniforms.uCloseup.value = closeup;
        this.sunCoronaMat.uniforms.uCutaway.value = sunCutaway ? 1.0 : 0.0;
        const pq = this.sunCoronaPlane.quaternion;
        (this.sunCoronaMat.uniforms.uPlaneQuat.value as THREE.Vector4).set(pq.x, pq.y, pq.z, pq.w);
        this.tmpVec2
          .copy(this.tmpCamWorld)
          .sub(this.tmpSunWorld)
          .divideScalar(Math.max(1e-6, this.tmpWorldScale.x))
          .applyQuaternion(this.tmpInvQuat);
        (this.sunCoronaMat.uniforms.uCamPosLocal.value as THREE.Vector3).copy(this.tmpVec2);
      }
    }

    // 3D Dynamic Time-Evolving Solar Prominences & Eruptive Flares: strictly close-up (< 24 R_sun)
    if (this.sunProminencesGroup && this.sunProminenceMat) {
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
            entry.mat.uniforms.uPhase.value = state.phaseSeed;
            entry.mat.uniforms.uFlareGain.value = state.flareGain;
          }

          const visible = state.active && !(sunCutaway && entry.inCutawayOctant);
          entry.mesh.visible = visible;
          if (visible) {
            activeCount++;
            entry.mat.uniforms.uTime.value = this.elapsedRealTime;
            entry.mat.uniforms.uCloseup.value = flareFade;
            entry.mat.uniforms.uGrowth.value = state.growth;
            entry.mat.uniforms.uLifecycle.value = state.opacity;
            entry.mat.uniforms.uHeatSurge.value = state.heatSurge;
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
      r.uniforms.uTime.value = this.elapsedRealTime;

      if (r.name === 'Saturn') {
        this.saturnCloseupFactor = closeup;

        // Sync Saturn ring shadow onto Saturn's cloud deck
        if (this.saturnRingShadowMesh && this.saturnRingShadowMat) {
          const showRingShadow = camDistRadii < 160 && config.showPlanets;
          this.saturnRingShadowMesh.visible = showRingShadow;
          if (showRingShadow) {
            this.saturnRingShadowMat.uniforms.uSunDirLocal.value.copy(this.tmpVec);
            this.saturnRingShadowMat.uniforms.uCutawayEnabled.value = isCutawayActiveForBody('saturn')
              ? 1.0
              : 0.0;
          }
        }

        // Sync Saturn 3D orbiting ring-ice boulders (only when diving close to Saturn's rings!)
        if (this.saturnBouldersPoints && this.saturnBouldersMat) {
          const boulderFade = THREE.MathUtils.clamp(1 - (camDistRadii - 2.6) / 5.2, 0, 1);
          const showBoulders = boulderFade > 0.01 && config.showPlanets;
          this.saturnBouldersPoints.visible = showBoulders;
          if (showBoulders) {
            this.saturnBouldersMat.uniforms.uTime.value = this.elapsedRealTime;
            this.saturnBouldersMat.uniforms.uFade.value = boulderFade;
            this.saturnBouldersMat.uniforms.uSunDirLocal.value.copy(this.tmpVec);
            this.saturnBouldersMat.uniforms.uCamPosLocal.value.copy(this.tmpVec2);
          }
        }
      }
    }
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
      if (this.ioLavaMesh && this.ioLavaMat) {
        this.ioLavaMesh.visible = show;
        if (show) {
          this.ioMesh.getWorldQuaternion(this.tmpWorldQuat);
          this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
          this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat);
          this.ioLavaMat.uniforms.uSunDirLocal.value.copy(this.tmpVec);
          this.ioLavaMat.uniforms.uTime.value = this.elapsedRealTime;
          this.ioLavaMat.uniforms.uCutawayEnabled.value = isCutawayActiveForBody('io') ? 1.0 : 0.0;
        }
      }
      if (this.ioPlumesPoints && this.ioPlumesMat) {
        this.ioPlumesPoints.visible = show;
        if (show) {
          this.ioPlumesMat.uniforms.uFade.value = fade;
          this.ioPlumesMat.uniforms.uTime.value = this.elapsedRealTime;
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
      if (this.enceladusPlumesPoints && this.enceladusPlumesMat) {
        this.enceladusPlumesPoints.visible = show;
        if (show) {
          this.enceladusPlumesMat.uniforms.uFade.value = fade;
          this.enceladusPlumesMat.uniforms.uTime.value = this.elapsedRealTime;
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
      if (this.tritonHazeMesh && this.tritonHazeMat) {
        this.tritonHazeMesh.visible = show;
        if (show) {
          this.tritonMesh.getWorldQuaternion(this.tmpWorldQuat);
          this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
          this.tmpVec.copy(this.tmpSunWorld).sub(this.tmpBodyWorld).normalize().applyQuaternion(this.tmpInvQuat);
          this.tritonHazeMat.uniforms.uSunDirLocal.value.copy(this.tmpVec);
          this.tritonHazeMat.uniforms.uOpacity.value = fade;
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
    this.sunProminenceMat?.dispose();
    this.sunProminencesGroup?.parent?.remove(this.sunProminencesGroup);

    this.saturnRingShadowMesh?.geometry.dispose();
    this.saturnRingShadowMat?.dispose();
    this.saturnRingShadowMesh?.parent?.remove(this.saturnRingShadowMesh);

    this.saturnBouldersPoints?.geometry.dispose();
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
    this.ioPlumesPoints?.geometry.dispose();
    this.ioPlumesMat?.dispose();
    this.ioPlumesPoints?.parent?.remove(this.ioPlumesPoints);

    this.enceladusPlumesPoints?.geometry.dispose();
    this.enceladusPlumesMat?.dispose();
    this.enceladusPlumesPoints?.parent?.remove(this.enceladusPlumesPoints);

    this.tritonHazeMesh?.geometry.dispose();
    this.tritonHazeMat?.dispose();
    this.tritonHazeMesh?.parent?.remove(this.tritonHazeMesh);
  }
}
