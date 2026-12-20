/**
 * @file galacticDeepSky3D.ts
 * @description True 3D Volumetric Galactic Deep-Sky Objects (Nebulae, Open & Globular Star Clusters,
 * Supernova Remnants, and Sagittarius A* Relativistic Black Hole) at exact J2000 3D coordinates.
 *
 * Mounted directly on the root `THREE.Scene` using Float64 camera-relative positioning so objects
 * 440 ly to 26,670 ly away render with razor-sharp precision and ZERO Float32 jitter.
 * Completely inactive (0 GPU/CPU cost) while inside the Solar System; meshes & textures load lazily
 * on demand when approached or visited via Finder "Go To".
 */
import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import type { OriginAwareControls } from '../types';
import { exitFocusMode, isFocusModeActive, showFocusNotification } from './focusMode';

const LY_TO_PC = 1 / 3.261563777;
const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
const DEG2RAD = Math.PI / 180;

export type GalacticDsoKind =
  | 'blackhole'
  | 'pulsar'
  | 'binary_system'
  | 'hypergiant'
  | 'pinwheel_wr'
  | 'homunculus'
  | 'planetary_ring'
  | 'planetary_helix'
  | 'planetary_dumbbell'
  | 'emission_nebula'
  | 'supernova'
  | 'open_cluster'
  | 'double_cluster'
  | 'globular_cluster';

export interface GalacticDsoSpec {
  id: string;
  /** Matching catalog IDs from deep_sky_objects.json (uppercase) */
  catalogAliases: string[];
  name: string;
  kind: GalacticDsoKind;
  raDeg: number;
  decDeg: number;
  distLy: number;
  diameterLy: number;
  /** Optional lazy-loaded NASA/ESA/Hubble WebP texture in public/assets/dso/ */
  textureFile?: string;
  primaryColor: number;
  secondaryColor: number;
  coreColor: number;
  summary: string;
}

