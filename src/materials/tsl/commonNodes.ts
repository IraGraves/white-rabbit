/**
 * @file commonNodes.ts
 * @description Reusable TSL (Three Shading Language) node functions shared across White Rabbit:
 * deterministic hashing, 2D/3D procedural noise & FBM, Fresnel rim glow, soft discs & Airy star PSFs,
 * cutaway clipping, and exact Three.js r187 AgX tone mapping + HDR ODT helpers.
 */
import {
  abs,
  clamp,
  dot,
  exp,
  float,
  floor,
  Fn,
  fract,
  If,
  length,
  log2,
  mat3,
  max,
  min,
  mix,
  mod,
  normalView,
  normalize,
  positionViewDirection,
  pow,
  smoothstep,
  vec2,
  vec3,
  vec4,
  Discard,
} from 'three/tsl';
import type { Node } from 'three/webgpu';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TslNode = any & Node;

/** Deterministic 2D -> 1D hash matching GLSL procHash21 (zero texture fetches). */
export const tslHash21 = Fn(([p_immutable]: [TslNode]) => {
  const p = vec2(p_immutable);
  const p3 = fract(vec3(p.x, p.y, p.x).mul(vec3(0.1031, 0.103, 0.0973))).toVar();
  p3.addAssign(dot(p3, p3.yzx.add(33.33)));
  return fract(p3.x.add(p3.y).mul(p3.z));
});

/** Deterministic 2D -> 2D hash matching GLSL procHash22. */
export const tslHash22 = Fn(([p_immutable]: [TslNode]) => {
  const p = vec2(p_immutable);
  return vec2(tslHash21(p), tslHash21(p.add(vec2(127.1, 311.7))));
});

/** Deterministic 3D -> 1D hash for 3D clouds, nebulae, and procedural granulation. */
export const tslHash31 = Fn(([p_immutable]: [TslNode]) => {
  const p3 = fract(vec3(p_immutable).mul(0.1031)).toVar();
  p3.addAssign(dot(p3, p3.yzx.add(33.33)));
  return fract(p3.x.add(p3.y).mul(p3.z));
});

/** Smooth quintic 2D value noise in [0, 1]. */
export const tslValueNoise2D = Fn(([p_immutable]: [TslNode]) => {
  const p = vec2(p_immutable);
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslHash21(i);
  const b = tslHash21(i.add(vec2(1.0, 0.0)));
  const c = tslHash21(i.add(vec2(0.0, 1.0)));
  const d = tslHash21(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
});

/** Smooth 3D value noise in [0, 1]. */
export const tslValueNoise3D = Fn(([p_immutable]: [TslNode]) => {
  const p = vec3(p_immutable);
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));

  const n000 = tslHash31(i);
  const n100 = tslHash31(i.add(vec3(1.0, 0.0, 0.0)));
  const n010 = tslHash31(i.add(vec3(0.0, 1.0, 0.0)));
  const n110 = tslHash31(i.add(vec3(1.0, 1.0, 0.0)));
  const n001 = tslHash31(i.add(vec3(0.0, 0.0, 1.0)));
  const n101 = tslHash31(i.add(vec3(1.0, 0.0, 1.0)));
  const n011 = tslHash31(i.add(vec3(0.0, 1.0, 1.0)));
  const n111 = tslHash31(i.add(vec3(1.0, 1.0, 1.0)));

  const nx00 = mix(n000, n100, u.x);
  const nx10 = mix(n010, n110, u.x);
  const nx01 = mix(n001, n101, u.x);
  const nx11 = mix(n011, n111, u.x);
  const nxy0 = mix(nx00, nx10, u.y);
  const nxy1 = mix(nx01, nx11, u.y);
  return mix(nxy0, nxy1, u.z);
});

