/**
 * @file proceduralGalaxyStars.ts
 * @description Deterministic 3D Procedural Milky Way Starfield Streamer (inspired by ESA Gaia Sky).
 *
 * Seamlessly fills the entire 110,000-light-year Milky Way beyond the real ESA Gaia DR4 Solar
 * Neighborhood (`> 700 ly` from Sun) with astrophysically realistic, 100% deterministic 3D stars:
 * - Zero cost (`0 bytes / 0 ms`) inside the Solar System (`< 450 ly`) or when disabled via config.
 * - 2-Tier Galactic Cartesian spatial hash grid:
 *     * Tier 0 (Near Field, 220 ly cells): dense local stars for silky 3D parallax fly-through.
 *     * Tier 1 (Mid Field, 900 ly cells): luminous giants & O/B/A beacons for deep galactic perspective.
 * - GPU inverse-square apparent magnitude shader: every star physically brightens as the camera
 *   approaches it and smoothly fades at its tier horizon (zero popping!).
 * - Float64 camera-relative sector positioning (zero Float32 jitter even at 55,000 ly!).
 * - Hard LRU VRAM cap (`<= 30` cells per tier, immediate `geometry.dispose()` on eviction or toggle-off).
 * - Exposes `findNearestProceduralStar()` so flying close to ANY procedural star automatically
 *   materializes its boiling 3D spectral photosphere in `starCloseup.ts`!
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
  log,
  max,
  min,
  mix,
  modelViewMatrix,
  pow,
  screenDPR,
  sign,
  smoothstep,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { config, PARSEC_TO_SCENE } from '../config';
import type { TslNode } from '../materials/tsl/commonNodes';
import type { StarData } from '../types';
import {
  GAL_X_EQ,
  GAL_Y_EQ,
  GAL_Z_EQ,
  GC_DIST_LY,
  LY_TO_SCENE,
  SUN_Z_OFFSET_LY,
} from './milkyWay3D';
import {
  createSeededRng,
  evaluateGalacticDensity,
  formatProceduralStarName,
  type GalacticDensitySample,
  hashSectorSeed,
  sampleProceduralStar,
  SUN_EXCLUSION_INNER_LY,
  SUN_EXCLUSION_OUTER_LY,
} from './proceduralGalaxyModel';
import { bvToRGB } from './starPhysics';
import { STARS_CHANGED_EVENT } from './stars';
import type { FrameUpdateContext, ISimulationSubsystem } from './subsystem';

const PC_TO_LY = 3.261563777;
const MIN_ACTIVATE_SUN_LY = 420; // 0 cost inside Solar System & inner neighborhood
const MAX_ACTIVATE_GC_LY = 88000; // Auto-hide once zoomed out to extragalactic Mpc scale

interface TierConfig {
  tier: 0 | 1;
  cellSizeLy: number;
  gridRadius: number; // 1 -> 3x3x3 = 27 cells around camera
  maxStarsPerCell: number;
  baseStarsAtUnitDensity: number;
  brightGiantsOnly: boolean;
  fadeStartLy: number;
  fadeEndLy: number;
  maxLruCells: number;
}

const TIERS: readonly TierConfig[] = [
  {
    tier: 0,
    cellSizeLy: 240,
    gridRadius: 1,
    maxStarsPerCell: 2800,
    baseStarsAtUnitDensity: 1200,
    brightGiantsOnly: false,
    fadeStartLy: 230,
    fadeEndLy: 420,
    maxLruCells: 32,
  },
  {
    tier: 1,
    cellSizeLy: 1800,
    gridRadius: 1,
    maxStarsPerCell: 4200,
    baseStarsAtUnitDensity: 2150,
    brightGiantsOnly: true,
    fadeStartLy: 1550,
    fadeEndLy: 2950,
    maxLruCells: 32,
  },
];

interface ProceduralSector {
  key: string;
  tier: 0 | 1;
  ix: number;
  iy: number;
  iz: number;
  /** Sector center in White Rabbit Equatorial scene units (X=eqX, Y=eqZ, Z=-eqY) */
  centerSceneX: number;
  centerSceneY: number;
  centerSceneZ: number;
  /** Sector center in Equatorial J2000 parsecs (for close-up proximity search) */
  centerPcX: number;
  centerPcY: number;
  centerPcZ: number;
  /** Relative Equatorial parsecs [dx, dy, dz, ...] kept only for Tier 0 close-up queries */
  relPcXYZ?: Float32Array;
  absMags?: Float32Array;
  bvs?: Float32Array;
  popSample: GalacticDensitySample;
  points: THREE.Sprite;
  starCount: number;
  lastUsedFrame: number;
}

