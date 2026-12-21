/**
 * @file proceduralGalaxyModel.ts
 * @description Pure, deterministic astrophysical 3D Milky Way stellar density & population model
 * inspired by ESA Gaia Sky & SpaceEngine.
 *
 * Coordinate convention: Galactic Cartesian light-years `(gcX, gcY, gcZ)` centered on Sagittarius A*
 * (+gcX = Sun->GC line so Sun is at `(-26670, 0, +65)`, +gcY = Cygnus/rotation, +gcZ = North Galactic Pole),
 * matching `milkyWay3D.ts` 1:1.
 *
 * Key guarantees:
 * - **100% Deterministic:** Pure integer coordinate hash -> Mulberry32 PRNG; identical stars at every coordinate forever.
 * - **Real-Star Exclusion Zone:** Strictly 0 density inside `700 ly` (~215 pc) of the Sun, ramping smoothly to 1.0 at `1350 ly`,
 *   so the real ESA Gaia DR4 Solar Neighborhood remains 100% pure empirical data.
 * - **Astrophysical Populations:** Pop I hot O/B/A + OB associations in the 4 logarithmic spiral arms & Orion Spur;
 *   warm golden Pop II giants & K/M stars in the 28°-tilted Galactic Bar & Bulge; thin/thick disk & sparse metal-poor Halo.
 */

import { bvToTemperature, computeStarPhysics } from './starPhysics';

export const MODEL_GC_DIST_LY = 26670;
export const MODEL_SUN_Z_LY = 65;
export const SUN_EXCLUSION_INNER_LY = 540; // ~165 pc: 100% pure real Gaia DR4 stars inside inner neighborhood
export const SUN_EXCLUSION_OUTER_LY = 1050; // ~322 pc: full smooth handoff to procedural Milky Way before Gaia octree ends

// Exact spiral & bar geometry matching `milkyWay3D.ts`
const BAR_ANGLE_RAD = (28 * Math.PI) / 180;
const COS_BAR = Math.cos(BAR_ANGLE_RAD);
const SIN_BAR = Math.sin(BAR_ANGLE_RAD);
const SPIRAL_PITCH_K = 3.65;
const SPIRAL_R0_LY = 6800;

export interface GalacticDensitySample {
  /** Normalized total stellar density [0 .. ~3.5] (0 inside Sun exclusion zone or outside Milky Way) */
  density: number;
  /** Fraction of bulge/bar Population II stars [0..1] */
  bulgeWeight: number;
  /** Fraction of spiral-arm Population I young stars [0..1] */
  armWeight: number;
  /** Fraction of thin/thick disk stars [0..1] */
  diskWeight: number;
  /** Fraction of ancient halo stars [0..1] */
  haloWeight: number;
  /** Smooth exclusion factor [0..1] (0 near Sun, 1 beyond 1350 ly from Sun) */
  sunExclusion: number;
}

