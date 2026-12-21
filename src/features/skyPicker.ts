/**
 * @file skyPicker.ts
 * @description Unified screen-space picking, selection (reticle + info + context bar), and 3D flight
 * for ALL visible catalog stars (~9,000+ HYG/Gaia stars) and ALL 114 Messier / Deep-Sky Objects
 * directly from the 3D sky viewport.
 */
import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import { DSO_SHELL_RADIUS } from '../core/deepSky';
import { getActiveStarCloseup } from '../core/starCloseup';
import { CONSTELLATION_NAMES } from '../data/constellationNames';
import type {
  DeepSkyObjectData,
  FocusableObject,
  OctreePoint,
  OriginAwareControls,
  StarData,
} from '../types';
import { getActiveBinaryStarOrbits, getLoadedGaiaDr4Binaries } from './binaryStarOrbits';
import {
  clearActiveDeepSpaceTarget,
  flyToExtragalacticLandmark,
  getExtragalacticGroupMatrixWorld,
  selectExtragalacticLandmark,
  setActiveDeepSpaceTarget,
  startSmoothDeepSpaceFlight,
} from './extragalacticUniverse';
import { exitFocusMode, focusOnObject, isFocusModeActive } from './focusMode';
import { raDecDistLyToEqScene, SCENE_PER_LY } from './galactic/catalog';
import {
  flyToGalacticDso3D,
  resolveGalacticDso3DId,
  selectGalacticDso3D,
} from './galacticDeepSky3D';
import { getActiveGalaxyCloseup3D, getLoadedNamedGalaxies } from './galaxyCloseup3D';

const DSO_TO_EXTRAGALACTIC_ID: Record<string, string> = {
  M31: 'm31',
  M33: 'm33',
  M51: 'm51',
  M63: 'm63',
  M64: 'm64',
  M74: 'm74',
  M81: 'm81',
  M82: 'm82',
  M87: 'm87',
  M101: 'm101',
  M104: 'm104',
  M13: 'm13',
  LMC: 'lmc',
  SMC: 'smc',
  'NGC 5139': 'omega_cen',
};

const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();
const _invMatrix = new THREE.Matrix4();
const _normalMatrix = new THREE.Matrix3();
const _localRay = new THREE.Ray();
const _tmpPos = new THREE.Vector3();
const _tmpProj = new THREE.Vector3();
const _eclipticEuler = new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0);

export interface PickedCatalogDsoHit {
  dso: DeepSkyObjectData;
  dsoGroup: THREE.Group;
  displayName: string;
  screenX: number;
  screenY: number;
  screenDistPx: number;
}

export interface PickedCatalogStarHit {
  star: StarData;
  starsGroup: THREE.Group;
  displayName: string;
  screenX: number;
  screenY: number;
  screenDistPx: number;
}

export function formatCatalogStarName(s: StarData): string {
  const bayer = typeof s.bayer === 'string' ? s.bayer : '';
  const conCode = typeof s.constellation === 'string' ? s.constellation : '';
  const bayerFull = bayer && conCode ? `${bayer} ${conCode}` : bayer;
  return s.name || bayerFull || (s.hd ? `HD ${s.hd}` : `HIP ${s.hip ?? s.id ?? 'Star'}`);
}

export function formatCatalogDsoName(d: DeepSkyObjectData): string {
  return d.name && d.name !== d.id ? `${d.id} — ${d.name}` : d.id;
}

/**
 * Picks any of the 114 Messier / Deep-Sky Objects at screen coordinates.
 * Works both when `showDeepSky` markers are enabled AND on the ESO Milky Way sky backdrop
 * from inside the Milky Way (< 45,000 ly) so prominent clusters/galaxies (M44, M7, M6, M24,
 * M22, M35, M32, M110, M83...) are directly clickable without turning on chart markers.
 */