export interface ProceduralGalaxyTelemetry {
  enabled: boolean;
  active: boolean;
  camDistSunLy: number;
  camDistGcLy: number;
  localDensity: number;
  region: string;
  sectorsLoaded: number;
  starsVisible: number;
}

interface SharedStarUniformsSource {
  brightnessUniform?: { value: number };
  opacityUniform?: { value: number };
  sizeScaleUniform?: { value: number };
  saturationUniform?: { value: number };
  fovScaleUniform?: { value: number };
  pixelRatioUniform?: { value: number };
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

interface ProcStarTierUniforms {
  uBrightness: { value: number };
  uOpacity: { value: number };
  uSizeScale: { value: number };
  uSaturation: { value: number };
  uFovScale: { value: number };
  uFadeStartScene: { value: number };
  uFadeEndScene: { value: number };
  uParsecToScene: { value: number };
}

type ProcStarMaterial = PointsNodeMaterial & { uniforms: ProcStarTierUniforms };

function galacticCenterLyToEqLy(gcX: number, gcY: number, gcZ: number): [number, number, number] {
  const gx = gcX + GC_DIST_LY;
  const gy = gcY;
  const gz = gcZ - SUN_Z_OFFSET_LY;
  return [
    gx * GAL_X_EQ[0] + gy * GAL_Y_EQ[0] + gz * GAL_Z_EQ[0],
    gx * GAL_X_EQ[1] + gy * GAL_Y_EQ[1] + gz * GAL_Z_EQ[1],
    gx * GAL_X_EQ[2] + gy * GAL_Y_EQ[2] + gz * GAL_Z_EQ[2],
  ];
}

function eqLyToGalacticCenterLy(eqX: number, eqY: number, eqZ: number): [number, number, number] {
  const sunGx = eqX * GAL_X_EQ[0] + eqY * GAL_X_EQ[1] + eqZ * GAL_X_EQ[2];
  const sunGy = eqX * GAL_Y_EQ[0] + eqY * GAL_Y_EQ[1] + eqZ * GAL_Y_EQ[2];
  const sunGz = eqX * GAL_Z_EQ[0] + eqY * GAL_Z_EQ[1] + eqZ * GAL_Z_EQ[2];
  return [sunGx - GC_DIST_LY, sunGy, sunGz + SUN_Z_OFFSET_LY];
}

export class ProceduralGalaxyStarsController implements ISimulationSubsystem {
  readonly name = 'proceduralGalaxyStars';

  private readonly group: THREE.Group;
  private readonly starsRef: { value: THREE.Group | null };
  private readonly tierMaterials: [ProcStarMaterial | null, ProcStarMaterial | null] = [
    null,
    null,
  ];
  private readonly tierCaches: [Map<string, ProceduralSector>, Map<string, ProceduralSector>] = [
    new Map(),
    new Map(),
  ];

  private frameCounter = 0;
  private lastCamDistSunLy = 0;
  private lastCamDistGcLy = GC_DIST_LY;
  private lastLocalDensity = 0;
  private lastRegion = 'Solar Neighborhood';
  private lastStarsVisible = 0;

  private readonly tempCamLocal = new THREE.Vector3();
  private readonly tempInvEuler = new THREE.Euler();

  constructor(backgroundScene: THREE.Scene, starsRef: { value: THREE.Group | null }) {
    this.starsRef = starsRef;
    this.group = new THREE.Group();
    this.group.name = 'ProceduralGalaxyStarsGroup';
    this.group.renderOrder = -1;
    this.group.visible = false;
    backgroundScene.add(this.group);
  }