/** 4-octave 2D FBM in [0, 1]. */
export const tslFbm2D = Fn(([p_immutable]: [TslNode]) => {
  const p = vec2(p_immutable).toVar();
  const v = float(0.0).toVar();
  const amp = float(0.5).toVar();
  v.addAssign(tslValueNoise2D(p).mul(amp));
  p.mulAssign(2.03);
  amp.mulAssign(0.5);
  v.addAssign(tslValueNoise2D(p).mul(amp));
  p.mulAssign(2.03);
  amp.mulAssign(0.5);
  v.addAssign(tslValueNoise2D(p).mul(amp));
  p.mulAssign(2.03);
  amp.mulAssign(0.5);
  v.addAssign(tslValueNoise2D(p).mul(amp));
  return v;
});

/** 4-octave 3D FBM in [0, 1] for solar granulation, nebulae, and volumetric clouds. */
export const tslFbm3D = Fn(([p_immutable]: [TslNode]) => {
  const p = vec3(p_immutable).toVar();
  const v = float(0.0).toVar();
  const amp = float(0.5).toVar();
  v.addAssign(tslValueNoise3D(p).mul(amp));
  p.mulAssign(2.02);
  amp.mulAssign(0.5);
  v.addAssign(tslValueNoise3D(p).mul(amp));
  p.mulAssign(2.02);
  amp.mulAssign(0.5);
  v.addAssign(tslValueNoise3D(p).mul(amp));
  p.mulAssign(2.02);
  amp.mulAssign(0.5);
  v.addAssign(tslValueNoise3D(p).mul(amp));
  return v;
});

/** Periodic 2D value noise in [-1, 1] with 4096 wrap & seed (exact match for S2TerrainHeight). */
export const tslPeriodicValueNoise2D = Fn(([g_immutable, seed_immutable]: [TslNode, TslNode]) => {
  const g = vec2(g_immutable);
  const seed = float(seed_immutable);
  const i = floor(g);
  const f = g.sub(i);
  const u = f.mul(f).mul(f).mul(f.mul(f.mul(6.0).sub(15.0)).add(10.0));

  const i0 = mod(i, 4096.0).add(seed);
  const i1 = mod(i.add(1.0), 4096.0).add(seed);

  const n00 = tslHash21(vec2(i0.x, i0.y));
  const n10 = tslHash21(vec2(i1.x, i0.y));
  const n01 = tslHash21(vec2(i0.x, i1.y));
  const n11 = tslHash21(vec2(i1.x, i1.y));

  return mix(mix(n00, n10, u.x), mix(n01, n11, u.x), u.y).mul(2.0).sub(1.0);
});

/** Soft circular disc alpha for billboard sprites / points using quad UV [0..1]. */
export const tslSoftDiscAlpha = Fn(([uvNode, innerEdge, outerEdge]: [TslNode, TslNode, TslNode]) => {
  const d = length(vec2(uvNode).sub(0.5)).mul(2.0);
  return float(1.0).sub(smoothstep(innerEdge, outerEdge, d));
});

/** Astronomical star PSF (crisp Airy core + soft atmospheric/optical halo) on quad UV [0..1]. */
export const tslStarPsf = Fn(([uvNode]: [TslNode]) => {
  const d = length(vec2(uvNode).sub(0.5)).mul(2.0);
  const core = exp(d.mul(d).mul(-9.5));
  const halo = exp(d.mul(-3.2)).mul(0.35);
  const mask = float(1.0).sub(smoothstep(0.82, 1.0, d));
  return core.add(halo).mul(mask);
});

/** View-space Fresnel rim factor: 0 at center, 1 at grazing silhouette. */
export const tslFresnel = Fn(([powerNode]: [TslNode]) => {
  const ndotv = clamp(abs(dot(normalize(normalView), normalize(positionViewDirection))), 0.0, 1.0);
  return pow(float(1.0).sub(ndotv), powerNode);
});

/** Standard planetary octant cutaway discard helper (matches PlanetaryCutawaysController). */
export const tslApplyCutawayDiscard = Fn(
  ([localPos, enabled, planeA, planeB]: [TslNode, TslNode, TslNode, TslNode]) => {
    If(enabled.greaterThan(0.5), () => {
      const dA = dot(localPos, planeA);
      const dB = dot(localPos, planeB);
      If(dA.greaterThan(0.0).and(dB.greaterThan(0.0)), () => {
        Discard();
      });
    });
    return float(1.0);
  }
);