export function pickCatalogDsoAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  starsRef: { value: THREE.Group | null } | undefined,
  controls?: OriginAwareControls,
  maxPx = 22
): PickedCatalogDsoHit | null {
  const starsGroup = starsRef?.value;
  const dsoGroup = starsGroup?.userData?.deepSkyGroup as THREE.Group | undefined;
  const dsoList = dsoGroup?.userData?.dsoData as DeepSkyObjectData[] | undefined;
  if (!dsoGroup || !dsoList || dsoList.length === 0 || typeof window === 'undefined') return null;

  // Only pick Milky Way / sky-chart DSOs while inside the Milky Way (< 45,000 ly)
  const vCam = controls?.getVirtualPosition?.();
  if (vCam && vCam.length() / SCENE_PER_LY > 45_000) return null;
  if (!dsoGroup.visible && getExtragalacticGroupMatrixWorld()) return null;

  const skyPhotoActive = config.showMilkyWay !== false;
  if (!dsoGroup.visible && !skyPhotoActive) return null;

  const w = window.innerWidth;
  const h = window.innerHeight;
  const pxPerRad =
    camera instanceof THREE.PerspectiveCamera
      ? h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)))
      : h;

  let bestScore = Infinity;
  let bestHit: PickedCatalogDsoHit | null = null;

  for (let i = 0; i < dsoList.length; i++) {
    const d = dsoList[i];
    // When chart markers are hidden, prioritize photo-visible bright/extended DSOs (mag <= 10.5 or >= 6')
    if (!dsoGroup.visible && d.mag > 10.5 && (d.sizeArcmin ?? 0) < 6) continue;

    _tmpPos
      .set(
        (d.dirX ?? 0) * DSO_SHELL_RADIUS,
        (d.dirY ?? 0) * DSO_SHELL_RADIUS,
        (d.dirZ ?? 0) * DSO_SHELL_RADIUS
      )
      .applyMatrix4(dsoGroup.matrixWorld);
    _tmpProj.copy(_tmpPos).project(camera);
    if (_tmpProj.z > 1 || _tmpProj.z < -1) continue;

    const sx = (_tmpProj.x * 0.5 + 0.5) * w;
    const sy = (-_tmpProj.y * 0.5 + 0.5) * h;
    const dist = Math.hypot(clientX - sx, clientY - sy);

    const apparentPx = ((d.sizeArcmin ?? 10) / 60) * (Math.PI / 180) * 0.5 * pxPerRad;
    const hitLim = Math.max(maxPx, Math.min(48, apparentPx * 1.25));
    if (dist > hitLim) continue;

    const score = dist + Math.max(0, d.mag - 4) * 0.4;
    if (score < bestScore) {
      bestScore = score;
      bestHit = {
        dso: d,
        dsoGroup,
        displayName: formatCatalogDsoName(d),
        screenX: sx,
        screenY: sy,
        screenDistPx: dist,
      };
    }
  }

  return bestHit;
}

/**
 * Picks any visible catalog star from the spatial Octrees (~9,000+ HYG/Gaia stars).
 * Automatically skipped in deep extragalactic space (> 100,000 ly) so distant Milky Way stars
 * never hijack clicks on external galaxies.
 */
