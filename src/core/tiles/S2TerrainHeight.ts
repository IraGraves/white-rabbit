import * as THREE from 'three';

/**
 * Deterministic, seamless procedural 3D landing terrain (FBM undulations + 3D micro-craters)
 * shared between CPU (exact terrain collision / landing altitude queries) and GPU
 * (S2HeightmapMaterial vertex displacement + fragment normals).
 *
 * Uses power-of-2 cell grids wrapped modulo 4096 in S2 face-UV space so neighboring tiles,
 * LOD boundaries (L6 -> L11), and S2 face edges match to 0.000 m with full float32 precision
 * down to centimeter landing altitudes.
 */

export const PROCEDURAL_FADE_FAR_METERS = 115000.0;
export const PROCEDURAL_FADE_NEAR_METERS = 16000.0;

function fract(x: number): number {
  return x - Math.floor(x);
}

function clamp(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

function mod4096(n: number): number {
  return ((n % 4096) + 4096) % 4096;
}

function hash21(px: number, py: number): number {
  const f = Math.fround;
  const hx = f(fract(f(f(px) * f(0.1031))));
  const hy = f(fract(f(f(py) * f(0.103))));
  const hz = f(fract(f(f(px) * f(0.0973))));
  const dot = f(
    f(hx * f(hy + f(33.33))) + f(hy * f(hz + f(33.33))) + f(hz * f(hx + f(33.33)))
  );
  const ax = f(hx + dot);
  const ay = f(hy + dot);
  const az = f(hz + dot);
  return f(fract(f(f(ax + ay) * az)));
}

function hash22(px: number, py: number): [number, number] {
  const a = hash21(px, py);
  const b = hash21(px + 127.1, py + 311.7);
  return [a, b];
}

function valueNoisePeriodic(gx: number, gy: number, seed: number): number {
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;

  // C2 quintic Hermite fade
  const ux = fx * fx * fx * (fx * (fx * 6.0 - 15.0) + 10.0);
  const uy = fy * fy * fy * (fy * (fy * 6.0 - 15.0) + 10.0);

  const x0 = mod4096(ix) + seed;
  const y0 = mod4096(iy) + seed;
  const x1 = mod4096(ix + 1) + seed;
  const y1 = mod4096(iy + 1) + seed;

  const n00 = hash21(x0, y0);
  const n10 = hash21(x1, y0);
  const n01 = hash21(x0, y1);
  const n11 = hash21(x1, y1);

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return (nx0 + (nx1 - nx0) * uy) * 2.0 - 1.0;
}

function craterOctavePeriodic(
  gx: number,
  gy: number,
  seed: number,
  depthMeters: number,
  density: number
): number {
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;

  let h = 0.0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cellX = mod4096(ix + dx);
      const cellY = mod4096(iy + dy);
      const cx = cellX + seed;
      const cy = cellY + seed;

      // Fast reject before regional cluster noise (~80%+ cells rejected immediately; exact match since effDensity <= density)
      const prob = hash21(cx + 19.3, cy + 73.7);
      if (prob > density) continue;

      // Low-frequency regional clustering (smooth plains stay calm, cratered zones cluster naturally)
      const clusterNoise = valueNoisePeriodic(cellX * 0.125, cellY * 0.125, 5.0);
      const effDensity = density * (0.45 + 0.55 * smoothstep(-0.35, 0.55, clusterNoise));
      if (prob > effDensity) continue;

      const [rx, ry] = hash22(cx, cy);
      const centerX = dx + 0.18 + rx * 0.64;
      const centerY = dy + 0.18 + ry * 0.64;

      // Steep power-law size distribution (many small, few medium/large) + natural erosion age
      // Most lunar small craters are degraded/eroded (soft bowls with almost no rim); only a minority are fresh.
      const rRnd = hash21(cx + 53.1, cy + 91.7);
      const r = 0.10 + 0.30 * (rRnd * rRnd);
      const ageRaw = hash21(cx + 131.7, cy + 47.3);
      const age = 0.25 + 0.75 * (ageRaw * ageRaw);

      // Subtle random elliptical aspect (0.92..1.08) + organic rim irregularity (breaks synthetic circles)
      const ecc = 0.92 + 0.16 * hash21(cx + 211.3, cy + 17.9);
      const ddx = (fx - centerX) * ecc;
      const ddy = (fy - centerY) / ecc;
      const dist = Math.hypot(ddx, ddy);
      const qRaw = dist / r;
      if (qRaw >= 1.92) continue;

      const ang = Math.atan2(ddy, ddx);
      const ph1 = rx * 6.2831853;
      const ph2 = ry * 6.2831853;
      const wobble =
        (0.045 * Math.cos(3.0 * ang + ph1) + 0.03 * Math.cos(5.0 * ang - ph2)) *
        smoothstep(0.15, 0.75, qRaw);
      const q = qRaw * (1.0 + wobble);
      if (q >= 1.75) continue;

      // Physically authentic lunar simple-crater profile (Pike 1977 / Melosh 1989):
      // Parabolic inner bowl rising steepest right into a SINGLE crest at q=1, smoothly blended
      // into a gently decaying concave ejecta apron (1 - t)^3 out to q=1.75 — ZERO donut/bulge rings!
      const hRim = 0.13 * age * age;
      const bowl = (1.0 + hRim) * (q * q) - 1.0;
      let ejecta: number;
      if (q < 1.0) {
        // C1-continuous tangent extension inside q<1 so smooth-min rounds only the crest
        ejecta = hRim - (4.0 * hRim) * (q - 1.0);
      } else {
        const tOut = clamp((q - 1.0) / 0.75, 0.0, 1.0);
        const omt = 1.0 - tOut;
        ejecta = hRim * omt * omt * omt;
      }
      // Polynomial smooth-min: crisp crest on fresh craters (age~1), soft eroded rim on old craters (age~0.25)
      const k = 0.07 + 0.26 * (1.0 - age);
      const s = clamp(0.5 + 0.5 * (ejecta - bowl) / k, 0.0, 1.0);
      const profile = (ejecta * (1.0 - s) + bowl * s) - k * s * (1.0 - s);

      const sizeScale = (r / 0.32) * (0.45 + 0.55 * age);
      h += profile * depthMeters * sizeScale;
    }
  }
  return h;
}

