import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GALACTIC_DSO_3D_CATALOG, raDecDistLyToEqScene, resolveGalacticDso3DId } from '../galactic/catalog';
import {
  buildQuaternionFromForwardUp,
  formatAltitudeMeters,
  formatSpeedScenePerSec,
} from '../navigation/hudFormatters';
import {
  BRIGHT_NAV_STARS,
  CARDINALS,
  formatDecDms,
  formatRaHms,
  STELLARIUM_PRESETS,
} from '../stellarium/presets';
import { BUILTIN_TOURS, validateTourDefinition } from '../tours/builtinTours';

describe('Milestone 6 decomposed feature modules', () => {
  it('formats Stellarium RA/Dec coordinates and exposes presets & nav stars', () => {
    expect(formatRaHms(0)).toBe('00h 00m 00.0s');
    expect(formatRaHms(180)).toBe('12h 00m 00.0s');
    expect(formatDecDms(52.5)).toBe('+52° 30′ 00″');
    expect(formatDecDms(-23.5)).toBe('−23° 30′ 00″');
    expect(STELLARIUM_PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(BRIGHT_NAV_STARS.length).toBeGreaterThanOrEqual(15);
    expect(CARDINALS.length).toBe(8);
  });

  it('resolves Galactic 3D DSO aliases and computes deterministic 3D positions', () => {
    expect(GALACTIC_DSO_3D_CATALOG.length).toBeGreaterThanOrEqual(15);
    expect(resolveGalacticDso3DId('sgr a*')).toBe('sgr_a');
    expect(resolveGalacticDso3DId('M1')).toBeTruthy();
    expect(resolveGalacticDso3DId('does-not-exist')).toBeNull();
    const pos = raDecDistLyToEqScene(0, 0, 1000);
    expect(pos.x).toBeGreaterThan(0);
    expect(Math.abs(pos.y)).toBeLessThan(1e-6);
  });

  it('validates declarative TourDefinitions and rejects malformed input', () => {
    expect(BUILTIN_TOURS.length).toBeGreaterThanOrEqual(7);
    expect(validateTourDefinition(null)).toBeNull();
    expect(validateTourDefinition({ title: '', steps: [] })).toBeNull();
    const valid = validateTourDefinition({
      title: 'Test Tour',
      steps: [{ title: 'Stop 1', narration: 'Hello space', durationSec: 999 }],
    });
    expect(valid).not.toBeNull();
    expect(valid?.steps[0].durationSec).toBe(120); // clamped safely
  });

  it('formats navigation HUD altitude/speed and builds orthonormal quaternions', () => {
    expect(formatAltitudeMeters(450)).toBe('450 m');
    expect(formatAltitudeMeters(12_500)).toBe('12.5 km');
    expect(formatAltitudeMeters(250_000_000_000)).toContain('AU');
    expect(formatSpeedScenePerSec(0.001)).toContain('km/s');
    const q = buildQuaternionFromForwardUp(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Quaternion()
    );
    expect(Math.abs(q.length() - 1)).toBeLessThan(1e-5);
  });
});
