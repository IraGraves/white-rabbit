/**
 * @file stars.ts
 * @description Starfield generation, constellation rendering, and stellar catalog management.
 *
 * Supports chunked loading of star data for performance (visible vs deep space).
 * Manages multiple THREE.Points objects and Octrees.
 *
 * NOTE ON RENDERING:
 * Previously, star sizes and fluxes were calculated using the 'luminosity' field from the HYG database.
 * It was discovered that this field likely represents Bolometric Luminosity (total energy output),
 * which includes Infrared/UV. This caused cool stars (like Red Dwarfs, M-types) to have massively
 * inflated visual brightness/size relative to their Visual Magnitude.
 * The rendering logic has been switched to use 'mag' (Visual Magnitude) exclusively for:
 * 1. Flux calculation (-0.921 * mag)
 * 2. Size scaling logic
 * 3. Intensity attenuation
 * This ensures accurate visual representation as seen by the human eye.
 */
import { computeUnifiedStarVisual } from './starStreamingCodec';
import { youngAirmassNode, YOUNG_AIRMASS_GLSL } from './earthAtmosphereShaders';
import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { PointsNodeMaterial } from 'three/webgpu';
import { AlphaLine2NodeMaterial, asLine2Material } from '../materials/tsl/line2Nodes';
import {
  abs,
  attribute,
  clamp,
  cos,
  Discard,
  dot,
  exp,
  float,
  Fn,
  fract,
  If,
  instancedBufferAttribute,
  inverseSqrt,
  max,
  min,
  mix,
  normalize,
  pow,
  screenDPR,
  sign,
  sin,
  smoothstep,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { config, PARSEC_TO_SCENE } from '../config';
import { getDeepStarChunkUrl } from '../config/tilesetUrls';
import { ZODIAC_IDS } from '../data/zodiac';
import { STAR_SUBPIXEL_ERF_CHUNK } from '../materials/shaderChunks';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';
import type { TslNode } from '../materials/tsl/commonNodes';
import { Logger } from '../utils/logger';
import { Octree } from '../utils/Octree';
import {
  computeStarPhysics,
  decodeBase64ToBytes,
  decodeStarBinary,
  J2000_UNIX_MS,
  KM_S_TO_PC_PER_YR,
  MS_PER_JULIAN_YEAR,
  type StarMetaV2,
} from './starPhysics';

const VEL_KM_S_TO_SCENE_PER_YR = KM_S_TO_PC_PER_YR * PARSEC_TO_SCENE;

export type StarVisualProfile =
  | 'legacy'
  | 'calibrated'
  | 'natural'
  | 'optical'
  | 'planetarium'
  | 'astrophotography';

export function starVisualProfileToMode(profile: StarVisualProfile): number {
  switch (profile) {
    case 'legacy': return 0;
    case 'calibrated': return 1;
    case 'natural': return 2;
    case 'optical': return 3;
    case 'planetarium': return 4;
    case 'astrophotography': return 5;
  }
}

export const STAR_PROFILE_STORAGE_KEY = 'whiterabbit_lg_star_profile_v1';

export type LookingGlassUserProfile = 'optical' | 'planetarium' | 'astrophotography';

/**
 * LG-5D / LG-6B: Planetarium is the default Looking Glass visual profile for new users,
 * while strictly respecting any explicit user selection saved in localStorage.
 */
export function getSavedOrDefaultStarVisualProfile(): LookingGlassUserProfile {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STAR_PROFILE_STORAGE_KEY);
      if (saved === 'optical' || saved === 'planetarium' || saved === 'astrophotography') return saved;
    } catch {
      // ignore storage errors
    }
  }
  return 'planetarium';
}

export function saveStarVisualProfile(profile: LookingGlassUserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STAR_PROFILE_STORAGE_KEY, profile);
  } catch {
    // ignore storage errors
  }
}

/**
 * LG-5B: Continuous logarithmic optical zoom factor [0..1] for Looking Glass
 * across 60 deg (wide eye) -> 0.1 deg (deep telescope), strictly 0 outside Looking Glass.
 */
export function computeLookingGlassZoomLog(fovDeg: number): number {
  if (!Number.isFinite(fovDeg) || fovDeg >= 60.0) return 0.0;
  const safeFov = Math.max(0.08, Math.min(60.0, fovDeg));
  const z = Math.log2(60.0 / safeFov) / Math.log2(60.0 / 0.1);
  return Math.max(0.0, Math.min(1.0, z));
}

export interface TelescopeApertureResponse {
  telescopeMagGain: number;
  exposureBoost: number;
}

/**
 * LG-2B: Unified optical telescope aperture response shared identically across
 * Base Catalog, Stage 1 SkyTiles, and Stage 2 Live Gaia DR4 cones.
 * Strictly identity (gain=0, exposureBoost=1) for wide FOV >= 28 deg and free spaceflight.
 */
export function computeTelescopeApertureResponse(fovDeg: number): TelescopeApertureResponse {
  if (!Number.isFinite(fovDeg) || fovDeg >= 28.0) {
    return { telescopeMagGain: 0.0, exposureBoost: 1.0 };
  }
  const safeFov = Math.max(0.25, fovDeg);
  const fovRatio = Math.max(1.0, 28.0 / safeFov);
  const t = Math.max(0, Math.min(1, (28.0 - safeFov) / 14.0));
  const zoomSmooth = t * t * (3 - 2 * t);
  const logRatio = Math.log10(fovRatio);
  const telescopeMagGain = Math.min(9.5, 4.2 * logRatio + 1.8 * zoomSmooth);
  const exposureBoost = Math.min(5.2, 1.0 + 2.8 * logRatio + 0.55 * zoomSmooth);
  return { telescopeMagGain, exposureBoost };
}

// Planetarium-grade Moffat/Airy PSF Star Shaders + Zero-CPU GPU 3D Proper Motion
export function buildStarVertexShader(hasVelocity: boolean): string {
  return /* glsl */ `
    attribute float starSize;
    attribute float starMag;
    attribute vec3 color;
    ${hasVelocity ? 'attribute vec3 velocity;' : ''}

    uniform float uSizeScale;
    uniform float uFovScale;
    uniform float uPixelRatio;
    uniform float uDeltaYears;
    uniform vec3 uSkyZenith;
    ${YOUNG_AIRMASS_GLSL}
    uniform float uSkyIsEarth;
    uniform float uAtmoPressureScale;
    uniform float uPlanetHorizonMag;
    uniform float uSkyAtmoStrength;
    uniform float uSkyBortle;
    uniform float uSkyTime;
    uniform float uTelescopeMagGain;
    uniform float uExposureBoost;
    uniform float uCalibMode;
    uniform float uInLookingGlass;
    uniform float uZoomLog;

    varying vec3 vColor;
    varying float vMag;
    varying float vAtmoAtten;
    varying float vAtmoRedden;
    varying float vDesiredPt;
    varying float vRenderPt;

    void main() {
      vColor = color;
      vMag = starMag;
      vAtmoAtten = 1.0;
      vAtmoRedden = 0.0;

      ${hasVelocity ? 'vec3 displaced = position + velocity * uDeltaYears;' : 'vec3 displaced = position;'}
      vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Ground-Observer atmospheric effects (0 cost in space / airless worlds when uSkyAtmoStrength == 0)
      if (uSkyAtmoStrength > 0.005) {
        vec3 sDir = normalize(displaced);
        float sinAlt = dot(sDir, normalize(uSkyZenith));
        // 1) Horizon airmass extinction (dims & gently reddens stars below ~20 deg)
        float h = clamp(sinAlt, 0.0, 1.0);
        float extMag;
        if (uSkyIsEarth > 0.5) {
          float column = (youngAirmass(h) - 1.0) * uAtmoPressureScale * uSkyAtmoStrength;
          extMag = column * 0.20;
          vAtmoRedden = clamp(column * 0.028, 0.0, 0.55);
        } else {
          extMag = (1.0 - pow(h, 0.45)) * uPlanetHorizonMag * uSkyAtmoStrength;
          vAtmoRedden = clamp(extMag * 0.1, 0.0, 0.55);
        }
        float extFactor = exp(-0.9210340372 * extMag) * smoothstep(-0.03, 0.015, sinAlt);

        // 2) Bortle light-pollution limiting magnitude (Bortle 1 dark sky -> Bortle 9 bright city)
        // Telescopic aperture zoom shifts limiting magnitude deeper seamlessly.
        float bortleT = clamp((uSkyBortle - 1.0) / 8.0, 0.0, 1.0);
        float limMag = mix(9.8, 3.3, bortleT) + uTelescopeMagGain;
        float bortleFade = 1.0 - smoothstep(limMag - 0.8, limMag + 0.9, starMag + extMag * 0.5);
        float bortleFactor = mix(1.0, bortleFade, uSkyAtmoStrength * smoothstep(0.0, 0.15, bortleT));

        // 3) Subtle real-time atmospheric scintillation (stronger near horizon & for bright stars)
        float hSeed = fract(sin(dot(sDir, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        float lowAltWeight = clamp(1.0 - smoothstep(0.02, 0.55, sinAlt), 0.12, 1.0);
        float brightTwinkle = 1.0 - smoothstep(-1.0, 4.2, starMag);
        float twWave = sin(uSkyTime * (5.2 + hSeed * 7.4) + hSeed * 62.83) *
                       cos(uSkyTime * (3.1 + hSeed * 4.3) + hSeed * 21.7);
        float twinkle = 1.0 + twWave * (0.14 + 0.24 * lowAltWeight) * (0.35 + 0.65 * brightTwinkle) * uSkyAtmoStrength;

        vAtmoAtten = clamp(extFactor * bortleFactor * twinkle, 0.0, 1.35);
      }

      // Bright stars get generous halo room; faint stars stay crisp pinpoints without sub-pixel flicker.
      // A minimum 5.2 physical-pixel quad guarantees Nyquist-safe Gaussian sampling (sigma >= 0.68 px)
      // so stars glide smoothly across pixel centers during camera rotation (<1.7% flux variance).
      float fovFactor = mix(1.0, uFovScale, smoothstep(2.0, 7.5, starMag));
      bool useCalibV = (uInLookingGlass > 0.5 && uCalibMode > 0.5);
      bool isOpticalV = (useCalibV && uCalibMode >= 2.5);
      // LG-3B / LG-4 keep faint stars at crisp subpixel floor (0.48 px) so bright stars dominate hierarchy
      float telePtFloor = useCalibV
        ? (uCalibMode < 1.5 ? mix(0.48, 0.62, clamp((uExposureBoost - 1.0) / 3.5, 0.0, 1.0)) : 0.48)
        : mix(0.48, 1.45, clamp((uExposureBoost - 1.0) / 3.5, 0.0, 1.0));
      float brightBoost = 1.0 - smoothstep(-1.5, 6.2, starMag);
      float midBrightBoost = 1.0 - smoothstep(0.5, 7.2, starMag);
      float faintShrink = 1.0;
      if (useCalibV && uCalibMode >= 1.5) {
        if (uCalibMode < 2.5) faintShrink = mix(1.0, 0.62, smoothstep(5.5, 13.0, starMag));
        else if (uCalibMode < 3.5) faintShrink = mix(1.0, 0.78, smoothstep(6.5, 14.5, starMag));
        else faintShrink = mix(1.0, 0.74, smoothstep(6.5, 14.5, starMag));
      }
      float calibLift = 1.0;
      if (useCalibV) {
        if (uCalibMode < 1.5) calibLift = 1.0 + 0.55 * pow(brightBoost, 1.4);
        else if (uCalibMode < 2.5) calibLift = 1.0 + 1.45 * pow(brightBoost, 1.3);
        else if (uCalibMode < 3.5) calibLift = 1.0 + 0.96 * pow(brightBoost, 1.25) + 0.72 * pow(midBrightBoost, 1.35);
        else calibLift = 1.0 + 1.40 * pow(brightBoost, 1.18) + 1.12 * pow(midBrightBoost, 1.25);
      }
      // LG-5B: Continuous optical zoom PSF progression (60° -> 0.1°):
      // Bright guide stars start more refined at 60° and breathe smoothly (~1.0x -> ~2.05x) on zoom-in,
      // while faint background stars remain crisp subpixel pinpoints (~1.0x -> ~1.16x).
      float zoomScaleV = 1.0;
      if (isOpticalV) {
        float zPow = pow(clamp(uZoomLog, 0.0, 1.0), 0.92);
        float brightZoom = mix(0.84, 1.72, zPow);
        float midZoom = mix(0.96, 1.46, clamp(uZoomLog, 0.0, 1.0));
        float faintZoom = mix(1.0, 1.16, clamp(uZoomLog, 0.0, 1.0));
        float mZoom = mix(brightZoom, midZoom, smoothstep(1.5, 5.5, starMag));
        zoomScaleV = mix(mZoom, faintZoom, smoothstep(5.5, 9.5, starMag));
      }
      float maxPt = isOpticalV
        ? (uCalibMode < 3.5 ? mix(28.0, 56.0, clamp(uZoomLog, 0.0, 1.0)) * uPixelRatio : mix(36.0, 68.0, clamp(uZoomLog, 0.0, 1.0)) * uPixelRatio)
        : (useCalibV ? 42.0 * uPixelRatio : 26.0 * uPixelRatio);
      float desiredPt = clamp(starSize * uSizeScale * fovFactor * calibLift * zoomScaleV * faintShrink * uPixelRatio, telePtFloor, maxPt);
      // LG-4B Round 2: Generous 2.85x quad breathing room so Gaussian-enveloped Moffat wings reach 0 well inside the quad!
      float quadMargin = isOpticalV ? mix(1.0, 2.85, pow(max(brightBoost, midBrightBoost * 0.85), 1.25)) : 1.0;
      float renderPt = clamp(max(desiredPt * quadMargin, 5.2), 5.2, 160.0 * uPixelRatio);
      vDesiredPt = desiredPt;
      vRenderPt = renderPt;
      gl_PointSize = renderPt;
    }
  `;
}

