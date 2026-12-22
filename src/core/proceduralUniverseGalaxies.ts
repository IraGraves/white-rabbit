/**
 * @file proceduralUniverseGalaxies.ts
 * @description Deterministic 2-Tier 3D Procedural Cosmic-Web Galaxy Streamer (inspired by
 * SpaceEngine & ESA Gaia Sky).
 *
 * Seamlessly fills the entire observable universe (beyond the real Local Group up to the
 * 43+ Gly CMB Horizon, including the Zone of Avoidance and deep Southern Hemisphere) with
 * 100% deterministic 3D galaxies arranged along Voronoi filaments, sheets, supercluster nodes,
 * and cosmic voids:
 * - Zero cost (`0 bytes / 0 ms`) inside Solar System & Milky Way (`camDistMly < 0.8 Mly`)
 *   or when toggled OFF (`config.enableProceduralGalaxies === false`, frees all VRAM immediately).
 * - Exact `MPC_TO_RENDER = 1000` Float64 camera-relative frame matching `extragalacticUniverse.ts`
 *   and `realGalaxyCatalog.ts` 1:1.
 * - Hard LRU VRAM cap (`max 30 cells per tier`, immediate `geometry.dispose()` on eviction).
 * - Exposes `findNearestProceduralGalaxy()` so flying close to ANY procedural galaxy automatically
 *   materializes its full 3D volumetric spiral/elliptical structure AND interior 3D starfield
 *   in `galaxyCloseup3D.ts`!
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
  length,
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
import type { TslNode } from '../materials/tsl/commonNodes';
import {
  galaxyMorphColorRGB,
  type NamedGalaxyRecord,
} from './galaxyCatalogCodec';
import {
  COSMIC_HORIZON_MPC,
  type CosmicWebSample,
  createUniverseRng,
  evaluateCosmicWebDensity,
  formatProceduralGalaxyName,
  hashMpcCoords,
  sampleProceduralGalaxy,
} from './proceduralUniverseModel';
import type { FrameUpdateContext, ISimulationSubsystem } from './subsystem';

const LY_TO_PC = 1 / 3.261563777;
const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
const SCENE_PER_MPC = PARSEC_TO_SCENE * 1_000_000;
const MPC_TO_RENDER = 1000;
const MPC_TO_MLY = 3.261563777;
const RAD2DEG = 180 / Math.PI;
const MIN_ACTIVATE_MLY = 0.8; // 0 cost inside Solar System & Milky Way (< 800k ly)

interface UniverseTierConfig {
  tier: 0 | 1;
  cellSizeMpc: number;
  gridRadius: number;
  baseGalaxiesAtUnitDensity: number;
  maxGalaxiesPerCell: number;
  brightOnly: boolean;
  fadeStartMpc: number;
  fadeEndMpc: number;
  maxLruCells: number;
}

const UNIVERSE_TIERS: readonly UniverseTierConfig[] = [
  {
    tier: 0,
    cellSizeMpc: 65,
    gridRadius: 1, // 3x3x3 = 27 cells (~195 Mpc cube around camera)
    baseGalaxiesAtUnitDensity: 1150,
    maxGalaxiesPerCell: 2800,
    brightOnly: false,
    fadeStartMpc: 65,
    fadeEndMpc: 120,
    maxLruCells: 30,
  },
  {
    tier: 1,
    cellSizeMpc: 320,
    gridRadius: 1, // 3x3x3 = 27 cells (~960 Mpc cube around camera)
    baseGalaxiesAtUnitDensity: 1450,
    maxGalaxiesPerCell: 3400,
    brightOnly: true,
    fadeStartMpc: 300,
    fadeEndMpc: 560,
    maxLruCells: 30,
  },
];

interface ProceduralGalaxySector {
  key: string;
  tier: 0 | 1;
  ix: number;
  iy: number;
  iz: number;
  centerMpcX: number;
  centerMpcY: number;
  centerMpcZ: number;
  /** Stored only for Tier 0 to enable zero-cost proximity 3D materialization */
  relMpcXYZ?: Float32Array;
  sizeKpc?: Float32Array;
  morphs?: Uint8Array;
  incDeg?: Float32Array;
  paDeg?: Float32Array;
  absMags?: Float32Array;
  hubbles?: string[];
  points: THREE.Sprite;
  count: number;
  lastUsedFrame: number;
}

