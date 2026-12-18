/**
 * @file starPhysics.ts
 * @description Compact v2 star catalog decoder (16-byte binary + sparse string-table metadata)
 * and astrophysical parameter derivation (Ballesteros Teff, Flower BC, Stefan-Boltzmann radius,
 * piecewise mass-luminosity relation, and B-V color mapping).
 */

export const STAR_BIN_MAGIC = 0x54535257; // 'WRST' (little-endian)
export const STAR_BIN_VERSION = 2;
export const STAR_BIN_HEADER_BYTES = 16;
export const STAR_BIN_STRIDE_V2 = 16; // 3x float32 (x,y,z) + int16 (mag*1000) + int16 (ci*1000)
export const STAR_BIN_STRIDE_V2_VEL = 24; // + 3x int16 (vx,vy,vz in 0.1 km/s) + uint16 pad
export const STAR_FLAG_HAS_VELOCITY = 1;
export const STAR_CI_UNKNOWN = -32768;
export const KM_S_TO_PC_PER_YR = 1.022712165e-6; // 1 km/s in parsecs per Julian year
export const J2000_UNIX_MS = Date.UTC(2000, 0, 1, 12, 0, 0); // J2000.0 epoch (2000-01-01T12:00:00Z)
export const MS_PER_JULIAN_YEAR = 365.25 * 86400 * 1000;

export interface StarBinHeader {
  version: number;
  stride: number;
  count: number;
  flags: number;
}

export interface DecodedStarChunkBin {
  version: 1 | 2;
  count: number;
  /** J2000 equatorial parsecs [x0, y0, z0, x1, y1, z1, ...] */
  rawXYZ: Float32Array;
  /** Visual apparent magnitude per star */
  mags: Float32Array;
  /** Johnson B-V color index per star (NaN if unknown) */
  cis: Float32Array;
  /** Optional 3D J2000 equatorial space velocity in km/s [vx0, vy0, vz0, ...] */
  velocitiesKmS?: Float32Array;
  /** Optional legacy precomputed RGB (only populated for v1 fallback) */
  legacyRGB?: Float32Array;
  /** Optional legacy physics [lum, rad, mass, temp] (only populated for v1 fallback) */
  legacyPhysics?: Float32Array;
}

/**
 * Compact v2 metadata format produced by scripts/generate_star_data.js
 */
export interface StarMetaV2 {
  v: 2;
  count: number;
  conTable: string[];
  specTable: string[];
  /** Base64-encoded Uint8Array of length `count` indexing into conTable */
  conB64: string;
  /** Base64-encoded Uint16Array of length `count` indexing into specTable (dense chunks) */
  specB64?: string;
  /** Flat [starIdx0, specIdx0, starIdx1, specIdx1, ...] (sparse deep chunks) */
  specSparse?: number[];
  /** Base64-encoded Uint32Array of interleaved [starIndex, hipId, ...] pairs */
  hipPairsB64?: string;
  /** Base64-encoded Uint32Array of interleaved [starIndex, hdId, ...] pairs */
  hdPairsB64?: string;
  /**
   * Sparse named/HR/Bayer/Flamsteed catalog entries only!
   * Tuple layout: [starIndex, hrId, name, bayer, flam] (trailing empty values omitted).
   */
  named: (number | string)[][];
}

export interface StarPhysicsResult {
  distancePc: number;
  absMag: number;
  luminosity: number; // Bolometric luminosity in L_sun (falls back to visual if T invalid)
  temperature: number; // Effective temperature in K
  radius: number; // Radius in R_sun
  mass: number; // Estimated mass in M_sun
}

/**
 * Parse a WRST v2 (16 bytes/star) or legacy v1 (44 bytes/star) binary star buffer.
 */
