/**
 * @file extragalacticUniverse.ts
 * @description Real-scale 3D Galactic Halo, Local Group, Nearby Galaxies, and Cosmic Superclusters
 * upgraded to true 3-Layer Hybrid Volumetric 3D Galaxies:
 *   1. Lazy-loaded NASA/ESA/Hubble/ESO high-resolution WebP galaxy disk textures with grazing-angle fade
 *   2. True 3D raymarched volumetric galactic bulge, stellar halo & dark equatorial dust lanes
 *   3. 3D spiral-arm star clouds, M31 satellite galaxies (M32 & M110), M87/Cen-A relativistic jets,
 *      and M82 bipolar H-alpha starburst outflows.
 *
 * Uses Float64 camera-relative Mpc positioning in a dedicated root-scene group (0 GPU/CPU cost
 * while inside the Solar System < 8,000 ly; zero Float32 jitter up to 1,000+ Mly).
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  atan,
  cameraPosition,
  clamp,
  Continue,
  cos,
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  length,
  Loop,
  max,
  min,
  mix,
  modelWorldMatrixInverse,
  normalize,
  normalView,
  normalWorld,
  positionLocal,
  positionViewDirection,
  positionWorld,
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
import { config, PARSEC_TO_SCENE } from '../config';
import { hdrActiveNode } from '../core/hdrPipeline';
import { createTslBillboardCloud } from '../materials/tsl/billboardPoints';
import {
  tslSoftDiscAlpha,
  tslStarPsf,
  tslValueNoise3D,
  type TslNode,
} from '../materials/tsl/commonNodes';
import type { OriginAwareControls } from '../types';
import {
  exitFocusMode,
  FOCUS_CHANGE_EVENT,
  getFocusedObject,
  isFocusModeActive,
  showFocusNotification,
} from './focusMode';

const LY_TO_PC = 1 / 3.261563777;
const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
const SCENE_PER_MPC = PARSEC_TO_SCENE * 1_000_000;
const DEG2RAD = Math.PI / 180;

export interface ExtragalacticLandmark {
  id: string;
  name: string;
  tier: 'halo' | 'local' | 'supercluster';
  kind:
    | 'globular'
    | 'dwarf'
    | 'spiral'
    | 'elliptical'
    | 'ring'
    | 'interacting'
    | 'cluster'
    | 'supercluster'
    | 'quasar';
  raDeg: number;
  decDeg: number;
  distMly: number; // Distance from Sun in Million Light-Years
  diameterMly: number; // Visual diameter in Mly
  color: number;
  summary: string;
  /** Optional lazy-loaded NASA/ESA/ESO WebP in public/assets/dso/ */
  textureFile?: string;
  /** True physical tilt in 3D space */
  inclinationDeg?: number;
  paDeg?: number;
  /** Edge-on photographs (M104, M82, Cen A, M87, NGC 253) render with crossed 3D volumetric planes */
  edgeOnPhoto?: boolean;
  hasDustLane?: boolean;
  jetColor?: number;
  bipolarJet?: boolean;
  starburstOutflow?: boolean;
}

