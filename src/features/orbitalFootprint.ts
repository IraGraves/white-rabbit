/**
 * @file orbitalFootprint.ts
 * @description Physically exact 3D Earth-surface horizon visibility footprint for LEO/MEO/GEO spacecraft
 * (ISS, Tiangong, Hubble, GPS, Galileo, GLONASS, GEO satellites).
 *
 * For a spacecraft at orbital radius `r` above Earth's center (`R_E = 6,371 km`):
 *   - Geometric horizon half-angle: `theta = acos(R_E / r)` (e.g. ISS ~420 km -> 20.3 deg)
 *   - Surface ground-range radius: `d_km = R_E * theta` (e.g. ISS -> ~2,255 km radius / 4,510 km diameter)
 *
 * Renders on a unit-radius Earth sphere (`r = 1.0042` to clear Earth's cloud layer cleanly):
 *   1. Translucent spherical-cap ground-coverage dome (pure TSL `MeshBasicNodeMaterial`, radial rim + subtle pulse)
 *   2. Crisp closed horizon circle (`THREE.Line`, never `LineLoop`)
 *   3. Subtle inner 10° elevation visibility ring (`cos(theta_10)` practical visual-pass zone)
 *   4. Nadir drop-line connecting the spacecraft down to its sub-satellite ground point
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  clamp,
  float,
  Fn,
  pow,
  sin,
  smoothstep,
  uniform,
  uv,
  vec4,
} from 'three/tsl';

export const EARTH_MEAN_RADIUS_KM = 6371.0;

/**
 * Computes exact geometric horizon half-angle (radians) and surface ground-range radius (km)
 * for a spacecraft at altitude `altitudeKm` above Earth's surface (0° minimum elevation).
 */
export function computeHorizonFootprint(altitudeKm: number): {
  halfAngleRad: number;
  groundRadiusKm: number;
  surfaceAreaMillionKm2: number;
} {
  const safeAlt = Math.max(10, altitudeKm);
  const ratio = Math.min(0.9998, EARTH_MEAN_RADIUS_KM / (EARTH_MEAN_RADIUS_KM + safeAlt));
  const halfAngleRad = Math.acos(ratio);
  const groundRadiusKm = EARTH_MEAN_RADIUS_KM * halfAngleRad;
  // Spherical cap surface area: 2 * pi * R^2 * (1 - cos(theta))
  const areaKm2 = 2 * Math.PI * EARTH_MEAN_RADIUS_KM * EARTH_MEAN_RADIUS_KM * (1 - ratio);
  return {
    halfAngleRad,
    groundRadiusKm,
    surfaceAreaMillionKm2: areaKm2 / 1e6,
  };
}

const CAP_SEGMENTS_ANG = 72;
const CAP_RINGS = 10;
const SURFACE_RADIUS_NORM = 1.0042; // Just above Earth's 3D cloud deck (1.0032) so zero Z-fighting

export interface OrbitalFootprintVisual {
  group: THREE.Group;
  setColor: (hexOrColor: number | THREE.Color) => void;
  setOpacity: (opacity: number) => void;
  /**
   * Updates the footprint geometry & orientation in Earth-centered unit-radius coordinates
   * (`satLocalUnitEarth`: satellite vector from Earth center in units of Earth radius; length > 1.0).
   */
  update: (satLocalUnitEarth: THREE.Vector3, timeSec: number) => void;
  dispose: () => void;
}

const _up = new THREE.Vector3(0, 1, 0);
const _nadir = new THREE.Vector3();

/**
 * Creates a reusable 3D orbital visibility footprint (spherical cap + horizon rim + nadir drop-line)
 * operating in Earth-centered unit-radius space (`1.0 = Earth visual radius`).
 */