export interface ProceduralUniverseTelemetry {
  enabled: boolean;
  active: boolean;
  camDistMly: number;
  localEnv: string;
  sectorsLoaded: number;
  galaxiesVisible: number;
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

type ProcGalMaterial = PointsNodeMaterial & {
  uniforms: {
    uOpacity: { value: number };
    uFadeStartRender: { value: number };
    uFadeEndRender: { value: number };
  };
};

function createProceduralGalaxyMaterial(cfg: UniverseTierConfig): ProcGalMaterial {
  const uOpacity = uniform(0.78);
  const uFadeStartRender = uniform(cfg.fadeStartMpc * MPC_TO_RENDER);
  const uFadeEndRender = uniform(cfg.fadeEndMpc * MPC_TO_RENDER);

  const aPos = attribute('aPos', 'vec3');
  const aColor = attribute('aColor', 'vec3');
  const aSizeKpc = attribute('aSizeKpc', 'float');
  const aMorph = attribute('aMorph', 'float');
  const aLum = attribute('aLum', 'float');

  const calcVertexGal = Fn(() => {
    const mvPos = modelViewMatrix.mul(vec4(aPos, 1.0));
    const distRender = length(mvPos.xyz);
    const horizonFade = float(1.0).sub(smoothstep(uFadeStartRender, uFadeEndRender, distRender));

    const outAlpha = float(0.0).toVar();
    const outDesiredPt = float(1.0).toVar();
    const outRenderPt = float(5.2).toVar();

    If(horizonFade.greaterThanEqual(0.005), () => {
      const angularPx = aSizeKpc.mul(580.0).div(max(distRender, 0.4));
      const baseMin = select(aMorph.greaterThan(4.5), float(2.4), float(1.15).add(aLum.mul(2.1)));
      const desiredPt = clamp(max(baseMin, angularPx), 1.15, 22.0).mul(screenDPR);
      const renderPt = max(desiredPt, 5.4);
      outDesiredPt.assign(desiredPt);
      outRenderPt.assign(renderPt);
      // High dynamic contrast: supercluster nodes & dense filaments gleam, sparse void galaxies stay delicate
      outAlpha.assign(uOpacity.mul(horizonFade).mul(float(0.14).add(pow(aLum, 1.35).mul(0.88))));
    });

    return vec4(outAlpha, outDesiredPt, outRenderPt, horizonFade);
  });

  const vGal = varying(calcVertexGal(), 'vProcGalData');

  const sizeNode = Fn(() => {
    const outSize = float(0.0).toVar();
    If(vGal.w.greaterThanEqual(0.005), () => {
      outSize.assign(vGal.z.div(max(screenDPR, 1.0)));
    });
    return outSize;
  })();

  const colorNode = Fn(() => {
    const vAlpha = vGal.x;
    const vDesiredPt = vGal.y;
    const vRenderPt = vGal.z;
    const vColor = aColor;
    const vMorph = aMorph;

    If(vAlpha.lessThan(0.005), () => {
      Discard();
    });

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
      const sLin = vDesiredPt.mul(inversesqrt(112.0)).mul(0.67419986);
      const linCore = tslWrErfBox2D(pPx, max(sLin, 0.34)).mul(sLin.mul(sLin).mul(6.2831853));
      const sHalo = vDesiredPt.mul(0.175).mul(0.67419986);
      const linHalo = tslWrErfBox2D(pPx, max(sHalo, 0.72)).mul(sHalo.mul(sHalo).mul(6.2831853)).mul(0.148);
      const core = pow(max(linCore, 0.0), 0.454545);
      const sp = exp(abs(pOpt.y).mul(-26.0))
        .mul(exp(abs(pOpt.x).mul(-7.5)))
        .add(exp(abs(pOpt.x).mul(-26.0)).mul(exp(abs(pOpt.y).mul(-7.5))))
        .mul(0.26)
        .mul(optGain);
      psf.assign(pow(max(linCore.add(linHalo).mul(edgeFade), 0.0), 0.454545).add(sp.mul(edgeFade)));
      col.assign(mix(vColor, vec3(0.95, 0.99, 1.0), core.mul(0.7)));
    })
      .ElseIf(vMorph.greaterThan(1.5).and(vMorph.lessThan(3.5)), () => {
        const r = sqrt(max(r2, 0.0));
        const sLin = vDesiredPt.mul(inversesqrt(72.0)).mul(0.67419986);
        const linCore = tslWrErfBox2D(pPx, max(sLin, 0.36)).mul(sLin.mul(sLin).mul(6.2831853)).mul(0.24);
        const linHalo = pow(max(exp(r.mul(-6.4)).mul(1.1).mul(optGain), 0.0), 2.2);
        psf.assign(pow(max(linCore.add(linHalo).mul(edgeFade), 0.0), 0.454545));
        col.assign(mix(vColor, vec3(1.0, 0.96, 0.86), exp(r2.mul(-32.0)).mul(0.55)));
      })
      .Else(() => {
        const ep = vec2(pOpt.x, pOpt.y.mul(1.36));
        const er2 = dot(ep, ep);
        const sLin = vDesiredPt.mul(inversesqrt(84.0)).mul(0.67419986);
        const linCore = tslWrErfBox2D(pPx, max(sLin, 0.36)).mul(sLin.mul(sLin).mul(6.2831853)).mul(0.83);
        const linDisk = pow(max(exp(er2.mul(-11.5)).mul(0.56).mul(optGain), 0.0), 2.2);
        const core = pow(max(linCore, 0.0), 0.454545);
        psf.assign(pow(max(linCore.add(linDisk).mul(edgeFade), 0.0), 0.454545));
        col.assign(mix(vColor, vec3(1.0, 0.94, 0.82), core.mul(0.5)));
      });

    const a = clamp(psf.mul(vAlpha), 0.0, 1.0);
    If(a.lessThan(0.004), () => {
      Discard();
    });
    // AdditiveBlending multiplies RGB by alpha; keep alpha=1.0 to avoid double-premultiplication dimming the Cosmic Web!
    // HDR calibration: suppress overlapping Voronoi haze so voids remain deep black while supercluster cores & quasars gleam.
    const hdrWebCalm = mix(float(1.0), float(0.74), hdrActiveNode);
    const isQuasar = smoothstep(4.2, 4.8, vMorph);
    const coreSparkle = smoothstep(0.58, 0.96, psf).mul(mix(float(0.55), float(1.45), isQuasar));
    const hdrPeakGain = float(1.0).add(coreSparkle.mul(hdrActiveNode));
    return vec4(col.mul(psf).mul(vAlpha).mul(0.62).mul(hdrWebCalm).mul(hdrPeakGain), 1.0);
  })();

  const mat = new PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: false,
  }) as ProcGalMaterial;
  mat.alphaToCoverage = false;
  mat.positionNode = aPos;
  mat.sizeNode = sizeNode;
  mat.colorNode = colorNode;
  mat.uniforms = {
    uOpacity: uOpacity as unknown as { value: number },
    uFadeStartRender: uFadeStartRender as unknown as { value: number },
    uFadeEndRender: uFadeEndRender as unknown as { value: number },
  };
  return mat;
}

