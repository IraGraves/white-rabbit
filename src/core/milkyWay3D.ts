/**
 * @file milkyWay3D.ts
 * @description Scientifically aligned 3D volumetric + multi-layer Milky Way spiral galaxy
 * (plus 3D Large & Small Magellanic Clouds) placed in `deepSpace3DGroup`.
 *
 * Uses the exact transpose of the IAU J2000 Equatorial -> Galactic rotation matrix from
 * `milkyWay.ts`, centered on Sagittarius A* (26,670 ly from the Sun), so the 3D spiral
 * disk aligns to arcminute precision with the ESO 0932a 4K inner-sky panorama as the
 * camera flies out of the Orion Spur (1,000 ly -> 14,000 ly -> 200,000+ ly).
 *
 * Zero runtime cost inside the Solar System & Solar Neighborhood (<800 ly: `group.visible = false`).
 */

import * as THREE from 'three';
import { PointsNodeMaterial } from 'three/webgpu';
import {
  abs,
  clamp,
  cos,
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  instancedBufferAttribute,
  inverseSqrt,
  max,
  mix,
  positionView,
  pow,
  screenDPR,
  sign,
  sin,
  smoothstep as tslSmoothstep,
  uniform,
  uv,
  varying,
  vec2,
  vec4,
} from 'three/tsl';
import { config, PARSEC_TO_SCENE } from '../config';
import { hdrActiveNode } from './hdrPipeline';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';
import type { TslNode } from '../materials/tsl/commonNodes';

export const LY_TO_SCENE = PARSEC_TO_SCENE / 3.261563777;
export const GC_DIST_LY = 26670; // Sun -> Sagittarius A* distance (~8.18 kpc)
export const SUN_Z_OFFSET_LY = 65; // Sun sits ~65 ly north of Galactic midplane

// Exact IAU J2000 Galactic basis vectors expressed in Equatorial J2000 Cartesian (x, y, z)
// (Identical rows to milkyWay.ts so 3D disk plane matches ESO 0932a panorama seamlessly!)
export const GAL_X_EQ = [-0.0548755604, -0.8734370902, -0.4838350155] as const; // l=0°, b=0° (Sgr A*)
export const GAL_Y_EQ = [0.4941094279, -0.44482963, 0.7469822445] as const; // l=90°, b=0° (Cygnus / rotation)
export const GAL_Z_EQ = [-0.867666149, -0.1980763734, 0.4559837762] as const; // b=+90° (North Galactic Pole)

/**
 * Returns Sagittarius A* (Galactic Center) position in `universeGroup` local scene units
 * relative to the Sun at (0, 0, 0). Apply `universeGroup.rotation` for world/virtual space.
 */
export function getGalacticCenterLocalPos(): THREE.Vector3 {
  const gx = GC_DIST_LY;
  const gz = -SUN_Z_OFFSET_LY;
  const eqX = gx * GAL_X_EQ[0] + gz * GAL_Z_EQ[0];
  const eqY = gx * GAL_X_EQ[1] + gz * GAL_Z_EQ[1];
  const eqZ = gx * GAL_X_EQ[2] + gz * GAL_Z_EQ[2];
  return new THREE.Vector3(eqX * LY_TO_SCENE, eqZ * LY_TO_SCENE, -eqY * LY_TO_SCENE);
}

/**
 * Returns the North Galactic Pole unit vector in `universeGroup` local scene coordinates.
 */
export function getNorthGalacticPoleLocalDir(): THREE.Vector3 {
  return new THREE.Vector3(GAL_Z_EQ[0], GAL_Z_EQ[2], -GAL_Z_EQ[1]).normalize();
}

/**
 * Converts a world-space scene position (e.g. virtual camera position) into Galactic Cartesian
 * light-years centered on Sagittarius A* (+gx = toward Sun->GC, +gy = Galactic rotation/Cygnus, +gz = NGP).
 */
export function worldScenePosToGalacticCenterLy(
  worldPos: { x: number; y: number; z: number },
  eclipticTiltXRad: number
): { gx: number; gy: number; gz: number } {
  // Undo universeGroup.rotation.x to recover Equatorial scene coords
  const cosX = Math.cos(-eclipticTiltXRad);
  const sinX = Math.sin(-eclipticTiltXRad);
  const sx = worldPos.x;
  const sy = worldPos.y * cosX - worldPos.z * sinX;
  const sz = worldPos.y * sinX + worldPos.z * cosX;

  // Unswizzle scene (X=eqX, Y=eqZ, Z=-eqY) -> Equatorial light-years
  const eqX = sx / LY_TO_SCENE;
  const eqY = -sz / LY_TO_SCENE;
  const eqZ = sy / LY_TO_SCENE;

  // Project onto IAU J2000 Galactic basis (Sun-centered) and shift origin to Sgr A*
  const sunGx = eqX * GAL_X_EQ[0] + eqY * GAL_X_EQ[1] + eqZ * GAL_X_EQ[2];
  const sunGy = eqX * GAL_Y_EQ[0] + eqY * GAL_Y_EQ[1] + eqZ * GAL_Y_EQ[2];
  const sunGz = eqX * GAL_Z_EQ[0] + eqY * GAL_Z_EQ[1] + eqZ * GAL_Z_EQ[2];

  return {
    gx: sunGx - GC_DIST_LY,
    gy: sunGy,
    gz: sunGz + SUN_Z_OFFSET_LY,
  };
}

export interface MilkyWay3DController {
  group: THREE.Group;
  updateDistance: (
    cameraDistLy: number,
    pixelRatio: number,
    gcCamPosLy?: { gx: number; gy: number; gz: number } | null,
    galacticCloseupActive?: boolean
  ) => void;
  setVisible: (visible: boolean) => void;
  setBrightness: (val: number) => void;
}