export const STAR_FRAGMENT_SHADER = /* glsl */ `
  uniform float uBrightness;
  uniform float uOpacity;
  uniform float uSaturation;
  uniform float uExposureBoost;
  uniform float uCalibMode;
  uniform float uInLookingGlass;

  varying vec3 vColor;
  varying float vMag;
  varying float vAtmoAtten;
  varying float vAtmoRedden;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${STAR_SUBPIXEL_ERF_CHUNK}

  void main() {
    if (vAtmoAtten < 0.004) discard;
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;

    // Smooth radial window to 0 at quad edge to eliminate hard circular clipping
    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);

    // Dual-ERF analytical pixel-box integrated PSF in linear photon space -> sRGB display space:
    // - Bright stars (< mag 2.5): blazing white-hot core + soft colored optical halo
    // - Super-bright stars (< mag 0.8): subtle 4-point optical diffraction glint
    // - Faint stars (> mag 3.5): razor-sharp sub-pixel pinpoint (<0.04% monitor photon variance!)
    vec2 pPx = p * vRenderPt;

    float brightFactor = 1.0 - smoothstep(-0.5, 3.0, vMag);
    float superBright = 1.0 - smoothstep(-1.5, 0.9, vMag);

    float kCore = mix(28.0, 52.0, brightFactor);
    float sigmaCoreLin = (vDesiredPt * inversesqrt(2.0 * kCore)) * 0.67419986; // / sqrt(2.2)
    float sigmaCoreBox = max(sigmaCoreLin, 0.34);
    float coreEnergy = 6.2831853 * sigmaCoreLin * sigmaCoreLin;
    float linCore = wrErfBox2D(pPx, sigmaCoreBox) * coreEnergy;

    float brightBoost = 1.0 - smoothstep(-1.5, 6.2, vMag);
    bool useCalib = (uInLookingGlass > 0.5 && uCalibMode > 0.5);
    bool isOptical = (useCalib && uCalibMode >= 2.5);
    float haloW = 0.28 + 0.55 * brightFactor;
    if (useCalib) {
      if (uCalibMode < 1.5) haloW = 0.34 + 0.65 * brightBoost;
      else if (uCalibMode < 2.5) haloW = 0.44 + 0.90 * brightBoost;
      else if (uCalibMode < 3.5) haloW = 0.42 + 0.95 * brightBoost;
      else haloW = 0.52 + 1.20 * brightBoost;
    }
    float sigmaHaloLin = (vDesiredPt * (isOptical ? 0.215 : (useCalib ? 0.195 : 0.165))) * 0.67419986;
    float sigmaHaloBox = max(sigmaHaloLin, 0.72);
    float haloEnergy = 6.2831853 * sigmaHaloLin * sigmaHaloLin * pow(haloW, 2.2);
    float linHalo = wrErfBox2D(pPx, sigmaHaloBox) * haloEnergy;

    float core = pow(max(linCore, 0.0), 0.454545);
    // LG-4B Round 2: Compact luminous core + Gaussian-enveloped Moffat aureole (zero circular outer boundary, zero spikes)
    float midBrightBoost = 1.0 - smoothstep(0.5, 7.2, vMag);
    float psfBase = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545);
    float outerWing = 0.0;
    if (isOptical) {
      float coreTight = pow(max(linCore * edgeFade, 0.0), 0.80);
      float r2 = dot(pPx, pPx);
      float sigInner = max(vDesiredPt * (uCalibMode < 3.5 ? 0.145 : 0.175), 1.05);
      float sigOuter = max(vDesiredPt * (uCalibMode < 3.5 ? 0.30 : 0.36), 2.10);
      // Smooth Gaussian window exp(-r2Quad * 14) guarantees halo vanishes imperceptibly well before quad boundary!
      float smoothQuadEnv = exp(-r2Quad * 14.0) * edgeFade;
      float haloStrength = max(pow(brightBoost, 1.25), pow(midBrightBoost, 1.35) * 0.82);
      float innerAureole = pow(1.0 + r2 / (sigInner * sigInner), -2.5) * (uCalibMode < 3.5 ? 0.56 : 0.74) * haloStrength;
      float outerScatter = pow(1.0 + r2 / (sigOuter * sigOuter), -3.2) * (uCalibMode < 3.5 ? 0.22 : 0.30) * pow(brightBoost, 1.45);
      psfBase = coreTight + (innerAureole + outerScatter) * smoothQuadEnv;
    }

    // Subtle 4-ray diffraction spike ONLY in legacy/LG-3 modes (disabled in LG-4 optical/planetarium!)
    float spike = 0.0;
    if (!isOptical && superBright > 0.01) {
      vec2 pOpt = pPx / max(vDesiredPt, 1.0);
      float ax = exp(-abs(pOpt.y) * 28.0) * exp(-abs(pOpt.x) * 7.5);
      float ay = exp(-abs(pOpt.x) * 28.0) * exp(-abs(pOpt.y) * 7.5);
      spike = (ax + ay) * 0.22 * superBright * edgeFade;
    }

    float psfRaw = psfBase + outerWing + spike;
    // Soft rational shoulder in LG-4 optical modes eliminates hard flat-top core clipping (fixes AD-01 / LG3-05)
    float psf = isOptical ? (psfRaw / (1.0 + 0.18 * psfRaw)) : clamp(psfRaw, 0.0, 1.5);

    // Preserve bimodal saturation pop on bright stars while keeping faint K/M dwarfs naturally crisp & neutral
    // LG-4C Round 2: Magnitude-interval calibrated depth (preserves mid-bright V=5..11 & controlled faint V=11..18 without LG-3A confetti)
    float faintCalibAtten = 1.0;
    if (useCalib) {
      if (uCalibMode < 1.5) faintCalibAtten = mix(1.0, 0.22, smoothstep(5.5, 14.5, vMag));
      else if (uCalibMode < 2.5) faintCalibAtten = mix(1.0, 0.055, smoothstep(4.8, 12.5, vMag));
      else if (uCalibMode < 3.5) {
        float midAtten = mix(1.0, 0.42, smoothstep(5.2, 10.0, vMag));
        faintCalibAtten = mix(midAtten, 0.095, smoothstep(10.0, 15.5, vMag));
      } else if (uCalibMode < 4.5) {
        // LG-5D: Refined Planetarium — richer mid-bright star visibility & hierarchy while preserving dark sky contrast
        float midAtten = mix(1.0, 0.52, smoothstep(5.0, 10.5, vMag));
        faintCalibAtten = mix(midAtten, 0.12, smoothstep(10.5, 16.0, vMag));
      } else {
        faintCalibAtten = mix(1.0, 0.22, smoothstep(5.2, 14.0, vMag));
      }
    }
    // Dampen telescope exposure overdrive ONLY on super-bright stars (V < 3.2) so Pleiades (V=2.8..5.5) & field stars shine clearly!
    float effExposure = isOptical
      ? mix(1.0 + (uExposureBoost - 1.0) * 0.28, uExposureBoost, smoothstep(-1.0, 3.8, vMag))
      : uExposureBoost;
    vec3 col = vColor * uBrightness * effExposure * faintCalibAtten;
    float satWeight = 1.0 - smoothstep(5.5, 10.5, vMag) * 0.85;
    float effSat = uSaturation * satWeight;
    if (effSat > 0.03) {
      float bias = col.r - col.b;
      float biasWeight = smoothstep(0.015, 0.20, abs(bias));
      float strength = effSat * 0.5 * biasWeight;
      vec3 orig = col;
      if (bias > 0.0) {
        col.r *= (1.0 + strength * 0.6);
        col.g *= (1.0 + strength * 0.1);
        col.b *= (1.0 - strength * 0.8);
      } else {
        col.b *= (1.0 + strength * 1.2);
        col.r *= (1.0 - strength * 0.8);
        col.g *= (1.0 - strength * 0.2);
      }
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(lum), col, 1.0 + effSat * 0.3);
      float oldMax = max(orig.r, max(orig.g, orig.b));
      float newMax = max(col.r, max(col.g, col.b));
      if (newMax > 0.001) {
        col *= (oldMax / newMax);
      }
      col *= (1.0 + 0.08 * satWeight);
    }

    // White-hot saturation in the very center of bright stars (preserving spectral hue in the surrounding halo)
    float coreFluxBoost = 1.0;
    if (useCalib) {
      if (uCalibMode < 1.5) coreFluxBoost = 1.0 + 0.85 * brightBoost;
      else if (uCalibMode < 2.5) coreFluxBoost = 1.05 + 2.40 * pow(brightBoost, 1.3);
      else if (uCalibMode < 3.5) coreFluxBoost = 1.10 + 2.75 * pow(brightBoost, 1.28);
      else coreFluxBoost = 1.20 + 4.10 * pow(brightBoost, 1.18);
    }
    // Keep outer Moffat halo strongly colored (warm Betelgeuse / cool Rigel & Pleiades) while core blooms softly
    float whiteMixWeight = isOptical ? pow(clamp(core, 0.0, 1.0), 1.65) * 0.62 : core * (useCalib ? 0.72 : 0.55);
    vec3 finalRgb = mix(col, max(col, vec3(1.0) * uBrightness * 0.85 * min(uExposureBoost, 1.85)), whiteMixWeight * max(brightFactor, useCalib ? brightBoost * 0.65 : 0.0)) * coreFluxBoost;
    if (vAtmoRedden > 0.005) {
      finalRgb *= mix(vec3(1.0), vec3(1.12, 0.86, 0.62), vAtmoRedden);
    }
    if (useCalib) {
      // LG-3 Fix: AdditiveBlending (SrcAlpha, One) multiplies rgb * alpha -> output alpha = uOpacity
      // so psf and vAtmoAtten are NOT squared!
      gl_FragColor = vec4(finalRgb * psf * vAtmoAtten, uOpacity);
    } else {
      gl_FragColor = vec4(finalRgb * psf * vAtmoAtten, uOpacity * clamp(psf * vAtmoAtten, 0.0, 1.0));
    }
  }
`;