export function pickCatalogStarAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  starsRef: { value: THREE.Group | null } | undefined,
  controls?: OriginAwareControls,
  maxPx = 16
): PickedCatalogStarHit | null {
  const starsGroup = starsRef?.value;
  const manager = starsGroup?.userData?.manager;
  if (!starsGroup || !starsGroup.visible || !manager || typeof window === 'undefined') return null;

  const vCam = controls?.getVirtualPosition?.();
  if (vCam && vCam.length() / SCENE_PER_LY > 100_000) return null;
  if (!vCam && getExtragalacticGroupMatrixWorld()) return null;

  const octrees = manager.getOctrees();
  if (!octrees || octrees.length === 0) return null;

  const w = window.innerWidth;
  const h = window.innerHeight;
  _mouse.x = (clientX / w) * 2 - 1;
  _mouse.y = -(clientY / h) * 2 + 1;
  _raycaster.setFromCamera(_mouse, camera);

  _invMatrix.copy(starsGroup.matrixWorld).invert();
  _localRay.origin.copy(_raycaster.ray.origin).applyMatrix4(_invMatrix);
  _normalMatrix.getNormalMatrix(_invMatrix);
  _localRay.direction.copy(_raycaster.ray.direction).applyMatrix3(_normalMatrix).normalize();

  const candidates: OctreePoint[] = [];
  for (let o = 0; o < octrees.length; o++) {
    const results = octrees[o].queryRay(_localRay, 50000);
    for (let r = 0; r < results.length; r++) candidates.push(results[r]);
  }

  let bestScore = Infinity;
  let bestHit: PickedCatalogStarHit | null = null;

  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    const star = candidate.data;
    if (!star) continue;
    if (
      star.mag !== undefined &&
      config.magnitudeLimit !== undefined &&
      star.mag > config.magnitudeLimit
    ) {
      continue;
    }

    if (candidate.position) {
      _tmpPos.copy(candidate.position);
    } else {
      _tmpPos.set(
        (star.x ?? 0) * PARSEC_TO_SCENE,
        (star.z ?? 0) * PARSEC_TO_SCENE,
        -(star.y ?? 0) * PARSEC_TO_SCENE
      );
    }
    _tmpPos.applyMatrix4(starsGroup.matrixWorld);
    _tmpProj.copy(_tmpPos).project(camera);
    if (_tmpProj.z > 1 || _tmpProj.z < -1) continue;

    const sx = (_tmpProj.x * 0.5 + 0.5) * w;
    const sy = (-_tmpProj.y * 0.5 + 0.5) * h;
    const dist = Math.hypot(clientX - sx, clientY - sy);
    if (dist > maxPx) continue;

    // Slight preference for brighter / named stars when two stars sit nearly on top of each other
    const magPenalty = Math.max(0, (star.mag ?? 6) + 1.5) * 0.45;
    const nameBonus = star.name ? 2.0 : 0;
    const score = dist + magPenalty - nameBonus;
    if (score < bestScore) {
      bestScore = score;
      bestHit = {
        star,
        starsGroup,
        displayName: formatCatalogStarName(star),
        screenX: sx,
        screenY: sy,
        screenDistPx: dist,
      };
    }
  }

  return bestHit;
}

/**
 * Selects any catalog star on the sky without moving the camera
 * (activates Selection Reticle, Object Info, Telemetry strip, and bottom "Fly To" context bar).
 */
export function selectCatalogStar(
  hit: PickedCatalogStarHit,
  camera: THREE.Camera,
  controls: OriginAwareControls
): boolean {
  const { star, starsGroup, displayName } = hit;
  if (isFocusModeActive()) {
    exitFocusMode(controls, true);
  }

  const localEqX = (star.x ?? 0) * PARSEC_TO_SCENE;
  const localEqY = (star.z ?? 0) * PARSEC_TO_SCENE;
  const localEqZ = -(star.y ?? 0) * PARSEC_TO_SCENE;

  const getVirtualStarPos = (out: THREE.Vector3): THREE.Vector3 => {
    out.set(localEqX, localEqY, localEqZ);
    if (config.referencePlane === 'Ecliptic') {
      out.applyEuler(_eclipticEuler);
    }
    return out;
  };

  const distLy = star.distance ? star.distance * 3.261563777 : 0;
  const conCode = typeof star.constellation === 'string' ? star.constellation : '';
  const conName = conCode
    ? CONSTELLATION_NAMES[conCode as keyof typeof CONSTELLATION_NAMES] || conCode
    : '';
  const spec = star.spectralType ? `${star.spectralType} Star` : 'Catalog Star';
  const magStr = star.mag !== undefined ? `mag ${star.mag.toFixed(2)}` : '';
  const distStr =
    distLy > 0
      ? `${distLy.toLocaleString('en-US', { maximumFractionDigits: distLy < 20 ? 1 : 0 })} ly`
      : '';
  const summaryParts = [
    `${displayName} is a ${spec}`,
    conName ? `in ${conName}` : '',
    distStr ? `located ~${distStr} from the Solar System` : '',
    magStr ? `(${magStr})` : '',
  ].filter(Boolean);

  const tmpStarV = new THREE.Vector3();

  setActiveDeepSpaceTarget({
    id: `star:${star.id ?? displayName}`,
    name: displayName,
    kind: spec,
    distMly: distLy / 1_000_000,
    summary: `${summaryParts.join(' ')}. Double-click or press Fly To to visit in 3D.`,
    getWorldPosition: (out: THREE.Vector3, cam?: THREE.Camera) => {
      out.set(localEqX, localEqY, localEqZ).applyMatrix4(starsGroup.matrixWorld);
      if (cam) {
        out.sub(cam.position);
        if (out.lengthSq() < 1e-9) return false;
        out.normalize().multiplyScalar(500).add(cam.position);
      }
      return true;
    },
    getWorldRadius: () => 7.5,
    getDistanceScene: (vCam: THREE.Vector3) => vCam.distanceTo(getVirtualStarPos(tmpStarV)),
    refocus: () => {
      flyToCatalogStar(hit, camera, controls);
    },
  });

  return true;
}

