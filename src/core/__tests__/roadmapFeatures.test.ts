import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AU_TO_SCENE, PARSEC_TO_SCENE } from '../../config';
import { parseTle, propagateTleInEarthRadii } from '../../features/earthConstellations';
import { exoplanetHostToScenePos } from '../../features/exoplanets';
import {
  EXTRAGALACTIC_LANDMARKS,
  raDecDistMlyToEqMpc,
} from '../../features/extragalacticUniverse';
import { latLonToPlanetLocalUnit } from '../../features/planetaryNomenclature';
import { dateToJulianDate, propagateKeplerToScene } from '../../features/smallBodies';
import { BUILTIN_TOURS, validateTourDefinition } from '../../features/tourEngine';

describe('Roadmap Astronomy & Navigation Modules', () => {
  it('maps planetographic lat/lon to exact S2 GLTF Y-up unit vectors', () => {
    const prime = latLonToPlanetLocalUnit(0, 0);
    expect(prime.x).toBeCloseTo(1, 5);
    expect(prime.y).toBeCloseTo(0, 5);
    expect(prime.z).toBeCloseTo(0, 5);

    const east90 = latLonToPlanetLocalUnit(0, 90);
    expect(east90.x).toBeCloseTo(0, 5);
    expect(east90.y).toBeCloseTo(0, 5);
    expect(east90.z).toBeCloseTo(-1, 5);

    const northPole = latLonToPlanetLocalUnit(90, 0);
    expect(northPole.y).toBeCloseTo(1, 5);
    expect(Math.hypot(northPole.x, northPole.z)).toBeLessThan(1e-6);
  });

  it('propagates both elliptical asteroids (Apophis) and hyperbolic interstellar visitors (Oumuamua)', () => {
    const pos = new THREE.Vector3();
    const jd2026 = dateToJulianDate(new Date('2026-12-20T00:00:00Z'));

    // 99942 Apophis (a=0.922 AU, e=0.191) -> radius must lie between q and Q
    const okEllip = propagateKeplerToScene(0.922, 0.191, 3.34, 204.0, 127.0, 175.0, 2461200.5, jd2026, pos);
    expect(okEllip).toBe(true);
    const rAu = pos.length() / AU_TO_SCENE;
    expect(rAu).toBeGreaterThan(0.7);
    expect(rAu).toBeLessThan(1.15);

    // 1I/'Oumuamua (a=-1.27 AU, e=1.20) at perihelion -> distance ~0.254 AU
    const okHyp = propagateKeplerToScene(-1.27, 1.2, 123.0, 24.6, 242.0, 0, 2458006.007, 2458006.007, pos, 2458006.007);
    expect(okHyp).toBe(true);
    expect(pos.length() / AU_TO_SCENE).toBeCloseTo(1.27 * 0.2, 2);
  });

  it('parses and propagates real ISS NORAD TLE to ~420 km LEO altitude', () => {
    const line1 = '1 25544U 98067A   26353.12609834  .00003584  00000+0  70952-4 0  9998';
    const line2 = '2 25544  51.6317 104.7647 0006919 144.0649 216.0806 15.49920572600426';
    const tle = parseTle('ISS (ZARYA)', line1, line2, 'stations');
    expect(tle).not.toBeNull();
    expect(tle!.semiMajorAxisKm).toBeGreaterThan(6750);
    expect(tle!.semiMajorAxisKm).toBeLessThan(6850);

    const posRe = new THREE.Vector3();
    propagateTleInEarthRadii(tle!, Date.UTC(2026, 11, 20, 0, 0, 0), posRe);
    expect(posRe.length()).toBeGreaterThan(1.05);
    expect(posRe.length()).toBeLessThan(1.09);
  });

  it('places exoplanet hosts and extragalactic landmarks at accurate 3D distances', () => {
    const prox = exoplanetHostToScenePos(217.39347, -62.67618, 1.301);
    expect(prox.length() / PARSEC_TO_SCENE).toBeCloseTo(1.301, 3);

    const m31 = EXTRAGALACTIC_LANDMARKS.find((l) => l.id === 'm31')!;
    const [mx, my, mz] = raDecDistMlyToEqMpc(m31.raDeg, m31.decDeg, m31.distMly);
    expect(Math.hypot(mx, my, mz)).toBeCloseTo(2.537 / 3.261563777, 3);
  });

  it('ships all 8 built-in Planetarium Tours with valid chapter sequences & validates custom AI tours', () => {
    expect(BUILTIN_TOURS.length).toBe(8);
    for (const tour of BUILTIN_TOURS) {
      expect(tour.steps.length).toBeGreaterThanOrEqual(2);
      for (const step of tour.steps) {
        expect(step.title.length).toBeGreaterThan(3);
        expect(step.durationSec).toBeGreaterThanOrEqual(5);
      }
    }
    const valid = validateTourDefinition({
      title: 'AI Cutaway Demo',
      steps: [
        {
          title: 'Earth Core',
          narration: 'Look inside Earth.',
          durationSec: 6,
          targetBody: 'Earth',
          visuals: { cutaway: true, interiorLabels: true },
        },
      ],
    });
    expect(valid).not.toBeNull();
    expect(valid!.steps[0].visuals?.cutaway).toBe(true);
    expect(validateTourDefinition({ title: '', steps: [] })).toBeNull();
  });
});
