/**
 * @file galaxyCatalogCodec.ts
 * @description Compact binary codec (`WRGX-v1`, 20 bytes/galaxy) for real 3D extragalactic
 * surveys (Cosmicflows-4, GLADE+/HyperLEDA, SDSS DR18 & ESA Gaia DR4 Quasars), plus Planck18
 * flat-ΛCDM redshift-to-distance conversion and Hubble morphology color/classification helpers.
 *
 * Binary layout (little-endian):
 *   Header (16 bytes):
 *     0..3:   uint32 magic = 0x58475257 ('WRGX')
 *     4..5:   uint16 version = 1
 *     6..7:   uint16 stride = 20
 *     8..11:  uint32 count
 *     12..15: uint32 flags (bit 0 = quasar survey, bit 1 = deep spectroscopic)
 *   Per-galaxy record (20 bytes):
 *     0..3:   float32 xMpc  (White Rabbit Equatorial swizzled Mpc: X = xEq)
 *     4..7:   float32 yMpc  (Y = zEq)
 *     8..11:  float32 zMpc  (Z = -yEq)
 *     12..15: float32 sizeKpc (physical diameter in kpc)
 *     16:     uint8   morphCode (0=Spiral, 1=Barred Spiral, 2=Elliptical, 3=Lenticular, 4=Irregular, 5=Quasar)
 *     17:     int8    colorIdx  (quantized color index * 50, range [-64, 127])
 *     18..19: int16   absMag100 (intrinsic absolute magnitude * 100, e.g. -2150 = -21.50)
 */

export const GALAXY_BIN_MAGIC = 0x58475257; // 'WRGX' little-endian
export const GALAXY_BIN_VERSION = 1;
export const GALAXY_BIN_HEADER_BYTES = 16;
export const GALAXY_BIN_STRIDE = 20;

export const GALAXY_FLAG_QUASAR = 1;
export const GALAXY_FLAG_SPECTROSCOPIC = 2;

export const enum GalaxyMorphCode {
  Spiral = 0,
  BarredSpiral = 1,
  Elliptical = 2,
  Lenticular = 3,
  Irregular = 4,
  Quasar = 5,
}

export interface DecodedGalaxyChunk {
  version: number;
  count: number;
  flags: number;
  /** White Rabbit Equatorial swizzled Mpc [x0, y0, z0, ...] */
  posMpc: Float32Array;
  /** Physical diameter in kpc per galaxy */
  sizeKpc: Float32Array;
  /** Morphology code (0..5) */
  morphs: Uint8Array;
  /** Color index (B-V or g-r proxy) */
  colorIdx: Float32Array;
  /** Intrinsic absolute magnitude */
  absMags: Float32Array;
}

export interface NamedGalaxyRecord {
  id: string;
  name: string;
  commonName?: string;
  messier?: string;
  hubble: string;
  morphCode: number; // 0..5
  ra: number;
  dec: number;
  distMly: number;
  diamKly: number;
  incDeg: number;
  paDeg: number;
  mag: number;
  con?: string;
}

/** Decodes a `WRGX-v1` binary buffer (16B header + 20B/galaxy). */
export function decodeGalaxyBinary(buffer: ArrayBuffer): DecodedGalaxyChunk {
  if (buffer.byteLength < GALAXY_BIN_HEADER_BYTES) {
    throw new Error(`WRGX buffer too small (${buffer.byteLength} bytes)`);
  }
  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  if (magic !== GALAXY_BIN_MAGIC) {
    throw new Error(`Invalid WRGX magic: 0x${magic.toString(16)}`);
  }
  const version = view.getUint16(4, true);
  const stride = view.getUint16(6, true);
  const count = view.getUint32(8, true);
  const flags = view.getUint32(12, true);

  if (version !== GALAXY_BIN_VERSION || stride !== GALAXY_BIN_STRIDE) {
    throw new Error(`Unsupported WRGX version=${version} stride=${stride}`);
  }

  const maxPossible = Math.floor((buffer.byteLength - GALAXY_BIN_HEADER_BYTES) / GALAXY_BIN_STRIDE);
  const safeCount = Math.min(count, maxPossible);
  const posMpc = new Float32Array(safeCount * 3);
  const sizeKpc = new Float32Array(safeCount);
  const morphs = new Uint8Array(safeCount);
  const colorIdx = new Float32Array(safeCount);
  const absMags = new Float32Array(safeCount);

  let off = GALAXY_BIN_HEADER_BYTES;
  for (let i = 0; i < safeCount; i++) {
    const i3 = i * 3;
    posMpc[i3] = view.getFloat32(off, true);
    posMpc[i3 + 1] = view.getFloat32(off + 4, true);
    posMpc[i3 + 2] = view.getFloat32(off + 8, true);
    sizeKpc[i] = view.getFloat32(off + 12, true);
    morphs[i] = view.getUint8(off + 16);
    colorIdx[i] = view.getInt8(off + 17) * 0.02;
    absMags[i] = view.getInt16(off + 18, true) * 0.01;
    off += GALAXY_BIN_STRIDE;
  }

  return { version, count: safeCount, flags, posMpc, sizeKpc, morphs, colorIdx, absMags };
}