/**
 * Flies smoothly to any catalog star and activates its real-time 3D photosphere closeup
 * (or full 3D Keplerian Gaia DR4 binary orbit system if the star is a cataloged binary).
 */
export function flyToCatalogStar(
  hit: PickedCatalogStarHit,
  camera: THREE.Camera,
  controls: OriginAwareControls
): boolean {
  const { star, displayName } = hit;
  clearActiveDeepSpaceTarget();

  // Upgrade iconic / DR4 binaries (Sirius, Alpha Centauri, Procyon, Albireo...) to 3D binary orbits
  const binCtrl = getActiveBinaryStarOrbits();
  const binaries = getLoadedGaiaDr4Binaries();
  if (binCtrl && config.enableBinaryStarOrbits !== false && binaries.length > 0) {
    const norm = displayName.trim().toLowerCase();
    const hip = star.hip;
    const binMatch = binaries.find(
      (b) =>
        (hip && b.hip === hip) ||
        (norm && (b.matchStarName?.toLowerCase() === norm || b.name.toLowerCase() === norm))
    );
    if (binMatch) {
      getActiveStarCloseup()?.clear();
      const binTarget = binCtrl.activateSystem(binMatch);
      focusOnObject(binTarget as FocusableObject, camera, controls);
      return true;
    }
  }

  binCtrl?.clear();
  const closeup = getActiveStarCloseup();
  if (closeup) {
    const starTarget = closeup.activateStar(star, displayName);
    focusOnObject(starTarget as FocusableObject, camera, controls);
    return true;
  }

  return false;
}

/**
 * Selects any of the 114 Messier / Deep-Sky Objects on the sky without moving the camera.
 * Automatically upgrades to dedicated 3D Galactic DSO or Extragalactic Landmark targets when available.
 */
export function selectCatalogDso(
  hit: PickedCatalogDsoHit,
  camera: THREE.Camera,
  controls: OriginAwareControls
): boolean {
  const { dso, dsoGroup, displayName } = hit;
  const galactic3DId = resolveGalacticDso3DId(dso.id);
  if (galactic3DId && selectGalacticDso3D(galactic3DId, controls)) {
    return true;
  }
  const extragalId = DSO_TO_EXTRAGALACTIC_ID[dso.id.toUpperCase()];
  if (extragalId && selectExtragalacticLandmark(extragalId, controls)) {
    return true;
  }

  if (isFocusModeActive()) {
    exitFocusMode(controls, true);
  }

  const distLy = Math.max(dso.distLy || 3000, 10);
  const targetEq = raDecDistLyToEqScene(dso.ra, dso.dec, distLy);
  const getTargetVirtual = (out: THREE.Vector3): THREE.Vector3 => {
    out.copy(targetEq);
    if (config.referencePlane === 'Ecliptic') {
      out.applyEuler(_eclipticEuler);
    }
    return out;
  };

  const distStr =
    distLy >= 1_000_000
      ? `${(distLy / 1_000_000).toFixed(1)} Mly`
      : `${Math.round(distLy).toLocaleString('en-US')} ly`;
  const tmpTargetV = new THREE.Vector3();

  setActiveDeepSpaceTarget({
    id: `dso:${dso.id}`,
    name: displayName,
    kind: dso.type || 'Deep-Sky Object',
    distMly: distLy / 1_000_000,
    summary: `${displayName}${dso.desig && dso.desig !== dso.id ? ` (${dso.desig})` : ''} is a ${dso.type.toLowerCase()} located ~${distStr} from Earth (apparent mag ${dso.mag.toFixed(1)}).`,
    getWorldPosition: (out: THREE.Vector3, cam?: THREE.Camera) => {
      const vCam = controls.getVirtualPosition?.();
      if (vCam) {
        getTargetVirtual(out).sub(vCam);
      } else {
        out
          .set(
            (dso.dirX ?? 0) * DSO_SHELL_RADIUS,
            (dso.dirY ?? 0) * DSO_SHELL_RADIUS,
            (dso.dirZ ?? 0) * DSO_SHELL_RADIUS
          )
          .applyMatrix4(dsoGroup.matrixWorld);
        if (cam) out.sub(cam.position);
      }
      if (out.lengthSq() < 1e-9) return false;
      out.normalize().multiplyScalar(500);
      if (cam) out.add(cam.position);
      return true;
    },
    getWorldRadius: () => Math.min(18, Math.max(9, (dso.sizeArcmin ?? 15) * 0.2)),
    getDistanceScene: (vCam: THREE.Vector3) => vCam.distanceTo(getTargetVirtual(tmpTargetV)),
    refocus: () => {
      flyToCatalogDso(hit, camera, controls);
    },
  });

  return true;
}

