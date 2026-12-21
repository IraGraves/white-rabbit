/**
 * @file starStreamingCodec.ts
 * @description Shared binary codec for `WRST-SKY-v1` (12 bytes/star S2 sky tiles &
 * live Gaia DR4 telescope cone tiles) plus exact Google S2 cube-face projection math
 * matching `scripts/build_gaia_dr4_sky_tiles.py` and `workers/share-links/src/index.ts` 1:1.
 */

import { bvToRGB, STAR_CI_UNKNOWN } from './starPhysics';

export const STAR_SKY_MAGIC = 0x594b5357; // 'WSKY' little-endian
export const STAR_SKY_VERSION = 1;
export const STAR_SKY_HEADER_BYTES = 16;
export const STAR_SKY_STRIDE = 12; // ra f32 + dec f32 + mag*1000 i16 + ci*1000 i16
export const STAR_SKY_FLAG_LIVE_CONE = 1;
export const STAR_FLAG_CELL_RELATIVE = 2; // Bit 1 in WRST-v2 flags for octree cells

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export interface DecodedStarSkyBin {
  version: number;
  count: number;
  flags: number;
  /** ICRS Right Ascension in degrees [0, 360) */
  ras: Float32Array;
  /** ICRS Declination in degrees [-90, +90] */
  decs: Float32Array;
  /** Johnson V apparent magnitude (strictly sorted ascending) */
  mags: Float32Array;
  /** Johnson B-V color index (NaN if unknown) */
  cis: Float32Array;
}

export interface S2SkyCellId {
  face: number;
  z: number;
  x: number;
  y: number;
}

export interface S2CellBounds {
  /** Equatorial J2000 unit center vector */
  cx: number;
  cy: number;
  cz: number;
  raDeg: number;
  decDeg: number;
  /** Conservative bounding cone half-angle in degrees covering all 4 tile corners */
  radiusDeg: number;
}

/** Decodes a `WRST-SKY-v1` (16B header + 12B/star) binary buffer. */
export function decodeStarSkyBinary(buffer: ArrayBuffer): DecodedStarSkyBin {
  if (buffer.byteLength < STAR_SKY_HEADER_BYTES) {
    throw new Error(`WRST-SKY buffer too small (${buffer.byteLength} bytes)`);
  }
  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  if (magic !== STAR_SKY_MAGIC) {
    throw new Error(`Invalid WRST-SKY magic: 0x${magic.toString(16)}`);
  }
  const version = view.getUint16(4, true);
  const stride = view.getUint16(6, true);
  const count = view.getUint32(8, true);
  const flags = view.getUint32(12, true);

  if (version !== STAR_SKY_VERSION || stride !== STAR_SKY_STRIDE) {
    throw new Error(`Unsupported WRST-SKY version=${version} stride=${stride}`);
  }

  const maxPossible = Math.floor((buffer.byteLength - STAR_SKY_HEADER_BYTES) / STAR_SKY_STRIDE);
  const safeCount = Math.min(count, maxPossible);
  const ras = new Float32Array(safeCount);
  const decs = new Float32Array(safeCount);
  const mags = new Float32Array(safeCount);
  const cis = new Float32Array(safeCount);

  let off = STAR_SKY_HEADER_BYTES;
  for (let i = 0; i < safeCount; i++) {
    ras[i] = view.getFloat32(off, true);
    decs[i] = view.getFloat32(off + 4, true);
    mags[i] = view.getInt16(off + 8, true) * 0.001;
    const ciRaw = view.getInt16(off + 10, true);
    cis[i] = ciRaw === STAR_CI_UNKNOWN ? Number.NaN : ciRaw * 0.001;
    off += STAR_SKY_STRIDE;
  }

  return { version, count: safeCount, flags, ras, decs, mags, cis };
}

/** Encodes sky stars into a `WRST-SKY-v1` binary buffer (primarily for tests & tooling). */
export function encodeStarSkyBinary(
  stars: Array<{ ra: number; dec: number; mag: number; ci: number }>,
  flags = 0
): ArrayBuffer {
  const sorted = [...stars].sort((a, b) => a.mag - b.mag);
  const buf = new ArrayBuffer(STAR_SKY_HEADER_BYTES + sorted.length * STAR_SKY_STRIDE);
  const view = new DataView(buf);
  view.setUint32(0, STAR_SKY_MAGIC, true);
  view.setUint16(4, STAR_SKY_VERSION, true);
  view.setUint16(6, STAR_SKY_STRIDE, true);
  view.setUint32(8, sorted.length, true);
  view.setUint32(12, flags, true);

  let off = STAR_SKY_HEADER_BYTES;
  for (let i = 0; i < sorted.length; i++) {
    const s = sorted[i];
    view.setFloat32(off, s.ra, true);
    view.setFloat32(off + 4, s.dec, true);
    view.setInt16(off + 8, Math.max(-32767, Math.min(32767, Math.round(s.mag * 1000))), true);
    const ciVal = Number.isFinite(s.ci)
      ? Math.max(-32767, Math.min(32767, Math.round(s.ci * 1000)))
      : STAR_CI_UNKNOWN;
    view.setInt16(off + 10, ciVal, true);
    off += STAR_SKY_STRIDE;
  }
  return buf;
}

