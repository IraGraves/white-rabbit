import { describe, expect, it } from 'vitest';
import {
  computeObserverVisibility,
  getObserverSearchAliases,
  recommendedObserverFovDeg,
} from '../observerNavigation';

describe('LG-5A Intelligent Observer Visibility & Navigation', () => {
  it('resolves German & English aliases for M45, M42, Crux, Polaris and bright stars', () => {
    expect(getObserverSearchAliases('M45', 'M45 — Pleiades')).toEqual(
      expect.arrayContaining(['Plejaden', 'Siebengestirn', 'M45'])
    );
    expect(getObserverSearchAliases('M42', 'M42 — Orion Nebula')).toEqual(
      expect.arrayContaining(['Orionnebel', 'M42'])
    );
    expect(getObserverSearchAliases(undefined, 'Acrux')).toEqual(
      expect.arrayContaining(['Kreuz des Südens', 'Southern Cross'])
    );
    expect(getObserverSearchAliases(undefined, 'Polaris')).toEqual(
      expect.arrayContaining(['Polarstern', 'North Star'])
    );
  });

  it('Scenario 1: Pleiades (M45) VISIBLE from Berlin on winter night', () => {
    const vis = computeObserverVisibility({
      latDeg: 52.52,
      lonDeg: 13.405,
      date: new Date('2026-12-20T21:00:00Z'),
      raDeg: 56.75,
      decDeg: 24.1167,
    });
    expect(vis.state).toBe('VISIBLE');
    expect(vis.isAboveHorizon).toBe(true);
    expect(vis.isDaylight).toBe(false);
    expect(vis.altitudeDeg).toBeGreaterThan(50);
  });

  it('Scenario 2: Pleiades (M45) BELOW_HORIZON from Berlin in morning & computes rise + best night', () => {
    const vis = computeObserverVisibility({
      latDeg: 52.52,
      lonDeg: 13.405,
      date: new Date('2026-12-20T09:00:00Z'),
      raDeg: 56.75,
      decDeg: 24.1167,
    });
    expect(vis.state).toBe('BELOW_HORIZON');
    expect(vis.isAboveHorizon).toBe(false);
    expect(vis.nextRiseDate).not.toBeNull();
    expect(vis.nextBestNightDate).not.toBeNull();
  });

  it('Scenario 3: Orion Nebula (M42) during DAYLIGHT / SEASONALLY_UNFAVORABLE in June', () => {
    const vis = computeObserverVisibility({
      latDeg: 52.52,
      lonDeg: 13.405,
      date: new Date('2026-06-21T11:30:00Z'),
      raDeg: 83.822,
      decDeg: -5.391,
    });
    expect(vis.isAboveHorizon).toBe(true);
    expect(vis.isDaylight).toBe(true);
    expect(['DAYLIGHT', 'SEASONALLY_UNFAVORABLE']).toContain(vis.state);
    expect(vis.nextBestNightDate).not.toBeNull();
  });

  it('Scenario 4: Southern Cross (Acrux, Dec -63.1°) NEVER_RISES_AT_LOCATION from Germany & recommends Atacama', () => {
    const vis = computeObserverVisibility({
      latDeg: 52.52,
      lonDeg: 13.405,
      date: new Date('2026-12-20T21:00:00Z'),
      raDeg: 186.65,
      decDeg: -63.1,
    });
    expect(vis.state).toBe('NEVER_RISES_AT_LOCATION');
    expect(vis.neverRises).toBe(true);
    expect(vis.nextRiseDate).toBeNull();
    expect(vis.recommendedSite).not.toBeNull();
    expect(vis.recommendedSite?.presetId).toBe('atacama');
  });

  it('Scenario 5: Polaris (Dec +89.3°) NEVER_RISES_AT_LOCATION from Southern Hemisphere (Atacama) & recommends northern site', () => {
    const vis = computeObserverVisibility({
      latDeg: -24.627,
      lonDeg: -70.404,
      date: new Date('2026-12-20T03:00:00Z'),
      raDeg: 37.954,
      decDeg: 89.264,
    });
    expect(vis.state).toBe('NEVER_RISES_AT_LOCATION');
    expect(vis.neverRises).toBe(true);
    expect(vis.recommendedSite).not.toBeNull();
    expect(vis.recommendedSite!.latDeg).toBeGreaterThan(20);
  });

  it('Scenario 6: Polaris circumpolar from Berlin (52.52°N)', () => {
    const vis = computeObserverVisibility({
      latDeg: 52.52,
      lonDeg: 13.405,
      date: new Date('2026-12-20T21:00:00Z'),
      raDeg: 37.954,
      decDeg: 89.264,
    });
    expect(vis.isCircumpolar).toBe(true);
    expect(vis.state).toBe('VISIBLE');
    expect(vis.altitudeDeg).toBeGreaterThan(50);
  });

  it('returns sensible telescope FOVs per object type', () => {
    expect(recommendedObserverFovDeg('dso', 'M45', 'Pleiades')).toBe(3.5);
    expect(recommendedObserverFovDeg('dso', 'M42', 'Orion Nebula')).toBe(2.8);
    expect(recommendedObserverFovDeg('moon', undefined, 'Moon')).toBe(2.2);
    expect(recommendedObserverFovDeg('planet', undefined, 'Saturn')).toBe(1.5);
  });
});
