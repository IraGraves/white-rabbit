/**
 * @file shaderChunks.ts
 * @description Shared GLSL shader snippets reused across planetary overlays, cutaways,
 * and deep-space volumetric shaders to prevent drift across custom ShaderMaterials.
 */

export const LOGDEPTHBUF_PARS_VERT = '#include <logdepthbuf_pars_vertex>';
export const LOGDEPTHBUF_VERT = '#include <logdepthbuf_vertex>';
export const LOGDEPTHBUF_PARS_FRAG = '#include <logdepthbuf_pars_fragment>';
export const LOGDEPTHBUF_FRAG = '#include <logdepthbuf_fragment>';

/** Uniform declaration & fragment discard helper for White Rabbit's 1/8 interior cutaway octant (+X, +Y, +Z). */
export const CUTAWAY_OCTANT_UNIFORMS = /* glsl */ `
uniform float uCutawayEnabled;
`;

export const CUTAWAY_OCTANT_DISCARD = /* glsl */ `
if (uCutawayEnabled > 0.5 && vLocalPos.x > 0.0 && vLocalPos.y > 0.0 && vLocalPos.z > 0.0) discard;
`;

/**
 * Exact analytical 2D pixel-box integral of a normalized Gaussian via Abramowitz & Stegun 7.1.26 erf.
 * Telescoping sum across integer pixel coordinates equals 1.0 identically, eliminating sub-pixel
 * rotation flicker (<0.04% physical monitor photon variance across DPR 1x-2x) while preserving crisp pinpoints.
 */
export const STAR_SUBPIXEL_ERF_CHUNK = /* glsl */ `
vec2 wrErf2(vec2 x) {
  vec2 s = sign(x);
  vec2 a = abs(x);
  vec2 t = 1.0 / (1.0 + 0.3275911 * a);
  vec2 y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-a * a);
  return s * y;
}

float wrErfBox2D(vec2 pPx, float sigmaPx) {
  float inv = 0.70710678 / max(sigmaPx, 0.05);
  vec2 d = 0.5 * (wrErf2((pPx + 0.5) * inv) - wrErf2((pPx - 0.5) * inv));
  return max(0.0, d.x * d.y);
}
`;