export const EXTRAGALACTIC_LANDMARKS: readonly ExtragalacticLandmark[] = [
  // --- Stufe A: Milky Way Halo (Globulars & Satellite Dwarfs) ---
  {
    id: 'omega_cen',
    name: 'ω Centauri (NGC 5139)',
    tier: 'halo',
    kind: 'globular',
    raDeg: 201.697,
    decDeg: -47.48,
    distMly: 0.017,
    diameterMly: 0.0002,
    color: 0xffe4aa,
    summary: 'Largest globular cluster in the Milky Way (~10 million stars, 17,000 ly).',
  },
  {
    id: 'm13',
    name: 'M13 Hercules Cluster',
    tier: 'halo',
    kind: 'globular',
    raDeg: 250.423,
    decDeg: 36.46,
    distMly: 0.025,
    diameterMly: 0.00015,
    color: 0xffdf9e,
    summary: 'Iconic northern globular cluster (~300,000 stars, 25,000 ly).',
  },
  {
    id: 'lmc',
    name: 'Large Magellanic Cloud',
    tier: 'halo',
    kind: 'dwarf',
    raDeg: 80.894,
    decDeg: -69.756,
    distMly: 0.163,
    diameterMly: 0.032,
    color: 0x99ccff,
    textureFile: 'lmc.webp',
    inclinationDeg: 35,
    paDeg: 122,
    summary: 'Largest satellite galaxy of the Milky Way (163,000 ly).',
  },
  {
    id: 'smc',
    name: 'Small Magellanic Cloud',
    tier: 'halo',
    kind: 'dwarf',
    raDeg: 13.187,
    decDeg: -72.829,
    distMly: 0.203,
    diameterMly: 0.019,
    color: 0xaad4ff,
    textureFile: 'smc.webp',
    inclinationDeg: 64,
    paDeg: 45,
    summary: 'Dwarf irregular companion galaxy (203,000 ly).',
  },
  {
    id: 'sgr_dsph',
    name: 'Sagittarius Dwarf Spheroidal',
    tier: 'halo',
    kind: 'dwarf',
    raDeg: 283.76,
    decDeg: -30.48,
    distMly: 0.065,
    diameterMly: 0.01,
    color: 0xffc88a,
    summary: 'Satellite galaxy actively merging with the Milky Way, forming the Sagittarius Stream.',
  },
  {
    id: 'fornax_dsph',
    name: 'Fornax Dwarf Galaxy',
    tier: 'halo',
    kind: 'dwarf',
    raDeg: 39.997,
    decDeg: -34.449,
    distMly: 0.46,
    diameterMly: 0.008,
    color: 0xffd5a5,
    summary: 'Milky Way dwarf spheroidal galaxy hosting 6 globular clusters (460,000 ly).',
  },

  // --- Stufe B: Local Group & Nearby Galaxies (0.5 - 65 Mly) ---
  {
    id: 'm31',
    name: 'Andromeda Galaxy (M31)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 10.685,
    decDeg: 41.269,
    distMly: 2.537,
    diameterMly: 0.22,
    color: 0xffe4b8,
    textureFile: 'm31.webp',
    inclinationDeg: 77,
    paDeg: 38,
    hasDustLane: true,
    summary: 'Nearest major spiral galaxy (~1 trillion stars, 2.54 Mly), accompanied by satellite galaxies M32 and M110.',
  },
  {
    id: 'm33',
    name: 'Triangulum Galaxy (M33)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 23.462,
    decDeg: 30.66,
    distMly: 2.73,
    diameterMly: 0.06,
    color: 0x9ed4ff,
    textureFile: 'm33.webp',
    inclinationDeg: 56,
    paDeg: 23,
    summary: 'Third-largest member of the Local Group (2.73 Mly).',
  },
  {
    id: 'm81',
    name: "Bode's Galaxy (M81)",
    tier: 'local',
    kind: 'spiral',
    raDeg: 148.888,
    decDeg: 69.065,
    distMly: 11.8,
    diameterMly: 0.095,
    color: 0xffdfa8,
    textureFile: 'm81.webp',
    inclinationDeg: 58,
    paDeg: 157,
    hasDustLane: true,
    summary: 'Grand-design spiral galaxy in the M81 Group (11.8 Mly).',
  },
  {
    id: 'm82',
    name: 'Cigar Galaxy (M82)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 148.968,
    decDeg: 69.68,
    distMly: 11.9,
    diameterMly: 0.04,
    color: 0xff8c6e,
    textureFile: 'm82.webp',
    inclinationDeg: 80,
    paDeg: 65,
    edgeOnPhoto: true,
    hasDustLane: true,
    starburstOutflow: true,
    summary: 'Starburst galaxy interacting strongly with M81, driving colossal crimson H-alpha superwinds (11.9 Mly).',
  },
  {
    id: 'cen_a',
    name: 'Centaurus A (NGC 5128)',
    tier: 'local',
    kind: 'elliptical',
    raDeg: 201.365,
    decDeg: -43.019,
    distMly: 12.4,
    diameterMly: 0.065,
    color: 0xffbe88,
    textureFile: 'cen_a.webp',
    inclinationDeg: 75,
    paDeg: 120,
    edgeOnPhoto: true,
    hasDustLane: true,
    jetColor: 0x8cc8ff,
    bipolarJet: true,
    summary: 'Nearest active radio galaxy with dark central dust lane and relativistic supermassive black hole jets (12.4 Mly).',
  },
  {
    id: 'ngc253',
    name: 'Sculptor Galaxy (NGC 253)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 11.888,
    decDeg: -25.288,
    distMly: 11.4,
    diameterMly: 0.09,
    color: 0xffd9a0,
    textureFile: 'ngc253.webp',
    inclinationDeg: 78,
    paDeg: 52,
    edgeOnPhoto: true,
    hasDustLane: true,
    summary: 'Bright starburst spiral anchoring the Sculptor Filament (11.4 Mly).',
  },
  {
    id: 'm101',
    name: 'Pinwheel Galaxy (M101)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 210.802,
    decDeg: 54.349,
    distMly: 21.0,
    diameterMly: 0.17,
    color: 0xb0d8ff,
    textureFile: 'm101.webp',
    inclinationDeg: 18,
    paDeg: 39,
    summary: 'Giant face-on grand-design spiral galaxy in Ursa Major (21 Mly).',
  },
  {
    id: 'm51',
    name: 'Whirlpool Galaxy (M51)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 202.47,
    decDeg: 47.195,
    distMly: 27.9,
    diameterMly: 0.077,
    color: 0xbadbff,
    textureFile: 'm51.webp',
    inclinationDeg: 20,
    paDeg: 170,
    summary: 'Classic interacting grand-design spiral galaxy bridged to companion NGC 5195 (28 Mly).',
  },
  {
    id: 'm104',
    name: 'Sombrero Galaxy (M104)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 189.998,
    decDeg: -11.623,
    distMly: 31.1,
    diameterMly: 0.05,
    color: 0xffe2b5,
    textureFile: 'm104.webp',
    inclinationDeg: 84,
    paDeg: 90,
    edgeOnPhoto: true,
    hasDustLane: true,
    summary: 'Edge-on luminous bulge spiral ringed by a razor-sharp dark equatorial dust lane (31 Mly).',
  },
  {
    id: 'm87',
    name: 'Virgo A (M87)',
    tier: 'local',
    kind: 'elliptical',
    raDeg: 187.706,
    decDeg: 12.391,
    distMly: 53.5,
    diameterMly: 0.24,
    color: 0xffcf88,
    textureFile: 'm87.webp',
    inclinationDeg: 45,
    paDeg: 110,
    edgeOnPhoto: true,
    jetColor: 0x6ecbff,
    bipolarJet: false,
    summary: 'Supergiant elliptical at the heart of the Virgo Cluster hosting the 6.5B M☉ M87* black hole and relativistic jet (53.5 Mly).',
  },
  // --- Paket 3: 8 Iconic Hubble / JWST Extragalactic Showpieces ---
  {
    id: 'm64',
    name: 'Black Eye Galaxy (M64)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 194.1821,
    decDeg: 21.6828,
    distMly: 17.3,
    diameterMly: 0.054,
    color: 0xffd8a8,
    textureFile: 'm64.webp',
    inclinationDeg: 58,
    paDeg: 115,
    hasDustLane: true,
    summary: 'Dramatic spiral galaxy in Coma Berenices (17.3 Mly) famous for its dark absorbing dust band and counter-rotating outer gas disk.',
  },
  {
    id: 'm63',
    name: 'Sunflower Galaxy (M63)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 198.9554,
    decDeg: 42.0294,
    distMly: 29.3,
    diameterMly: 0.098,
    color: 0xffe0b2,
    textureFile: 'm63.webp',
    inclinationDeg: 55,
    paDeg: 105,
    summary: 'Archetypal flocculent spiral galaxy (29.3 Mly) whose countless short feathery arms bloom like sunflower petals around a golden core.',
  },
  {
    id: 'm74',
    name: 'Phantom Galaxy (M74)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 24.1739,
    decDeg: 15.7836,
    distMly: 32.0,
    diameterMly: 0.095,
    color: 0xd8e8ff,
    textureFile: 'm74.webp',
    inclinationDeg: 7,
    paDeg: 25,
    summary: 'Textbook face-on grand-design spiral galaxy in Pisces (32 Mly) showcasing symmetric star-forming arms winding out from its bright core.',
  },
  {
    id: 'antennae',
    name: 'Antennae Galaxies (NGC 4038/39)',
    tier: 'local',
    kind: 'interacting',
    raDeg: 180.4708,
    decDeg: -18.8675,
    distMly: 45.0,
    diameterMly: 0.16,
    color: 0xffa8c8,
    textureFile: 'antennae.webp',
    inclinationDeg: 24,
    paDeg: 40,
    summary: 'Closest major galactic collision (45 Mly in Corvus): two merging spirals igniting billions of new stars in fiery pink starburst knots.',
  },
  {
    id: 'ngc1300',
    name: 'NGC 1300 (Barred Spiral)',
    tier: 'local',
    kind: 'spiral',
    raDeg: 49.921,
    decDeg: -19.4112,
    distMly: 61.3,
    diameterMly: 0.11,
    color: 0xd4e2ff,
    textureFile: 'ngc1300.webp',
    inclinationDeg: 35,
    paDeg: 106,
    summary: 'Prototypical barred spiral galaxy in Eridanus (61 Mly) whose luminous central bar funnels gas into a miniature grand-design inner spiral.',
  },
  {
    id: 'stephans_quintet',
    name: "Stephan's Quintet (HCG 92)",
    tier: 'local',
    kind: 'interacting',
    raDeg: 338.9896,
    decDeg: 33.9597,
    distMly: 290.0,
    diameterMly: 0.45,
    color: 0xffc688,
    textureFile: 'stephans_quintet.webp',
    inclinationDeg: 18,
    paDeg: 15,
    summary: 'Famous compact group of five galaxies in Pegasus (290 Mly) locked in a gravitational cosmic dance generating giant intergalactic shockwaves.',
  },
  {
    id: 'cartwheel',
    name: 'Cartwheel Galaxy (ESO 350-40)',
    tier: 'local',
    kind: 'ring',
    raDeg: 9.4333,
    decDeg: -33.7128,
    distMly: 500.0,
    diameterMly: 0.15,
    color: 0x9ed4ff,
    textureFile: 'cartwheel.webp',
    inclinationDeg: 38,
    paDeg: 22,
    summary: 'Rare collisional ring galaxy (500 Mly in Sculptor) forged when a smaller intruder plunged straight through its center, triggering an expanding starburst ring.',
  },
  {
    id: 'hoags_object',
    name: "Hoag's Object (Ring Galaxy)",
    tier: 'local',
    kind: 'ring',
    raDeg: 229.3094,
    decDeg: 21.5854,
    distMly: 612.0,
    diameterMly: 0.121,
    color: 0xb8d8ff,
    textureFile: 'hoags_object.webp',
    inclinationDeg: 12,
    paDeg: 0,
    summary: 'Enigmatic near-perfect ring of hot young blue stars encircling an ancient golden spheroidal core (612 Mly in Serpens).',
  },

  // --- Stufe C: Superclusters & Cosmic Web (50 - 650 Mly) ---
  {
    id: 'virgo_cluster',
    name: 'Virgo Cluster',
    tier: 'supercluster',
    kind: 'cluster',
    raDeg: 186.63,
    decDeg: 12.72,
    distMly: 53.8,
    diameterMly: 15.0,
    color: 0xffd584,
    summary: 'Core galaxy cluster of the Local Supercluster (~1,500 galaxies, 54 Mly).',
  },
  {
    id: 'fornax_cluster',
    name: 'Fornax Cluster',
    tier: 'supercluster',
    kind: 'cluster',
    raDeg: 54.62,
    decDeg: -35.45,
    distMly: 62.0,
    diameterMly: 10.0,
    color: 0xffc87a,
    summary: 'Second-richest galaxy cluster within 100 Mly (62 Mly).',
  },
  {
    id: 'hydra_centaurus',
    name: 'Hydra-Centaurus Supercluster',
    tier: 'supercluster',
    kind: 'supercluster',
    raDeg: 192.0,
    decDeg: -41.0,
    distMly: 155.0,
    diameterMly: 45.0,
    color: 0xffa870,
    summary: 'Massive supercluster wing of Laniakea toward the Great Attractor (155 Mly).',
  },
  {
    id: 'great_attractor',
    name: 'Great Attractor / Norma Cluster',
    tier: 'supercluster',
    kind: 'supercluster',
    raDeg: 243.8,
    decDeg: -60.9,
    distMly: 220.0,
    diameterMly: 50.0,
    color: 0xff7e60,
    summary: 'Gravitational focal basin of the Laniakea Supercluster (220 Mly).',
  },
  {
    id: 'perseus_pisces',
    name: 'Perseus-Pisces Supercluster',
    tier: 'supercluster',
    kind: 'supercluster',
    raDeg: 49.9,
    decDeg: 41.5,
    distMly: 240.0,
    diameterMly: 80.0,
    color: 0x8cc8ff,
    summary: '300-Mly-long galactic wall opposite the Great Attractor (240 Mly).',
  },
  {
    id: 'coma_cluster',
    name: 'Coma Cluster (Abell 1656)',
    tier: 'supercluster',
    kind: 'cluster',
    raDeg: 194.95,
    decDeg: 27.98,
    distMly: 321.0,
    diameterMly: 25.0,
    color: 0xffdc96,
    summary: 'Dense rich cluster of >1,000 galaxies in the Great Wall (321 Mly).',
  },
  {
    id: 'shapley',
    name: 'Shapley Supercluster',
    tier: 'supercluster',
    kind: 'supercluster',
    raDeg: 202.0,
    decDeg: -31.5,
    distMly: 650.0,
    diameterMly: 110.0,
    color: 0xff92c2,
    summary: 'Largest concentration of galaxies in our nearby cosmic neighborhood (650 Mly).',
  },
  {
    id: 'laniakea',
    name: 'Laniakea Supercluster',
    tier: 'supercluster',
    kind: 'supercluster',
    raDeg: 196.0,
    decDeg: -43.0,
    distMly: 250.0,
    diameterMly: 260.0,
    color: 0xffc478,
    summary: 'Our home supercluster basin ("Immeasurable Heaven") spanning 520 million light-years and 100,000 galaxies flowing toward the Great Attractor.',
  },
  {
    id: 'qso_3c273',
    name: '3C 273 (Nearest Bright Quasar)',
    tier: 'supercluster',
    kind: 'quasar',
    raDeg: 187.2779,
    decDeg: 2.0524,
    distMly: 2440.0,
    diameterMly: 12.0,
    color: 0x7ee6ff,
    jetColor: 0x52c8ff,
    bipolarJet: false,
    summary: 'First quasar ever identified (1963) and brightest in Earth’s sky—powered by an 886-million-M☉ black hole shining 4 trillion times brighter than the Sun (2.44 Gly).',
  },
  {
    id: 'ton_618',
    name: 'TON 618 (Hyperluminous Quasar)',
    tier: 'supercluster',
    kind: 'quasar',
    raDeg: 187.104,
    decDeg: 26.584,
    distMly: 10400.0,
    diameterMly: 38.0,
    color: 0xffd27a,
    jetColor: 0x86e0ff,
    bipolarJet: true,
    summary: 'One of the most massive black holes ever discovered (~40–66 billion M☉), outshining the Milky Way 140 trillion times over (10.4 Gly).',
  },
];