// --- Exact Three.js r187 / Blender 4 AgX Tone Mapping in TSL ---
// NOTE: TSL mat3(a,b,c, d,e,f, g,h,i) constructs THREE.Matrix3 in ROW-MAJOR argument order!
const AGX_INSET = mat3(
  0.856627153315983, 0.0951212405381588, 0.0482516061458583,
  0.137318972929847, 0.761241990602591, 0.101439036467562,
  0.11189821299995, 0.0767994186031903, 0.811302368396859
);

const AGX_OUTSET = mat3(
  1.1271005818144368, -0.11060664309660323, -0.016493938717834573,
  -0.1413297634984383, 1.157823702216272, -0.016493938717834257,
  -0.14132976349843826, -0.11060664309660294, 1.2519364065950405
);

const SRGB_TO_REC2020 = mat3(
  0.6274, 0.3293, 0.0433,
  0.0691, 0.9195, 0.0113,
  0.0164, 0.0880, 0.8956
);

const REC2020_TO_SRGB = mat3(
  1.6605, -0.5876, -0.0728,
  -0.1246, 1.1329, -0.0083,
  -0.0182, -0.1006, 1.1187
);

/** Polynomial approximation of Blender 4 AgX default contrast curve. */
export const tslAgxContrast = Fn(([x_immutable]: [TslNode]) => {
  const x = vec3(x_immutable);
  const x2 = x.mul(x);
  const x4 = x2.mul(x2);
  return vec3(15.5)
    .mul(x4.mul(x2))
    .sub(vec3(40.14).mul(x4.mul(x)))
    .add(vec3(31.96).mul(x4))
    .sub(vec3(6.868).mul(x2.mul(x)))
    .add(vec3(0.4298).mul(x2))
    .add(vec3(0.1191).mul(x))
    .sub(0.00232);
});

/** Exact Three.js r187 AgX tone mapping (linear sRGB -> linear sRGB in [0, 1]). */
export const tslAgxToneMapping = Fn(([color_immutable]: [TslNode]) => {
  const c = max(vec3(color_immutable), vec3(0.0));
  const rec2020 = SRGB_TO_REC2020.mul(c);
  const inset = AGX_INSET.mul(rec2020);
  const logMin = float(-12.47393);
  const logMax = float(4.026069);
  const encoded = clamp(log2(max(inset, vec3(1e-10))), logMin, logMax)
    .sub(logMin)
    .div(logMax.sub(logMin));
  const contrasted = tslAgxContrast(encoded);
  const outset = AGX_OUTSET.mul(contrasted);
  const linearOut = pow(max(outset, vec3(0.0)), vec3(2.2));
  return clamp(REC2020_TO_SRGB.mul(linearOut), vec3(0.0), vec3(1.0));
});

/**
 * Filmic AgX-HDR ODT: preserves exact SDR AgX colors below 1.0 while smoothly extending
 * bright highlights (Sun, corona, bright stars, emission nebulae) up to `peakLum`.
 */
export const tslAgxHdrOdt = Fn(([color_immutable, peakLum_immutable]: [TslNode, TslNode]) => {
  const c = max(vec3(color_immutable), vec3(0.0));
  const peak = max(float(peakLum_immutable), 1.0);
  const sdr = tslAgxToneMapping(c);
  const luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  const excess = max(luma.sub(1.0), 0.0);
  const hdrGain = float(1.0).add(
    peak.sub(1.0).mul(excess.div(excess.add(peak.mul(0.85))))
  );
  // Gently desaturate extreme specular peaks toward neutral white like physical film
  const desat = clamp(excess.div(peak.mul(2.5)), 0.0, 0.35);
  const sdrLuma = dot(sdr, vec3(0.2126, 0.7152, 0.0722));
  const blended = mix(sdr, vec3(sdrLuma), desat);
  return blended.mul(hdrGain);
});

/** Helper to wrap RGB + alpha into vec4 cleanly. */
export function tslRgba(rgb: TslNode, alpha: TslNode | number): TslNode {
  return vec4(rgb, typeof alpha === 'number' ? float(alpha) : alpha);
}

export { min };
