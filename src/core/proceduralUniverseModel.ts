/**
 * @file proceduralUniverseModel.ts
 * @description Pure, 100% deterministic 3D Voronoi / Worley Cosmic-Web density & galaxy
 * population model (inspired by SpaceEngine & ESA Gaia Sky).
 *
 * Coordinate convention: White Rabbit Equatorial swizzled Megaparsecs `(xMpc, yMpc, zMpc)`
 * centered on the Milky Way at `(0, 0, 0)` (exact 1:1 match to `extragalacticUniverse.ts`
 * and `realGalaxyCatalog.ts`).
 *
 * Key physical properties:
 * - **Real Cosmic Web Topology:** 3D Worley Voronoi cell walls (sheets), edges (filaments),
 *   and triple-junctions (rich supercluster nodes) separated by dark ~180–250 Mly Cosmic Voids.
 * - **Morphology-Density Relation (Dressler 1980):** Dense cluster knots are enriched in golden
 *   Ellipticals (E) & Lenticulars (S0); filaments host Spirals (S) & Barred Spirals (SB);
 *   void interiors host sparse blue field Spirals & Irregular dwarfs.
 * - **Local Group Protection:** Strictly 0 density inside `3.5 Mpc` (~11.4 Mly) around the Milky Way
 *   so Andromeda (M31), M33, LMC/SMC & the Local Group remain 100% pure real data.
 * - **Observable Horizon:** Extends smoothly out to `13,200 Mpc` (~43 Gly comoving) inside the
 *   `14,200 Mpc` Planck CMB Horizon, with realistic Quasar/AGN enrichment at high redshift (`> 1,200 Mpc`).
 */

import { GalaxyMorphCode } from './galaxyCatalogCodec';

export const COSMIC_VOID_CELL_MPC = 68.0; // ~220 Mly characteristic void/supercluster scale
export const LOCAL_GROUP_EXCLUSION_MPC = 3.5; // ~11.4 Mly: pure real Local Group
export const LOCAL_GROUP_BLEND_MPC = 18.0; // ~58 Mly: full seamless transition
export const COSMIC_HORIZON_MPC = 13200.0; // ~43 Gly comoving (inside 14,200 Mpc CMB shell)

export interface CosmicWebSample {
  /** Normalized galaxy density [0 .. ~3.2] (0 inside Local Group or beyond CMB horizon) */
  density: number;
  /** Supercluster knot richness [0..1] (drives elliptical / S0 enrichment) */
  clusterNode: number;
  /** 1D filament strength [0..1] */
  filament: number;
  /** 2D cosmic wall / sheet strength [0..1] */
  wall: number;
  /** Human-readable cosmic environment tag */
  envLabel: 'Local Group' | 'Supercluster Node' | 'Cosmic Filament' | 'Cosmic Sheet' | 'Cosmic Void' | 'High-z Epoch';
}

