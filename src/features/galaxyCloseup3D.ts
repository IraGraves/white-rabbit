/**
 * @file galaxyCloseup3D.ts
 * @description Automatic 3D Volumetric Galaxy Close-Up Renderer for ~6,000+ named NGC/IC/Messier
 * galaxies (`public/assets/data/galaxies_named.json`).
 *
 * When a user searches and flies to ANY named galaxy (e.g. NGC 1300, NGC 4565, M51, M101, M106,
 * NGC 891, Antennae, Stephan's Quintet, Fornax A, etc.), `GalaxyCloseup3D` dynamically renders a
 * true 3D inclined volumetric galaxy matching its REAL Hubble morphology:
 * - Spiral (`0`) & Barred Spiral (`1`): golden central bulge/bar + logarithmic spiral star-forming arms
 *   + pink H-II starburst knots + dark equatorial dust lane!
 * - Elliptical (`2`) & Lenticular (`3`): luminous golden triaxial Population-II halo + subtle S0 disk!
 * - Irregular / Starburst (`4`): clumpy luminous cyan-blue starburst clouds + H-alpha regions!
 *
 * Uses exact `MPC_TO_RENDER = 1000` Float64 camera-relative coordinates (0 GPU/CPU cost when idle).
 */

import * as THREE from 'three';
import { MeshBasicNodeMaterial, PointsNodeMaterial } from 'three/webgpu';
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
  normalize,
  normalView,
  positionViewDirection,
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
import {
  GalaxyMorphCode,
  galaxyMorphColorRGB,
  type NamedGalaxyRecord,
} from '../core/galaxyCatalogCodec';
import { getActiveProceduralUniverseGalaxies } from '../core/proceduralUniverseGalaxies';
import { getActiveRealGalaxyCatalog } from '../core/realGalaxyCatalog';
import type { FrameUpdateContext, ISimulationSubsystem } from '../core/subsystem';
import type { OriginAwareControls } from '../types';
import { Logger } from '../utils/logger';
import {
  EXTRAGALACTIC_LANDMARKS,
  flyToExtragalacticLandmark,
  getExtragalacticGroupMatrixWorld,
  pickExtragalacticLandmarkAtScreen,
  raDecDistMlyToEqMpc,
  selectExtragalacticLandmark,
  setActiveDeepSpaceTarget,
  startSmoothDeepSpaceFlight,
} from './extragalacticUniverse';
import {
  flyToGalacticDso3D,
  formatGalacticDsoKind,
  pickGalacticDsoAtScreen,
  selectGalacticDso3D,
} from './galacticDeepSky3D';
import { exitFocusMode, isFocusModeActive, showFocusNotification } from './focusMode';

const LY_TO_PC = 1 / 3.261563777;
const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
const SCENE_PER_MPC = PARSEC_TO_SCENE * 1_000_000;
const MPC_TO_RENDER = 1000;

interface NamedGalaxyFile {
  version: number;
  count: number;
  galaxies: NamedGalaxyRecord[];
}

export interface GalaxyCloseupTelemetry {
  catalogLoaded: boolean;
  namedCatalogCount: number;
  activeGalaxyId: string | null;
  activeGalaxyName: string | null;
  visible: boolean;
  insideForeignStarsVisible: boolean;
  interiorStarCount: number;
}

let namedCache: NamedGalaxyRecord[] | null = null;
let namedMpcXYZ: Float32Array | null = null;
let namedPromise: Promise<NamedGalaxyRecord[]> | null = null;

