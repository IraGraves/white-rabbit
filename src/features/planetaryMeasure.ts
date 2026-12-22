/**
 * @file planetaryMeasure.ts
 * @description Cartographic Planetary Scale Bar + Interactive 3D Geodesic Distance & Area
 * Measurement Tool for Mars, Earth, Moon, and every Solar System planet / dwarf planet / moon.
 *
 * Features:
 * 1. Dynamic Cartographic Scale Bar (#wr-scale-bar, bottom-right):
 *    - Auto-appears whenever focused closely on a planetary body (alt < 12 body radii)
 *    - Exact ground scale computed from analytical center-ray sphere intersection + NASA/IAU
 *      mean planetary radius + camera FOV + viewport height
 *    - Clean 1-2-5 metric steps (50 m -> 200 m -> 1 km -> 50 km -> 500 km -> 5,000 km)
 *      plus live surface altitude readout; clicking the scale bar toggles Measure Mode!
 * 2. Interactive 3D Geodesic Surface Ruler & Area Polygon:
 *    - Modes: Distance (multi-segment geodesic polyline) & Area (spherical polygon with
 *      exact van Oosterom & Strackee solid-angle spherical excess in km²)
 *    - Locked directly to the focused planet's local coordinate frame (rotates & orbits with it!)
 *    - Analytic horizon occlusion in GLSL (never buried inside S2 mountain relief, never bleeds
 *      through the far side of the globe)
 *    - Live cursor rubber-band geodesic preview, floating segment distance badges, azimuth
 *      bearing, and intuitive real-world scale comparisons (e.g. Olympus Mons, Berlin–Munich)
 *    - Full Orbit/Pan/Zoom preserved while measuring (clean clicks < 5 px place points)
 */
import * as THREE from 'three';
import { LineBasicNodeMaterial, MeshBasicNodeMaterial, PointsNodeMaterial } from 'three/webgpu';
import {
  clamp,
  dot,
  float,
  Fn,
  If,
  instancedBufferAttribute,
  length,
  mix,
  normalize,
  positionLocal,
  smoothstep,
  uniform,
  uv,
  vec3,
  vec4,
  Discard,
} from 'three/tsl';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';
import type { FrameUpdateContext, ISimulationSubsystem } from '../core/subsystem';
import { getLocale } from '../i18n';
import { getUIPreferences, UI_PREFS_CHANGE_EVENT } from '../ui/modules/uiPreferences';
import { getCameraMode } from './cameraNavigation';
import { FOCUS_CHANGE_EVENT, getFocusedObject } from './focusMode';
import { getActiveTourState } from './tourEngine';

export type MeasureSubMode = 'distance' | 'area';

export interface MeasureTelemetry {
  active: boolean;
  subMode: MeasureSubMode;
  bodyName: string | null;
  pointCount: number;
  totalDistanceKm: number;
  areaKm2: number;
  scaleBarVisible: boolean;
  scaleStepKm: number;
  scaleBarPx: number;
  altitudeKm: number;
}

export const MEASURE_STATE_EVENT = 'whiterabbit:measure-state-changed';

/** Official NASA / IAU mean planetary & lunar radii in kilometers */
export const BODY_MEAN_RADIUS_KM: Readonly<Record<string, number>> = {
  sun: 695700,
  mercury: 2439.7,
  venus: 6051.8,
  earth: 6371.0,
  moon: 1737.4,
  mars: 3389.5,
  phobos: 11.27,
  deimos: 6.2,
  jupiter: 69911,
  io: 1821.6,
  europa: 1560.8,
  ganymede: 2634.1,
  callisto: 2410.3,
  saturn: 58232,
  mimas: 198.2,
  enceladus: 252.1,
  tethys: 531.1,
  dione: 561.4,
  rhea: 763.8,
  titan: 2574.7,
  iapetus: 734.5,
  uranus: 25362,
  miranda: 235.8,
  ariel: 578.9,
  umbriel: 584.7,
  titania: 788.4,
  oberon: 761.4,
  neptune: 24622,
  triton: 1353.4,
  ceres: 469.7,
  vesta: 262.7,
  pluto: 1188.3,
  charon: 606.0,
  haumea: 780,
  makemake: 715,
  eris: 1163,
};

const NICE_STEPS_KM = [
  0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000,
  20000, 50000, 100000, 200000, 500000,
];

/** Returns exact NASA/IAU mean radius in km for any Solar System body. */
export function getBodyRealRadiusKm(bodyName: string, fallbackRelativeRadius = 1): number {
  const key = bodyName.trim().toLowerCase();
  if (key in BODY_MEAN_RADIUS_KM) return BODY_MEAN_RADIUS_KM[key];
  return Math.max(0.5, fallbackRelativeRadius * 6371.0);
}

/**
 * Exact great-circle geodesic distance (km) between two unit vectors on a sphere of `radiusKm`.
 * Uses chord-length `2 * asin(|u1 - u2| / 2)` for full numerical stability even down to meters!
 */
export function geodesicDistanceKm(
  u1: THREE.Vector3,
  u2: THREE.Vector3,
  radiusKm: number
): number {
  const dx = u1.x - u2.x;
  const dy = u1.y - u2.y;
  const dz = u1.z - u2.z;
  const chord = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const centralAngle = 2 * Math.asin(Math.min(1, chord * 0.5));
  return centralAngle * radiusKm;
}

/** Converts planet-local unit vector to geographic latitude / longitude (matching S2 & Nomenclature). */
export function unitVecToLatLonDeg(u: THREE.Vector3): { latDeg: number; lonDeg: number } {
  const latDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(u.y, -1, 1)));
  const lonDeg = THREE.MathUtils.radToDeg(Math.atan2(-u.z, u.x));
  return { latDeg, lonDeg };
}