export interface ProceduralGalaxySpec {
  morphCode: number; // GalaxyMorphCode (0..5)
  hubble: string;
  sizeKpc: number;
  colorIdx: number;
  absMag: number;
  incDeg: number;
  paDeg: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Deterministic 32-bit avalanche spatial hash for integer 3D Mpc coordinates. */
export function hashMpcCoords(tier: number, ix: number, iy: number, iz: number): number {
  let h = (tier * 0x9e3779b1) ^ 0x517cc1b7;
  h = Math.imul(h ^ (ix | 0), 0x85ebca6b);
  h ^= h >>> 16;
  h = Math.imul(h ^ (iy | 0), 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h ^ (iz | 0), 0x27d4eb2f);
  h ^= h >>> 13;
  return (h >>> 0) || 1;
}

/** Fast deterministic PRNG (Mulberry32). */
export function createUniverseRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fast deterministic 3D point inside Worley cell `(cx, cy, cz)` in [0.1, 0.9]^3. */
function voronoiFeaturePoint(cx: number, cy: number, cz: number): [number, number, number] {
  const h1 = hashMpcCoords(77, cx, cy, cz);
  const h2 = Math.imul(h1 ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const h3 = Math.imul(h2 ^ 0xc2b2ae35, 0x27d4eb2f) >>> 0;
  const inv = 1 / 4294967296;
  return [
    cx + 0.1 + (h1 * inv) * 0.8,
    cy + 0.1 + (h2 * inv) * 0.8,
    cz + 0.1 + (h3 * inv) * 0.8,
  ];
}

/**
 * Evaluates 3D Voronoi Cosmic Web filament, wall, node & void density at `(xMpc, yMpc, zMpc)`.
 */
export function evaluateCosmicWebDensity(
  xMpc: number,
  yMpc: number,
  zMpc: number
): CosmicWebSample {
  const distMpc = Math.hypot(xMpc, yMpc, zMpc);

  if (distMpc <= LOCAL_GROUP_EXCLUSION_MPC) {
    return {
      density: 0,
      clusterNode: 0,
      filament: 0,
      wall: 0,
      envLabel: 'Local Group',
    };
  }
  if (distMpc >= COSMIC_HORIZON_MPC) {
    return {
      density: 0,
      clusterNode: 0,
      filament: 0,
      wall: 0,
      envLabel: 'Cosmic Void',
    };
  }

  const localBlend = smoothstep(LOCAL_GROUP_EXCLUSION_MPC, LOCAL_GROUP_BLEND_MPC, distMpc);
  const horizonFade = 1.0 - smoothstep(COSMIC_HORIZON_MPC * 0.78, COSMIC_HORIZON_MPC, distMpc);

  // Convert Mpc to 3D Worley cell coordinates
  const invL = 1 / COSMIC_VOID_CELL_MPC;
  const px = xMpc * invL;
  const py = yMpc * invL;
  const pz = zMpc * invL;
  const gx = Math.floor(px);
  const gy = Math.floor(py);
  const gz = Math.floor(pz);

  // Find 3 nearest Voronoi void centers (d1 <= d2 <= d3)
  let d1 = 1e9;
  let d2 = 1e9;
  let d3 = 1e9;

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        const [fx, fy, fz] = voronoiFeaturePoint(gx + dx, gy + dy, gz + dz);
        const dist = Math.hypot(px - fx, py - fy, pz - fz);
        if (dist < d1) {
          d3 = d2;
          d2 = d1;
          d1 = dist;
        } else if (dist < d2) {
          d3 = d2;
          d2 = dist;
        } else if (dist < d3) {
          d3 = dist;
        }
      }
    }
  }

  // Geometric Cosmic Web decomposition:
  // - Wall (2D sheet): equidistant to 2 nearest void centers (d2 - d1 ~ 0)
  // - Filament (1D ridge): equidistant to 3 nearest void centers (d3 - d1 ~ 0)
  // - Node (supercluster): tight triple/quadruple junction
  const gap12 = d2 - d1;
  const gap13 = d3 - d1;

  const wall = Math.exp(-((gap12 / 0.17) ** 2));
  const filament = Math.exp(-((gap13 / 0.28) ** 2)) * Math.exp(-((gap12 / 0.22) ** 2));
  const clusterNode = Math.exp(-((gap13 / 0.14) ** 2)) * Math.exp(-((gap12 / 0.11) ** 2));

  // Sparse void baseline (0.04) + walls + strong filaments + ultra-dense supercluster nodes
  const rawDensity = 0.04 + wall * 0.48 + filament * 1.15 + clusterNode * 1.65;
  const density = rawDensity * localBlend * horizonFade;

  let envLabel: CosmicWebSample['envLabel'] = 'Cosmic Void';
  if (distMpc > 2200) {
    envLabel = 'High-z Epoch';
  } else if (clusterNode > 0.38) {
    envLabel = 'Supercluster Node';
  } else if (filament > 0.35) {
    envLabel = 'Cosmic Filament';
  } else if (wall > 0.42) {
    envLabel = 'Cosmic Sheet';
  }

  return {
    density,
    clusterNode,
    filament,
    wall,
    envLabel,
  };
}

/**
 * Deterministically samples a galaxy's Hubble morphology, physical size, color, luminosity,
 * and 3D orientation following the astrophysical Morphology-Density Relation.
 */