export class ProceduralUniverseGalaxiesController implements ISimulationSubsystem {
  readonly name = 'proceduralUniverseGalaxies';

  private readonly group: THREE.Group;
  private readonly tierMaterials: [ProcGalMaterial, ProcGalMaterial];
  private readonly tierCaches: [
    Map<string, ProceduralGalaxySector>,
    Map<string, ProceduralGalaxySector>,
  ] = [new Map(), new Map()];

  private frameCounter = 0;
  private lastCamDistMly = 0;
  private lastLocalEnv = 'Local Group';
  private lastGalaxiesVisible = 0;

  private readonly tempInvQuat = new THREE.Quaternion();
  private readonly tempCamLocalMpc = new THREE.Vector3();
  private readonly pickMat = new THREE.Matrix4();

  constructor(rootScene: THREE.Scene) {
    this.group = new THREE.Group();
    this.group.name = 'ProceduralUniverseGalaxiesGroup';
    this.group.visible = false;
    rootScene.add(this.group);

    this.tierMaterials = [
      createProceduralGalaxyMaterial(UNIVERSE_TIERS[0]),
      createProceduralGalaxyMaterial(UNIVERSE_TIERS[1]),
    ];
  }

  /** Immediately disposes and frees all cached procedural galaxy sectors when toggled OFF. */
  clearAllSectors(): void {
    for (const cache of this.tierCaches) {
      for (const sec of cache.values()) {
        this.group.remove(sec.points);
        sec.points.geometry.dispose();
      }
      cache.clear();
    }
    this.group.visible = false;
    this.lastGalaxiesVisible = 0;
  }

