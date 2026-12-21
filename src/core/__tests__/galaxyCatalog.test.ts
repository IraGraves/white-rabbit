import { describe, expect, it } from 'vitest';
import {
  decodeGalaxyBinary,
  encodeGalaxyBinary,
  GALAXY_BIN_HEADER_BYTES,
  GALAXY_BIN_STRIDE,
  GALAXY_FLAG_QUASAR,
  GalaxyMorphCode,
  galaxyMorphColorRGB,
  redshiftToComovingMpc,
} from '../galaxyCatalogCodec';

describe('galaxyCatalogCodec (WRGX-v1 + Planck18 Cosmology)', () => {
  it('round-trips WRGX-v1 binary galaxy records accurately', () => {
    const sample = [
      { xMpc: 12.4, yMpc: -3.2, zMpc: 8.9, sizeKpc: 42.5, morph: GalaxyMorphCode.BarredSpiral, colorIdx: 0.64, absMag: -21.45 },
      { xMpc: -185.0, yMpc: 44.5, zMpc: 92.1, sizeKpc: 110.0, morph: GalaxyMorphCode.Elliptical, colorIdx: 1.02, absMag: -22.8 },
      { xMpc: 1850.0, yMpc: -620.0, zMpc: 940.0, sizeKpc: 25.0, morph: GalaxyMorphCode.Quasar, colorIdx: -0.12, absMag: -26.5 },
    ];

    const buf = encodeGalaxyBinary(sample, GALAXY_FLAG_QUASAR);
    expect(buf.byteLength).toBe(GALAXY_BIN_HEADER_BYTES + sample.length * GALAXY_BIN_STRIDE);

    const dec = decodeGalaxyBinary(buf);
    expect(dec.count).toBe(3);
    expect(dec.flags).toBe(GALAXY_FLAG_QUASAR);
    expect(dec.posMpc[0]).toBeCloseTo(12.4, 3);
    expect(dec.posMpc[4]).toBeCloseTo(44.5, 3);
    expect(dec.sizeKpc[1]).toBeCloseTo(110.0, 2);
    expect(dec.morphs[0]).toBe(GalaxyMorphCode.BarredSpiral);
    expect(dec.morphs[2]).toBe(GalaxyMorphCode.Quasar);
    expect(dec.colorIdx[0]).toBeCloseTo(0.64, 2);
    expect(dec.absMags[2]).toBeCloseTo(-26.5, 2);
  });

  it('rejects invalid WRGX magic header', () => {
    expect(() => decodeGalaxyBinary(new ArrayBuffer(32))).toThrow(/Invalid WRGX magic/);
  });

  it('computes realistic Planck18 comoving distances across low and high redshifts', () => {
    // z = 0.01 -> ~44.4 Mpc (~145 Mly)
    expect(redshiftToComovingMpc(0.01)).toBeGreaterThan(42);
    expect(redshiftToComovingMpc(0.01)).toBeLessThan(47);
    // z = 0.5 -> ~1,950 Mpc (~6.35 Gly)
    expect(redshiftToComovingMpc(0.5)).toBeGreaterThan(1850);
    expect(redshiftToComovingMpc(0.5)).toBeLessThan(2050);
    // z = 2.0 -> ~5,300 Mpc (~17.3 Gly comoving)
    expect(redshiftToComovingMpc(2.0)).toBeGreaterThan(5000);
    expect(redshiftToComovingMpc(2.0)).toBeLessThan(5600);
  });

  it('produces distinct astrophysical colors for spirals, ellipticals, and quasars', () => {
    const spiral = galaxyMorphColorRGB(GalaxyMorphCode.Spiral, 0.4);
    const ell = galaxyMorphColorRGB(GalaxyMorphCode.Elliptical, 1.0);
    const qso = galaxyMorphColorRGB(GalaxyMorphCode.Quasar, 0.0);
    expect(spiral[2]).toBeGreaterThan(ell[2]); // Spirals bluer than ellipticals
    expect(ell[0]).toBeGreaterThan(ell[2]); // Ellipticals warm golden-red
    expect(qso[2]).toBe(1.0); // Quasars electric cyan-blue
  });
});