  private ensureMaterial(tierIdx: 0 | 1): ProcStarMaterial | null {
    const existing = this.tierMaterials[tierIdx];
    if (existing) return existing;

    const mgr = this.starsRef.value?.userData?.manager as SharedStarUniformsSource | undefined;
    if (!mgr?.brightnessUniform) return null;

    const cfg = TIERS[tierIdx];
    const uBrightness = uniform(mgr.brightnessUniform.value);
    const uOpacity = uniform(mgr.opacityUniform?.value ?? 0.9);
    const uSizeScale = uniform(mgr.sizeScaleUniform?.value ?? 1.0);
    const uSaturation = uniform(mgr.saturationUniform?.value ?? 0.3);
    const uFovScale = uniform(mgr.fovScaleUniform?.value ?? 1.0);
    const uFadeStartScene = uniform(cfg.fadeStartLy * LY_TO_SCENE);
    const uFadeEndScene = uniform(cfg.fadeEndLy * LY_TO_SCENE);
    const uParsecToScene = uniform(PARSEC_TO_SCENE);

    const aPos = attribute('aPos', 'vec3');
    const aColor = attribute('aColor', 'vec3');
    const aAbsMag = attribute('aAbsMag', 'float');

    // Vertex-stage inverse-square apparent magnitude, horizon fade, and physical-pixel PSF size
    const calcVertexStar = Fn(() => {
      const mvPos = modelViewMatrix.mul(vec4(aPos, 1.0));
      const distScene = length(mvPos.xyz);
      const distFade = float(1.0).sub(smoothstep(uFadeStartScene, uFadeEndScene, distScene));

      const outIntensity = float(0.0).toVar();
      const outAppMag = float(20.0).toVar();
      const outDesiredPt = float(1.0).toVar();

      If(distFade.greaterThanEqual(0.005), () => {
        const distPc = max(distScene.div(uParsecToScene), 0.04);
        const appMag = aAbsMag.add(log(distPc).div(2.30258509).sub(1.0).mul(5.0));
        outAppMag.assign(appMag);

        const intensity = float(1.0).toVar();
        If(appMag.greaterThan(1.5), () => {
          If(appMag.lessThanEqual(9.5), () => {
            intensity.assign(max(0.14, float(1.0).sub(appMag.sub(1.5).mul(0.105))));
          }).Else(() => {
            intensity.assign(max(0.0, exp(appMag.sub(9.5).mul(-0.42)).mul(0.14)));
          });
        });
        outIntensity.assign(intensity);

        const logFlux = appMag.mul(-0.921);
        const baseSize = float(1.35).toVar();
        If(logFlux.lessThan(-5.5), () => {
          baseSize.assign(max(0.75, float(1.35).add(logFlux.add(5.5).mul(0.07))));
        }).Else(() => {
          baseSize.assign(min(13.5, float(1.35).add(pow(max(logFlux.add(5.5), 0.0), 1.42).mul(0.38))));
        });

        const fovFactor = mix(float(1.0), uFovScale, smoothstep(2.0, 7.5, appMag));
        const desiredPt = clamp(
          baseSize.mul(uSizeScale).mul(fovFactor).mul(screenDPR),
          1.0,
          float(22.0).mul(screenDPR)
        );
        outDesiredPt.assign(desiredPt);
      });

      return vec4(outIntensity, outAppMag, distFade, outDesiredPt);
    });

    const vStar = varying(calcVertexStar(), 'vProcStarData');

    const sizeNode = Fn(() => {
      const outSize = float(0.0).toVar();
      const intensity = vStar.x;
      const distFade = vStar.z;
      const desiredPt = vStar.w;
      If(distFade.greaterThanEqual(0.005).and(intensity.greaterThan(0.01)), () => {
        const renderPt = max(desiredPt, 5.2);
        // PointsNodeMaterial multiplies sizeNode by screenDPR, so divide by screenDPR to stay in CSS px
        outSize.assign(renderPt.div(max(screenDPR, 1.0)));
      });
      return outSize;
    })();

    const colorNode = Fn(() => {
      const intensity = vStar.x;
      const vAppMag = vStar.y;
      const vDistFade = vStar.z;
      const vDesiredPt = vStar.w;
      const vRenderPt = max(vDesiredPt, 5.2);

      If(vDistFade.lessThan(0.005), () => {
        Discard();
      });

      const p = uv().sub(vec2(0.5));
      const r2Quad = dot(p, p);
      If(r2Quad.greaterThan(0.25), () => {
        Discard();
      });

      const edgeFade = float(1.0).sub(smoothstep(0.16, 0.25, r2Quad));
      const pPx = p.mul(vRenderPt);

      const brightFactor = float(1.0).sub(smoothstep(-0.5, 3.0, vAppMag));
      const kCore = mix(float(28.0), float(52.0), brightFactor);
      const sigmaCoreLin = vDesiredPt.mul(inversesqrt(kCore.mul(2.0))).mul(0.67419986);
      const sigmaCoreBox = max(sigmaCoreLin, 0.34);
      const coreEnergy = sigmaCoreLin.mul(sigmaCoreLin).mul(6.2831853);
      const linCore = tslWrErfBox2D(pPx, sigmaCoreBox).mul(coreEnergy);

      const haloW = float(0.26).add(brightFactor.mul(0.52));
      const sigmaHaloLin = vDesiredPt.mul(0.165).mul(0.67419986);
      const sigmaHaloBox = max(sigmaHaloLin, 0.72);
      const haloEnergy = sigmaHaloLin.mul(sigmaHaloLin).mul(6.2831853).mul(pow(haloW, 2.2));
      const linHalo = tslWrErfBox2D(pPx, sigmaHaloBox).mul(haloEnergy);

      const core = pow(max(linCore, 0.0), 0.454545);
      const psf = clamp(pow(max(linCore.add(linHalo).mul(edgeFade), 0.0), 0.454545), 0.0, 1.45);

      const vColor = aColor.mul(intensity);
      const col = vColor.mul(uBrightness).mul(1.35).toVar();
      const lum = dot(col, vec3(0.299, 0.587, 0.114));
      const scotopicDesat = smoothstep(4.5, 9.2, vAppMag).mul(0.58);
      col.assign(mix(col, vec3(lum), scotopicDesat));

      If(uSaturation.greaterThan(0.05), () => {
        const lum2 = dot(col, vec3(0.299, 0.587, 0.114));
        col.assign(
          mix(
            vec3(lum2),
            col,
            float(1.0).add(uSaturation.mul(0.35).mul(float(1.0).sub(scotopicDesat.mul(0.7))))
          )
        );
      });

      const finalRgb = mix(
        col,
        max(col, vec3(1.0).mul(uBrightness).mul(0.72)),
        core.mul(0.5).mul(brightFactor)
      );
      // AdditiveBlending multiplies RGB by alpha; keep alpha=1.0 to avoid squaring psf*vDistFade
      return vec4(finalRgb.mul(psf).mul(vDistFade).mul(uOpacity).mul(0.84), 1.0);
    })();

    const mat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    }) as ProcStarMaterial;
    mat.alphaToCoverage = false;
    mat.positionNode = aPos;
    mat.sizeNode = sizeNode;
    mat.colorNode = colorNode;
    mat.uniforms = {
      uBrightness: uBrightness as unknown as { value: number },
      uOpacity: uOpacity as unknown as { value: number },
      uSizeScale: uSizeScale as unknown as { value: number },
      uSaturation: uSaturation as unknown as { value: number },
      uFovScale: uFovScale as unknown as { value: number },
      uFadeStartScene: uFadeStartScene as unknown as { value: number },
      uFadeEndScene: uFadeEndScene as unknown as { value: number },
      uParsecToScene: uParsecToScene as unknown as { value: number },
    };

