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
