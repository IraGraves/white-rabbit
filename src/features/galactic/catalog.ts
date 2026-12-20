/**
 * @file galactic/catalog.ts
 * @description Curated catalog of 3D volumetric Galactic Deep-Sky Objects & J2000 coordinate math.
 */
import * as THREE from 'three';
import { PARSEC_TO_SCENE } from '../../config';

export const LY_TO_PC = 1 / 3.261563777;
export const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
export const DEG2RAD = Math.PI / 180;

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

export function raDecDistLyToEqScene(raDeg: number, decDeg: number, distLy: number): THREE.Vector3 {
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

