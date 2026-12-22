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
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  instancedBufferAttribute,
  inverseSqrt,
  max,
  positionView,
  pow,
  screenDPR,
  sign,
  smoothstep as tslSmoothstep,
  uniform,
  uv,
  varying,
  vec2,
  vec4,
} from 'three/tsl';
import { config, PARSEC_TO_SCENE } from '../config';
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

  // Palette (astrophysically realistic Milky Way colors)
  const colCoreHot = new THREE.Color(0xfff4d6);
  const colBarWarm = new THREE.Color(0xffc97a);
  const colArmInner = new THREE.Color(0xbcd8ff);
  const colArmOuter = new THREE.Color(0x6da8ff);
  const colHII = new THREE.Color(0xff6b9d);
  const colLMC = new THREE.Color(0x9fc2ff);
  const tmpCol = new THREE.Color();

  // Galactic bar tilt (~28° relative to Sun-GC line, matching Spitzer/Gaia measurements)
  const barAngle = THREE.MathUtils.degToRad(28);
  const cosBar = Math.cos(barAngle);
  const sinBar = Math.sin(barAngle);

  // Helper to sample a point on our 4 logarithmic spiral arms + Orion Spur (in GC-centered light-years)
  // Spiral arms wind clockwise when viewed from North Galactic Pole (+gz) — matching real Milky Way!
  const sampleDiskPoint = (
    isNebula: boolean
  ): { x: number; y: number; z: number; col: THREE.Color; alpha: number; sizeLy: number } => {
    const roll = rng();

    if (roll < 0.14) {
      // 1. Galactic Bulge & Central Bar (~16,000 ly bar, ~6,500 ly vertical bulge)
      const r = Math.pow(rng(), 1.75) * 14000;
      const a = rng() * Math.PI * 2;
      const bx = Math.cos(a) * r * 1.6;
      const by = Math.sin(a) * r * 0.54;
      const x = bx * cosBar - by * sinBar;
      const y = bx * sinBar + by * cosBar;
      const thick = 1100 + 2500 * Math.exp(-r / 5500);
      const z = gaussianRand(rng) * thick * 0.55;
      const coreT = Math.exp(-r / 4800);
      tmpCol.copy(colBarWarm).lerp(colCoreHot, coreT);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: isNebula ? 0.03 + 0.052 * coreT : 0.24 + 0.34 * coreT,
        sizeLy: isNebula ? 3800 + 4200 * (1 - coreT * 0.45) : 1.3 + 1.4 * coreT,
      };
    }

    if (roll < 0.2) {
      // 2. Orion–Cygnus Local Spur (curved organic filament passing through the Sun at gcX = -26,670, gcY = 0!)
      const u = gaussianRand(rng) * 0.42; // Smooth Gaussian fade along the spur (no hard rectangular ends!)
      const spurPitch = 3.65;
      // Start at Sun's radius r0 = GC_DIST_LY, theta0 = PI, and curve naturally along a logarithmic arc
      const theta = Math.PI - u * 0.58;
      const rSpur = GC_DIST_LY * Math.exp((Math.PI - theta) / spurPitch);
      const dR = gaussianRand(rng) * 1250;
      const rr = Math.max(12000, rSpur + dR);
      const x = Math.cos(theta) * rr;
      const y = Math.sin(theta) * rr;
      const z = gaussianRand(rng) * 420;
      const isKnot = rng() < 0.09;
      const taper = Math.exp(-u * u * 1.4);
      tmpCol.copy(isKnot ? colHII : colArmInner).lerp(colArmOuter, rng() * 0.35);
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: isNebula ? (isKnot ? 0.075 : 0.042) * taper : (0.35 + rng() * 0.45) * taper,
        sizeLy: isNebula ? (isKnot ? 2100 : 3800) : 1.2 + rng() * 1.3,
      };
    }

    if (roll < 0.94) {
      // 3. Four Major Logarithmic Spiral Arms:
      // Perseus, Scutum-Centaurus (stronger primary pair), Sagittarius-Carina, Norma-Outer
      const armIdx = Math.floor(rng() * 4);
      const isPrimary = armIdx === 0 || armIdx === 2;
      const t = Math.pow(rng(), 0.72); // 0..1 radial progress (rich outer arms!)
      const r = 6800 + t * 48200; // 6.8 kly .. 55 kly (~110 kly diameter)
      const pitchK = 3.65; // Realistic ~12-13° logarithmic pitch angle
      const armOffset = armIdx * (Math.PI * 0.5) + barAngle + 0.15;
      // Clockwise winding viewed from North Galactic Pole (+gz)
      const theta = armOffset - Math.log(r / 6800) * pitchK;
      const armWidthAngle = (0.095 + 0.165 * t) * (isPrimary ? 0.88 : 1.1);
      const dTheta = gaussianRand(rng) * armWidthAngle;
      const dR = gaussianRand(rng) * (950 + 2300 * t);
      const rr = Math.max(4800, r + dR);
      const x = Math.cos(theta + dTheta) * rr;
      const y = Math.sin(theta + dTheta) * rr;
      const z = gaussianRand(rng) * (400 + 580 * t);

      const isHII = rng() < 0.08 && t > 0.1 && t < 0.88;
      if (isHII) {
        tmpCol.copy(colHII);
      } else {
        const innerMix = Math.exp(-t * 2.1);
        tmpCol.copy(colArmOuter).lerp(colArmInner, 0.52).lerp(colBarWarm, innerMix * 0.68);
      }
      const armStrength = isPrimary ? 1.0 : 0.78;
      const radialFade = 1.0 - smoothstep(0.68, 1.0, t) * 0.68;
      return {
        x,
        y,
        z,
        col: tmpCol,
        alpha: isNebula
          ? (isHII ? 0.165 : 0.105) * armStrength * radialFade
          : (0.48 + 0.78 * rng()) * armStrength * radialFade,
        sizeLy: isNebula
          ? (isHII ? 2200 : 4600 + 3800 * t)
          : 1.2 + 1.8 * Math.pow(rng(), 1.8),
      };
    }

    // 4. Diffuse Galactic Halo & Faint Outer Disk
    const r = Math.pow(rng(), 0.7) * 56000;
    const a = rng() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const z = gaussianRand(rng) * (1600 + 4500 * Math.exp(-r / 20000));
    tmpCol.copy(colBarWarm).lerp(colArmOuter, Math.min(1, r / 42000));
    return {
      x,
      y,
      z,
      col: tmpCol,
      alpha: isNebula ? 0.032 : 0.25 + 0.4 * rng(),
      sizeLy: isNebula ? 7200 : 1.1 + rng() * 0.9,
    };
  };

  // --- LAYER 1: Volumetric Spiral Nebulae & Bulge Glow (~4,750 soft puffs) ---
  const NEBULA_MW = 4400;
  const NEBULA_LMC = 230;
  const NEBULA_SMC = 120;
  const TOTAL_NEB = NEBULA_MW + NEBULA_LMC + NEBULA_SMC;

  const nebPos = new Float32Array(TOTAL_NEB * 3);
  const nebCol = new Float32Array(TOTAL_NEB * 3);
  const nebSize = new Float32Array(TOTAL_NEB);
  const nebAlpha = new Float32Array(TOTAL_NEB);

  for (let i = 0; i < NEBULA_MW; i++) {
    const s = sampleDiskPoint(true);
    galacticCenterLyToScene(s.x, s.y, s.z, nebPos, i * 3);
    nebCol[i * 3] = s.col.r;
    nebCol[i * 3 + 1] = s.col.g;
    nebCol[i * 3 + 2] = s.col.b;
    nebSize[i] = s.sizeLy * LY_TO_SCENE;
    nebAlpha[i] = s.alpha;
  }

  // LMC (~163 kly, radius ~7 kly) & SMC (~200 kly, radius ~3.5 kly) volumetric puffs
  for (let i = 0; i < NEBULA_LMC; i++) {
    const idx = NEBULA_MW + i;
    const isTarantula = i < 16;
    const spread = isTarantula ? 1200 : 3800;
    equatorialLyToScene(
      5.39,
      -69.76,
      163000,
      gaussianRand(rng) * spread,
      gaussianRand(rng) * spread,
      gaussianRand(rng) * spread * 0.65,
      nebPos,
      idx * 3
    );
    const c = isTarantula ? colHII : colLMC;
    nebCol[idx * 3] = c.r;
    nebCol[idx * 3 + 1] = c.g;
    nebCol[idx * 3 + 2] = c.b;
    nebSize[idx] = (isTarantula ? 2200 : 4000) * LY_TO_SCENE;
    nebAlpha[idx] = isTarantula ? 0.14 : 0.095;
  }
  for (let i = 0; i < NEBULA_SMC; i++) {
    const idx = NEBULA_MW + NEBULA_LMC + i;
    equatorialLyToScene(
      0.88,
      -72.83,
      200000,
      gaussianRand(rng) * 2300,
      gaussianRand(rng) * 2300,
      gaussianRand(rng) * 1600,
      nebPos,
      idx * 3
    );
    nebCol[idx * 3] = colLMC.r;
    nebCol[idx * 3 + 1] = colLMC.g;
    nebCol[idx * 3 + 2] = colLMC.b;
    nebSize[idx] = 3300 * LY_TO_SCENE;
    nebAlpha[idx] = 0.088;
  }

  const nebPosAttr = makeInstancedAttr(nebPos, 3);
  const nebColAttr = makeInstancedAttr(nebCol, 3);
  const nebSizeAttr = makeInstancedAttr(nebSize, 1);
  const nebAlphaAttr = makeInstancedAttr(nebAlpha, 1);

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

  nebMat.positionNode = nebPosNode;
  const nebDist = max(positionView.z.negate(), 1.0);
  // Fade out nearby additive Milky Way nebula puffs (< ~8,500 ly from camera) so visiting
  // Sgr A* or inner Galactic nebulae never blows out into a blinding white wall!
  const nebNearFade = tslSmoothstep(3.0e9, 2.8e10, nebDist);
  const vNebAlpha: TslNode = varying(
    nebAlphaNode
      .mul(nebUniforms.uFade)
      .mul(nebUniforms.uBrightness.mul(1.85))
      .mul(nebNearFade),
    'vMwNebAlpha'
  );
  const vNebColor: TslNode = varying(nebColNode, 'vMwNebColor');
  // Size in CSS pixels (Three.js multiplies sizeNode by screenDPR automatically)
  const nebPtCss = nebSizeNode.mul(nebUniforms.uScalePx).div(nebDist);
  nebMat.sizeNode = clamp(nebPtCss, 2.2, 180.0);

  nebMat.colorNode = Fn(() => {
    const p = uv().sub(vec2(0.5));
    const r2 = dot(p, p);
    If(r2.greaterThan(0.25), () => {
      Discard();
    });
    // Ultra-smooth Gaussian volumetric puff (zero hard circular edges, continuous arm ribbons)
    const falloff = exp(r2.mul(-10.5)).mul(float(1.0).sub(tslSmoothstep(0.15, 0.25, r2)));
    return vec4(vNebColor.mul(falloff).mul(vNebAlpha), 1.0);
  })();
  nebMat.uniforms = nebUniforms;

  const nebPoints = createInstancedPointsSprite(nebMat, TOTAL_NEB, 'MilkyWay3DNebulae');
  nebPoints.renderOrder = -6;
  group.add(nebPoints);

  // --- LAYER 2: Crisp 3D Galactic Starfield (~52,000 stars + 3,000 LMC/SMC stars) ---
  const STARS_MW = 52000;
  const STARS_LMC = 2000;
  const STARS_SMC = 1000;
  const TOTAL_STARS = STARS_MW + STARS_LMC + STARS_SMC;

  const stPos = new Float32Array(TOTAL_STARS * 3);
  const stCol = new Float32Array(TOTAL_STARS * 3);
  const stSize = new Float32Array(TOTAL_STARS);
  const stAlpha = new Float32Array(TOTAL_STARS);

  for (let i = 0; i < STARS_MW; i++) {
    const s = sampleDiskPoint(false);
    galacticCenterLyToScene(s.x, s.y, s.z, stPos, i * 3);
    stCol[i * 3] = s.col.r;
    stCol[i * 3 + 1] = s.col.g;
    stCol[i * 3 + 2] = s.col.b;
    stSize[i] = s.sizeLy;
    stAlpha[i] = s.alpha;
  }
  for (let i = 0; i < STARS_LMC; i++) {
    const idx = STARS_MW + i;
    equatorialLyToScene(
      5.39,
      -69.76,
      163000,
      gaussianRand(rng) * 4200,
      gaussianRand(rng) * 4200,
      gaussianRand(rng) * 2600,
      stPos,
      idx * 3
    );
    const c = rng() < 0.08 ? colHII : colLMC;
    stCol[idx * 3] = c.r;
    stCol[idx * 3 + 1] = c.g;
    stCol[idx * 3 + 2] = c.b;
    stSize[idx] = 1.2 + rng() * 1.3;
    stAlpha[idx] = 0.55 + rng() * 0.65;
  }
  for (let i = 0; i < STARS_SMC; i++) {
    const idx = STARS_MW + STARS_LMC + i;
    equatorialLyToScene(
      0.88,
      -72.83,
      200000,
      gaussianRand(rng) * 2400,
      gaussianRand(rng) * 2400,
      gaussianRand(rng) * 1600,
      stPos,
      idx * 3
    );
    stCol[idx * 3] = colLMC.r;
    stCol[idx * 3 + 1] = colLMC.g;
    stCol[idx * 3 + 2] = colLMC.b;
    stSize[idx] = 1.15 + rng() * 1.2;
    stAlpha[idx] = 0.5 + rng() * 0.6;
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
  // Smoothly attenuate macro galactic stars right on top of the camera (< ~2,000 ly)
  // so closeups of Sgr A* & galactic nebulae stay crisp without additive white-out
  const stNearFade = tslSmoothstep(6.0e8, 6.5e9, stDist);
  const vStAlpha: TslNode = varying(
    stAlphaNode
      .mul(stUniforms.uFade)
      .mul(stUniforms.uBrightness.mul(2.1))
      .mul(stNearFade),
    'vMwStarAlpha'
  );
  const vStColor: TslNode = varying(stColNode, 'vMwStarColor');

  const dpr = max(screenDPR, 1.0);
  const distScale = clamp(float(3.5e11).div(stDist), 1.0, 2.5);
  const desiredPtPhys = clamp(stSizeNode.mul(distScale).mul(dpr), 1.2, dpr.mul(7.5));
  const renderPtPhys = max(desiredPtPhys, 4.8);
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
    const sigmaLin = desiredPt.mul(inverseSqrt(float(36.0))).mul(0.67419986);
    const sigmaBox = max(sigmaLin, 0.34);
    const linEnergy = float(6.2831853).mul(sigmaLin).mul(sigmaLin);
    const psf = pow(max(tslGalErfBox2D(pPx, sigmaBox).mul(linEnergy).mul(edgeFade), 0.0), 0.454545);
    return vec4(vStColor.mul(psf).mul(vStAlpha), 1.0);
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
      // Smooth crossfade IN as camera rises out of the Orion Spur (800 ly -> 12,000 ly)
      currentFade = smoothstep(800, 12000, cameraDistLy);

      // When deep inside the thin Galactic disk plane (e.g. visiting Sgr A* or inner Milky Way),
      // hundreds of additive volumetric nebula puffs stack edge-on into a blinding white beam.
      // Smoothly attenuate additive nebula density in-plane and during 3D Galactic DSO close-ups
      // while keeping the full lush spiral disk when viewing the Milky Way from above/outside!
      let nebAtten = 1.0;
      if (gcCamPosLy) {
        const absZ = Math.abs(gcCamPosLy.gz);
        const rGal = Math.hypot(gcCamPosLy.gx, gcCamPosLy.gy);
        const outOfPlane = smoothstep(900, 8500, absZ);
        const outsideDisk = smoothstep(42000, 68000, rGal);
        const viewClear = Math.max(outOfPlane, outsideDisk);
        nebAtten = 0.09 + 0.91 * viewClear;
      }
      if (galacticCloseupActive) {
        nebAtten = Math.min(nebAtten, 0.08);
      }

      const pr = Math.min(pixelRatio || 1, 2);
      nebUniforms.uFade.value = currentFade * nebAtten;
      nebUniforms.uPixelRatio.value = pr;
      // Scale volumetric nebula size proportionally to viewport height for consistent look on 1080p/4K
      nebUniforms.uScalePx.value = Math.max(window.innerHeight * 1.15, 620);
      stUniforms.uFade.value = currentFade * (galacticCloseupActive ? 0.42 : 1.0);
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
