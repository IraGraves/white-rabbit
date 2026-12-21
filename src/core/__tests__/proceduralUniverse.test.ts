import { describe, expect, it } from 'vitest';
import { GalaxyMorphCode } from '../galaxyCatalogCodec';
import {
  COSMIC_HORIZON_MPC,
  createUniverseRng,
  evaluateCosmicWebDensity,
  formatProceduralGalaxyName,
  hashMpcCoords,
  LOCAL_GROUP_EXCLUSION_MPC,
  sampleProceduralGalaxy,
} from '../proceduralUniverseModel';

describe('proceduralUniverseModel (Deterministic 3D Voronoi Cosmic Web)', () => {
  it('protects the real Local Group with strict zero procedural galaxy density', () => {
    const atMilkyWay = evaluateCosmicWebDensity(0, 0, 0);
    expect(atMilkyWay.density).toBe(0);
    expect(atMilkyWay.envLabel).toBe('Local Group');

    // Andromeda (~0.78 Mpc) & Triangulum (~0.84 Mpc) stay strictly 0
    const atM31 = evaluateCosmicWebDensity(LOCAL_GROUP_EXCLUSION_MPC * 0.5, 0.2, -0.3);
    expect(atM31.density).toBe(0);

    // Beyond the CMB horizon -> 0
    const beyondCmb = evaluateCosmicWebDensity(COSMIC_HORIZON_MPC + 500, 0, 0);
    expect(beyondCmb.density).toBe(0);
  });

  it('produces real 3D Voronoi cosmic web contrast (filaments/nodes vs dark cosmic voids)', () => {
    let minD = Infinity;
    let maxD = 0;
    for (let i = 0; i < 60; i++) {
      const s = evaluateCosmicWebDensity(40 + i * 11.3, -25 + i * 7.1, 15 - i * 5.9);
      if (s.density < minD) minD = s.density;
      if (s.density > maxD) maxD = s.density;
    }
    // Filaments/nodes must be dramatically denser (> 8x) than cosmic voids!
    expect(maxD).toBeGreaterThan(minD * 8);
    expect(maxD).toBeGreaterThan(0.8);
  });

  it('is 100% deterministic and follows the Morphology-Density Relation', () => {
    const seedA = hashMpcCoords(0, 5, -3, 2);
    const seedB = hashMpcCoords(0, 5, -3, 2);
    expect(seedA).toBe(seedB);

    const clusterWeb = { density: 2.5, clusterNode: 0.9, filament: 0.8, wall: 0.9, envLabel: 'Supercluster Node' as const };
    const voidWeb = { density: 0.1, clusterNode: 0.0, filament: 0.0, wall: 0.05, envLabel: 'Cosmic Void' as const };

    const r1 = createUniverseRng(seedA);
    const r2 = createUniverseRng(seedB);
    expect(sampleProceduralGalaxy(r1, clusterWeb, 150, false)).toEqual(
      sampleProceduralGalaxy(r2, clusterWeb, 150, false)
    );

    // Count ellipticals/S0s in cluster nodes vs cosmic voids
    let ellCluster = 0;
    let ellVoid = 0;
    const rC = createUniverseRng(1001);
    const rV = createUniverseRng(1001);
    for (let i = 0; i < 400; i++) {
      const gC = sampleProceduralGalaxy(rC, clusterWeb, 120, false);
      const gV = sampleProceduralGalaxy(rV, voidWeb, 120, false);
      if (gC.morphCode === GalaxyMorphCode.Elliptical || gC.morphCode === GalaxyMorphCode.Lenticular) ellCluster++;
      if (gV.morphCode === GalaxyMorphCode.Elliptical || gV.morphCode === GalaxyMorphCode.Lenticular) ellVoid++;
    }
    expect(ellCluster).toBeGreaterThan(ellVoid * 1.8);

    const nameA = formatProceduralGalaxyName(0, 5, -3, 2, 17, GalaxyMorphCode.BarredSpiral);
    const nameB = formatProceduralGalaxyName(0, 5, -3, 2, 17, GalaxyMorphCode.BarredSpiral);
    expect(nameA).toBe(nameB);
    expect(nameA.startsWith('WRX-')).toBe(true);
  });
});
