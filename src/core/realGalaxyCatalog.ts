/**
 * @file realGalaxyCatalog.ts
 * @description Progressive 3D Real Galaxy Survey & Gaia DR4 Quasar Streamer (~550,000+ real galaxies).
 *
 * Streams compact `WRGX-v1` (20 bytes/galaxy) binary survey chunks from Cloudflare R2 (`galaxies/`):
 *   1. Cosmicflows-4 (Tully et al. 2023) — ~56k galaxies with direct 3D distances (Laniakea, Virgo, Great Attractor, Voids)
 *   2. GLADE+ / HyperLEDA Full-Sky — ~200k real full-sky galaxies (North + South cosmic web, 0 - 2 Gly)
 *   3. SDSS DR18 Deep Spectroscopic Survey — ~250k galaxies tracing real filaments & BAO bubbles (0.2 - 8+ Gly)
 *   4. ESA Gaia DR4 Quasars (`qso_candidates`) — ~50k distant luminous AGN/quasars (2 - 13+ Gly toward CMB!)
 *
 * Architecture guarantees:
 * - **Zero cost (`0 bytes / 0 ms`)** inside Solar System & Milky Way (`camDistLy < 140,000 ly`).
 * - Exact `MPC_TO_RENDER = 1000` Float64 camera-relative frame matching `extragalacticUniverse.ts` 1:1.
 * - Custom astrophysical morphological shader (blue spiral discs, golden de Vaucouleurs ellipticals,
 *   electric cyan diffraction-gleam quasars) with physical distance scaling.
 */

import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import { getGalaxyChunkUrl, getGalaxyManifestUrl } from '../config/tilesetUrls';
import { STAR_SUBPIXEL_ERF_CHUNK } from '../materials/shaderChunks';
import { Logger } from '../utils/logger';
import {
  decodeGalaxyBinary,
  GALAXY_FLAG_QUASAR,
  GalaxyMorphCode,
  galaxyMorphColorRGB,
  type NamedGalaxyRecord,
} from './galaxyCatalogCodec';
import type { FrameUpdateContext, ISimulationSubsystem } from './subsystem';

const LY_TO_PC = 1 / 3.261563777;
const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
const SCENE_PER_MPC = PARSEC_TO_SCENE * 1_000_000;
const MPC_TO_RENDER = 1000;
const MIN_ACTIVATE_LY = 140_000; // 0 cost inside Solar System & Milky Way

interface GalaxyChunkMeta {
  id: string;
  name: string;
  file: string;
  count: number;
  bytes: number;
  minCamMly: number;
  isQuasar?: boolean;
  maxDistMly: number;
}

interface GalaxyManifest {
  version: number;
  format: string;
  totalGalaxies: number;
  chunks: GalaxyChunkMeta[];
}

interface LoadedGalaxyChunk {
  meta: GalaxyChunkMeta;
  points: THREE.Points;
  count: number;
}

export interface RealGalaxyTelemetry {
  enabled: boolean;
  quasarsEnabled: boolean;
  active: boolean;
  manifestLoaded: boolean;
  chunksLoaded: number;
  loadingCount: number;
  galaxiesVisible: number;
  quasarsVisible: number;
  camDistMly: number;
}

const GALAXY_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>

  attribute vec3 aColor;
  attribute float aSizeKpc;
  attribute float aMorph;
  attribute float aLum;

  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uDistBoost;

  varying vec3 vColor;
  varying float vMorph;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  void main() {
    vColor = aColor;
    vMorph = aMorph;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>

    float distRender = max(-mvPos.z, 0.5);
    // Physical diameter in render units: 1 kpc = 0.001 Mpc = 1.0 render unit!
    float angularPx = (aSizeKpc * 520.0) / distRender;
    // Luminous galaxies & quasars stay crisply visible across hundreds of Mpc without sub-pixel flicker
    float baseMin = aMorph > 4.5 ? 2.1 : (1.55 + aLum * 0.95);
    float desiredPt = clamp(max(baseMin, angularPx * uDistBoost), 1.3, 18.0) * uPixelRatio;
    float renderPt = max(desiredPt, 5.2);
    vDesiredPt = desiredPt;
    vRenderPt = renderPt;
    gl_PointSize = renderPt;

    // Gentle distance attenuation so nearby Virgo/Laniakea filaments pop cleanly without white-out
    float nearBoost = clamp(180000.0 / (distRender + 35000.0), 0.38, 1.35);
    vAlpha = uOpacity * (0.42 + 0.58 * aLum) * nearBoost;
  }