export function raDecDistMlyToEqMpc(
  raDeg: number,
  decDeg: number,
  distMly: number
): [number, number, number] {
  const distMpc = distMly / 3.261563777;
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosD = Math.cos(dec);
  // White Rabbit equatorial swizzle: (x, z, -y)
  return [
    distMpc * cosD * Math.cos(ra),
    distMpc * Math.sin(dec),
    -distMpc * cosD * Math.sin(ra),
  ];
}

function createStarPinpointTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.88)');
  g.addColorStop(0.48, 'rgba(210,235,255,0.24)');
  g.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

let _fallbackBlackTex: THREE.DataTexture | null = null;
function getFallbackBlackTex(): THREE.DataTexture {
  if (!_fallbackBlackTex) {
    _fallbackBlackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    _fallbackBlackTex.needsUpdate = true;
  }
  return _fallbackBlackTex;
}

type GalaxyPhotoDiskMaterial = MeshBasicNodeMaterial & {
  uniforms: {
    uMap: { value: THREE.Texture | null };
    uHasMap: { value: number };
    uColor: { value: THREE.Color };
    uSpiral: { value: number };
    uOpacity: { value: number };
  };
};

type CmbHorizonMaterial = MeshBasicNodeMaterial & {
  uniforms: { uOpacity: { value: number } };
};

const tslCmbFbm3D = Fn(([p_immutable]: [TslNode]) => {
  const p = vec3(p_immutable).toVar();
  const v = float(0.0).toVar();
  const a = float(0.5).toVar();
  v.addAssign(tslValueNoise3D(p).mul(a));
  p.assign(p.mul(2.15).add(vec3(3.1, -1.7, 2.3)));
  a.mulAssign(0.52);
  v.addAssign(tslValueNoise3D(p).mul(a));
  p.assign(p.mul(2.15).add(vec3(3.1, -1.7, 2.3)));
  a.mulAssign(0.52);
  v.addAssign(tslValueNoise3D(p).mul(a));
  p.assign(p.mul(2.15).add(vec3(3.1, -1.7, 2.3)));
  a.mulAssign(0.52);
  v.addAssign(tslValueNoise3D(p).mul(a));
  p.assign(p.mul(2.15).add(vec3(3.1, -1.7, 2.3)));
  a.mulAssign(0.52);
  v.addAssign(tslValueNoise3D(p).mul(a));
  return v;
});

/**
 * Layer 1: Real Hubble/ESA/ESO WebP galactic disk shader with grazing-angle fade
 * and graceful procedural spiral fallback while the texture streams in lazily.
 */
function createGalaxyPhotoDiskMaterial(
  colorHex: number,
  isSpiral: boolean,
  opacityBoost = 1.0
): GalaxyPhotoDiskMaterial {
  const fallback = getFallbackBlackTex();
  let currentTex: THREE.Texture | null = null;
  const texNode = texture(fallback, uv());

  const uHasMap = uniform(0.0);
  const uColor = uniform(new THREE.Color(colorHex));
  const uSpiral = uniform(isSpiral ? 1.0 : 0.0);
  const uOpacity = uniform(opacityBoost);

  const vFacing = varying(
    abs(dot(normalize(normalWorld), normalize(cameraPosition.sub(positionWorld)))),
    'vGalDiskFacing'
  );

  const colorNode = Fn(() => {
    // Sample texture unconditionally before any non-uniform control flow / Discard for strict WGSL uniformity
    const tex = texNode;
    const vUv = uv();
    const p = vUv.sub(0.5).mul(2.0);
    const r = length(p);
    If(r.greaterThan(1.0), () => {
      Discard();
    });

    const edgeFade = smoothstep(0.06, 0.36, vFacing);
    const outColor = vec4(0.0, 0.0, 0.0, 0.0).toVar();

    If(uHasMap.greaterThan(0.5), () => {
      // Smooth radial + UV-border feather so rectangular photo edges (e.g. M31 outer halo) never show a hard seam
      const radialFeather = float(1.0).sub(smoothstep(0.64, 0.99, r));
      const boxDist = min(min(vUv.x, float(1.0).sub(vUv.x)), min(vUv.y, float(1.0).sub(vUv.y)));
      const boxFeather = smoothstep(0.0, 0.14, boxDist);
      const photoFeather = radialFeather.mul(boxFeather);
      const a = tex.a.mul(edgeFade).mul(uOpacity).mul(photoFeather);
      If(a.lessThan(0.004), () => {
        Discard();
      });
      outColor.assign(vec4(tex.rgb.mul(float(0.95).add(uOpacity.mul(0.15))).mul(photoFeather), a));
    }).Else(() => {
      const radialEdge = float(1.0).sub(smoothstep(0.18, 0.98, r));
      const core = exp(r.mul(r).mul(-14.0)).mul(radialEdge);
      const halo = exp(r.mul(-3.8)).mul(0.48).mul(radialEdge).mul(radialEdge);
      const arms = float(1.0).toVar();
      If(uSpiral.greaterThan(0.5), () => {
        const ang = atan(p.y, p.x);
        const swirl = float(0.5).add(cos(ang.mul(2.0).sub(r.mul(7.5))).mul(0.5));
        arms.assign(mix(float(0.55), float(1.25), swirl));
      });
      const a = clamp(core.add(halo.mul(arms)), 0.0, 1.0).mul(edgeFade).mul(uOpacity);
      const col = mix(uColor, vec3(1.0, 0.97, 0.92), core.mul(0.65));
      outColor.assign(vec4(col.mul(a), a.mul(0.85)));
    });

    return outColor;
  })();

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }) as GalaxyPhotoDiskMaterial;
  mat.colorNode = colorNode;
  mat.uniforms = {
    uMap: {
      get value(): THREE.Texture | null {
        return currentTex;
      },
      set value(v: THREE.Texture | null) {
        currentTex = v;
        texNode.value = v ?? fallback;
      },
    },
    uHasMap: uHasMap as unknown as { value: number },
    uColor: uColor as unknown as { value: THREE.Color },
    uSpiral: uSpiral as unknown as { value: number },
    uOpacity: uOpacity as unknown as { value: number },
  };
  return mat;
}

/**
 * Layer 2: True 3D Volumetric Raymarched Galactic Bulge + Halo + Optional Dark Equatorial Dust Lane.
 * Gives every galaxy genuine 3D thickness when orbited 360° from face-on to pure edge-on!
 */