/**
 * Evaluates exact procedural 3D landing displacement (in meters) at S2 tile coordinates.
 * Mirrors the GLSL `evalProceduralLandingHeight` function in S2HeightmapMaterial.ts.
 *
 * Uses staggered per-scale altitude fade curves so broad undulations, medium craters,
 * small craters, and landing micro-relief emerge organically as the camera descends.
 */
export function sampleProceduralLandingHeightMeters(
  zoom: number,
  tx: number,
  ty: number,
  uvX: number,
  uvY: number,
  localDistMeters: number,
  strength: number,
  realSourceZoom: number = 6.0,
  radiusScale: number = 1.0
): number {
  const safeScale = Math.max(radiusScale, 1e-4);
  const eqDist = localDistMeters / safeScale;
  if (strength <= 0.001 || eqDist >= PROCEDURAL_FADE_FAR_METERS) {
    return 0.0;
  }

  // Resolution-aware octave gate: suppress procedural octaves already resolved by real high-res ROI DEMs
  // (at global Z6 octaves 13..20 bridge seamlessly from 333 m -> 0.5 m; at Z12 2m NAC DTM, octaves 13..18 are 0.0).
  const octMask = (oct: number): number =>
    smoothstep(realSourceZoom + 6.0, realSourceZoom + 7.2, oct);

  // Grid helper: exact integer tile offset mod 4096 + fractional tile-local UV * scale
  const gridCoord = (oct: number): [number, number] => {
    const shift = oct - zoom;
    const scale = 2 ** shift;
    const ox = shift >= 0 ? mod4096(tx * scale) : tx * scale;
    const oy = shift >= 0 ? mod4096(ty * scale) : ty * scale;
    return [ox + uvX * scale, oy + uvY * scale];
  };

  let total = 0.0;
  let warpX = 0.0;
  let warpY = 0.0;

  // Band 0: Coarse organic lunar hummocks & medium-large bridging craters (~90-260 m, 333 m/cell)
  // Directly bridges blurry Z6 DEM (166 m/texel) on close-to-mid orbital zoom (115 km -> 22 km).
  const wMeso = (1.0 - smoothstep(22000.0, 115000.0, eqDist)) * strength * octMask(13.0);
  if (wMeso > 0.0005) {
    const [g13x, g13y] = gridCoord(13);
    warpX = valueNoisePeriodic(g13x, g13y, 7.0);
    warpY = valueNoisePeriodic(g13x, g13y, 19.0);
    const n13 = valueNoisePeriodic(g13x + warpX * 0.55, g13y + warpY * 0.55, 23.0);
    total += n13 * 13.5 * wMeso;
    total += craterOctavePeriodic(g13x, g13y, 67.0, 24.0, 0.22) * wMeso;
  }

  // Band 1: Domain-warped mid-scale ejecta mounds & craters (~45-130 m, 166 m/cell, 55 km -> 12 km)
  const wBroad = (1.0 - smoothstep(12000.0, 55000.0, eqDist)) * strength * octMask(14.0);
  if (wBroad > 0.0005) {
    const [g14x, g14y] = gridCoord(14);
    const n14 = valueNoisePeriodic(g14x + warpY * 0.65, g14y - warpX * 0.65, 11.0);
    total += n14 * 6.8 * wBroad;
    total += craterOctavePeriodic(g14x, g14y, 89.0, 14.0, 0.21) * wBroad;
    warpX = n14;
    warpY = valueNoisePeriodic(g14x, g14y, 29.0);
  }

  // Band 1b: Domain-warped rocky swells & secondary craters (~22-65 m, 83 m/cell, 32 km -> 6 km)
  const wMedCrater =
    (1.0 - smoothstep(6000.0, 32000.0, eqDist)) * strength * octMask(15.0);
  if (wMedCrater > 0.0005) {
    const [g15x, g15y] = gridCoord(15);
    const n15 = valueNoisePeriodic(g15x + warpX * 0.6, g15y + warpY * 0.6, 43.0);
    total += n15 * 3.1 * wMedCrater;
    total += craterOctavePeriodic(g15x, g15y, 113.0, 6.2, 0.16) * wMedCrater;
    warpX = n15;
  }

  // Band 2: Medium-fine regolith hummocks & craters (~10-32 m, 41.6 m/cell, 16 km -> 2.2 km)
  const wMid = (1.0 - smoothstep(2200.0, 16000.0, eqDist)) * strength * octMask(16.0);
  if (wMid > 0.0005) {
    const [g16x, g16y] = gridCoord(16);
    const n16 = valueNoisePeriodic(g16x + warpY * 0.55, g16y + warpX * 0.55, 37.0);
    total += n16 * 1.35 * wMid;
    total += craterOctavePeriodic(g16x, g16y, 173.0, 2.5, 0.13) * wMid;
  }

  // Band 2b: Small craters & regolith soil undulations (~5-16 m, 20.8 m/cell, 7.5 km -> 1.2 km)
  const wSmallCrater =
    (1.0 - smoothstep(1200.0, 7500.0, eqDist)) * strength * octMask(17.0);
  if (wSmallCrater > 0.0005) {
    const [g17x, g17y] = gridCoord(17);
    const n17 = valueNoisePeriodic(g17x + warpX * 0.5, g17y - warpY * 0.5, 53.0);
    total += n17 * 0.65 * wSmallCrater;
    total += craterOctavePeriodic(g17x, g17y, 229.0, 1.15, 0.16) * wSmallCrater;
    warpY = n17;
  }

  // Band 3: Fine landing hummocks (~10.4 m/cell, 3.5 km -> 250 m)
  const wFine = (1.0 - smoothstep(250.0, 3500.0, eqDist)) * strength * octMask(18.0);
  if (wFine > 0.0005) {
    const [g18x, g18y] = gridCoord(18);
    total += valueNoisePeriodic(g18x + warpX * 0.45, g18y + warpY * 0.45, 71.0) * 0.42 * wFine;
  }

  // Band 3b: Touchdown micro-craterlets & fine regolith gravel (~1.5-5 m, 2.2 km -> 200 m)
  const wMicroCrater =
    (1.0 - smoothstep(200.0, 2200.0, eqDist)) * strength * octMask(19.0);
  if (wMicroCrater > 0.0005) {
    const [g19x, g19y] = gridCoord(19);
    total += valueNoisePeriodic(g19x + warpY * 0.4, g19y + warpX * 0.4, 97.0) * 0.16 * wMicroCrater;
    total += craterOctavePeriodic(g19x, g19y, 353.0, 0.28, 0.20) * wMicroCrater;
  }

  // Band 4: Decimeter touchdown micro-relief (~0.5-1.5 m, 450 m -> 35 m) for Z11-Z12 ROI landings
  const wTouchdown =
    (1.0 - smoothstep(35.0, 450.0, eqDist)) * strength * octMask(20.0);
  if (wTouchdown > 0.0005) {
    const [g20x, g20y] = gridCoord(20);
    total += valueNoisePeriodic(g20x, g20y, 137.0) * 0.06 * wTouchdown;
    total += craterOctavePeriodic(g20x, g20y, 509.0, 0.09, 0.20) * wTouchdown;
  }

  return total * safeScale;
}

