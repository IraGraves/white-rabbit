import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { solveKepler3D } from '../../features/binaryStarOrbits';
import {
  countStarsUpToMag,
  decodeStarSkyBinary,
  encodeStarSkyBinary,
  s2CellBounds,
  s2FaceUvToUnitXyz,
  s2QueryConeCells,
  s2RaDecToCell,
  s2StToUv,
  s2UnitXyzToCell,
  s2UvToSt,
  STAR_SKY_FLAG_LIVE_CONE,
  STAR_SKY_HEADER_BYTES,
  STAR_SKY_STRIDE,
} from '../starStreamingCodec';

describe('starStreamingCodec (WRST-SKY-v1 + S2 Sky Projection)', () => {
  it('round-trips WRST-SKY-v1 binary encoding sorted by magnitude', () => {
    const input = [
      { ra: 56.75, dec: 24.117, mag: 16.42, ci: 0.72 },
      { ra: 83.822, dec: -5.391, mag: 13.105, ci: Number.NaN },
      { ra: 266.416, dec: -29.007, mag: 18.95, ci: 1.48 },
    ];
    const buf = encodeStarSkyBinary(input, STAR_SKY_FLAG_LIVE_CONE);
    expect(buf.byteLength).toBe(STAR_SKY_HEADER_BYTES + input.length * STAR_SKY_STRIDE);

    const decoded = decodeStarSkyBinary(buf);
    expect(decoded.count).toBe(3);
    expect(decoded.flags).toBe(STAR_SKY_FLAG_LIVE_CONE);
    // Must be sorted ascending by magnitude
    expect(decoded.mags[0]).toBeCloseTo(13.105, 3);
    expect(decoded.mags[1]).toBeCloseTo(16.42, 3);
    expect(decoded.mags[2]).toBeCloseTo(18.95, 3);
    expect(Number.isNaN(decoded.cis[0])).toBe(true);
    expect(decoded.cis[1]).toBeCloseTo(0.72, 3);
    expect(decoded.cis[2]).toBeCloseTo(1.48, 3);
    expect(decoded.ras[1]).toBeCloseTo(56.75, 3);
    expect(decoded.decs[1]).toBeCloseTo(24.117, 3);
  });

  it('rejects invalid WRST-SKY magic header', () => {
    const bad = new ArrayBuffer(32);
    expect(() => decodeStarSkyBinary(bad)).toThrow(/Invalid WRST-SKY magic/);
  });

  it('inverts quadratic S2 UV <-> ST transform accurately across [-1, 1]', () => {
    for (const u of [-1, -0.75, -0.25, 0, 0.25, 0.75, 1]) {
      const s = s2UvToSt(u);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
      expect(s2StToUv(s)).toBeCloseTo(u, 10);
    }
  });

  it('round-trips all 6 S2 cube faces cleanly', () => {
    for (let face = 0; face < 6; face++) {
      const [x, y, z] = s2FaceUvToUnitXyz(face, 0.15, -0.25);
      const cell = s2UnitXyzToCell(x, y, z, 6);
      expect(cell.face).toBe(face);
      const bounds = s2CellBounds(cell.face, cell.z, cell.x, cell.y);
      const dot = x * bounds.cx + y * bounds.cy + z * bounds.cz;
      const angDeg = (Math.acos(Math.min(1, dot)) * 180) / Math.PI;
      expect(angDeg).toBeLessThan(bounds.radiusDeg);
    }
  });

  it('queries S2 cone cells across cube-face seams without missing the center cell', () => {
    // Point near a 3-face corner (1, 1, 1) / sqrt(3)
    const d = 1 / Math.sqrt(3);
    const cells = s2QueryConeCells(d, d, d, 2.5, 6, 16);
    expect(cells.length).toBeGreaterThanOrEqual(3);
    const facesHit = new Set(cells.map((c) => c.face));
    // Must cross onto multiple cube faces at a cube corner!
    expect(facesHit.size).toBeGreaterThanOrEqual(2);

    // Pleiades check
    const m45 = s2RaDecToCell(56.75, 24.117, 6);
    expect(m45.face).toBe(1);
  });

  it('binary-searches sorted magnitude arrays cleanly', () => {
    const mags = new Float32Array([12.8, 13.2, 14.0, 14.5, 15.1]);
    expect(countStarsUpToMag(mags, 12.0)).toBe(0);
    expect(countStarsUpToMag(mags, 12.8)).toBe(1);
    expect(countStarsUpToMag(mags, 14.2)).toBe(3);
    expect(countStarsUpToMag(mags, 20.0)).toBe(5);
  });

  it('solves 3D Keplerian binary orbits accurately at periapsis and apoapsis', () => {
    const out = new THREE.Vector3();
    const a = 20.0;
    const e = 0.6;
    // Periapsis: M = 0 -> r = a * (1 - e) = 8 AU
    solveKepler3D(0, a, e, 45, 30, 120, out);
    expect(out.length()).toBeCloseTo(a * (1 - e), 4);
    // Apoapsis: M = pi -> r = a * (1 + e) = 32 AU
    solveKepler3D(Math.PI, a, e, 45, 30, 120, out);
    expect(out.length()).toBeCloseTo(a * (1 + e), 4);
  });
});
