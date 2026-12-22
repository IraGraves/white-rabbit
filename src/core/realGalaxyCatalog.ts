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
import { PointsNodeMaterial } from 'three/webgpu';
import {
  abs,
  attribute,
  clamp,
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  inversesqrt,
  max,
  mix,
  modelViewMatrix,
  pow,
  screenDPR,
  select,
  sign,
  smoothstep,
  sqrt,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { config, PARSEC_TO_SCENE } from '../config';
import { hdrActiveNode } from './hdrPipeline';
import { getGalaxyChunkUrl, getGalaxyManifestUrl } from '../config/tilesetUrls';
import type { TslNode } from '../materials/tsl/commonNodes';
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
  points: THREE.Sprite;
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

const tslWrErf2 = Fn(([x_immutable]: [TslNode]) => {
  const x = vec2(x_immutable);
  const s = sign(x);
  const a = abs(x);
  const t = vec2(1.0).div(vec2(1.0).add(a.mul(0.3275911)));
  const poly = t
    .mul(1.061405429)
    .sub(1.453152027)
    .mul(t)
    .add(1.421413741)
    .mul(t)
    .sub(0.284496736)
    .mul(t)
    .add(0.254829592)
    .mul(t);
  const y = vec2(1.0).sub(poly.mul(exp(a.mul(a).negate())));
  return s.mul(y);
});

const tslWrErfBox2D = Fn(([pPx_immutable, sigmaPx_immutable]: [TslNode, TslNode]) => {
  const pPx = vec2(pPx_immutable);
  const sigmaPx = float(sigmaPx_immutable);
  const inv = float(0.70710678).div(max(sigmaPx, 0.05));
  const d = tslWrErf2(pPx.add(0.5).mul(inv)).sub(tslWrErf2(pPx.sub(0.5).mul(inv))).mul(0.5);
  return max(float(0.0), d.x.mul(d.y));
});

function createSpriteQuadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const quadPos = new Float32Array([
    -0.5, -0.5, 0,
     0.5, -0.5, 0,
     0.5,  0.5, 0,
    -0.5,  0.5, 0,
  ]);
  const quadUv = new Float32Array([
    0, 0,
    1, 0,
    1, 1,
    0, 1,
  ]);
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute('position', new THREE.BufferAttribute(quadPos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(quadUv, 2));
  return geo;
}

type RealGalaxyMaterial = PointsNodeMaterial & {
  uniforms: {
    uOpacity: { value: number };
    uDistBoost: { value: number };
  };
};

function createRealGalaxyMaterial(initialOpacity: number): RealGalaxyMaterial {
  const uOpacity = uniform(initialOpacity);
  const uDistBoost = uniform(1.0);

  const aPos = attribute('aPos', 'vec3');
  const aColor = attribute('aColor', 'vec3');
  const aSizeKpc = attribute('aSizeKpc', 'float');
  const aMorph = attribute('aMorph', 'float');
  const aLum = attribute('aLum', 'float');

  const calcVertexGal = Fn(() => {
    const mvPos = modelViewMatrix.mul(vec4(aPos, 1.0));
    const distRender = max(mvPos.z.negate(), 0.5);
    const angularPx = aSizeKpc.mul(440.0).div(distRender);
    const lumPow = pow(clamp(aLum, 0.0, 1.0), 1.55);
    const baseMin = select(aMorph.greaterThan(4.5), float(1.55), float(0.85).add(lumPow.mul(1.15)));
    const desiredPt = clamp(max(baseMin, angularPx.mul(uDistBoost)), 0.78, 14.0).mul(screenDPR);
    const renderPt = max(desiredPt, 4.4);
    const nearBoost = clamp(float(140000.0).div(distRender.add(45000.0)), 0.24, 1.15);
    const alpha = uOpacity.mul(float(0.14).add(lumPow.mul(0.86))).mul(nearBoost);
    return vec3(alpha, desiredPt, renderPt);
  });

  const vGal = varying(calcVertexGal(), 'vRealGalData');
  const sizeNode = vGal.z.div(max(screenDPR, 1.0));

  const colorNode = Fn(() => {
    const vAlpha = vGal.x;
    const vDesiredPt = vGal.y;
    const vRenderPt = vGal.z;
    const vColor = aColor;
    const vMorph = aMorph;

    const p = uv().sub(vec2(0.5));
    const r2Quad = dot(p, p);
    If(r2Quad.greaterThan(0.25), () => {
      Discard();
    });

    const edgeFade = float(1.0).sub(smoothstep(0.16, 0.25, r2Quad));
    const pPx = p.mul(vRenderPt);
    const optPt = max(vDesiredPt, 5.2);
    const optGain = pow(clamp(vDesiredPt.div(optPt), 0.01, 1.0), 1.55);
    const pOpt = pPx.div(optPt);
    const r2 = dot(pOpt, pOpt);

    const psf = float(0.0).toVar();
    const col = vec3(vColor).toVar();

    If(vMorph.greaterThan(4.5), () => {
      const sLin = vDesiredPt.mul(inversesqrt(116.0)).mul(0.67419986);
      const linCore = tslWrErfBox2D(pPx, max(sLin, 0.34)).mul(sLin.mul(sLin).mul(6.2831853));
      const sHalo = vDesiredPt.mul(0.175).mul(0.67419986);
      const linHalo = tslWrErfBox2D(pPx, max(sHalo, 0.72)).mul(sHalo.mul(sHalo).mul(6.2831853)).mul(0.173);
      const core = pow(max(linCore, 0.0), 0.454545);
      const sp = exp(abs(pOpt.y).mul(-26.0))
        .mul(exp(abs(pOpt.x).mul(-7.5)))
        .add(exp(abs(pOpt.x).mul(-26.0)).mul(exp(abs(pOpt.y).mul(-7.5))))
        .mul(0.28)
        .mul(optGain);
      psf.assign(pow(max(linCore.add(linHalo).mul(edgeFade), 0.0), 0.454545).add(sp.mul(edgeFade)));
      col.assign(mix(vColor, vec3(0.95, 0.99, 1.0), core.mul(0.7)));
    })
      .ElseIf(vMorph.greaterThan(1.5).and(vMorph.lessThan(3.5)), () => {
        const r = sqrt(max(r2, 0.0));
        const sLin = vDesiredPt.mul(inversesqrt(76.0)).mul(0.67419986);
        const linCore = tslWrErfBox2D(pPx, max(sLin, 0.36)).mul(sLin.mul(sLin).mul(6.2831853)).mul(0.27);
        const linHalo = pow(max(exp(r.mul(-6.5)).mul(1.15).mul(optGain), 0.0), 2.2);
        psf.assign(pow(max(linCore.add(linHalo).mul(edgeFade), 0.0), 0.454545));
        col.assign(mix(vColor, vec3(1.0, 0.96, 0.86), exp(r2.mul(-34.0)).mul(0.55)));
      })
      .Else(() => {
        const ep = vec2(pOpt.x, pOpt.y.mul(1.38));
        const er2 = dot(ep, ep);
        const sLin = vDesiredPt.mul(inversesqrt(88.0)).mul(0.67419986);
        const linCore = tslWrErfBox2D(pPx, max(sLin, 0.36)).mul(sLin.mul(sLin).mul(6.2831853)).mul(0.89);
        const linDisk = pow(max(exp(er2.mul(-11.5)).mul(0.58).mul(optGain), 0.0), 2.2);
        const core = pow(max(linCore, 0.0), 0.454545);
        psf.assign(pow(max(linCore.add(linDisk).mul(edgeFade), 0.0), 0.454545));
        col.assign(mix(vColor, vec3(1.0, 0.94, 0.82), core.mul(0.52)));
      });

    const a = clamp(psf.mul(vAlpha), 0.0, 1.0);
    If(a.lessThan(0.004), () => {
      Discard();
    });
    // AdditiveBlending multiplies RGB by alpha; keep alpha=1.0 and scale flux delicately so
    // 594k real survey galaxies form silky cosmic-web filaments without over-bright gravel or harsh SDSS Stripe 82 bars.
    // HDR calibration: keep dark cosmic voids crisp while giving Gaia DR4 quasars & peak cores selective HDR sparkle.
    const hdrFilamentCalm = mix(float(1.0), float(0.76), hdrActiveNode);
    const isQuasar = smoothstep(4.2, 4.8, vMorph);
    const coreSparkle = smoothstep(0.55, 0.96, psf).mul(mix(float(0.65), float(1.55), isQuasar));
    const hdrPeakGain = float(1.0).add(coreSparkle.mul(hdrActiveNode));
    return vec4(col.mul(psf).mul(vAlpha).mul(0.30).mul(hdrFilamentCalm).mul(hdrPeakGain), 1.0);
  })();

  const mat = new PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: false,
  }) as RealGalaxyMaterial;
  mat.alphaToCoverage = false;
  mat.positionNode = aPos;
  mat.sizeNode = sizeNode;
  mat.colorNode = colorNode;
  mat.uniforms = {
    uOpacity: uOpacity as unknown as { value: number },
    uDistBoost: uDistBoost as unknown as { value: number },
  };
  return mat;
}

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
  private readonly material: RealGalaxyMaterial;
  private readonly quasarMaterial: RealGalaxyMaterial;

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

    this.material = createRealGalaxyMaterial(0.88);
    this.quasarMaterial = createRealGalaxyMaterial(0.92);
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

        const geo = createSpriteQuadGeometry();
        const posBuf = count > 0 ? dec.posMpc : new Float32Array(3);
        const colBuf = count > 0 ? colors : new Float32Array(3);
        const szBuf = count > 0 ? dec.sizeKpc : new Float32Array(1);
        const mpBuf = count > 0 ? morphFloat : new Float32Array(1);
        const lmBuf = count > 0 ? lum : new Float32Array(1);
        geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(posBuf, 3));
        geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colBuf, 3));
        geo.setAttribute('aSizeKpc', new THREE.InstancedBufferAttribute(szBuf, 1));
        geo.setAttribute('aMorph', new THREE.InstancedBufferAttribute(mpBuf, 1));
        geo.setAttribute('aLum', new THREE.InstancedBufferAttribute(lmBuf, 1));

        const isQso = Boolean(meta.isQuasar || (dec.flags & GALAXY_FLAG_QUASAR) !== 0);
        const mat = isQso ? this.quasarMaterial : this.material;
        const pts = new THREE.Sprite(mat as unknown as THREE.SpriteMaterial);
        pts.geometry = geo;
        pts.count = count;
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
          // Delay SDSS deep spectroscopic pencil-beams until >= 85 Mly so 45 Mly Local Supercluster views
          // show clean full-sky Cosmicflows-4 + GLADE+ structure without the narrow SDSS Stripe 82 bar!
          const effectiveMinMly = meta.id === 'sdss_deep' ? Math.max(meta.minCamMly, 85.0) : meta.minCamMly;
          const wanted = (!isQso || showQso) && this.lastCamDistMly >= effectiveMinMly;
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
      const posAttr = chunk.points.geometry.getAttribute('aPos') as THREE.BufferAttribute | undefined;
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

    const pos = (bestChunk.points.geometry.getAttribute('aPos') as THREE.BufferAttribute)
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