export const GALACTIC_DSO_3D_CATALOG: readonly GalacticDsoSpec[] = [
  {
    id: 'sgr_a',
    catalogAliases: ['SGR A*', 'SGRA', 'GALACTIC CENTER'],
    name: 'Sagittarius A* (Galactic Center)',
    kind: 'blackhole',
    raDeg: 266.4168,
    decDeg: -29.0078,
    distLy: 26670,
    diameterLy: 0.12,
    primaryColor: 0xffb347,
    secondaryColor: 0xff5a1f,
    coreColor: 0xfff5d6,
    summary: '4.3-million-solar-mass supermassive black hole at the center of the Milky Way, orbited by relativistic S-stars.',
  },
  {
    id: 'm42',
    catalogAliases: ['M42', 'NGC 1976'],
    name: 'M42 — Orion Nebula',
    kind: 'emission_nebula',
    raDeg: 83.8221,
    decDeg: -5.3911,
    distLy: 1344,
    diameterLy: 24,
    textureFile: 'm42.webp',
    primaryColor: 0xff6da8,
    secondaryColor: 0x62d6ff,
    coreColor: 0xe6f8ff,
    summary: 'Closest massive star-forming H II region (1,344 ly), illuminated from within by the Trapezium OB star cluster.',
  },
  {
    id: 'm1',
    catalogAliases: ['M1', 'NGC 1952'],
    name: 'M1 — Crab Nebula',
    kind: 'supernova',
    raDeg: 83.6331,
    decDeg: 22.0145,
    distLy: 6500,
    diameterLy: 11,
    textureFile: 'm1.webp',
    primaryColor: 0xff7048,
    secondaryColor: 0x68b8ff,
    coreColor: 0xdaf2ff,
    summary: 'Expanding remnant of the 1054 AD supernova, powered at its core by a 30 Hz spinning neutron star pulsar.',
  },
  {
    id: 'm16',
    catalogAliases: ['M16', 'NGC 6611'],
    name: 'M16 — Eagle Nebula (Pillars of Creation)',
    kind: 'emission_nebula',
    raDeg: 274.7,
    decDeg: -13.8067,
    distLy: 5700,
    diameterLy: 28,
    textureFile: 'm16.webp',
    primaryColor: 0xe89b52,
    secondaryColor: 0x4cc4d4,
    coreColor: 0xfff0cc,
    summary: 'Towering interstellar gas and dust pillars sculpted by intense UV radiation from the young NGC 6611 star cluster.',
  },
  {
    id: 'm57',
    catalogAliases: ['M57', 'NGC 6720'],
    name: 'M57 — Ring Nebula',
    kind: 'planetary_ring',
    raDeg: 283.3962,
    decDeg: 33.0292,
    distLy: 2567,
    diameterLy: 2.6,
    primaryColor: 0x3ef0d2,
    secondaryColor: 0xff5a4a,
    coreColor: 0xc2f5ff,
    summary: 'Iconic toroidal planetary nebula expelled by a dying sun-like star, revealing a blazing hot central white dwarf.',
  },
  {
    id: 'ngc7293',
    catalogAliases: ['NGC 7293', 'C63', 'HELIX'],
    name: 'NGC 7293 — Helix Nebula',
    kind: 'planetary_helix',
    raDeg: 337.4106,
    decDeg: -20.8372,
    distLy: 655,
    diameterLy: 5.7,
    primaryColor: 0x48d8ff,
    secondaryColor: 0xff5e42,
    coreColor: 0xd8f8ff,
    summary: 'One of the closest bright planetary nebulae ("Eye of God", 655 ly), structured as a glowing double-ringed helix.',
  },
  {
    id: 'm27',
    catalogAliases: ['M27', 'NGC 6853'],
    name: 'M27 — Dumbbell Nebula',
    kind: 'planetary_dumbbell',
    raDeg: 299.9015,
    decDeg: 22.7212,
    distLy: 1360,
    diameterLy: 4.5,
    primaryColor: 0x42e8d4,
    secondaryColor: 0xff5578,
    coreColor: 0xcdf7ff,
    summary: 'First planetary nebula ever discovered (1764), forming a luminous bipolar hourglass shell around a massive white dwarf.',
  },
  {
    id: 'm45',
    catalogAliases: ['M45', 'PLEIADES'],
    name: 'M45 — Pleiades (Seven Sisters)',
    kind: 'open_cluster',
    raDeg: 56.75,
    decDeg: 24.1167,
    distLy: 444,
    diameterLy: 18,
    primaryColor: 0x7ec4ff,
    secondaryColor: 0x3b86ff,
    coreColor: 0xeaf6ff,
    summary: 'Brilliant nearby open cluster of hot blue B-type stars passing through a wispy interstellar reflection dust cloud.',
  },
  {
    id: 'm8',
    catalogAliases: ['M8', 'NGC 6523'],
    name: 'M8 — Lagoon Nebula',
    kind: 'emission_nebula',
    raDeg: 270.9042,
    decDeg: -24.3867,
    distLy: 4100,
    diameterLy: 45,
    primaryColor: 0xff6498,
    secondaryColor: 0xffb268,
    coreColor: 0xffeef4,
    summary: 'Giant interstellar emission cloud in Sagittarius hosting the Hourglass core and the young open cluster NGC 6530.',
  },
  {
    id: 'ngc3372',
    catalogAliases: ['NGC 3372', 'CARINA'],
    name: 'NGC 3372 — Carina Nebula',
    kind: 'emission_nebula',
    raDeg: 161.265,
    decDeg: -59.868,
    distLy: 8500,
    diameterLy: 110,
    primaryColor: 0xff8c52,
    secondaryColor: 0x56c2ff,
    coreColor: 0xfff2cc,
    summary: 'Colossal southern star-forming complex home to the volatile hypergiant Eta Carinae and the Keyhole Nebula.',
  },
  {
    id: 'm13',
    catalogAliases: ['M13', 'NGC 6205'],
    name: 'M13 — Great Hercules Cluster',
    kind: 'globular_cluster',
    raDeg: 250.4235,
    decDeg: 36.4613,
    distLy: 25100,
    diameterLy: 145,
    primaryColor: 0xffe2a8,
    secondaryColor: 0x8ec4ff,
    coreColor: 0xfff8e2,
    summary: 'Ancient spherical halo cluster of ~300,000 tightly bound stars (11.6 billion years old) in Hercules.',
  },
  {
    id: 'omega_cen',
    catalogAliases: ['NGC 5139', 'OMEGA CENTAURI', 'Ω CENTAURI'],
    name: 'ω Centauri (NGC 5139)',
    kind: 'globular_cluster',
    raDeg: 201.697,
    decDeg: -47.4795,
    distLy: 17000,
    diameterLy: 172,
    primaryColor: 0xffe6b2,
    secondaryColor: 0x99ccff,
    coreColor: 0xfffaf0,
    summary: 'Largest globular cluster in the Milky Way (~10 million stars), likely the stripped core of an absorbed dwarf galaxy.',
  },
  {
    id: 'double_cluster',
    catalogAliases: ['NGC 869', 'NGC 884', 'C14'],
    name: 'Double Cluster (h & χ Persei)',
    kind: 'double_cluster',
    raDeg: 34.74,
    decDeg: 57.13,
    distLy: 7500,
    diameterLy: 70,
    primaryColor: 0x9ad0ff,
    secondaryColor: 0xff8850,
    coreColor: 0xf0f8ff,
    summary: 'Twin dazzling open clusters of young blue-white and contrasting red supergiant stars in the Perseus Arm.',
  },
  // --- Pack 4: Exotic Galactic Objects (Black Holes, Pulsars, Magnetars, Multi-Star Orbits & Giants) ---
  {
    id: 'cygnus_x1',
    catalogAliases: ['CYGNUS X-1', 'CYG X-1', 'HDE 226868'],
    name: 'Cygnus X-1 (Black Hole Binary)',
    kind: 'blackhole',
    raDeg: 299.5903,
    decDeg: 35.2016,
    distLy: 7200,
    diameterLy: 0.04,
    primaryColor: 0x6ec6ff,
    secondaryColor: 0xff7a28,
    coreColor: 0xe6f8ff,
    summary: 'Famous 21-solar-mass stellar black hole siphoning superheated stellar wind from the blue supergiant HDE 226868.',
  },
  {
    id: 'gaia_bh1',
    catalogAliases: ['GAIA BH1', 'BH1'],
    name: 'Gaia BH1 (Nearest Black Hole)',
    kind: 'blackhole',
    raDeg: 262.1712,
    decDeg: -0.5811,
    distLy: 1560,
    diameterLy: 0.03,
    primaryColor: 0xffc66e,
    secondaryColor: 0xff6228,
    coreColor: 0xfff4d4,
    summary: 'Closest known black hole to Earth (1,560 ly in Ophiuchus): a dormant ~9.6 M☉ black hole orbited by a Sun-like G-type star.',
  },
  {
    id: 'gaia_bh3',
    catalogAliases: ['GAIA BH3', 'BH3'],
    name: 'Gaia BH3 (33 M☉ Black Hole)',
    kind: 'blackhole',
    raDeg: 294.8278,
    decDeg: 14.9309,
    distLy: 1926,
    diameterLy: 0.035,
    primaryColor: 0xffaa44,
    secondaryColor: 0xff4c18,
    coreColor: 0xffe8c2,
    summary: 'Most massive known stellar-origin black hole in the Milky Way (33 M☉), discovered in 2024 in Aquila.',
  },
  {
    id: 'v404_cyg',
    catalogAliases: ['V404 CYGNI', 'V404 CYG'],
    name: 'V404 Cygni (Microquasar)',
    kind: 'blackhole',
    raDeg: 306.0159,
    decDeg: 33.8672,
    distLy: 7800,
    diameterLy: 0.04,
    primaryColor: 0x74d4ff,
    secondaryColor: 0xff6633,
    coreColor: 0xffffff,
    summary: 'Volatile 9-solar-mass black hole microquasar famous for violent relativistic plasma jets and X-ray outbursts.',
  },
  {
    id: 'crab_pulsar',
    catalogAliases: ['CRAB PULSAR', 'PSR B0531+21', 'PSR J0534+2200'],
    name: 'Crab Pulsar (PSR B0531+21)',
    kind: 'pulsar',
    raDeg: 83.6331,
    decDeg: 22.0145,
    distLy: 6498.5,
    diameterLy: 0.025,
    primaryColor: 0x6ce8ff,
    secondaryColor: 0x4c7eff,
    coreColor: 0xffffff,
    summary: '20 km city-sized neutron star spinning 30.2 times per second at the heart of the Crab Nebula, sweeping twin lighthouse beams.',
  },
  {
    id: 'vela_pulsar',
    catalogAliases: ['VELA PULSAR', 'PSR B0833-45', 'PSR J0835-4510'],
    name: 'Vela Pulsar (PSR B0833-45)',
    kind: 'pulsar',
    raDeg: 128.836,
    decDeg: -45.1764,
    distLy: 936,
    diameterLy: 0.022,
    primaryColor: 0x56f0ff,
    secondaryColor: 0x6b6eff,
    coreColor: 0xeaffff,
    summary: 'One of the closest and brightest radio/gamma-ray pulsars (936 ly), rotating 11 times per second with curved X-ray jets.',
  },
  {
    id: 'sgr_1806_20',
    catalogAliases: ['SGR 1806-20', 'MAGNETAR'],
    name: 'SGR 1806-20 (Magnetar)',
    kind: 'pulsar',
    raDeg: 272.1638,
    decDeg: -20.4111,
    distLy: 28000,
    diameterLy: 0.028,
    primaryColor: 0xff5ce6,
    secondaryColor: 0x8a4fff,
    coreColor: 0xffe8ff,
    summary: 'Extreme magnetar boasting a 10¹⁵ Gauss magnetic field—source of the brightest extra-solar gamma-ray flare ever recorded (2004).',
  },
  {
    id: 'alpha_centauri',
    catalogAliases: ['ALPHA CENTAURI', 'RIGIL KENTAURUS', 'PROXIMA', 'ALPHA CEN'],
    name: 'Alpha Centauri A/B + Proxima',
    kind: 'binary_system',
    raDeg: 219.9021,
    decDeg: -60.834,
    distLy: 4.37,
    diameterLy: 0.012,
    primaryColor: 0xfff0b8,
    secondaryColor: 0xffad66,
    coreColor: 0xff5a3c,
    summary: 'Closest star system to our Sun (4.37 ly): golden Sun-like Alpha Centauri A and orange K1V companion B orbiting every 79.9 years, accompanied by red dwarf Proxima Centauri.',
  },
  {
    id: 'sirius_ab',
    catalogAliases: ['SIRIUS A/B', 'SIRIUS B', 'SIRIUS BINARY'],
    name: 'Sirius A + Sirius B (White Dwarf)',
    kind: 'binary_system',
    raDeg: 101.2872,
    decDeg: -16.7161,
    distLy: 8.6,
    diameterLy: 0.01,
    primaryColor: 0xd4ebff,
    secondaryColor: 0x99d6ff,
    coreColor: 0xffffff,
    summary: 'Brightest star in Earth’s night sky (Sirius A, 25× solar luminosity) locked in a 50-year orbit with Earth-sized white dwarf Sirius B.',
  },
  {
    id: 'eta_carinae',
    catalogAliases: ['ETA CARINAE', 'HOMUNCULUS'],
    name: 'Eta Carinae (Homunculus Nebula)',
    kind: 'homunculus',
    raDeg: 161.265,
    decDeg: -59.6844,
    distLy: 7500,
    diameterLy: 0.72,
    primaryColor: 0xffa652,
    secondaryColor: 0xff5838,
    coreColor: 0xe0f6ff,
    summary: 'Hypermassive 100+ M☉ luminous blue variable binary shrouded in the twin dusty bipolar lobes of the 1843 Great Eruption.',
  },
  {
    id: 'wr_104',
    catalogAliases: ['WR 104', 'PINWHEEL NEBULA'],
    name: 'WR 104 (Wolf-Rayet Pinwheel)',
    kind: 'pinwheel_wr',
    raDeg: 270.525,
    decDeg: -23.628,
    distLy: 8400,
    diameterLy: 0.08,
    primaryColor: 0xffb84d,
    secondaryColor: 0xff4c24,
    coreColor: 0xfff4d4,
    summary: 'Colliding-wind Wolf-Rayet + OB star binary spinning out a glowing Archimedean carbon-dust spiral 200 AU across every 220 days.',
  },
  {
    id: 'stephenson_2_18',
    catalogAliases: ['STEPHENSON 2-18', 'ST2-18'],
    name: 'Stephenson 2-18 (Red Hypergiant)',
    kind: 'hypergiant',
    raDeg: 279.8458,
    decDeg: -6.0389,
    distLy: 19000,
    diameterLy: 0.008,
    primaryColor: 0xff461c,
    secondaryColor: 0xff9b38,
    coreColor: 0xffe49c,
    summary: 'One of the largest known stars in the universe (~2,150 solar radii—large enough to swallow Saturn’s orbit!).',
  },
  {
    id: 'uy_scuti',
    catalogAliases: ['UY SCUTI', 'UY SCT'],
    name: 'UY Scuti (Red Supergiant)',
    kind: 'hypergiant',
    raDeg: 276.9036,
    decDeg: -12.4648,
    distLy: 5200,
    diameterLy: 0.006,
    primaryColor: 0xff5022,
    secondaryColor: 0xffa846,
    coreColor: 0xffecc0,
    summary: 'Pulsating red supergiant in Scutum (~750–1,700 R☉) shedding a vast dusty circumstellar envelope.',
  },
  // --- 5 New Iconic 3D Volumetric Nebulae ---
  {
    id: 'horsehead',
    catalogAliases: ['B33', 'BARNARD 33', 'IC 434', 'HORSEHEAD'],
    name: 'Barnard 33 — Horsehead Nebula',
    kind: 'emission_nebula',
    raDeg: 85.2458,
    decDeg: -2.4583,
    distLy: 1375,
    diameterLy: 3.5,
    primaryColor: 0xff3c58,
    secondaryColor: 0x5c1828,
    coreColor: 0xff9eb0,
    summary: 'Iconic dark molecular dust pillar silhouetted against the glowing crimson H-alpha wall of IC 434 in Orion.',
  },
  {
    id: 'rosette',
    catalogAliases: ['NGC 2237', 'NGC 2244', 'C49', 'ROSETTE'],
    name: 'NGC 2237 — Rosette Nebula',
    kind: 'planetary_ring',
    raDeg: 98.0,
    decDeg: 4.95,
    distLy: 5200,
    diameterLy: 130,
    primaryColor: 0xff547c,
    secondaryColor: 0xff9258,
    coreColor: 0xb8e6ff,
    summary: 'Vast rose-shaped H II emission wreath in Monoceros hollowed out at its center by radiation from the young NGC 2244 cluster.',
  },
  {
    id: 'veil',
    catalogAliases: ['NGC 6992', 'NGC 6960', 'C33', 'VEIL', 'CYGNUS LOOP'],
    name: 'NGC 6992 — Veil Nebula (Cygnus Loop)',
    kind: 'supernova',
    raDeg: 313.15,
    decDeg: 31.72,
    distLy: 2400,
    diameterLy: 110,
    primaryColor: 0x44e2ff,
    secondaryColor: 0xff4a6e,
    coreColor: 0xe2f8ff,
    summary: 'Delicate glowing filaments of ionized oxygen and hydrogen expanding from a massive supernova explosion ~10,000–20,000 years ago.',
  },
  {
    id: 'cats_eye',
    catalogAliases: ['NGC 6543', 'C6', 'CATS EYE'],
    name: "NGC 6543 — Cat's Eye Nebula",
    kind: 'planetary_helix',
    raDeg: 269.6392,
    decDeg: 66.6332,
    distLy: 3300,
    diameterLy: 3.0,
    primaryColor: 0x38f2d8,
    secondaryColor: 0xff5a8a,
    coreColor: 0xe6ffff,
    summary: 'One of the most structurally intricate planetary nebulae known, displaying concentric gas shells, knots, and high-speed jets.',
  },
  {
    id: 'tarantula',
    catalogAliases: ['NGC 2070', '30 DORADUS', 'TARANTULA', 'C103'],
    name: '30 Doradus — Tarantula Nebula (LMC)',
    kind: 'emission_nebula',
    raDeg: 84.6766,
    decDeg: -69.1009,
    distLy: 160000,
    diameterLy: 900,
    primaryColor: 0xff6296,
    secondaryColor: 0x5ad8ff,
    coreColor: 0xfff4ff,
    summary: 'Most energetic starburst complex in the entire Local Group (in the Large Magellanic Cloud), powered by monster star cluster R136.',
  },
];