export function decodeStarBinary(buffer: ArrayBuffer): DecodedStarChunkBin {
  const view = new DataView(buffer);

  if (buffer.byteLength >= STAR_BIN_HEADER_BYTES && view.getUint32(0, true) === STAR_BIN_MAGIC) {
    const version = view.getUint16(4, true);
    const stride = view.getUint16(6, true);
    const count = view.getUint32(8, true);
    const flags = view.getUint32(12, true);
    const hasVel = (flags & STAR_FLAG_HAS_VELOCITY) !== 0;
    const expectedStride = hasVel ? STAR_BIN_STRIDE_V2_VEL : STAR_BIN_STRIDE_V2;

    if (version !== STAR_BIN_VERSION || stride !== expectedStride) {
      throw new Error(`Unsupported WRST star binary version=${version} stride=${stride} flags=${flags}`);
    }

    const maxPossible = Math.floor((buffer.byteLength - STAR_BIN_HEADER_BYTES) / stride);
    const safeCount = Math.min(count, maxPossible);
    const rawXYZ = new Float32Array(safeCount * 3);
    const mags = new Float32Array(safeCount);
    const cis = new Float32Array(safeCount);
    const velocitiesKmS = hasVel ? new Float32Array(safeCount * 3) : undefined;

    let off = STAR_BIN_HEADER_BYTES;
    for (let i = 0; i < safeCount; i++) {
      const i3 = i * 3;
      rawXYZ[i3] = view.getFloat32(off, true);
      rawXYZ[i3 + 1] = view.getFloat32(off + 4, true);
      rawXYZ[i3 + 2] = view.getFloat32(off + 8, true);
      mags[i] = view.getInt16(off + 12, true) * 0.001;
      const ciRaw = view.getInt16(off + 14, true);
      cis[i] = ciRaw === STAR_CI_UNKNOWN ? Number.NaN : ciRaw * 0.001;
      if (velocitiesKmS) {
        velocitiesKmS[i3] = view.getInt16(off + 16, true) * 0.1;
        velocitiesKmS[i3 + 1] = view.getInt16(off + 18, true) * 0.1;
        velocitiesKmS[i3 + 2] = view.getInt16(off + 20, true) * 0.1;
      }
      off += stride;
    }

    return { version: 2, count: safeCount, rawXYZ, mags, cis, velocitiesKmS };
  }

  // Legacy v1 fallback: 11 float32s (44 bytes/star)
  const f32 = new Float32Array(buffer);
  const STRIDE_V1 = 11;
  const count = Math.floor(f32.length / STRIDE_V1);
  const rawXYZ = new Float32Array(count * 3);
  const mags = new Float32Array(count);
  const cis = new Float32Array(count);
  const legacyRGB = new Float32Array(count * 3);
  const legacyPhysics = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const off = i * STRIDE_V1;
    const i3 = i * 3;
    const i4 = i * 4;
    rawXYZ[i3] = f32[off];
    rawXYZ[i3 + 1] = f32[off + 1];
    rawXYZ[i3 + 2] = f32[off + 2];
    legacyRGB[i3] = f32[off + 3];
    legacyRGB[i3 + 1] = f32[off + 4];
    legacyRGB[i3 + 2] = f32[off + 5];
    legacyPhysics[i4] = f32[off + 6];
    legacyPhysics[i4 + 1] = f32[off + 7];
    legacyPhysics[i4 + 2] = f32[off + 8];
    legacyPhysics[i4 + 3] = f32[off + 9];
    mags[i] = f32[off + 10];
    cis[i] = Number.NaN;
  }

  return { version: 1, count, rawXYZ, mags, cis, legacyRGB, legacyPhysics };
}

/**
 * Decode Base64 string to Uint8Array (uses standard Web API atob, available in all browsers & Node 16+).
 */