function createGalaxyBulgeVolumeMaterial(
  colorHex: number,
  isElliptical: boolean,
  hasDustLane: boolean
): MeshBasicNodeMaterial {
  const uColor = uniform(new THREE.Color(colorHex));
  const uElliptical = uniform(isElliptical ? 1.0 : 0.0);
  const uDustLane = uniform(hasDustLane ? 1.0 : 0.0);

  const vLocalPos = varying(positionLocal, 'vGalBulgeLocalPos');
  const vLocalCam = varying(
    modelWorldMatrixInverse.mul(vec4(cameraPosition, 1.0)).xyz,
    'vGalBulgeLocalCam'
  );

  const colorNode = Fn(() => {
    const ro = vLocalCam;
    const rd = normalize(vLocalPos.sub(vLocalCam));

    const b = dot(ro, rd);
    const c = dot(ro, ro).sub(1.0);
    const disc = b.mul(b).sub(c);
    If(disc.lessThan(0.0), () => {
      Discard();
    });
    const sq = sqrt(max(disc, 0.0));
    const tNear = max(float(0.0), b.negate().sub(sq));
    const tFar = b.negate().add(sq);
    If(tFar.lessThanEqual(tNear), () => {
      Discard();
    });

    const dt = tFar.sub(tNear).div(28.0);
    const accum = vec3(0.0).toVar();
    const trans = float(1.0).toVar();

    Loop(28, ({ i }) => {
      const t = tNear.add(float(i).add(0.5).mul(dt));
      const p = ro.add(rd.mul(t));
      const r = length(p);
      If(r.greaterThan(0.98), () => {
        Continue();
      });

      const flatten = mix(float(2.35), float(1.25), uElliptical);
      const rBulge = length(vec3(p.x, p.y.mul(1.45), p.z));
      const rDisk = length(vec3(p.x, p.y.mul(flatten), p.z));

      const sphereFade = float(1.0).sub(smoothstep(0.36, 0.95, r));
      const bulge = exp(rBulge.mul(rBulge).mul(-14.0)).mul(1.15).mul(sphereFade);
      const halo = exp(rDisk.mul(-3.8)).mul(0.28).mul(sphereFade).mul(sphereFade);
      const lum = bulge.add(halo);

      const dustAbsorb = float(0.0).toVar();
      If(uDustLane.greaterThan(0.5), () => {
        const rho = length(vec2(p.x, p.z));
        const dy = p.y.div(0.055);
        const dustBandY = exp(dy.mul(dy).negate());
        const dustRingR = smoothstep(0.14, 0.34, rho).mul(
          float(1.0).sub(smoothstep(0.58, 0.92, rho))
        );
        dustAbsorb.assign(dustBandY.mul(dustRingR).mul(2.6));
      });

      const starCol = mix(uColor, vec3(1.0, 0.96, 0.86), clamp(bulge.mul(0.85), 0.0, 1.0));
      accum.addAssign(starCol.mul(lum).mul(dt).mul(1.45).mul(trans));
      trans.mulAssign(exp(dustAbsorb.mul(dt).mul(-2.2)));
    });

    const alpha = clamp(length(accum).mul(0.85).add(float(1.0).sub(trans).mul(0.72)), 0.0, 0.92);
    If(alpha.lessThan(0.005), () => {
      Discard();
    });
    const outCol = vec3(1.0).sub(exp(accum.mul(-1.15)));
    return vec4(outCol, alpha);
  })();

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
  });
  mat.colorNode = colorNode;
  return mat;
}

function buildGalaxyStarCloud(
  lm: ExtragalacticLandmark,
  seedInit: number,
  sparkTex: THREE.CanvasTexture | null
): THREE.Sprite {
  let s = seedInit >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const count = lm.id === 'm31' ? 750 : lm.tier === 'local' ? 420 : 220;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const cBase = new THREE.Color(lm.color);
  const cBlue = new THREE.Color(0x98ceff);
  const cWarm = new THREE.Color(0xffe4b0);
  const cH2 = new THREE.Color(0xff7ca8);
  const tmpC = new THREE.Color();

  for (let i = 0; i < count; i++) {
    let x = 0,
      y = 0,
      z = 0;
    if (lm.kind === 'spiral') {
      const inHalo = i < count * 0.22;
      if (inHalo) {
        const u = rand() * 2 - 1;
        const phi = rand() * Math.PI * 2;
        const r = 0.06 + Math.pow(rand(), 1.6) * 0.42;
        const st = Math.sqrt(Math.max(0, 1 - u * u));
        x = r * st * Math.cos(phi);
        y = r * u * 0.55;
        z = r * st * Math.sin(phi);
        tmpC.copy(cWarm);
      } else {
        // 2-arm logarithmic spiral distribution in the XZ disk plane
        const arm = i % 2;
        const r = 0.08 + Math.pow(rand(), 0.85) * 0.42;
        const theta = arm * Math.PI + r * 7.8 + (rand() - 0.5) * (0.45 + r * 0.9);
        const thick = (rand() - 0.5) * 0.055 * (1.2 - r);
        x = Math.cos(theta) * r;
        y = thick;
        z = Math.sin(theta) * r;
        const m = rand();
        tmpC.copy(m < 0.12 ? cH2 : m < 0.58 ? cBlue : cBase);
      }
    } else {
      // Elliptical / dwarf spheroidal 3D star cloud
      const u = rand() * 2 - 1;
      const phi = rand() * Math.PI * 2;
      const r = Math.pow(rand(), 1.55) * 0.45;
      const st = Math.sqrt(Math.max(0, 1 - u * u));
      x = r * st * Math.cos(phi);
      y = r * u * 0.72;
      z = r * st * Math.sin(phi);
      tmpC.copy(cWarm).lerp(cBase, rand());
    }

    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    const b = 0.35 + 0.65 * Math.pow(rand(), 1.3);
    col[i * 3] = tmpC.r * b;
    col[i * 3 + 1] = tmpC.g * b;
    col[i * 3 + 2] = tmpC.b * b;
  }

  const maskNode = sparkTex ? texture(sparkTex, uv()).a.mul(0.78) : tslStarPsf(uv()).mul(0.78);
  const { sprite, material } = createTslBillboardCloud({
    count,
    positions: pos,
    colors: col,
    size: 2.6,
    sizeAttenuation: false,
    opacityNode: maskNode,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  material.alphaToCoverage = false;
  return sprite;
}

function buildRelativisticJet(colorHex: number, bipolar: boolean): THREE.Group {
  const jetGroup = new THREE.Group();
  const makeBeam = (dirSign: number) => {
    const geo = new THREE.ConeGeometry(0.048, 0.72, 16, 1, true);
    // Point apex at galactic core (0,0,0), expanding outward along +Y or -Y
    geo.translate(0, 0.36, 0);
    if (dirSign < 0) geo.rotateX(Math.PI);

    const uColor = uniform(new THREE.Color(colorHex));
    const mat = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    mat.colorNode = Fn(() => {
      const vUv = uv();
      const along = smoothstep(0.0, 0.52, vUv.y).mul(
        float(1.0).sub(smoothstep(0.72, 1.0, vUv.y))
      );
      const radialSoft = pow(abs(dot(normalize(normalView), normalize(positionViewDirection))), 2.2);
      const knots = float(0.68).add(sin(vUv.y.mul(26.0)).mul(0.32));
      const a = along.mul(radialSoft).mul(knots).mul(0.78);
      If(a.lessThan(0.004), () => {
        Discard();
      });
      const col = mix(uColor, vec3(1.0, 0.98, 1.0), smoothstep(0.58, 0.92, vUv.y).mul(radialSoft));
      return vec4(col.mul(a), a);
    })();
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    return m;
  };
  jetGroup.add(makeBeam(1));
  if (bipolar) jetGroup.add(makeBeam(-1));
  return jetGroup;
}

export const DEEP_SPACE_FOCUS_EVENT = 'whiterabbit:deepspace-focus';

export interface DeepSpaceFocusTarget {
  id: string;
  name: string;
  kind: string;
  distMly: number;
  diameterMly?: number;
  summary: string;
  /** Populates live camera-relative 3D render position in main scene space for the 3D Selection Reticle */
  getWorldPosition: (out: THREE.Vector3, camera?: THREE.Camera) => boolean;
  /** Approximate visual radius in main scene render units (MPC_TO_RENDER=1000) for Reticle box sizing */
  getWorldRadius: () => number;
  /** Exact Float64 distance in virtual scene units from camera to target (for Telemetry & Light-Time) */
  getDistanceScene: (virtualCamPos: THREE.Vector3) => number;
  /** Re-frames / flies back to ideal perspective on this object */
  refocus?: () => void;
}

let activeDeepSpaceTarget: DeepSpaceFocusTarget | null = null;

export function getActiveDeepSpaceTarget(): DeepSpaceFocusTarget | null {
  return activeDeepSpaceTarget;
}

export function setActiveDeepSpaceTarget(target: DeepSpaceFocusTarget | null): void {
  activeDeepSpaceTarget = target;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DEEP_SPACE_FOCUS_EVENT, { detail: { target } }));
  }
}

export function clearActiveDeepSpaceTarget(): void {
  if (!activeDeepSpaceTarget) return;
  setActiveDeepSpaceTarget(null);
}

// Smooth cinematic extragalactic flight (logarithmic deceleration across Mly/Gly jumps, user-interruptible!)
let activeFlightRaf: number | null = null;
let activeFlightCleanup: (() => void) | null = null;

export function cancelSmoothDeepSpaceFlight(): void {
  if (activeFlightRaf !== null) {
    cancelAnimationFrame(activeFlightRaf);
    activeFlightRaf = null;
  }
  if (activeFlightCleanup) {
    activeFlightCleanup();
    activeFlightCleanup = null;
  }
}

export function isSmoothDeepSpaceFlightActive(): boolean {
  return activeFlightRaf !== null;
}

