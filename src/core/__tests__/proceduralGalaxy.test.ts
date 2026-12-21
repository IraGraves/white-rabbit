import { describe, expect, it } from 'vitest';
import {
  createSeededRng,
  evaluateGalacticDensity,
  formatProceduralStarName,
  hashSectorSeed,
  MODEL_GC_DIST_LY,
  MODEL_SUN_Z_LY,
  sampleProceduralStar,
} from '../proceduralGalaxyModel';

describe('proceduralGalaxyModel (Deterministic 3D Milky Way)', () => {
  it('guarantees strict zero density inside the real Gaia DR4 Solar Neighborhood exclusion zone', () => {
    // Exact Sun position: gcX = -26670, gcY = 0, gcZ = +65
    const atSun = evaluateGalacticDensity(-MODEL_GC_DIST_LY, 0, MODEL_SUN_Z_LY);
    expect(atSun.density).toBe(0);
    expect(atSun.sunExclusion).toBe(0);

    // 500 ly away from Sun -> still strictly 0
    const nearSun = evaluateGalacticDensity(-MODEL_GC_DIST_LY + 500, 0, MODEL_SUN_Z_LY);
    expect(nearSun.density).toBe(0);

    // 2,500 ly away along the Orion Spur -> smoothly enabled (> 0)
    const outside = evaluateGalacticDensity(-MODEL_GC_DIST_LY, 2500, 0);
    expect(outside.sunExclusion).toBe(1);
    expect(outside.density).toBeGreaterThan(0.1);
  });

  it('produces realistic galactic structure (Galactic Core >> Disk >> High Halo)', () => {
    const core = evaluateGalacticDensity(500, 200, 50);
    const arm = evaluateGalacticDensity(12000, -8000, 40);
    const highHalo = evaluateGalacticDensity(18000, 12000, 18000);
    const extragalactic = evaluateGalacticDensity(90000, 0, 0);

    expect(core.density).toBeGreaterThan(arm.density);
    expect(core.bulgeWeight).toBeGreaterThan(0.5);
    expect(arm.density).toBeGreaterThan(highHalo.density * 3);
    expect(highHalo.haloWeight).toBeGreaterThan(0.5);
    expect(extragalactic.density).toBe(0);
  });

  it('is 100% deterministic for identical sector coordinates and distinct across neighbors', () => {
    const s1 = hashSectorSeed(0, 14, -7, 2);
    const s2 = hashSectorSeed(0, 14, -7, 2);
    const sNeighbor = hashSectorSeed(0, 15, -7, 2);
    expect(s1).toBe(s2);
    expect(s1).not.toBe(sNeighbor);

    const pop = evaluateGalacticDensity(2000, 1000, 100);
    const rA = createSeededRng(s1);
    const rB = createSeededRng(s2);
    const starA = sampleProceduralStar(rA, pop, false);
    const starB = sampleProceduralStar(rB, pop, false);

    expect(starA).toEqual(starB);
    expect(starA.tempK).toBeGreaterThan(2200);
    expect(starA.radiusSolar).toBeGreaterThan(0);

    const nameA = formatProceduralStarName(0, 14, -7, 2, 42, pop);
    const nameB = formatProceduralStarName(0, 14, -7, 2, 42, pop);
    expect(nameA).toBe(nameB);
    expect(nameA).toContain('Sgr-Core WRG-');
  });
});
