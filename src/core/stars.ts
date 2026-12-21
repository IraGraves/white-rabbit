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
import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import { getDeepStarChunkUrl } from '../config/tilesetUrls';
import { ZODIAC_IDS } from '../data/zodiac';
import { STAR_SUBPIXEL_ERF_CHUNK } from '../materials/shaderChunks';
import { Logger } from '../utils/logger';
import { Octree } from '../utils/Octree';
import {
  bvToRGB,
  computeStarPhysics,
  decodeBase64ToBytes,
  decodeStarBinary,
  J2000_UNIX_MS,
  KM_S_TO_PC_PER_YR,
  MS_PER_JULIAN_YEAR,
  type StarMetaV2,
} from './starPhysics';

const VEL_KM_S_TO_SCENE_PER_YR = KM_S_TO_PC_PER_YR * PARSEC_TO_SCENE;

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
    uniform float uSkyAtmoStrength;
    uniform float uSkyBortle;
    uniform float uSkyTime;
    uniform float uTelescopeMagGain;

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
        float airmass = clamp(1.0 / (max(sinAlt, 0.015) + 0.08 * pow(max(sinAlt, 0.0) + 0.06, -0.35)), 1.0, 10.0);
        float extMag = (airmass - 1.0) * 0.22 * uSkyAtmoStrength;
        float extFactor = exp(-extMag * 0.65) * smoothstep(-0.04, 0.03, sinAlt);

        // 2) Bortle light-pollution limiting magnitude (Bortle 1 dark sky -> Bortle 9 bright city)
        // Telescopic aperture zoom shifts limiting magnitude deeper seamlessly.
        float bortleT = clamp((uSkyBortle - 1.0) / 8.0, 0.0, 1.0);
        float limMag = mix(9.8, 3.3, bortleT) + uTelescopeMagGain;
        float bortleFade = smoothstep(limMag + 0.9, limMag - 0.8, starMag + extMag * 0.5);
        float bortleFactor = mix(1.0, bortleFade, uSkyAtmoStrength * smoothstep(0.0, 0.15, bortleT));

        // 3) Subtle real-time atmospheric scintillation (stronger near horizon & for bright stars)
        float hSeed = fract(sin(dot(sDir, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        float lowAltWeight = clamp(1.0 - smoothstep(0.02, 0.55, sinAlt), 0.12, 1.0);
        float brightTwinkle = 1.0 - smoothstep(-1.0, 4.2, starMag);
        float twWave = sin(uSkyTime * (5.2 + hSeed * 7.4) + hSeed * 62.83) *
                       cos(uSkyTime * (3.1 + hSeed * 4.3) + hSeed * 21.7);
        float twinkle = 1.0 + twWave * (0.14 + 0.24 * lowAltWeight) * (0.35 + 0.65 * brightTwinkle) * uSkyAtmoStrength;

        vAtmoAtten = clamp(extFactor * bortleFactor * twinkle, 0.0, 1.35);
        vAtmoRedden = clamp((airmass - 1.0) * 0.08 * uSkyAtmoStrength, 0.0, 0.55);
      }

      // Bright stars get generous halo room; faint stars stay crisp pinpoints without sub-pixel flicker.
      // A minimum 5.2 physical-pixel quad guarantees Nyquist-safe Gaussian sampling (sigma >= 0.68 px)
      // so stars glide smoothly across pixel centers during camera rotation (<1.7% flux variance).
      float fovFactor = mix(1.0, uFovScale, smoothstep(2.0, 7.5, starMag));
      float desiredPt = clamp(starSize * uSizeScale * fovFactor * uPixelRatio, 0.48, 26.0 * uPixelRatio);
      float renderPt = max(desiredPt, 5.2);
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

    float haloW = 0.28 + 0.55 * brightFactor;
    float sigmaHaloLin = (vDesiredPt * 0.165) * 0.67419986;
    float sigmaHaloBox = max(sigmaHaloLin, 0.72);
    float haloEnergy = 6.2831853 * sigmaHaloLin * sigmaHaloLin * pow(haloW, 2.2);
    float linHalo = wrErfBox2D(pPx, sigmaHaloBox) * haloEnergy;

    float core = pow(max(linCore, 0.0), 0.454545);
    float psfBase = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545);

    // Subtle 4-ray diffraction spike on only the brightest ~15 stars (Sirius, Rigel, Vega, Betelgeuse...)
    float spike = 0.0;
    if (superBright > 0.01) {
      vec2 pOpt = pPx / max(vDesiredPt, 1.0);
      float ax = exp(-abs(pOpt.y) * 28.0) * exp(-abs(pOpt.x) * 7.5);
      float ay = exp(-abs(pOpt.x) * 28.0) * exp(-abs(pOpt.y) * 7.5);
      spike = (ax + ay) * 0.22 * superBright * edgeFade;
    }

    float psf = clamp(psfBase + spike, 0.0, 1.5);

    // Preserve bimodal saturation pop on bright stars while keeping faint K/M dwarfs naturally crisp & neutral
    vec3 col = vColor * uBrightness * uExposureBoost;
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

    // White-hot saturation in the very center of bright stars (realistic sensor/eye blooming)
    vec3 finalRgb = mix(col, max(col, vec3(1.0) * uBrightness * 0.75 * min(uExposureBoost, 1.0)), core * 0.55 * brightFactor);
    if (vAtmoRedden > 0.005) {
      finalRgb *= mix(vec3(1.0), vec3(1.12, 0.86, 0.62), vAtmoRedden);
    }
    gl_FragColor = vec4(finalRgb * psf * vAtmoAtten, uOpacity * clamp(psf * vAtmoAtten, 0.0, 1.0));
  }