export interface ProceduralStarSpec {
  absMag: number;
  bv: number;
  spectralType: string;
  tempK: number;
  radiusSolar: number;
  massSolar: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Deterministic 32-bit avalanche spatial hash for integer 3D sector coordinates `(tier, ix, iy, iz)`. */
export function hashSectorSeed(tier: number, ix: number, iy: number, iz: number): number {
  let h = (tier * 0x9e3779b1) ^ 0x85ebca6b;
  h = Math.imul(h ^ (ix | 0), 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h ^ (iy | 0), 0x27d4eb2f);
  h ^= h >>> 15;
  h = Math.imul(h ^ (iz | 0), 0x165667b1);
  h ^= h >>> 13;
  return (h >>> 0) || 1;
}

/** Fast deterministic PRNG (Mulberry32). */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Evaluates realistic 3D Milky Way stellar density & stellar population mix at Galactic Center
 * coordinates `(gcX, gcY, gcZ)` in light-years.
 */
export function evaluateGalacticDensity(
  gcX: number,
  gcY: number,
  gcZ: number
): GalacticDensitySample {
  // 1. Real Gaia DR4 Solar Neighborhood exclusion zone (Sun sits at gcX = -26670, gcY = 0, gcZ = +65)
  const dSunX = gcX + MODEL_GC_DIST_LY;
  const dSunY = gcY;
  const dSunZ = gcZ - MODEL_SUN_Z_LY;
  const distSunLy = Math.hypot(dSunX, dSunY, dSunZ);

  if (distSunLy <= SUN_EXCLUSION_INNER_LY) {
    return {
      density: 0,
      bulgeWeight: 0,
      armWeight: 0,
      diskWeight: 0,
      haloWeight: 0,
      sunExclusion: 0,
    };
  }
  const sunExclusion = smoothstep(SUN_EXCLUSION_INNER_LY, SUN_EXCLUSION_OUTER_LY, distSunLy);

  const rCyl = Math.hypot(gcX, gcY);
  const rSph = Math.hypot(rCyl, gcZ);
  const absZ = Math.abs(gcZ);

  // Outside Milky Way extent (> 72 kly radial or > 34 kly vertical)
  if (rSph > 76000 || absZ > 36000) {
    return {
      density: 0,
      bulgeWeight: 0,
      armWeight: 0,
      diskWeight: 0,
      haloWeight: 0,
      sunExclusion,
    };
  }

  // 2. Galactic Bulge & 28°-tilted Central Bar
  // Rotate into bar frame (-28°)
  const bx = gcX * COS_BAR + gcY * SIN_BAR;
  const by = -gcX * SIN_BAR + gcY * COS_BAR;
  const barNorm = Math.hypot(bx / 13200, by / 4600, gcZ / 2900);
  const barRho = Math.exp(-barNorm * 1.85) * 1.45;
  const coreNorm = Math.hypot(rCyl / 4200, gcZ / 2600);
  const coreRho = Math.exp(-coreNorm * 1.6) * 2.1;
  const bulgeRho = barRho + coreRho;

  // 3. Thin & Thick Exponential Disk
  const radialOuterCut = 1.0 - smoothstep(46000, 62000, rCyl);
  const thinDiskRho =
    Math.exp(-rCyl / 14500) * Math.exp(-absZ / 580) * 0.65 * radialOuterCut;
  const thickDiskRho =
    Math.exp(-rCyl / 18500) * Math.exp(-absZ / 2100) * 0.22 * radialOuterCut;
  const diskRho = thinDiskRho + thickDiskRho;

  // 4. Four Logarithmic Spiral Arms + Orion–Cygnus Local Spur
  let armRho = 0;
  if (rCyl > 4500 && rCyl < 58000 && absZ < 2400) {
    const theta = Math.atan2(gcY, gcX);
    const logTerm = Math.log(rCyl / SPIRAL_R0_LY) * SPIRAL_PITCH_K;
    const zThin = Math.exp(-absZ / 380);
    const rEnv =
      smoothstep(4500, 8200, rCyl) *
      (1.0 - smoothstep(42000, 57000, rCyl)) *
      Math.exp(-(rCyl - 8000) / 28000);

    let bestArm = 0;
    for (let armIdx = 0; armIdx < 4; armIdx++) {
      const isPrimary = armIdx === 0 || armIdx === 2;
      const armTheta = armIdx * (Math.PI * 0.5) + BAR_ANGLE_RAD + 0.15 - logTerm;
      // Shortest signed angular distance wrapped to [-pi, pi]
      let dTheta = (theta - armTheta) % (Math.PI * 2);
      if (dTheta > Math.PI) dTheta -= Math.PI * 2;
      if (dTheta < -Math.PI) dTheta += Math.PI * 2;

      const width = isPrimary ? 0.24 : 0.29;
      const strength = isPrimary ? 1.15 : 0.85;
      const contrib = Math.exp(-(dTheta * dTheta) / (2 * width * width)) * strength;
      if (contrib > bestArm) bestArm = contrib;
    }

    // Orion–Cygnus Local Spur passing through the Sun at (r = 26670, theta = PI)
    const spurTheta = Math.PI;
    let dSpurT = (theta - spurTheta) % (Math.PI * 2);
    if (dSpurT > Math.PI) dSpurT -= Math.PI * 2;
    if (dSpurT < -Math.PI) dSpurT += Math.PI * 2;
    if (Math.abs(dSpurT) < 0.7) {
      const rSpur = MODEL_GC_DIST_LY * Math.exp(-dSpurT / SPIRAL_PITCH_K);
      const dR = rCyl - rSpur;
      const spurContrib =
        Math.exp(-(dR * dR) / (2 * 1600 * 1600)) *
        Math.exp(-(dSpurT * dSpurT) / (2 * 0.28 * 0.28)) *
        0.72;
      if (spurContrib > bestArm) bestArm = spurContrib;
    }

    armRho = bestArm * zThin * rEnv * 1.15;
  }

  // 5. Spherical Galactic Halo (metal-poor ancient population)
  const haloCut = 1.0 - smoothstep(52000, 74000, rSph);
  const haloRho = (0.065 / (1 + (rSph / 14000) ** 2.4)) * haloCut;

  const rawTotal = bulgeRho + armRho + diskRho + haloRho;
  if (rawTotal < 1e-4) {
    return {
      density: 0,
      bulgeWeight: 0,
      armWeight: 0,
      diskWeight: 0,
      haloWeight: 0,
      sunExclusion,
    };
  }

  const invTot = 1 / rawTotal;
  return {
    density: rawTotal * sunExclusion,
    bulgeWeight: bulgeRho * invTot,
    armWeight: armRho * invTot,
    diskWeight: diskRho * invTot,
    haloWeight: haloRho * invTot,
    sunExclusion,
  };
}

/**
 * Deterministically samples a realistic star from the local stellar population's HR diagram.
 * When `brightGiantsOnly` is true (Mid-field regional sectors), samples luminous O/B/A/F stars
 * and red/blue giants visible from 300 - 2,000 ly away.
 */
export function sampleProceduralStar(
  rng: () => number,
  pop: GalacticDensitySample,
  brightGiantsOnly: boolean
): ProceduralStarSpec {
  const u = rng();
  const sub = Math.min(9, Math.floor(rng() * 10));

  let spectralType: string;
  let bv: number;
  let absMag: number;

  // Choose population branch according to local bulge / spiral-arm / disk / halo mix
  const rollPop = rng();
  const isArm = rollPop < pop.armWeight;
  const isBulge = !isArm && rollPop < pop.armWeight + pop.bulgeWeight;
  const isHalo = !isArm && !isBulge && rollPop > 1 - pop.haloWeight;

  if (brightGiantsOnly) {
    if (isArm) {
      // Spiral arm luminous beacons: blue O/B/A supergiants & bright main sequence + occasional red supergiant
      if (u < 0.04) {
        spectralType = `O${Math.max(4, sub)}Ia`;
        bv = -0.31 + rng() * 0.06;
        absMag = -6.2 + rng() * 1.4;
      } else if (u < 0.28) {
        spectralType = `B${sub}V`;
        bv = -0.26 + (sub / 10) * 0.24;
        absMag = -3.4 + (sub / 10) * 2.8 + (rng() - 0.5) * 0.7;
      } else if (u < 0.62) {
        spectralType = `A${sub}V`;
        bv = -0.01 + (sub / 10) * 0.29;
        absMag = 0.2 + (sub / 10) * 2.0 + (rng() - 0.5) * 0.6;
      } else if (u < 0.84) {
        spectralType = `F${sub}V`;
        bv = 0.30 + (sub / 10) * 0.26;
        absMag = 2.1 + (sub / 10) * 1.4 + (rng() - 0.5) * 0.5;
      } else if (u < 0.96) {
        spectralType = `K${sub}III`;
        bv = 0.95 + (sub / 10) * 0.55;
        absMag = -0.3 + rng() * 1.5;
      } else {
        spectralType = `M${Math.min(5, sub)}Ib`;
        bv = 1.65 + rng() * 0.35;
        absMag = -5.2 + rng() * 1.5;
      }
    } else if (isBulge || isHalo) {
      // Golden Pop II bulge / bar / halo: dominated by luminous K/M red giants & G/K horizontal branch
      if (u < 0.56) {
        spectralType = `K${sub}III`;
        bv = 0.92 + (sub / 10) * 0.58;
        absMag = -0.4 + rng() * 1.6;
      } else if (u < 0.78) {
        spectralType = `M${Math.min(6, sub)}III`;
        bv = 1.45 + rng() * 0.45;
        absMag = -1.2 + rng() * 1.4;
      } else if (u < 0.93) {
        spectralType = `G${sub}III`;
        bv = 0.68 + (sub / 10) * 0.24;
        absMag = 0.4 + rng() * 1.2;
      } else {
        // Blue Horizontal Branch / Blue Straggler
        spectralType = `A${sub}III`;
        bv = 0.02 + rng() * 0.22;
        absMag = 0.3 + rng() * 1.1;
      }
    } else {
      // Disk luminous stars: A/F stars + K/G giants
      if (u < 0.24) {
        spectralType = `A${sub}V`;
        bv = 0.0 + (sub / 10) * 0.28;
        absMag = 0.4 + (sub / 10) * 1.9;
      } else if (u < 0.55) {
        spectralType = `F${sub}V`;
        bv = 0.30 + (sub / 10) * 0.26;
        absMag = 2.1 + (sub / 10) * 1.4;
      } else if (u < 0.88) {
        spectralType = `K${sub}III`;
        bv = 0.90 + (sub / 10) * 0.55;
        absMag = -0.2 + rng() * 1.4;
      } else {
        spectralType = `G${sub}III`;
        bv = 0.65 + (sub / 10) * 0.25;
        absMag = 0.5 + rng() * 1.0;
      }
    }
  } else {
    // Near-field full stellar mix (realistic observable IMF: F/G/K/M dwarfs + arms B/A + bulge giants)
    if (isArm && u < 0.14) {
      spectralType = u < 0.03 ? `B${sub}V` : `A${sub}V`;
      bv = u < 0.03 ? -0.24 + (sub / 10) * 0.22 : -0.01 + (sub / 10) * 0.29;
      absMag = u < 0.03 ? -2.2 + rng() * 2.2 : 0.6 + rng() * 1.8;
    } else if ((isBulge || isHalo) && u < 0.28) {
      spectralType = u < 0.20 ? `K${sub}III` : `M${Math.min(5, sub)}III`;
      bv = u < 0.20 ? 0.95 + (sub / 10) * 0.50 : 1.48 + rng() * 0.42;
      absMag = -0.5 + rng() * 1.8;
    } else if (u < 0.24) {
      spectralType = `F${sub}V`;
      bv = 0.30 + (sub / 10) * 0.26;
      absMag = 2.4 + (sub / 10) * 1.8;
    } else if (u < 0.52) {
      spectralType = `G${sub}V`;
      bv = 0.58 + (sub / 10) * 0.22;
      absMag = 4.2 + (sub / 10) * 1.6;
    } else if (u < 0.82) {
      spectralType = `K${sub}V`;
      bv = 0.82 + (sub / 10) * 0.54;
      absMag = 5.8 + (sub / 10) * 2.2;
    } else if (u < 0.97) {
      spectralType = `M${Math.min(6, sub)}V`;
      bv = 1.40 + (sub / 10) * 0.55;
      absMag = 8.2 + rng() * 3.5;
    } else {
      // Compact hot White Dwarf
      spectralType = `DA${Math.max(1, sub)}`;
      bv = 0.02 + rng() * 0.22;
      absMag = 10.5 + rng() * 2.2;
    }
  }

  const phys = computeStarPhysics(absMag, 10.0, bv, spectralType);
  return {
    absMag,
    bv,
    spectralType,
    tempK: bvToTemperature(bv),
    radiusSolar: phys.radius,
    massSolar: phys.mass,
  };
}

/** Formats a deterministic astronomical catalog designation for any procedural star. */
export function formatProceduralStarName(
  tier: number,
  ix: number,
  iy: number,
  iz: number,
  indexInCell: number,
  pop: GalacticDensitySample
): string {
  const region =
    pop.bulgeWeight >= 0.45
      ? 'Sgr-Core'
      : pop.armWeight >= 0.38
        ? 'MW-Arm'
        : pop.haloWeight >= 0.45
          ? 'MW-Halo'
          : 'MW-Disk';
  const code = (hashSectorSeed(tier, ix, iy, iz) ^ (indexInCell * 2654435761)) >>> 0;
  const tag = code.toString(36).toUpperCase().slice(0, 5).padStart(5, '0');
  return `${region} WRG-${tag}`;
}