// ============================================================================
// Exact Google S2 Quadratic Cube-Face Projection (1:1 with Worker & Python)
// ============================================================================

export function s2UvToSt(u: number): number {
  return u >= 0
    ? 0.5 * Math.sqrt(Math.max(0, 1 + 3 * u))
    : 1 - 0.5 * Math.sqrt(Math.max(0, 1 - 3 * u));
}

export function s2StToUv(s: number): number {
  return s >= 0.5 ? (4 * s * s - 1) / 3 : (1 - 4 * (1 - s) * (1 - s)) / 3;
}

export function s2FaceUvToUnitXyz(face: number, u: number, v: number): [number, number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  switch (face) {
    case 0:
      x = 1;
      y = u;
      z = v;
      break;
    case 1:
      x = -u;
      y = 1;
      z = v;
      break;
    case 2:
      x = -u;
      y = -v;
      z = 1;
      break;
    case 3:
      x = -1;
      y = -v;
      z = -u;
      break;
    case 4:
      x = v;
      y = -1;
      z = -u;
      break;
    default:
      x = v;
      y = u;
      z = -1;
      break;
  }
  const invLen = 1 / Math.hypot(x, y, z);
  return [x * invLen, y * invLen, z * invLen];
}

/** Projects a J2000 Equatorial unit vector (x, y, z) to an S2 cell `(face, z, x, y)`. */
export function s2UnitXyzToCell(x: number, y: number, z: number, level: number): S2SkyCellId {
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const az = Math.abs(z);

  let face = 0;
  let u = 0;
  let v = 0;
  if (ax >= ay && ax >= az) {
    if (x >= 0) {
      face = 0;
      u = y / x;
      v = z / x;
    } else {
      face = 3;
      u = z / x;
      v = y / x;
    }
  } else if (ay >= az) {
    if (y >= 0) {
      face = 1;
      u = -x / y;
      v = z / y;
    } else {
      face = 4;
      u = z / y;
      v = -x / y;
    }
  } else {
    if (z >= 0) {
      face = 2;
      u = -x / z;
      v = -y / z;
    } else {
      face = 5;
      u = -y / z;
      v = -x / z;
    }
  }

  const n = 1 << level;
  const ix = Math.max(0, Math.min(n - 1, Math.floor(s2UvToSt(u) * n)));
  const iy = Math.max(0, Math.min(n - 1, Math.floor(s2UvToSt(v) * n)));
  return { face, z: level, x: ix, y: iy };
}

export function s2RaDecToCell(raDeg: number, decDeg: number, level: number): S2SkyCellId {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosDec = Math.cos(dec);
  return s2UnitXyzToCell(cosDec * Math.cos(ra), cosDec * Math.sin(ra), Math.sin(dec), level);
}

export function s2CellBounds(face: number, level: number, ix: number, iy: number): S2CellBounds {
  const n = 1 << level;
  const [cx, cy, cz] = s2FaceUvToUnitXyz(face, s2StToUv((ix + 0.5) / n), s2StToUv((iy + 0.5) / n));
  let raDeg = Math.atan2(cy, cx) * RAD2DEG;
  if (raDeg < 0) raDeg += 360;
  const decDeg = Math.asin(Math.max(-1, Math.min(1, cz))) * RAD2DEG;

  let maxAngle = 0;
  for (const dx of [0, 1]) {
    for (const dy of [0, 1]) {
      const [kx, ky, kz] = s2FaceUvToUnitXyz(
        face,
        s2StToUv((ix + dx) / n),
        s2StToUv((iy + dy) / n)
      );
      const dot = Math.max(-1, Math.min(1, cx * kx + cy * ky + cz * kz));
      const ang = Math.acos(dot) * RAD2DEG;
      if (ang > maxAngle) maxAngle = ang;
    }
  }
  return { cx, cy, cz, raDeg, decDeg, radiusDeg: maxAngle };
}

export function s2CellKey(cell: S2SkyCellId): string {
  return `z${cell.z}_f${cell.face}_x${cell.x}_y${cell.y}`;
}

/**
 * Finds all S2 cells at `level` intersecting a cone centered at Equatorial unit vector
 * `(dirX, dirY, dirZ)` with half-angle `coneRadiusDeg`, sorted nearest-first.
 * Works cleanly across cube-face boundaries for both coarse (z=2..3) and fine (z=6..7) levels.
 */