`;

const GALAXY_FRAG = /* glsl */ `
  #include <logdepthbuf_pars_fragment>

  varying vec3 vColor;
  varying float vMorph;
  varying float vAlpha;
  varying float vDesiredPt;
  varying float vRenderPt;

  ${STAR_SUBPIXEL_ERF_CHUNK}

  void main() {
    #include <logdepthbuf_fragment>
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2Quad = dot(p, p);
    if (r2Quad > 0.25) discard;

    float edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);
    vec2 pPx = p * vRenderPt;
    float optPt = max(vDesiredPt, 5.2);
    float optGain = pow(clamp(vDesiredPt / optPt, 0.01, 1.0), 1.55);
    vec2 pOpt = pPx / optPt;
    float r2 = dot(pOpt, pOpt);

    float psf = 0.0;
    vec3 col = vColor;

    if (vMorph > 4.5) {
      // Quasar (AGN): analytical erf sub-pixel nucleus + soft halo + delicate 4-ray diffraction glint
      float sLin = (vDesiredPt * inversesqrt(116.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.34)) * (6.2831853 * sLin * sLin);
      float sHalo = (vDesiredPt * 0.175) * 0.67419986;
      float linHalo = wrErfBox2D(pPx, max(sHalo, 0.72)) * (6.2831853 * sHalo * sHalo) * 0.173;
      float core = pow(max(linCore, 0.0), 0.454545);
      float sp = (exp(-abs(pOpt.y) * 26.0) * exp(-abs(pOpt.x) * 7.5) + exp(-abs(pOpt.x) * 26.0) * exp(-abs(pOpt.y) * 7.5)) * 0.28 * optGain;
      psf = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545) + sp * edgeFade;
      col = mix(vColor, vec3(0.95, 0.99, 1.0), core * 0.7);
    } else if (vMorph > 1.5 && vMorph < 3.5) {
      // Elliptical / Lenticular: warm golden de Vaucouleurs core + smooth halo
      float r = sqrt(r2);
      float sLin = (vDesiredPt * inversesqrt(76.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.36)) * (6.2831853 * sLin * sLin) * 0.27;
      float linHalo = pow(max(exp(-r * 6.5) * 1.15 * optGain, 0.0), 2.2);
      psf = pow(max((linCore + linHalo) * edgeFade, 0.0), 0.454545);
      col = mix(vColor, vec3(1.0, 0.96, 0.86), exp(-r2 * 34.0) * 0.55);
    } else {
      // Spiral / Barred Spiral / Irregular: bright galactic nucleus + soft extended star-forming disk
      vec2 ep = vec2(pOpt.x * 1.0, pOpt.y * 1.38);
      float er2 = dot(ep, ep);
      float sLin = (vDesiredPt * inversesqrt(88.0)) * 0.67419986;
      float linCore = wrErfBox2D(pPx, max(sLin, 0.36)) * (6.2831853 * sLin * sLin) * 0.89;
      float linDisk = pow(max(exp(-er2 * 11.5) * 0.58 * optGain, 0.0), 2.2);
      float core = pow(max(linCore, 0.0), 0.454545);
      psf = pow(max((linCore + linDisk) * edgeFade, 0.0), 0.454545);
      col = mix(vColor, vec3(1.0, 0.94, 0.82), core * 0.52);
    }

    float a = clamp(psf * vAlpha, 0.0, 1.0);
    if (a < 0.004) discard;
    gl_FragColor = vec4(col * psf * vAlpha, a);
  }