  update(ctx: FrameUpdateContext): void {
    this.frameCounter++;
    const enabled = config.showExtragalactic && config.enableProceduralGalaxies !== false;
    const virtualCam = ctx.virtualCamPos;

    if (!enabled) {
      if (this.group.visible || this.tierCaches[0].size > 0 || this.tierCaches[1].size > 0) {
        this.clearAllSectors();
      }
      return;
    }

    if (!virtualCam) return;

    const camDistLy = virtualCam.length() / SCENE_PER_LY;
    const camDistMly = camDistLy / 1_000_000;
    this.lastCamDistMly = camDistMly;

    // 0 bytes / 0 ms inside Solar System & Milky Way (< 0.8 Mly)
    if (camDistMly < MIN_ACTIVATE_MLY) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastGalaxiesVisible = 0;
        this.lastLocalEnv = 'Local Group';
      }
      return;
    }

    // Recover camera Mpc in Equatorial swizzled frame
    const camWorldMpcX = virtualCam.x / SCENE_PER_MPC;
    const camWorldMpcY = virtualCam.y / SCENE_PER_MPC;
    const camWorldMpcZ = virtualCam.z / SCENE_PER_MPC;
    const uRot = ctx.universeRotation;

    if (uRot) {
      this.group.rotation.copy(uRot);
      this.tempInvQuat.setFromEuler(uRot).invert();
      this.tempCamLocalMpc.set(camWorldMpcX, camWorldMpcY, camWorldMpcZ).applyQuaternion(this.tempInvQuat);
    } else {
      this.group.rotation.set(0, 0, 0);
      this.tempCamLocalMpc.set(camWorldMpcX, camWorldMpcY, camWorldMpcZ);
    }

    const camMpcX = this.tempCamLocalMpc.x;
    const camMpcY = this.tempCamLocalMpc.y;
    const camMpcZ = this.tempCamLocalMpc.z;
    const camDistMpc = Math.hypot(camMpcX, camMpcY, camMpcZ);

    if (camDistMpc > COSMIC_HORIZON_MPC * 1.15) {
      this.group.visible = false;
      return;
    }

    this.group.visible = true;
    const entryFade = Math.max(0, Math.min(1, (camDistMly - MIN_ACTIVATE_MLY) / 4.5));
    this.tierMaterials[0].uniforms.uOpacity.value = 0.78 * entryFade;
    this.tierMaterials[1].uniforms.uOpacity.value = 0.72 * entryFade;

    // Exact Float64 camera-relative position update for every visible Mpc sector
    for (let t = 0; t < 2; t++) {
      for (const sec of this.tierCaches[t].values()) {
        if (sec.points.visible) {
          sec.points.position.set(
            (sec.centerMpcX - camMpcX) * MPC_TO_RENDER,
            (sec.centerMpcY - camMpcY) * MPC_TO_RENDER,
            (sec.centerMpcZ - camMpcZ) * MPC_TO_RENDER
          );
        }
      }
    }

    // Budgeted sector generation & LRU eviction every 5 frames (max 2 sectors/pass -> < 1.2ms)
    if (this.frameCounter % 5 === 0) {
      const localWeb = evaluateCosmicWebDensity(camMpcX, camMpcY, camMpcZ);
      this.lastLocalEnv = localWeb.envLabel;

      let budgetLeft = 2;
      let totalVis = 0;

      for (const cfg of UNIVERSE_TIERS) {
        const cache = this.tierCaches[cfg.tier];
        const mat = this.tierMaterials[cfg.tier];
        const cx = Math.floor(camMpcX / cfg.cellSizeMpc);
        const cy = Math.floor(camMpcY / cfg.cellSizeMpc);
        const cz = Math.floor(camMpcZ / cfg.cellSizeMpc);

        const activeKeys = new Set<string>();
        const missing: Array<{ ix: number; iy: number; iz: number; dist2: number; key: string }> =
          [];

        const r = cfg.gridRadius;
        for (let dx = -r; dx <= r; dx++) {
          for (let dy = -r; dy <= r; dy++) {
            for (let dz = -r; dz <= r; dz++) {
              const ix = cx + dx;
              const iy = cy + dy;
              const iz = cz + dz;
              const key = `${cfg.tier}:${ix},${iy},${iz}`;
              activeKeys.add(key);

              const existing = cache.get(key);
              if (existing) {
                existing.lastUsedFrame = this.frameCounter;
                existing.points.visible = existing.count > 0;
                existing.points.position.set(
                  (existing.centerMpcX - camMpcX) * MPC_TO_RENDER,
                  (existing.centerMpcY - camMpcY) * MPC_TO_RENDER,
                  (existing.centerMpcZ - camMpcZ) * MPC_TO_RENDER
                );
                totalVis += existing.count;
              } else {
                missing.push({ ix, iy, iz, dist2: dx * dx + dy * dy + dz * dz, key });
              }
            }
          }
        }

        if (missing.length > 0 && budgetLeft > 0) {
          missing.sort((a, b) => a.dist2 - b.dist2);
          for (let i = 0; i < missing.length && budgetLeft > 0; i++) {
            const m = missing[i];
            const sec = this.buildSector(cfg, m.ix, m.iy, m.iz, m.key, mat, camMpcX, camMpcY, camMpcZ);
            cache.set(m.key, sec);
            totalVis += sec.count;
            budgetLeft--;
          }
        }

        for (const [k, sec] of cache.entries()) {
          if (!activeKeys.has(k)) {
            sec.points.visible = false;
          }
        }
        this.evictLru(cache, cfg.maxLruCells);
      }

      this.lastGalaxiesVisible = totalVis;
    }
  }

  private buildSector(
    cfg: UniverseTierConfig,
    ix: number,
    iy: number,
    iz: number,
    key: string,
    mat: ProcGalMaterial,
    camMpcX: number,
    camMpcY: number,
    camMpcZ: number
  ): ProceduralGalaxySector {
    const centerMpcX = (ix + 0.5) * cfg.cellSizeMpc;
    const centerMpcY = (iy + 0.5) * cfg.cellSizeMpc;
    const centerMpcZ = (iz + 0.5) * cfg.cellSizeMpc;
    const half = cfg.cellSizeMpc * 0.5;

    // Sample a 2x2x2 sub-grid of the Voronoi web inside this sector so filaments curve organically across cells!
    const subSamples: Array<{ ox: number; oy: number; oz: number; web: CosmicWebSample }> = [];
    let avgDensity = 0;
    const q = half * 0.5;
    for (const sx of [-q, q]) {
      for (const sy of [-q, q]) {
        for (const sz of [-q, q]) {
          const w = evaluateCosmicWebDensity(centerMpcX + sx, centerMpcY + sy, centerMpcZ + sz);
          subSamples.push({ ox: sx, oy: sy, oz: sz, web: w });
          avgDensity += w.density;
        }
      }
    }
    avgDensity /= 8;

    const targetCount =
      avgDensity < 0.015
        ? 0
        : Math.min(cfg.maxGalaxiesPerCell, Math.round(avgDensity * cfg.baseGalaxiesAtUnitDensity));

    const rng = createUniverseRng(hashMpcCoords(cfg.tier, ix, iy, iz));

    const positions = new Float32Array(targetCount * 3);
    const colors = new Float32Array(targetCount * 3);
    const sizes = new Float32Array(targetCount);
    const morphs = new Float32Array(targetCount);
    const lums = new Float32Array(targetCount);

    const keepCloseMeta = cfg.tier === 0 && targetCount > 0;
    const relMpcXYZ = keepCloseMeta ? new Float32Array(targetCount * 3) : undefined;
    const morphBytes = keepCloseMeta ? new Uint8Array(targetCount) : undefined;
    const incArr = keepCloseMeta ? new Float32Array(targetCount) : undefined;
    const paArr = keepCloseMeta ? new Float32Array(targetCount) : undefined;
    const absArr = keepCloseMeta ? new Float32Array(targetCount) : undefined;
    const hubbles: string[] | undefined = keepCloseMeta ? [] : undefined;

    // Rejection-sample galaxy positions against the true 3D Voronoi Cosmic Web!
    let actual = 0;
    const maxAttempts = targetCount * 6;
    for (let attempt = 0; attempt < maxAttempts && actual < targetCount; attempt++) {
      const rx = (rng() * 2 - 1) * half;
      const ry = (rng() * 2 - 1) * half;
      const rz = (rng() * 2 - 1) * half;
      const gx = centerMpcX + rx;
      const gy = centerMpcY + ry;
      const gz = centerMpcZ + rz;

      const web = evaluateCosmicWebDensity(gx, gy, gz);
      if (web.density <= 0.015) continue;
      // Super-linear density concentration carves deep, realistic cosmic voids and crisp glowing filaments!
      const keepProb = Math.min(1, Math.pow(web.density * 0.44, 1.9));
      if (rng() > keepProb) continue;

      const distMpc = Math.hypot(gx, gy, gz);
      const spec = sampleProceduralGalaxy(rng, web, distMpc, cfg.brightOnly);
      const [r, g, b] = galaxyMorphColorRGB(spec.morphCode, spec.colorIdx);

      const i3 = actual * 3;
      positions[i3] = rx * MPC_TO_RENDER;
      positions[i3 + 1] = ry * MPC_TO_RENDER;
      positions[i3 + 2] = rz * MPC_TO_RENDER;
      colors[i3] = r;
      colors[i3 + 1] = g;
      colors[i3 + 2] = b;
      sizes[actual] = spec.sizeKpc * (0.85 + 0.55 * web.clusterNode + 0.25 * web.filament);
      morphs[actual] = spec.morphCode;
      const webLumBoost = 0.28 + 0.52 * web.filament + 0.65 * web.clusterNode;
      lums[actual] = Math.max(0.1, Math.min(1.3, ((-spec.absMag - 15.0) / 8.0) * webLumBoost));

      if (keepCloseMeta && relMpcXYZ && morphBytes && incArr && paArr && absArr && hubbles) {
        relMpcXYZ[i3] = rx;
        relMpcXYZ[i3 + 1] = ry;
        relMpcXYZ[i3 + 2] = rz;
        morphBytes[actual] = spec.morphCode;
        incArr[actual] = spec.incDeg;
        paArr[actual] = spec.paDeg;
        absArr[actual] = spec.absMag;
        hubbles.push(spec.hubble);
      }

      actual++;
    }

    const geo = createSpriteQuadGeometry();
    const posBuf = actual > 0 ? positions.subarray(0, actual * 3) : new Float32Array(3);
    const colBuf = actual > 0 ? colors.subarray(0, actual * 3) : new Float32Array(3);
    const szBuf = actual > 0 ? sizes.subarray(0, actual) : new Float32Array(1);
    const mpBuf = actual > 0 ? morphs.subarray(0, actual) : new Float32Array(1);
    const lmBuf = actual > 0 ? lums.subarray(0, actual) : new Float32Array(1);
    geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(posBuf, 3));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colBuf, 3));
    geo.setAttribute('aSizeKpc', new THREE.InstancedBufferAttribute(szBuf, 1));
    geo.setAttribute('aMorph', new THREE.InstancedBufferAttribute(mpBuf, 1));
    geo.setAttribute('aLum', new THREE.InstancedBufferAttribute(lmBuf, 1));

    const points = new THREE.Sprite(mat as unknown as THREE.SpriteMaterial);
    points.geometry = geo;
    points.count = actual;
    points.name = `ProcUniverseSector_${key}`;
    points.frustumCulled = false;
    points.visible = actual > 0;
    points.position.set(
      (centerMpcX - camMpcX) * MPC_TO_RENDER,
      (centerMpcY - camMpcY) * MPC_TO_RENDER,
      (centerMpcZ - camMpcZ) * MPC_TO_RENDER
    );
    this.group.add(points);

    return {
      key,
      tier: cfg.tier,
      ix,
      iy,
      iz,
      centerMpcX,
      centerMpcY,
      centerMpcZ,
      relMpcXYZ: relMpcXYZ?.subarray(0, actual * 3),
      sizeKpc: keepCloseMeta ? sizes.subarray(0, actual) : undefined,
      morphs: morphBytes?.subarray(0, actual),
      incDeg: incArr?.subarray(0, actual),
      paDeg: paArr?.subarray(0, actual),
      absMags: absArr?.subarray(0, actual),
      hubbles,
      points,
      count: actual,
      lastUsedFrame: this.frameCounter,
    };
  }

  private evictLru(cache: Map<string, ProceduralGalaxySector>, maxEntries: number): void {
    while (cache.size > maxEntries) {
      let oldestKey: string | null = null;
      let oldestFrame = Infinity;
      for (const [k, s] of cache.entries()) {
        if (s.lastUsedFrame < oldestFrame) {
          oldestFrame = s.lastUsedFrame;
          oldestKey = k;
        }
      }
      if (!oldestKey) break;
      const victim = cache.get(oldestKey);
      if (victim) {
        this.group.remove(victim.points);
        victim.points.geometry.dispose();
      }
      cache.delete(oldestKey);
    }
  }

  /**
   * Finds the closest procedural galaxy within `maxDistMpc` of the camera (in Equatorial swizzled Mpc)
   * so `galaxyCloseup3D.ts` can materialize it seamlessly in full 3D volumetric detail + interior stars!
   */
  findNearestProceduralGalaxy(
    camMpcX: number,
    camMpcY: number,
    camMpcZ: number,
    maxDistMpc = 1.6
  ): NamedGalaxyRecord | null {
    if (!this.group.visible || config.enableProceduralGalaxies === false) return null;
    const maxSq = maxDistMpc * maxDistMpc;
    let bestSq = maxSq;
    let bestSec: ProceduralGalaxySector | null = null;
    let bestIdx = -1;

    for (const sec of this.tierCaches[0].values()) {
      if (!sec.points.visible || !sec.relMpcXYZ) continue;
      const sdx = sec.centerMpcX - camMpcX;
      const sdy = sec.centerMpcY - camMpcY;
      const sdz = sec.centerMpcZ - camMpcZ;
      if (sdx * sdx + sdy * sdy + sdz * sdz > 62 * 62) continue;

      const rel = sec.relMpcXYZ;
      for (let i = 0; i < sec.count; i++) {
        const i3 = i * 3;
        const dx = sec.centerMpcX + rel[i3] - camMpcX;
        const dy = sec.centerMpcY + rel[i3 + 1] - camMpcY;
        const dz = sec.centerMpcZ + rel[i3 + 2] - camMpcZ;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestSq) {
          bestSq = d2;
          bestSec = sec;
          bestIdx = i;
        }
      }
    }

    if (
      !bestSec ||
      bestIdx < 0 ||
      !bestSec.relMpcXYZ ||
      !bestSec.sizeKpc ||
      !bestSec.morphs ||
      !bestSec.incDeg ||
      !bestSec.paDeg ||
      !bestSec.absMags ||
      !bestSec.hubbles
    ) {
      return null;
    }

    const i3 = bestIdx * 3;
    const gx = bestSec.centerMpcX + bestSec.relMpcXYZ[i3];
    const gy = bestSec.centerMpcY + bestSec.relMpcXYZ[i3 + 1];
    const gz = bestSec.centerMpcZ + bestSec.relMpcXYZ[i3 + 2];
    const distMpc = Math.max(0.1, Math.hypot(gx, gy, gz));
    // Un-swizzle White Rabbit Equatorial Mpc (X=eqX, Y=eqZ, Z=-eqY) -> (RA, Dec)
    const eqX = gx;
    const eqY = -gz;
    const eqZ = gy;
    let ra = Math.atan2(eqY, eqX) * RAD2DEG;
    if (ra < 0) ra += 360;
    const dec = Math.asin(Math.max(-1, Math.min(1, eqZ / distMpc))) * RAD2DEG;

    const morphCode = bestSec.morphs[bestIdx];
    const name = formatProceduralGalaxyName(
      bestSec.tier,
      bestSec.ix,
      bestSec.iy,
      bestSec.iz,
      bestIdx,
      morphCode
    );
    const appMag = bestSec.absMags[bestIdx] + 5 * Math.log10(distMpc * 1e5);

    return {
      id: name.toLowerCase(),
      name,
      hubble: bestSec.hubbles[bestIdx] || 'Sb',
      morphCode,
      ra,
      dec,
      distMly: distMpc * MPC_TO_MLY,
      diamKly: bestSec.sizeKpc[bestIdx] * MPC_TO_MLY,
      incDeg: bestSec.incDeg[bestIdx],
      paDeg: bestSec.paDeg[bestIdx],
      mag: Number(appMag.toFixed(1)),
    };
  }

  /**
   * Fast screen-space picker over visible Tier-0 procedural Voronoi cosmic-web galaxies (<0.3ms).
   */
  pickGalaxyAtScreen(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    maxPx = 20
  ): { record: NamedGalaxyRecord; mpc: [number, number, number]; screenDistPx: number } | null {
    if (!this.group.visible || config.enableProceduralGalaxies === false) return null;
    if (typeof window === 'undefined') return null;

    this.group.updateMatrixWorld(false);
    const halfW = window.innerWidth * 0.5;
    const halfH = window.innerHeight * 0.5;
    const maxPxSq = maxPx * maxPx;

    let bestScore = Infinity;
    let bestPxDist = maxPx;
    let bestSec: ProceduralGalaxySector | null = null;
    let bestIdx = -1;

    for (const sec of this.tierCaches[0].values()) {
      if (!sec.points.visible || !sec.relMpcXYZ) continue;
      sec.points.updateMatrixWorld(false);
      this.pickMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      this.pickMat.multiply(sec.points.matrixWorld);
      const e = this.pickMat.elements;
      const e0 = e[0], e1 = e[1], e3 = e[3];
      const e4 = e[4], e5 = e[5], e7 = e[7];
      const e8 = e[8], e9 = e[9], e11 = e[11];
      const e12 = e[12], e13 = e[13], e15 = e[15];

      const rel = sec.relMpcXYZ;
      const count = sec.count;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const x = rel[i3];
        const y = rel[i3 + 1];
        const z = rel[i3 + 2];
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

        const score = Math.sqrt(d2) + Math.log10(1.0 + w * 0.001) * 2.0;
        if (score < bestScore) {
          bestScore = score;
          bestPxDist = Math.sqrt(d2);
          bestSec = sec;
          bestIdx = i;
        }
      }
    }

    if (
      !bestSec ||
      bestIdx < 0 ||
      !bestSec.relMpcXYZ ||
      !bestSec.sizeKpc ||
      !bestSec.morphs ||
      !bestSec.incDeg ||
      !bestSec.paDeg ||
      !bestSec.absMags ||
      !bestSec.hubbles
    ) {
      return null;
    }

    const i3 = bestIdx * 3;
    const gx = bestSec.centerMpcX + bestSec.relMpcXYZ[i3];
    const gy = bestSec.centerMpcY + bestSec.relMpcXYZ[i3 + 1];
    const gz = bestSec.centerMpcZ + bestSec.relMpcXYZ[i3 + 2];
    const distMpc = Math.max(0.1, Math.hypot(gx, gy, gz));
    const eqX = gx;
    const eqY = -gz;
    const eqZ = gy;
    let ra = Math.atan2(eqY, eqX) * RAD2DEG;
    if (ra < 0) ra += 360;
    const dec = Math.asin(Math.max(-1, Math.min(1, eqZ / distMpc))) * RAD2DEG;
    const morphCode = bestSec.morphs[bestIdx];
    const name = formatProceduralGalaxyName(
      bestSec.tier,
      bestSec.ix,
      bestSec.iy,
      bestSec.iz,
      bestIdx,
      morphCode
    );
    const appMag = bestSec.absMags[bestIdx] + 5 * Math.log10(distMpc * 1e5);

    return {
      record: {
        id: name.toLowerCase(),
        name,
        hubble: bestSec.hubbles[bestIdx] || 'Sb',
        morphCode,
        ra,
        dec,
        distMly: distMpc * MPC_TO_MLY,
        diamKly: bestSec.sizeKpc[bestIdx] * MPC_TO_MLY,
        incDeg: bestSec.incDeg[bestIdx],
        paDeg: bestSec.paDeg[bestIdx],
        mag: Number(appMag.toFixed(1)),
      },
      mpc: [gx, gy, gz],
      screenDistPx: bestPxDist,
    };
  }

  getTelemetry(): ProceduralUniverseTelemetry {
    return {
      enabled: config.enableProceduralGalaxies !== false,
      active: this.group.visible,
      camDistMly: Number(this.lastCamDistMly.toFixed(2)),
      localEnv: this.lastLocalEnv,
      sectorsLoaded: this.tierCaches[0].size + this.tierCaches[1].size,
      galaxiesVisible: this.lastGalaxiesVisible,
    };
  }

  dispose(): void {
    this.clearAllSectors();
    this.tierMaterials[0].dispose();
    this.tierMaterials[1].dispose();
    this.group.parent?.remove(this.group);
  }
}

let activeProceduralUniverseInstance: ProceduralUniverseGalaxiesController | null = null;

export function setActiveProceduralUniverseGalaxies(
  ctrl: ProceduralUniverseGalaxiesController | null
): void {
  activeProceduralUniverseInstance = ctrl;
}

export function getActiveProceduralUniverseGalaxies(): ProceduralUniverseGalaxiesController | null {
  return activeProceduralUniverseInstance;
}