`;

// GPU Proper-Motion Asterism Line Shaders (zero CPU vertex updates!)
const ASTERISM_LINE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 velocity;
  uniform float uDeltaYears;

  void main() {
    vec3 displaced = position + velocity * uDeltaYears;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const ASTERISM_LINE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
  }
`;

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
  points: THREE.Points;
  octree: Octree | null;
  data: StarData[];
  mags: Float32Array;
  cis: Float32Array;
  starCount: number;
}

class StarManager {
  scene: THREE.Object3D;
  starsGroup: THREE.Group;
  chunks: Map<number, LoadedStarChunk>;
  allStarData: StarData[];
  brightness: number;
  currentBrightness: number;
  currentLimit: number;
  saturation: number;
  // Shared shader uniforms across all star chunks & asterism lines (zero per-chunk overhead!)
  brightnessUniform: { value: number };
  opacityUniform: { value: number };
  sizeScaleUniform: { value: number };
  saturationUniform: { value: number };
  fovScaleUniform: { value: number };
  pixelRatioUniform: { value: number };
  deltaYearsUniform: { value: number };
  skyZenithUniform: { value: THREE.Vector3 };
  skyAtmoStrengthUniform: { value: number };
  skyBortleUniform: { value: number };
  skyTimeUniform: { value: number };
  telescopeMagGainUniform: { value: number };
  exposureBoostUniform: { value: number };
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

    this.brightnessUniform = { value: 1.2 };
    this.opacityUniform = { value: 0.9 };
    this.sizeScaleUniform = { value: 1.0 };
    this.saturationUniform = { value: this.saturation };
    this.fovScaleUniform = { value: 1.0 };
    this.pixelRatioUniform = {
      value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1,
    };
    this.deltaYearsUniform = { value: 0.0 };
    this.skyZenithUniform = { value: new THREE.Vector3(0, 1, 0) };
    this.skyAtmoStrengthUniform = { value: 0.0 };
    this.skyBortleUniform = { value: 3.0 };
    this.skyTimeUniform = { value: 0.0 };
    this.telescopeMagGainUniform = { value: 0.0 };
    this.exposureBoostUniform = { value: 1.0 };

    this.applyBrightness(this.currentBrightness);
    this.setEpoch(config.date);

