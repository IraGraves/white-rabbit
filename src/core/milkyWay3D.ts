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
import { config, PARSEC_TO_SCENE } from '../config';
import { STAR_SUBPIXEL_ERF_CHUNK } from '../materials/shaderChunks';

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

const NEBULA_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  uniform float uFade;
  uniform float uBrightness;
  uniform float uPixelRatio;
  uniform float uScalePx;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.0);
    // Fade out nearby additive Milky Way nebula puffs (< ~8,500 ly from camera) so visiting
    // Sgr A* or inner Galactic nebulae never blows out into a blinding white wall!
    float nearFade = smoothstep(3.0e9, 2.8e10, dist);
    vAlpha = aAlpha * uFade * (uBrightness * 1.85) * nearFade;
    // Perspective-scaled soft volumetric nebula puffs, gently clamped so close fly-through stays silky
    float pt = (aSize * uScalePx / dist) * uPixelRatio;
    gl_PointSize = clamp(pt, 2.2 * uPixelRatio, 180.0 * uPixelRatio);
  }
`;

const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2 = dot(p, p);
    if (r2 > 0.25) discard;
    // Ultra-smooth Gaussian volumetric puff (zero hard circular edges, continuous arm ribbons)
    float falloff = exp(-r2 * 10.5) * (1.0 - smoothstep(0.15, 0.25, r2));
    gl_FragColor = vec4(vColor * falloff * vAlpha, 1.0);
  }
`;

const GAL_STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  uniform float uFade;
  uniform float uBrightness;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.0);
    // Smoothly attenuate macro galactic stars right on top of the camera (< ~2,000 ly)
    // so closeups of Sgr A* & galactic nebulae stay crisp without additive white-out
    float nearFade = smoothstep(6.0e8, 6.5e9, dist);
    vAlpha = aAlpha * uFade * (uBrightness * 2.1) * nearFade;
    // Gentle distance boost with Nyquist-safe minimum quad so galactic stars never flicker when orbiting
    float distScale = clamp(3.5e11 / dist, 1.0, 2.5);
    float desiredPt = clamp(aSize * distScale * uPixelRatio, 1.2, 7.5 * uPixelRatio);
    float renderPt = max(desiredPt, 4.8);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = renderPt;
  }
`;

const GAL_STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${STAR_SUBPIXEL_ERF_CHUNK}

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;
    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);
    vec2 pPx = p * vRenderPt;
    float sigmaLin = (vDesiredPt * inversesqrt(36.0)) * 0.67419986;
    float sigmaBox = max(sigmaLin, 0.34);
    float linEnergy = 6.2831853 * sigmaLin * sigmaLin;
    float psf = pow(max(wrErfBox2D(pPx, sigmaBox) * linEnergy * edgeFade, 0.0), 0.454545);
    gl_FragColor = vec4(vColor * psf * vAlpha, 1.0);
  }
`;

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

  const nebGeo = new THREE.BufferGeometry();
  nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
  nebGeo.setAttribute('aColor', new THREE.BufferAttribute(nebCol, 3));
  nebGeo.setAttribute('aSize', new THREE.BufferAttribute(nebSize, 1));
  nebGeo.setAttribute('aAlpha', new THREE.BufferAttribute(nebAlpha, 1));

  const nebUniforms = {
    uFade: { value: 0.0 },
    uBrightness: { value: config.milkyWayBrightness },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uScalePx: { value: 780.0 },
  };
  const nebMat = new THREE.ShaderMaterial({
    uniforms: nebUniforms,
    vertexShader: NEBULA_VERTEX_SHADER,
    fragmentShader: NEBULA_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const nebPoints = new THREE.Points(nebGeo, nebMat);
  nebPoints.name = 'MilkyWay3DNebulae';
  nebPoints.frustumCulled = false;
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

  const stGeo = new THREE.BufferGeometry();
  stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
  stGeo.setAttribute('aColor', new THREE.BufferAttribute(stCol, 3));
  stGeo.setAttribute('aSize', new THREE.BufferAttribute(stSize, 1));
  stGeo.setAttribute('aAlpha', new THREE.BufferAttribute(stAlpha, 1));

  const stUniforms = {
    uFade: { value: 0.0 },
    uBrightness: { value: config.milkyWayBrightness },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };
  const stMat = new THREE.ShaderMaterial({
    uniforms: stUniforms,
    vertexShader: GAL_STAR_VERTEX_SHADER,
    fragmentShader: GAL_STAR_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const stPoints = new THREE.Points(stGeo, stMat);
  stPoints.name = 'MilkyWay3DStars';
  stPoints.frustumCulled = false;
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