export function sampleProceduralGalaxy(
  rng: () => number,
  web: CosmicWebSample,
  distMpc: number,
  brightOnly: boolean
): ProceduralGalaxySpec {
  const u = rng();

  // High-redshift quasar / AGN enrichment beyond 1,100 Mpc (~3.6 Gly)
  const qsoProb =
    distMpc > 1100 ? Math.min(0.24, ((distMpc - 1100) / 5500) * 0.24) : 0.004;

  let morphCode: number;
  let hubble: string;
  let colorIdx: number;
  let sizeKpc: number;
  let absMag: number;

  if (u < qsoProb) {
    morphCode = GalaxyMorphCode.Quasar;
    hubble = 'QSO';
    colorIdx = -0.15 + rng() * 0.45;
    sizeKpc = 32 + rng() * 26;
    absMag = -24.5 - rng() * 3.5;
  } else {
    // Dressler Morphology-Density Relation:
    // Dense supercluster knots -> up to 62% Ellipticals & S0s; Cosmic Voids -> 82% blue Spirals & Irregulars!
    const ellFrac = 0.14 + web.clusterNode * 0.42 + web.filament * 0.08;
    const s0Frac = 0.10 + web.clusterNode * 0.16;
    const barFrac = 0.26 * (1 - web.clusterNode * 0.5);
    const irrFrac = brightOnly ? 0.04 : 0.10 * (1 - web.clusterNode * 0.7);

    const r = rng();
    if (r < ellFrac) {
      morphCode = GalaxyMorphCode.Elliptical;
      hubble = `E${Math.floor(rng() * 6)}`;
      colorIdx = 0.88 + rng() * 0.34;
      sizeKpc = brightOnly ? 42 + rng() * 68 : 22 + rng() * 65;
      absMag = brightOnly ? -21.2 - rng() * 2.4 : -19.2 - rng() * 3.4;
    } else if (r < ellFrac + s0Frac) {
      morphCode = GalaxyMorphCode.Lenticular;
      hubble = rng() < 0.4 ? 'SB0' : 'S0';
      colorIdx = 0.78 + rng() * 0.26;
      sizeKpc = brightOnly ? 32 + rng() * 44 : 18 + rng() * 42;
      absMag = brightOnly ? -20.6 - rng() * 1.9 : -18.8 - rng() * 2.6;
    } else if (r < ellFrac + s0Frac + barFrac) {
      morphCode = GalaxyMorphCode.BarredSpiral;
      const subs = ['SBa', 'SBab', 'SBb', 'SBbc', 'SBc'];
      hubble = subs[Math.floor(rng() * subs.length)];
      colorIdx = 0.42 + rng() * 0.42;
      sizeKpc = brightOnly ? 34 + rng() * 52 : 20 + rng() * 48;
      absMag = brightOnly ? -20.5 - rng() * 2.1 : -18.6 - rng() * 3.0;
    } else if (r > 1 - irrFrac) {
      morphCode = GalaxyMorphCode.Irregular;
      hubble = rng() < 0.5 ? 'Irr' : 'Sm';
      colorIdx = 0.22 + rng() * 0.32;
      sizeKpc = 10 + rng() * 18;
      absMag = -16.8 - rng() * 2.4;
    } else {
      morphCode = GalaxyMorphCode.Spiral;
      const subs = ['Sa', 'Sab', 'Sb', 'Sbc', 'Sc', 'Sd'];
      hubble = subs[Math.floor(rng() * subs.length)];
      colorIdx = 0.34 + rng() * 0.44;
      sizeKpc = brightOnly ? 32 + rng() * 55 : 18 + rng() * 50;
      absMag = brightOnly ? -20.4 - rng() * 2.2 : -18.4 - rng() * 3.1;
    }
  }

  // Random isotropic 3D orientation (cos(i) uniform on [0, 1])
  const incDeg = Number(((Math.acos(rng()) * 180) / Math.PI).toFixed(1));
  const paDeg = Number((rng() * 180).toFixed(1));

  return {
    morphCode,
    hubble,
    sizeKpc: Number(sizeKpc.toFixed(1)),
    colorIdx: Number(colorIdx.toFixed(2)),
    absMag: Number(absMag.toFixed(2)),
    incDeg,
    paDeg,
  };
}

/** Formats a deterministic catalog designation for any procedural extragalactic galaxy. */
export function formatProceduralGalaxyName(
  tier: number,
  ix: number,
  iy: number,
  iz: number,
  indexInCell: number,
  morphCode: number
): string {
  const prefix =
    morphCode === GalaxyMorphCode.Quasar
      ? 'WRQ'
      : morphCode === GalaxyMorphCode.Elliptical
        ? 'WRE'
        : 'WRX';
  const code = (hashMpcCoords(tier, ix, iy, iz) ^ Math.imul(indexInCell + 1, 2654435761)) >>> 0;
  const tag = code.toString(36).toUpperCase().slice(0, 6).padStart(6, '0');
  return `${prefix}-${tag}`;
}