/** Initial forward azimuth bearing in degrees [0, 360) from unit vector `u1` toward `u2`. */
export function initialBearingDeg(u1: THREE.Vector3, u2: THREE.Vector3): number {
  const a = unitVecToLatLonDeg(u1);
  const b = unitVecToLatLonDeg(u2);
  const lat1 = THREE.MathUtils.degToRad(a.latDeg);
  const lat2 = THREE.MathUtils.degToRad(b.latDeg);
  const dLon = THREE.MathUtils.degToRad(b.lonDeg - a.lonDeg);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (THREE.MathUtils.radToDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Exact spherical polygon area (km²) via van Oosterom & Strackee signed solid-angle summation.
 * Numerically exact from tiny sub-km² craters up to continental/hemispheric polygons with zero
 * pole singularities!
 */
export function sphericalPolygonAreaKm2(unitPoints: readonly THREE.Vector3[], radiusKm: number): number {
  const n = unitPoints.length;
  if (n < 3) return 0;

  // Fan triangles from vertex 0 using signed solid angle Ω of spherical triangle (a, b, c):
  // tan(Ω / 2) = det(a, b, c) / (1 + a·b + b·c + c·a)
  const a = unitPoints[0];
  let totalSolidAngle = 0;
  for (let i = 1; i < n - 1; i++) {
    const b = unitPoints[i];
    const c = unitPoints[i + 1];
    // Triple product a · (b × c)
    const cx = b.y * c.z - b.z * c.y;
    const cy = b.z * c.x - b.x * c.z;
    const cz = b.x * c.y - b.y * c.x;
    const det = a.x * cx + a.y * cy + a.z * cz;
    const denom = 1 + a.dot(b) + b.dot(c) + c.dot(a);
    totalSolidAngle += 2 * Math.atan2(det, denom);
  }
  const absOmega = Math.abs(totalSolidAngle);
  // Handle complement if winding exceeded hemisphere
  const effectiveOmega = absOmega > 2 * Math.PI ? 4 * Math.PI - absOmega : absOmega;
  return effectiveOmega * radiusKm * radiusKm;
}

/** Selects the cleanest cartographic 1-2-5 metric scale bar step fitting within [minPx, maxPx]. */
export function chooseNiceScaleStep(
  kmPerPx: number,
  minPx = 74,
  maxPx = 176
): { stepKm: number; barPx: number } {
  if (!Number.isFinite(kmPerPx) || kmPerPx <= 0) {
    return { stepKm: 100, barPx: 100 };
  }
  const targetKm = kmPerPx * ((minPx + maxPx) * 0.5);
  let best = NICE_STEPS_KM[0];
  let bestErr = Number.POSITIVE_INFINITY;
  for (const step of NICE_STEPS_KM) {
    const px = step / kmPerPx;
    if (px >= minPx && px <= maxPx) {
      const err = Math.abs(step - targetKm);
      if (err < bestErr) {
        bestErr = err;
        best = step;
      }
    }
  }
  if (bestErr === Number.POSITIVE_INFINITY) {
    // Fallback to nearest step in log space
    best = NICE_STEPS_KM.reduce((acc, s) =>
      Math.abs(Math.log(s / targetKm)) < Math.abs(Math.log(acc / targetKm)) ? s : acc
    );
  }
  const barPx = THREE.MathUtils.clamp(best / kmPerPx, 52, 196);
  return { stepKm: best, barPx };
}

export function formatDistanceKm(km: number): string {
  const loc = getLocale() === 'de' ? 'de-DE' : 'en-US';
  if (km < 1) {
    const meters = Math.round(km * 1000);
    return `${meters.toLocaleString(loc)} m`;
  }
  if (km < 10) {
    return `${km.toLocaleString(loc, { maximumFractionDigits: 2 })} km`;
  }
  if (km < 100) {
    return `${km.toLocaleString(loc, { maximumFractionDigits: 1 })} km`;
  }
  return `${Math.round(km).toLocaleString(loc)} km`;
}

export function formatAreaKm2(km2: number): string {
  const loc = getLocale() === 'de' ? 'de-DE' : 'en-US';
  if (km2 < 0.1) {
    const ha = km2 * 100;
    return `${ha.toLocaleString(loc, { maximumFractionDigits: 1 })} ha`;
  }
  if (km2 < 10) {
    return `${km2.toLocaleString(loc, { maximumFractionDigits: 2 })} km²`;
  }
  if (km2 < 1000) {
    return `${km2.toLocaleString(loc, { maximumFractionDigits: 1 })} km²`;
  }
  if (km2 >= 1_000_000) {
    return `${(km2 / 1_000_000).toLocaleString(loc, { maximumFractionDigits: 2 })}M km²`;
  }
  return `${Math.round(km2).toLocaleString(loc)} km²`;
}

function getScaleComparisonHint(distKm: number, areaKm2: number, subMode: MeasureSubMode): string {
  const isDe = getLocale() === 'de';
  if (subMode === 'area' && areaKm2 > 0) {
    if (areaKm2 < 1500) {
      const ratio = areaKm2 / 891.8; // Berlin ~892 km²
      return isDe ? `≈ ${ratio.toFixed(1)}× Berlin` : `≈ ${ratio.toFixed(1)}× Berlin`;
    }
    if (areaKm2 < 85_000) {
      const ratio = areaKm2 / 41_285; // Switzerland
      return isDe ? `≈ ${ratio.toFixed(1)}× Schweiz` : `≈ ${ratio.toFixed(1)}× Switzerland`;
    }
    if (areaKm2 < 1_500_000) {
      const ratio = areaKm2 / 357_588; // Germany
      return isDe ? `≈ ${ratio.toFixed(1)}× Deutschland` : `≈ ${ratio.toFixed(1)}× Germany`;
    }
    const ratio = areaKm2 / 10_180_000; // Europe
    return isDe ? `≈ ${ratio.toFixed(1)}× Europa` : `≈ ${ratio.toFixed(1)}× Europe`;
  }
  if (distKm > 0) {
    if (distKm < 25) {
      const ratio = distKm / 4.2; // Central Park / small crater
      return isDe ? `≈ ${ratio.toFixed(1)}× Manhattan-Breite` : `≈ ${ratio.toFixed(1)}× Manhattan width`;
    }
    if (distKm < 1200) {
      const ratio = distKm / 504; // Berlin–Munich
      return isDe ? `≈ ${ratio.toFixed(1)}× Berlin–München` : `≈ ${ratio.toFixed(1)}× Berlin–Munich`;
    }
    if (distKm < 6000) {
      const ratio = distKm / 4000; // Valles Marineris length
      return `≈ ${ratio.toFixed(1)}× Valles Marineris`;
    }
    const ratio = distKm / 12742; // Earth diameter
    return isDe ? `≈ ${ratio.toFixed(1)}× Erddurchmesser` : `≈ ${ratio.toFixed(1)}× Earth Ø`;
  }
  return '';
}

function compassFromBearing(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

/** Analytical ray-sphere intersection in world space; returns nearest positive hit distance t, or null. */
function intersectRaySphere(
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  center: THREE.Vector3,
  radius: number,
  outHit?: THREE.Vector3
): number | null {
  const ocx = origin.x - center.x;
  const ocy = origin.y - center.y;
  const ocz = origin.z - center.z;
  const b = ocx * dir.x + ocy * dir.y + ocz * dir.z;
  const c = ocx * ocx + ocy * ocy + ocz * ocz - radius * radius;
  const disc = b * b - c;
  if (disc < 0) return null;
  const sqrtD = Math.sqrt(disc);
  let t = -b - sqrtD;
  if (t < 0) t = -b + sqrtD;
  if (t < 0) return null;
  if (outHit) {
    outHit.copy(origin).addScaledVector(dir, t);
  }
  return t;
}

/** Builds a smooth spherical slerp arc between two unit vectors on sphere of radius `r`. */
function appendGeodesicArcPoints(
  u1: THREE.Vector3,
  u2: THREE.Vector3,
  r: number,
  out: number[],
  segments = 36
): void {
  const dot = THREE.MathUtils.clamp(u1.dot(u2), -1, 1);
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;
    if (sinO < 1e-5) {
      x = u1.x + (u2.x - u1.x) * t;
      y = u1.y + (u2.y - u1.y) * t;
      z = u1.z + (u2.z - u1.z) * t;
    } else {
      const w1 = Math.sin((1 - t) * omega) / sinO;
      const w2 = Math.sin(t * omega) / sinO;
      x = u1.x * w1 + u2.x * w2;
      y = u1.y * w1 + u2.y * w2;
      z = u1.z * w1 + u2.z * w2;
    }
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    out.push((x / len) * r, (y / len) * r, (z / len) * r);
  }
}

/** Subdivides a spherical triangle onto the unit sphere so polygon fills hug planet curvature cleanly. */
function appendSphericalTriangle(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  r: number,
  depth: number,
  out: number[]
): void {
  if (depth <= 0) {
    out.push(a.x * r, a.y * r, a.z * r, b.x * r, b.y * r, b.z * r, c.x * r, c.y * r, c.z * r);
    return;
  }
  const ab = a.clone().add(b).normalize();
  const bc = b.clone().add(c).normalize();
  const ca = c.clone().add(a).normalize();
  appendSphericalTriangle(a, ab, ca, r, depth - 1, out);
  appendSphericalTriangle(ab, b, bc, r, depth - 1, out);
  appendSphericalTriangle(ca, bc, c, r, depth - 1, out);
  appendSphericalTriangle(ab, bc, ca, r, depth - 1, out);
}

let activeController: PlanetaryMeasureController | null = null;

export function getActivePlanetaryMeasure(): PlanetaryMeasureController | null {
  return activeController;
}

export function isPlanetaryMeasureActive(): boolean {
  return activeController?.isMeasureActive() ?? false;
}

export function togglePlanetaryMeasureMode(subMode?: MeasureSubMode): boolean {
  return activeController?.toggleMeasureMode(subMode) ?? false;
}

export class PlanetaryMeasureController implements ISimulationSubsystem {
  public readonly name = 'planetaryMeasure';

  private readonly domElement: HTMLElement;
  private camera: THREE.Camera | null = null;

  // --- Scale Bar DOM (#wr-scale-bar) ---
  private scaleBarEl: HTMLDivElement | null = null;
  private scaleLabelEl: HTMLSpanElement | null = null;
  private scaleAltEl: HTMLSpanElement | null = null;
  private scaleRuleEl: HTMLDivElement | null = null;
  private lastScaleVisible = false;
  private lastScaleStepKm = 0;
  private lastScaleBarPx = 0;
  private lastAltitudeKm = 0;

  // --- Measure Mode HUD Pill (#wr-measure-hud) & Floating Segment Labels ---
  private measureHudEl: HTMLDivElement | null = null;
  private measureReadoutEl: HTMLSpanElement | null = null;
  private measureSubEl: HTMLSpanElement | null = null;
  private labelsLayerEl: HTMLDivElement | null = null;
  private segmentLabelEls: HTMLDivElement[] = [];

  // --- Measure Mode State ---
  private measureActive = false;
  private subMode: MeasureSubMode = 'distance';
  private boundMesh: THREE.Object3D | null = null;
  private boundBodyName: string | null = null;
  private boundBaseRadius = 1;
  private boundRealRadiusKm = 6371;
  private pointsLocalUnit: THREE.Vector3[] = [];
  private hoverLocalUnit: THREE.Vector3 | null = null;
  private totalDistanceKm = 0;
  private areaKm2 = 0;

  // --- 3D Visuals (parented to boundMesh so everything rotates & orbits with the planet!) ---
  private overlayGroup: THREE.Group;
  private lineMat: LineBasicNodeMaterial & { uniforms: { uColor: { value: THREE.Color }; uOpacity: { value: number }; uCamDirLocal: { value: THREE.Vector3 }; uHorizonCos: { value: number } } };
  private previewLineMat: LineBasicNodeMaterial & { uniforms: { uColor: { value: THREE.Color }; uOpacity: { value: number }; uCamDirLocal: { value: THREE.Vector3 }; uHorizonCos: { value: number } } };
  private fillMat: MeshBasicNodeMaterial & { uniforms: { uColor: { value: THREE.Color }; uOpacity: { value: number }; uCamDirLocal: { value: THREE.Vector3 }; uHorizonCos: { value: number } } };
  private pointsMat: PointsNodeMaterial & { uniforms: { uCamDirLocal: { value: THREE.Vector3 }; uHorizonCos: { value: number }; uPixelRatio: { value: number } } };
  private pinPosAttr: THREE.InstancedBufferAttribute;
  private readonly pinPosBuf = new Float32Array(256 * 3);

  private mainLine: THREE.Line;
  private previewLine: THREE.Line;
  private fillMesh: THREE.Mesh;
  private pinsPoints: THREE.Sprite;

  // Pointer click-vs-drag tracking
  private downX = 0;
  private downY = 0;
  private downOnCanvas = false;

  // Scratch vectors (0 GC per frame)
  private readonly tmpCamWorld = new THREE.Vector3();
  private readonly tmpBodyWorld = new THREE.Vector3();
  private readonly tmpWorldScale = new THREE.Vector3();
  private readonly tmpWorldQuat = new THREE.Quaternion();
  private readonly tmpInvQuat = new THREE.Quaternion();
  private readonly tmpRayDir = new THREE.Vector3();
  private readonly tmpHitWorld = new THREE.Vector3();
  private readonly tmpLocalCamDir = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpMid = new THREE.Vector3();
  private readonly tmpRaycaster = new THREE.Raycaster();
  private readonly tmpNdc = new THREE.Vector2();

  private readonly onPointerDownBound: (e: PointerEvent) => void;
  private readonly onPointerMoveBound: (e: PointerEvent) => void;
  private readonly onPointerUpBound: (e: PointerEvent) => void;
  private readonly onContextMenuBound: (e: MouseEvent) => void;
  private readonly onKeyDownBound: (e: KeyboardEvent) => void;
  private readonly onFocusChangedBound: () => void;
  private readonly onPrefsChangedBound: () => void;

  constructor(domElement: HTMLElement) {
    this.domElement = domElement;
    activeController = this;

    // Shared horizon-occluded TSL materials (always crisp above S2 mountains, hidden behind planet limb!)
    const makeHorizonLineMat = (colorHex: number, opacity: number) => {
      const uColor = uniform(new THREE.Color(colorHex));
      const uOpacity = uniform(opacity);
      const uCamDirLocal = uniform(new THREE.Vector3(0, 0, 1));
      const uHorizonCos = uniform(0.0);
      const mat = new LineBasicNodeMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }) as typeof this.lineMat;
      mat.colorNode = Fn(() => {
        const facing = dot(normalize(positionLocal), normalize(uCamDirLocal));
        const vis = smoothstep(uHorizonCos.sub(0.03), uHorizonCos.add(0.02), facing);
        If(vis.lessThan(0.02), () => {
          Discard();
        });
        return vec4(uColor, uOpacity.mul(vis));
      })();
      mat.uniforms = {
        uColor: uColor as unknown as { value: THREE.Color },
        uOpacity: uOpacity as unknown as { value: number },
        uCamDirLocal: uCamDirLocal as unknown as { value: THREE.Vector3 },
        uHorizonCos: uHorizonCos as unknown as { value: number },
      };
      return mat;
    };

    this.lineMat = makeHorizonLineMat(0x52f2ff, 0.96);
    this.previewLineMat = makeHorizonLineMat(0xffdf7a, 0.72);

    {
      const uColor = uniform(new THREE.Color(0x36e6ff));
      const uOpacity = uniform(0.24);
      const uCamDirLocal = uniform(new THREE.Vector3(0, 0, 1));
      const uHorizonCos = uniform(0.0);
      const mat = new MeshBasicNodeMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      }) as typeof this.fillMat;
      mat.colorNode = Fn(() => {
        const facing = dot(normalize(positionLocal), normalize(uCamDirLocal));
        const vis = smoothstep(uHorizonCos.sub(0.02), uHorizonCos.add(0.03), facing);
        If(vis.lessThan(0.02), () => {
          Discard();
        });
        return vec4(uColor, uOpacity.mul(vis));
      })();
      mat.uniforms = {
        uColor: uColor as unknown as { value: THREE.Color },
        uOpacity: uOpacity as unknown as { value: number },
        uCamDirLocal: uCamDirLocal as unknown as { value: THREE.Vector3 },
        uHorizonCos: uHorizonCos as unknown as { value: number },
      };
      this.fillMat = mat;
    }

    this.pinPosAttr = makeInstancedAttr(this.pinPosBuf, 3, THREE.DynamicDrawUsage);
    {
      const uCamDirLocal = uniform(new THREE.Vector3(0, 0, 1));
      const uHorizonCos = uniform(0.0);
      const uPixelRatio = uniform(Math.min(window.devicePixelRatio || 1, 2));
      const pinPosNode = instancedBufferAttribute<'vec3'>(this.pinPosAttr);
      const mat = new PointsNodeMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        sizeAttenuation: false,
      }) as typeof this.pointsMat;
      mat.positionNode = pinPosNode;
      mat.sizeNode = float(11.0);
      mat.colorNode = Fn(() => {
        const facing = dot(normalize(pinPosNode), normalize(uCamDirLocal));
        const vis = smoothstep(uHorizonCos.sub(0.03), uHorizonCos.add(0.02), facing);
        If(vis.lessThan(0.02), () => {
          Discard();
        });
        const r = length(uv().sub(0.5));
        If(r.greaterThan(0.5), () => {
          Discard();
        });
        const core = smoothstep(0.32, 0.14, r);
        const ring = smoothstep(0.5, 0.36, r).mul(smoothstep(0.24, 0.34, r));
        const col = mix(vec3(0.32, 0.95, 1.0), vec3(1.0, 1.0, 1.0), core);
        const alpha = clamp(core.add(ring.mul(0.92)), 0.0, 1.0).mul(vis);
        return vec4(col, alpha);
      })();
      mat.uniforms = {
        uCamDirLocal: uCamDirLocal as unknown as { value: THREE.Vector3 },
        uHorizonCos: uHorizonCos as unknown as { value: number },
        uPixelRatio: uPixelRatio as unknown as { value: number },
      };
      this.pointsMat = mat;
    }

    this.overlayGroup = new THREE.Group();
    this.overlayGroup.name = 'PlanetaryMeasureOverlay';
    this.overlayGroup.visible = false;
    this.overlayGroup.renderOrder = 62;

    this.mainLine = new THREE.Line(new THREE.BufferGeometry(), this.lineMat);
    this.mainLine.frustumCulled = false;
    this.mainLine.renderOrder = 63;

    this.previewLine = new THREE.Line(new THREE.BufferGeometry(), this.previewLineMat);
    this.previewLine.frustumCulled = false;
    this.previewLine.renderOrder = 62;

    this.fillMesh = new THREE.Mesh(new THREE.BufferGeometry(), this.fillMat);
    this.fillMesh.frustumCulled = false;
    this.fillMesh.renderOrder = 61;

    this.pinsPoints = createInstancedPointsSprite(this.pointsMat, 0, 'PlanetaryMeasurePins');
    this.pinsPoints.renderOrder = 64;

    this.overlayGroup.add(this.fillMesh, this.previewLine, this.mainLine, this.pinsPoints);

    this.initDOM();

    this.onPointerDownBound = (e) => this.handlePointerDown(e);
    this.onPointerMoveBound = (e) => this.handlePointerMove(e);
    this.onPointerUpBound = (e) => this.handlePointerUp(e);
    this.onContextMenuBound = (e) => this.handleContextMenu(e);
    this.onKeyDownBound = (e) => this.handleKeyDown(e);
    this.onFocusChangedBound = () => this.handleFocusChange();
    this.onPrefsChangedBound = () => this.syncPrefsVisibility();

    this.domElement.addEventListener('pointerdown', this.onPointerDownBound, { passive: true });
    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    window.addEventListener('pointerup', this.onPointerUpBound);
    this.domElement.addEventListener('contextmenu', this.onContextMenuBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener(FOCUS_CHANGE_EVENT, this.onFocusChangedBound);
    window.addEventListener(UI_PREFS_CHANGE_EVENT, this.onPrefsChangedBound);
  }

  private initDOM(): void {
    if (typeof document === 'undefined') return;

    // 1. Dynamic Cartographic Scale Bar (bottom-right, 0 UI overlaps)
    const bar = document.createElement('div');
    bar.id = 'wr-scale-bar';
    bar.className = 'wr-scale-bar';
    bar.title = 'Click to measure distance & area on surface';
    bar.innerHTML = `
      <div class="wr-scale-bar-top">
        <span class="wr-scale-bar-val">100 km</span>
        <span class="wr-scale-bar-alt">Alt 500 km</span>
      </div>
      <div class="wr-scale-bar-rule">
        <span class="wr-scale-tick left"></span>
        <span class="wr-scale-tick mid"></span>
        <span class="wr-scale-tick right"></span>
      </div>
    `;
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMeasureMode();
    });
    document.body.appendChild(bar);
    this.scaleBarEl = bar;
    this.scaleLabelEl = bar.querySelector('.wr-scale-bar-val');
    this.scaleAltEl = bar.querySelector('.wr-scale-bar-alt');
    this.scaleRuleEl = bar.querySelector('.wr-scale-bar-rule');

    // 2. Interactive Measure Mode HUD Pill (top-center, below Quickbar — 0 UI overlaps)
    const hud = document.createElement('div');
    hud.id = 'wr-measure-hud';
    hud.className = 'wr-measure-hud';
    hud.setAttribute('role', 'toolbar');
    hud.setAttribute('aria-label', 'Surface Measurement');
    hud.innerHTML = `
      <div class="wr-measure-modes">
        <button type="button" class="wr-measure-tab active" data-mode="distance">Distance</button>
        <button type="button" class="wr-measure-tab" data-mode="area">Area</button>
      </div>
      <span class="wr-measure-sep"></span>
      <div class="wr-measure-readout">
        <span class="wr-measure-main">Click surface to measure</span>
        <span class="wr-measure-sub"></span>
      </div>
      <span class="wr-measure-sep"></span>
      <div class="wr-measure-actions">
        <button type="button" class="wr-measure-btn" data-act="undo" title="Undo last point (Backspace)">Undo</button>
        <button type="button" class="wr-measure-btn" data-act="clear" title="Clear measurement">Clear</button>
        <button type="button" class="wr-measure-btn wr-measure-close" data-act="close" title="Exit Measure (Esc)" aria-label="Exit Measure">×</button>
      </div>
    `;
    hud.querySelectorAll<HTMLButtonElement>('.wr-measure-tab').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mode = btn.dataset.mode as MeasureSubMode;
        if (mode === 'distance' || mode === 'area') {
          this.setSubMode(mode);
        }
      });
    });
    hud.querySelectorAll<HTMLButtonElement>('.wr-measure-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = btn.dataset.act;
        if (act === 'undo') this.undoPoint();
        else if (act === 'clear') this.clearPoints();
        else if (act === 'close') this.setMeasureActive(false);
      });
    });
    document.body.appendChild(hud);
    this.measureHudEl = hud;
    this.measureReadoutEl = hud.querySelector('.wr-measure-main');
    this.measureSubEl = hud.querySelector('.wr-measure-sub');

    // 3. Floating Screen-Space Segment Distance Labels
    const layer = document.createElement('div');
    layer.id = 'wr-measure-labels';
    layer.className = 'wr-measure-labels';
    document.body.appendChild(layer);
    this.labelsLayerEl = layer;
  }

  public isMeasureActive(): boolean {
    return this.measureActive;
  }

  public setSubMode(mode: MeasureSubMode): void {
    if (this.subMode === mode) return;
    this.subMode = mode;
    this.measureHudEl?.querySelectorAll<HTMLButtonElement>('.wr-measure-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    this.rebuildGeometry();
    this.updateReadout();
    this.emitState();
  }

  public toggleMeasureMode(subMode?: MeasureSubMode): boolean {
    if (subMode && this.measureActive && this.subMode !== subMode) {
      this.setSubMode(subMode);
      return true;
    }
    if (subMode) this.setSubMode(subMode);
    this.setMeasureActive(!this.measureActive);
    return this.measureActive;
  }

  public setMeasureActive(active: boolean): void {
    if (active) {
      const focused = getFocusedObject();
      if (!focused?.mesh) {
        this.measureActive = false;
        this.syncHudVisibility();
        return;
      }
      const name = typeof focused.data?.name === 'string' ? focused.data.name : 'Body';
      const radius = typeof focused.data?.radius === 'number' ? focused.data.radius : 1;
      this.attachToFocused(focused.mesh, name, radius);
    }
    this.measureActive = active;
    if (!active) {
      this.clearPoints();
      this.hoverLocalUnit = null;
      this.overlayGroup.visible = false;
    } else {
      this.overlayGroup.visible = true;
    }
    document.body.classList.toggle('wr-measuring', this.measureActive);
    this.syncHudVisibility();
    this.updateReadout();
    this.emitState();
  }

  public undoPoint(): void {
    if (this.pointsLocalUnit.length === 0) return;
    this.pointsLocalUnit.pop();
    this.rebuildGeometry();
    this.updateReadout();
    this.emitState();
  }

  public clearPoints(): void {
    this.pointsLocalUnit = [];
    this.totalDistanceKm = 0;
    this.areaKm2 = 0;
    this.rebuildGeometry();
    this.clearSegmentLabels();
    this.updateReadout();
    this.emitState();
  }

  private attachToFocused(mesh: THREE.Object3D, bodyName: string, baseRadius: number): void {
    if (this.boundMesh === mesh) return;
    this.clearPoints();
    if (this.overlayGroup.parent) {
      this.overlayGroup.parent.remove(this.overlayGroup);
    }
    this.boundMesh = mesh;
    this.boundBodyName = bodyName;
    this.boundBaseRadius = Math.max(1e-4, baseRadius);
    this.boundRealRadiusKm = getBodyRealRadiusKm(bodyName, baseRadius);
    mesh.add(this.overlayGroup);
  }

  private handleFocusChange(): void {
    const focused = getFocusedObject();
    if (!focused?.mesh) {
      if (this.measureActive) this.setMeasureActive(false);
      this.boundMesh = null;
      this.boundBodyName = null;
      return;
    }
    if (this.boundMesh !== focused.mesh) {
      if (this.measureActive) {
        const name = typeof focused.data?.name === 'string' ? focused.data.name : 'Body';
      const radius = typeof focused.data?.radius === 'number' ? focused.data.radius : 1;
      this.attachToFocused(focused.mesh, name, radius);
        this.overlayGroup.visible = true;
        this.updateReadout();
        this.emitState();
      }
    }
  }

  private syncPrefsVisibility(): void {
    if (!getUIPreferences().showScaleBar && this.scaleBarEl) {
      this.scaleBarEl.classList.remove('visible');
      this.lastScaleVisible = false;
    }
  }

  private syncHudVisibility(): void {
    if (!this.measureHudEl) return;
    this.measureHudEl.classList.toggle('visible', this.measureActive);
    this.scaleBarEl?.classList.toggle('measuring', this.measureActive);
  }

  private emitState(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(MEASURE_STATE_EVENT, { detail: this.getTelemetry() }));
    }
  }

  /** Casts screen pointer `(clientX, clientY)` onto the currently focused planet's sphere in local unit coords. */
  private pickPlanetLocalUnit(clientX: number, clientY: number): THREE.Vector3 | null {
    if (!this.camera || !this.boundMesh) return null;
    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this.tmpNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.tmpRaycaster.setFromCamera(this.tmpNdc, this.camera);

    this.boundMesh.getWorldPosition(this.tmpBodyWorld);
    this.boundMesh.getWorldScale(this.tmpWorldScale);
    const worldRadius = Math.max(1e-5, this.boundBaseRadius * this.tmpWorldScale.x);

    const t = intersectRaySphere(
      this.tmpRaycaster.ray.origin,
      this.tmpRaycaster.ray.direction,
      this.tmpBodyWorld,
      worldRadius,
      this.tmpHitWorld
    );
    if (t === null) return null;

    this.boundMesh.getWorldQuaternion(this.tmpWorldQuat);
    this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
    return this.tmpHitWorld
      .sub(this.tmpBodyWorld)
      .applyQuaternion(this.tmpInvQuat)
      .normalize()
      .clone();
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.measureActive || e.button !== 0) return;
    this.downOnCanvas = e.target === this.domElement;
    this.downX = e.clientX;
    this.downY = e.clientY;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.measureActive || !this.boundMesh) return;
    if (e.target !== this.domElement) {
      if (this.hoverLocalUnit) {
        this.hoverLocalUnit = null;
        this.rebuildPreviewLine();
      }
      return;
    }
    const hit = this.pickPlanetLocalUnit(e.clientX, e.clientY);
    this.hoverLocalUnit = hit;
    this.rebuildPreviewLine();
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.measureActive || !this.downOnCanvas || e.button !== 0) return;
    this.downOnCanvas = false;
    const dx = e.clientX - this.downX;
    const dy = e.clientY - this.downY;
    // Preserve orbit/pan dragging: only treat crisp < 5px clicks as point drops!
    if (dx * dx + dy * dy > 25) return;

    const hit = this.pickPlanetLocalUnit(e.clientX, e.clientY);
    if (!hit) return;

    this.pointsLocalUnit.push(hit);
    this.rebuildGeometry();
    this.updateReadout();
    this.emitState();
  }

  private handleContextMenu(e: MouseEvent): void {
    if (!this.measureActive || this.pointsLocalUnit.length === 0) return;
    e.preventDefault();
    this.undoPoint();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (!this.measureActive) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.setMeasureActive(false);
    } else if (e.key === 'Backspace' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z')) {
      e.preventDefault();
      this.undoPoint();
    }
  }

  private rebuildGeometry(): void {
    const pts = this.pointsLocalUnit;
    const r = this.boundBaseRadius * 1.0012;

    // 1. Waypoint Pins (instanced Sprite with PointsNodeMaterial)
    const count = Math.min(pts.length, 256);
    for (let i = 0; i < count; i++) {
      this.pinPosBuf[i * 3] = pts[i].x * r;
      this.pinPosBuf[i * 3 + 1] = pts[i].y * r;
      this.pinPosBuf[i * 3 + 2] = pts[i].z * r;
    }
    this.pinPosAttr.needsUpdate = true;
    this.pinsPoints.count = count;
    this.pinsPoints.visible = count > 0;

    // 2. Geodesic Arc Polyline (+ closing edge in Area mode)
    const lineVerts: number[] = [];
    let totalKm = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      appendGeodesicArcPoints(pts[i], pts[i + 1], r, lineVerts, 36);
      totalKm += geodesicDistanceKm(pts[i], pts[i + 1], this.boundRealRadiusKm);
    }
    if (this.subMode === 'area' && pts.length >= 3) {
      appendGeodesicArcPoints(pts[pts.length - 1], pts[0], r, lineVerts, 36);
      totalKm += geodesicDistanceKm(pts[pts.length - 1], pts[0], this.boundRealRadiusKm);
    }
    this.totalDistanceKm = totalKm;

    this.mainLine.geometry.dispose();
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
    this.mainLine.geometry = lineGeo;

    // 3. Spherical Polygon Fill (Area mode with >= 3 points)
    const fillVerts: number[] = [];
    if (this.subMode === 'area' && pts.length >= 3) {
      this.areaKm2 = sphericalPolygonAreaKm2(pts, this.boundRealRadiusKm);
      const subdiv = pts.length <= 6 ? 3 : 2;
      for (let i = 1; i < pts.length - 1; i++) {
        appendSphericalTriangle(pts[0], pts[i], pts[i + 1], r, subdiv, fillVerts);
      }
    } else {
      this.areaKm2 = 0;
    }
    this.fillMesh.geometry.dispose();
    const fillGeo = new THREE.BufferGeometry();
    fillGeo.setAttribute('position', new THREE.Float32BufferAttribute(fillVerts, 3));
    this.fillMesh.geometry = fillGeo;
    this.fillMesh.visible = fillVerts.length > 0;

    this.rebuildPreviewLine();
    this.syncSegmentLabelPool();
  }

  private rebuildPreviewLine(): void {
    const verts: number[] = [];
    if (this.measureActive && this.hoverLocalUnit && this.pointsLocalUnit.length >= 1) {
      const r = this.boundBaseRadius * 1.0012;
      const last = this.pointsLocalUnit[this.pointsLocalUnit.length - 1];
      appendGeodesicArcPoints(last, this.hoverLocalUnit, r, verts, 24);
      if (this.subMode === 'area' && this.pointsLocalUnit.length >= 2) {
        appendGeodesicArcPoints(this.hoverLocalUnit, this.pointsLocalUnit[0], r, verts, 24);
      }
    }
    this.previewLine.geometry.dispose();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    this.previewLine.geometry = geo;
    this.previewLine.visible = verts.length > 0;
  }

  private clearSegmentLabels(): void {
    for (const el of this.segmentLabelEls) el.remove();
    this.segmentLabelEls = [];
  }

  private syncSegmentLabelPool(): void {
    this.clearSegmentLabels();
    if (!this.labelsLayerEl) return;
    const pts = this.pointsLocalUnit;
    const segCount =
      this.subMode === 'area' && pts.length >= 3 ? pts.length : Math.max(0, pts.length - 1);
    for (let i = 0; i < segCount; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dKm = geodesicDistanceKm(a, b, this.boundRealRadiusKm);
      const el = document.createElement('div');
      el.className = 'wr-measure-seg-badge';
      el.textContent = formatDistanceKm(dKm);
      this.labelsLayerEl.appendChild(el);
      this.segmentLabelEls.push(el);
    }
  }

  private updateReadout(): void {
    if (!this.measureReadoutEl || !this.measureSubEl) return;
    const isDe = getLocale() === 'de';
    const n = this.pointsLocalUnit.length;

    if (n === 0) {
      this.measureReadoutEl.textContent = isDe
        ? 'Auf Oberfläche klicken zum Messen'
        : 'Click surface to measure';
      this.measureSubEl.textContent = this.boundBodyName ? `${this.boundBodyName}` : '';
      return;
    }

    if (n === 1) {
      const ll = unitVecToLatLonDeg(this.pointsLocalUnit[0]);
      const latS = `${Math.abs(ll.latDeg).toFixed(2)}°${ll.latDeg >= 0 ? 'N' : 'S'}`;
      const lonS = `${Math.abs(ll.lonDeg).toFixed(2)}°${ll.lonDeg >= 0 ? 'E' : 'W'}`;
      this.measureReadoutEl.textContent = isDe
        ? `Startpunkt gesetzt (${latS}, ${lonS})`
        : `Start pinned (${latS}, ${lonS})`;
      this.measureSubEl.textContent = isDe ? 'Nächsten Punkt klicken' : 'Click next point';
      return;
    }

    if (this.subMode === 'area') {
      if (n < 3) {
        this.measureReadoutEl.textContent = `${formatDistanceKm(this.totalDistanceKm)}`;
        this.measureSubEl.textContent = isDe
          ? '3. Punkt für Fläche klicken'
          : 'Click 3rd point for area';
        return;
      }
      const hint = getScaleComparisonHint(this.totalDistanceKm, this.areaKm2, 'area');
      const perimLabel = isDe ? 'Umfang' : 'Perimeter';
      this.measureReadoutEl.textContent = `${formatAreaKm2(this.areaKm2)}`;
      this.measureSubEl.textContent = `${perimLabel} ${formatDistanceKm(this.totalDistanceKm)}${hint ? ` · ${hint}` : ''}`;
      return;
    }

    // Distance mode (n >= 2)
    const bearing = initialBearingDeg(
      this.pointsLocalUnit[n - 2],
      this.pointsLocalUnit[n - 1]
    );
    const hint = getScaleComparisonHint(this.totalDistanceKm, 0, 'distance');
    this.measureReadoutEl.textContent = `${formatDistanceKm(this.totalDistanceKm)}`;
    this.measureSubEl.textContent = `${Math.round(bearing)}° ${compassFromBearing(bearing)}${hint ? ` · ${hint}` : ''}`;
  }

  /** Adds a measurement waypoint programmatically by lat/lon degrees (for MCP / tests / tours). */
  public addPointByLatLon(latDeg: number, lonDeg: number): boolean {
    if (!this.measureActive) this.setMeasureActive(true);
    if (!this.boundMesh) return false;
    const lat = THREE.MathUtils.degToRad(latDeg);
    const lon = THREE.MathUtils.degToRad(lonDeg);
    const cosLat = Math.cos(lat);
    const u = new THREE.Vector3(cosLat * Math.cos(lon), Math.sin(lat), -cosLat * Math.sin(lon)).normalize();
    this.pointsLocalUnit.push(u);
    this.rebuildGeometry();
    this.updateReadout();
    this.emitState();
    return true;
  }

  public update(ctx: FrameUpdateContext): void {
    this.camera = ctx.camera;

    const focused = getFocusedObject();
    const camMode = getCameraMode();
    const tourActive = getActiveTourState().active;
    const showScalePref = getUIPreferences().showScaleBar;

    // --- 1. Update Dynamic Cartographic Scale Bar ---
    let scaleVisible = false;
    if (
      focused?.mesh &&
      showScalePref &&
      camMode !== 'surface' &&
      !tourActive &&
      ctx.camera instanceof THREE.PerspectiveCamera
    ) {
      const bodyName = typeof focused.data?.name === 'string' ? focused.data.name : '';
      const baseRadius = typeof focused.data?.radius === 'number' ? focused.data.radius : 1;
      const realRadiusKm = getBodyRealRadiusKm(bodyName, baseRadius);

      ctx.camera.getWorldPosition(this.tmpCamWorld);
      focused.mesh.getWorldPosition(this.tmpBodyWorld);
      focused.mesh.getWorldScale(this.tmpWorldScale);
      const worldRadius = Math.max(1e-5, baseRadius * this.tmpWorldScale.x);
      const camDist = this.tmpCamWorld.distanceTo(this.tmpBodyWorld);
      const distRadii = camDist / worldRadius;

      // Show scale bar automatically once zoomed within 12 body radii (or always when measuring!)
      if (distRadii < 12.0 || this.measureActive) {
        ctx.camera.getWorldDirection(this.tmpRayDir);
        const hitDist =
          intersectRaySphere(this.tmpCamWorld, this.tmpRayDir, this.tmpBodyWorld, worldRadius) ??
          Math.max(worldRadius * 1e-4, camDist - worldRadius);

        const vh = Math.max(1, this.domElement.clientHeight || window.innerHeight || 720);
        const fovRad = THREE.MathUtils.degToRad(ctx.camera.fov);
        const scenePerPx = (2 * hitDist * Math.tan(fovRad * 0.5)) / vh;
        const kmPerPx = scenePerPx * (realRadiusKm / worldRadius);
        const altKm = Math.max(0, (camDist - worldRadius) * (realRadiusKm / worldRadius));

        const { stepKm, barPx } = chooseNiceScaleStep(kmPerPx);
        this.lastScaleStepKm = stepKm;
        this.lastScaleBarPx = Math.round(barPx);
        this.lastAltitudeKm = altKm;
        scaleVisible = true;

        if (this.scaleLabelEl && this.scaleRuleEl && this.scaleAltEl) {
          this.scaleLabelEl.textContent = formatDistanceKm(stepKm);
          this.scaleRuleEl.style.width = `${Math.round(barPx)}px`;
          const altPrefix = getLocale() === 'de' ? 'Höhe' : 'Alt';
          this.scaleAltEl.textContent = `${altPrefix} ${formatDistanceKm(altKm)}`;
        }
      }
    }

    if (scaleVisible !== this.lastScaleVisible) {
      this.lastScaleVisible = scaleVisible;
      this.scaleBarEl?.classList.toggle('visible', scaleVisible);
    }

    // --- 2. Update 3D Horizon Uniforms & Floating Segment Badges when measuring ---
    if (this.measureActive && this.boundMesh && this.overlayGroup.visible) {
      ctx.camera.getWorldPosition(this.tmpCamWorld);
      this.boundMesh.getWorldPosition(this.tmpBodyWorld);
      this.boundMesh.getWorldScale(this.tmpWorldScale);
      this.boundMesh.getWorldQuaternion(this.tmpWorldQuat);
      this.tmpInvQuat.copy(this.tmpWorldQuat).invert();

      const worldRadius = Math.max(1e-5, this.boundBaseRadius * this.tmpWorldScale.x);
      const camDist = Math.max(worldRadius * 1.0001, this.tmpCamWorld.distanceTo(this.tmpBodyWorld));
      const horizonCos = THREE.MathUtils.clamp(worldRadius / camDist, 0.0, 0.999);

      this.tmpLocalCamDir
        .copy(this.tmpCamWorld)
        .sub(this.tmpBodyWorld)
        .applyQuaternion(this.tmpInvQuat)
        .normalize();

      for (const mat of [this.lineMat, this.previewLineMat, this.fillMat, this.pointsMat]) {
        mat.uniforms.uCamDirLocal.value.copy(this.tmpLocalCamDir);
        mat.uniforms.uHorizonCos.value = horizonCos;
      }

      // Project floating segment distance badges to screen space
      if (this.segmentLabelEls.length > 0) {
        const vw = this.domElement.clientWidth || window.innerWidth;
        const vh = this.domElement.clientHeight || window.innerHeight;
        const pts = this.pointsLocalUnit;
        const r = this.boundBaseRadius * 1.003;

        for (let i = 0; i < this.segmentLabelEls.length; i++) {
          const el = this.segmentLabelEls[i];
          const a = pts[i];
          const b = pts[(i + 1) % pts.length];
          if (!a || !b) {
            el.style.display = 'none';
            continue;
          }
          this.tmpMid.copy(a).add(b).normalize();
          // Hide badge cleanly when segment midpoint rotates behind the horizon
          if (this.tmpMid.dot(this.tmpLocalCamDir) < horizonCos - 0.01) {
            el.style.display = 'none';
            continue;
          }
          this.tmpProj.copy(this.tmpMid).multiplyScalar(r);
          this.boundMesh.localToWorld(this.tmpProj);
          this.tmpProj.project(ctx.camera);
          if (this.tmpProj.z > 1 || this.tmpProj.z < -1) {
            el.style.display = 'none';
            continue;
          }
          const sx = (this.tmpProj.x * 0.5 + 0.5) * vw;
          const sy = (-this.tmpProj.y * 0.5 + 0.5) * vh;
          el.style.display = 'block';
          el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -120%)`;
        }
      }
    }
  }

  public getTelemetry(): MeasureTelemetry {
    return {
      active: this.measureActive,
      subMode: this.subMode,
      bodyName: this.boundBodyName,
      pointCount: this.pointsLocalUnit.length,
      totalDistanceKm: Number(this.totalDistanceKm.toFixed(3)),
      areaKm2: Number(this.areaKm2.toFixed(3)),
      scaleBarVisible: this.lastScaleVisible,
      scaleStepKm: this.lastScaleStepKm,
      scaleBarPx: this.lastScaleBarPx,
      altitudeKm: Number(this.lastAltitudeKm.toFixed(2)),
    };
  }

  public dispose(): void {
    this.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.domElement.removeEventListener('contextmenu', this.onContextMenuBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener(FOCUS_CHANGE_EVENT, this.onFocusChangedBound);
    window.removeEventListener(UI_PREFS_CHANGE_EVENT, this.onPrefsChangedBound);

    this.overlayGroup.parent?.remove(this.overlayGroup);
    this.mainLine.geometry.dispose();
    this.previewLine.geometry.dispose();
    this.fillMesh.geometry.dispose();
    this.pinsPoints.geometry.dispose();
    this.lineMat.dispose();
    this.previewLineMat.dispose();
    this.fillMat.dispose();
    this.pointsMat.dispose();

    this.scaleBarEl?.remove();
    this.measureHudEl?.remove();
    this.labelsLayerEl?.remove();
    if (activeController === this) activeController = null;
  }
}