export function startSmoothDeepSpaceFlight(
  controls: OriginAwareControls,
  endTarget: THREE.Vector3,
  endCamPos: THREE.Vector3,
  durationMs = 1350
): void {
  cancelSmoothDeepSpaceFlight();
  controls.resetMomentum?.();
  controls.syncGalacticPivot?.(new THREE.Vector3(0, 0, 0));

  const startPos = controls.getVirtualPosition?.()?.clone() ?? endCamPos.clone();
  const startTarget = controls.getVirtualTarget?.()?.clone() ?? new THREE.Vector3(0, 0, 0);

  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function' || durationMs <= 0) {
    controls.setVirtualTarget?.(endTarget);
    controls.setVirtualPosition?.(endCamPos);
    return;
  }

  const jumpDist = startPos.distanceTo(endCamPos);
  const finalOffset = new THREE.Vector3().subVectors(endCamPos, endTarget);
  const finalOrbitDist = Math.max(finalOffset.length(), 1e-3);

  // Instant snap only if camera is already practically at the destination
  if (jumpDist < finalOrbitDist * 0.05) {
    controls.setVirtualTarget?.(endTarget);
    controls.setVirtualPosition?.(endCamPos);
    return;
  }

  const useLogApproach = jumpDist > finalOrbitDist * 3.5;
  const approachDir = finalOffset.clone().normalize();
  const approachDist = Math.min(Math.max(jumpDist * 0.25, finalOrbitDist * 3.5), finalOrbitDist * 45);
  const approachPoint = endTarget.clone().addScaledVector(approachDir, approachDist);

  const curPos = new THREE.Vector3();
  const curTarget = new THREE.Vector3();
  const startTime = performance.now();

  const onUserInterrupt = (e: Event) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'CANVAS') {
      cancelSmoothDeepSpaceFlight();
    }
  };
  window.addEventListener('pointerdown', onUserInterrupt, { passive: true });
  window.addEventListener('wheel', onUserInterrupt, { passive: true });
  window.addEventListener('touchstart', onUserInterrupt, { passive: true });
  activeFlightCleanup = () => {
    window.removeEventListener('pointerdown', onUserInterrupt);
    window.removeEventListener('wheel', onUserInterrupt);
    window.removeEventListener('touchstart', onUserInterrupt);
  };

  const step = () => {
    const t = Math.min(1, (performance.now() - startTime) / durationMs);
    if (useLogApproach) {
      if (t < 0.46) {
        const p1 = t / 0.46;
        const e1 = p1 * p1 * (3 - 2 * p1);
        curPos.lerpVectors(startPos, approachPoint, e1);
        curTarget.lerpVectors(startTarget, endTarget, Math.min(1, e1 * 1.35));
      } else {
        const p2 = (t - 0.46) / 0.54;
        const e2 = 1 - (1 - p2) ** 3;
        const logDist = approachDist * (finalOrbitDist / approachDist) ** e2;
        curPos.copy(endTarget).addScaledVector(approachDir, logDist);
        curTarget.copy(endTarget);
      }
    } else {
      const ease = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      curPos.lerpVectors(startPos, endCamPos, ease);
      curTarget.lerpVectors(startTarget, endTarget, ease);
    }

    controls.setVirtualTarget?.(curTarget);
    controls.setVirtualPosition?.(curPos);

    if (t >= 1) {
      controls.syncGalacticPivot?.(new THREE.Vector3(0, 0, 0));
      cancelSmoothDeepSpaceFlight();
      return;
    }
    activeFlightRaf = requestAnimationFrame(step);
  };

  activeFlightRaf = requestAnimationFrame(step);
}

let activeExtragalactic: ExtragalacticUniverseController | null = null;

export function flyToExtragalacticLandmark(
  landmarkId: string,
  controls: OriginAwareControls
): boolean {
  return activeExtragalactic?.flyToLandmark(landmarkId, controls) ?? false;
}

export function selectExtragalacticLandmark(
  landmarkId: string,
  controls: OriginAwareControls
): boolean {
  return activeExtragalactic?.selectLandmark(landmarkId, controls) ?? false;
}

export function getExtragalacticGroupMatrixWorld(): THREE.Matrix4 | null {
  if (!activeExtragalactic?.group.visible) return null;
  activeExtragalactic.group.updateMatrixWorld(false);
  return activeExtragalactic.group.matrixWorld;
}

export function pickExtragalacticLandmarkAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  maxPx = 28
): ExtragalacticLandmark | null {
  return activeExtragalactic?.pickLandmarkAtScreen(clientX, clientY, camera, maxPx) ?? null;
}

function formatLandmarkKind(kind: ExtragalacticLandmark['kind']): string {
  switch (kind) {
    case 'spiral':
      return 'Spiral Galaxy';
    case 'elliptical':
      return 'Elliptical Galaxy';
    case 'ring':
      return 'Ring Galaxy';
    case 'interacting':
      return 'Interacting Galaxies';
    case 'dwarf':
      return 'Dwarf Galaxy';
    case 'globular':
      return 'Globular Cluster';
    case 'cluster':
      return 'Galaxy Cluster';
    case 'supercluster':
      return 'Supercluster';
    case 'quasar':
      return 'Quasar (AGN)';
  }
}

interface LandmarkRecord {
  lm: ExtragalacticLandmark;
  mpc: [number, number, number];
  assembly: THREE.Group;
  photoMaterials: GalaxyPhotoDiskMaterial[];
  textureLoaded: boolean;
}

export class ExtragalacticUniverseController {
  public readonly group: THREE.Group;
  private labelOverlay: HTMLDivElement;
  private labelPool: HTMLDivElement[] = [];
  private landmarkRecords: LandmarkRecord[] = [];
  private cosmicWebPoints: THREE.Sprite | null = null;
  private cosmicWebLines: THREE.LineSegments | null = null;
  private cmbHorizonMesh: THREE.Mesh | null = null;
  private cmbHorizonMat: CmbHorizonMaterial | null = null;
  private galaxyDiscs: THREE.Group;
  private readonly texLoader = new THREE.TextureLoader();
  private readonly sparkTex: THREE.CanvasTexture | null;
  private texturesRequested = false;
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpWorld = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    activeExtragalactic = this;

    if (typeof window !== 'undefined') {
      window.addEventListener(FOCUS_CHANGE_EVENT, () => {
        if (getFocusedObject()) {
          cancelSmoothDeepSpaceFlight();
          clearActiveDeepSpaceTarget();
        }
      });
    }

    // Rendered in root scene space (camera sits at origin) with 1 unit = 1 Mpc scaled to scene
    // using Float64 camera-relative subtraction -> ZERO jitter up to 1,000+ Mly!
    this.group = new THREE.Group();
    this.group.name = 'ExtragalacticUniverseGroup';
    this.group.visible = false;
    scene.add(this.group);

    this.galaxyDiscs = new THREE.Group();
    this.group.add(this.galaxyDiscs);
    this.sparkTex = createStarPinpointTexture();

    this.labelOverlay = document.createElement('div');
    this.labelOverlay.className = 'nomenclature-overlay extragalactic-overlay';
    document.body.appendChild(this.labelOverlay);

    for (let i = 0; i < EXTRAGALACTIC_LANDMARKS.length + 1; i++) {
      const el = document.createElement('div');
      el.className = 'nomenclature-label extragalactic-label';
      el.style.display = 'none';
      this.labelOverlay.appendChild(el);
      this.labelPool.push(el);
    }