const ALIAS_TO_ID = new Map<string, string>();
for (const spec of GALACTIC_DSO_3D_CATALOG) {
  ALIAS_TO_ID.set(spec.id.toUpperCase(), spec.id);
  for (const al of spec.catalogAliases) {
    ALIAS_TO_ID.set(al.toUpperCase(), spec.id);
  }
}

export function resolveGalacticDso3DId(catalogOrName: string): string | null {
  return ALIAS_TO_ID.get(catalogOrName.trim().toUpperCase()) ?? null;
}

function raDecDistLyToEqScene(raDeg: number, decDeg: number, distLy: number): THREE.Vector3 {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosD = Math.cos(dec);
  const r = distLy * SCENE_PER_LY;
  return new THREE.Vector3(
    r * cosD * Math.cos(ra),
    r * Math.sin(dec),
    -r * cosD * Math.sin(ra)
  );
}

function createRadialGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0.0, innerRgba);
  g.addColorStop(0.24, midRgba);
  g.addColorStop(0.62, 'rgba(120, 180, 255, 0.08)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createStarSparkTexture(): THREE.CanvasTexture | null {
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
  g.addColorStop(0.14, 'rgba(255,255,255,0.92)');
  g.addColorStop(0.38, 'rgba(210,235,255,0.30)');
  g.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seedInit: number): () => number {
  let s = seedInit >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------- SHARED VOLUMETRIC SHADERS (with full logarithmicDepthBuffer support!) ----------

const VOLUMETRIC_BOX_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vLocalPos;
  varying vec3 vLocalCam;
  void main() {
    vLocalPos = position;
    vLocalCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`;

/**
 * Raymarched Relativistic Black Hole (Sagittarius A*):
 * Event horizon shadow, gravitationally bent upper & lower photon-ring arcs,
 * swirling Doppler-beamed golden accretion plasma, and soft relativistic halo.
 */
function createBlackHoleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: VOLUMETRIC_BOX_VERT,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);

        // Intersect ray with bounding sphere r = 1.0
        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        vec3 pos = ro + rd * tNear;
        vec3 vel = rd;
        float rs = 0.16; // Event horizon radius in local unit box
        float dt = (tFar - tNear) / 68.0;

        vec3 accum = vec3(0.0);
        float alpha = 0.0;
        bool swallowed = false;

        for (int i = 0; i < 68; i++) {
          float r2 = dot(pos, pos);
          float r = sqrt(max(r2, 1e-5));
          if (r < rs) {
            swallowed = true;
            break;
          }
          if (r > 1.08 && dot(pos, vel) > 0.0) break;

          // Approximate Schwarzschild geodesic light bending: a ~ -1.5 * rs * |L|^2 / r^5 * pos
          vec3 L = cross(pos, vel);
          float L2 = dot(L, L);
          vec3 accel = -pos * (1.45 * rs * L2 / max(r2 * r2 * r, 1e-4));
          vel = normalize(vel + accel * dt);

          vec3 nextPos = pos + vel * dt;

          // Accretion disk crossing or volumetric sampling near equatorial plane (y = 0)
          float diskThick = 0.028 + 0.02 * r;
          float inDiskY = exp(-(pos.y * pos.y) / (diskThick * diskThick));
          float inDiskR = smoothstep(rs * 1.42, rs * 1.95, r) * smoothstep(0.92, 0.30, r);
          if (inDiskY * inDiskR > 0.005) {
            float ang = atan(pos.z, pos.x);
            // Keplerian differential swirl
            float swirl = ang + uTime * (1.4 / max(r, 0.18)) - r * 7.5;
            float rings = 0.55 + 0.45 * sin(r * 38.0 - uTime * 2.0);
            float turb = fbm(vec2(r * 9.0, swirl * 1.6));
            float density = inDiskY * inDiskR * (0.45 + 0.85 * turb) * (0.65 + 0.35 * rings);

            // Relativistic Doppler beaming (approaching side hotter & brighter)
            vec3 tangVel = normalize(vec3(-pos.z, 0.0, pos.x));
            float doppler = clamp(dot(tangVel, -rd), -1.0, 1.0);
            float beam = pow(1.0 + 0.42 * doppler, 2.2);

            float temp = smoothstep(0.85, rs * 1.6, r);
            vec3 hotCol = mix(vec3(1.0, 0.34, 0.08), vec3(1.0, 0.78, 0.36), temp);
            hotCol = mix(hotCol, vec3(1.0, 0.97, 0.90), smoothstep(0.55, 1.0, temp + doppler * 0.3));

            accum += hotCol * density * beam * dt * 5.8 * (1.0 - alpha);
            alpha = min(1.0, alpha + density * dt * 2.8);
          }

          // Sharp photon sphere glow right outside 1.5 * rs
          float photonBand = exp(-pow((r - rs * 1.52) / 0.032, 2.0));
          accum += vec3(1.0, 0.84, 0.52) * photonBand * dt * 1.35 * (1.0 - alpha);

          pos = nextPos;
        }

        if (swallowed) {
          // Pure black event horizon silhouette framed by accumulated foreground disk & photon ring
          alpha = 1.0;
        } else {
          alpha = clamp(alpha + length(accum) * 0.65, 0.0, 1.0);
        }

        // Tone-map fiery highlights cleanly
        vec3 col = 1.0 - exp(-accum * 1.35);
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
  });
}

/**
 * True 3D Volumetric Raymarched Planetary Nebula Shader:
 * Supports 3 physical morphologies:
 *   0 = Toroidal Ring / Barrel (M57 Ring Nebula)
 *   1 = Double Helical Ring (NGC 7293 Helix Nebula)
 *   2 = Bipolar Hourglass (M27 Dumbbell Nebula)
 */
function createPlanetaryNebulaMaterial(
  mode: 0 | 1 | 2,
  innerHex: number,
  outerHex: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMode: { value: mode },
      uInnerColor: { value: new THREE.Color(innerHex) },
      uOuterColor: { value: new THREE.Color(outerHex) },
      uTime: { value: 0 },
    },
    vertexShader: VOLUMETRIC_BOX_VERT,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uMode;
      uniform vec3 uInnerColor;
      uniform vec3 uOuterColor;
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.55;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.1 + vec3(1.7, -2.3, 0.9);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);

        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        const int STEPS = 44;
        float dt = (tFar - tNear) / float(STEPS);
        vec3 accum = vec3(0.0);
        float totalA = 0.0;

        for (int i = 0; i < STEPS; i++) {
          float t = tNear + (float(i) + 0.5) * dt;
          vec3 p = ro + rd * t;
          float r = length(p);
          if (r > 0.98) continue;

          float rho = length(p.xy);
          float z = p.z;
          float fil = fbm3(p * 4.8 + vec3(0.0, 0.0, uTime * 0.015));
          float fine = fbm3(p * 11.0);
          float density = 0.0;
          float ionGrad = 0.0;

          if (uMode < 0.5) {
            // M57 Ring Nebula: slightly prolate barrel torus with open poles + faint outer halo
            vec3 ps = vec3(p.x * 1.05, p.y * 1.22, p.z * 0.92);
            float rs = length(ps);
            float shell = exp(-pow((rs - 0.58) / 0.145, 2.0));
            // Open polar caps so face-on shows the classic dark-teal hollow ring!
            float polarPinch = smoothstep(0.08, 0.52, length(ps.xy));
            float innerFill = exp(-rs * rs * 5.2) * 0.34;
            density = (shell * (0.35 + 0.95 * polarPinch) * (0.45 + 0.95 * fil) + innerFill * (0.7 + 0.4 * fine));
            ionGrad = smoothstep(0.38, 0.72, rs + (fil - 0.5) * 0.14);
          } else if (uMode < 1.5) {
            // NGC 7293 Helix Nebula: twin tilted interwoven rings + radial cometary knots
            float ang = atan(p.y, p.x);
            float ring1 = exp(-pow((rho - 0.52) / 0.13, 2.0)) * exp(-pow((z - 0.10 * sin(ang)) / 0.19, 2.0));
            float ring2 = exp(-pow((rho - 0.68) / 0.11, 2.0)) * exp(-pow((z + 0.14 * cos(ang)) / 0.22, 2.0));
            float radialKnots = 0.55 + 0.45 * sin(ang * 26.0 + fil * 6.0);
            float coreGas = exp(-r * r * 6.5) * 0.42;
            density = (ring1 * 1.1 + ring2 * 0.85) * (0.4 + 0.8 * fil * radialKnots) + coreGas;
            ionGrad = smoothstep(0.32, 0.70, rho + (fil - 0.5) * 0.16);
          } else {
            // M27 Dumbbell Nebula: luminous bipolar hourglass + equatorial waist
            float waist = 0.28 + 0.48 * abs(z);
            float lobe = exp(-pow((rho - waist) / 0.22, 2.0)) * exp(-pow(z / 0.64, 4.0));
            float innerLobe = exp(-pow(rho / (waist + 0.08), 2.0)) * exp(-pow(z / 0.56, 2.0)) * 0.55;
            density = (lobe * (0.45 + 0.95 * fil) + innerLobe * (0.55 + 0.55 * fine));
            ionGrad = smoothstep(0.28, 0.68, r + (fil - 0.5) * 0.22);
          }

          // Smooth outer radial fade to guarantee zero bounding-sphere seam
          density *= smoothstep(0.98, 0.72, r);
          if (density > 0.002) {
            vec3 midCol = mix(uInnerColor, vec3(1.0, 0.82, 0.45), 0.45);
            vec3 col = mix(uInnerColor, midCol, smoothstep(0.18, 0.58, ionGrad));
            col = mix(col, uOuterColor, smoothstep(0.52, 0.92, ionGrad));
            float stepA = density * dt * 2.4;
            accum += col * stepA * (1.0 - totalA * 0.55);
            totalA = min(1.0, totalA + stepA * 0.75);
          }
        }

        vec3 finalCol = 1.0 - exp(-accum * 1.5);
        float outA = clamp(max(totalA, length(finalCol) * 0.75), 0.0, 1.0);
        if (outA < 0.006) discard;
        gl_FragColor = vec4(finalCol, outA);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

/**
 * Volumetric 3D Diffuse Emission Nebula / Supernova Remnant core shader:
 * Combines 3D raymarched ionized gas + dark dust absorption pockets so even without
 * textures (M8 Lagoon, NGC 3372 Carina) or from extreme side angles on M42/M1/M16,
 * the nebula feels genuinely deep and 3-dimensional!
 */
function createDiffuseNebulaVolumeMaterial(
  primaryHex: number,
  secondaryHex: number,
  coreHex: number,
  seedOffset: number,
  isSupernova: boolean
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPrimary: { value: new THREE.Color(primaryHex) },
      uSecondary: { value: new THREE.Color(secondaryHex) },
      uCore: { value: new THREE.Color(coreHex) },
      uSeed: { value: seedOffset },
      uIsSnr: { value: isSupernova ? 1.0 : 0.0 },
    },
    vertexShader: VOLUMETRIC_BOX_VERT,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uCore;
      uniform float uSeed;
      uniform float uIsSnr;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.07 + vec3(2.1, -1.7, 1.3);
          a *= 0.49;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);
        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        const int STEPS = 36;
        float dt = (tFar - tNear) / float(STEPS);
        vec3 accum = vec3(0.0);
        float totalA = 0.0;
        vec3 seedVec = vec3(uSeed * 3.1, uSeed * 1.7, -uSeed * 2.3);

        for (int i = 0; i < STEPS; i++) {
          float t = tNear + (float(i) + 0.5) * dt;
          vec3 p = ro + rd * t;
          float r = length(p);
          if (r > 0.98) continue;

          float n1 = fbm3(p * 3.4 + seedVec);
          float n2 = fbm3(p * 7.2 - seedVec * 0.5);
          float radial = smoothstep(0.96, 0.12, r);
          float density = 0.0;
          vec3 col = uPrimary;

          if (uIsSnr > 0.5) {
            // Supernova remnant: filamentary web shell + blue synchrotron interior
            float filWeb = pow(1.0 - abs(n2 * 2.0 - 1.0), 3.0);
            float shell = exp(-pow((r - 0.58) / 0.24, 2.0));
            float synch = exp(-r * r * 4.2) * (0.65 + 0.55 * n1);
            density = shell * filWeb * 1.45 + synch * 0.65;
            col = mix(uSecondary, uPrimary, smoothstep(0.28, 0.72, r + (filWeb - 0.4) * 0.4));
            col = mix(col, uCore, synch * 0.55);
          } else {
            // Sculpted billowing H-II cloud with dark dust veins & hot illuminated core
            float cloud = smoothstep(0.32, 0.78, n1 * 0.72 + n2 * 0.42) * radial;
            float darkDust = smoothstep(0.58, 0.80, fbm3(p * 4.5 + seedVec + vec3(4.2)));
            float coreGlow = exp(-r * r * 5.5) * (0.6 + 0.5 * n2);
            density = (cloud * (1.0 - darkDust * 0.65) + coreGlow * 0.55) * radial;
            col = mix(uPrimary, uSecondary, smoothstep(0.35, 0.75, n2));
            col = mix(col, uCore, clamp(coreGlow * 0.9, 0.0, 1.0));
          }

          if (density > 0.003) {
            float stepA = density * dt * 1.9;
            accum += col * stepA * (1.0 - totalA * 0.45);
            totalA = min(1.0, totalA + stepA * 0.7);
          }
        }

        vec3 finalCol = 1.0 - exp(-accum * 1.3);
        float outA = clamp(max(totalA, length(finalCol) * 0.65), 0.0, 1.0);
        if (outA < 0.005) discard;
        gl_FragColor = vec4(finalCol, outA * 0.85);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

/**
 * Multi-angle Hubble/ESO photograph slice shader: gently fades when viewed edge-on
 * so crossed 3D Hubble image slices never show sharp flat card edges!
 */
function createNebulaPhotoSliceMaterial(texture: THREE.Texture, opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vUv = uv;
        vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        vFacing = abs(dot(worldNormal, viewDir));
        gl_Position = projectionMatrix * viewMatrix * worldPos;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        // Smooth grazing-angle fade prevents thin razor-edge artifacts during 360° orbit
        float angleFade = smoothstep(0.08, 0.45, vFacing);
        float a = tex.a * uOpacity * angleFade;
        if (a < 0.004) discard;
        gl_FragColor = vec4(tex.rgb * a, a);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

function buildStarCloudPoints(
  count: number,
  radius: number,
  seed: number,
  mode: 'globular' | 'open' | 'trapezium' | 'double',
  primaryHex: number,
  secondaryHex: number,
  sparkTex: THREE.CanvasTexture | null
): THREE.Points {
  const rand = seededRand(seed);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const cWhite = new THREE.Color(0xffffff);
  const tmpC = new THREE.Color();

  for (let i = 0; i < count; i++) {
    let x = 0,
      y = 0,
      z = 0;
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const sinT = Math.sqrt(Math.max(0, 1 - u * u));

    if (mode === 'globular') {
      // King-like dense core + extended spherical halo
      const t = rand();
      const r = radius * (t < 0.45 ? Math.pow(rand(), 1.9) * 0.34 : 0.25 + Math.pow(rand(), 1.4) * 0.75);
      x = r * sinT * Math.cos(phi);
      y = r * sinT * Math.sin(phi);
      z = r * u;
    } else if (mode === 'double') {
      const side = i % 2 === 0 ? -0.34 * radius : 0.34 * radius;
      const r = radius * 0.46 * Math.pow(rand(), 1.35);
      x = side + r * sinT * Math.cos(phi);
      y = (i % 2 === 0 ? 0.05 : -0.05) * radius + r * sinT * Math.sin(phi);
      z = r * u;
    } else if (mode === 'trapezium') {
      const r = radius * (i < 6 ? 0.06 + rand() * 0.08 : Math.pow(rand(), 1.45) * 0.62);
      x = r * sinT * Math.cos(phi);
      y = r * sinT * Math.sin(phi);
      z = r * u;
    } else {
      // Open cluster (Pleiades): bright inner Seven Sisters + broader 3D cluster
      const r = radius * (i < 10 ? 0.08 + rand() * 0.32 : Math.pow(rand(), 1.15) * 0.88);
      x = r * sinT * Math.cos(phi);
      y = r * sinT * Math.sin(phi);
      z = r * u;
    }

    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;

    const mixT = rand();
    if (mixT < 0.14) {
      tmpC.copy(c2);
    } else if (mixT < 0.45) {
      tmpC.copy(cWhite);
    } else {
      tmpC.copy(c1).lerp(cWhite, rand() * 0.45);
    }
    const bright = i < 10 && (mode === 'open' || mode === 'trapezium') ? 1.0 : 0.45 + 0.55 * Math.pow(rand(), 1.4);
    col[i * 3] = tmpC.r * bright;
    col[i * 3 + 1] = tmpC.g * bright;
    col[i * 3 + 2] = tmpC.b * bright;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: mode === 'globular' ? 3.2 : 4.2,
    sizeAttenuation: false,
    vertexColors: true,
    map: sparkTex ?? undefined,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

interface BuiltDsoNode {
  spec: GalacticDsoSpec;
  group: THREE.Group;
  timeUniforms: Array<{ value: number }>;
  orbiters?: Array<{ mesh: THREE.Object3D; a: number; b: number; speed: number; phase: number; tiltX: number; tiltZ: number }>;
  rotators?: Array<{ obj: THREE.Object3D; speedX: number; speedY: number; speedZ: number }>;
  pulsarSprite?: THREE.Sprite;
}

let activeGalacticDsoController: GalacticDeepSky3DController | null = null;

export function flyToGalacticDso3D(
  dsoIdOrAlias: string,
  controls: OriginAwareControls
): boolean {
  const id = resolveGalacticDso3DId(dsoIdOrAlias);
  if (!id || !activeGalacticDsoController) return false;
  return activeGalacticDsoController.flyTo(id, controls);
}

export class GalacticDeepSky3DController {
  private readonly root: THREE.Group;
  private readonly texLoader = new THREE.TextureLoader();
  private readonly sparkTex: THREE.CanvasTexture | null;
  private readonly softGlowTex: THREE.CanvasTexture | null;
  private readonly eqPositions = new Map<string, THREE.Vector3>();
  private readonly builtCache = new Map<string, BuiltDsoNode>();
  private activeId: string | null = null;
  private pinnedId: string | null = null;
  private elapsedSec = 0;

  constructor(scene: THREE.Scene) {
    activeGalacticDsoController = this;
    this.root = new THREE.Group();
    this.root.name = 'GalacticDeepSky3DGroup';
    this.root.visible = false;
    scene.add(this.root);

    this.sparkTex = createStarSparkTexture();
    this.softGlowTex = createRadialGlowTexture('rgba(255,255,255,0.95)', 'rgba(180,225,255,0.42)');

    for (const spec of GALACTIC_DSO_3D_CATALOG) {
      this.eqPositions.set(spec.id, raDecDistLyToEqScene(spec.raDeg, spec.decDeg, spec.distLy));
    }
  }

  private getVirtualPos(spec: GalacticDsoSpec): THREE.Vector3 {
    const eq = this.eqPositions.get(spec.id) ?? new THREE.Vector3();
    const out = eq.clone();
    if (config.referencePlane === 'Ecliptic') {
      out.applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0));
    }
    return out;
  }

  public isActive(): boolean {
    return this.root.visible && this.activeId !== null;
  }

  public flyTo(id: string, controls: OriginAwareControls): boolean {
    const spec = GALACTIC_DSO_3D_CATALOG.find((s) => s.id === id);
    if (!spec) return false;

    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }

    this.pinnedId = spec.id;
    const targetVirtual = this.getVirtualPos(spec);
    const distMult =
      spec.kind === 'pulsar'
        ? 2.25
        : spec.kind === 'blackhole'
          ? 1.75
          : spec.kind === 'binary_system'
            ? 1.85
            : 1.45;
    const viewDist = spec.diameterLy * SCENE_PER_LY * distMult;
    const viewDir =
      spec.kind === 'blackhole'
        ? new THREE.Vector3(0.15, 0.24, 0.96).normalize()
        : spec.kind === 'planetary_ring' || spec.kind === 'planetary_helix'
          ? new THREE.Vector3(0.28, 0.22, 0.93).normalize()
          : new THREE.Vector3(0.32, 0.24, 0.91).normalize();

    const camPos = targetVirtual.clone().addScaledVector(viewDir, viewDist);
    controls.resetMomentum?.();
    // Reset tracked Sun<->SgrA* pivot BEFORE teleport so jumping from an extragalactic galaxy
    // (where pivot sat at Sgr A*) never shifts the nebula camera by -26,670 ly on the next frame!
    controls.syncGalacticPivot?.(new THREE.Vector3(0, 0, 0));
    controls.setVirtualTarget?.(targetVirtual);
    controls.setVirtualPosition?.(camPos);

    showFocusNotification(
      `${spec.name} (${spec.distLy.toLocaleString('en-US')} ly)`
    );
    return true;
  }

  private getOrBuildNode(spec: GalacticDsoSpec): BuiltDsoNode {
    const existing = this.builtCache.get(spec.id);
    if (existing) return existing;

    const group = new THREE.Group();
    group.name = `GalacticDSO_${spec.id}`;
    const timeUniforms: Array<{ value: number }> = [];
    const node: BuiltDsoNode = { spec, group, timeUniforms };

    // All internal geometry is normalized to radius ~1.0 (scaled dynamically to render-space diameter)
    const boxGeo = new THREE.BoxGeometry(2.0, 2.0, 2.0);
    const seed = Array.from(spec.id).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 1337);

    if (spec.kind === 'blackhole') {
      const bhMat = createBlackHoleMaterial();
      timeUniforms.push(bhMat.uniforms.uTime);
      const bhMesh = new THREE.Mesh(boxGeo, bhMat);
      bhMesh.frustumCulled = false;
      group.add(bhMesh);

      const rand = seededRand(seed);
      const orbiters: BuiltDsoNode['orbiters'] = [];

      // Relativistic bipolar jets with soft longitudinal & radial fade for active X-ray binary / microquasar black holes
      if (spec.id === 'cygnus_x1' || spec.id === 'v404_cyg') {
        const jetGeo = new THREE.ConeGeometry(0.14, 2.5, 24, 1, true);
        const jetMat = new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(spec.id === 'v404_cyg' ? 0x84e0ff : 0x56b8ff) },
          },
          vertexShader: /* glsl */ `
            #include <common>
            #include <logdepthbuf_pars_vertex>
            varying vec2 vUv;
            varying float vEdge;
            void main() {
              vUv = uv;
              vec3 vn = normalize(normalMatrix * normal);
              vec3 vv = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
              vEdge = pow(abs(dot(vn, vv)), 1.6);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              #include <logdepthbuf_vertex>
            }
          `,
          fragmentShader: /* glsl */ `
            #include <logdepthbuf_pars_fragment>
            uniform vec3 uColor;
            varying vec2 vUv;
            varying float vEdge;
            void main() {
              #include <logdepthbuf_fragment>
              float fadeTip = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
              float a = fadeTip * vEdge * 0.55;
              if (a < 0.005) discard;
              gl_FragColor = vec4(uColor, a);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        });
        const jetTop = new THREE.Mesh(jetGeo, jetMat);
        jetTop.position.y = 1.25;
        jetTop.rotation.x = Math.PI;
        group.add(jetTop);
        const jetBot = new THREE.Mesh(jetGeo, jetMat);
        jetBot.position.y = -1.25;
        group.add(jetBot);
      }

      if (spec.id === 'sgr_a') {
        // Orbiting S-stars (S2, S1, S38, S55, etc.) around Sgr A*!
        for (let i = 0; i < 14; i++) {
          const a = 0.65 + rand() * 0.85;
          const b = a * (0.45 + rand() * 0.42);
          const tiltX = (rand() - 0.5) * 2.4;
          const tiltZ = (rand() - 0.5) * 2.4;
          const speed = 0.35 + rand() * 0.85;
          const phase = rand() * Math.PI * 2;

          const pts: THREE.Vector3[] = [];
          const qTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, 0, tiltZ));
          for (let s = 0; s <= 48; s++) {
            const th = (s / 48) * Math.PI * 2;
            pts.push(new THREE.Vector3(Math.cos(th) * a, 0, Math.sin(th) * b).applyQuaternion(qTilt));
          }
          const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
          const orbitLine = new THREE.Line(
            orbitGeo,
            new THREE.LineBasicMaterial({
              color: i === 0 ? 0x99d8ff : 0x5588bb,
              transparent: true,
              opacity: i === 0 ? 0.35 : 0.14,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          group.add(orbitLine);

          const starSpr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.sparkTex ?? undefined,
              color: i % 3 === 0 ? 0x9fd2ff : 0xfff2d6,
              transparent: true,
              opacity: 0.95,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          starSpr.scale.setScalar(i === 0 ? 0.095 : 0.055 + rand() * 0.03);
          group.add(starSpr);
          orbiters.push({ mesh: starSpr, a, b, speed, phase, tiltX, tiltZ });
        }
      } else {
        // Stellar binary companion star orbiting Cygnus X-1 / Gaia BH1 / Gaia BH3 / V404 Cygni
        const compColor =
          spec.id === 'cygnus_x1' ? 0x76c8ff : spec.id === 'gaia_bh1' ? 0xffe49c : 0xffb86c;
        const compR = spec.id === 'cygnus_x1' ? 0.14 : 0.11;
        const compMesh = new THREE.Mesh(
          new THREE.SphereGeometry(compR, 24, 24),
          new THREE.MeshBasicMaterial({ color: compColor })
        );
        if (this.softGlowTex) {
          const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.softGlowTex,
              color: compColor,
              transparent: true,
              opacity: 0.78,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          halo.scale.setScalar(compR * 5.2);
          compMesh.add(halo);
        }
        group.add(compMesh);
        orbiters.push({ mesh: compMesh, a: 1.45, b: 1.2, speed: 0.55, phase: 0.4, tiltX: 0.18, tiltZ: 0.08 });
      }
      node.orbiters = orbiters;
    } else if (spec.kind === 'pulsar') {
      // Blazing neutron star / magnetar core + sweeping tilted lighthouse beams + dipole field lines
      const coreMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 24, 24),
        new THREE.MeshBasicMaterial({ color: spec.coreColor })
      );
      group.add(coreMesh);
      if (this.softGlowTex) {
        const coreGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.softGlowTex,
            color: spec.primaryColor,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        coreGlow.scale.setScalar(0.68);
        group.add(coreGlow);
        node.pulsarSprite = coreGlow;
      }

      const rotorGroup = new THREE.Group();
      const magGroup = new THREE.Group();
      magGroup.rotation.z = 0.66;
      rotorGroup.add(magGroup);

      const coneGeo = new THREE.ConeGeometry(0.36, 2.3, 28, 1, true);
      const coneMat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(spec.primaryColor) },
          uCoreColor: { value: new THREE.Color(spec.coreColor) },
        },
        vertexShader: /* glsl */ `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 vUv;
          varying float vEdge;
          void main() {
            vUv = uv;
            vec3 vn = normalize(normalMatrix * normal);
            vec3 vv = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
            vEdge = pow(abs(dot(vn, vv)), 1.75);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          #include <logdepthbuf_pars_fragment>
          uniform vec3 uColor;
          uniform vec3 uCoreColor;
          varying vec2 vUv;
          varying float vEdge;
          void main() {
            #include <logdepthbuf_fragment>
            // Cone apex is vUv.y = 1.0 (near neutron star), wide rim is vUv.y = 0.0 -> fade smoothly to 0!
            float along = pow(clamp(vUv.y, 0.0, 1.0), 1.45) * smoothstep(0.0, 0.32, vUv.y);
            vec3 col = mix(uColor, uCoreColor, smoothstep(0.55, 1.0, vUv.y) * 0.7);
            float a = along * vEdge * 0.72;
            if (a < 0.005) discard;
            gl_FragColor = vec4(col, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const coneTop = new THREE.Mesh(coneGeo, coneMat);
      coneTop.position.y = 1.15;
      coneTop.rotation.x = Math.PI;
      magGroup.add(coneTop);
      const coneBot = new THREE.Mesh(coneGeo, coneMat);
      coneBot.position.y = -1.15;
      magGroup.add(coneBot);

      const loopCount = spec.id === 'sgr_1806_20' ? 16 : 10;
      for (let i = 0; i < loopCount; i++) {
        const az = (i / loopCount) * Math.PI * 2;
        const pts: THREE.Vector3[] = [];
        const rMax = spec.id === 'sgr_1806_20' ? 0.95 : 0.78;
        for (let s = 0; s <= 40; s++) {
          const theta = (s / 40) * Math.PI;
          const r = rMax * Math.sin(theta) * Math.sin(theta);
          const twist = spec.id === 'sgr_1806_20' ? Math.cos(theta) * 0.65 : 0;
          pts.push(
            new THREE.Vector3(
              r * Math.sin(theta) * Math.cos(az + twist),
              r * Math.cos(theta),
              r * Math.sin(theta) * Math.sin(az + twist)
            )
          );
        }
        const loopLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({
            color: i % 2 === 0 ? spec.secondaryColor : spec.primaryColor,
            transparent: true,
            opacity: spec.id === 'sgr_1806_20' ? 0.62 : 0.38,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        magGroup.add(loopLine);
      }

      group.add(rotorGroup);
      const spinSpeed = spec.id === 'crab_pulsar' ? 4.8 : spec.id === 'vela_pulsar' ? 2.6 : 1.4;
      node.rotators = [{ obj: rotorGroup, speedX: 0, speedY: spinSpeed, speedZ: 0 }];
    } else if (spec.kind === 'binary_system') {
      const orbiters: BuiltDsoNode['orbiters'] = [];
      const makeStar = (r: number, colHex: number, glowScale: number) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(r, 24, 24),
          new THREE.MeshBasicMaterial({ color: colHex })
        );
        if (this.softGlowTex) {
          const spr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.softGlowTex,
              color: colHex,
              transparent: true,
              opacity: 0.88,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          spr.scale.setScalar(r * glowScale);
          m.add(spr);
        }
        return m;
      };
      const addOrbitTrace = (a: number, b: number, colHex: number) => {
        const pts: THREE.Vector3[] = [];
        for (let s = 0; s <= 64; s++) {
          const th = (s / 64) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(th) * a, 0, Math.sin(th) * b));
        }
        group.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(pts),
            new THREE.LineBasicMaterial({
              color: colHex,
              transparent: true,
              opacity: 0.28,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          )
        );
      };

      const starA = makeStar(spec.id === 'sirius_ab' ? 0.24 : 0.2, spec.primaryColor, 5.2);
      const starB = makeStar(spec.id === 'sirius_ab' ? 0.065 : 0.15, spec.secondaryColor, 5.0);
      group.add(starA, starB);
      addOrbitTrace(0.45, 0.38, spec.primaryColor);
      addOrbitTrace(0.75, 0.63, spec.secondaryColor);
      orbiters.push(
        { mesh: starA, a: 0.45, b: 0.38, speed: 0.55, phase: 0, tiltX: 0, tiltZ: 0 },
        { mesh: starB, a: 0.75, b: 0.63, speed: 0.55, phase: Math.PI, tiltX: 0, tiltZ: 0 }
      );
      if (spec.id === 'alpha_centauri') {
        const prox = makeStar(0.06, spec.coreColor, 5.8);
        group.add(prox);
        addOrbitTrace(1.38, 1.32, 0xff5a3c);
        orbiters.push({ mesh: prox, a: 1.38, b: 1.32, speed: 0.14, phase: 1.1, tiltX: 0.22, tiltZ: 0.12 });
      }
      node.orbiters = orbiters;
    } else if (spec.kind === 'hypergiant') {
      const hgMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCol1: { value: new THREE.Color(spec.primaryColor) },
          uCol2: { value: new THREE.Color(spec.secondaryColor) },
          uCore: { value: new THREE.Color(spec.coreColor) },
        },
        vertexShader: /* glsl */ `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vPos;
          varying vec3 vNorm;
          varying vec3 vView;
          void main() {
            vPos = normalize(position);
            vNorm = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          #include <logdepthbuf_pars_fragment>
          uniform float uTime;
          uniform vec3 uCol1;
          uniform vec3 uCol2;
          uniform vec3 uCore;
          varying vec3 vPos;
          varying vec3 vNorm;
          varying vec3 vView;
          void main() {
            #include <logdepthbuf_fragment>
            float n1 = sin(vPos.x * 7.5 + uTime * 0.45) * cos(vPos.y * 6.8 - uTime * 0.35) * sin(vPos.z * 7.2 + uTime * 0.28);
            float n2 = cos(vPos.x * 16.0 - vPos.z * 14.0 + uTime * 0.7) * 0.5;
            float cell = clamp(0.5 + 0.42 * n1 + 0.22 * n2, 0.0, 1.0);
            float limb = pow(clamp(dot(vNorm, vView), 0.0, 1.0), 0.55);
            vec3 col = mix(uCol1 * 0.45, uCol2, cell);
            col = mix(col, uCore, smoothstep(0.65, 1.0, cell) * limb);
            col *= 0.45 + 0.75 * limb;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      timeUniforms.push(hgMat.uniforms.uTime);
      const starMesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 48, 48), hgMat);
      group.add(starMesh);
      if (this.softGlowTex) {
        const dustShell = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.softGlowTex,
            color: spec.primaryColor,
            transparent: true,
            opacity: 0.62,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        dustShell.scale.setScalar(2.6);
        group.add(dustShell);
      }
      node.rotators = [{ obj: starMesh, speedX: 0, speedY: 0.08, speedZ: 0 }];
    } else if (spec.kind === 'pinwheel_wr') {
      const spiralGroup = new THREE.Group();
      const count = 2400;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const rand = seededRand(seed);
      const cHot = new THREE.Color(spec.coreColor);
      const cMid = new THREE.Color(spec.primaryColor);
      const cOuter = new THREE.Color(spec.secondaryColor);
      const tmpC = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const theta = t * Math.PI * 5.2;
        const r = 0.08 + t * 0.96 + (rand() - 0.5) * (0.04 + t * 0.14);
        const y = (rand() - 0.5) * (0.04 + t * 0.18);
        pos[i * 3] = Math.cos(theta) * r;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = Math.sin(theta) * r;
        tmpC.copy(cHot).lerp(cMid, Math.min(1, t * 1.6)).lerp(cOuter, Math.max(0, t * 1.4 - 0.4));
        const b = 1.0 - t * 0.62;
        col[i * 3] = tmpC.r * b;
        col[i * 3 + 1] = tmpC.g * b;
        col[i * 3 + 2] = tmpC.b * b;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pMat = new THREE.PointsMaterial({
        size: 5.5,
        sizeAttenuation: false,
        vertexColors: true,
        map: this.softGlowTex ?? undefined,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      spiralGroup.add(new THREE.Points(pGeo, pMat));
      if (this.sparkTex) {
        const core = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sparkTex,
            color: 0xffffff,
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        core.scale.setScalar(0.28);
        spiralGroup.add(core);
      }
      group.add(spiralGroup);
      node.rotators = [{ obj: spiralGroup, speedX: 0, speedY: 0.45, speedZ: 0 }];
    } else if (spec.kind === 'homunculus') {
      const mat = createPlanetaryNebulaMaterial(2, spec.primaryColor, spec.secondaryColor);
      timeUniforms.push(mat.uniforms.uTime);
      const volMesh = new THREE.Mesh(boxGeo, mat);
      volMesh.rotation.z = 0.55;
      volMesh.frustumCulled = false;
      group.add(volMesh);

      const skirtGeo = new THREE.RingGeometry(0.16, 0.72, 48);
      const skirtMat = new THREE.MeshBasicMaterial({
        color: spec.secondaryColor,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const skirt = new THREE.Mesh(skirtGeo, skirtMat);
      skirt.rotation.x = Math.PI / 2;
      skirt.rotation.y = 0.55;
      group.add(skirt);

      if (this.sparkTex) {
        const core = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sparkTex,
            color: spec.coreColor,
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        core.scale.setScalar(0.32);
        group.add(core);
      }
    } else if (
      spec.kind === 'planetary_ring' ||
      spec.kind === 'planetary_helix' ||
      spec.kind === 'planetary_dumbbell'
    ) {
      const mode: 0 | 1 | 2 =
        spec.kind === 'planetary_ring' ? 0 : spec.kind === 'planetary_helix' ? 1 : 2;
      const mat = createPlanetaryNebulaMaterial(mode, spec.primaryColor, spec.secondaryColor);
      timeUniforms.push(mat.uniforms.uTime);
      const volMesh = new THREE.Mesh(boxGeo, mat);
      volMesh.frustumCulled = false;
      group.add(volMesh);

      // Blazing hot central White Dwarf star
      if (this.sparkTex) {
        const wd = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sparkTex,
            color: spec.coreColor,
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        wd.scale.setScalar(0.14);
        group.add(wd);
      }

      // Faint background & embedded foreground stars for 3D depth parallax
      group.add(buildStarCloudPoints(90, 1.35, seed + 17, 'open', 0xd8ecff, 0xffe4b8, this.sparkTex));
    } else if (spec.kind === 'emission_nebula' || spec.kind === 'supernova') {
      const isSnr = spec.kind === 'supernova';
      // 1. True 3D volumetric gas cloud base (ensures full 360° 3D thickness from EVERY angle!)
      const volMat = createDiffuseNebulaVolumeMaterial(
        spec.primaryColor,
        spec.secondaryColor,
        spec.coreColor,
        (seed % 97) * 0.13,
        isSnr
      );
      const volMesh = new THREE.Mesh(boxGeo, volMat);
      volMesh.frustumCulled = false;
      group.add(volMesh);

      // 2. Real NASA/ESA/Hubble photo slices layered in 3D depth with grazing-angle fade!
      if (spec.textureFile) {
        const url = `${import.meta.env.BASE_URL}assets/dso/${spec.textureFile}`;
        this.texLoader.load(url, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          const planeGeo = new THREE.PlaneGeometry(1.85, 1.85);
          const orientations: Array<[number, number, number, number, number]> = [
            // [rx, ry, rz, zOffset, opacity]
            [0, 0, 0, 0.0, 0.88],
            [0.12, Math.PI * 0.34, 0.22, 0.08, 0.52],
            [-0.18, -Math.PI * 0.34, -0.15, -0.08, 0.52],
            [Math.PI * 0.44, 0.18, 0.3, 0.0, 0.38],
          ];
          for (const [rx, ry, rz, zOff, op] of orientations) {
            const slice = new THREE.Mesh(planeGeo, createNebulaPhotoSliceMaterial(tex, op));
            slice.rotation.set(rx, ry, rz);
            slice.position.z = zOff;
            slice.frustumCulled = false;
            group.add(slice);
          }
        });
      }

      // 3. Embedded 3D star cluster (Trapezium for M42, NGC 6611 for M16, NGC 6530 for M8) OR Crab Pulsar
      if (isSnr) {
        if (this.sparkTex) {
          const pulsar = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.sparkTex,
              color: 0xd0f4ff,
              transparent: true,
              opacity: 1.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          pulsar.scale.setScalar(0.16);
          group.add(pulsar);
          node.pulsarSprite = pulsar;
        }
        group.add(buildStarCloudPoints(75, 1.35, seed + 5, 'open', 0xd6ecff, 0xffd2a8, this.sparkTex));
      } else {
        const starCount = spec.id === 'm42' ? 220 : spec.id === 'ngc3372' ? 320 : 180;
        group.add(
          buildStarCloudPoints(
            starCount,
            0.85,
            seed + 29,
            'trapezium',
            0xbce0ff,
            0xffe6b8,
            this.sparkTex
          )
        );
        // Blazing Trapezium / Eta Carinae central stars with crisp glow halos
        if (this.sparkTex) {
          const rand = seededRand(seed + 101);
          const coreStars = spec.id === 'm42' ? 6 : 4;
          for (let i = 0; i < coreStars; i++) {
            const s = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: this.sparkTex,
                color: spec.id === 'ngc3372' && i === 0 ? 0xffd580 : 0xcce8ff,
                transparent: true,
                opacity: 0.96,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
              })
            );
            s.position.set(
              (rand() - 0.5) * 0.18,
              (rand() - 0.5) * 0.18,
              (rand() - 0.5) * 0.18
            );
            s.scale.setScalar(i === 0 ? 0.22 : 0.12 + rand() * 0.06);
            group.add(s);
          }
        }
      }
    } else if (spec.kind === 'open_cluster' || spec.kind === 'double_cluster') {
      const isDouble = spec.kind === 'double_cluster';
      // Pleiades wispy 3D blue reflection nebulosity around the Seven Sisters!
      if (spec.id === 'm45') {
        const refMat = createDiffuseNebulaVolumeMaterial(
          0x4ca8ff,
          0x8ed4ff,
          0xe6f4ff,
          4.2,
          false
        );
        const refVol = new THREE.Mesh(boxGeo, refMat);
        refVol.scale.setScalar(0.88);
        refVol.frustumCulled = false;
        group.add(refVol);
      }

      group.add(
        buildStarCloudPoints(
          isDouble ? 900 : 360,
          0.95,
          seed + 7,
          isDouble ? 'double' : 'open',
          spec.primaryColor,
          spec.secondaryColor,
          this.sparkTex
        )
      );

      // Named luminous hero stars (Seven Sisters for M45, twin supergiant cores for Double Cluster)
      if (this.sparkTex) {
        const rand = seededRand(seed + 41);
        const heroCount = isDouble ? 16 : 9;
        for (let i = 0; i < heroCount; i++) {
          const isRedSupergiant = isDouble && i % 4 === 0;
          const spr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.sparkTex,
              color: isRedSupergiant ? 0xff9258 : 0xbce2ff,
              transparent: true,
              opacity: 1.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          if (isDouble) {
            const side = i % 2 === 0 ? -0.34 : 0.34;
            spr.position.set(
              side + (rand() - 0.5) * 0.32,
              (rand() - 0.5) * 0.32,
              (rand() - 0.5) * 0.32
            );
          } else {
            // Classic Seven Sisters dipper-like 3D constellation geometry
            const ang = (i / heroCount) * Math.PI * 2 + 0.4;
            const rr = 0.14 + (i % 3) * 0.14 + rand() * 0.08;
            spr.position.set(
              Math.cos(ang) * rr,
              Math.sin(ang) * rr * 0.72,
              (rand() - 0.5) * 0.28
            );
          }
          spr.scale.setScalar(0.14 + rand() * 0.08);
          group.add(spr);
        }
      }
    } else if (spec.kind === 'globular_cluster') {
      const starCount = spec.id === 'omega_cen' ? 4500 : 3400;
      group.add(
        buildStarCloudPoints(
          starCount,
          0.95,
          seed + 53,
          'globular',
          spec.primaryColor,
          spec.secondaryColor,
          this.sparkTex
        )
      );
      // Warm unresolved integrated-light core glow
      if (this.softGlowTex) {
        const coreGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.softGlowTex,
            color: spec.coreColor,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        coreGlow.scale.setScalar(0.85);
        group.add(coreGlow);
      }
    }

    this.builtCache.set(spec.id, node);
    return node;
  }

  public update(
    virtualCamPos: THREE.Vector3,
    universeRotation: THREE.Euler,
    deltaSec: number
  ): void {
    this.elapsedSec += Math.min(deltaSec, 0.1);

    // Quick exit when deep inside the Solar System (< 1.5 ly from Sun -> 0 cost! Allows Alpha Centauri 4.37 ly!)
    const camDistLy = virtualCamPos.length() / SCENE_PER_LY;
    if (camDistLy < 1.5) {
      if (this.root.visible) this.root.visible = false;
      this.pinnedId = null;
      return;
    }

    // Find closest Galactic 3D DSO within activation radius — always honoring a pinned Go-To target
    // first so nested objects (like Crab Pulsar inside M1 Crab Nebula!) never get shadowed by their parent!
    let bestSpec: GalacticDsoSpec | null = null;
    let bestDistScene = Infinity;
    let bestVirtualPos: THREE.Vector3 | null = null;

    if (this.pinnedId) {
      const pinnedSpec = GALACTIC_DSO_3D_CATALOG.find((s) => s.id === this.pinnedId) ?? null;
      if (pinnedSpec) {
        const pPos = this.getVirtualPos(pinnedSpec);
        const pDist = virtualCamPos.distanceTo(pPos);
        const pAct = Math.max(pinnedSpec.diameterLy * 28, 35) * SCENE_PER_LY;
        if (pDist < pAct) {
          bestSpec = pinnedSpec;
          bestDistScene = pDist;
          bestVirtualPos = pPos;
        }
      }
    }

    if (!bestSpec) {
      for (const spec of GALACTIC_DSO_3D_CATALOG) {
        const vPos = this.getVirtualPos(spec);
        const dist = virtualCamPos.distanceTo(vPos);
        const activationRadius = Math.max(spec.diameterLy * 28, 35) * SCENE_PER_LY;
        if (dist < activationRadius && dist < bestDistScene) {
          bestDistScene = dist;
          bestSpec = spec;
          bestVirtualPos = vPos;
        }
      }
    }

    if (!bestSpec || !bestVirtualPos) {
      // Clear pin if user flew far away
      this.pinnedId = null;
      if (this.root.visible) this.root.visible = false;
      return;
    }

    if (this.activeId !== bestSpec.id) {
      // Swap active child cleanly
      while (this.root.children.length > 0) {
        this.root.remove(this.root.children[0]);
      }
      const node = this.getOrBuildNode(bestSpec);
      this.root.add(node.group);
      this.activeId = bestSpec.id;
    }

    const node = this.builtCache.get(bestSpec.id);
    if (!node) return;

    this.root.visible = true;

    // Position in Float64 camera-relative coordinates!
    // Normalize render scale so the object spans ~24 units around camera (completely free of near/far precision limits!)
    const realRadiusScene = (bestSpec.diameterLy * 0.5) * SCENE_PER_LY;
    const RENDER_RADIUS = 16.0;
    const scaleToRender = RENDER_RADIUS / Math.max(realRadiusScene, 1e-6);

    const dx = (bestVirtualPos.x - virtualCamPos.x) * scaleToRender;
    const dy = (bestVirtualPos.y - virtualCamPos.y) * scaleToRender;
    const dz = (bestVirtualPos.z - virtualCamPos.z) * scaleToRender;

    node.group.position.set(dx, dy, dz);
    node.group.scale.setScalar(RENDER_RADIUS);
    node.group.rotation.copy(universeRotation);

    for (const u of node.timeUniforms) {
      u.value = this.elapsedSec;
    }

    if (node.orbiters) {
      const qTmp = new THREE.Quaternion();
      const eTmp = new THREE.Euler();
      for (const orb of node.orbiters) {
        const th = this.elapsedSec * orb.speed + orb.phase;
        eTmp.set(orb.tiltX, 0, orb.tiltZ);
        qTmp.setFromEuler(eTmp);
        orb.mesh.position.set(Math.cos(th) * orb.a, 0, Math.sin(th) * orb.b).applyQuaternion(qTmp);
      }
    }

    if (node.rotators) {
      for (const rot of node.rotators) {
        rot.obj.rotation.x = this.elapsedSec * rot.speedX;
        rot.obj.rotation.y = this.elapsedSec * rot.speedY;
        rot.obj.rotation.z = this.elapsedSec * rot.speedZ;
      }
    }

    if (node.pulsarSprite) {
      const pulse = 0.8 + 0.35 * Math.sin(this.elapsedSec * 14.0);
      node.pulsarSprite.scale.setScalar(0.62 * pulse);
    }

    void this.pinnedId;
  }
}