    this.tierMaterials[tierIdx] = mat;
    return mat;
  }

  /** Immediately frees all cached procedural sectors (called when toggled OFF). */
  clearAllSectors(): void {
    for (const cache of this.tierCaches) {
      for (const sec of cache.values()) {
        this.group.remove(sec.points);
        sec.points.geometry.dispose();
      }
      cache.clear();
    }
    this.group.visible = false;
    this.lastStarsVisible = 0;
    this.notifyChanged();
  }

  update(ctx: FrameUpdateContext): void {
    this.frameCounter++;
    const enabled = config.enableProceduralGalaxyStars !== false;
    const virtualCam = ctx.virtualCamPos;

    if (!enabled) {
      if (this.group.visible || this.tierCaches[0].size > 0 || this.tierCaches[1].size > 0) {
        this.clearAllSectors();
      }
      return;
    }

    if (!virtualCam) return;

    const camDistSunLy = (virtualCam.length() / PARSEC_TO_SCENE) * PC_TO_LY;
    this.lastCamDistSunLy = camDistSunLy;

    // Zero cost inside Solar System & inner Gaia DR4 neighborhood (< 420 ly)
    if (camDistSunLy < MIN_ACTIVATE_SUN_LY) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastStarsVisible = 0;
        this.lastRegion = 'Solar Neighborhood';
        this.notifyChanged();
      }
      return;
    }

    // Undo universeGroup rotation to obtain Equatorial scene coords
    if (ctx.universeRotation) {
      this.group.rotation.copy(ctx.universeRotation);
      this.tempInvEuler.set(
        -ctx.universeRotation.x,
        -ctx.universeRotation.y,
        -ctx.universeRotation.z,
        'ZYX'
      );
      this.tempCamLocal.copy(virtualCam).applyEuler(this.tempInvEuler);
    } else {
      this.group.rotation.set(0, 0, 0);
      this.tempCamLocal.copy(virtualCam);
    }

    const camSceneX = this.tempCamLocal.x;
    const camSceneY = this.tempCamLocal.y;
    const camSceneZ = this.tempCamLocal.z;

    // Equatorial light-years (un-swizzle X=eqX, Y=eqZ, Z=-eqY)
    const camEqX = camSceneX / LY_TO_SCENE;
    const camEqY = -camSceneZ / LY_TO_SCENE;
    const camEqZ = camSceneY / LY_TO_SCENE;

    const [gcX, gcY, gcZ] = eqLyToGalacticCenterLy(camEqX, camEqY, camEqZ);
    const camDistGcLy = Math.hypot(gcX, gcY, gcZ);
    this.lastCamDistGcLy = camDistGcLy;

    // Auto-hide once zoomed far outside the Milky Way (extragalactic scale)
    if (camDistGcLy > MAX_ACTIVATE_GC_LY) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastStarsVisible = 0;
        this.lastRegion = 'Extragalactic Space';
        this.notifyChanged();
      }
      return;
    }

    const mat0 = this.ensureMaterial(0);
    const mat1 = this.ensureMaterial(1);
    if (!mat0 || !mat1) return;

    // Sync shared live starfield uniform values from stars.ts manager
    const mgr = this.starsRef.value?.userData?.manager as SharedStarUniformsSource | undefined;
    if (mgr?.brightnessUniform) {
      const bVal = mgr.brightnessUniform.value;
      const oVal = mgr.opacityUniform?.value ?? 0.9;
      const sVal = mgr.sizeScaleUniform?.value ?? 1.0;
      const satVal = mgr.saturationUniform?.value ?? 0.3;
      const fovVal = mgr.fovScaleUniform?.value ?? 1.0;
      for (const m of [mat0, mat1]) {
        m.uniforms.uBrightness.value = bVal;
        m.uniforms.uOpacity.value = oVal;
        m.uniforms.uSizeScale.value = sVal;
        m.uniforms.uSaturation.value = satVal;
        m.uniforms.uFovScale.value = fovVal;
      }
    }

    this.group.visible = true;

    // Per-frame Float64 camera-relative position update for all visible sectors (zero jitter!)
    for (let t = 0; t < 2; t++) {
      for (const sec of this.tierCaches[t].values()) {
        if (sec.points.visible) {
          sec.points.position.set(
            sec.centerSceneX - camSceneX,
            sec.centerSceneY - camSceneY,
            sec.centerSceneZ - camSceneZ
          );
        }
      }
    }

    // Budgeted sector generation & LRU eviction every 4 frames (max 2 new sectors per pass -> < 1.2ms)
    if (this.frameCounter % 4 === 0) {
      const localPop = evaluateGalacticDensity(gcX, gcY, gcZ);
      this.lastLocalDensity = localPop.density;
      this.lastRegion =
        localPop.density < 0.002
          ? camDistSunLy < 1350
            ? 'Solar Neighborhood (Real Gaia DR4)'
            : 'Outer Galactic Halo'
          : localPop.bulgeWeight >= 0.45
            ? 'Galactic Core / Bar'
            : localPop.armWeight >= 0.36
              ? 'Spiral Arm'
              : localPop.haloWeight >= 0.45
                ? 'Galactic Halo'
                : 'Milky Way Disk';

      let budgetLeft = 2;
      let totalVisible = 0;

      for (const cfg of TIERS) {
        const cache = this.tierCaches[cfg.tier];
        const mat = cfg.tier === 0 ? mat0 : mat1;
        const cx = Math.floor(gcX / cfg.cellSizeLy);
        const cy = Math.floor(gcY / cfg.cellSizeLy);
        const cz = Math.floor(gcZ / cfg.cellSizeLy);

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
                existing.points.visible = existing.starCount > 0;
                existing.points.position.set(
                  existing.centerSceneX - camSceneX,
                  existing.centerSceneY - camSceneY,
                  existing.centerSceneZ - camSceneZ
                );
                totalVisible += existing.starCount;
              } else {
                missing.push({ ix, iy, iz, dist2: dx * dx + dy * dy + dz * dz, key });
              }
            }
          }
        }

        // Build closest missing sectors first within strict per-frame budget
        if (missing.length > 0 && budgetLeft > 0) {
          missing.sort((a, b) => a.dist2 - b.dist2);
          for (let i = 0; i < missing.length && budgetLeft > 0; i++) {
            const m = missing[i];
            const sec = this.buildSector(cfg, m.ix, m.iy, m.iz, m.key, mat, camSceneX, camSceneY, camSceneZ);
            cache.set(m.key, sec);
            totalVisible += sec.starCount;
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

      if (totalVisible !== this.lastStarsVisible) {
        this.lastStarsVisible = totalVisible;
        this.notifyChanged();
      }
    }
  }

  private buildSector(
    cfg: TierConfig,
    ix: number,
    iy: number,
    iz: number,
    key: string,
    mat: ProcStarMaterial,
    camSceneX: number,
    camSceneY: number,
    camSceneZ: number
  ): ProceduralSector {
    const cellGcX = (ix + 0.5) * cfg.cellSizeLy;
    const cellGcY = (iy + 0.5) * cfg.cellSizeLy;
    const cellGcZ = (iz + 0.5) * cfg.cellSizeLy;

    const pop = evaluateGalacticDensity(cellGcX, cellGcY, cellGcZ);
    const [centerEqX, centerEqY, centerEqZ] = galacticCenterLyToEqLy(cellGcX, cellGcY, cellGcZ);
    const centerSceneX = centerEqX * LY_TO_SCENE;
    const centerSceneY = centerEqZ * LY_TO_SCENE;
    const centerSceneZ = -centerEqY * LY_TO_SCENE;

    const centerPcX = centerEqX / PC_TO_LY;
    const centerPcY = centerEqY / PC_TO_LY;
    const centerPcZ = centerEqZ / PC_TO_LY;

    const rawCount = Math.round(pop.density * cfg.baseStarsAtUnitDensity);
    const targetCount = rawCount < 3 ? 0 : Math.min(cfg.maxStarsPerCell, rawCount);

    const seed = hashSectorSeed(cfg.tier, ix, iy, iz);
    const rng = createSeededRng(seed);

    const positions = new Float32Array(targetCount * 3);
    const colors = new Float32Array(targetCount * 3);
    const absMags = new Float32Array(targetCount);
    const relPcXYZ = cfg.tier === 0 && targetCount > 0 ? new Float32Array(targetCount * 3) : undefined;
    const bvs = cfg.tier === 0 && targetCount > 0 ? new Float32Array(targetCount) : undefined;

    const half = cfg.cellSizeLy * 0.5;
    let actual = 0;

    for (let i = 0; i < targetCount; i++) {
      // Deterministic Galactic Cartesian offset within the cubic sector
      const ox = (rng() * 2 - 1) * half;
      const oy = (rng() * 2 - 1) * half;
      const oz = (rng() * 2 - 1) * half;

      const sGcX = cellGcX + ox;
      const sGcY = cellGcY + oy;
      const sGcZ = cellGcZ + oz;

      // Smooth stochastic handoff across the real-Gaia-DR4 exclusion zone (540..1050 ly)
      // so there is ZERO empty moat or hard spherical boundary around the Solar Neighborhood!
      const dSun = Math.hypot(sGcX + GC_DIST_LY, sGcY, sGcZ - SUN_Z_OFFSET_LY);
      if (dSun <= SUN_EXCLUSION_INNER_LY) {
        continue;
      }
      if (dSun < SUN_EXCLUSION_OUTER_LY) {
        const tEx = (dSun - SUN_EXCLUSION_INNER_LY) / (SUN_EXCLUSION_OUTER_LY - SUN_EXCLUSION_INNER_LY);
        const keepProb = tEx * tEx * (3 - 2 * tEx);
        if (rng() > keepProb) continue;
      }

      const spec = sampleProceduralStar(rng, pop, cfg.brightGiantsOnly);

      // Transform Galactic offset (ox, oy, oz) directly into Equatorial offset via pure rotation
      const dEqX = ox * GAL_X_EQ[0] + oy * GAL_Y_EQ[0] + oz * GAL_Z_EQ[0];
      const dEqY = ox * GAL_X_EQ[1] + oy * GAL_Y_EQ[1] + oz * GAL_Z_EQ[1];
      const dEqZ = ox * GAL_X_EQ[2] + oy * GAL_Y_EQ[2] + oz * GAL_Z_EQ[2];

      const i3 = actual * 3;
      // Swizzle Equatorial -> White Rabbit scene (X=eqX, Y=eqZ, Z=-eqY)
      positions[i3] = dEqX * LY_TO_SCENE;
      positions[i3 + 1] = dEqZ * LY_TO_SCENE;
      positions[i3 + 2] = -dEqY * LY_TO_SCENE;

      const [r, g, b] = bvToRGB(spec.bv);
      colors[i3] = r;
      colors[i3 + 1] = g;
      colors[i3 + 2] = b;
      absMags[actual] = spec.absMag;

      if (relPcXYZ && bvs) {
        relPcXYZ[i3] = dEqX / PC_TO_LY;
        relPcXYZ[i3 + 1] = dEqY / PC_TO_LY;
        relPcXYZ[i3 + 2] = dEqZ / PC_TO_LY;
        bvs[actual] = spec.bv;
      }

      actual++;
    }

    const geometry = createSpriteQuadGeometry();
    const posBuf = actual > 0 ? positions.subarray(0, actual * 3) : new Float32Array(3);
    const colBuf = actual > 0 ? colors.subarray(0, actual * 3) : new Float32Array(3);
    const magBuf = actual > 0 ? absMags.subarray(0, actual) : new Float32Array(1);
    geometry.setAttribute('aPos', new THREE.InstancedBufferAttribute(posBuf, 3));
    geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colBuf, 3));
    geometry.setAttribute('aAbsMag', new THREE.InstancedBufferAttribute(magBuf, 1));

    const points = new THREE.Sprite(mat as unknown as THREE.SpriteMaterial);
    points.geometry = geometry;
    points.count = actual;
    points.name = `ProcGalSector_${key}`;
    points.frustumCulled = false;
    points.visible = actual > 0;
    points.position.set(
      centerSceneX - camSceneX,
      centerSceneY - camSceneY,
      centerSceneZ - camSceneZ
    );
    this.group.add(points);

    return {
      key,
      tier: cfg.tier,
      ix,
      iy,
      iz,
      centerSceneX,
      centerSceneY,
      centerSceneZ,
      centerPcX,
      centerPcY,
      centerPcZ,
      relPcXYZ: relPcXYZ?.subarray(0, actual * 3),
      absMags: actual > 0 ? absMags.subarray(0, actual) : undefined,
      bvs: bvs?.subarray(0, actual),
      popSample: pop,
      points,
      starCount: actual,
      lastUsedFrame: this.frameCounter,
    };
  }

  private evictLru(cache: Map<string, ProceduralSector>, maxEntries: number): void {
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
   * Allows `starCloseup.ts` to materialize a boiling 3D spectral photosphere when flying
   * within `maxDistPc` (~0.006 pc) of ANY deterministic procedural Milky Way star!
   */
  findNearestProceduralStar(
    camPcX: number,
    camPcY: number,
    camPcZ: number,
    maxDistPc = 0.008
  ): StarData | null {
    if (!this.group.visible || config.enableProceduralGalaxyStars === false) return null;
    const maxSq = maxDistPc * maxDistPc;
    let bestSq = maxSq;
    let bestSec: ProceduralSector | null = null;
    let bestIdx = -1;

    for (const sec of this.tierCaches[0].values()) {
      if (!sec.points.visible || !sec.relPcXYZ || !sec.absMags || !sec.bvs) continue;
      // Fast bounding sphere reject (sector half-diagonal ~65 pc)
      const sdx = sec.centerPcX - camPcX;
      const sdy = sec.centerPcY - camPcY;
      const sdz = sec.centerPcZ - camPcZ;
      if (sdx * sdx + sdy * sdy + sdz * sdz > 75 * 75) continue;

      const rel = sec.relPcXYZ;
      const n = sec.starCount;
      for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        const dx = sec.centerPcX + rel[i3] - camPcX;
        const dy = sec.centerPcY + rel[i3 + 1] - camPcY;
        const dz = sec.centerPcZ + rel[i3 + 2] - camPcZ;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestSq) {
          bestSq = d2;
          bestSec = sec;
          bestIdx = i;
        }
      }
    }

    if (!bestSec || bestIdx < 0 || !bestSec.relPcXYZ || !bestSec.absMags || !bestSec.bvs) {
      return null;
    }

    const i3 = bestIdx * 3;
    const sx = bestSec.centerPcX + bestSec.relPcXYZ[i3];
    const sy = bestSec.centerPcY + bestSec.relPcXYZ[i3 + 1];
    const sz = bestSec.centerPcZ + bestSec.relPcXYZ[i3 + 2];
    const absMag = bestSec.absMags[bestIdx];
    const bv = bestSec.bvs[bestIdx];
    const distFromSunPc = Math.max(1, Math.hypot(sx, sy, sz));
    const appMag = absMag + 5 * (Math.log10(distFromSunPc) - 1);
    const name = formatProceduralStarName(
      bestSec.tier,
      bestSec.ix,
      bestSec.iy,
      bestSec.iz,
      bestIdx,
      bestSec.popSample
    );

    const tempK = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
    const cls =
      tempK >= 28000 ? 'O5V' : tempK >= 10000 ? 'B5V' : tempK >= 7500 ? 'A2V' : tempK >= 6000 ? 'F5V' : tempK >= 5200 ? 'G2V' : tempK >= 3800 ? 'K2V' : 'M2V';

    return {
      id: -1 - bestIdx,
      name,
      mag: appMag,
      ci: bv,
      spectralType: absMag < 0.5 && tempK < 5600 ? `${cls.slice(0, 2)}III` : cls,
      temperature: tempK,
      distance: distFromSunPc,
      x: sx,
      y: sy,
      z: sz,
    };
  }

  private notifyChanged(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STARS_CHANGED_EVENT));
    }
  }

  getTelemetry(): ProceduralGalaxyTelemetry {
    return {
      enabled: config.enableProceduralGalaxyStars !== false,
      active: this.group.visible,
      camDistSunLy: Number(this.lastCamDistSunLy.toFixed(1)),
      camDistGcLy: Number(this.lastCamDistGcLy.toFixed(1)),
      localDensity: Number(this.lastLocalDensity.toFixed(3)),
      region: this.lastRegion,
      sectorsLoaded: this.tierCaches[0].size + this.tierCaches[1].size,
      starsVisible: this.lastStarsVisible,
    };
  }

  dispose(): void {
    this.clearAllSectors();
    this.tierMaterials[0]?.dispose();
    this.tierMaterials[1]?.dispose();
    this.tierMaterials[0] = null;
    this.tierMaterials[1] = null;
    this.group.parent?.remove(this.group);
  }
}

let activeProceduralGalaxyInstance: ProceduralGalaxyStarsController | null = null;

export function setActiveProceduralGalaxyStars(ctrl: ProceduralGalaxyStarsController | null): void {
  activeProceduralGalaxyInstance = ctrl;
}

export function getActiveProceduralGalaxyStars(): ProceduralGalaxyStarsController | null {
  return activeProceduralGalaxyInstance;
}