/**
 * Converts a planet-local unit direction in GLTF Y-up space (X=ECEF_X, Y=ECEF_Z, Z=-ECEF_Y)
 * into S2 (face, u, v) in [0, 1]^2 using exact quadratic inverse projection.
 */
export function gltfDirToS2FaceUv(dir: THREE.Vector3): { face: number; u: number; v: number } {
  // Inverse swizzle: GLTF(x, y, z) -> ECEF(x, -z, y)
  const ex = dir.x;
  const ey = -dir.z;
  const ez = dir.y;

  const ax = Math.abs(ex);
  const ay = Math.abs(ey);
  const az = Math.abs(ez);
  if (ax === 0 && ay === 0 && az === 0) {
    return { face: 0, u: 0.5, v: 0.5 };
  }

  let face = 0;
  let su = 0;
  let sv = 0;

  if (ax >= ay && ax >= az) {
    if (ex >= 0) {
      face = 0;
      su = ey / ex;
      sv = ez / ex;
    } else {
      face = 3;
      su = ez / ex; // -ez / (-ex) = ez / ex
      sv = ey / ex; // -ey / (-ex) = ey / ex
    }
  } else if (ay >= ax && ay >= az) {
    if (ey >= 0) {
      face = 1;
      su = -ex / ey;
      sv = ez / ey;
    } else {
      face = 4;
      su = ez / ey;
      sv = -ex / ey;
    }
  } else {
    if (ez >= 0) {
      face = 2;
      su = -ex / ez;
      sv = -ey / ez;
    } else {
      face = 5;
      su = -ey / ez;
      sv = -ex / ez;
    }
  }

  const uvToSt = (w: number): number => {
    const wc = clamp(w, -1.0, 1.0);
    if (wc >= 0.0) return 0.5 * Math.sqrt(1.0 + 3.0 * wc);
    return 1.0 - 0.5 * Math.sqrt(1.0 - 3.0 * wc);
  };

  return {
    face,
    u: clamp(uvToSt(su), 0.0, 1.0),
    v: clamp(uvToSt(sv), 0.0, 1.0),
  };
}