    this.loadingChunks = new Set();
    this.hydratedMetaChunks = new Set();
  }

  /**
   * Zero-CPU-loop GPU proper motion update (Paket C).
   * Updates ONE shared float uniform (`uDeltaYears`) for all 200k+ stars and 748 asterism lines.
   */
  setEpoch(date: Date): void {
    const enabled = config.enableProperMotion !== false;
    const ms = date.getTime();
    if (enabled === this.lastProperMotionEnabled && ms === this.lastEpochMs) {
      return;
    }
    this.lastProperMotionEnabled = enabled;
    this.lastEpochMs = ms;
    this.deltaYearsUniform.value = enabled ? (ms - J2000_UNIX_MS) / MS_PER_JULIAN_YEAR : 0.0;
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
    timeSec: number
  ): void {
    if (zenithDir) this.skyZenithUniform.value.copy(zenithDir);
    this.skyAtmoStrengthUniform.value = Math.max(0, Math.min(1, atmoStrength));
    this.skyBortleUniform.value = Math.max(1, Math.min(9, bortle));
    this.skyTimeUniform.value = timeSec;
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
          if (hrId) entry.id = hrId;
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
      const velocitiesScene = velocitiesKmS ? new Float32Array(starCount * 3) : null;

      for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        const xRaw = rawXYZ[i3];
        const yRaw = rawXYZ[i3 + 1];
        const zRaw = rawXYZ[i3 + 2];
        const mag = mags[i];
        const ci = cis[i];

        // Visual apparent brightness & size from Visual Magnitude (mag)
        const logFlux = -0.921 * mag;

        let size = 1.0;
        let intensity = 1.0;
        if (mag > 2.0) {
          if (mag <= 11.0) {
            intensity = Math.max(0.085, 1.0 - (mag - 2.0) * 0.095);
          } else {
            // Smooth photographic roll-off for Deep Gaia DR3 (Mag 11.0 -> 13.0+):
            // preserves delicate Milky Way star clouds without additive white saturation
            intensity = Math.max(0.024, 0.085 * Math.pow(0.66, mag - 11.0));
          }
        }

        if (logFlux < -6.0) {
          size = 1.15 + (logFlux + 6.0) * 0.08;
          const minSize = mag > 11.0 ? 0.58 : 0.7;
          if (size < minSize) size = minSize;
        } else {
          const t = logFlux + 6.0;
          size = 1.15 + t ** 1.48 * 0.42;
        }

        size = Math.min(size, 14.0);
        sizes[i] = size;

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

        // Star color: smooth physical B-V ramp (v2) or precomputed RGB (v1 fallback)
        let r: number;
        let g: number;
        let b: number;
        if (legacyRGB) {
          r = legacyRGB[i3];
          g = legacyRGB[i3 + 1];
          b = legacyRGB[i3 + 2];
        } else {
          [r, g, b] = bvToRGB(ci);
        }

        colors[i3] = r * intensity;
        colors[i3 + 1] = g * intensity;
        colors[i3 + 2] = b * intensity;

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
            id: chunkId * 1_000_000 + i,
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

      // Geometry
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('starSize', new THREE.Float32BufferAttribute(sizes, 1));
      geometry.setAttribute('starMag', new THREE.Float32BufferAttribute(mags, 1));
      if (velocitiesScene) {
        geometry.setAttribute('velocity', new THREE.Float32BufferAttribute(velocitiesScene, 3));
      }

      // Custom Moffat/Airy PSF ShaderMaterial sharing live uniforms (zero per-frame CPU overhead!)
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uBrightness: this.brightnessUniform,
          uOpacity: this.opacityUniform,
          uSizeScale: this.sizeScaleUniform,
          uSaturation: this.saturationUniform,
          uFovScale: this.fovScaleUniform,
          uPixelRatio: this.pixelRatioUniform,
          uDeltaYears: this.deltaYearsUniform,
          uSkyZenith: this.skyZenithUniform,
          uSkyAtmoStrength: this.skyAtmoStrengthUniform,
          uSkyBortle: this.skyBortleUniform,
          uSkyTime: this.skyTimeUniform,
          uTelescopeMagGain: this.telescopeMagGainUniform,
          uExposureBoost: this.exposureBoostUniform,
        },
        vertexShader: buildStarVertexShader(Boolean(velocitiesScene)),
        fragmentShader: STAR_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false; // Stars displace on GPU with uDeltaYears

      this.starsGroup.add(points);

      // Octree (only for pickable chunks 0..2 up to mag 9.5 to avoid main-thread stalls on 667k faint stars)
      const octree = buildStarObjects ? this.buildOctree(chunkData) : null;

      this.chunks.set(chunkId, { points, octree, data: chunkData, mags, cis, starCount });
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
   * Creates a ShaderMaterial linked directly to StarManager's live brightness, saturation,
   * FOV, and Stellarium atmospheric uniforms — used by Gaia DR4 Sky Tiles & 3D Octree streamers
   * for 100% seamless optical parity.
   */
  createLinkedStarMaterial(options?: {
    exposureBoostUniform?: { value: number };
    telescopeMagGainUniform?: { value: number };
  }): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uBrightness: this.brightnessUniform,
        uOpacity: this.opacityUniform,
        uSizeScale: this.sizeScaleUniform,
        uSaturation: this.saturationUniform,
        uFovScale: this.fovScaleUniform,
        uPixelRatio: this.pixelRatioUniform,
        uDeltaYears: this.deltaYearsUniform,
        uSkyZenith: this.skyZenithUniform,
        uSkyAtmoStrength: this.skyAtmoStrengthUniform,
        uSkyBortle: this.skyBortleUniform,
        uSkyTime: this.skyTimeUniform,
        uTelescopeMagGain: options?.telescopeMagGainUniform ?? this.telescopeMagGainUniform,
        uExposureBoost: options?.exposureBoostUniform ?? this.exposureBoostUniform,
      },
      vertexShader: buildStarVertexShader(false),
      fragmentShader: STAR_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  // New method to unload chunks for memory management if needed
  unloadChunk(chunkId: number): void {
    if (!this.chunks.has(chunkId)) return;

    const chunk = this.chunks.get(chunkId);
    if (chunk) {
      this.starsGroup.remove(chunk.points);
      chunk.points.geometry.dispose();
      if (Array.isArray(chunk.points.material)) {
        chunk.points.material.forEach((m) => {
          m.dispose();
        });
      } else {
        chunk.points.material.dispose();
      }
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

      if (chunk.points?.geometry) {
        chunk.points.geometry.setDrawRange(0, count);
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

    // Map ID -> Position & 3D Proper Motion Velocity (scene units / year)
    const starPositionMap = new Map<number, { pos: THREE.Vector3; vel: THREE.Vector3 }>();

    starsData.forEach((star: StarData) => {
      const x = (star.x ?? 0) * PARSEC_TO_SCENE;
      const y = (star.z ?? 0) * PARSEC_TO_SCENE;
      const z = -(star.y ?? 0) * PARSEC_TO_SCENE;
      const vx = (star.vx ?? 0) * VEL_KM_S_TO_SCENE_PER_YR;
      const vy = (star.vz ?? 0) * VEL_KM_S_TO_SCENE_PER_YR;
      const vz = -(star.vy ?? 0) * VEL_KM_S_TO_SCENE_PER_YR;
      starPositionMap.set(star.id, {
        pos: new THREE.Vector3(x, y, z),
        vel: new THREE.Vector3(vx, vy, vz),
      });
    });

    const deltaYearsUniform = starManager ? starManager.deltaYearsUniform : { value: 0.0 };

    // GPU-driven proper-motion line materials (zero CPU cost per frame!)
    const zodiacMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0x77aaee) },
        uOpacity: { value: 0.45 },
        uDeltaYears: deltaYearsUniform,
      },
      vertexShader: ASTERISM_LINE_VERTEX_SHADER,
      fragmentShader: ASTERISM_LINE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const starMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xbbccee) },
        uOpacity: { value: 0.35 },
        uDeltaYears: deltaYearsUniform,
      },
      vertexShader: ASTERISM_LINE_VERTEX_SHADER,
      fragmentShader: ASTERISM_LINE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    let zodiacCount = 0;
    let otherCount = 0;

    for (const [asterismId, lineStrips] of Object.entries(allAsterisms) as [string, number[][]][]) {
      const isZodiac = ZODIAC_IDS.includes(asterismId);
      const targetGroup = isZodiac ? zodiacGroup : asterismsGroup;
      const material = isZodiac ? zodiacMaterial : starMaterial;

      for (const starIds of lineStrips) {
        const points: THREE.Vector3[] = [];
        const vels: number[] = [];
        let missing = false;
        for (const id of starIds) {
          const entry = starPositionMap.get(id);
          if (entry) {
            points.push(entry.pos);
            vels.push(entry.vel.x, entry.vel.y, entry.vel.z);
          } else {
            missing = true;
          }
        }

        if (!missing && points.length >= 2) {
          const geometry = new THREE.BufferGeometry().setFromPoints(points);
          geometry.setAttribute('velocity', new THREE.Float32BufferAttribute(vels, 3));
          const line = new THREE.Line(geometry, material);
          line.frustumCulled = false;
          line.userData = { type: 'asterism', id: asterismId };
          targetGroup.add(line);
        }
      }
      if (isZodiac) zodiacCount++;
      else otherCount++;
    }
    Logger.log(`Created ${zodiacCount} zodiacs and ${otherCount} other asterisms (GPU proper motion enabled).`);
  } catch (err) {
    Logger.error('Error creating asterisms', err);
  }
}