export function loadNamedGalaxiesCatalog(): Promise<NamedGalaxyRecord[]> {
  if (namedCache) return Promise.resolve(namedCache);
  if (namedPromise) return namedPromise;

  namedPromise = fetch(`${import.meta.env.BASE_URL}assets/data/galaxies_named.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<NamedGalaxyFile>;
    })
    .then((data) => {
      namedCache = data.galaxies || [];
      const coords = new Float32Array(namedCache.length * 3);
      for (let i = 0; i < namedCache.length; i++) {
        const g = namedCache[i];
        const [mx, my, mz] = raDecDistMlyToEqMpc(g.ra, g.dec, g.distMly);
        const i3 = i * 3;
        coords[i3] = mx;
        coords[i3 + 1] = my;
        coords[i3 + 2] = mz;
      }
      namedMpcXYZ = coords;
      return namedCache;
    })
    .catch((err) => {
      Logger.warn('[GalaxyCloseup3D] Failed to load galaxies_named.json:', err);
      namedPromise = null;
      return [];
    });
  return namedPromise;
}

export function getLoadedNamedGalaxies(): NamedGalaxyRecord[] {
  return namedCache || [];
}

export interface PickedGalaxyHit {
  kind: 'galacticDso' | 'landmark' | 'named' | 'realSurvey' | 'procedural';
  name: string;
  typeLabel: string;
  distMly: number;
  diameterMly: number;
  summary: string;
  dsoId?: string;
  landmarkId?: string;
  record?: NamedGalaxyRecord;
  mpc: [number, number, number];
  screenDistPx: number;
  screenX?: number;
  screenY?: number;
}

const _namedPickMat = new THREE.Matrix4();
const _skyProjVec = new THREE.Vector3();
const _skyEclipticEuler = new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0);

function projectEquatorialDirToScreen(
  mpc: [number, number, number],
  camera: THREE.Camera
): { sx: number; sy: number } | null {
  if (typeof window === 'undefined') return null;
  _skyProjVec.set(mpc[0], mpc[1], mpc[2]);
  if (config.referencePlane === 'Ecliptic') {
    _skyProjVec.applyEuler(_skyEclipticEuler);
  }
  if (_skyProjVec.lengthSq() < 1e-12) return null;
  _skyProjVec.normalize().multiplyScalar(500).add(camera.position).project(camera);
  if (_skyProjVec.z < -1 || _skyProjVec.z > 1) return null;
  return {
    sx: (_skyProjVec.x * 0.5 + 0.5) * window.innerWidth,
    sy: (-_skyProjVec.y * 0.5 + 0.5) * window.innerHeight,
  };
}

/**
 * Picks bright cataloged NGC/IC/Messier galaxies directly on the Solar System sky backdrop
 * (apparent mag <= 10.5) when the 3D extragalactic group is not yet active (< 8,000 ly).
 */
export function pickBrightSkyNamedGalaxyAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  maxPx = 16
): PickedGalaxyHit | null {
  if (!config.showExtragalactic) return null;
  if (config.showMilkyWay === false && !config.showDeepSky) return null;
  if (getExtragalacticGroupMatrixWorld()) return null; // Handled by full 3D picker when outside Milky Way
  if (!namedCache || !namedMpcXYZ || namedCache.length === 0 || typeof window === 'undefined') {
    return null;
  }

  const halfW = window.innerWidth * 0.5;
  const halfH = window.innerHeight * 0.5;
  const maxPxSq = maxPx * maxPx;
  const isEcliptic = config.referencePlane === 'Ecliptic';

  let bestScore = Infinity;
  let bestPxDist = maxPx;
  let bestSx = clientX;
  let bestSy = clientY;
  let bestIdx = -1;
  const count = namedCache.length;

  for (let i = 0; i < count; i++) {
    const g = namedCache[i];
    if (g.mag > 10.5) continue;
    const i3 = i * 3;
    _skyProjVec.set(namedMpcXYZ[i3], namedMpcXYZ[i3 + 1], namedMpcXYZ[i3 + 2]);
    if (isEcliptic) _skyProjVec.applyEuler(_skyEclipticEuler);
    if (_skyProjVec.lengthSq() < 1e-12) continue;
    _skyProjVec.normalize().multiplyScalar(500).add(camera.position).project(camera);
    if (_skyProjVec.z < -1 || _skyProjVec.z > 1) continue;
    if (_skyProjVec.x < -1.05 || _skyProjVec.x > 1.05 || _skyProjVec.y < -1.05 || _skyProjVec.y > 1.05) {
      continue;
    }

    const sx = (_skyProjVec.x + 1.0) * halfW;
    const sy = (1.0 - _skyProjVec.y) * halfH;
    const dx = clientX - sx;
    const dy = clientY - sy;
    const d2 = dx * dx + dy * dy;
    if (d2 > maxPxSq) continue;

    const score = Math.sqrt(d2) + g.mag * 0.5 - (g.commonName ? 2.5 : 0);
    if (score < bestScore) {
      bestScore = score;
      bestPxDist = Math.sqrt(d2);
      bestSx = sx;
      bestSy = sy;
      bestIdx = i;
    }
  }

  if (bestIdx < 0) return null;
  const gal = namedCache[bestIdx];
  const i3 = bestIdx * 3;
  const displayName = gal.commonName ? `${gal.name} (${gal.commonName})` : gal.name;
  const diamMly = Math.max(0.02, gal.diamKly / 1000);
  return {
    kind: 'named',
    name: displayName,
    typeLabel: gal.hubble ? `Galaxy (${gal.hubble})` : 'Galaxy',
    distMly: gal.distMly,
    diameterMly: diamMly,
    summary: `${displayName} is a real cataloged ${gal.hubble || ''} galaxy located ~${gal.distMly.toFixed(1)} million light-years away (apparent mag ${gal.mag.toFixed(1)}).`,
    record: gal,
    mpc: [namedMpcXYZ[i3], namedMpcXYZ[i3 + 1], namedMpcXYZ[i3 + 2]],
    screenDistPx: bestPxDist,
    screenX: bestSx,
    screenY: bestSy,
  };
}

function pickNamedGalaxyAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  maxPx = 22
): PickedGalaxyHit | null {
  if (!namedCache || !namedMpcXYZ || namedCache.length === 0) return null;
  const grpMat = getExtragalacticGroupMatrixWorld();
  if (!grpMat || typeof window === 'undefined') return null;

  _namedPickMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  _namedPickMat.multiply(grpMat);
  const e = _namedPickMat.elements;
  const e0 = e[0], e1 = e[1], e3 = e[3];
  const e4 = e[4], e5 = e[5], e7 = e[7];
  const e8 = e[8], e9 = e[9], e11 = e[11];
  const e12 = e[12], e13 = e[13], e15 = e[15];

  const halfW = window.innerWidth * 0.5;
  const halfH = window.innerHeight * 0.5;
  const maxPxSq = maxPx * maxPx;

  let bestScore = Infinity;
  let bestPxDist = maxPx;
  let bestSx = clientX;
  let bestSy = clientY;
  let bestIdx = -1;
  const count = namedCache.length;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const x = namedMpcXYZ[i3];
    const y = namedMpcXYZ[i3 + 1];
    const z = namedMpcXYZ[i3 + 2];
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

    const g = namedCache[i];
    const score = Math.sqrt(d2) + Math.log10(1.0 + w * 0.0005) * 2.0 - (g.commonName ? 2.5 : 0);
    if (score < bestScore) {
      bestScore = score;
      bestPxDist = Math.sqrt(d2);
      bestSx = sx;
      bestSy = sy;
      bestIdx = i;
    }
  }

  if (bestIdx < 0) return null;
  const gal = namedCache[bestIdx];
  const i3 = bestIdx * 3;
  const displayName = gal.commonName ? `${gal.name} (${gal.commonName})` : gal.name;
  const diamMly = Math.max(0.02, gal.diamKly / 1000);
  return {
    kind: 'named',
    name: displayName,
    typeLabel: gal.hubble ? `Galaxy (${gal.hubble})` : 'Galaxy',
    distMly: gal.distMly,
    diameterMly: diamMly,
    summary: `${displayName} is a real cataloged ${gal.hubble || ''} galaxy located ~${gal.distMly.toFixed(1)} million light-years away (apparent mag ${gal.mag.toFixed(1)}).`,
    record: gal,
    mpc: [namedMpcXYZ[i3], namedMpcXYZ[i3 + 1], namedMpcXYZ[i3 + 2]],
    screenDistPx: bestPxDist,
    screenX: bestSx,
    screenY: bestSy,
  };
}

/**
 * Unified 3D viewport galaxy picker across ALL 4 extragalactic layers:
 * 1. 24 Hero Landmarks (NASA/Hubble WebP + 3D volumetric)
 * 2. 6,500 Real Named NGC/IC/Messier Galaxies
 * 3. 594,000 Real Survey Galaxies & Gaia DR4 Quasars (CF4, GLADE+, SDSS, Gaia QSO)
 * 4. Deterministic Procedural Cosmic Web Galaxies
 */
export function pickAnyExtragalacticGalaxyAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  maxPx = 22
): PickedGalaxyHit | null {
  // 0. Iconic 3D Galactic Deep-Sky Objects (M42 Orion Nebula, M45 Pleiades, Lagoon, Carina, Crab, Eagle...)
  // Works both on the ESO Milky Way sky backdrop from inside the Solar System AND in 3D interstellar space!
  const gdso = pickGalacticDsoAtScreen(clientX, clientY, camera, Math.max(maxPx, 28));
  if (gdso) {
    const mpc = raDecDistMlyToEqMpc(gdso.raDeg, gdso.decDeg, gdso.distLy / 1_000_000);
    const proj = projectEquatorialDirToScreen(mpc, camera);
    return {
      kind: 'galacticDso',
      name: gdso.name,
      typeLabel: formatGalacticDsoKind(gdso.kind),
      distMly: gdso.distLy / 1_000_000,
      diameterMly: gdso.diameterLy / 1_000_000,
      summary: gdso.summary,
      dsoId: gdso.id,
      mpc,
      screenDistPx: proj ? Math.hypot(clientX - proj.sx, clientY - proj.sy) : 0,
      screenX: proj?.sx,
      screenY: proj?.sy,
    };
  }

  if (!config.showExtragalactic) return null;

  // 1. Hero Extragalactic Landmarks (M31, M33, LMC, SMC, M81, M82, Cen A, Virgo Cluster, etc.)
  const lm = pickExtragalacticLandmarkAtScreen(clientX, clientY, camera, Math.max(maxPx, 24));
  if (lm) {
    const mpc = raDecDistMlyToEqMpc(lm.raDeg, lm.decDeg, lm.distMly);
    const grpMat = getExtragalacticGroupMatrixWorld();
    let proj: { sx: number; sy: number } | null = null;
    if (grpMat && typeof window !== 'undefined') {
      _skyProjVec.set(mpc[0], mpc[1], mpc[2]).applyMatrix4(grpMat).project(camera);
      if (_skyProjVec.z >= -1 && _skyProjVec.z <= 1) {
        proj = {
          sx: (_skyProjVec.x * 0.5 + 0.5) * window.innerWidth,
          sy: (-_skyProjVec.y * 0.5 + 0.5) * window.innerHeight,
        };
      }
    } else {
      proj = projectEquatorialDirToScreen(mpc, camera);
    }
    return {
      kind: 'landmark',
      name: lm.name,
      typeLabel: lm.kind.toUpperCase(),
      distMly: lm.distMly,
      diameterMly: lm.diameterMly,
      summary: lm.summary,
      landmarkId: lm.id,
      mpc,
      screenDistPx: proj ? Math.hypot(clientX - proj.sx, clientY - proj.sy) : 0,
      screenX: proj?.sx,
      screenY: proj?.sy,
    };
  }

  // 2. Real Named NGC/IC/Messier Galaxies (6,500 galaxies)
  const namedHit = pickNamedGalaxyAtScreen(clientX, clientY, camera, maxPx);
  if (namedHit) return namedHit;

  // 3. Real 594,000 Survey Galaxies & Gaia DR4 Quasars
  const realHit = getActiveRealGalaxyCatalog()?.pickGalaxyAtScreen(clientX, clientY, camera, maxPx);
  if (realHit) {
    const g = realHit.record;
    const isQso = g.morphCode === GalaxyMorphCode.Quasar;
    return {
      kind: 'realSurvey',
      name: g.name,
      typeLabel: isQso ? 'Gaia DR4 Quasar (AGN)' : `${realHit.surveyName} (${g.hubble})`,
      distMly: g.distMly,
      diameterMly: Math.max(0.02, g.diamKly / 1000),
      summary: isQso
        ? `Real distant quasar from the ${realHit.surveyName} catalog at ~${g.distMly >= 1000 ? `${(g.distMly / 1000).toFixed(2)} Gly` : `${g.distMly.toFixed(0)} Mly`}.`
        : `Real ${g.hubble} galaxy from the ${realHit.surveyName} 3D survey (~${g.distMly >= 1000 ? `${(g.distMly / 1000).toFixed(2)} Gly` : `${g.distMly.toFixed(1)} Mly`}, diameter ~${Math.round(g.diamKly)} kly).`,
      record: g,
      mpc: realHit.mpc,
      screenDistPx: realHit.screenDistPx,
    };
  }

  // 4. Deterministic Procedural Cosmic Web Galaxies
  const procHit = getActiveProceduralUniverseGalaxies()?.pickGalaxyAtScreen(
    clientX,
    clientY,
    camera,
    maxPx
  );
  if (procHit) {
    const g = procHit.record;
    return {
      kind: 'procedural',
      name: g.name,
      typeLabel: `Cosmic Web Galaxy (${g.hubble})`,
      distMly: g.distMly,
      diameterMly: Math.max(0.02, g.diamKly / 1000),
      summary: `Deterministic Voronoi cosmic-web ${g.hubble} galaxy at ~${g.distMly >= 1000 ? `${(g.distMly / 1000).toFixed(2)} Gly` : `${g.distMly.toFixed(1)} Mly`} (diameter ~${Math.round(g.diamKly)} kly).`,
      record: g,
      mpc: procHit.mpc,
      screenDistPx: procHit.screenDistPx,
    };
  }

  return null;
}

/** Selects ANY picked galaxy or 3D nebula in the 3D viewport without moving the camera. */
export function selectPickedGalaxy(hit: PickedGalaxyHit, controls: OriginAwareControls): boolean {
  if (hit.kind === 'galacticDso' && hit.dsoId) {
    return selectGalacticDso3D(hit.dsoId, controls);
  }
  if (hit.kind === 'landmark' && hit.landmarkId) {
    return selectExtragalacticLandmark(hit.landmarkId, controls);
  }
  if (!hit.record) return false;
  if (isFocusModeActive()) {
    exitFocusMode(controls, true);
  }
  const [mx, my, mz] = hit.mpc;
  const targetScene = new THREE.Vector3(mx * SCENE_PER_MPC, my * SCENE_PER_MPC, mz * SCENE_PER_MPC);
  if (config.referencePlane === 'Ecliptic') {
    targetScene.applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0));
  }
  const radiusRender = Math.max(0.015, (hit.diameterMly / 3.261563777) * 0.5) * MPC_TO_RENDER;
  const rec = hit.record;

  setActiveDeepSpaceTarget({
    id: `pickedgal:${rec.id}`,
    name: hit.name,
    kind: hit.typeLabel,
    distMly: hit.distMly,
    diameterMly: hit.diameterMly,
    summary: hit.summary,
    getWorldPosition: (out: THREE.Vector3, cam?: THREE.Camera) => {
      const m = getExtragalacticGroupMatrixWorld();
      if (m) {
        out.set(mx, my, mz).applyMatrix4(m);
        return true;
      }
      // Sky-backdrop direction when selected from inside the Solar System
      out.set(mx, my, mz);
      if (config.referencePlane === 'Ecliptic') {
        out.applyEuler(_skyEclipticEuler);
      }
      if (out.lengthSq() < 1e-12) return false;
      out.normalize().multiplyScalar(500);
      if (cam) out.add(cam.position);
      return true;
    },
    getWorldRadius: () => (getExtragalacticGroupMatrixWorld() ? radiusRender : 10.0),
    getDistanceScene: (vCam: THREE.Vector3) => vCam.distanceTo(targetScene),
    refocus: () => {
      flyToPickedGalaxy(hit, controls);
    },
  });
  return true;
}

/** Materializes ANY picked galaxy or 3D nebula in true 3D and flies the camera smoothly right to it! */
export function flyToPickedGalaxy(hit: PickedGalaxyHit, controls: OriginAwareControls): boolean {
  if (hit.kind === 'galacticDso' && hit.dsoId) {
    return flyToGalacticDso3D(hit.dsoId, controls);
  }
  if (hit.kind === 'landmark' && hit.landmarkId) {
    return flyToExtragalacticLandmark(hit.landmarkId, controls);
  }
  if (hit.record) {
    return getActiveGalaxyCloseup3D()?.flyToNamedGalaxy(hit.record, controls) ?? false;
  }
  return false;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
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

type CloudNodeMaterial = PointsNodeMaterial & {
  uniforms: { uScaleRender: { value: number } };
};

type InteriorStarNodeMaterial = PointsNodeMaterial & {
  uniforms: { uFade: { value: number } };
};

export class GalaxyCloseup3DController implements ISimulationSubsystem {
  readonly name = 'galaxyCloseup3D';

  private readonly group: THREE.Group;
  private readonly assembly: THREE.Group;
  private readonly bulgeMesh: THREE.Mesh;
  private readonly bulgeUniforms: {
    uCoreColor: { value: THREE.Color };
    uHaloColor: { value: THREE.Color };
    uOpacity: { value: number };
  };
  private starCloud: THREE.Sprite | null = null;
  private interiorStars: THREE.Sprite | null = null;
  private interiorStarCount = 0;
  private readonly cloudMaterial: CloudNodeMaterial;
  private readonly interiorMaterial: InteriorStarNodeMaterial;

  private activeGalaxy: NamedGalaxyRecord | null = null;
  private activeMpc: [number, number, number] = [0, 0, 0];
  private activeRadiusMpc = 0.02;
  private proximityCounter = 0;

  private readonly tempInvQuat = new THREE.Quaternion();
  private readonly tempCamLocalMpc = new THREE.Vector3();

  constructor(rootScene: THREE.Scene) {
    this.group = new THREE.Group();
    this.group.name = 'GalaxyCloseup3DGroup';
    this.group.visible = false;
    rootScene.add(this.group);

    // Preload named NGC/IC/Messier galaxy catalog gently during idle time so bright galaxies
    // on the sky backdrop are clickable from inside the Solar System without impacting startup.
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        void loadNamedGalaxiesCatalog();
      }, 2800);
    }

    this.assembly = new THREE.Group();
    this.assembly.name = 'GalaxyCloseupAssembly';
    this.group.add(this.assembly);

    const uBulgeCore = uniform(new THREE.Color(0xfff5db));
    const uBulgeHalo = uniform(new THREE.Color(0xffc77a));
    const uBulgeOpacity = uniform(0.9);
    this.bulgeUniforms = {
      uCoreColor: uBulgeCore as unknown as { value: THREE.Color },
      uHaloColor: uBulgeHalo as unknown as { value: THREE.Color },
      uOpacity: uBulgeOpacity as unknown as { value: number },
    };

    const bulgeMat = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    bulgeMat.colorNode = Fn(() => {
      const ndotv = abs(dot(normalize(normalView), normalize(positionViewDirection)));
      const glow = pow(ndotv, 2.8);
      const col = mix(uBulgeHalo, uBulgeCore, pow(ndotv, 4.2));
      return vec4(col.mul(glow).mul(uBulgeOpacity), glow.mul(uBulgeOpacity));
    })();

    this.bulgeMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), bulgeMat);
    this.bulgeMesh.frustumCulled = false;
    this.assembly.add(this.bulgeMesh);

    // Volumetric galaxy cloud material (PointsNodeMaterial on instanced THREE.Sprite)
    const uScaleRender = uniform(10.0);
    const cPos = attribute('aPos', 'vec3');
    const cColor = attribute('aColor', 'vec3');
    const cSize = attribute('aSize', 'float');
    const cAlpha = attribute('aAlpha', 'float');

    const cloudSizeNode = Fn(() => {
      const mvPos = modelViewMatrix.mul(vec4(cPos, 1.0));
      const dist = max(mvPos.z.negate(), 0.2);
      // CSS pixels (PointsNodeMaterial scales by screenDPR automatically)
      return clamp(cSize.mul(uScaleRender).mul(420.0).div(dist), 1.4, 84.0);
    })();

    const cloudColorNode = Fn(() => {
      const p = uv().sub(vec2(0.5));
      const r2 = dot(p, p);
      If(r2.greaterThan(0.25), () => {
        Discard();
      });
      const falloff = exp(r2.mul(-13.5)).mul(float(1.0).sub(smoothstep(0.16, 0.25, r2)));
      return vec4(cColor.mul(falloff).mul(cAlpha), falloff.mul(cAlpha));
    })();

    const cloudMat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    }) as CloudNodeMaterial;
    cloudMat.alphaToCoverage = false;
    cloudMat.positionNode = cPos;
    cloudMat.sizeNode = cloudSizeNode;
    cloudMat.colorNode = cloudColorNode;
    cloudMat.uniforms = { uScaleRender: uScaleRender as unknown as { value: number } };
    this.cloudMaterial = cloudMat;

    // Crisp individual Moffat/Airy stars revealed when flying INSIDE any foreign galaxy!
    const uFade = uniform(0.0);
    const iPos = attribute('aPos', 'vec3');
    const iColor = attribute('aColor', 'vec3');
    const iSize = attribute('aSize', 'float');

    const calcInteriorVert = Fn(() => {
      const mvPos = modelViewMatrix.mul(vec4(iPos, 1.0));
      const dist = max(mvPos.z.negate(), 0.05);
      const desiredPt = clamp(iSize.mul(float(16.0).div(dist.add(2.5))), 1.1, 8.5).mul(screenDPR);
      const renderPt = max(desiredPt, 5.2);
      return vec2(desiredPt, renderPt);
    });
    const vInteriorPts = varying(calcInteriorVert(), 'vForeignStarPts');

    const interiorSizeNode = vInteriorPts.y.div(max(screenDPR, 1.0));

    const interiorColorNode = Fn(() => {
      If(uFade.lessThan(0.005), () => {
        Discard();
      });
      const p = uv().sub(vec2(0.5));
      const r2Quad = dot(p, p);
      If(r2Quad.greaterThan(0.25), () => {
        Discard();
      });

      const vDesiredPt = vInteriorPts.x;
      const vRenderPt = vInteriorPts.y;
      const edgeFade = float(1.0).sub(smoothstep(0.16, 0.25, r2Quad));
      const pPx = p.mul(vRenderPt);
      const sLin = vDesiredPt.mul(inversesqrt(88.0)).mul(0.67419986);
      const linCore = tslWrErfBox2D(pPx, max(sLin, 0.34)).mul(sLin.mul(sLin).mul(6.2831853));
      const sHalo = vDesiredPt.mul(0.18).mul(0.67419986);
      const linHalo = tslWrErfBox2D(pPx, max(sHalo, 0.72))
        .mul(sHalo.mul(sHalo).mul(6.2831853))
        .mul(0.148);

      const core = pow(max(linCore, 0.0), 0.454545);
      const psf = clamp(pow(max(linCore.add(linHalo).mul(edgeFade), 0.0), 0.454545), 0.0, 1.35);
      const col = mix(iColor, vec3(1.0), core.mul(0.45));
      return vec4(col.mul(psf).mul(uFade), clamp(psf.mul(uFade), 0.0, 1.0));
    })();

    const intMat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    }) as InteriorStarNodeMaterial;
    intMat.alphaToCoverage = false;
    intMat.positionNode = iPos;
    intMat.sizeNode = interiorSizeNode;
    intMat.colorNode = interiorColorNode;
    intMat.uniforms = { uFade: uFade as unknown as { value: number } };
    this.interiorMaterial = intMat;
  }

  /** Builds a deterministic 3D volumetric star/nebula cloud matching the galaxy's true Hubble type. */
  private rebuildVolumetricCloud(gal: NamedGalaxyRecord): void {
    if (this.starCloud) {
      this.assembly.remove(this.starCloud);
      this.starCloud.geometry.dispose();
      this.starCloud = null;
    }
    if (this.interiorStars) {
      this.assembly.remove(this.interiorStars);
      this.interiorStars.geometry.dispose();
      this.interiorStars = null;
      this.interiorStarCount = 0;
    }

    const rng = mulberry32(hashStr(gal.id + gal.name));
    const gauss = () => {
      const u1 = Math.max(1e-6, rng());
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rng());
    };

    const count = 4200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const alpha = new Float32Array(count);

    const morph = gal.morphCode;
    const [baseR, baseG, baseB] = galaxyMorphColorRGB(morph, morph === GalaxyMorphCode.Elliptical ? 1.0 : 0.45);
    const coreCol = new THREE.Color(0xfff4d8);
    const warmCol = new THREE.Color(0xffc980);
    const armCol = new THREE.Color(baseR, baseG, baseB);
    const hiiCol = new THREE.Color(0xff6b9e);
    const tmp = new THREE.Color();

    const isBarred = morph === GalaxyMorphCode.BarredSpiral;
    const isElliptical = morph === GalaxyMorphCode.Elliptical;
    const isLenticular = morph === GalaxyMorphCode.Lenticular;
    const isIrregular = morph === GalaxyMorphCode.Irregular;
    const armCount = gal.hubble.includes('c') || gal.hubble.includes('d') ? 4 : 2;
    const pitch = isBarred ? 2.8 : 3.4;

    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      let z = 0;
      let s = 0.05;
      let a = 0.35;

      const u = rng();
      if (isElliptical) {
        // Triaxial de Vaucouleurs golden ellipsoid
        const r = Math.min(1.05, rng() ** 1.9);
        const th = Math.acos(2 * rng() - 1);
        const ph = rng() * Math.PI * 2;
        x = r * Math.sin(th) * Math.cos(ph) * 1.15;
        y = r * Math.sin(th) * Math.sin(ph) * 0.82;
        z = r * Math.cos(th) * 0.72;
        tmp.copy(warmCol).lerp(coreCol, Math.exp(-r * 2.5));
        s = i < 650 ? 0.16 + 0.14 * (1 - r) : 0.025 + 0.03 * rng();
        a = i < 650 ? 0.10 + 0.12 * Math.exp(-r * 2.0) : 0.45 + 0.35 * (1 - r);
      } else if (isIrregular) {
        // Clumpy luminous starburst clouds & H-II knots
        const clump = Math.floor(rng() * 7);
        const ca = clump * 1.9;
        const cr = 0.25 + (clump % 3) * 0.22;
        x = Math.cos(ca) * cr + gauss() * 0.24;
        y = Math.sin(ca) * cr + gauss() * 0.22;
        z = gauss() * 0.14;
        const isHii = rng() < 0.18;
        tmp.copy(isHii ? hiiCol : armCol).lerp(coreCol, rng() * 0.35);
        s = i < 550 ? 0.14 + 0.12 * rng() : 0.028 + 0.035 * rng();
        a = i < 550 ? 0.14 : 0.55;
      } else if (isLenticular) {
        // Smooth golden bulge + diffuse pale-gold disk without crisp arms
        const r = Math.min(1.0, rng() ** 1.35);
        const ph = rng() * Math.PI * 2;
        x = Math.cos(ph) * r;
        y = Math.sin(ph) * r;
        z = gauss() * (0.04 + 0.14 * Math.exp(-r * 3.0));
        tmp.copy(warmCol).lerp(coreCol, Math.exp(-r * 2.2));
        s = i < 600 ? 0.13 : 0.025;
        a = i < 600 ? 0.11 : 0.45;
      } else {
        // Spiral or Barred Spiral (NGC 1300, M51, M101, NGC 4565...)
        if (u < (isBarred ? 0.24 : 0.14)) {
          // Central bulge or elongated galactic bar
          const r = rng() ** 1.6 * (isBarred ? 0.42 : 0.28);
          const ph = rng() * Math.PI * 2;
          x = Math.cos(ph) * r * (isBarred ? 1.55 : 1.0);
          y = Math.sin(ph) * r * (isBarred ? 0.36 : 1.0);
          z = gauss() * (0.08 + 0.09 * Math.exp(-r * 4.0));
          tmp.copy(warmCol).lerp(coreCol, Math.exp(-r * 4.0));
          s = i < 650 ? 0.14 : 0.026;
          a = i < 650 ? 0.14 : 0.52;
        } else {
          // Logarithmic spiral arms with H-II star-forming knots
          const arm = Math.floor(rng() * armCount);
          const t = rng() ** 0.78;
          const r0 = isBarred ? 0.28 : 0.12;
          const r = r0 + t * (1.0 - r0);
          const baseTheta = (arm * Math.PI * 2) / armCount + Math.log(r / r0) * pitch;
          const spread = 0.16 + 0.22 * t;
          const th = baseTheta + gauss() * spread;
          x = Math.cos(th) * r + gauss() * 0.04;
          y = Math.sin(th) * r + gauss() * 0.04;
          z = gauss() * (0.028 + 0.032 * t);
          const isHii = rng() < 0.09 && t > 0.12;
          if (isHii) {
            tmp.copy(hiiCol);
          } else {
            tmp.copy(armCol).lerp(warmCol, Math.exp(-t * 2.4) * 0.65);
          }
          const isPuff = i < 1100;
          s = isPuff ? (isHii ? 0.13 : 0.21 + 0.10 * t) : 0.032 + 0.035 * rng();
          a = isPuff ? (isHii ? 0.28 : 0.19) * (1 - t * 0.42) : (0.72 + 0.35 * rng()) * (1 - t * 0.38);
        }
      }

      const i3 = i * 3;
      pos[i3] = x;
      pos[i3 + 1] = y;
      pos[i3 + 2] = z;
      col[i3] = tmp.r;
      col[i3 + 1] = tmp.g;
      col[i3 + 2] = tmp.b;
      size[i] = s;
      alpha[i] = a;
    }

    const geo = createSpriteQuadGeometry();
    geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 1));
    geo.setAttribute('aAlpha', new THREE.InstancedBufferAttribute(alpha, 1));

    this.starCloud = new THREE.Sprite(this.cloudMaterial as unknown as THREE.SpriteMaterial);
    this.starCloud.geometry = geo;
    this.starCloud.count = count;
    this.starCloud.frustumCulled = false;
    this.assembly.add(this.starCloud);

    // Adjust central bulge geometry & colors to match Hubble type
    if (isElliptical) {
      this.bulgeMesh.scale.set(0.55, 0.42, 0.38);
      this.bulgeUniforms.uHaloColor.value.setHex(0xffc675);
      this.bulgeUniforms.uOpacity.value = 0.85;
    } else if (isIrregular) {
      this.bulgeMesh.scale.set(0.22, 0.18, 0.14);
      this.bulgeUniforms.uHaloColor.value.setHex(0x88ccff);
      this.bulgeUniforms.uOpacity.value = 0.55;
    } else {
      this.bulgeMesh.scale.set(isBarred ? 0.32 : 0.22, isBarred ? 0.15 : 0.22, 0.13);
      this.bulgeUniforms.uHaloColor.value.setHex(0xffca78);
      this.bulgeUniforms.uOpacity.value = 0.88;
    }
  }

  /**
   * Lazily generates 14,000 crisp individual 3D stars inside the currently approached foreign galaxy
   * matching its exact Hubble morphology (SpaceEngine-style fly-inside experience!).
   */
  private ensureInteriorStars(gal: NamedGalaxyRecord): void {
    if (this.interiorStars) return;
    const rng = mulberry32(hashStr(`interior:${gal.id}:${gal.name}`));
    const gauss = () => {
      const u1 = Math.max(1e-6, rng());
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rng());
    };

    const count = 14000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);

    const morph = gal.morphCode;
    const isBarred = morph === GalaxyMorphCode.BarredSpiral;
    const isElliptical = morph === GalaxyMorphCode.Elliptical;
    const isIrregular = morph === GalaxyMorphCode.Irregular;
    const armCount = gal.hubble.includes('c') || gal.hubble.includes('d') ? 4 : 2;
    const pitch = isBarred ? 2.8 : 3.4;

    const cBlue = new THREE.Color(0x9ecaff);
    const cWhite = new THREE.Color(0xf6f9ff);
    const cGold = new THREE.Color(0xffd280);
    const cOrange = new THREE.Color(0xff9a52);
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      let z = 0;

      if (isElliptical) {
        const r = rng() ** 1.85;
        const th = Math.acos(2 * rng() - 1);
        const ph = rng() * Math.PI * 2;
        x = r * Math.sin(th) * Math.cos(ph) * 1.12;
        y = r * Math.sin(th) * Math.sin(ph) * 0.82;
        z = r * Math.cos(th) * 0.7;
        tmp.copy(rng() < 0.65 ? cGold : cOrange).lerp(cWhite, rng() * 0.25);
      } else if (isIrregular) {
        const clump = Math.floor(rng() * 7);
        const ca = clump * 1.9;
        const cr = 0.22 + (clump % 3) * 0.22;
        x = Math.cos(ca) * cr + gauss() * 0.25;
        y = Math.sin(ca) * cr + gauss() * 0.22;
        z = gauss() * 0.14;
        tmp.copy(rng() < 0.55 ? cBlue : cWhite).lerp(cGold, rng() * 0.3);
      } else {
        const u = rng();
        if (u < (isBarred ? 0.26 : 0.16)) {
          const r = rng() ** 1.6 * (isBarred ? 0.42 : 0.28);
          const ph = rng() * Math.PI * 2;
          x = Math.cos(ph) * r * (isBarred ? 1.55 : 1.0);
          y = Math.sin(ph) * r * (isBarred ? 0.36 : 1.0);
          z = gauss() * (0.06 + 0.08 * Math.exp(-r * 4.0));
          tmp.copy(rng() < 0.7 ? cGold : cOrange).lerp(cWhite, rng() * 0.35);
        } else {
          const arm = Math.floor(rng() * armCount);
          const t = rng() ** 0.75;
          const r0 = isBarred ? 0.26 : 0.12;
          const r = r0 + t * (1.02 - r0);
          const th = (arm * Math.PI * 2) / armCount + Math.log(r / r0) * pitch + gauss() * (0.18 + 0.24 * t);
          x = Math.cos(th) * r + gauss() * 0.04;
          y = Math.sin(th) * r + gauss() * 0.04;
          z = gauss() * (0.025 + 0.03 * t);
          const roll = rng();
          if (roll < 0.35) tmp.copy(cBlue);
          else if (roll < 0.65) tmp.copy(cWhite);
          else if (roll < 0.88) tmp.copy(cGold);
          else tmp.copy(cOrange);
        }
      }

      const i3 = i * 3;
      pos[i3] = x;
      pos[i3 + 1] = y;
      pos[i3 + 2] = z;
      col[i3] = tmp.r;
      col[i3 + 1] = tmp.g;
      col[i3 + 2] = tmp.b;
      size[i] = 1.0 + rng() ** 2.4 * 2.8;
    }

    const geo = createSpriteQuadGeometry();
    geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 1));
    this.interiorStars = new THREE.Sprite(this.interiorMaterial as unknown as THREE.SpriteMaterial);
    this.interiorStars.geometry = geo;
    this.interiorStars.count = count;
    this.interiorStars.name = 'ForeignGalaxyInteriorStars';
    this.interiorStars.frustumCulled = false;
    this.interiorStars.visible = false;
    this.interiorStarCount = count;
    this.assembly.add(this.interiorStars);
  }

  /** Materializes any named or procedural galaxy at its exact 3D Mpc position without moving the camera. */
  materializeGalaxy(gal: NamedGalaxyRecord): void {
    this.activeGalaxy = gal;
    this.activeMpc = raDecDistMlyToEqMpc(gal.ra, gal.dec, gal.distMly);
    const radiusMly = Math.max(0.025, Math.min(0.35, (gal.diamKly / 1000) * 0.5));
    this.activeRadiusMpc = radiusMly / 3.261563777;

    this.rebuildVolumetricCloud(gal);

    const posVec = new THREE.Vector3(this.activeMpc[0], this.activeMpc[1], this.activeMpc[2]);
    this.assembly.position.copy(posVec);
    this.assembly.lookAt(0, 0, 0);
    this.assembly.rotateZ(THREE.MathUtils.degToRad(gal.paDeg || 0));
    this.assembly.rotateX(THREE.MathUtils.degToRad(gal.incDeg || 45));
    this.assembly.scale.setScalar(this.activeRadiusMpc);
    this.cloudMaterial.uniforms.uScaleRender.value = this.activeRadiusMpc * MPC_TO_RENDER;
    this.group.visible = true;
  }

  private findMatchingHeroLandmark(gal: NamedGalaxyRecord) {
    const tokens = new Set(
      [gal.name, gal.messier, gal.commonName]
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''))
    );
    return EXTRAGALACTIC_LANDMARKS.find((lm) => {
      const lmId = lm.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const lmName = lm.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (tokens.has(lmId)) return true;
      const dRa = Math.min(Math.abs(gal.ra - lm.raDeg), 360 - Math.abs(gal.ra - lm.raDeg));
      const dDec = Math.abs(gal.dec - lm.decDeg);
      for (const tok of tokens) {
        if (tok.length >= 3 && (lmName.includes(tok) || tok === lmName)) {
          if (dRa < 2.5 && dDec < 2.5) return true;
        }
      }
      const distRel = Math.abs(gal.distMly - lm.distMly) / Math.max(0.5, lm.distMly);
      return dRa < 0.6 && dDec < 0.6 && distRel < 0.35;
    });
  }

  /** Activates and flies the camera smoothly to ANY named NGC/IC/Messier galaxy in true 3D! */
  flyToNamedGalaxy(gal: NamedGalaxyRecord, controls: OriginAwareControls): boolean {
    if (!config.showExtragalactic) {
      config.showExtragalactic = true;
    }

    // Never spawn a second procedural spiral on top of an existing hero 3D extragalactic landmark
    const matchingHero = this.findMatchingHeroLandmark(gal);
    if (matchingHero) {
      this.group.visible = false;
      this.activeGalaxy = null;
      return flyToExtragalacticLandmark(matchingHero.id, controls);
    }

    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }

    this.materializeGalaxy(gal);
    const radiusMly = this.activeRadiusMpc * 3.261563777;

    // Frame camera obliquely ~34° above the galaxy's disk plane for dramatic 3D perspective
    const targetScene = new THREE.Vector3(
      this.activeMpc[0] * SCENE_PER_MPC,
      this.activeMpc[1] * SCENE_PER_MPC,
      this.activeMpc[2] * SCENE_PER_MPC
    );
    const localViewDir = new THREE.Vector3(0.32, 0.62, 0.72).normalize();
    const offsetDir = localViewDir.applyEuler(this.assembly.rotation).normalize();

    if (config.referencePlane === 'Ecliptic') {
      const tilt = new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0);
      targetScene.applyEuler(tilt);
      offsetDir.applyEuler(tilt).normalize();
    }

    const viewDistScene = Math.max(0.06, radiusMly * 4.2) * 1_000_000 * SCENE_PER_LY;
    const camPos = targetScene.clone().addScaledVector(offsetDir, viewDistScene);
    const displayName = gal.commonName ? `${gal.name} (${gal.commonName})` : gal.name;
    const targetSceneSnapshot = targetScene.clone();
    const activeRadiusRender = this.activeRadiusMpc * MPC_TO_RENDER * 0.45;

    setActiveDeepSpaceTarget({
      id: `namedgal:${gal.name}`,
      name: displayName,
      kind: gal.hubble ? `Galaxy (${gal.hubble})` : 'Galaxy',
      distMly: gal.distMly,
      diameterMly: radiusMly * 2,
      summary: `${displayName} is a ${gal.hubble || 'distant'} galaxy located approximately ${gal.distMly.toFixed(1)} million light-years away.`,
      getWorldPosition: (out: THREE.Vector3) => {
        if (!this.group.visible) return false;
        this.assembly.getWorldPosition(out);
        return true;
      },
      getWorldRadius: () => activeRadiusRender,
      getDistanceScene: (vCam: THREE.Vector3) => vCam.distanceTo(targetSceneSnapshot),
      refocus: () => {
        this.flyToNamedGalaxy(gal, controls);
      },
    });

    startSmoothDeepSpaceFlight(controls, targetScene, camPos, 1350);
    showFocusNotification(
      `🌌 ${displayName} · ${gal.hubble} · ${gal.distMly.toFixed(1)} Mly`
    );
    return true;
  }

  clear(): void {
    this.activeGalaxy = null;
    this.group.visible = false;
  }

  update(ctx: FrameUpdateContext): void {
    if (!config.showExtragalactic || !ctx.virtualCamPos) {
      this.group.visible = false;
      return;
    }

    const camMpcX = ctx.virtualCamPos.x / SCENE_PER_MPC;
    const camMpcY = ctx.virtualCamPos.y / SCENE_PER_MPC;
    const camMpcZ = ctx.virtualCamPos.z / SCENE_PER_MPC;
    const uRot = ctx.universeRotation;

    if (uRot) {
      this.tempInvQuat.setFromEuler(uRot).invert();
      this.tempCamLocalMpc.set(camMpcX, camMpcY, camMpcZ).applyQuaternion(this.tempInvQuat);
    } else {
      this.tempCamLocalMpc.set(camMpcX, camMpcY, camMpcZ);
    }
    const localCam = this.tempCamLocalMpc;
    const camDistFromMwMpc = Math.hypot(localCam.x, localCam.y, localCam.z);

    // Lazily warm up the 6,500 real named NGC/IC/Messier galaxies as soon as user enters extragalactic space
    if (camDistFromMwMpc > 0.35 && !namedCache && !namedPromise) {
      void loadNamedGalaxiesCatalog();
    }

    // Automatic proximity 3D materialization when freely approaching ANY procedural galaxy!
    if (
      !this.activeGalaxy &&
      camDistFromMwMpc > 0.5 &&
      ++this.proximityCounter % 24 === 0
    ) {
      const nearProc = getActiveProceduralUniverseGalaxies()?.findNearestProceduralGalaxy(
        localCam.x,
        localCam.y,
        localCam.z,
        1.5
      );
      if (nearProc) {
        this.materializeGalaxy(nearProc);
      }
    }

    if (!this.activeGalaxy) {
      this.group.visible = false;
      return;
    }

    if (uRot) {
      this.group.rotation.copy(uRot);
      this.group.position
        .copy(localCam)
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

    const distMpc = Math.hypot(
      localCam.x - this.activeMpc[0],
      localCam.y - this.activeMpc[1],
      localCam.z - this.activeMpc[2]
    );
    const maxVisMpc = Math.max(8.0, this.activeRadiusMpc * 380);
    if (distMpc > maxVisMpc) {
      this.group.visible = false;
      if (distMpc > maxVisMpc * 1.6) {
        this.activeGalaxy = null;
      }
      return;
    }
    this.group.visible = true;

    // SpaceEngine-style interior 3D starfield when flying closely into ANY foreign galaxy!
    const interiorTriggerMpc = this.activeRadiusMpc * 5.8;
    const allowInterior = config.enableProceduralGalaxyStars !== false && distMpc < interiorTriggerMpc;
    if (allowInterior) {
      this.ensureInteriorStars(this.activeGalaxy);
      if (this.interiorStars) {
        const fade = Math.max(
          0,
          Math.min(1, 1 - (distMpc - this.activeRadiusMpc * 0.9) / (this.activeRadiusMpc * 4.9))
        );
        this.interiorStars.visible = fade > 0.01;
        this.interiorMaterial.uniforms.uFade.value = fade * 0.95;
      }
    } else if (this.interiorStars) {
      this.interiorStars.visible = false;
      this.interiorMaterial.uniforms.uFade.value = 0;
    }
  }

  getTelemetry(): GalaxyCloseupTelemetry {
    return {
      catalogLoaded: namedCache !== null,
      namedCatalogCount: namedCache?.length ?? 0,
      activeGalaxyId: this.activeGalaxy?.id ?? null,
      activeGalaxyName: this.activeGalaxy?.name ?? null,
      visible: this.group.visible,
      insideForeignStarsVisible: Boolean(this.interiorStars?.visible),
      interiorStarCount: this.interiorStars?.visible ? this.interiorStarCount : 0,
    };
  }

  dispose(): void {
    if (this.starCloud) {
      this.assembly.remove(this.starCloud);
      this.starCloud.geometry.dispose();
      this.starCloud = null;
    }
    if (this.interiorStars) {
      this.assembly.remove(this.interiorStars);
      this.interiorStars.geometry.dispose();
      this.interiorStars = null;
    }
    this.bulgeMesh.geometry.dispose();
    (this.bulgeMesh.material as THREE.Material).dispose();
    this.cloudMaterial.dispose();
    this.interiorMaterial.dispose();
    this.group.parent?.remove(this.group);
  }
}

let activeGalaxyCloseupInstance: GalaxyCloseup3DController | null = null;

export function setActiveGalaxyCloseup3D(ctrl: GalaxyCloseup3DController | null): void {
  activeGalaxyCloseupInstance = ctrl;
}

export function getActiveGalaxyCloseup3D(): GalaxyCloseup3DController | null {
  return activeGalaxyCloseupInstance;
}