/** Encodes galaxy records into a `WRGX-v1` binary buffer (for tests & tooling). */
export function encodeGalaxyBinary(
  galaxies: Array<{
    xMpc: number;
    yMpc: number;
    zMpc: number;
    sizeKpc: number;
    morph: number;
    colorIdx: number;
    absMag: number;
  }>,
  flags = 0
): ArrayBuffer {
  const buf = new ArrayBuffer(GALAXY_BIN_HEADER_BYTES + galaxies.length * GALAXY_BIN_STRIDE);
  const view = new DataView(buf);
  view.setUint32(0, GALAXY_BIN_MAGIC, true);
  view.setUint16(4, GALAXY_BIN_VERSION, true);
  view.setUint16(6, GALAXY_BIN_STRIDE, true);
  view.setUint32(8, galaxies.length, true);
  view.setUint32(12, flags, true);

  let off = GALAXY_BIN_HEADER_BYTES;
  for (let i = 0; i < galaxies.length; i++) {
    const g = galaxies[i];
    view.setFloat32(off, g.xMpc, true);
    view.setFloat32(off + 4, g.yMpc, true);
    view.setFloat32(off + 8, g.zMpc, true);
    view.setFloat32(off + 12, g.sizeKpc, true);
    view.setUint8(off + 16, Math.max(0, Math.min(255, g.morph | 0)));
    view.setInt8(off + 17, Math.max(-64, Math.min(127, Math.round(g.colorIdx * 50))));
    view.setInt16(off + 18, Math.max(-32767, Math.min(32767, Math.round(g.absMag * 100))), true);
    off += GALAXY_BIN_STRIDE;
  }
  return buf;
}

/**
 * Planck18 flat-ΛCDM (H0 = 67.4 km/s/Mpc, Ω_m = 0.315, Ω_Λ = 0.685)
 * numerical Gauss-Legendre comoving radial distance in Mpc from cosmological redshift `z`.
 */
export function redshiftToComovingMpc(z: number): number {
  if (!Number.isFinite(z) || z <= 0) return 0;
  // c / H0 = 299792.458 / 67.4 = 4447.959 Mpc
  const dH = 4447.959;
  const om = 0.315;
  const ol = 0.685;
  const steps = z < 0.2 ? 8 : 24;
  const dz = z / steps;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const zm = (i + 0.5) * dz;
    const zp1 = 1 + zm;
    sum += 1 / Math.sqrt(om * zp1 * zp1 * zp1 + ol);
  }
  return dH * sum * dz;
}

/** Maps a Hubble morphological code + color index to realistic astrophysical sRGB tint. */
export function galaxyMorphColorRGB(
  morphCode: number,
  colorIdx: number
): [number, number, number] {
  if (morphCode === GalaxyMorphCode.Quasar) {
    // High-z Quasars: luminous electric cyan / violet-white AGN continuum
    const t = Math.max(0, Math.min(1, (colorIdx + 0.3) / 1.2));
    return [0.48 + 0.42 * t, 0.84 - 0.16 * t, 1.0];
  }
  if (morphCode === GalaxyMorphCode.Elliptical || morphCode === GalaxyMorphCode.Lenticular) {
    // Old Population II elliptical/S0 galaxies: warm golden-amber
    const t = Math.max(0, Math.min(1, (colorIdx - 0.6) / 0.8));
    return [1.0, 0.86 - 0.14 * t, 0.64 - 0.22 * t];
  }
  if (morphCode === GalaxyMorphCode.Irregular) {
    // Starburst dwarf / irregular galaxies: crisp blue-cyan with slight H-alpha tint
    return [0.68, 0.86, 1.0];
  }
  // Spiral & Barred Spiral: blue-white star-forming arms blended with warm bulge by colorIdx
  const redT = Math.max(0, Math.min(1, (colorIdx - 0.35) / 0.85));
  return [
    0.72 + 0.28 * redT,
    0.85 + 0.03 * redT,
    1.0 - 0.34 * redT,
  ];
}

export function morphCodeLabel(code: number): string {
  switch (code) {
    case GalaxyMorphCode.Spiral:
      return 'Spiral Galaxy';
    case GalaxyMorphCode.BarredSpiral:
      return 'Barred Spiral';
    case GalaxyMorphCode.Elliptical:
      return 'Elliptical Galaxy';
    case GalaxyMorphCode.Lenticular:
      return 'Lenticular (S0)';
    case GalaxyMorphCode.Irregular:
      return 'Irregular / Dwarf';
    case GalaxyMorphCode.Quasar:
      return 'Quasar (AGN)';
    default:
      return 'Galaxy';
  }
}