`;

export interface RealSurveyGalaxyPick {
  record: NamedGalaxyRecord;
  mpc: [number, number, number];
  surveyName: string;
  screenDistPx: number;
}

let activeRealGalaxyCatalog: RealGalaxyCatalogController | null = null;

export function getActiveRealGalaxyCatalog(): RealGalaxyCatalogController | null {
  return activeRealGalaxyCatalog;
}

const RAD2DEG_REAL = 180 / Math.PI;
const MPC_TO_MLY_REAL = 3.261563777;

function morphCodeToHubble(code: number): { morph: GalaxyMorphCode; hubble: string } {
  if (code >= 5) return { morph: GalaxyMorphCode.Quasar, hubble: 'QSO' };
  if (code === 4) return { morph: GalaxyMorphCode.Irregular, hubble: 'Irr' };
  if (code === 3) return { morph: GalaxyMorphCode.Lenticular, hubble: 'S0' };
  if (code === 2) return { morph: GalaxyMorphCode.Elliptical, hubble: 'E' };
  if (code === 1) return { morph: GalaxyMorphCode.BarredSpiral, hubble: 'SBb' };
  return { morph: GalaxyMorphCode.Spiral, hubble: 'Sb' };
}

export class RealGalaxyCatalogController implements ISimulationSubsystem {
  readonly name = 'realGalaxyCatalog';

  private readonly group: THREE.Group;
  private readonly material: THREE.ShaderMaterial;
  private readonly quasarMaterial: THREE.ShaderMaterial;

  private manifest: GalaxyManifest | null = null;
  private manifestPromise: Promise<void> | null = null;
  private manifestFailedUntil = 0;

  private readonly loadedChunks = new Map<string, LoadedGalaxyChunk>();
  private readonly loadingIds = new Set<string>();
  private readonly failedUntil = new Map<string, number>();

  private frameCounter = 0;
  private lastCamDistMly = 0;
  private lastGalaxiesVisible = 0;
  private lastQuasarsVisible = 0;

  private readonly tempInvQuat = new THREE.Quaternion();
  private readonly tempCamLocalMpc = new THREE.Vector3();
  private readonly pickMat = new THREE.Matrix4();

  constructor(rootScene: THREE.Scene) {
    activeRealGalaxyCatalog = this;
    this.group = new THREE.Group();
    this.group.name = 'RealGalaxySurveysGroup';
    this.group.visible = false;
    rootScene.add(this.group);

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: dpr },
        uOpacity: { value: 0.88 },
        uDistBoost: { value: 1.0 },
      },
      vertexShader: GALAXY_VERT,
      fragmentShader: GALAXY_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.quasarMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: dpr },
        uOpacity: { value: 0.92 },
        uDistBoost: { value: 1.0 },
      },
      vertexShader: GALAXY_VERT,
      fragmentShader: GALAXY_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  private ensureManifestLoaded(): void {
    if (this.manifest || this.manifestPromise) return;
    if (performance.now() < this.manifestFailedUntil) return;

    this.manifestPromise = fetch(getGalaxyManifestUrl())
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<GalaxyManifest>;
      })
      .then((m) => {
        this.manifest = m;
        Logger.log(
          `[RealGalaxies] Loaded galaxies_manifest.json (${m.chunks.length} surveys, ${m.totalGalaxies.toLocaleString()} real galaxies & quasars)`
        );
      })
      .catch((err) => {
        this.manifestFailedUntil = performance.now() + 20_000;
        Logger.warn('[RealGalaxies] galaxies_manifest.json unavailable:', err);
      })
      .finally(() => {
        this.manifestPromise = null;
      });
  }

  private fetchChunk(meta: GalaxyChunkMeta): void {
    if (this.loadedChunks.has(meta.id) || this.loadingIds.has(meta.id)) return;
    if ((this.failedUntil.get(meta.id) ?? 0) > performance.now()) return;

    this.loadingIds.add(meta.id);
    fetch(getGalaxyChunkUrl(meta.file))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => {
        const dec = decodeGalaxyBinary(buf);
        const count = dec.count;
        const colors = new Float32Array(count * 3);
        const morphFloat = new Float32Array(count);
        const lum = new Float32Array(count);

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const m = dec.morphs[i];
          const [r, g, b] = galaxyMorphColorRGB(m, dec.colorIdx[i]);
          colors[i3] = r;
          colors[i3 + 1] = g;
          colors[i3 + 2] = b;
          morphFloat[i] = m;
          // Normalize intrinsic brightness: absMag -16 -> 0.15, -23 -> 1.0, Quasar -26 -> 1.0
          lum[i] = Math.max(0.15, Math.min(1.0, (-dec.absMags[i] - 15.0) / 8.0));
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(dec.posMpc, 3));
        geo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
        geo.setAttribute('aSizeKpc', new THREE.Float32BufferAttribute(dec.sizeKpc, 1));
        geo.setAttribute('aMorph', new THREE.Float32BufferAttribute(morphFloat, 1));
        geo.setAttribute('aLum', new THREE.Float32BufferAttribute(lum, 1));

        const isQso = Boolean(meta.isQuasar || (dec.flags & GALAXY_FLAG_QUASAR) !== 0);
        const pts = new THREE.Points(geo, isQso ? this.quasarMaterial : this.material);
        pts.name = `RealGalaxyChunk_${meta.id}`;
        pts.frustumCulled = false;
        this.group.add(pts);

        this.loadedChunks.set(meta.id, { meta, points: pts, count });
        Logger.log(`[RealGalaxies] Streamed ${meta.name}: ${count.toLocaleString()} objects`);
      })
      .catch((err) => {
        this.failedUntil.set(meta.id, performance.now() + 20_000);
        Logger.warn(`[RealGalaxies] Failed to stream ${meta.id}:`, err);
      })
      .finally(() => {
        this.loadingIds.delete(meta.id);
      });
  }

  update(ctx: FrameUpdateContext): void {
    this.frameCounter++;
    const showSurveys = config.showExtragalactic && config.showRealGalaxies !== false;
    const virtualCam = ctx.virtualCamPos;

    if (!showSurveys || !virtualCam) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastGalaxiesVisible = 0;
        this.lastQuasarsVisible = 0;
      }
      return;
    }

    const camDistLy = virtualCam.length() / SCENE_PER_LY;
    this.lastCamDistMly = camDistLy / 1_000_000;

    // 0 bytes / 0 ms inside Solar System & Milky Way (< 140k ly)
    if (camDistLy < MIN_ACTIVATE_LY) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastGalaxiesVisible = 0;
        this.lastQuasarsVisible = 0;
      }
      return;
    }

    this.group.visible = true;

    // Exact Float64 camera-relative Mpc transform matching extragalacticUniverse.ts 1:1
    const camMpcX = virtualCam.x / SCENE_PER_MPC;
    const camMpcY = virtualCam.y / SCENE_PER_MPC;
    const camMpcZ = virtualCam.z / SCENE_PER_MPC;
    const uRot = ctx.universeRotation;

    if (uRot) {
      this.group.rotation.copy(uRot);
      this.tempInvQuat.setFromEuler(uRot).invert();
      this.tempCamLocalMpc.set(camMpcX, camMpcY, camMpcZ).applyQuaternion(this.tempInvQuat);
      this.group.position
        .copy(this.tempCamLocalMpc)
        .applyEuler(uRot)
        .multiplyScalar(-MPC_TO_RENDER);
    } else {
      this.group.rotation.set(0, 0, 0);
      this.group.position.set(
        -camMpcX * MPC_TO_RENDER,
        -camMpcY * MPC_TO_RENDER,
        -camMpcZ * MPC_TO_RENDER
      );
    }
    this.group.scale.setScalar(MPC_TO_RENDER);

    // Smooth entry fade from 140k ly -> 500k ly so galaxies glide in seamlessly past the Milky Way
    const entryFade = Math.max(0, Math.min(1, (camDistLy - MIN_ACTIVATE_LY) / 360_000));
    this.material.uniforms.uOpacity.value = 0.88 * entryFade;
    this.quasarMaterial.uniforms.uOpacity.value = 0.92 * entryFade;

    // Progressive streaming check every 15 frames (~250ms)
    if (this.frameCounter % 15 === 0) {
      this.ensureManifestLoaded();
      const showQso = config.showGaiaQuasars !== false;
      let visGal = 0;
      let visQso = 0;

      if (this.manifest) {
        for (const meta of this.manifest.chunks) {
          const isQso = Boolean(meta.isQuasar);
          const wanted = (!isQso || showQso) && this.lastCamDistMly >= meta.minCamMly;
          const loaded = this.loadedChunks.get(meta.id);
          if (loaded) {
            loaded.points.visible = wanted;
            if (wanted) {
              if (isQso) visQso += loaded.count;
              else visGal += loaded.count;
            }
          } else if (wanted) {
            this.fetchChunk(meta);
          }
        }
      }

      this.lastGalaxiesVisible = visGal;
      this.lastQuasarsVisible = visQso;
    }
  }

  getTelemetry(): RealGalaxyTelemetry {
    return {
      enabled: config.showRealGalaxies !== false,
      quasarsEnabled: config.showGaiaQuasars !== false,
      active: this.group.visible,
      manifestLoaded: this.manifest !== null,
      chunksLoaded: this.loadedChunks.size,
      loadingCount: this.loadingIds.size,
      galaxiesVisible: this.lastGalaxiesVisible,
      quasarsVisible: this.lastQuasarsVisible,
      camDistMly: Number(this.lastCamDistMly.toFixed(2)),
    };
  }

  /**
   * Fast zero-allocation 3D screen-space picker over all currently visible real survey galaxies & quasars.
   * Uses inline Mat4 projection directly over the GPU Float32Arrays (<1.5ms even at 500k galaxies).
   */
  pickGalaxyAtScreen(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    maxPx = 20
  ): RealSurveyGalaxyPick | null {
    if (!this.group.visible || this.loadedChunks.size === 0) return null;
    if (typeof window === 'undefined') return null;

    this.group.updateMatrixWorld(false);
    this.pickMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.pickMat.multiply(this.group.matrixWorld);
    const e = this.pickMat.elements;
    const e0 = e[0], e1 = e[1], e3 = e[3];
    const e4 = e[4], e5 = e[5], e7 = e[7];
    const e8 = e[8], e9 = e[9], e11 = e[11];
    const e12 = e[12], e13 = e[13], e15 = e[15];

    const halfW = window.innerWidth * 0.5;
    const halfH = window.innerHeight * 0.5;
    const maxPxSq = maxPx * maxPx;

    let bestScore = Infinity;
    let bestPxDist = maxPx;
    let bestChunk: LoadedGalaxyChunk | null = null;
    let bestIdx = -1;

    for (const chunk of this.loadedChunks.values()) {
      if (!chunk.points.visible) continue;
      const posAttr = chunk.points.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
      const lumAttr = chunk.points.geometry.getAttribute('aLum') as THREE.BufferAttribute | undefined;
      if (!posAttr) continue;
      const pos = posAttr.array as Float32Array;
      const lum = lumAttr?.array as Float32Array | undefined;
      const count = chunk.count;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const x = pos[i3];
        const y = pos[i3 + 1];
        const z = pos[i3 + 2];
        const w = e3 * x + e7 * y + e11 * z + e15;
        if (w <= 0.001) continue;
        const invW = 1.0 / w;
        const ndcX = (e0 * x + e4 * y + e8 * z + e12) * invW;
        if (ndcX < -1.05 || ndcX > 1.05) continue;
        const ndcY = (e1 * x + e5 * y + e9 * z + e13) * invW;
        if (ndcY < -1.05 || ndcY > 1.05) continue;

        const sx = (ndcX + 1.0) * halfW;
        const sy = (1.0 - ndcY) * halfH;
        const dx = clientX - sx;
        const dy = clientY - sy;
        const d2 = dx * dx + dy * dy;
        if (d2 > maxPxSq) continue;

        // Favor exact cursor match + brighter / closer-in-depth galaxies so foreground spirals win over dim deep dots
        const l = lum ? lum[i] : 0.5;
        const depthBias = Math.log10(1.0 + w * 0.0005) * 2.2;
        const score = Math.sqrt(d2) + depthBias - l * 2.4;
        if (score < bestScore) {
          bestScore = score;
          bestPxDist = Math.sqrt(d2);
          bestChunk = chunk;
          bestIdx = i;
        }
      }
    }

    if (!bestChunk || bestIdx < 0) return null;

    const pos = (bestChunk.points.geometry.getAttribute('position') as THREE.BufferAttribute)
      .array as Float32Array;
    const sizeAttr = bestChunk.points.geometry.getAttribute('aSizeKpc') as THREE.BufferAttribute | undefined;
    const morphAttr = bestChunk.points.geometry.getAttribute('aMorph') as THREE.BufferAttribute | undefined;
    const lumAttr = bestChunk.points.geometry.getAttribute('aLum') as THREE.BufferAttribute | undefined;

    const i3 = bestIdx * 3;
    const gx = pos[i3];
    const gy = pos[i3 + 1];
    const gz = pos[i3 + 2];
    const distMpc = Math.max(0.1, Math.hypot(gx, gy, gz));
    const distMly = distMpc * MPC_TO_MLY_REAL;

    const eqX = gx;
    const eqY = -gz;
    const eqZ = gy;
    let ra = Math.atan2(eqY, eqX) * RAD2DEG_REAL;
    if (ra < 0) ra += 360;
    const dec = Math.asin(Math.max(-1, Math.min(1, eqZ / distMpc))) * RAD2DEG_REAL;

    const rawMorph = morphAttr ? Math.round((morphAttr.array as Float32Array)[bestIdx]) : 0;
    const { morph, hubble } = morphCodeToHubble(rawMorph);
    const sizeKpc = sizeAttr ? (sizeAttr.array as Float32Array)[bestIdx] : 22;
    const lumVal = lumAttr ? (lumAttr.array as Float32Array)[bestIdx] : 0.6;
    const prefix = bestChunk.meta.isQuasar
      ? 'Gaia QSO'
      : bestChunk.meta.id.startsWith('cf4')
        ? 'CF4'
        : bestChunk.meta.id.startsWith('glade')
          ? 'GLADE+'
          : 'SDSS';
    const name = `${prefix} #${bestIdx + 1}`;
    const diamKly = Math.max(12, Math.min(420, sizeKpc * 3.261563777));
    const mag = Math.max(8, 22 - lumVal * 8);

    // Deterministic visual inclination/PA from catalog index
    const incDeg = 22 + ((bestIdx * 53) % 62);
    const paDeg = (bestIdx * 97) % 180;

    return {
      record: {
        id: `${bestChunk.meta.id}:${bestIdx}`,
        name,
        ra,
        dec,
        distMly,
        morphCode: morph,
        hubble,
        diamKly,
        mag,
        incDeg,
        paDeg,
      },
      mpc: [gx, gy, gz],
      surveyName: bestChunk.meta.name,
      screenDistPx: bestPxDist,
    };
  }

  dispose(): void {
    if (activeRealGalaxyCatalog === this) activeRealGalaxyCatalog = null;
    for (const c of this.loadedChunks.values()) {
      this.group.remove(c.points);
      c.points.geometry.dispose();
    }
    this.loadedChunks.clear();
    this.material.dispose();
    this.quasarMaterial.dispose();
    this.group.parent?.remove(this.group);
  }
}