// Fast deterministic PRNG (Mulberry32) so galaxy structure is 100% reproducible
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRand(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

/**
 * Transforms Galactic Cartesian coordinates relative to Galactic Center (in light-years)
 * into White Rabbit scene coordinates (X = EqX, Y = EqZ, Z = -EqY) relative to the Sun.
 */
function galacticCenterLyToScene(
  gcX: number,
  gcY: number,
  gcZ: number,
  out: Float32Array,
  idx3: number
): void {
  // Shift from GC-centered -> Sun-centered Galactic coordinates (Sun is at gcX = -GC_DIST_LY, gcZ = +SUN_Z_OFFSET_LY)
  const gx = gcX + GC_DIST_LY;
  const gy = gcY;
  const gz = gcZ - SUN_Z_OFFSET_LY;

  const eqX = gx * GAL_X_EQ[0] + gy * GAL_Y_EQ[0] + gz * GAL_Z_EQ[0];
  const eqY = gx * GAL_X_EQ[1] + gy * GAL_Y_EQ[1] + gz * GAL_Z_EQ[1];
  const eqZ = gx * GAL_X_EQ[2] + gy * GAL_Y_EQ[2] + gz * GAL_Z_EQ[2];

  out[idx3] = eqX * LY_TO_SCENE;
  out[idx3 + 1] = eqZ * LY_TO_SCENE;
  out[idx3 + 2] = -eqY * LY_TO_SCENE;
}

/**
 * Transforms Equatorial J2000 (raHours, decDeg, distLy) + local offset (in ly) into scene coords.
 */
function equatorialLyToScene(
  raH: number,
  decDeg: number,
  distLy: number,
  offX: number,
  offY: number,
  offZ: number,
  out: Float32Array,
  idx3: number
): void {
  const ra = (raH / 24) * Math.PI * 2;
  const dec = THREE.MathUtils.degToRad(decDeg);
  const eqX = Math.cos(dec) * Math.cos(ra) * distLy + offX;
  const eqY = Math.cos(dec) * Math.sin(ra) * distLy + offY;
  const eqZ = Math.sin(dec) * distLy + offZ;

  out[idx3] = eqX * LY_TO_SCENE;
  out[idx3 + 1] = eqZ * LY_TO_SCENE;
  out[idx3 + 2] = -eqY * LY_TO_SCENE;
}

// Analytical 2D pixel-box ERF PSF in TSL (Abramowitz & Stegun 7.1.26)
const tslGalErf2 = Fn(([x_immutable]: [TslNode]) => {
  const x = vec2(x_immutable);
  const s = sign(x);
  const a = abs(x);
  const t = vec2(1.0).div(a.mul(0.3275911).add(1.0));
  const poly = t
    .mul(1.061405429)
    .sub(1.453152027)
    .mul(t)
    .add(1.421413741)
    .mul(t)
    .sub(0.284496736)
    .mul(t)
    .add(0.254829592);
  const y = vec2(1.0).sub(poly.mul(t).mul(exp(a.mul(a).negate())));
  return s.mul(y);
});

const tslGalErfBox2D = Fn(([pPx_immutable, sigmaPx_immutable]: [TslNode, TslNode]) => {
  const pPx = vec2(pPx_immutable);
  const sigmaPx = float(sigmaPx_immutable);
  const inv = float(0.70710678).div(max(sigmaPx, 0.05));
  const d = tslGalErf2(pPx.add(0.5).mul(inv))
    .sub(tslGalErf2(pPx.sub(0.5).mul(inv)))
    .mul(0.5);
  return max(float(0.0), d.x.mul(d.y));
});

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds the 3D Milky Way Spiral Galaxy + 3D Magellanic Clouds inside `deepSpace3DGroup`.
 */
export function createMilkyWay3D(deepSpace3DGroup: THREE.Object3D): MilkyWay3DController {
  const group = new THREE.Group();
  group.name = 'MilkyWay3D';
  group.visible = false; // Zero GPU cost inside Solar System (<800 ly)
  deepSpace3DGroup.add(group);

  const rng = mulberry32(421984);

  // Palette (astrophysically realistic Milky Way colors — inspired by Gaia DR3 & Hubble/Spitzer)
  const colCoreHot = new THREE.Color(0xfff1d6);
  const colBarWarm = new THREE.Color(0xebb067);
  const colDiskGold = new THREE.Color(0xdca874);
  const colArmInner = new THREE.Color(0xdbe8ff);
  const colArmOuter = new THREE.Color(0x76b0ff);
  const colOBBright = new THREE.Color(0x9ecaff);
  const colHII = new THREE.Color(0xff5e92);
  const colLMC = new THREE.Color(0xb2d2ff);
  const colDustDark = new THREE.Color(0x090402);
  const colDustWarm = new THREE.Color(0x1a0d07);
  const tmpCol = new THREE.Color();

  // Galactic bar tilt (~28° relative to Sun-GC line, matching Spitzer/Gaia measurements)
  const barAngle = THREE.MathUtils.degToRad(28);
  const cosBar = Math.cos(barAngle);
  const sinBar = Math.sin(barAngle);

  // 10 organic inter-arm spurs / feathers so the galaxy reads as a real flocculent barred spiral,
  // never four overly uniform tubes
  const SPURS = Array.from({ length: 10 }, (_, idx) => {
    const baseArm = idx % 4;
    const t0 = 0.16 + ((idx * 0.173) % 0.62);
    const r0 = 7500 + t0 * 44000;
    const armOffset = baseArm * (Math.PI * 0.5) + barAngle + 0.15;
    const theta0 = armOffset - Math.log(r0 / 6800) * 3.65;
    return { r0, theta0, lenRad: 0.34 + (idx % 3) * 0.12, pitch: 2.35 + (idx % 2) * 0.45 };
  });

  // Helper to sample a point on our 4 logarithmic spiral arms + spurs + Orion Spur (in GC-centered light-years)
  // Spiral arms wind clockwise when viewed from North Galactic Pole (+gz) — matching real Milky Way!
  const sampleDiskPoint = (
    layer: 'nebula' | 'star' | 'dust'
  ): { x: number; y: number; z: number; col: THREE.Color; alpha: number; sizeLy: number } => {
    const isNebula = layer === 'nebula';
    const isDust = layer === 'dust';
    const roll = rng();

    if (isDust) {
      // Dark absorbing dust lanes trace the concave inner shock edges of spiral arms & equatorial midplane
      if (roll < 0.14) {
        // Nuclear dust ring & bar lane (~2.5 kly .. 14 kly)
        const r = 2400 + Math.pow(rng(), 0.85) * 12500;
        const a = rng() * Math.PI * 2;
        const bx = Math.cos(a) * r * 1.45;
        const by = Math.sin(a) * r * 0.56;
        const x = bx * cosBar - by * sinBar;
        const y = bx * sinBar + by * cosBar;
        const z = gaussianRand(rng) * 190;
        tmpCol.copy(colDustDark).lerp(colDustWarm, rng() * 0.55);
        return {
          x,
          y,
          z,
          col: tmpCol,
          alpha: 0.28 + rng() * 0.24,
          sizeLy: 1350 + rng() * 1450,
        };
      }
      if (roll < 0.24) {
        // Orion–Cygnus local dust filament
        const u = gaussianRand(rng) * 0.42;
        const theta = Math.PI - u * 0.58;
        const rSpur = GC_DIST_LY * Math.exp((Math.PI - theta) / 3.65);
        const rr = Math.max(12000, rSpur - 480 + gaussianRand(rng) * 780);
        const x = Math.cos(theta) * rr;
        const y = Math.sin(theta) * rr;
        const z = gaussianRand(rng) * 160;
        const taper = Math.exp(-u * u * 1.5);
        tmpCol.copy(colDustDark).lerp(colDustWarm, rng() * 0.5);
        return {
          x,
          y,
          z,
          col: tmpCol,
          alpha: (0.24 + rng() * 0.22) * taper,
          sizeLy: 1200 + rng() * 1300,
        };
      }
      // Concave inner dust lanes along all 4 spiral arms (thin equatorial sheet, |z| ~ 180 ly!)
      const armIdx = Math.floor(rng() * 4);
      const isPrimary = armIdx === 0 || armIdx === 2;
      const t = Math.pow(rng(), 0.82);
      const r = 6400 + t * 43500;
      const armOffset = armIdx * (Math.PI * 0.5) + barAngle + 0.15;
      // Offset slightly inward (+0.075 rad) so dark dust lanes hug the inner shock front of bright star arms
      const theta = armOffset - Math.log(r / 6800) * 3.65 + 0.075;
      const dTheta = gaussianRand(rng) * (0.048 + 0.085 * t);
      const dR = gaussianRand(rng) * (520 + 1200 * t);
      const rr = Math.max(4600, r + dR);
      const x = Math.cos(theta + dTheta) * rr;
      const y = Math.sin(theta + dTheta) * rr;
      const z = gaussianRand(rng) * (150 + 170 * t);
      const radialFade = 1.0 - smoothstep(0.62, 1.0, t) * 0.78;
      tmpCol.copy(colDustDark).lerp(colDustWarm, rng() * 0.48);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: (0.26 + rng() * 0.26) * (isPrimary ? 1.0 : 0.78) * radialFade,
        sizeLy: 1350 + (1550 + rng() * 900) * (0.55 + 0.65 * t),
      };
    }

    if (roll < 0.07) {
      // 1a. Soft spherical Nuclear Bulge (eliminates any harsh bright bar line at r -> 0!)
      const r = Math.pow(rng(), 1.45) * 5800;
      const u = rng() * 2 - 1;
      const phi = rng() * Math.PI * 2;
      const sxy = Math.sqrt(Math.max(0, 1 - u * u));
      const x = r * sxy * Math.cos(phi);
      const y = r * sxy * Math.sin(phi);
      const z = r * u * 0.56;
      const coreT = Math.exp(-r / 2800);
      tmpCol.copy(colBarWarm).lerp(colCoreHot, 0.35 + 0.55 * coreT);
      if (isNebula) {
        return {
          x,
          y,
          z,
          col: tmpCol,
          alpha: 0.016 + 0.024 * coreT,
          sizeLy: 2100 + 1600 * (1 - coreT * 0.4),
        };
      }
      const lum = Math.pow(rng(), 2.3);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: (0.06 + 0.28 * lum) * (0.45 + 0.55 * coreT),
        sizeLy: 0.48 + 0.85 * lum,
      };
    }

    if (roll < 0.17) {
      // 1b. Galactic Central Bar (full, organic warm-golden oval bar, tilted 28°)
      const r = Math.pow(rng(), 1.28) * 14000;
      const a = rng() * Math.PI * 2;
      const bx = Math.cos(a) * r * 1.42;
      const by = Math.sin(a) * r * 0.66;
      const x = bx * cosBar - by * sinBar;
      const y = bx * sinBar + by * cosBar;
      const thick = 560 + 1500 * Math.exp(-r / 5200);
      const z = gaussianRand(rng) * thick * 0.52;
      const coreT = Math.exp(-r / 5000);
      tmpCol.copy(colDiskGold).lerp(colBarWarm, 0.6).lerp(colCoreHot, coreT * 0.65);
      if (isNebula) {
        return {
          x,
          y,
          z,
          col: tmpCol,
          alpha: 0.016 + 0.022 * coreT,
          sizeLy: 2200 + 1900 * (1 - coreT * 0.35),
        };
      }
      const lum = Math.pow(rng(), 2.35);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: (0.075 + 0.34 * lum) * (0.5 + 0.5 * coreT),
        sizeLy: 0.48 + 0.95 * lum + 0.18 * coreT,
      };
    }

    if (roll < 0.194) {
      // 2. Orion–Cygnus Local Spur (delicate minor bridge passing through the Sun at gcX = -26,670, gcY = 0!)
      const u = gaussianRand(rng) * 0.46;
      const spurPitch = 3.65;
      const theta = Math.PI - u * 0.58;
      const rSpur = GC_DIST_LY * Math.exp((Math.PI - theta) / spurPitch);
      const dR = gaussianRand(rng) * 1350;
      const rr = Math.max(12000, rSpur + dR);
      const x = Math.cos(theta) * rr;
      const y = Math.sin(theta) * rr;
      const z = gaussianRand(rng) * 280;
      const isKnot = rng() < 0.045;
      const taper = Math.exp(-u * u * 1.4);
      const specRoll = rng();
      if (isKnot) {
        tmpCol.copy(colHII);
      } else if (specRoll < 0.45) {
        tmpCol.copy(colArmInner).lerp(colOBBright, rng() * 0.6);
      } else if (specRoll < 0.78) {
        tmpCol.copy(colCoreHot).lerp(colArmInner, 0.4);
      } else {
        tmpCol.copy(colBarWarm).lerp(colCoreHot, 0.35);
      }
      if (isNebula) {
        return {
          x,
          y,
          z,
          col: tmpCol,
          alpha: (isKnot ? 0.032 : 0.016) * taper,
          sizeLy: isKnot ? 1050 : 2100 + rng() * 900,
        };
      }
      const lum = Math.pow(rng(), 2.3);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: (0.08 + 0.48 * lum) * taper,
        sizeLy: 0.48 + 1.15 * lum,
      };
    }

    if (roll < 0.31) {
      // 2b. Organic inter-arm spiral spurs / feathers (breaks up robotic 4-arm symmetry into real star clouds!)
      const sp = SPURS[Math.floor(rng() * SPURS.length)];
      const u = Math.pow(rng(), 0.9);
      const theta = sp.theta0 - u * sp.lenRad;
      const r = sp.r0 * Math.exp((u * sp.lenRad) / sp.pitch) + gaussianRand(rng) * (850 + 1150 * u);
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      const z = gaussianRand(rng) * 300;
      const taper = Math.sin(Math.min(1, u) * Math.PI * 0.9 + 0.15);
      tmpCol.copy(colArmInner).lerp(colArmOuter, 0.35 + rng() * 0.4).lerp(colDiskGold, rng() * 0.4);
      if (isNebula) {
        return {
          x,
          y,
          z,
          col: tmpCol,
          alpha: 0.02 * taper,
          sizeLy: 1900 + rng() * 1150,
        };
      }
      const lum = Math.pow(rng(), 2.35);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: (0.08 + 0.46 * lum) * taper,
        sizeLy: 0.46 + 1.05 * lum,
      };
    }

    if (roll < 0.77) {
      // 3. Four Major Logarithmic Spiral Arms:
      // Perseus, Scutum-Centaurus (stronger primary pair), Sagittarius-Carina, Norma-Outer
      const armIdx = Math.floor(rng() * 4);
      const isPrimary = armIdx === 0 || armIdx === 2;
      const t = Math.pow(rng(), 0.78);
      const r = 6400 + t * 47600; // 6.4 kly .. 54 kly (~108 kly diameter)
      const pitchK = 3.65;
      const armOffset = armIdx * (Math.PI * 0.5) + barAngle + 0.15;
      const theta = armOffset - Math.log(r / 6800) * pitchK;
      // Multi-scale clumpy star-cloud width: dense spine + broad overlapping star-cloud wings
      const inSpine = rng() < 0.52;
      const armWidthAngle = (inSpine ? 0.07 + 0.125 * t : 0.18 + 0.28 * t) * (isPrimary ? 0.92 : 1.14);
      const dTheta = gaussianRand(rng) * armWidthAngle;
      const dR = gaussianRand(rng) * ((inSpine ? 800 : 1850) + (inSpine ? 1650 : 2950) * t);
      const rr = Math.max(4600, r + dR);
      const x = Math.cos(theta + dTheta) * rr;
      const y = Math.sin(theta + dTheta) * rr;
      // Realistically thin stellar disk (~240..420 ly scale height so edge-on view looks sleek, not puffy!)
      const z = gaussianRand(rng) * (240 + 230 * t);

      const isHII = inSpine && rng() < 0.045 && t > 0.1 && t < 0.85;
      if (isHII) {
        tmpCol.copy(colHII);
      } else {
        const innerMix = Math.exp(-t * 2.1);
        const popRoll = rng();
        if (popRoll < 0.46) {
          tmpCol.copy(colArmOuter).lerp(colArmInner, 0.48 + rng() * 0.34).lerp(colBarWarm, innerMix * 0.62);
        } else if (popRoll < 0.8) {
          tmpCol.copy(colCoreHot).lerp(colArmInner, 0.38 + rng() * 0.3).lerp(colBarWarm, innerMix * 0.45);
        } else {
          tmpCol.copy(colDiskGold).lerp(colBarWarm, 0.55);
        }
      }
      const armStrength = isPrimary ? 1.0 : 0.78;
      const radialFade = 1.0 - smoothstep(0.64, 1.0, t) * 0.72;
      if (isNebula) {
        return {
          x,
          y,
          z,
          col: tmpCol,
          alpha: (isHII ? 0.044 : 0.028) * armStrength * radialFade,
          sizeLy: isHII ? 1050 + rng() * 600 : 2050 + (1750 + rng() * 800) * t,
        };
      }
      // Power-law luminosity function: huge cloud of faint star-dust + sparkling OB beacons
      const lum = Math.pow(rng(), 2.45);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: (0.08 + 0.74 * lum) * armStrength * radialFade,
        sizeLy: 0.45 + 1.45 * lum + (isHII ? 0.32 : 0),
      };
    }

    // 4. Continuous Exponential Inter-Arm Star Cloud & Diffuse Halo (23% — binds arms into one silky star cloud!)
    const isHalo = rng() < 0.2;
    const r = Math.pow(rng(), isHalo ? 0.85 : 0.74) * (isHalo ? 58000 : 50000);
    const a = rng() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const z = isHalo
      ? gaussianRand(rng) * (2000 + 5800 * Math.exp(-r / 22000))
      : gaussianRand(rng) * (340 + 420 * Math.exp(-r / 18000));
    const innerT = Math.exp(-r / 19000);
    tmpCol.copy(colDiskGold).lerp(colCoreHot, innerT * 0.48).lerp(colArmInner, Math.min(1, r / 46000) * 0.48);
    if (isNebula) {
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: isHalo ? 0.008 : 0.02 * (0.35 + 0.65 * innerT),
        sizeLy: isHalo ? 3500 : 2600 + rng() * 1200,
      };
    }
    const lum = Math.pow(rng(), 2.35);
    return {
      x,
      y,
      z,
      col: tmpCol,
      alpha: (isHalo ? 0.065 + 0.26 * lum : 0.095 + 0.42 * lum) * (0.42 + 0.58 * innerT),
      sizeLy: 0.44 + 0.92 * lum,
    };
  };

  // --- LAYER 1: Fine Filamental Unresolved Starlight Haze (~5,550 delicate textured clouds) ---
  const NEBULA_MW = 5200;
  const NEBULA_LMC = 230;
  const NEBULA_SMC = 120;
  const TOTAL_NEB = NEBULA_MW + NEBULA_LMC + NEBULA_SMC;

  const nebPos = new Float32Array(TOTAL_NEB * 3);
  const nebCol = new Float32Array(TOTAL_NEB * 3);
  const nebSize = new Float32Array(TOTAL_NEB);
  const nebAlpha = new Float32Array(TOTAL_NEB);
  const nebSeed = new Float32Array(TOTAL_NEB);

  for (let i = 0; i < NEBULA_MW; i++) {
    const s = sampleDiskPoint('nebula');
    galacticCenterLyToScene(s.x, s.y, s.z, nebPos, i * 3);
    nebCol[i * 3] = s.col.r;
    nebCol[i * 3 + 1] = s.col.g;
    nebCol[i * 3 + 2] = s.col.b;
    nebSize[i] = s.sizeLy * LY_TO_SCENE;
    nebAlpha[i] = s.alpha;
    nebSeed[i] = rng() * 6.2831853;
  }

  // LMC (~163 kly, barred irregular star cloud) & SMC (~200 kly) delicate unresolved starlight haze
  for (let i = 0; i < NEBULA_LMC; i++) {
    const idx = NEBULA_MW + i;
    const isTarantula = i < 16;
    const isBar = !isTarantula && i < 110;
    const spreadX = isTarantula ? 850 : isBar ? 3200 : 3400;
    const spreadY = isTarantula ? 850 : isBar ? 1150 : 2800;
    equatorialLyToScene(
      5.39,
      -69.76,
      163000,
      gaussianRand(rng) * spreadX + (isTarantula ? 1100 : 0),
      gaussianRand(rng) * spreadY + (isTarantula ? 450 : 0),
      gaussianRand(rng) * 1600,
      nebPos,
      idx * 3
    );
    const c = isTarantula ? colHII : isBar ? colCoreHot : colLMC;
    nebCol[idx * 3] = c.r;
    nebCol[idx * 3 + 1] = c.g;
    nebCol[idx * 3 + 2] = c.b;
    nebSize[idx] = (isTarantula ? 1250 : 2100) * LY_TO_SCENE;
    nebAlpha[idx] = isTarantula ? 0.055 : isBar ? 0.032 : 0.022;
    nebSeed[idx] = rng() * 6.2831853;
  }
  for (let i = 0; i < NEBULA_SMC; i++) {
    const idx = NEBULA_MW + NEBULA_LMC + i;
    equatorialLyToScene(
      0.88,
      -72.83,
      200000,
      gaussianRand(rng) * 2100,
      gaussianRand(rng) * 1650,
      gaussianRand(rng) * 1300,
      nebPos,
      idx * 3
    );
    nebCol[idx * 3] = colLMC.r;
    nebCol[idx * 3 + 1] = colLMC.g;
    nebCol[idx * 3 + 2] = colLMC.b;
    nebSize[idx] = 1850 * LY_TO_SCENE;
    nebAlpha[idx] = 0.024;
    nebSeed[idx] = rng() * 6.2831853;
  }

  const nebPosAttr = makeInstancedAttr(nebPos, 3);
  const nebColAttr = makeInstancedAttr(nebCol, 3);
  const nebSizeAttr = makeInstancedAttr(nebSize, 1);
  const nebAlphaAttr = makeInstancedAttr(nebAlpha, 1);
  const nebSeedAttr = makeInstancedAttr(nebSeed, 1);

  const nebUniforms = {
    uFade: uniform(0.0),
    uBrightness: uniform(config.milkyWayBrightness),
    uPixelRatio: uniform(Math.min(window.devicePixelRatio || 1, 2)),
    uScalePx: uniform(780.0),
  };

  const nebMat = new PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: false,
    fog: false,
  }) as PointsNodeMaterial & { uniforms?: typeof nebUniforms };

  const nebPosNode: TslNode = instancedBufferAttribute(nebPosAttr);
  const nebColNode: TslNode = instancedBufferAttribute(nebColAttr);
  const nebSizeNode: TslNode = instancedBufferAttribute(nebSizeAttr);
  const nebAlphaNode: TslNode = instancedBufferAttribute(nebAlphaAttr);
  const nebSeedNode: TslNode = instancedBufferAttribute(nebSeedAttr);

  nebMat.positionNode = nebPosNode;
  const nebDist = max(positionView.z.negate(), 1.0);
  // Smoothly suppress nearby unresolved haze (< ~24 kly from camera) so flying through the Orion Spur
  // or visiting Sgr A* shows crisp resolved 3D stars rather than blurry cotton-ball quads!
  const nebNearFade = tslSmoothstep(2.6e10, 8.2e10, nebDist);
  const vNebAlpha: TslNode = varying(
    nebAlphaNode
      .mul(nebUniforms.uFade)
      .mul(nebUniforms.uBrightness.mul(0.95))
      .mul(nebNearFade),
    'vMwNebAlpha'
  );
  const vNebColor: TslNode = varying(nebColNode, 'vMwNebColor');
  const vNebSeed: TslNode = varying(nebSeedNode, 'vMwNebSeed');
  const nebPtCss = nebSizeNode.mul(nebUniforms.uScalePx).div(nebDist);
  nebMat.sizeNode = clamp(nebPtCss, 0.9, 64.0);

  // Filamental procedural micro-texture so unresolved starlight reads as wispy star-dust, never round balls
  nebMat.colorNode = Fn(() => {
    const p = uv().sub(vec2(0.5));
    const r2 = dot(p, p);
    If(r2.greaterThan(0.25), () => {
      Discard();
    });
    const cs = cos(vNebSeed);
    const sn = sin(vNebSeed);
    const pr = vec2(p.x.mul(cs).sub(p.y.mul(sn)), p.x.mul(sn).add(p.y.mul(cs)));
    const wispA = sin(pr.x.mul(13.0).add(vNebSeed)).mul(cos(pr.y.mul(9.5).sub(vNebSeed.mul(0.7))));
    const wispB = sin(pr.x.mul(23.0).sub(pr.y.mul(17.0)).add(vNebSeed.mul(1.7)));
    const grain = float(0.68).add(wispA.mul(0.22)).add(wispB.mul(0.14));
    const anisoR2 = pr.x.mul(pr.x).mul(0.82).add(pr.y.mul(pr.y).mul(1.32));
    const falloff = exp(anisoR2.mul(-11.0))
      .mul(float(1.0).sub(tslSmoothstep(0.14, 0.25, r2)))
      .mul(max(grain, 0.12));
    // HDR calibration: rein in broad diffuse haze in HDR so equatorial dark dust lanes stay razor-sharp
    const hdrHazeScale = mix(float(1.0), float(0.74), hdrActiveNode);
    return vec4(vNebColor.mul(falloff).mul(vNebAlpha).mul(hdrHazeScale), 1.0);
  })();
  nebMat.uniforms = nebUniforms;

  const nebPoints = createInstancedPointsSprite(nebMat, TOTAL_NEB, 'MilkyWay3DNebulae');
  nebPoints.renderOrder = -6;
  group.add(nebPoints);

  // --- LAYER 2: 3D Dark Absorbing Equatorial & Spiral-Arm Dust Lanes (~3,400 wispy filaments) ---
  const TOTAL_DUST = 3400;
  const dustPos = new Float32Array(TOTAL_DUST * 3);
  const dustCol = new Float32Array(TOTAL_DUST * 3);
  const dustSize = new Float32Array(TOTAL_DUST);
  const dustAlpha = new Float32Array(TOTAL_DUST);
  const dustSeed = new Float32Array(TOTAL_DUST);

  for (let i = 0; i < TOTAL_DUST; i++) {
    const s = sampleDiskPoint('dust');
    galacticCenterLyToScene(s.x, s.y, s.z, dustPos, i * 3);
    dustCol[i * 3] = s.col.r;
    dustCol[i * 3 + 1] = s.col.g;
    dustCol[i * 3 + 2] = s.col.b;
    dustSize[i] = s.sizeLy * LY_TO_SCENE;
    dustAlpha[i] = s.alpha;
    dustSeed[i] = rng() * 6.2831853;
  }

  const dustPosAttr = makeInstancedAttr(dustPos, 3);
  const dustColAttr = makeInstancedAttr(dustCol, 3);
  const dustSizeAttr = makeInstancedAttr(dustSize, 1);
  const dustAlphaAttr = makeInstancedAttr(dustAlpha, 1);
  const dustSeedAttr = makeInstancedAttr(dustSeed, 1);

  const dustUniforms = {
    uFade: uniform(0.0),
    uScalePx: uniform(780.0),
  };

  const dustMat = new PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.NormalBlending,
    sizeAttenuation: false,
    fog: false,
  }) as PointsNodeMaterial & { uniforms?: typeof dustUniforms };

  const dustPosNode: TslNode = instancedBufferAttribute(dustPosAttr);
  const dustColNode: TslNode = instancedBufferAttribute(dustColAttr);
  const dustSizeNode: TslNode = instancedBufferAttribute(dustSizeAttr);
  const dustAlphaNode: TslNode = instancedBufferAttribute(dustAlphaAttr);
  const dustSeedNode: TslNode = instancedBufferAttribute(dustSeedAttr);

  dustMat.positionNode = dustPosNode;
  const dustDist = max(positionView.z.negate(), 1.0);
  const dustNearFade = tslSmoothstep(2.4e10, 7.6e10, dustDist);
  const vDustAlpha: TslNode = varying(
    dustAlphaNode.mul(dustUniforms.uFade).mul(dustNearFade),
    'vMwDustAlpha'
  );
  const vDustColor: TslNode = varying(dustColNode, 'vMwDustColor');
  const vDustSeed: TslNode = varying(dustSeedNode, 'vMwDustSeed');
  const dustPtCss = dustSizeNode.mul(dustUniforms.uScalePx).div(dustDist);
  dustMat.sizeNode = clamp(dustPtCss, 0.8, 52.0);

  dustMat.colorNode = Fn(() => {
    const p = uv().sub(vec2(0.5));
    const r2 = dot(p, p);
    If(r2.greaterThan(0.25), () => {
      Discard();
    });
    const cs = cos(vDustSeed);
    const sn = sin(vDustSeed);
    const pr = vec2(p.x.mul(cs).sub(p.y.mul(sn)), p.x.mul(sn).add(p.y.mul(cs)));
    const streak = float(0.62)
      .add(sin(pr.x.mul(15.0).add(vDustSeed)).mul(0.24))
      .add(cos(pr.y.mul(19.0).sub(pr.x.mul(9.0))).mul(0.18));
    const anisoR2 = pr.x.mul(pr.x).mul(0.7).add(pr.y.mul(pr.y).mul(1.75));
    const falloff = exp(anisoR2.mul(-10.5))
      .mul(float(1.0).sub(tslSmoothstep(0.14, 0.25, r2)))
      .mul(max(streak, 0.1));
    const a = clamp(falloff.mul(vDustAlpha), 0.0, 0.72);
    If(a.lessThan(0.008), () => {
      Discard();
    });
    return vec4(vDustColor, a);
  })();
  dustMat.uniforms = dustUniforms;

  const dustPoints = createInstancedPointsSprite(dustMat, TOTAL_DUST, 'MilkyWay3DDustLanes');
  dustPoints.renderOrder = -5.5;
  group.add(dustPoints);

  // --- LAYER 3: Ultra-Fine 3D Galactic Star Cloud (~135,000 MW stars + 5,000 LMC/SMC stars) ---
  const STARS_MW = 135000;
  const STARS_LMC = 3400;
  const STARS_SMC = 1600;
  const TOTAL_STARS = STARS_MW + STARS_LMC + STARS_SMC;

  const stPos = new Float32Array(TOTAL_STARS * 3);
  const stCol = new Float32Array(TOTAL_STARS * 3);
  const stSize = new Float32Array(TOTAL_STARS);
  const stAlpha = new Float32Array(TOTAL_STARS);

  for (let i = 0; i < STARS_MW; i++) {
    const s = sampleDiskPoint('star');
    galacticCenterLyToScene(s.x, s.y, s.z, stPos, i * 3);
    stCol[i * 3] = s.col.r;
    stCol[i * 3 + 1] = s.col.g;
    stCol[i * 3 + 2] = s.col.b;
    stSize[i] = s.sizeLy;
    stAlpha[i] = s.alpha;
  }
  for (let i = 0; i < STARS_LMC; i++) {
    const idx = STARS_MW + i;
    const isBar = i < 1400;
    equatorialLyToScene(
      5.39,
      -69.76,
      163000,
      gaussianRand(rng) * (isBar ? 3400 : 4400),
      gaussianRand(rng) * (isBar ? 1200 : 3500),
      gaussianRand(rng) * 2100,
      stPos,
      idx * 3
    );
    const c = rng() < 0.05 ? colHII : isBar ? colCoreHot : colLMC;
    const lum = Math.pow(rng(), 2.3);
    stCol[idx * 3] = c.r;
    stCol[idx * 3 + 1] = c.g;
    stCol[idx * 3 + 2] = c.b;
    stSize[idx] = 0.48 + 1.15 * lum;
    stAlpha[idx] = 0.1 + 0.62 * lum;
  }
  for (let i = 0; i < STARS_SMC; i++) {
    const idx = STARS_MW + STARS_LMC + i;
    equatorialLyToScene(
      0.88,
      -72.83,
      200000,
      gaussianRand(rng) * 2300,
      gaussianRand(rng) * 1900,
      gaussianRand(rng) * 1500,
      stPos,
      idx * 3
    );
    const lum = Math.pow(rng(), 2.3);
    stCol[idx * 3] = colLMC.r;
    stCol[idx * 3 + 1] = colLMC.g;
    stCol[idx * 3 + 2] = colLMC.b;
    stSize[idx] = 0.46 + 1.05 * lum;
    stAlpha[idx] = 0.09 + 0.56 * lum;
  }

  const stPosAttr = makeInstancedAttr(stPos, 3);
  const stColAttr = makeInstancedAttr(stCol, 3);
  const stSizeAttr = makeInstancedAttr(stSize, 1);
  const stAlphaAttr = makeInstancedAttr(stAlpha, 1);

  const stUniforms = {
    uFade: uniform(0.0),
    uBrightness: uniform(config.milkyWayBrightness),
    uPixelRatio: uniform(Math.min(window.devicePixelRatio || 1, 2)),
  };

  const stMat = new PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: false,
    fog: false,
  }) as PointsNodeMaterial & { uniforms?: typeof stUniforms };

  const stPosNode: TslNode = instancedBufferAttribute(stPosAttr);
  const stColNode: TslNode = instancedBufferAttribute(stColAttr);
  const stSizeNode: TslNode = instancedBufferAttribute(stSizeAttr);
  const stAlphaNode: TslNode = instancedBufferAttribute(stAlphaAttr);

  stMat.positionNode = stPosNode;
  const stDist = max(positionView.z.negate(), 1.0);
  // Smoothly attenuate macro galactic stars right on top of the camera (< ~1,200 ly)
  const stNearFade = tslSmoothstep(4.5e8, 3.8e9, stDist);
  const vStAlpha: TslNode = varying(
    stAlphaNode
      .mul(stUniforms.uFade)
      .mul(stUniforms.uBrightness.mul(1.85))
      .mul(stNearFade),
    'vMwStarAlpha'
  );
  const vStColor: TslNode = varying(stColNode, 'vMwStarColor');

  const dpr = max(screenDPR, 1.0);
  const distScale = clamp(float(2.6e11).div(stDist), 0.72, 1.85);
  const desiredPtPhys = clamp(stSizeNode.mul(distScale).mul(dpr), 0.65, dpr.mul(4.8));
  const renderPtPhys = max(desiredPtPhys, 4.0);
  stMat.sizeNode = renderPtPhys.div(dpr);
  const vStPtSizes = varying(vec2(desiredPtPhys, renderPtPhys), 'vMwStarPtSizes');

  stMat.colorNode = Fn(() => {
    const p = uv().sub(vec2(0.5));
    const r2Quad = dot(p, p);
    If(r2Quad.greaterThan(0.25), () => {
      Discard();
    });
    const edgeFade = float(1.0).sub(tslSmoothstep(0.16, 0.25, r2Quad));
    const desiredPt = vStPtSizes.x;
    const renderPt = vStPtSizes.y;
    const pPx = p.mul(renderPt);
    const sigmaLin = desiredPt.mul(inverseSqrt(float(42.0))).mul(0.67419986);
    const sigmaBox = max(sigmaLin, 0.3);
    const linEnergy = float(6.2831853).mul(sigmaLin).mul(sigmaLin);
    const psf = pow(max(tslGalErfBox2D(pPx, sigmaBox).mul(linEnergy).mul(edgeFade), 0.0), 0.454545);
    const flux = psf.mul(vStAlpha);
    // HDR calibration: calm dim unresolved star-cloud slightly while lifting peak pinpoint OB/star cores into HDR sparkle
    const hdrCloudCalm = mix(float(1.0), float(0.86), hdrActiveNode);
    const hdrPinpointBoost = float(1.0).add(
      tslSmoothstep(0.28, 0.88, flux).mul(hdrActiveNode).mul(0.95)
    );
    return vec4(vStColor.mul(flux).mul(hdrCloudCalm).mul(hdrPinpointBoost), 1.0);
  })();
  stMat.uniforms = stUniforms;

  const stPoints = createInstancedPointsSprite(stMat, TOTAL_STARS, 'MilkyWay3DStars');
  stPoints.renderOrder = -5;
  group.add(stPoints);

  let currentFade = 0.0;

  const syncVisibility = () => {
    group.visible =
      config.showMilkyWay && config.milkyWayBrightness > 0.001 && currentFade > 0.001;
  };

  return {
    group,
    updateDistance(
      cameraDistLy: number,
      pixelRatio: number,
      gcCamPosLy?: { gx: number; gy: number; gz: number } | null,
      galacticCloseupActive = false
    ) {
      // Smooth crossfade IN as camera rises out of the Orion Spur (550 ly -> 6,200 ly for crisp 3D star cloud,
      // while keeping unresolved haze suppressed until 4,500 -> 22,000 ly so mid-range views stay razor-sharp)
      const starFadeIn = smoothstep(550, 6200, cameraDistLy);
      const hazeFadeIn = smoothstep(4500, 22000, cameraDistLy);
      // Physical surface-brightness conservation at Local Group / Supercluster distances (> 320 kly -> 18 Mly)
      // so 135k additive stars don't stack into a clipped white blob when viewed beside Andromeda at 4 Mly!
      const farRatio = Math.max(0, cameraDistLy - 300_000) / 850_000;
      const farHazeAtten = 1.0 / (1.0 + Math.pow(farRatio, 1.75) * 6.5);
      const farStarAtten = 1.0 / (1.0 + Math.pow(farRatio, 2.0) * 16.0);
      const superclusterCutoff = 1.0 - smoothstep(10_000_000, 24_000_000, cameraDistLy);
      currentFade = starFadeIn * superclusterCutoff;

      // Attenuate unresolved haze when deep inside the thin disk plane (Sgr A* / inner nebulae)
      let nebAtten = 1.0;
      if (gcCamPosLy) {
        const absZ = Math.abs(gcCamPosLy.gz);
        const rGal = Math.hypot(gcCamPosLy.gx, gcCamPosLy.gy);
        const outOfPlane = smoothstep(1100, 9500, absZ);
        const outsideDisk = smoothstep(42000, 68000, rGal);
        const viewClear = Math.max(outOfPlane, outsideDisk);
        nebAtten = 0.08 + 0.92 * viewClear;
      }
      if (galacticCloseupActive) {
        nebAtten = Math.min(nebAtten, 0.06);
      }

      const pr = Math.min(pixelRatio || 1, 2);
      const scalePx = Math.max(window.innerHeight * 1.15, 620);
      nebUniforms.uFade.value = hazeFadeIn * nebAtten * farHazeAtten * superclusterCutoff;
      nebUniforms.uPixelRatio.value = pr;
      nebUniforms.uScalePx.value = scalePx;

      dustUniforms.uFade.value =
        hazeFadeIn * nebAtten * 0.78 * (1.0 - smoothstep(550_000, 2_500_000, cameraDistLy)) * superclusterCutoff;
      dustUniforms.uScalePx.value = scalePx;

      stUniforms.uFade.value =
        starFadeIn * (galacticCloseupActive ? 0.42 : 1.0) * farStarAtten * superclusterCutoff;
      stUniforms.uPixelRatio.value = pr;
      syncVisibility();
    },
    setVisible(visible: boolean) {
      config.showMilkyWay = visible;
      syncVisibility();
    },
    setBrightness(val: number) {
      config.milkyWayBrightness = val;
      nebUniforms.uBrightness.value = val;
      stUniforms.uBrightness.value = val;
      syncVisibility();
    },
  };
}