// Analytical 2D pixel-box ERF PSF in TSL (Abramowitz & Stegun 7.1.26)
// Eliminates sub-pixel rotation flicker across DPR 1x-2x while preserving razor-sharp pinpoints.
const tslWrErf2 = Fn(([x_immutable]: [TslNode]) => {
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

const tslWrErfBox2D = Fn(([pPx_immutable, sigmaPx_immutable]: [TslNode, TslNode]) => {
  const pPx = vec2(pPx_immutable);
  const sigmaPx = float(sigmaPx_immutable);
  const inv = float(0.70710678).div(max(sigmaPx, 0.05));
  const d = tslWrErf2(pPx.add(0.5).mul(inv))
    .sub(tslWrErf2(pPx.sub(0.5).mul(inv)))
    .mul(0.5);
  return max(float(0.0), d.x.mul(d.y));
});

export interface LinkedStarAttributes {
  position: THREE.InstancedBufferAttribute;
  color: THREE.InstancedBufferAttribute;
  starSize: THREE.InstancedBufferAttribute;
  starMag: THREE.InstancedBufferAttribute;
  velocity?: THREE.InstancedBufferAttribute | null;
}

type FloatUniformNode = TslNode & { value: number };
type Vec3UniformNode = TslNode & { value: THREE.Vector3 };

interface StarPointsNodeMaterial extends PointsNodeMaterial {
  uniforms?: Record<string, TslNode>;
}

/** Analytically anti-aliased WebGPU/TSL Line2 material for constellation asterisms & zodiacs. */
function createAsterismLineMaterial(hexColor: number, opacity: number): AlphaLine2NodeMaterial {
  return new AlphaLine2NodeMaterial({
    color: hexColor,
    linewidth: 1.25,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

export const STARS_CHANGED_EVENT = 'whiterabbit:stars-changed';

interface StarChunkConfig {
  id: number;
  file: string;
  meta?: string;
  minMagTrigger: number;
  pickable: boolean;
  remote?: boolean;
}

// Chunk config matching scripts/generate_star_data.js (AT-HYG v4.0 + HYG v4.4 + IAU WGSN)
// plus scripts/build_deep_gaia_stars.py (Deep Gaia DR3 Mag 11.0-12.8 streamed on demand from Cloudflare R2)
const CHUNKS: StarChunkConfig[] = [
  { id: 0, file: 'stars_data_0.bin', meta: 'stars_meta_0.json', minMagTrigger: -Infinity, pickable: true },
  { id: 1, file: 'stars_data_1.bin', meta: 'stars_meta_1.json', minMagTrigger: 6.5, pickable: true },
  { id: 2, file: 'stars_data_2.bin', meta: 'stars_meta_2.json', minMagTrigger: 8.0, pickable: true },
  { id: 3, file: 'stars_data_3.bin', meta: 'stars_meta_3.json', minMagTrigger: 9.5, pickable: false },
  { id: 4, file: 'stars_data_4.bin', meta: 'stars_meta_4.json', minMagTrigger: 10.5, pickable: false },
  { id: 5, file: 'stars_data_5.bin', minMagTrigger: 11.0, pickable: false, remote: true },
  { id: 6, file: 'stars_data_6.bin', minMagTrigger: 11.6, pickable: false, remote: true },
  { id: 7, file: 'stars_data_7.bin', minMagTrigger: 12.1, pickable: false, remote: true },
  { id: 8, file: 'stars_data_8.bin', minMagTrigger: 12.5, pickable: false, remote: true },
];

import type { StarData } from '../types';

interface LoadedStarChunk {
  points: THREE.Sprite;
  material: PointsNodeMaterial;
  octree: Octree | null;
  data: StarData[];
  mags: Float32Array;
  cis: Float32Array;
  starCount: number;
}

export class StarManager {
  scene: THREE.Object3D;
  starsGroup: THREE.Group;
  chunks: Map<number, LoadedStarChunk>;
  allStarData: StarData[];
  brightness: number;
  currentBrightness: number;
  currentLimit: number;
  saturation: number;
  // Shared TSL uniform nodes across all star chunks, Gaia streamers & asterism lines (zero per-chunk overhead!)
  brightnessUniform: FloatUniformNode;
  opacityUniform: FloatUniformNode;
  sizeScaleUniform: FloatUniformNode;
  saturationUniform: FloatUniformNode;
  fovScaleUniform: FloatUniformNode;
  pixelRatioUniform: FloatUniformNode;
  deltaYearsUniform: FloatUniformNode;
  skyZenithUniform: Vec3UniformNode;
  private readonly skyIsEarthUniform = uniform(1.0);
  private readonly atmoPressureScaleUniform = uniform(1.0);
  private readonly planetHorizonMagUniform = uniform(0.0);
  skyAtmoStrengthUniform: FloatUniformNode;
  skyBortleUniform: FloatUniformNode;
  skyTimeUniform: FloatUniformNode;
  telescopeMagGainUniform: FloatUniformNode;
  calibModeUniform: FloatUniformNode;
  inLookingGlassUniform: FloatUniformNode;
  zoomLogUniform: FloatUniformNode;
  exposureBoostUniform: FloatUniformNode;
  galacticFadeUniform: FloatUniformNode;
  private lastFov: number = 60;
  private lastEpochMs: number = Number.NaN;
  private lastProperMotionEnabled: boolean = true;
  loadingChunks: Set<number>;
  hydratedMetaChunks: Set<number>;

  constructor(scene: THREE.Object3D) {
    this.scene = scene;
    this.starsGroup = new THREE.Group();
    this.starsGroup.name = 'StarsGroup';
    this.starsGroup.renderOrder = -1;
    this.scene.add(this.starsGroup);

    this.chunks = new Map();

    // Expose a flat data array for easy access by other systems (search etc)
    this.allStarData = [];
    this.starsGroup.userData = {
      starData: this.allStarData,
      manager: this,
    };

    this.brightness = config.starBrightness;
    this.currentBrightness = this.brightness;
    this.currentLimit = config.magnitudeLimit ?? 6.0;
    this.saturation = config.starSaturation !== undefined ? config.starSaturation : 1.0;

    this.brightnessUniform = uniform(1.2);
    this.opacityUniform = uniform(0.9);
    this.sizeScaleUniform = uniform(1.0);
    this.saturationUniform = uniform(this.saturation);
    this.fovScaleUniform = uniform(1.0);
    this.pixelRatioUniform = uniform(
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1
    );
    this.deltaYearsUniform = uniform(0.0);
    this.skyZenithUniform = uniform(new THREE.Vector3(0, 1, 0));
    this.skyAtmoStrengthUniform = uniform(0.0);
    this.skyBortleUniform = uniform(3.0);
    this.skyTimeUniform = uniform(0.0);
    this.telescopeMagGainUniform = uniform(0.0);
    this.calibModeUniform = uniform(starVisualProfileToMode(getSavedOrDefaultStarVisualProfile())); // LG-5D: Planetarium default for new users, respects saved preference
    this.inLookingGlassUniform = uniform(0.0);
    this.zoomLogUniform = uniform(0.0);
    this.exposureBoostUniform = uniform(1.0);
    this.galacticFadeUniform = uniform(1.0);

    this.applyBrightness(this.currentBrightness);
    this.setEpoch(config.date);

    this.loadingChunks = new Set();
    this.hydratedMetaChunks = new Set();
  }

  private asterismEpochCallback: ((deltaYears: number) => void) | null = null;
  private lastAsterismDeltaYears = 0;

  registerAsterismEpochUpdater(cb: (deltaYears: number) => void): void {
    this.asterismEpochCallback = cb;
    const cur = this.deltaYearsUniform.value;
    if (Math.abs(cur) >= 15) {
      this.lastAsterismDeltaYears = cur;
      cb(cur);
    }
  }

  /**
   * Zero-CPU-loop GPU proper motion update (Paket C).
   * Updates ONE shared float uniform (`uDeltaYears`) for all 200k+ stars, and refreshes
   * LineSegments2 asterism endpoints lazily only when epoch shifts by >= 15 Julian years.
   */
  setEpoch(date: Date): void {
    const enabled = config.enableProperMotion !== false;
    const ms = date.getTime();
    if (enabled === this.lastProperMotionEnabled && ms === this.lastEpochMs) {
      return;
    }
    this.lastProperMotionEnabled = enabled;
    this.lastEpochMs = ms;
    const dy = enabled ? (ms - J2000_UNIX_MS) / MS_PER_JULIAN_YEAR : 0.0;
    this.deltaYearsUniform.value = dy;
    if (this.asterismEpochCallback && Math.abs(dy - this.lastAsterismDeltaYears) >= 15) {
      this.lastAsterismDeltaYears = dy;
      this.asterismEpochCallback(dy);
    }
  }

  /**
   * FOV-adaptive point scaling (Paket B). Keeps faint stars crisp on narrow-FOV zoom-in.
   */
  setFov(fovDeg: number): void {
    if (Math.abs(fovDeg - this.lastFov) < 0.05) return;
    this.lastFov = fovDeg;
    const refTan = Math.tan(THREE.MathUtils.degToRad(30)); // reference 60 deg FOV
    const curTan = Math.tan(THREE.MathUtils.degToRad(Math.max(5, Math.min(120, fovDeg)) * 0.5));
    // Gentle dampening so zooming in sharpens faint stars rather than bloating them
    const ratio = Math.pow(refTan / Math.max(curTan, 0.02), 0.25);
    this.fovScaleUniform.value = Math.max(0.55, Math.min(1.65, ratio));
  }

  /**
   * Ground-Observer Sky View atmospheric shader hooks (Bortle light pollution, horizon extinction,
   * and real-time scintillation). Pass `atmoStrength = 0` outside Surface Mode for zero impact.
   */
  setSkyAtmosphereParams(
    zenithDir: THREE.Vector3 | null,
    atmoStrength: number,
    bortle: number,
    timeSec: number,
    isEarth = true,
    pressureScale = 1,
    planetHorizonMag = 0
  ): void {
    this.skyIsEarthUniform.value = isEarth ? 1 : 0;
    this.atmoPressureScaleUniform.value = pressureScale;
    this.planetHorizonMagUniform.value = planetHorizonMag;
    if (zenithDir) this.skyZenithUniform.value.copy(zenithDir);
    this.skyAtmoStrengthUniform.value = Math.max(0, Math.min(1, atmoStrength));
    this.skyBortleUniform.value = Math.max(1, Math.min(9, bortle));
    this.skyTimeUniform.value = timeSec;
  }

  private lastTelescopeBaseLimit = -1;

  /**
   * LG-2B: Updates unified telescope aperture gain, display exposure, and base catalog
   * depth for ALL star catalogs so Mag 6.5..12.6 chunks stream seamlessly alongside Stage 1/2.
   * Pass `fovDeg = 60` outside Looking Glass mode for identity (gain=0, exposure=1).
   */
  setVisualProfile(profile: StarVisualProfile): void {
    this.calibModeUniform.value = starVisualProfileToMode(profile);
  }

  setInLookingGlass(active: boolean): void {
    this.inLookingGlassUniform.value = active ? 1.0 : 0.0;
    if (!active) {
      this.zoomLogUniform.value = 0.0;
    }
  }

  setTelescopeAperture(fovDeg: number): void {
    const { telescopeMagGain, exposureBoost } = computeTelescopeApertureResponse(fovDeg);
    this.telescopeMagGainUniform.value = telescopeMagGain;
    this.exposureBoostUniform.value = exposureBoost;
    this.zoomLogUniform.value = this.inLookingGlassUniform.value > 0.5 ? computeLookingGlassZoomLog(fovDeg) : 0.0;
    // On production (whiterabbit.vision), stream remote Gaia DR3 chunks 5..8 up to Mag 12.6
    // to close the 11.0..12.6 gap seamlessly into Stage 1; on localhost, cap at local chunks 0..4 (11.0).
    const isLocalHost =
      typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    const maxAutoBaseMag = isLocalHost ? 11.0 : 12.6;
    const targetBaseLimit =
      telescopeMagGain > 0.05
        ? Math.min(maxAutoBaseMag, Math.max(config.magnitudeLimit, config.magnitudeLimit + telescopeMagGain))
        : config.magnitudeLimit;
    if (Math.abs(targetBaseLimit - this.lastTelescopeBaseLimit) > 0.15) {
      this.lastTelescopeBaseLimit = targetBaseLimit;
      this.setMagnitudeLimit(targetBaseLimit);
    }
  }

  /**
   * Smoothly dissolves the local Solar-Neighborhood star catalog as the camera pulls
   * out from 1 kly -> 10+ kly into the procedural Orion Spur & 3D Milky Way so the
   * local catalog never reads as an isolated spherical star ball in empty space.
   */
  setGalacticDistanceFade(fade: number): void {
    this.galacticFadeUniform.value = Math.max(0, Math.min(1, fade));
  }

  /**
   * Apply decoded metadata (v2 sparse string-table or legacy v1 array) onto chunk.data.
   */
  private applyMetaToChunkData(
    chunkData: StarData[],
    cis: Float32Array,
    metaData: StarMetaV2 | unknown[][]
  ): void {
    if (!metaData) return;

    // Compact v2 format
    if (!Array.isArray(metaData) && (metaData as StarMetaV2).v === 2) {
      const v2 = metaData as StarMetaV2;
      const count = Math.min(v2.count, chunkData.length);
      const conTable = v2.conTable || [''];
      const specTable = v2.specTable || [''];

      // 1. Constellations (Uint8Array)
      if (v2.conB64) {
        const conBytes = decodeBase64ToBytes(v2.conB64);
        const n = Math.min(count, conBytes.length);
        for (let i = 0; i < n; i++) {
          const con = conTable[conBytes[i]];
          if (con) chunkData[i].constellation = con;
        }
      }

      // 2. Spectral types (dense Uint16Array or sparse pairs)
      if (v2.specB64) {
        const specBytes = decodeBase64ToBytes(v2.specB64);
        const specU16 = new Uint16Array(
          specBytes.buffer,
          specBytes.byteOffset,
          Math.floor(specBytes.byteLength / 2)
        );
        const n = Math.min(count, specU16.length);
        for (let i = 0; i < n; i++) {
          const sp = specTable[specU16[i]];
          if (sp) {
            const entry = chunkData[i];
            entry.spectralType = sp;
            // Refine Stefan-Boltzmann physics if B-V was missing or luminosity class is present
            if (Number.isNaN(cis[i]) || sp.includes('I') || sp.startsWith('D')) {
              const phys = computeStarPhysics(entry.mag, entry.distance ?? 10, cis[i], sp);
              entry.luminosity = phys.luminosity;
              entry.radius = phys.radius;
              entry.mass = phys.mass;
              entry.temperature = phys.temperature;
            }
          }
        }
      } else if (v2.specSparse) {
        const pairs = v2.specSparse;
        for (let p = 0; p + 1 < pairs.length; p += 2) {
          const idx = pairs[p];
          const sp = specTable[pairs[p + 1]];
          if (idx < count && sp) {
            const entry = chunkData[idx];
            entry.spectralType = sp;
            if (Number.isNaN(cis[idx]) || sp.includes('I') || sp.startsWith('D')) {
              const phys = computeStarPhysics(entry.mag, entry.distance ?? 10, cis[idx], sp);
              entry.luminosity = phys.luminosity;
              entry.radius = phys.radius;
              entry.mass = phys.mass;
              entry.temperature = phys.temperature;
            }
          }
        }
      }

      // 3. HIP catalog IDs (Uint32Array interleaved [starIndex, hipId])
      if (v2.hipPairsB64) {
        const bytes = decodeBase64ToBytes(v2.hipPairsB64);
        const u32 = new Uint32Array(
          bytes.buffer,
          bytes.byteOffset,
          Math.floor(bytes.byteLength / 4)
        );
        for (let p = 0; p + 1 < u32.length; p += 2) {
          const idx = u32[p];
          if (idx < count) chunkData[idx].hip = u32[p + 1];
        }
      }

      // 4. HD catalog IDs (Uint32Array interleaved [starIndex, hdId])
      if (v2.hdPairsB64) {
        const bytes = decodeBase64ToBytes(v2.hdPairsB64);
        const u32 = new Uint32Array(
          bytes.buffer,
          bytes.byteOffset,
          Math.floor(bytes.byteLength / 4)
        );
        for (let p = 0; p + 1 < u32.length; p += 2) {
          const idx = u32[p];
          if (idx < count) chunkData[idx].hd = u32[p + 1];
        }
      }

      // 5. Sparse named / HR / Bayer / Flamsteed entries
      if (v2.named) {
        for (let e = 0; e < v2.named.length; e++) {
          const row = v2.named[e];
          const idx = row[0] as number;
          if (idx >= count) continue;
          const entry = chunkData[idx];
          const hrId = row[1] as number;
          if (hrId) {
            entry.id = hrId;
            entry.hr = hrId;
          }
          if (row[2]) entry.name = row[2] as string;
          if (row[3]) entry.bayer = row[3] as string;
          if (row[4]) entry.flamsteed = row[4] as string;
        }
      }
      return;
    }

    // Legacy v1 array fallback: [id, name, bayer, flam, hip, hd, spect, con]
    if (Array.isArray(metaData)) {
      const count = Math.min(metaData.length, chunkData.length);
      for (let i = 0; i < count; i++) {
        const [id, name, bayer, flam, hip, hd, spect, con] = metaData[i] as [
          number,
          string,
          string,
          string,
          number,
          number,
          string,
          string,
        ];
        const entry = chunkData[i];
        entry.id = id;
        entry.name = name;
        entry.bayer = bayer;
        entry.flamsteed = flam;
        entry.hip = hip;
        entry.hd = hd;
        entry.spectralType = spect || 'Unknown';
        entry.constellation = con;
      }
    }
  }

  /**
   * Lazily hydrates star names/spectral types from stars_meta_N.json into an already-loaded chunk.
   * Chunk 0 (bright + asterisms + IAU named + nearby) hydrates eagerly; Chunks 1 & 2 hydrate on idle.
   */
  async hydrateChunkMeta(chunkId: number): Promise<void> {
    if (this.hydratedMetaChunks.has(chunkId)) return;
    const chunk = this.chunks.get(chunkId);
    const chunkConfig = CHUNKS[chunkId];
    if (!chunk || !chunkConfig || chunk.data.length === 0) return;

    this.hydratedMetaChunks.add(chunkId);
    try {
      const metaRes = await fetch(`${import.meta.env.BASE_URL}assets/${chunkConfig.meta}`);
      const metaData = await metaRes.json();
      this.applyMetaToChunkData(chunk.data, chunk.cis, metaData);
    } catch (err) {
      this.hydratedMetaChunks.delete(chunkId);
      Logger.warn(`Failed to hydrate star metadata for chunk ${chunkId}:`, err);
    }
  }

  async loadChunk(chunkId: number): Promise<void> {
    if (this.chunks.has(chunkId)) return; // Already loaded
    if (this.loadingChunks.has(chunkId)) return; // Already loading

    this.loadingChunks.add(chunkId);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STARS_CHANGED_EVENT));
    }

    const chunkConfig = CHUNKS[chunkId];
    if (!chunkConfig) {
      this.loadingChunks.delete(chunkId);
      return;
    }

    try {
      Logger.log(`Loading star chunk ${chunkId}${chunkConfig.remote ? ' (Cloudflare R2 Gaia DR3)' : ''}...`);
      // Eagerly fetch metadata only for Chunk 0 (bright naked-eye + asterisms + IAU named, ~390 KB);
      // pickable deep chunks (1 & 2) render immediately from binary data and hydrate metadata lazily;
      // ultra-deep chunks (3-4 local, 5-8 R2 Gaia DR3) stream pure GPU buffers with zero JS heap bloat!
      const eagerMeta = chunkId === 0 && Boolean(chunkConfig.meta);
      const binUrl = chunkConfig.remote
        ? getDeepStarChunkUrl(chunkConfig.file)
        : `${import.meta.env.BASE_URL}assets/${chunkConfig.file}`;
      const binPromise = fetch(binUrl);
      const metaPromise = eagerMeta
        ? fetch(`${import.meta.env.BASE_URL}assets/${chunkConfig.meta}`).then((r) => r.json())
        : Promise.resolve(null);

      const [metaData, binRes] = await Promise.all([metaPromise, binPromise]);
      if (!binRes.ok) {
        throw new Error(`HTTP ${binRes.status} loading ${binUrl}`);
      }
      const arrayBuffer = await binRes.arrayBuffer();
      const decoded = decodeStarBinary(arrayBuffer);
      const starCount = decoded.count;

      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);
      const sizes = new Float32Array(starCount);
      const buildStarObjects = chunkConfig.pickable;
      const chunkData: StarData[] = buildStarObjects ? new Array(starCount) : [];

      const { rawXYZ, mags, cis, velocitiesKmS, legacyRGB, legacyPhysics } = decoded;
      const rgb: [number, number, number] = [0, 0, 0];
      const velocitiesScene = velocitiesKmS ? new Float32Array(starCount * 3) : null;

      for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        const xRaw = rawXYZ[i3];
        const yRaw = rawXYZ[i3 + 1];
        const zRaw = rawXYZ[i3 + 2];
        const mag = mags[i];
        const ci = cis[i];

        sizes[i] = computeUnifiedStarVisual(mag, ci, rgb, legacyRGB, i3);
        colors.set(rgb, i3);

        // Coordinate align: x->x, y->z, z->-y to match Planets (Y-up is North)
        positions[i3] = xRaw * PARSEC_TO_SCENE;
        positions[i3 + 1] = zRaw * PARSEC_TO_SCENE;
        positions[i3 + 2] = -yRaw * PARSEC_TO_SCENE;

        // Swizzle 3D space velocity (km/s -> scene units/Julian year) in exact same frame
        let vxKm = 0;
        let vyKm = 0;
        let vzKm = 0;
        if (velocitiesKmS && velocitiesScene) {
          vxKm = velocitiesKmS[i3];
          vyKm = velocitiesKmS[i3 + 1];
          vzKm = velocitiesKmS[i3 + 2];
          velocitiesScene[i3] = vxKm * VEL_KM_S_TO_SCENE_PER_YR;
          velocitiesScene[i3 + 1] = vzKm * VEL_KM_S_TO_SCENE_PER_YR;
          velocitiesScene[i3 + 2] = -vyKm * VEL_KM_S_TO_SCENE_PER_YR;
        }

        if (buildStarObjects) {
          const dist = Math.max(Math.hypot(xRaw, yRaw, zRaw), 0.1);
          let lum: number;
          let rad: number;
          let mass: number;
          let temp: number;

          if (legacyPhysics) {
            const i4 = i * 4;
            lum = legacyPhysics[i4];
            rad = legacyPhysics[i4 + 1];
            mass = legacyPhysics[i4 + 2];
            temp = legacyPhysics[i4 + 3];
          } else {
            const phys = computeStarPhysics(mag, dist, ci);
            lum = phys.luminosity;
            rad = phys.radius;
            mass = phys.mass;
            temp = phys.temperature;
          }

          chunkData[i] = {
            // Offset synthetic IDs by +1,000,000 so chunk 0 indices (0..9194) NEVER collide with
            // Yale Bright Star Catalog HR numbers (1..9110) used by asterisms_lines_all.json!
            id: (chunkId + 1) * 1_000_000 + i,
            name: '',
            bayer: '',
            flamsteed: '',
            spectralType: 'Unknown',
            constellation: '',
            luminosity: lum,
            radius: rad,
            mass: mass,
            temperature: temp,
            mag: mag,
            ci: Number.isNaN(ci) ? undefined : ci,
            distance: dist, // Parsecs
            x: xRaw,
            y: yRaw,
            z: zRaw,
            vx: vxKm,
            vy: vyKm,
            vz: vzKm,
          };
        }
      }

      if (metaData && buildStarObjects) {
        this.applyMetaToChunkData(chunkData, cis, metaData);
        this.hydratedMetaChunks.add(chunkId);
      }

      // WebGPU-native instanced billboard starfield (PointsNodeMaterial + instanced THREE.Sprite)
      const posAttr = makeInstancedAttr(positions, 3);
      const colAttr = makeInstancedAttr(colors, 3);
      const sizeAttr = makeInstancedAttr(sizes, 1);
      const magAttr = makeInstancedAttr(mags, 1);
      const velAttr = velocitiesScene ? makeInstancedAttr(velocitiesScene, 3) : null;

      const material = this.createLinkedStarMaterial({
        attributes: {
          position: posAttr,
          color: colAttr,
          starSize: sizeAttr,
          starMag: magAttr,
          velocity: velAttr,
        },
        applyGalacticFade: true,
      });

      const points = createInstancedPointsSprite(material, starCount, `StarChunk_${chunkId}`);
      this.starsGroup.add(points);

      // Octree (only for pickable chunks 0..2 up to mag 9.5 to avoid main-thread stalls on 667k faint stars)
      const octree = buildStarObjects ? this.buildOctree(chunkData) : null;

      this.chunks.set(chunkId, { points, material, octree, data: chunkData, mags, cis, starCount });
      if (buildStarObjects) {
        this.updateAllStarData();
      }

      // Hydrate pickable deep-chunk metadata lazily when the browser is idle (non-blocking)
      if (!eagerMeta && buildStarObjects) {
        const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => void })
          .requestIdleCallback;
        if (typeof ric === 'function') {
          ric(() => void this.hydrateChunkMeta(chunkId));
        } else {
          setTimeout(() => void this.hydrateChunkMeta(chunkId), 2000);
        }
      }

      // Apply current magnitude limit to the newly loaded chunk
      this.setMagnitudeLimit(this.currentLimit);
    } catch (err) {
      Logger.error(`Failed to load chunk ${chunkId}`, err);
    } finally {
      this.loadingChunks.delete(chunkId);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(STARS_CHANGED_EVENT));
      }
    }
  }

  /**
   * Creates a WebGPU + WebGL2 TSL `PointsNodeMaterial` linked directly to StarManager's live
   * brightness, saturation, FOV, and Looking Glass atmospheric uniform nodes — used by star chunks,
   * Gaia DR4 Sky Tiles, and 3D Octree streamers for 100% seamless optical parity.
   */
  createLinkedStarMaterial(options?: {
    attributes?: LinkedStarAttributes;
    exposureBoostUniform?: FloatUniformNode | { value: number };
    telescopeMagGainUniform?: FloatUniformNode | { value: number };
    applyGalacticFade?: boolean;
  }): PointsNodeMaterial {
    const uBrightness = this.brightnessUniform;
    const uOpacity = this.opacityUniform;
    const uSizeScale = this.sizeScaleUniform;
    const uSaturation = this.saturationUniform;
    const uFovScale = this.fovScaleUniform;
    const uDeltaYears = this.deltaYearsUniform;
    const uSkyZenith = this.skyZenithUniform;
    const uSkyIsEarth = this.skyIsEarthUniform;
    const uAtmoPressureScale = this.atmoPressureScaleUniform;
    const uPlanetHorizonMag = this.planetHorizonMagUniform;
    const uSkyAtmoStrength = this.skyAtmoStrengthUniform;
    const uSkyBortle = this.skyBortleUniform;
    const uSkyTime = this.skyTimeUniform;
    const uCalibMode = this.calibModeUniform;
    const uInLookingGlass = this.inLookingGlassUniform;
    const uZoomLog = this.zoomLogUniform;
    const uGalacticFade = options?.applyGalacticFade ? this.galacticFadeUniform : null;

    const rawExposure = options?.exposureBoostUniform;
    const uExposureBoost: FloatUniformNode = rawExposure
      ? (rawExposure as { isNode?: boolean }).isNode
        ? (rawExposure as FloatUniformNode)
        : uniform(rawExposure.value)
      : this.exposureBoostUniform;

    const rawTeleGain = options?.telescopeMagGainUniform;
    const uTelescopeMagGain: FloatUniformNode = rawTeleGain
      ? (rawTeleGain as { isNode?: boolean }).isNode
        ? (rawTeleGain as FloatUniformNode)
        : uniform(rawTeleGain.value)
      : this.telescopeMagGainUniform;

    const attrs = options?.attributes;
    const posNode: TslNode = attrs
      ? instancedBufferAttribute(attrs.position)
      : attribute('position', 'vec3');
    const colAttrNode: TslNode = attrs
      ? instancedBufferAttribute(attrs.color)
      : attribute('color', 'vec3');
    const sizeAttrNode: TslNode = attrs
      ? instancedBufferAttribute(attrs.starSize)
      : attribute('starSize', 'float');
    const magAttrNode: TslNode = attrs
      ? instancedBufferAttribute(attrs.starMag)
      : attribute('starMag', 'float');
    const velNode: TslNode | null = attrs?.velocity
      ? instancedBufferAttribute(attrs.velocity)
      : null;

    const displaced = velNode ? posNode.add(velNode.mul(uDeltaYears)) : posNode;

    // Ground-Observer atmospheric effects evaluated per-vertex (0 cost in space when uSkyAtmoStrength == 0)
    const computeAtmo = Fn(() => {
      const atten = float(1.0).toVar();
      const redden = float(0.0).toVar();
      If(uSkyAtmoStrength.greaterThan(0.005), () => {
        const sDir = normalize(displaced);
        const sinAlt = dot(sDir, normalize(uSkyZenith));
        const h = clamp(sinAlt, 0.0, 1.0);
        const extMag = float(0).toVar();
        If(uSkyIsEarth.greaterThan(0.5), () => {
          const column = youngAirmassNode(h).sub(1).mul(uAtmoPressureScale).mul(uSkyAtmoStrength);
          extMag.assign(column.mul(0.20));
          redden.assign(clamp(column.mul(0.028), 0.0, 0.55));
        }).Else(() => {
          extMag.assign(float(1).sub(pow(h, 0.45)).mul(uPlanetHorizonMag).mul(uSkyAtmoStrength));
          redden.assign(clamp(extMag.mul(0.1), 0.0, 0.55));
        });
        const extFactor = exp(extMag.mul(-0.9210340372)).mul(smoothstep(-0.03, 0.015, sinAlt));

        const bortleT = clamp(uSkyBortle.sub(1.0).div(8.0), 0.0, 1.0);
        const limMag = mix(float(9.8), float(3.3), bortleT).add(uTelescopeMagGain);
        // WGSL-safe falling smoothstep (low < high)
        const bortleFade = float(1.0).sub(
          smoothstep(limMag.sub(0.8), limMag.add(0.9), magAttrNode.add(extMag.mul(0.5)))
        );
        const bortleFactor = mix(
          float(1.0),
          bortleFade,
          uSkyAtmoStrength.mul(smoothstep(0.0, 0.15, bortleT))
        );

        const hSeed = fract(sin(dot(sDir, vec3(12.9898, 78.233, 37.719))).mul(43758.5453));
        const lowAltWeight = clamp(float(1.0).sub(smoothstep(0.02, 0.55, sinAlt)), 0.12, 1.0);
        const brightTwinkle = float(1.0).sub(smoothstep(-1.0, 4.2, magAttrNode));
        const twWave = sin(uSkyTime.mul(hSeed.mul(7.4).add(5.2)).add(hSeed.mul(62.83))).mul(
          cos(uSkyTime.mul(hSeed.mul(4.3).add(3.1)).add(hSeed.mul(21.7)))
        );
        const twinkle = float(1.0).add(
          twWave
            .mul(lowAltWeight.mul(0.24).add(0.14))
            .mul(brightTwinkle.mul(0.65).add(0.35))
            .mul(uSkyAtmoStrength)
        );

        atten.assign(clamp(extFactor.mul(bortleFactor).mul(twinkle), 0.0, 1.35));
      });
      return vec2(atten, redden);
    });

    // Physical-pixel Nyquist-safe quad sizing; sizeNode is in CSS px (Three.js multiplies by screenDPR)
    // Pure branchless TSL select() (no top-level If/toVar outside Fn)
    const dpr = max(screenDPR, 1.0);
    const fovFactor = mix(float(1.0), uFovScale, smoothstep(2.0, 7.5, magAttrNode));
    const useCalibV = uInLookingGlass.greaterThan(0.5).and(uCalibMode.greaterThan(0.5));
    const isMode1V = uCalibMode.lessThan(1.5);
    const isMode2V = uCalibMode.lessThan(2.5);
    const isMode3V = uCalibMode.lessThan(3.5);
    const isOpticalV = useCalibV.and(isMode2V.not());
    const expT = clamp(uExposureBoost.sub(1.0).div(3.5), 0.0, 1.0);
    const telePtFloor = useCalibV.select(
      isMode1V.select(mix(float(0.48), float(0.62), expT), float(0.48)),
      mix(float(0.48), float(1.45), expT)
    );
    const brightBoostV = float(1.0).sub(smoothstep(-1.5, 6.2, magAttrNode));
    const midBrightBoostV = float(1.0).sub(smoothstep(0.5, 7.2, magAttrNode));
    const shrink2 = mix(float(1.0), float(0.62), smoothstep(5.5, 13.0, magAttrNode));
    const shrink3 = mix(float(1.0), float(0.78), smoothstep(6.5, 14.5, magAttrNode));
    const shrink4 = mix(float(1.0), float(0.74), smoothstep(6.5, 14.5, magAttrNode));
    const faintShrinkV = useCalibV
      .and(isMode1V.not())
      .select(isMode2V.select(shrink2, isMode3V.select(shrink3, shrink4)), float(1.0));
    const lift1 = pow(brightBoostV, 1.4).mul(0.55).add(1.0);
    const lift2 = pow(brightBoostV, 1.3).mul(1.45).add(1.0);
    const lift3 = pow(brightBoostV, 1.25).mul(0.96).add(pow(midBrightBoostV, 1.35).mul(0.72)).add(1.0);
    const lift4 = pow(brightBoostV, 1.18).mul(1.40).add(pow(midBrightBoostV, 1.25).mul(1.12)).add(1.0);
    const calibLiftV = useCalibV.select(
      isMode1V.select(lift1, isMode2V.select(lift2, isMode3V.select(lift3, lift4))),
      float(1.0)
    );
    // LG-5B: Continuous optical zoom PSF progression across 60° -> 0.1° (WebGPU/TSL parity)
    const zClamped = clamp(uZoomLog, 0.0, 1.0);
    const zPow = pow(zClamped, 0.92);
    const brightZoom = mix(float(0.84), float(1.72), zPow);
    const midZoom = mix(float(0.96), float(1.46), zClamped);
    const faintZoom = mix(float(1.0), float(1.16), zClamped);
    const mZoom = mix(brightZoom, midZoom, smoothstep(1.5, 5.5, magAttrNode));
    const opticalZoomScale = mix(mZoom, faintZoom, smoothstep(5.5, 9.5, magAttrNode));
    const zoomScaleV = isOpticalV.select(opticalZoomScale, float(1.0));
    const maxPtOptical = isMode3V.select(
      dpr.mul(mix(float(28.0), float(56.0), zClamped)),
      dpr.mul(mix(float(36.0), float(68.0), zClamped))
    );
    const maxPtPhys = isOpticalV.select(maxPtOptical, useCalibV.select(dpr.mul(42.0), dpr.mul(26.0)));
    const desiredPtPhys = clamp(
      sizeAttrNode.mul(uSizeScale).mul(fovFactor).mul(calibLiftV).mul(zoomScaleV).mul(faintShrinkV).mul(dpr),
      telePtFloor,
      maxPtPhys
    );
    // LG-4B Round 2: Generous 2.85x quad breathing room so Gaussian-enveloped Moffat wings reach 0 well inside the quad!
    const quadBoostV = max(brightBoostV, midBrightBoostV.mul(0.85));
    const quadMarginV = isOpticalV.select(mix(float(1.0), float(2.85), pow(quadBoostV, 1.25)), float(1.0));
    const renderPtPhys: TslNode = min(max(desiredPtPhys.mul(quadMarginV), 5.2), dpr.mul(160.0));

    const vColor: TslNode = varying(colAttrNode, 'vStarColor');
    const vMag: TslNode = varying(magAttrNode, 'vStarMag');
    const vAtmo: TslNode = varying(computeAtmo(), 'vStarAtmo');
    const vPtSizes: TslNode = varying(vec2(desiredPtPhys, renderPtPhys), 'vStarPtSizes');

    const material = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
      fog: false,
    }) as StarPointsNodeMaterial;

    material.positionNode = displaced;
    material.sizeNode = renderPtPhys.div(dpr);

    material.colorNode = Fn(() => {
      const atmoAtten = vAtmo.x;
      const atmoRedden = vAtmo.y;
      If(atmoAtten.lessThan(0.004), () => {
        Discard();
      });

      const p = uv().sub(vec2(0.5));
      const r2Quad = dot(p, p);
      If(r2Quad.greaterThan(0.25), () => {
        Discard();
      });

      const edgeFade = float(1.0).sub(smoothstep(0.16, 0.25, r2Quad));
      const desiredPt = vPtSizes.x;
      const renderPt = vPtSizes.y;
      const pPx = p.mul(renderPt);

      const brightFactor = float(1.0).sub(smoothstep(-0.5, 3.0, vMag));
      const superBright = float(1.0).sub(smoothstep(-1.5, 0.9, vMag));

      const kCore = mix(float(28.0), float(52.0), brightFactor);
      const sigmaCoreLin = desiredPt.mul(inverseSqrt(kCore.mul(2.0))).mul(0.67419986);
      const sigmaCoreBox = max(sigmaCoreLin, 0.34);
      const coreEnergy = float(6.2831853).mul(sigmaCoreLin).mul(sigmaCoreLin);
      const linCore = tslWrErfBox2D(pPx, sigmaCoreBox).mul(coreEnergy);

      const brightBoostF = float(1.0).sub(smoothstep(-1.5, 6.2, vMag));
      const useCalibF = uInLookingGlass.greaterThan(0.5).and(uCalibMode.greaterThan(0.5));
      const isMode1F = uCalibMode.lessThan(1.5);
      const isMode2F = uCalibMode.lessThan(2.5);
      const isMode3F = uCalibMode.lessThan(3.5);
      const isMode4F = uCalibMode.lessThan(4.5);
      const isOpticalF = useCalibF.and(isMode2F.not());
      const haloLegacy = brightFactor.mul(0.55).add(0.28);
      const halo1 = brightBoostF.mul(0.65).add(0.34);
      const halo2 = brightBoostF.mul(0.9).add(0.44);
      const halo3 = brightBoostF.mul(0.95).add(0.42);
      const halo4 = brightBoostF.mul(1.2).add(0.52);
      const haloW = useCalibF.select(
        isMode1F.select(halo1, isMode2F.select(halo2, isMode3F.select(halo3, halo4))),
        haloLegacy
      );
      const haloSigmaMul = isOpticalF.select(float(0.215), useCalibF.select(float(0.195), float(0.165)));
      const sigmaHaloLin = desiredPt.mul(haloSigmaMul).mul(0.67419986);
      const sigmaHaloBox = max(sigmaHaloLin, 0.72);
      const haloEnergy = float(6.2831853)
        .mul(sigmaHaloLin)
        .mul(sigmaHaloLin)
        .mul(pow(haloW, 2.2));
      const linHalo = tslWrErfBox2D(pPx, sigmaHaloBox).mul(haloEnergy);

      const core = pow(max(linCore, 0.0), 0.454545);
      const psfLegacyBase = pow(max(linCore.add(linHalo).mul(edgeFade), 0.0), 0.454545);

      // LG-4B Round 2: Compact luminous core + Gaussian-enveloped Moffat aureole (zero circular outer boundary, zero spikes)
      const midBrightBoostF = float(1.0).sub(smoothstep(0.5, 7.2, vMag));
      const coreTight = pow(max(linCore.mul(edgeFade), 0.0), 0.8);
      const r2Px = dot(pPx, pPx);
      const sigInner = max(desiredPt.mul(isMode3F.select(float(0.145), float(0.175))), 1.05);
      const sigOuter = max(desiredPt.mul(isMode3F.select(float(0.30), float(0.36))), 2.1);
      const smoothQuadEnv = exp(r2Quad.mul(-14.0)).mul(edgeFade);
      const haloStrengthF = max(pow(brightBoostF, 1.25), pow(midBrightBoostF, 1.35).mul(0.82));
      const innerAureole = pow(r2Px.div(sigInner.mul(sigInner)).add(1.0), -2.5)
        .mul(isMode3F.select(float(0.56), float(0.74)))
        .mul(haloStrengthF);
      const outerScatter = pow(r2Px.div(sigOuter.mul(sigOuter)).add(1.0), -3.2)
        .mul(isMode3F.select(float(0.22), float(0.30)))
        .mul(pow(brightBoostF, 1.45));
      const psfOpticalBase = coreTight.add(innerAureole.add(outerScatter).mul(smoothQuadEnv));
      const psfBase = isOpticalF.select(psfOpticalBase, psfLegacyBase);

      const spike = float(0.0).toVar();
      If(isOpticalF.not().and(superBright.greaterThan(0.01)), () => {
        const pOpt = pPx.div(max(desiredPt, 1.0));
        const ax = exp(abs(pOpt.y).mul(-28.0)).mul(exp(abs(pOpt.x).mul(-7.5)));
        const ay = exp(abs(pOpt.x).mul(-28.0)).mul(exp(abs(pOpt.y).mul(-7.5)));
        spike.assign(ax.add(ay).mul(0.22).mul(superBright).mul(edgeFade));
      });

      const psfRaw = psfBase.add(spike);
      // Soft rational shoulder in LG-4 optical modes eliminates hard flat-top core clipping (fixes AD-01 / LG3-05)
      const psf = isOpticalF.select(psfRaw.div(psfRaw.mul(0.18).add(1.0)), clamp(psfRaw, 0.0, 1.5));

      // Preserve bimodal saturation pop on bright stars while keeping faint K/M dwarfs naturally crisp & neutral
      // LG-4C Round 2: Magnitude-interval calibrated depth (preserves mid-bright V=5..11 & controlled faint V=11..18 without LG-3A confetti)
      const attenMode1 = mix(float(1.0), float(0.22), smoothstep(5.5, 14.5, vMag));
      const attenMode2 = mix(float(1.0), float(0.055), smoothstep(4.8, 12.5, vMag));
      const midAtten3 = mix(float(1.0), float(0.42), smoothstep(5.2, 10.0, vMag));
      const attenMode3 = mix(midAtten3, float(0.095), smoothstep(10.0, 15.5, vMag));
      const midAtten4 = mix(float(1.0), float(0.52), smoothstep(5.0, 10.5, vMag));
      const attenMode4 = mix(midAtten4, float(0.12), smoothstep(10.5, 16.0, vMag));
      const attenMode5 = mix(float(1.0), float(0.22), smoothstep(5.2, 14.0, vMag));
      const faintCalibAtten = useCalibF.select(
        isMode1F.select(
          attenMode1,
          isMode2F.select(attenMode2, isMode3F.select(attenMode3, isMode4F.select(attenMode4, attenMode5)))
        ),
        float(1.0)
      );
      // Dampen telescope exposure overdrive ONLY on super-bright stars (V < 3.2) so Pleiades (V=2.8..5.5) & field stars shine clearly!
      const effExposureF = isOpticalF.select(
        mix(uExposureBoost.sub(1.0).mul(0.28).add(1.0), uExposureBoost, smoothstep(-1.0, 3.8, vMag)),
        uExposureBoost
      );
      const col = vColor.mul(uBrightness).mul(effExposureF).mul(faintCalibAtten).toVar();
      const satWeight = float(1.0).sub(smoothstep(5.5, 10.5, vMag).mul(0.85));
      const effSat = uSaturation.mul(satWeight);
      If(effSat.greaterThan(0.03), () => {
        const bias = col.r.sub(col.b);
        const biasWeight = smoothstep(0.015, 0.2, abs(bias));
        const strength = effSat.mul(0.5).mul(biasWeight);
        const orig = vec3(col).toVar();
        If(bias.greaterThan(0.0), () => {
          col.assign(
            vec3(
              col.r.mul(strength.mul(0.6).add(1.0)),
              col.g.mul(strength.mul(0.1).add(1.0)),
              col.b.mul(float(1.0).sub(strength.mul(0.8)))
            )
          );
        }).Else(() => {
          col.assign(
            vec3(
              col.r.mul(float(1.0).sub(strength.mul(0.8))),
              col.g.mul(float(1.0).sub(strength.mul(0.2))),
              col.b.mul(strength.mul(1.2).add(1.0))
            )
          );
        });
        const lum = dot(col, vec3(0.299, 0.587, 0.114));
        col.assign(mix(vec3(lum), col, effSat.mul(0.3).add(1.0)));
        const oldMax = max(orig.r, max(orig.g, orig.b));
        const newMax = max(col.r, max(col.g, col.b));
        If(newMax.greaterThan(0.001), () => {
          col.mulAssign(oldMax.div(newMax));
        });
        col.mulAssign(satWeight.mul(0.08).add(1.0));
      });

      // White-hot saturation in the very center of bright stars (preserving spectral hue in outer optical halo)
      const boost1 = brightBoostF.mul(0.85).add(1.0);
      const boost2 = pow(brightBoostF, 1.3).mul(2.4).add(1.05);
      const boost3 = pow(brightBoostF, 1.28).mul(2.75).add(1.1);
      const boost4 = pow(brightBoostF, 1.18).mul(4.1).add(1.2);
      const coreFluxBoost = useCalibF.select(
        isMode1F.select(boost1, isMode2F.select(boost2, isMode3F.select(boost3, boost4))),
        float(1.0)
      );
      const whiteCore = vec3(1.0).mul(uBrightness).mul(0.85).mul(min(uExposureBoost, 1.85));
      const coreWhiteWeight = isOpticalF.select(
        pow(clamp(core, 0.0, 1.0), 1.65).mul(0.62),
        core.mul(useCalibF.select(float(0.72), float(0.55)))
      );
      const coreMixAmt = coreWhiteWeight.mul(
        max(brightFactor, useCalibF.select(brightBoostF.mul(0.65), float(0.0)))
      );
      const finalRgb = mix(col, max(col, whiteCore), coreMixAmt).mul(coreFluxBoost).toVar();
      If(atmoRedden.greaterThan(0.005), () => {
        finalRgb.mulAssign(mix(vec3(1.0), vec3(1.12, 0.86, 0.62), atmoRedden));
      });

      const attenPsf = psf.mul(atmoAtten);
      if (uGalacticFade) {
        // Let luminous supergiants linger softly inside the Orion Spur while faint local catalog stars
        // dissolve cleanly into the surrounding procedural galaxy & 3D Milky Way star cloud.
        const galFade = mix(uGalacticFade, pow(max(uGalacticFade, 0.0), 0.58), brightFactor.mul(0.65));
        const effAtten = attenPsf.mul(galFade);
        const alphaOut = useCalibF.select(uOpacity, uOpacity.mul(clamp(effAtten, 0.0, 1.0)));
        return vec4(finalRgb.mul(effAtten), alphaOut);
      }
      // LG-3 Fix: Under AdditiveBlending (SrcAlpha, One), outputting alpha = uOpacity avoids squaring psf & atmoAtten!
      const alphaOut = useCalibF.select(uOpacity, uOpacity.mul(clamp(attenPsf, 0.0, 1.0)));
      return vec4(finalRgb.mul(attenPsf), alphaOut);
    })();

    material.uniforms = {
      uBrightness,
      uOpacity,
      uSizeScale,
      uSaturation,
      uFovScale,
      uPixelRatio: this.pixelRatioUniform,
      uDeltaYears,
      uSkyZenith,
      uSkyIsEarth,
      uAtmoPressureScale,
      uPlanetHorizonMag,
      uSkyAtmoStrength,
      uSkyBortle,
      uSkyTime,
      uTelescopeMagGain,
      uExposureBoost,
    };

    return material;
  }

  // New method to unload chunks for memory management if needed
  unloadChunk(chunkId: number): void {
    if (!this.chunks.has(chunkId)) return;

    const chunk = this.chunks.get(chunkId);
    if (chunk) {
      this.starsGroup.remove(chunk.points);
      // Do NOT dispose chunk.points.geometry: THREE.Sprite shares a global singleton quad geometry!
      chunk.material.dispose();
    }

    this.chunks.delete(chunkId);
    this.updateAllStarData();
  }

  buildOctree(data: StarData[]): Octree {
    let minX = Infinity,
      minY = Infinity,
      minZ = Infinity;
    let maxX = -Infinity,
      maxY = -Infinity,
      maxZ = -Infinity;

    for (let i = 0; i < data.length; i++) {
      const star = data[i];
      const x = (star.x ?? 0) * PARSEC_TO_SCENE;
      const y = (star.z ?? 0) * PARSEC_TO_SCENE;
      const z = -(star.y ?? 0) * PARSEC_TO_SCENE;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }

    const octree = new Octree(
      new THREE.Box3(
        new THREE.Vector3(minX - 100, minY - 100, minZ - 100),
        new THREE.Vector3(maxX + 100, maxY + 100, maxZ + 100)
      ),
      64
    );
    for (let i = 0; i < data.length; i++) {
      const star = data[i];
      const x = (star.x ?? 0) * PARSEC_TO_SCENE;
      const y = (star.z ?? 0) * PARSEC_TO_SCENE;
      const z = -(star.y ?? 0) * PARSEC_TO_SCENE;
      octree.insert({ position: new THREE.Vector3(x, y, z), data: star, index: i });
    }
    return octree;
  }

  updateAllStarData(): void {
    // Rebuild flat array without spread (...) to avoid V8 call-stack overflow on >120k stars
    this.allStarData.length = 0;
    this.chunks.forEach((chunk) => {
      const data = chunk.data;
      for (let i = 0; i < data.length; i++) {
        this.allStarData.push(data[i]);
      }
    });
    // Update userData reference just in case
    this.starsGroup.userData.starData = this.allStarData;
  }

  getOctrees(): Octree[] {
    const trees: Octree[] = [];
    this.chunks.forEach((c) => {
      if (c.octree) trees.push(c.octree);
    });
    return trees;
  }

  visibleCount: number = 0;

  setMagnitudeLimit(limit: number): void {
    this.currentLimit = limit;

    // Trigger lazy loading of any chunk whose magnitude threshold is exceeded
    for (let i = 1; i < CHUNKS.length; i++) {
      if (limit > CHUNKS[i].minMagTrigger) {
        void this.loadChunk(CHUNKS[i].id);
      }
    }

    let totalVisible = 0;

    this.chunks.forEach((chunk) => {
      const mags = chunk.mags;
      const len = mags.length;
      if (len === 0) return;

      // Binary search on strictly-sorted magnitude TypedArray
      let count = 0;
      if (mags[0] > limit) {
        count = 0;
      } else if (mags[len - 1] <= limit) {
        count = len;
      } else {
        let low = 0;
        let high = len - 1;
        while (low <= high) {
          const mid = (low + high) >> 1;
          if (mags[mid] <= limit) {
            count = mid + 1;
            low = mid + 1;
          } else {
            high = mid - 1;
          }
        }
      }

      totalVisible += count;

      if (chunk.points) {
        chunk.points.count = count;
        chunk.points.visible = count > 0;
      }
    });

    this.visibleCount = totalVisible;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STARS_CHANGED_EVENT));
    }
  }

  getCounts(): { total: number; visible: number; loading: number } {
    let total = 0;
    this.chunks.forEach((c) => {
      total += c.starCount;
    });
    return {
      total,
      visible: this.visibleCount,
      loading: this.loadingChunks.size,
    };
  }

  setBrightness(val: number): void {
    this.brightness = val;
    this.applyBrightness(val);
  }

  applyBrightness(val: number): void {
    const safeVal = val === undefined || val === null ? 0.5 : val;
    this.currentBrightness = safeVal;

    let intensity = 0.0;
    let opacity = 0.0;
    let size = 1.0;

    // Three-tier brightness curve (shared live uniforms across all chunks!)
    if (safeVal <= 0.5) {
      const t = safeVal / 0.5;
      opacity = 0.65 + t * 0.25;
      intensity = 0.6 + t * 0.6;
      size = 0.95;
    } else if (safeVal <= 1.0) {
      const t = (safeVal - 0.5) / 0.5;
      opacity = 0.9 + t * 0.1;
      intensity = 1.2 + t * 3.2;
      size = 0.95 + t * 0.45;
    } else {
      const t = (safeVal - 1.0) / 0.43;
      opacity = 1.0;
      intensity = 4.4 + t * 2.8;
      size = 1.4 + t * 0.45;
    }

    this.brightnessUniform.value = intensity;
    this.opacityUniform.value = opacity;
    this.sizeScaleUniform.value = size;
  }

  setSaturation(val: number): void {
    this.saturation = val;
    this.saturationUniform.value = val;
  }
}

