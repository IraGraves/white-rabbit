import { describe, expect, it } from 'vitest';
import {
  approxSunRaDecDeg,
  azimuthToCompass,
  computeObserverVisibility,
  getObserverSearchAliases,
  raDecToAltAzDeg,
  recommendedObserverFovDeg,
} from '../observerNavigation';
import {
  computeLookingGlassZoomLog,
  getSavedOrDefaultStarVisualProfile,
} from '../../../core/stars';

describe('LG-5A/5B/5D Observer Navigation, Zoom PSF & Planetarium Default', () => {
  const BERLIN = { latDeg: 52.52, lonDeg: 13.405 };
  const ATACAMA = { latDeg: -24.627, lonDeg: -70.404 };

  const M45 = { raDeg: 56.75, decDeg: 24.117 }; // Pleiades
  const M42 = { raDeg: 83.822, decDeg: -5.391 }; // Orion Nebula
  const ACRUX = { raDeg: 186.65, decDeg: -63.099 }; // Southern Cross
  const POLARIS = { raDeg: 37.954, decDeg: 89.264 }; // North Star

  it('1. M45 (Pleiades) visible on a winter night in Berlin with accurate rise/set & azimuth', () => {
    const res = computeObserverVisibility({
      ...BERLIN,
      date: new Date('2026-12-20T21:00:00Z'),
      ...M45,
      kind: 'dso',
      locale: 'de',
    });
    expect(res.state).toBe('VISIBLE');
    expect(res.isAboveHorizon).toBe(true);
    expect(res.altitudeDeg).toBeGreaterThan(45);
    expect(res.azimuthDeg).toBeGreaterThan(100);
    expect(res.nextSetDate).not.toBeNull();
  });

  it('2. M45 below horizon in Berlin gives interpolated 0° rise time (~12:34 UTC on 2026-12-20)', () => {
    const res = computeObserverVisibility({
      ...BERLIN,
      date: new Date('2026-12-20T09:00:00Z'),
      ...M45,
      kind: 'dso',
    });
    expect(res.state).toBe('BELOW_HORIZON');
    expect(res.isAboveHorizon).toBe(false);
    expect(res.nextRiseDate).not.toBeNull();
    // Geometric 0° rise in Berlin on 2026-12-20 is ~12:34 UTC (within +/- 5 min)
    const riseMin = res.nextRiseDate!.getUTCHours() * 60 + res.nextRiseDate!.getUTCMinutes();
    expect(riseMin).toBeGreaterThanOrEqual(12 * 60 + 28);
    expect(riseMin).toBeLessThanOrEqual(12 * 60 + 40);
    expect(res.nextBestNightDate).not.toBeNull();
  });

  it('3. M42 in June (near Sun / bright summer night) is SEASONALLY_UNFAVORABLE with reason', () => {
    const res = computeObserverVisibility({
      ...BERLIN,
      date: new Date('2026-06-20T12:00:00Z'),
      ...M42,
      kind: 'dso',
    });
    expect(res.state).toBe('SEASONALLY_UNFAVORABLE');
    expect(res.seasonalReason).toBe('near_sun');
    expect(res.nextBestNightDate).not.toBeNull();
  });

  it('4. M42 in March daytime in Berlin is DAYLIGHT with dark observation time tonight', () => {
    const res = computeObserverVisibility({
      ...BERLIN,
      date: new Date('2026-03-15T14:00:00Z'),
      ...M42,
      kind: 'dso',
    });
    expect(res.state).toBe('DAYLIGHT');
    expect(res.isAboveHorizon).toBe(true);
    expect(res.nextBestNightDate).not.toBeNull();
  });

  it('5. Acrux (Southern Cross) from Germany NEVER_RISES_AT_LOCATION and recommends Atacama', () => {
    const res = computeObserverVisibility({
      ...BERLIN,
      date: new Date('2026-12-20T22:00:00Z'),
      ...ACRUX,
      kind: 'star',
      locale: 'en',
    });
    expect(res.state).toBe('NEVER_RISES_AT_LOCATION');
    expect(res.neverRises).toBe(true);
    expect(res.recommendedSite?.presetId).toBe('atacama');
    expect(res.recommendedSite?.label).toContain('24.6°S');
  });

  it('6. Polaris from Atacama NEVER_RISES_AT_LOCATION and recommends a northern site', () => {
    const res = computeObserverVisibility({
      ...ATACAMA,
      date: new Date('2026-12-20T03:00:00Z'),
      ...POLARIS,
      kind: 'star',
    });
    expect(res.state).toBe('NEVER_RISES_AT_LOCATION');
    expect(res.recommendedSite).not.toBeNull();
    expect(res.recommendedSite!.latDeg).toBeGreaterThan(20);
  });

  it('7. Polaris from Berlin is circumpolar (minAlt > 0, never sets) and exact spherical minAlt >= -90', () => {
    const res = computeObserverVisibility({
      ...BERLIN,
      date: new Date('2026-12-20T22:00:00Z'),
      ...POLARIS,
      kind: 'star',
    });
    expect(res.state).toBe('VISIBLE');
    expect(res.isCircumpolar).toBe(true);
    expect(res.minAltitudeDeg).toBeGreaterThan(50);
    expect(res.minAltitudeDeg).toBeGreaterThanOrEqual(-90);
    expect(res.nextSetDate).toBeNull();
  });

  it('8. Moving object (Sun) via getRaDecAtDate returns valid daytime visibility & rise/set', () => {
    const res = computeObserverVisibility({
      ...BERLIN,
      date: new Date('2026-06-21T11:30:00Z'),
      getRaDecAtDate: approxSunRaDecDeg,
      kind: 'sun',
      isSun: true,
    });
    expect(res.state).toBe('VISIBLE');
    expect(res.altitudeDeg).toBeGreaterThan(55);
    expect(res.nextSetDate).not.toBeNull();
  });

  it('9. DE/EN compass labels, bilingual search aliases, and recommended FOVs', () => {
    expect(azimuthToCompass(90, 'de')).toBe('O');
    expect(azimuthToCompass(90, 'en')).toBe('E');
    const aa = raDecToAltAzDeg(M45.raDeg, M45.decDeg, BERLIN.latDeg, BERLIN.lonDeg, new Date('2026-12-20T21:00:00Z'));
    expect(aa.azDeg).toBeGreaterThan(100);
    expect(getObserverSearchAliases('M45', 'Pleiades')).toContain('Siebengestirn');
    expect(getObserverSearchAliases('M42', 'Orion Nebula')).toContain('Orionnebel');
    expect(recommendedObserverFovDeg('dso', 'M45', 'Pleiades')).toBe(3.5);
  });

  it('10. LG-5B continuous logarithmic zoom factor & LG-5D Planetarium default', () => {
    expect(computeLookingGlassZoomLog(60)).toBe(0);
    const z30 = computeLookingGlassZoomLog(30);
    const z10 = computeLookingGlassZoomLog(10);
    const z35 = computeLookingGlassZoomLog(3.5);
    const z1 = computeLookingGlassZoomLog(1.0);
    const z01 = computeLookingGlassZoomLog(0.1);
    expect(z30).toBeGreaterThan(0);
    expect(z10).toBeGreaterThan(z30);
    expect(z35).toBeGreaterThan(z10);
    expect(z1).toBeGreaterThan(z35);
    expect(z01).toBeCloseTo(1.0, 5);
    expect(getSavedOrDefaultStarVisualProfile()).toBe('planetarium');
  });
});