/**
 * Flies smoothly in 3D to any of the 114 Messier / Deep-Sky Objects.
 * Upgrades seamlessly to dedicated 3D Galactic nebulae/clusters, Extragalactic Hero Landmarks,
 * 3D Procedural Galaxies (for Messier galaxies like M32, M110, M83, M106, M94, M65/M66...),
 * or direct 3D spatial flight to real Gaia DR4 cluster coordinates (M44, M7, M6, M22, M35...).
 */
export function flyToCatalogDso(
  hit: PickedCatalogDsoHit,
  camera: THREE.Camera,
  controls: OriginAwareControls
): boolean {
  const { dso } = hit;
  const galactic3DId = resolveGalacticDso3DId(dso.id);
  if (galactic3DId && flyToGalacticDso3D(galactic3DId, controls)) {
    return true;
  }
  const extragalId = DSO_TO_EXTRAGALACTIC_ID[dso.id.toUpperCase()];
  if (extragalId && flyToExtragalacticLandmark(extragalId, controls)) {
    return true;
  }

  // Upgrade Messier galaxies (M32, M110, M83, M106, M65, M66, M94...) to full 3D galaxy closeups
  if (dso.category === 'galaxy') {
    const namedList = getLoadedNamedGalaxies();
    const idNorm = dso.id.replace(/\s+/g, '').toUpperCase();
    const desigNorm = (dso.desig || '').replace(/\s+/g, '').toUpperCase();
    const match = namedList.find((g) => {
      const gn = g.name.replace(/\s+/g, '').toUpperCase();
      return gn === idNorm || (desigNorm && gn === desigNorm);
    });
    if (match && getActiveGalaxyCloseup3D()?.flyToNamedGalaxy(match, controls)) {
      return true;
    }
  }

  // Direct 3D spatial flight to real galactic cluster / nebula coordinates
  selectCatalogDso(hit, camera, controls);
  const distLy = Math.max(dso.distLy || 3000, 50);
  const targetVirtual = raDecDistLyToEqScene(dso.ra, dso.dec, distLy);
  if (config.referencePlane === 'Ecliptic') {
    targetVirtual.applyEuler(_eclipticEuler);
  }
  const radiusLy = Math.max(
    8,
    Math.min(180, distLy * Math.tan(((dso.sizeArcmin ?? 20) / 60) * (Math.PI / 180) * 0.5))
  );
  const viewDist = radiusLy * 2.6 * SCENE_PER_LY;
  const viewDir = targetVirtual.lengthSq() > 1e-6
    ? targetVirtual.clone().normalize().negate()
    : new THREE.Vector3(0, 0.25, 1).normalize();
  const endCamPos = targetVirtual.clone().addScaledVector(viewDir, viewDist);
  startSmoothDeepSpaceFlight(controls, targetVirtual, endCamPos, 1400);
  return true;
}