export async function createStarfield(scene: THREE.Object3D): Promise<{
  stars: THREE.Group;
  rawData: StarData[];
  manager: StarManager;
}> {
  const manager = new StarManager(scene);

  // Initial Load: Chunk 0 (Visible + Constellations)
  await manager.loadChunk(0);

  return {
    stars: manager.starsGroup,
    rawData: manager.allStarData, // Note: This will grow if more chunks load
    manager: manager,
  };
}

export async function createAsterisms(
  zodiacGroup: THREE.Group,
  asterismsGroup: THREE.Group,
  starsData: StarData[],
  starManager?: StarManager
): Promise<void> {
  // Note: starsData might only be Chunk 0 at start.
  // Asterism lines rely on stars being present in provided starsData.
  // Our chunking logic FORCED all asterism stars into Chunk 0, so this is safe.

  try {
    const response = await fetch(`${import.meta.env.BASE_URL}assets/asterisms_lines_all.json`);
    const allAsterisms = await response.json();

    // Map Yale HR catalog ID -> Position & 3D Proper Motion Velocity (scene units / year)
    const starPositionMap = new Map<number, { pos: THREE.Vector3; vel: THREE.Vector3 }>();

    starsData.forEach((star: StarData) => {
      const hrKey = star.hr ?? (star.id > 0 && star.id < 100_000 ? star.id : 0);
      if (!hrKey || starPositionMap.has(hrKey)) return;
      const x = (star.x ?? 0) * PARSEC_TO_SCENE;
      const y = (star.z ?? 0) * PARSEC_TO_SCENE;
      const z = -(star.y ?? 0) * PARSEC_TO_SCENE;
      const vx = (star.vx ?? 0) * VEL_KM_S_TO_SCENE_PER_YR;
      const vy = (star.vz ?? 0) * VEL_KM_S_TO_SCENE_PER_YR;
      const vz = -(star.vy ?? 0) * VEL_KM_S_TO_SCENE_PER_YR;
      starPositionMap.set(hrKey, {
        pos: new THREE.Vector3(x, y, z),
        vel: new THREE.Vector3(vx, vy, vz),
      });
    });

    // Analytically anti-aliased LineSegments2 materials (crisp even with MSAA Off & 50% DRS!)
    const zodiacMaterial = createAsterismLineMaterial(0x78bcff, 0.58);
    const starMaterial = createAsterismLineMaterial(0xaed4ff, 0.44);

    interface AsterismDynamicEntry {
      geometry: LineSegmentsGeometry;
      basePos: Float32Array;
      vels: Float32Array;
      livePos: Float32Array;
    }
    const dynamicEntries: AsterismDynamicEntry[] = [];

    let zodiacCount = 0;
    let otherCount = 0;

    for (const [asterismId, lineStrips] of Object.entries(allAsterisms) as [string, number[][]][]) {
      const isZodiac = ZODIAC_IDS.includes(asterismId);
      const targetGroup = isZodiac ? zodiacGroup : asterismsGroup;
      const material = isZodiac ? zodiacMaterial : starMaterial;

      const segPos: number[] = [];
      const segVel: number[] = [];

      for (const starIds of lineStrips) {
        const points: THREE.Vector3[] = [];
        const vels: THREE.Vector3[] = [];
        let missing = false;
        for (const id of starIds) {
          const entry = starPositionMap.get(id);
          if (entry) {
            points.push(entry.pos);
            vels.push(entry.vel);
          } else {
            missing = true;
          }
        }

        if (!missing && points.length >= 2) {
          for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i];
            const p1 = points[i + 1];
            const v0 = vels[i];
            const v1 = vels[i + 1];
            segPos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
            segVel.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z);
          }
        }
      }

      if (segPos.length >= 6) {
        const basePos = new Float32Array(segPos);
        const livePos = new Float32Array(segPos);
        const velArr = new Float32Array(segVel);
        const geometry = new LineSegmentsGeometry();
        geometry.setPositions(livePos);
        const line = new LineSegments2(geometry, asLine2Material(material));
        line.frustumCulled = false;
        line.userData = { type: 'asterism', id: asterismId, segments: livePos };
        targetGroup.add(line);
        dynamicEntries.push({ geometry, basePos, vels: velArr, livePos });
      }
      if (isZodiac) zodiacCount++;
      else otherCount++;
    }

    if (starManager && dynamicEntries.length > 0) {
      starManager.registerAsterismEpochUpdater((dy: number) => {
        for (let e = 0; e < dynamicEntries.length; e++) {
          const item = dynamicEntries[e];
          const bp = item.basePos;
          const v = item.vels;
          const lp = item.livePos;
          for (let i = 0; i < bp.length; i++) {
            lp[i] = bp[i] + v[i] * dy;
          }
          item.geometry.setPositions(lp);
        }
      });
    }
    Logger.log(
      `Created ${zodiacCount} zodiacs and ${otherCount} other asterisms (analytical AA LineSegments2 + proper motion).`
    );
  } catch (err) {
    Logger.error('Error creating asterisms', err);
  }
}