export function createOrbitalFootprintVisual(
  colorHex: number,
  initialOpacity = 0.72
): OrbitalFootprintVisual {
  const group = new THREE.Group();
  group.name = 'OrbitalVisibilityFootprint';
  group.visible = false;

  // Sub-group oriented so local +Y points along the sub-satellite nadir unit vector
  const capGroup = new THREE.Group();
  group.add(capGroup);

  // 1. Spherical-cap mesh (polar rings from pole r=0 to horizon r=1, UV.y = normalized radial fraction 0..1)
  const capVertCount = (CAP_RINGS + 1) * (CAP_SEGMENTS_ANG + 1);
  const capPositions = new Float32Array(capVertCount * 3);
  const capUvs = new Float32Array(capVertCount * 2);
  const capIndices: number[] = [];

  for (let ri = 0; ri <= CAP_RINGS; ri++) {
    const v = ri / CAP_RINGS;
    for (let si = 0; si <= CAP_SEGMENTS_ANG; si++) {
      const idx = ri * (CAP_SEGMENTS_ANG + 1) + si;
      capUvs[idx * 2] = si / CAP_SEGMENTS_ANG;
      capUvs[idx * 2 + 1] = v;
    }
  }
  for (let ri = 0; ri < CAP_RINGS; ri++) {
    for (let si = 0; si < CAP_SEGMENTS_ANG; si++) {
      const a = ri * (CAP_SEGMENTS_ANG + 1) + si;
      const b = a + 1;
      const c = (ri + 1) * (CAP_SEGMENTS_ANG + 1) + si;
      const d = c + 1;
      capIndices.push(a, c, b, b, c, d);
    }
  }

  const capGeo = new THREE.BufferGeometry();
  capGeo.setAttribute('position', new THREE.BufferAttribute(capPositions, 3));
  capGeo.setAttribute('uv', new THREE.BufferAttribute(capUvs, 2));
  capGeo.setIndex(capIndices);

  const uColor = uniform(new THREE.Color(colorHex));
  const uOpacity = uniform(initialOpacity);
  const uTime = uniform(0.0);

  const capMat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  capMat.colorNode = Fn(() => {
    const r = uv().y; // 0 at sub-satellite point -> 1 at horizon rim
    const baseFill = float(0.018).add(pow(r, 2.8).mul(0.036));
    const outerRim = smoothstep(0.86, 0.995, r).mul(0.135);
    // Subtle outward radar pulse ripple from nadir to horizon
    const pulseWave = sin(r.mul(12.56637).sub(uTime.mul(1.6))).mul(0.5).add(0.5);
    const pulse = pow(pulseWave, 4.5).mul(0.032).mul(smoothstep(0.05, 0.25, r));
    const nadirDot = float(1.0).sub(smoothstep(0.0, 0.08, r)).mul(0.22);
    const alpha = clamp(baseFill.add(outerRim).add(pulse).add(nadirDot).mul(uOpacity), 0.0, 0.36);
    return vec4(uColor.mul(alpha), 1.0);
  })();

  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.frustumCulled = false;
  capMesh.raycast = () => {};
  capMesh.renderOrder = 14;
  capGroup.add(capMesh);

  // 2. Crisp closed outer horizon circle (0° elevation)
  const rimPositions = new Float32Array((CAP_SEGMENTS_ANG + 1) * 3);
  const rimGeo = new THREE.BufferGeometry();
  rimGeo.setAttribute('position', new THREE.BufferAttribute(rimPositions, 3));
  const rimMat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: Math.min(1, initialOpacity * 0.78),
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const rimLine = new THREE.Line(rimGeo, rimMat);
  rimLine.frustumCulled = false;
  rimLine.raycast = () => {};
  rimLine.renderOrder = 15;
  capGroup.add(rimLine);

  // 3. Subtle inner 15° practical optical-pass ring (~58% of horizon half-angle)
  const innerPositions = new Float32Array((CAP_SEGMENTS_ANG + 1) * 3);
  const innerGeo = new THREE.BufferGeometry();
  innerGeo.setAttribute('position', new THREE.BufferAttribute(innerPositions, 3));
  const innerMat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: Math.min(1, initialOpacity * 0.28),
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const innerLine = new THREE.Line(innerGeo, innerMat);
  innerLine.frustumCulled = false;
  innerLine.raycast = () => {};
  innerLine.renderOrder = 15;
  capGroup.add(innerLine);

  // 4. Vertical nadir drop-line from spacecraft down to its sub-satellite point on Earth
  const dropPositions = new Float32Array(6);
  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPositions, 3));
  const dropMat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: Math.min(1, initialOpacity * 0.42),
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const dropLine = new THREE.Line(dropGeo, dropMat);
  dropLine.frustumCulled = false;
  dropLine.raycast = () => {};
  dropLine.renderOrder = 15;
  group.add(dropLine);

  let lastHalfAngle = -1;
  let currentOpacity = initialOpacity;

  const rebuildCapGeometry = (halfAngleRad: number) => {
    lastHalfAngle = halfAngleRad;
    const capAttr = capGeo.getAttribute('position') as THREE.BufferAttribute;
    const capArr = capAttr.array as Float32Array;

    for (let ri = 0; ri <= CAP_RINGS; ri++) {
      const theta = (ri / CAP_RINGS) * halfAngleRad;
      const sinT = Math.sin(theta) * SURFACE_RADIUS_NORM;
      const cosT = Math.cos(theta) * SURFACE_RADIUS_NORM;
      for (let si = 0; si <= CAP_SEGMENTS_ANG; si++) {
        const phi = (si / CAP_SEGMENTS_ANG) * Math.PI * 2;
        const off = (ri * (CAP_SEGMENTS_ANG + 1) + si) * 3;
        capArr[off] = Math.cos(phi) * sinT;
        capArr[off + 1] = cosT;
        capArr[off + 2] = Math.sin(phi) * sinT;
      }
    }
    capAttr.needsUpdate = true;

    const rimAttr = rimGeo.getAttribute('position') as THREE.BufferAttribute;
    const rimArr = rimAttr.array as Float32Array;
    const sinOuter = Math.sin(halfAngleRad) * (SURFACE_RADIUS_NORM + 0.0004);
    const cosOuter = Math.cos(halfAngleRad) * (SURFACE_RADIUS_NORM + 0.0004);
    for (let si = 0; si <= CAP_SEGMENTS_ANG; si++) {
      const phi = (si / CAP_SEGMENTS_ANG) * Math.PI * 2;
      rimArr[si * 3] = Math.cos(phi) * sinOuter;
      rimArr[si * 3 + 1] = cosOuter;
      rimArr[si * 3 + 2] = Math.sin(phi) * sinOuter;
    }
    rimAttr.needsUpdate = true;

    const innerAttr = innerGeo.getAttribute('position') as THREE.BufferAttribute;
    const innerArr = innerAttr.array as Float32Array;
    const innerTheta = halfAngleRad * 0.56;
    const sinIn = Math.sin(innerTheta) * (SURFACE_RADIUS_NORM + 0.0003);
    const cosIn = Math.cos(innerTheta) * (SURFACE_RADIUS_NORM + 0.0003);
    for (let si = 0; si <= CAP_SEGMENTS_ANG; si++) {
      const phi = (si / CAP_SEGMENTS_ANG) * Math.PI * 2;
      innerArr[si * 3] = Math.cos(phi) * sinIn;
      innerArr[si * 3 + 1] = cosIn;
      innerArr[si * 3 + 2] = Math.sin(phi) * sinIn;
    }
    innerAttr.needsUpdate = true;
  };

  return {
    group,
    setColor(hexOrColor: number | THREE.Color) {
      if (hexOrColor instanceof THREE.Color) {
        uColor.value.copy(hexOrColor);
        rimMat.color.copy(hexOrColor);
        innerMat.color.copy(hexOrColor);
        dropMat.color.copy(hexOrColor);
      } else {
        uColor.value.setHex(hexOrColor);
        rimMat.color.setHex(hexOrColor);
        innerMat.color.setHex(hexOrColor);
        dropMat.color.setHex(hexOrColor);
      }
    },
    setOpacity(opacity: number) {
      currentOpacity = Math.max(0, Math.min(1, opacity));
      uOpacity.value = currentOpacity;
      rimMat.opacity = Math.min(1, currentOpacity * 0.95);
      innerMat.opacity = Math.min(1, currentOpacity * 0.34);
      dropMat.opacity = Math.min(1, currentOpacity * 0.55);
    },
    update(satLocalUnitEarth: THREE.Vector3, timeSec: number) {
      const rNorm = satLocalUnitEarth.length();
      if (rNorm <= 1.001) {
        group.visible = false;
        return;
      }
      uTime.value = timeSec;
      const halfAngleRad = Math.acos(Math.min(0.9996, 1.0 / rNorm));
      if (Math.abs(halfAngleRad - lastHalfAngle) > 0.0025) {
        rebuildCapGeometry(halfAngleRad);
      }
      _nadir.copy(satLocalUnitEarth).divideScalar(rNorm);
      capGroup.quaternion.setFromUnitVectors(_up, _nadir);

      const dropAttr = dropGeo.getAttribute('position') as THREE.BufferAttribute;
      const dropArr = dropAttr.array as Float32Array;
      dropArr[0] = _nadir.x * SURFACE_RADIUS_NORM;
      dropArr[1] = _nadir.y * SURFACE_RADIUS_NORM;
      dropArr[2] = _nadir.z * SURFACE_RADIUS_NORM;
      dropArr[3] = satLocalUnitEarth.x;
      dropArr[4] = satLocalUnitEarth.y;
      dropArr[5] = satLocalUnitEarth.z;
      dropAttr.needsUpdate = true;
    },
    dispose() {
      capGeo.dispose();
      capMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      dropGeo.dispose();
      dropMat.dispose();
      group.parent?.remove(group);
    },
  };
}
