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

export const PROCEDURAL_FADE_FAR_METERS = 48000.0;
export const PROCEDURAL_FADE_NEAR_METERS = 12000.0;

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
  const hx = fract(px * 0.1031);
  const hy = fract(py * 0.103);
  const hz = fract(px * 0.0973);
  const dot = hx * (hy + 33.33) + hy * (hz + 33.33) + hz * (hx + 33.33);
  const ax = hx + dot;
  const ay = hy + dot;
  const az = hz + dot;
  return fract((ax + ay) * az);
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
      const cx = mod4096(ix + dx) + seed;
      const cy = mod4096(iy + dy) + seed;
      const prob = hash21(cx + 19.3, cy + 73.7);
      if (prob > density) continue;

      const [rx, ry] = hash22(cx, cy);
      const centerX = dx + 0.2 + rx * 0.6;
      const centerY = dy + 0.2 + ry * 0.6;
      const r = 0.16 + 0.26 * hash21(cx + 53.1, cy + 91.7);

      const ddx = fx - centerX;
      const ddy = fy - centerY;
      const dist = Math.hypot(ddx, ddy);
      const q = dist / r;
      if (q >= 1.65) continue;

      // Parabolic bowl inside q < 1, raised ejecta rim peaking around q = 1.05, smooth zero at q = 1.65
      const sizeScale = r / 0.35;
      const bowl = q < 1.0 ? -(1.0 - q * q) : 0.0;
      const rimDelta = (q - 1.04) / 0.26;
      const rim = 0.24 * Math.exp(-rimDelta * rimDelta) * (1.0 - smoothstep(1.25, 1.65, q));
      h += (bowl + rim) * depthMeters * sizeScale;
    }
  }
  return h;
}

/**
 * Evaluates exact procedural 3D landing displacement (in meters) at S2 tile coordinates.
 * Mirrors the GLSL `evalProceduralLandingHeight` function in S2HeightmapMaterial.ts.
 */
export function sampleProceduralLandingHeightMeters(
  zoom: number,
  tx: number,
  ty: number,
  uvX: number,
  uvY: number,
  localDistMeters: number,
  strength: number
): number {
  if (strength <= 0.001 || localDistMeters >= PROCEDURAL_FADE_FAR_METERS) {
    return 0.0;
  }

  const fade =
    (1.0 - smoothstep(PROCEDURAL_FADE_NEAR_METERS, PROCEDURAL_FADE_FAR_METERS, localDistMeters)) *
    strength;
  if (fade <= 0.0001) return 0.0;

  // Grid helper: exact integer tile offset mod 4096 + fractional tile-local UV * scale
  const gridCoord = (oct: number): [number, number] => {
    const shift = oct - zoom;
    const scale = 2 ** shift;
    const ox = shift >= 0 ? mod4096(tx * scale) : tx * scale;
    const oy = shift >= 0 ? mod4096(ty * scale) : ty * scale;
    return [ox + uvX * scale, oy + uvY * scale];
  };

  // Multi-octave rolling regolith undulations (Moon face ~2729 km):
  // oct 14 (~166 m/cell), oct 16 (~41.6 m/cell), oct 18 (~10.4 m/cell)
  const [g14x, g14y] = gridCoord(14);
  const [g16x, g16y] = gridCoord(16);
  const [g18x, g18y] = gridCoord(18);

  const fbm =
    valueNoisePeriodic(g14x, g14y, 11.0) * 4.5 +
    valueNoisePeriodic(g16x, g16y, 37.0) * 1.6 +
    valueNoisePeriodic(g18x, g18y, 71.0) * 0.45;

  // Crisp 3D micro-craters:
  // oct 15 (~83 m cell -> ~25-70 m craters), oct 17 (~20.8 m cell -> ~6-18 m craters)
  const [g15x, g15y] = gridCoord(15);
  const [g17x, g17y] = gridCoord(17);

  const craters =
    craterOctavePeriodic(g15x, g15y, 113.0, 5.5, 0.36) +
    craterOctavePeriodic(g17x, g17y, 229.0, 1.6, 0.38);

  return (fbm + craters) * fade;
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
