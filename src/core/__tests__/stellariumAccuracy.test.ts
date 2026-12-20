import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AU_TO_SCENE } from '../../config';
import {
  getBodyIauPrimeMeridianRad,
  getBodyIauQuaternion,
  getEquatorialPlaneQuaternion,
} from '../planetaryOrientation';

const DEG = Math.PI / 180;
const KM_TO_SCENE = AU_TO_SCENE / 149597870.7;

function toScene(v: { x: number; y: number; z: number }): THREE.Vector3 {
  return new THREE.Vector3(v.x * AU_TO_SCENE, v.z * AU_TO_SCENE, -v.y * AU_TO_SCENE);
}

function raDecJ2000ToSceneDir(raDeg: number, decDeg: number): THREE.Vector3 {
  const ra = raDeg * DEG;
  const dec = decDeg * DEG;
  return new THREE.Vector3(
    Math.cos(dec) * Math.cos(ra),
    Math.sin(dec),
    -Math.cos(dec) * Math.sin(ra)
  ).normalize();
}

function wrapAzDiff(a: number, b: number): number {
  return ((a - b + 540) % 360) - 180;
}

function computeTopocentricAltAz(
  obsBodyPos: THREE.Vector3,
  obsBodyQuat: THREE.Quaternion,
  obsBodyRadius: number,
  latDeg: number,
  lonDeg: number,
  targetDirOrPos: THREE.Vector3,
  isDirection: boolean
): { az: number; alt: number } {
  const lat = latDeg * DEG;
  const lon = lonDeg * DEG;
  const localNormal = new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    -Math.cos(lat) * Math.sin(lon)
  ).normalize();

  const normalWorld = localNormal.clone().applyQuaternion(obsBodyQuat).normalize();
  const northAxis = new THREE.Vector3(0, 1, 0).applyQuaternion(obsBodyQuat).normalize();
  const localNorth = northAxis
    .clone()
    .addScaledVector(normalWorld, -northAxis.dot(normalWorld))
    .normalize();
  const localEast = new THREE.Vector3().crossVectors(localNorth, normalWorld).normalize();
  const obsPos = obsBodyPos.clone().addScaledVector(normalWorld, obsBodyRadius);

  const dir = isDirection
    ? targetDirOrPos.clone().normalize()
    : targetDirOrPos.clone().sub(obsPos).normalize();

  const alt = Math.asin(THREE.MathUtils.clamp(dir.dot(normalWorld), -1, 1)) / DEG;
  const az = (Math.atan2(dir.dot(localEast), dir.dot(localNorth)) / DEG + 360) % 360;
  return { az, alt };
}