export function s2QueryConeCells(
  dirX: number,
  dirY: number,
  dirZ: number,
  coneRadiusDeg: number,
  level: number,
  maxResults = 16
): Array<S2SkyCellId & { angDistDeg: number }> {
  const found = new Map<string, S2SkyCellId & { angDistDeg: number }>();

  // Build orthonormal tangent basis (t1, t2) around dir for seam-proof cone sampling
  const refX = Math.abs(dirZ) < 0.9 ? 0 : 1;
  const refY = 0;
  const refZ = Math.abs(dirZ) < 0.9 ? 1 : 0;
  let t1x = refY * dirZ - refZ * dirY;
  let t1y = refZ * dirX - refX * dirZ;
  let t1z = refX * dirY - refY * dirX;
  const t1Len = Math.hypot(t1x, t1y, t1z) || 1;
  t1x /= t1Len;
  t1y /= t1Len;
  t1z /= t1Len;
  const t2x = dirY * t1z - dirZ * t1y;
  const t2y = dirZ * t1x - dirX * t1z;
  const t2z = dirX * t1y - dirY * t1x;

  const tryAdd = (cell: S2SkyCellId) => {
    const key = s2CellKey(cell);
    if (found.has(key)) return;
    const b = s2CellBounds(cell.face, cell.z, cell.x, cell.y);
    const dot = Math.max(-1, Math.min(1, dirX * b.cx + dirY * b.cy + dirZ * b.cz));
    const angDistDeg = Math.acos(dot) * RAD2DEG;
    if (angDistDeg <= coneRadiusDeg + b.radiusDeg * 1.08) {
      found.set(key, { ...cell, angDistDeg });
    }
  };

  // Sample center + 2 concentric rings (seam-proof across face edges/corners)
  const centerCell = s2UnitXyzToCell(dirX, dirY, dirZ, level);
  tryAdd(centerCell);

  const n = 1 << level;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const nx = centerCell.x + dx;
      const ny = centerCell.y + dy;
      if (nx >= 0 && nx < n && ny >= 0 && ny < n) {
        tryAdd({ face: centerCell.face, z: level, x: nx, y: ny });
      }
    }
  }

  const rings = [coneRadiusDeg * 0.55, coneRadiusDeg * 1.05];
  for (const rDeg of rings) {
    const rRad = Math.min(Math.PI * 0.48, rDeg * DEG2RAD);
    const cosR = Math.cos(rRad);
    const sinR = Math.sin(rRad);
    for (let k = 0; k < 12; k++) {
      const phi = (k * Math.PI * 2) / 12;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const sx = dirX * cosR + (t1x * cp + t2x * sp) * sinR;
      const sy = dirY * cosR + (t1y * cp + t2y * sp) * sinR;
      const sz = dirZ * cosR + (t1z * cp + t2z * sp) * sinR;
      tryAdd(s2UnitXyzToCell(sx, sy, sz, level));
    }
  }

  return [...found.values()].sort((a, b) => a.angDistDeg - b.angDistDeg).slice(0, maxResults);
}

/**
 * Photometric magnitude -> (size, r, g, b) curve calibrated for telescopic deep-sky streaming
 * (Mag 12.6 -> 20.0) so faint Gaia DR4 stars render as crisp, colorful pinpoints on 8-bit displays
 * while brightening naturally under narrow-FOV telescope exposure (`uExposureBoost`).
 */
export function computeStreamedStarVisual(
  mag: number,
  ci: number,
  outRgb: [number, number, number]
): number {
  let intensity = 1.0;
  let size = 1.0;

  if (mag <= 11.0) {
    intensity = mag <= 2.0 ? 1.0 : Math.max(0.22, 1.0 - (mag - 2.0) * 0.085);
    const logFlux = -0.921 * mag;
    size = logFlux < -6.0 ? Math.max(1.25, 1.8 + (logFlux + 6.0) * 0.08) : Math.min(12.0, 1.8 + (logFlux + 6.0) ** 1.35 * 0.35);
  } else if (mag <= 15.2) {
    // Pre-packed Deep S2 Sky Tiles (Mag 11.0 -> 15.2)
    const t = (mag - 11.0) / 4.2; // 0..1
    intensity = 0.42 - t * 0.24; // 0.42 -> 0.18
    size = 1.75 - t * 0.55; // 1.75 -> 1.20 px
  } else {
    // Live Telescope Cone (Mag 15.2 -> 20.0)
    const t = Math.min(1.0, (mag - 15.2) / 4.8);
    intensity = 0.24 - t * 0.13; // 0.24 -> 0.11
    size = 1.25 - t * 0.35; // 1.25 -> 0.90 px
  }

  const [r, g, b] = bvToRGB(ci);
  outRgb[0] = r * intensity;
  outRgb[1] = g * intensity;
  outRgb[2] = b * intensity;
  return size;
}

/** Binary search on strictly ascending magnitude array returning count of stars with `mag <= limit`. */
export function countStarsUpToMag(mags: Float32Array, limit: number): number {
  const len = mags.length;
  const epsLimit = limit + 1e-4;
  if (len === 0 || mags[0] > epsLimit) return 0;
  if (mags[len - 1] <= epsLimit) return len;
  let low = 0;
  let high = len - 1;
  let count = 0;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (mags[mid] <= epsLimit) {
      count = mid + 1;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return count;
}