export async function createConstellations(group: THREE.Group): Promise<void> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}assets/constellations.bounds.geojson`);
    if (!response.ok) throw new Error('Failed to fetch constellation boundaries');

    const json = await response.json();

    const material = new AlphaLine2NodeMaterial({
      color: 0x4b607a, // Distinct, subtler slate-indigo so boundaries never clash with bright stick figures
      linewidth: 0.95,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false, // Don't block stars
    });

    // Match zodiac sign distance: 100 parsecs
    const RADIUS = PARSEC_TO_SCENE * 100;

    // Local types for constrained GeoJSON
    type Coordinate = [number, number];
    type Ring = Coordinate[];
    type Polygon = Ring[];
    type MultiPolygon = Polygon[];

    interface Geometry {
      type: 'Polygon' | 'MultiPolygon';
      coordinates: Polygon | MultiPolygon;
    }

    interface Feature {
      geometry: Geometry;
      id?: string;
      properties?: { name?: string; [key: string]: unknown };
    }

    const allSegments: number[] = [];

    // Process constellations into one single batched LineSegments2 draw call!
    (json.features as Feature[]).forEach((feature) => {
      if (!feature.geometry) return;

      const type = feature.geometry.type;
      const allRings: Ring[] = [];

      if (type === 'Polygon') {
        allRings.push(...(feature.geometry.coordinates as Polygon));
      } else if (type === 'MultiPolygon') {
        (feature.geometry.coordinates as MultiPolygon).forEach((polygon) => {
          allRings.push(...polygon);
        });
      }

      allRings.forEach((ring) => {
        const pts: THREE.Vector3[] = [];
        ring.forEach(([ra, dec]: [number, number]) => {
          const raRad = THREE.MathUtils.degToRad(ra);
          const decRad = THREE.MathUtils.degToRad(dec);
          const xRaw = RADIUS * Math.cos(decRad) * Math.cos(raRad);
          const yRaw = RADIUS * Math.cos(decRad) * Math.sin(raRad);
          const zRaw = RADIUS * Math.sin(decRad);
          pts.push(new THREE.Vector3(xRaw, zRaw, -yRaw));
        });

        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          // Subdivide long IAU boundary arcs (> 4 deg) onto the 100 pc sphere so they curve smoothly
          const cosAng = Math.max(-1, Math.min(1, p0.dot(p1) / (RADIUS * RADIUS)));
          const angDeg = Math.acos(cosAng) * (180 / Math.PI);
          const steps = Math.max(1, Math.ceil(angDeg / 4));
          if (steps === 1) {
            allSegments.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
          } else {
            const prev = p0.clone();
            const curr = new THREE.Vector3();
            for (let s = 1; s <= steps; s++) {
              const t = s / steps;
              curr.lerpVectors(p0, p1, t).normalize().multiplyScalar(RADIUS);
              allSegments.push(prev.x, prev.y, prev.z, curr.x, curr.y, curr.z);
              prev.copy(curr);
            }
          }
        }
      });
    });

    if (allSegments.length >= 6) {
      const geometry = new LineSegmentsGeometry();
      geometry.setPositions(allSegments);
      const line = new LineSegments2(geometry, asLine2Material(material));
      line.frustumCulled = false;
      line.userData = { type: 'constellation', id: 'iau_boundaries' };
      group.add(line);
    }

    Logger.log('Created constellation boundaries from GeoJSON (1 batched LineSegments2 draw call, analytical AA)');
  } catch (err) {
    Logger.error('Failed to load constellations', err);
  }
}