describe('Stellarium 0.21.3 Astronomical Accuracy Benchmarks', () => {
  it('matches Berlin Night Sky (2026-12-20 21:00 UTC) within 0.05° for Sun, Moon, planets, stars & DSOs', () => {
    const date = new Date('2026-12-20T21:00:00Z');
    const earthPos = toScene(Astronomy.HelioVector(Astronomy.Body.Earth, date));
    const earthQuat = getBodyIauQuaternion('Earth', date)!;
    const moonPos = earthPos.clone().add(toScene(Astronomy.GeoVector(Astronomy.Body.Moon, date, true)));
    const jupPos = toScene(Astronomy.HelioVector(Astronomy.Body.Jupiter, date));
    const satPos = toScene(Astronomy.HelioVector(Astronomy.Body.Saturn, date));
    const marsPos = toScene(Astronomy.HelioVector(Astronomy.Body.Mars, date));

    // Stellarium 0.21.3 reference values (geometric altitude, azimuth)
    const checks: Array<{ name: string; target: THREE.Vector3; isDir: boolean; az: number; alt: number }> = [
      { name: 'Sun', target: new THREE.Vector3(0, 0, 0), isDir: false, az: 308.92, alt: -52.56 },
      { name: 'Moon', target: moonPos, isDir: false, az: 209.84, alt: 55.16 },
      { name: 'Mars', target: marsPos, isDir: false, az: 73.01, alt: 1.28 },
      { name: 'Jupiter', target: jupPos, isDir: false, az: 80.54, alt: 9.62 },
      { name: 'Saturn', target: satPos, isDir: false, az: 236.37, alt: 24.03 },
      { name: 'Sirius', target: raDecJ2000ToSceneDir(101.2882, -16.7253), isDir: true, az: 137.59, alt: 11.09 },
      { name: 'Polaris', target: raDecJ2000ToSceneDir(38.2538, 89.2688), isDir: true, az: 359.81, alt: 53.13 },
      { name: 'M31', target: raDecJ2000ToSceneDir(10.6863, 41.2725), isDir: true, az: 269.5, alt: 56.86 },
      { name: 'M42', target: raDecJ2000ToSceneDir(83.8279, -5.3911), isDir: true, az: 150.04, alt: 27.96 },
    ];

    for (const c of checks) {
      const res = computeTopocentricAltAz(
        earthPos,
        earthQuat,
        6371 * KM_TO_SCENE,
        52.52,
        13.405,
        c.target,
        c.isDir
      );
      expect(Math.abs(wrapAzDiff(res.az, c.az)), `${c.name} Az`).toBeLessThan(0.05);
      expect(Math.abs(res.alt - c.alt), `${c.name} Alt`).toBeLessThan(0.05);
    }
  });

  it('matches 2026 Burgos & 2027 Luxor Total Solar Eclipses dead-on (Sun & Moon aligned within 0.05°)', () => {
    // 2026-08-12 18:29:30 UTC — Burgos, Spain
    const d26 = new Date('2026-08-12T18:29:30Z');
    const e26 = toScene(Astronomy.HelioVector(Astronomy.Body.Earth, d26));
    const q26 = getBodyIauQuaternion('Earth', d26)!;
    const m26 = e26.clone().add(toScene(Astronomy.GeoVector(Astronomy.Body.Moon, d26, true)));
    const sun26 = computeTopocentricAltAz(e26, q26, 6371 * KM_TO_SCENE, 42.34, -3.7, new THREE.Vector3(), false);
    const moon26 = computeTopocentricAltAz(e26, q26, 6371 * KM_TO_SCENE, 42.34, -3.7, m26, false);

    expect(Math.abs(wrapAzDiff(sun26.az, 282.62))).toBeLessThan(0.05);
    expect(Math.abs(sun26.alt - 8.15)).toBeLessThan(0.05);
    expect(Math.abs(wrapAzDiff(sun26.az, moon26.az))).toBeLessThan(0.03);
    expect(Math.abs(sun26.alt - moon26.alt)).toBeLessThan(0.03);

    // 2027-08-02 10:05:00 UTC — Luxor, Egypt
    const d27 = new Date('2027-08-02T10:05:00Z');
    const e27 = toScene(Astronomy.HelioVector(Astronomy.Body.Earth, d27));
    const q27 = getBodyIauQuaternion('Earth', d27)!;
    const m27 = e27.clone().add(toScene(Astronomy.GeoVector(Astronomy.Body.Moon, d27, true)));
    const sun27 = computeTopocentricAltAz(e27, q27, 6371 * KM_TO_SCENE, 25.687, 32.639, new THREE.Vector3(), false);
    const moon27 = computeTopocentricAltAz(e27, q27, 6371 * KM_TO_SCENE, 25.687, 32.639, m27, false);

    expect(Math.abs(sun27.alt - 81.79)).toBeLessThan(0.05);
    expect(Math.abs(moon27.alt - 81.79)).toBeLessThan(0.05);
    expect(Math.abs(wrapAzDiff(sun27.az, 195.6))).toBeLessThan(0.1);
  });

  it('matches Southern Hemisphere (Atacama Paranal) within 0.05°', () => {
    const date = new Date('2026-06-21T04:00:00Z');
    const earthPos = toScene(Astronomy.HelioVector(Astronomy.Body.Earth, date));
    const earthQuat = getBodyIauQuaternion('Earth', date)!;
    const moonPos = earthPos.clone().add(toScene(Astronomy.GeoVector(Astronomy.Body.Moon, date, true)));

    const moon = computeTopocentricAltAz(earthPos, earthQuat, 6371 * KM_TO_SCENE, -24.627, -70.404, moonPos, false);
    const acrux = computeTopocentricAltAz(
      earthPos,
      earthQuat,
      6371 * KM_TO_SCENE,
      -24.627,
      -70.404,
      raDecJ2000ToSceneDir(186.6496, -63.0991),
      true
    );

    expect(Math.abs(wrapAzDiff(moon.az, 272.73))).toBeLessThan(0.05);
    expect(Math.abs(moon.alt - 0.0)).toBeLessThan(0.05);
    expect(Math.abs(wrapAzDiff(acrux.az, 209.59))).toBeLessThan(0.05);
    expect(Math.abs(acrux.alt - 29.93)).toBeLessThan(0.05);
  });

  it('matches Off-World Observers: Apollo 11 Moon, Mars Jezero Crater & Enceladus within 0.05°', () => {
    // 1. Moon Apollo 11 Tranquility Base (0.674°N, 23.473°E) @ 2026-12-20 21:00 UTC
    const dMoon = new Date('2026-12-20T21:00:00Z');
    const ePos = toScene(Astronomy.HelioVector(Astronomy.Body.Earth, dMoon));
    const mPos = ePos.clone().add(toScene(Astronomy.GeoVector(Astronomy.Body.Moon, dMoon, true)));
    const mQuat = getBodyIauQuaternion('Moon', dMoon)!;

    const earthFromMoon = computeTopocentricAltAz(mPos, mQuat, 1737.4 * KM_TO_SCENE, 0.674, 23.473, ePos, false);
    const sunFromMoon = computeTopocentricAltAz(mPos, mQuat, 1737.4 * KM_TO_SCENE, 0.674, 23.473, new THREE.Vector3(), false);
    expect(Math.abs(wrapAzDiff(earthFromMoon.az, 255.86))).toBeLessThan(0.05);
    expect(Math.abs(earthFromMoon.alt - 59.23)).toBeLessThan(0.05);
    expect(Math.abs(wrapAzDiff(sunFromMoon.az, 97.54))).toBeLessThan(0.05);
    expect(Math.abs(sunFromMoon.alt - 75.23)).toBeLessThan(0.05);

    // 2. Mars Jezero Crater (18.38°N, 77.58°E) @ 2026-12-20 12:00 UTC
    const dMars = new Date('2026-12-20T12:00:00Z');
    const marsPos = toScene(Astronomy.HelioVector(Astronomy.Body.Mars, dMars));
    const marsQuat = getBodyIauQuaternion('Mars', dMars)!;
    const sunFromMars = computeTopocentricAltAz(marsPos, marsQuat, 3389.5 * KM_TO_SCENE, 18.38, 77.58, new THREE.Vector3(), false);
    expect(Math.abs(wrapAzDiff(sunFromMars.az, 78.7))).toBeLessThan(0.05);
    expect(Math.abs(sunFromMars.alt - 15.63)).toBeLessThan(0.05);

    // 3. Enceladus (0°N, 0°E) in Saturn's true equatorial ring plane @ 2026-12-20 21:00 UTC
    const satPos = toScene(Astronomy.HelioVector(Astronomy.Body.Saturn, dMoon));
    const satPlane = getEquatorialPlaneQuaternion('Saturn', dMoon)!;
    const encW = getBodyIauPrimeMeridianRad('Enceladus', dMoon)!;
    const encOrbAngle = encW + Math.PI;
    const encOffset = new THREE.Vector3(
      Math.cos(encOrbAngle) * 237948 * KM_TO_SCENE,
      0,
      -Math.sin(encOrbAngle) * 237948 * KM_TO_SCENE
    ).applyQuaternion(satPlane);
    const encPos = satPos.clone().add(encOffset);
    const encQuat = getBodyIauQuaternion('Enceladus', dMoon)!;
    const sunFromEnc = computeTopocentricAltAz(encPos, encQuat, 252.1 * KM_TO_SCENE, 0, 0, new THREE.Vector3(), false);
    expect(Math.abs(wrapAzDiff(sunFromEnc.az, 98.86))).toBeLessThan(0.05);
    expect(Math.abs(sunFromEnc.alt - 1.79)).toBeLessThan(0.05);
  });
});