export function decodeBase64ToBytes(b64: string): Uint8Array {
  if (!b64) return new Uint8Array(0);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

/**
 * Estimate Johnson B-V color index from a spectral type string (e.g., "A0V", "G2 V", "M1.5 IAB")
 * when photometric B-V is missing.
 */
export function spectralTypeToBV(spect?: string): number {
  if (!spect) return 0.65;
  const s = spect.trim().toUpperCase();
  if (!s) return 0.65;

  // White dwarfs (DA, DB, DC, DO, DQ, DZ)
  if (s.startsWith('D')) return 0.1;

  // Match O/B/A/F/G/K/M + optional subclass digit (0-9)
  const match = s.match(/([OBAFGKM])\s*([0-9](?:\.[0-9])?)?/);
  if (!match) return 0.65;

  const cls = match[1];
  const sub = match[2] !== undefined ? Math.min(9.9, Math.max(0, parseFloat(match[2]))) : 5.0;
  const t = sub / 10.0;

  // Anchors at subclass 0 and 9.9 (main sequence Johnson B-V)
  const anchors: Record<string, [number, number]> = {
    O: [-0.33, -0.3],
    B: [-0.3, -0.02],
    A: [-0.02, 0.28],
    F: [0.3, 0.56],
    G: [0.58, 0.8],
    K: [0.81, 1.38],
    M: [1.4, 2.05],
  };

  const [lo, hi] = anchors[cls] ?? [0.58, 0.8];
  let bv = lo + (hi - lo) * t;

  // Luminosity class reddening for cool giants / supergiants (G/K/M)
  if ((cls === 'G' || cls === 'K' || cls === 'M') && (s.includes('I') || s.includes('III'))) {
    if (s.includes('IA') || s.includes('IB') || /\bI\b/.test(s)) {
      bv += 0.25;
    } else if (s.includes('III') || s.includes('II')) {
      bv += 0.12;
    }
  }
  return Math.max(-0.35, Math.min(2.2, bv));
}

/**
 * Convert Johnson B-V color index to sRGB star tint (smooth physical ramp).
 */
export function bvToRGB(bvIn: number): [number, number, number] {
  let bv = Number.isFinite(bvIn) ? bvIn : 0.65;
  if (bv < -0.4) bv = -0.4;
  if (bv > 2.0) bv = 2.0;

  let r = 1.0;
  let g = 1.0;
  let b = 1.0;

  if (bv < 0.0) {
    // Hot O / B stars: crisp blue-white
    const t = (bv + 0.4) / 0.4; // 0..1
    r = 0.62 + 0.34 * t;
    g = 0.74 + 0.24 * t;
    b = 1.0;
  } else if (bv < 0.4) {
    // A / early F stars: white with slight blue tint
    const t = bv / 0.4;
    r = 0.96 + 0.04 * t;
    g = 0.98 + 0.02 * t;
    b = 1.0 - 0.04 * t;
  } else if (bv < 0.85) {
    // F / G stars: solar white to warm yellow
    const t = (bv - 0.4) / 0.45;
    r = 1.0;
    g = 1.0 - 0.12 * t;
    b = 0.96 - 0.36 * t;
  } else {
    // K / M stars: golden orange to deep amber-red
    const t = Math.min(1.0, (bv - 0.85) / 1.15);
    r = 1.0;
    g = 0.88 - 0.44 * t;
    b = 0.6 - 0.56 * t;
  }

  return [r, g, b];
}

/**
 * Ballesteros (2012) empirical Teff(B-V) relation (in Kelvin).
 */
export function bvToTemperature(bvIn: number): number {
  const bv = Number.isFinite(bvIn) ? Math.max(-0.35, Math.min(2.15, bvIn)) : 0.65;
  return 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
}

/**
 * Smooth bolometric correction BC_V(T_eff) based on Flower (1996) / Torres (2010).
 * Always <= 0 (adds UV/IR energy to visual magnitude: M_bol = M_V + BC_V).
 */
export function bolometricCorrection(tempK: number): number {
  const logT = Math.log10(Math.max(2400, Math.min(45000, tempK)));
  // Anchored piecewise polynomial around solar logT = 3.762 (BC = -0.07)
  if (logT >= 3.9) {
    // Hot O/B/A stars (UV flux dominates)
    const d = logT - 3.9;
    return -0.1 - 3.0 * d - 4.2 * d * d;
  }
  if (logT >= 3.7) {
    // F/G/early-K stars (near minimum BC around 6500 K)
    const d = logT - 3.81;
    return -0.02 - 2.4 * d * d;
  }
  // Cool K/M stars (IR flux dominates rapidly below 5000 K)
  const d = 3.7 - logT;
  return -0.25 - 4.8 * d - 16.0 * d * d;
}

/**
 * Derive realistic stellar astrophysics from (mag, distPc, ci, spect) using:
 * - Distance modulus -> M_V
 * - Ballesteros (2012) -> T_eff
 * - Flower/Torres BC_V -> L_bol
 * - Stefan-Boltzmann law -> Radius (R_sun)
 * - Eker et al. piecewise mass-luminosity relation -> Mass (M_sun)
 */
export function computeStarPhysics(
  mag: number,
  distPc: number,
  ciIn: number,
  spect?: string
): StarPhysicsResult {
  const safeDist = Math.max(distPc, 0.1);
  const absMag = mag - 5 * (Math.log10(safeDist) - 1);

  const ci = Number.isFinite(ciIn) ? ciIn : spectralTypeToBV(spect);
  const temperature = bvToTemperature(ci);
  const bc = bolometricCorrection(temperature);
  const mBol = absMag + bc;

  // IAU 2015 zero-point M_bol,sun = 4.74
  const lBol = Math.pow(10, (4.74 - mBol) / 2.5);
  const lVis = Math.pow(10, (4.83 - absMag) / 2.5);

  // Stefan-Boltzmann: R / R_sun = sqrt(L_bol / L_sun) * (T_sun / T_eff)^2
  const tempRatio = 5778 / temperature;
  const radius = Math.sqrt(Math.max(lBol, 1e-8)) * tempRatio * tempRatio;

  // Estimate mass from bolometric luminosity & evolutionary class
  const s = (spect || '').trim().toUpperCase();
  let mass: number;

  if (s.startsWith('D') && radius < 0.08) {
    // White dwarf
    mass = 0.6;
  } else if (
    s.includes('IA') ||
    s.includes('IB') ||
    /\bI\b/.test(s) ||
    (lBol > 2000 && temperature < 6500)
  ) {
    // Supergiant
    mass = Math.min(45, Math.max(5.0, Math.pow(lBol, 0.25) * 1.15));
  } else if (s.includes('III') || s.includes('II') || (radius > 5 && temperature < 6000)) {
    // Giant
    mass = Math.min(12, Math.max(0.85, Math.pow(lBol, 0.26)));
  } else {
    // Main sequence piecewise mass-luminosity relation
    if (lBol < 0.03) {
      mass = Math.pow(lBol / 0.23, 1 / 2.3);
    } else if (lBol < 16) {
      mass = Math.pow(lBol, 0.25);
    } else if (lBol < 32000) {
      mass = Math.pow(lBol / 1.4, 1 / 3.5);
    } else {
      mass = Math.min(80, Math.pow(lBol / 3200, 0.5) * 20);
    }
  }

  return {
    distancePc: safeDist,
    absMag,
    luminosity: Number.isFinite(lBol) ? lBol : lVis,
    temperature,
    radius: Number.isFinite(radius) ? radius : 1.0,
    mass: Math.max(0.075, Math.min(120, Number.isFinite(mass) ? mass : 1.0)),
  };
}