    this.buildUniverseGeometry();
  }

  private ensureTexturesLoaded(): void {
    if (this.texturesRequested) return;
    this.texturesRequested = true;

    for (const rec of this.landmarkRecords) {
      if (!rec.lm.textureFile || rec.textureLoaded) continue;
      rec.textureLoaded = true;
      const url = `${import.meta.env.BASE_URL}assets/dso/${rec.lm.textureFile}`;
      this.texLoader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        for (const mat of rec.photoMaterials) {
          mat.uniforms.uMap.value = tex;
          mat.uniforms.uHasMap.value = 1.0;
        }
      });
    }
  }

  private buildUniverseGeometry(): void {
    const discGeo = new THREE.PlaneGeometry(1, 1);
    // Box must span [-1, +1]^3 so the unit-sphere raymarcher (r <= 1.0) never clips against flat box faces!
    const bulgeBoxGeo = new THREE.BoxGeometry(2.0, 2.0, 2.0);

    for (let i = 0; i < EXTRAGALACTIC_LANDMARKS.length; i++) {
      const lm = EXTRAGALACTIC_LANDMARKS[i];
      const mpc = raDecDistMlyToEqMpc(lm.raDeg, lm.decDeg, lm.distMly);
      const assembly = new THREE.Group();
      assembly.position.set(mpc[0], mpc[1], mpc[2]);

      const minScaleMpc = lm.tier === 'halo' ? 0.0022 : 0.015;
      const tierMult = lm.tier === 'supercluster' ? 1.35 : lm.tier === 'halo' ? 1.35 : 2.35;
      const visualScaleMpc = Math.max(
        minScaleMpc,
        (lm.diameterMly / 3.261563777) * tierMult
      );
      assembly.scale.setScalar(visualScaleMpc);

      // Apply authentic 3D galactic inclination & position angle (or deterministic cluster tilt)
      const incRad = ((lm.inclinationDeg ?? ((i * 53) % 80)) * Math.PI) / 180;
      const paRad = ((lm.paDeg ?? ((i * 71) % 180)) * Math.PI) / 180;
      assembly.rotation.set(incRad, paRad, 0);

      const photoMaterials: GalaxyPhotoDiskMaterial[] = [];

      if (lm.textureFile) {
        // Layer 1: High-resolution NASA/ESA/ESO WebP galactic disk
        if (lm.edgeOnPhoto) {
          // Edge-on photographs (M104 Sombrero, M82, Cen A, M87, NGC 253):
          // Crossed vertical planes around the polar axis so orbiting 360° around the galaxy stays crisp!
          for (let k = 0; k < 3; k++) {
            const mat = createGalaxyPhotoDiskMaterial(
              lm.color,
              lm.kind === 'spiral',
              k === 0 ? 1.0 : 0.72
            );
            const plane = new THREE.Mesh(discGeo, mat);
            plane.rotation.y = (k * Math.PI) / 3;
            plane.frustumCulled = false;
            assembly.add(plane);
            photoMaterials.push(mat);
          }
        } else {
          // Face-on / de-projected disk (M31, M33, M51, M101, M81, LMC, SMC):
          // Lies directly in the galaxy's true XZ equatorial plane!
          const diskMat = createGalaxyPhotoDiskMaterial(lm.color, lm.kind === 'spiral', 1.05);
          const diskPlane = new THREE.Mesh(discGeo, diskMat);
          diskPlane.rotation.x = -Math.PI / 2;
          diskPlane.frustumCulled = false;
          assembly.add(diskPlane);
          photoMaterials.push(diskMat);
        }

        // Layer 2: True 3D Volumetric Raymarched Galactic Bulge + Halo + Equatorial Dust Lane
        // (Skip central spherical bulge for ring & multi-galaxy interacting systems like Cartwheel / Stephan's Quintet / Antennae)
        if (lm.kind !== 'ring' && lm.kind !== 'interacting') {
          const bulgeMat = createGalaxyBulgeVolumeMaterial(
            lm.color,
            lm.kind === 'elliptical' || lm.kind === 'dwarf',
            Boolean(lm.hasDustLane)
          );
          const bulgeMesh = new THREE.Mesh(bulgeBoxGeo, bulgeMat);
          bulgeMesh.scale.setScalar(lm.kind === 'elliptical' ? 0.56 : 0.48);
          bulgeMesh.frustumCulled = false;
          assembly.add(bulgeMesh);
        }

        // Layer 3: 3D Spiral-Arm Star Cloud & Halo Globulars
        assembly.add(buildGalaxyStarCloud(lm, 9001 + i * 7919, this.sparkTex));

        // Signature astronomical features:
        // - M31 real satellite galaxies M32 & M110 in true 3D positions!
        if (lm.id === 'm31') {
          const makeSat = (pos: [number, number, number], scale: number, col: number) => {
            const satMat = createGalaxyBulgeVolumeMaterial(col, true, false);
            const sat = new THREE.Mesh(bulgeBoxGeo, satMat);
            sat.position.set(pos[0], pos[1], pos[2]);
            sat.scale.setScalar(scale * 0.5);
            sat.frustumCulled = false;
            assembly.add(sat);
          };
          makeSat([0.24, 0.14, 0.18], 0.16, 0xfff0cc); // M32 (compact bright elliptical)
          makeSat([-0.34, -0.18, -0.26], 0.24, 0xffe4be); // M110 (luminous outer elliptical)
        }

        // - Relativistic jets on M87 & Centaurus A
        if (lm.jetColor) {
          const jet = buildRelativisticJet(lm.jetColor, Boolean(lm.bipolarJet));
          assembly.add(jet);
        }

        // - EHT glowing Doppler-beamed golden photon-ring core on M87*
        if (lm.id === 'm87') {
          const ringGeo = new THREE.PlaneGeometry(0.16, 0.16);
          const ringMat = new MeshBasicNodeMaterial({
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
          });
          ringMat.colorNode = Fn(() => {
            const vUv = uv().mul(2.0).sub(1.0);
            const r = length(vUv);
            If(r.greaterThan(1.0), () => {
              Discard();
            });
            const dRing = r.sub(0.38).div(0.14);
            const ring = exp(dRing.mul(dRing).negate());
            const dHalo = r.sub(0.38).div(0.34);
            const halo = exp(dHalo.mul(dHalo).negate())
              .mul(0.32)
              .mul(float(1.0).sub(smoothstep(0.55, 1.0, r)));
            const doppler = float(0.72).add(
              clamp(vUv.y.negate().div(max(r, 0.05)), -1.0, 1.0).mul(0.42)
            );
            const lum = ring.add(halo).mul(doppler);
            If(lum.lessThan(0.01), () => {
              Discard();
            });
            const col = mix(
              vec3(0.95, 0.32, 0.04),
              vec3(1.0, 0.86, 0.48),
              clamp(ring.mul(doppler), 0.0, 1.0)
            );
            return vec4(col.mul(lum), clamp(lum, 0.0, 0.95));
          })();
          const ehtRing = new THREE.Mesh(ringGeo, ringMat);
          ehtRing.position.z = 0.01;
          assembly.add(ehtRing);
        }

        // - Crimson H-alpha bipolar starburst superwind on M82
        if (lm.starburstOutflow) {
          const outflow = buildRelativisticJet(0xff4e6a, true);
          outflow.scale.set(2.4, 0.85, 2.4);
          assembly.add(outflow);
        }
      } else {
        // Superclusters / Quasars / halo globulars without a disk photo: clean volumetric glow card + halo
        const fallbackOpacity = lm.kind === 'quasar' ? 1.0 : lm.tier === 'supercluster' ? 0.42 : 0.65;
        const glowMat = createGalaxyPhotoDiskMaterial(lm.color, lm.kind === 'spiral', fallbackOpacity);
        const card = new THREE.Mesh(discGeo, glowMat);
        card.frustumCulled = false;
        assembly.add(card);
        if (lm.tier === 'supercluster') {
          const card2 = new THREE.Mesh(discGeo, glowMat);
          card2.rotation.y = Math.PI / 2;
          card2.frustumCulled = false;
          assembly.add(card2);
          // Populate superclusters & galaxy clusters with a sparkling 3D swarm of member galaxies
          assembly.add(buildGalaxyStarCloud(lm, 19001 + i * 6133, this.sparkTex));
        } else if (lm.kind === 'dwarf' || lm.kind === 'globular') {
          assembly.add(buildGalaxyStarCloud(lm, 17001 + i * 5231, this.sparkTex));
        }
        // Relativistic jets & blazing accretion ring on Quasars (3C 273, TON 618)
        if (lm.kind === 'quasar') {
          const qJet = buildRelativisticJet(lm.jetColor ?? 0x70d8ff, Boolean(lm.bipolarJet));
          qJet.scale.setScalar(1.35);
          assembly.add(qJet);
          const qRing = new THREE.Mesh(
            new THREE.RingGeometry(0.08, 0.22, 48),
            new THREE.MeshBasicMaterial({
              color: lm.color,
              transparent: true,
              opacity: 0.85,
              side: THREE.DoubleSide,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          qRing.rotation.x = Math.PI * 0.38;
          assembly.add(qRing);
        }
      }

      this.galaxyDiscs.add(assembly);
      this.landmarkRecords.push({
        lm,
        mpc,
        assembly,
        photoMaterials,
        textureLoaded: false,
      });
    }

    // Cosmic Web filament field (8,500 galaxies + luminous inter-supercluster filaments + deep Voronoi voids)
    const anchors = this.landmarkRecords.filter(
      (x) => x.lm.tier !== 'halo' && x.lm.kind !== 'quasar'
    );
    const webCount = 8500;
    const pos = new Float32Array(webCount * 3);
    const col = new Float32Array(webCount * 3);

    let seed = 421973;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const gauss = () => (rand() + rand() + rand() - 1.5) * 0.85;

    // Generate 36 deeper cosmic-web supercluster nodes out to ~420 Mpc (~1.37 Gly)
    const webNodes: Array<{ pos: [number, number, number]; color: THREE.Color }> = anchors.map(
      (a) => ({ pos: a.mpc, color: new THREE.Color(a.lm.color) })
    );
    const deepPalette = [0xffc888, 0x8cc8ff, 0xff9ec8, 0x98f0e8, 0xffdc96];
    for (let k = 0; k < 36; k++) {
      const rMpc = 80 + Math.pow(rand(), 0.72) * 340;
      const th = Math.acos(2 * rand() - 1);
      const ph = rand() * Math.PI * 2;
      webNodes.push({
        pos: [
          rMpc * Math.sin(th) * Math.cos(ph),
          rMpc * Math.cos(th),
          rMpc * Math.sin(th) * Math.sin(ph),
        ],
        color: new THREE.Color(deepPalette[k % deepPalette.length]),
      });
    }

    // Build nearest-neighbor filament edges connecting nodes across cosmic voids
    const filamentPairs: Array<[number, number]> = [];
    const linePos: number[] = [];
    const lineCol: number[] = [];
    for (let i = 0; i < webNodes.length; i++) {
      const dists: Array<{ j: number; d2: number }> = [];
      for (let j = i + 1; j < webNodes.length; j++) {
        const dx = webNodes[i].pos[0] - webNodes[j].pos[0];
        const dy = webNodes[i].pos[1] - webNodes[j].pos[1];
        const dz = webNodes[i].pos[2] - webNodes[j].pos[2];
        dists.push({ j, d2: dx * dx + dy * dy + dz * dz });
      }
      dists.sort((u, v) => u.d2 - v.d2);
      const links = Math.min(3, dists.length);
      for (let k = 0; k < links; k++) {
        const j = dists[k].j;
        filamentPairs.push([i, j]);
        linePos.push(...webNodes[i].pos, ...webNodes[j].pos);
        lineCol.push(
          webNodes[i].color.r * 0.42,
          webNodes[i].color.g * 0.42,
          webNodes[i].color.b * 0.42,
          webNodes[j].color.r * 0.42,
          webNodes[j].color.g * 0.42,
          webNodes[j].color.b * 0.42
        );
      }
    }

    for (let i = 0; i < webCount; i++) {
      const [ia, ib] = filamentPairs[i % filamentPairs.length];
      const na = webNodes[ia];
      const nb = webNodes[ib];
      const t = rand();
      // Pinch denser near supercluster nodes, thinner along inter-void filaments
      const nodePinch = 0.45 + 0.55 * Math.sin(t * Math.PI);
      const spread = (ia < anchors.length ? 5.2 : 9.5) * nodePinch;

      pos[i * 3] = na.pos[0] * (1 - t) + nb.pos[0] * t + gauss() * spread;
      pos[i * 3 + 1] = na.pos[1] * (1 - t) + nb.pos[1] * t + gauss() * spread;
      pos[i * 3 + 2] = na.pos[2] * (1 - t) + nb.pos[2] * t + gauss() * spread;

      const c = na.color.clone().lerp(nb.color, t);
      const dim = 0.28 + 0.62 * rand();
      col[i * 3] = c.r * dim;
      col[i * 3 + 1] = c.g * dim;
      col[i * 3 + 2] = c.b * dim;
    }

    const webCloud = createTslBillboardCloud({
      count: webCount,
      positions: pos,
      colors: col,
      size: 2.1,
      sizeAttenuation: false,
      opacityNode: tslSoftDiscAlpha(uv(), float(0.15), float(1.0)).mul(
        mix(float(0.65), float(0.46), hdrActiveNode)
      ),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      name: 'CosmicWebPoints',
    });
    webCloud.material.alphaToCoverage = false;
    this.cosmicWebPoints = webCloud.sprite;
    this.group.add(this.cosmicWebPoints);

    const filGeo = new THREE.BufferGeometry();
    filGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
    filGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineCol, 3));
    this.cosmicWebLines = new THREE.LineSegments(
      filGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.cosmicWebLines.frustumCulled = false;
    this.group.add(this.cosmicWebLines);

    // ESA Planck Cosmic Microwave Background (CMB) Last-Scattering Horizon Sphere (~46.5 Gly observable rim)
    const cmbGeo = new THREE.SphereGeometry(14200, 64, 48); // ~46.3 Gly in Mpc!
    const uCmbOpacity = uniform(0.0);
    const cmbMat = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    }) as CmbHorizonMaterial;
    cmbMat.colorNode = Fn(() => {
      If(uCmbOpacity.lessThan(0.005), () => {
        Discard();
      });
      const vDir = normalize(positionLocal);
      const t = clamp(
        tslCmbFbm3D(vDir.mul(6.5))
          .mul(0.65)
          .add(tslCmbFbm3D(vDir.mul(16.0)).mul(0.35))
          .sub(0.18)
          .mul(1.65),
        0.0,
        1.0
      );
      const c0 = vec3(0.02, 0.06, 0.22);
      const c1 = vec3(0.08, 0.28, 0.56);
      const c2 = vec3(0.76, 0.56, 0.22);
      const c3 = vec3(0.68, 0.2, 0.09);
      const col = vec3(c0).toVar();
      If(t.lessThan(0.35), () => {
        col.assign(mix(c0, c1, t.div(0.35)));
      })
        .ElseIf(t.lessThan(0.68), () => {
          col.assign(mix(c1, c2, t.sub(0.35).div(0.33)));
        })
        .Else(() => {
          col.assign(mix(c2, c3, t.sub(0.68).div(0.32)));
        });
      return vec4(col.mul(0.42), uCmbOpacity);
    })();
    cmbMat.uniforms = { uOpacity: uCmbOpacity as unknown as { value: number } };
    this.cmbHorizonMat = cmbMat;
    this.cmbHorizonMesh = new THREE.Mesh(cmbGeo, this.cmbHorizonMat);
    this.cmbHorizonMesh.name = 'PlanckCmbHorizon';
    this.cmbHorizonMesh.frustumCulled = false;
    this.group.add(this.cmbHorizonMesh);
  }

  public flyToLandmark(landmarkId: string, controls: OriginAwareControls): boolean {
    const found = this.landmarkRecords.find((x) => x.lm.id === landmarkId);
    if (!found) return false;

    if (!config.showExtragalactic) {
      config.showExtragalactic = true;
    }
    this.ensureTexturesLoaded();
    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }

    const { lm, mpc, assembly } = found;
    const targetScene = new THREE.Vector3(
      mpc[0] * SCENE_PER_MPC,
      mpc[1] * SCENE_PER_MPC,
      mpc[2] * SCENE_PER_MPC
    );

    // Choose a dramatic, photogenic 3D viewing direction aligned to each galaxy's real disk normal:
    // - Spirals (M31, M51, M33, M101, M81): ~38° oblique above the galactic disk plane (shows arms + 3D bulge!)
    // - Edge-on icons (M104 Sombrero, M82, Centaurus A, M87, NGC 253): ~16° above edge-on plane (shows dust lane & jets!)
    const localViewDir = lm.edgeOnPhoto
      ? new THREE.Vector3(0.28, 0.26, 0.92).normalize()
      : new THREE.Vector3(0.35, 0.78, 0.52).normalize();
    const offsetDir = localViewDir.clone().applyEuler(assembly.rotation).normalize();

    if (config.referencePlane === 'Ecliptic') {
      const eclipticTilt = new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0);
      targetScene.applyEuler(eclipticTilt);
      offsetDir.applyEuler(eclipticTilt).normalize();
    }

    const viewOffsetDist =
      Math.max(0.04, lm.diameterMly * (lm.tier === 'supercluster' ? 1.85 : 2.15)) *
      1_000_000 *
      SCENE_PER_LY;
    const camPos = targetScene.clone().addScaledVector(offsetDir, viewOffsetDist);

    const visualScaleMpc = Math.max(
      0.015,
      (lm.diameterMly / 3.261563777) * (lm.tier === 'supercluster' ? 1.4 : 2.35)
    );
    const targetSceneSnapshot = targetScene.clone();

    setActiveDeepSpaceTarget({
      id: `extragal:${lm.id}`,
      name: lm.name,
      kind: formatLandmarkKind(lm.kind),
      distMly: lm.distMly,
      diameterMly: lm.diameterMly,
      summary: lm.summary,
      getWorldPosition: (out: THREE.Vector3) => {
        if (!this.group.visible) return false;
        assembly.getWorldPosition(out);
        return true;
      },
      getWorldRadius: () => visualScaleMpc * 1000 * 0.42,
      getDistanceScene: (vCam: THREE.Vector3) => vCam.distanceTo(targetSceneSnapshot),
      refocus: () => {
        this.flyToLandmark(lm.id, controls);
      },
    });

    startSmoothDeepSpaceFlight(controls, targetScene, camPos, 1350);
    showFocusNotification(
      `🌌 ${lm.name} · ${formatLandmarkKind(lm.kind)} · ${lm.distMly < 1 ? `${Math.round(lm.distMly * 1000)}k ly` : `${lm.distMly.toFixed(1)} Mly`}`
    );
    return true;
  }

  /** Selects an extragalactic landmark without moving the camera (shows 3D Reticle, Info, Telemetry & Fly To bar). */
  public selectLandmark(landmarkId: string, controls: OriginAwareControls): boolean {
    const found = this.landmarkRecords.find((x) => x.lm.id === landmarkId);
    if (!found) return false;
    const { lm, mpc, assembly } = found;
    const targetScene = new THREE.Vector3(
      mpc[0] * SCENE_PER_MPC,
      mpc[1] * SCENE_PER_MPC,
      mpc[2] * SCENE_PER_MPC
    );
    if (config.referencePlane === 'Ecliptic') {
      targetScene.applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0));
    }
    const visualScaleMpc = Math.max(
      0.015,
      (lm.diameterMly / 3.261563777) * (lm.tier === 'supercluster' ? 1.4 : 2.35)
    );
    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }
    setActiveDeepSpaceTarget({
      id: `extragal:${lm.id}`,
      name: lm.name,
      kind: formatLandmarkKind(lm.kind),
      distMly: lm.distMly,
      diameterMly: lm.diameterMly,
      summary: lm.summary,
      getWorldPosition: (out: THREE.Vector3, cam?: THREE.Camera) => {
        if (this.group.visible) {
          assembly.getWorldPosition(out);
          return true;
        }
        // Sky-backdrop direction when selected from inside the Solar System
        out.set(mpc[0], mpc[1], mpc[2]);
        if (config.referencePlane === 'Ecliptic') {
          out.applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0));
        }
        if (out.lengthSq() < 1e-9) return false;
        out.normalize().multiplyScalar(500);
        if (cam) out.add(cam.position);
        return true;
      },
      getWorldRadius: () => (this.group.visible ? visualScaleMpc * 1000 * 0.42 : 16.0),
      getDistanceScene: (vCam: THREE.Vector3) => vCam.distanceTo(targetScene),
      refocus: () => {
        this.flyToLandmark(lm.id, controls);
      },
    });
    return true;
  }

  public pickLandmarkAtScreen(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    maxPx = 28
  ): ExtragalacticLandmark | null {
    if (!config.showExtragalactic) return null;
    const w = window.innerWidth;
    const h = window.innerHeight;
    let best: ExtragalacticLandmark | null = null;
    let bestDist = Infinity;

    // Inside Solar System (< 8,000 ly): allow picking ALL non-supercluster Hero Galaxies & Globulars
    // (M31, M33, LMC, SMC, ω Cen, M13, M51, M81, M82, Cen A, NGC 253, M101, M104, M87, M63, M64, M74...)
    // visibly painted or located on the celestial sky backdrop.
    const skyBackdropOnly = !this.group.visible;
    if (skyBackdropOnly && config.showMilkyWay === false && !config.showDeepSky) return null;
    const LARGE_NAKED_EYE_IDS = new Set(['lmc', 'smc', 'm31', 'm33']);
    const eclipticTilt =
      skyBackdropOnly && config.referencePlane === 'Ecliptic'
        ? new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0)
        : null;

    for (let i = 0; i < this.landmarkRecords.length; i++) {
      const rec = this.landmarkRecords[i];
      if (skyBackdropOnly) {
        if (rec.lm.tier === 'supercluster') continue;
        this.tmpWorld.set(rec.mpc[0], rec.mpc[1], rec.mpc[2]);
        if (eclipticTilt) this.tmpWorld.applyEuler(eclipticTilt);
        if (this.tmpWorld.lengthSq() < 1e-9) continue;
        this.tmpWorld.normalize().multiplyScalar(500).add(camera.position);
      } else {
        rec.assembly.getWorldPosition(this.tmpWorld);
      }
      this.tmpProj.copy(this.tmpWorld).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;
      const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
      const d = Math.hypot(clientX - sx, clientY - sy);
      let hitLim =
        skyBackdropOnly && LARGE_NAKED_EYE_IDS.has(rec.lm.id)
          ? Math.max(maxPx, 38)
          : skyBackdropOnly
            ? Math.min(maxPx, 22)
            : maxPx;
      if (skyBackdropOnly && camera instanceof THREE.PerspectiveCamera) {
        const pxPerRad = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
        const apparentRad = Math.atan((rec.lm.diameterMly * 0.55) / Math.max(rec.lm.distMly, 1e-4));
        hitLim = Math.max(hitLim, Math.min(90, apparentRad * pxPerRad * 1.25));
      }
      if (d <= hitLim && d < bestDist) {
        bestDist = d;
        best = rec.lm;
      }
    }
    return best;
  }

  private hideLabels(): void {
    for (let i = 0; i < this.labelPool.length; i++) {
      if (this.labelPool[i].style.display !== 'none') {
        this.labelPool[i].style.display = 'none';
      }
    }
  }

  public update(
    camera: THREE.Camera,
    virtualCamPos: THREE.Vector3,
    universeRotation: THREE.Euler
  ): void {
    if (!config.showExtragalactic) {
      this.group.visible = false;
      this.hideLabels();
      return;
    }

    const camDistLy = virtualCamPos.length() / SCENE_PER_LY;
    if (camDistLy < 8000) {
      this.group.visible = false;
      this.hideLabels();
      return;
    }

    this.group.visible = true;
    this.ensureTexturesLoaded();

    // Sync Cosmic Web & ESA Planck CMB Horizon visibility/fade at deep cosmological scales
    const showWeb = config.showCosmicWeb;
    if (this.cosmicWebPoints) this.cosmicWebPoints.visible = showWeb && camDistLy > 4_000_000;
    if (this.cosmicWebLines) this.cosmicWebLines.visible = showWeb && camDistLy > 35_000_000;
    const camMly = camDistLy / 1_000_000;

    // Keep hero landmark assemblies cleanly visible only in their physically appropriate scale window
    // so Andromeda doesn't float starkly beside the Milky Way at 75 kly, and tiny distant spirals don't
    // collapse into hard white pixel specks at 45–280 Mly where the 3D Cosmic Web shines!
    const activeTargetId = getActiveDeepSpaceTarget()?.id ?? '';
    for (let i = 0; i < this.landmarkRecords.length; i++) {
      const rec = this.landmarkRecords[i];
      const isSelected = activeTargetId === `extragal:${rec.lm.id}`;
      if (isSelected) {
        rec.assembly.visible = true;
      } else if (rec.lm.tier === 'halo') {
        rec.assembly.visible = camDistLy >= 10_000 && camMly <= 2.4;
      } else if (rec.lm.tier === 'local') {
        rec.assembly.visible = camDistLy >= 190_000 && camMly <= 28.0;
      } else {
        rec.assembly.visible = camMly >= 5.0;
      }
    }

    if (this.cmbHorizonMesh && this.cmbHorizonMat) {
      // Fade in the 46 Gly Planck CMB rim gently only at true Gigaparsec scales (1.2 Gly -> 14 Gly)
      const cmbFade = config.showCmbHorizon
        ? Math.max(0, Math.min(0.24, ((camMly - 1200) / 12800) * 0.24))
        : 0;
      this.cmbHorizonMesh.visible = cmbFade > 0.005;
      this.cmbHorizonMat.uniforms.uOpacity.value = cmbFade;
    }

    // Position the Mpc group cleanly relative to camera in Float64!
    const MPC_TO_RENDER = 1000;
    const camMpcX = virtualCamPos.x / SCENE_PER_MPC;
    const camMpcY = virtualCamPos.y / SCENE_PER_MPC;
    const camMpcZ = virtualCamPos.z / SCENE_PER_MPC;

    this.group.rotation.copy(universeRotation);
    this.group.scale.setScalar(MPC_TO_RENDER);

    const invQ = new THREE.Quaternion().setFromEuler(universeRotation).invert();
    const camLocalMpc = new THREE.Vector3(camMpcX, camMpcY, camMpcZ).applyQuaternion(invQ);
    this.group.position
      .copy(camLocalMpc)
      .applyEuler(universeRotation)
      .multiplyScalar(-MPC_TO_RENDER);
    this.group.updateMatrixWorld(true);

    if (!config.showExtragalacticLabels || document.body.classList.contains('cinema-mode')) {
      this.hideLabels();
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    let used = 0;

    const items: Array<{ label: string; sub: string; mpc: [number, number, number]; tier: string }> =
      [];
    if (camDistLy > 120_000) {
      items.push({ label: 'Milky Way', sub: 'Home Galaxy', mpc: [0, 0, 0], tier: 'local' });
    }
    for (const { lm, mpc } of this.landmarkRecords) {
      if (lm.tier === 'halo' && (camDistLy < 12_000 || camDistLy > 3_500_000)) continue;
      if (lm.tier === 'local' && camDistLy < 180_000) continue;
      if (lm.tier === 'supercluster' && camDistLy < 6_000_000) continue;
      const distStr =
        lm.distMly < 1 ? `${Math.round(lm.distMly * 1000)}k ly` : `${lm.distMly.toFixed(1)} Mly`;
      items.push({ label: lm.name, sub: distStr, mpc, tier: lm.tier });
    }

    const placed: Array<{ x: number; y: number }> = [];
    for (const item of items) {
      if (used >= this.labelPool.length) break;
      this.tmpWorld
        .set(item.mpc[0], item.mpc[1], item.mpc[2])
        .applyMatrix4(this.group.matrixWorld);
      this.tmpProj.copy(this.tmpWorld).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;
      const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
      if (sx < 50 || sx > w - 50 || sy < 50 || sy > h - 80) continue;

      let overlap = false;
      for (const p of placed) {
        if ((sx - p.x) ** 2 + (sy - p.y) ** 2 < 78 * 78) {
          overlap = true;
          break;
        }
      }
      if (overlap) continue;
      placed.push({ x: sx, y: sy });

      const el = this.labelPool[used];
      el.style.display = 'flex';
      el.style.opacity = '0.9';
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      if (el.dataset.key !== item.label) {
        el.dataset.key = item.label;
        el.innerHTML = `<span class="nomenclature-dot" style="background:#ffb878;box-shadow:0 0 6px #ff9248;"></span><span class="nomenclature-text">${item.label}<span class="nomenclature-type"> · ${item.sub}</span></span>`;
      }
      used++;
    }

    for (let i = used; i < this.labelPool.length; i++) {
      if (this.labelPool[i].style.display !== 'none') {
        this.labelPool[i].style.display = 'none';
      }
    }
  }
}