export async function createConstellations(group: THREE.Group): Promise<void> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}assets/constellations.bounds.geojson`);
    if (!response.ok) throw new Error('Failed to fetch constellation boundaries');

    const json = await response.json();

    const material = new THREE.LineBasicMaterial({
      color: 0x556677, // Subtle slate blue/grey with slight glow
      transparent: true,
      opacity: 0.4,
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

    // Process constellations
    (json.features as Feature[]).forEach((feature) => {
      if (!feature.geometry) return;

      const type = feature.geometry.type;
      const allRings: Ring[] = [];

      if (type === 'Polygon') {
        // [ [ [ra, dec], ... ] ]
        // Cast is necessary because union type access needs narrowing
        allRings.push(...(feature.geometry.coordinates as Polygon));
      } else if (type === 'MultiPolygon') {
        // [ [ [ [ra, dec], ... ] ], ... ]
        (feature.geometry.coordinates as MultiPolygon).forEach((polygon) => {
          allRings.push(...polygon);
        });
      }

      allRings.forEach((ring) => {
        const points: THREE.Vector3[] = [];
        ring.forEach(([ra, dec]: [number, number]) => {
          // RA is usually 0-360 or 0-24h (GeoJSON usually decimal degrees 0-360 or -180 to 180)
          // Dec is -90 to 90

          // GeoJSON use [long, lat] -> [RA, Dec]
          // Ideally RA increases Eastward.
          // 3D conversion:
          const raRad = THREE.MathUtils.degToRad(ra);
          const decRad = THREE.MathUtils.degToRad(dec);

          // Standard Celestial (Z=North, X=Vernal)
          // x = r * cos(dec) * cos(ra)
          // y = r * cos(dec) * sin(ra)
          // z = r * sin(dec)
          const xRaw = RADIUS * Math.cos(decRad) * Math.cos(raRad);
          const yRaw = RADIUS * Math.cos(decRad) * Math.sin(raRad);
          const zRaw = RADIUS * Math.sin(decRad);

          // Swizzle to Scene (Y=North, X=Vernal, Z=-RA 6h)
          // Scene X = xRaw
          // Scene Y = zRaw
          // Scene Z = -yRaw
          points.push(new THREE.Vector3(xRaw, zRaw, -yRaw));
        });

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, material);
        line.userData = { type: 'constellation', id: feature.id || feature.properties?.id };
        group.add(line);
      });
    });

    Logger.log('Created constellation boundaries from GeoJSON');
  } catch (err) {
    Logger.error('Failed to load constellations', err);
  }
}
