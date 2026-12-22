/**
 * @file earthConstellations.ts
 * @description Live 3D Earth Satellite Constellations from real CelesTrak NORAD TLEs:
 * 32 GPS, 32 Galileo, 25 GLONASS, 160 GEO satellites, and 11 Space Stations (ISS, Tiangong, etc.).
 *
 * Propagates analytical Keplerian elements parsed directly from each TLE and attaches
 * cleanly to Earth's coordinate frame (scaling automatically with `config.planetScale` so
 * orbits stay physically accurate at 1:1 scale and remain clear of the globe at artistic scales).
 */
import * as THREE from 'three';
import { LineBasicNodeMaterial, PointsNodeMaterial } from 'three/webgpu';
import {
  attribute,
  clamp,
  cos,
  Discard,
  exp,
  float,
  Fn,
  If,
  instancedBufferAttribute,
  length,
  max,
  mix,
  mod,
  pow,
  sin,
  uniform,
  uv,
  varying,
  vec3,
  vec4,
} from 'three/tsl';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';
import { config } from '../config';
import { classifyEarthSatellite } from './earthSatelliteMetadata';
import { registerSpacecraftClickHandler } from './focusMode';
import {
  computeHorizonFootprint,
  createOrbitalFootprintVisual,
  type OrbitalFootprintVisual,
} from './orbitalFootprint';

const EARTH_RADIUS_KM = 6371.0;
const MU_EARTH_KM3_S2 = 398600.4418;
const DEG2RAD = Math.PI / 180;

export interface ParsedTle {
  name: string;
  noradId: number;
  group: string;
  epochMs: number;
  incRad: number;
  raanRad: number;
  ecc: number;
  argpRad: number;
  maRad: number;
  meanMotionRadPerSec: number;
  semiMajorAxisKm: number;
}

export type EarthConstellationGroup = 'all' | 'gps' | 'galileo' | 'glonass' | 'geo' | 'stations';

export interface PickedEarthSatellite {
  index: number;
  name: string;
  noradId: number;
  group: string;
  groupLabel: string;
  constellationColor: string;
  country: string;
  flag: string;
  operator: string;
  purpose: string;
  summary: string;
  altitudeKm: number;
  velocityKmS: number;
  periodMinutes: number;
  inclinationDeg: number;
  eccentricity: number;
  semiMajorAxisKm: number;
  subLatDeg: number;
  subLonDeg: number;
  footprintRadiusKm: number;
  screenX: number;
  screenY: number;
}

export const INSPECT_EARTH_SATELLITE_EVENT = 'whiterabbit:inspect-earth-satellite';
export const EARTH_CONSTELLATION_GROUP_CHANGE_EVENT = 'whiterabbit:earth-constellation-group-changed';
export const EARTH_CONSTELLATIONS_LOADED_EVENT = 'whiterabbit:earth-constellations-loaded';

const GROUP_LABELS: Record<string, string> = {
  gps: 'GPS · USA Navigation (MEO)',
  galileo: 'Galileo · ESA Navigation (MEO)',
  glonass: 'GLONASS · Navigation (MEO)',
  geo: 'Geostationary Belt (GEO)',
  stations: 'Orbital Space Station (LEO)',
};

const GROUP_HEX: Record<string, string> = {
  gps: '#47eb8f',
  galileo: '#59b8ff',
  glonass: '#ff9e4d',
  geo: '#ffdb5c',
  stations: '#bffaff',
};

let activeEarthConstellationsController: EarthConstellationsController | null = null;
let activeConstellationGroupFilter: EarthConstellationGroup = 'all';

export function getActiveEarthConstellationFilter(): EarthConstellationGroup {
  return activeConstellationGroupFilter;
}

export function setActiveEarthConstellationFilter(
  group: EarthConstellationGroup,
  autoShowLayer = true
): void {
  activeConstellationGroupFilter = group;
  if (autoShowLayer && group !== 'all' && !config.showEarthConstellations) {
    config.showEarthConstellations = true;
    activeEarthConstellationsController?.setVisible(true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('whiterabbit:layer-toggle', {
          detail: { key: 'showEarthConstellations', visible: true },
        })
      );
    }
  }
  activeEarthConstellationsController?.applyConstellationFilter();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(EARTH_CONSTELLATION_GROUP_CHANGE_EVENT, { detail: { group } })
    );
  }
}

export function ensureEarthConstellationsLoaded(): Promise<void> {
  return activeEarthConstellationsController?.load() ?? Promise.resolve();
}

export function getEarthConstellationCatalog(): PickedEarthSatellite[] {
  return activeEarthConstellationsController?.getCatalogSnapshot() ?? [];
}

export function selectEarthSatelliteByIndex(
  index: number,
  options?: { autoShowLayer?: boolean; emitInspect?: boolean }
): PickedEarthSatellite | null {
  const ctrl = activeEarthConstellationsController;
  if (!ctrl) return null;
  if (options?.autoShowLayer !== false && !config.showEarthConstellations) {
    config.showEarthConstellations = true;
    ctrl.setVisible(true);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('whiterabbit:layer-toggle', {
          detail: { key: 'showEarthConstellations', visible: true },
        })
      );
    }
  }
  const sat = ctrl.selectAndBuildTelemetry(index);
  if (sat && options?.emitInspect && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(INSPECT_EARTH_SATELLITE_EVENT, { detail: { satellite: sat } })
    );
  }
  return sat;
}

export function getEarthSatelliteWorldPos(index: number, out: THREE.Vector3): boolean {
  return activeEarthConstellationsController?.getSatelliteWorldPosition(index, out) ?? false;
}

export function pickVisibleEarthSatelliteAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  hitRadiusPx = 14
): PickedEarthSatellite | null {
  return activeEarthConstellationsController?.pickVisibleSatelliteAtScreen(clientX, clientY, camera, hitRadiusPx) ?? null;
}

export function clearSelectedEarthSatellite(): void {
  activeEarthConstellationsController?.clearSelection();
}

interface EarthConstellationsJson {
  groups: Record<string, Array<{ name: string; line1: string; line2: string }>>;
}

/**
 * Parses standard NORAD Two-Line Element (TLE) orbital parameters.
 */
export function parseTle(name: string, line1: string, line2: string, group: string): ParsedTle | null {
  try {
    const noradId = parseInt(line1.slice(2, 7).trim(), 10) || 0;
    const epochYear2 = parseInt(line1.slice(18, 20).trim(), 10);
    const epochDay = parseFloat(line1.slice(20, 32).trim());
    const fullYear = epochYear2 >= 57 ? 1900 + epochYear2 : 2000 + epochYear2;
    const yearStartMs = Date.UTC(fullYear, 0, 1, 0, 0, 0);
    const epochMs = yearStartMs + (epochDay - 1) * 86400 * 1000;

    const incDeg = parseFloat(line2.slice(8, 16).trim());
    const raanDeg = parseFloat(line2.slice(17, 25).trim());
    const ecc = parseFloat(`0.${line2.slice(26, 33).trim()}`);
    const argpDeg = parseFloat(line2.slice(34, 42).trim());
    const maDeg = parseFloat(line2.slice(43, 51).trim());
    const revPerDay = parseFloat(line2.slice(52, 63).trim());

    if (!Number.isFinite(revPerDay) || revPerDay <= 0) return null;

    const meanMotionRadPerSec = (revPerDay * 2 * Math.PI) / 86400;
    const semiMajorAxisKm = Math.cbrt(MU_EARTH_KM3_S2 / (meanMotionRadPerSec * meanMotionRadPerSec));

    return {
      name: name.trim(),
      noradId,
      group,
      epochMs,
      incRad: incDeg * DEG2RAD,
      raanRad: raanDeg * DEG2RAD,
      ecc,
      argpRad: argpDeg * DEG2RAD,
      maRad: maDeg * DEG2RAD,
      meanMotionRadPerSec,
      semiMajorAxisKm,
    };
  } catch {
    return null;
  }
}

/**
 * Propagates a parsed TLE to Earth-centered Y-up unit-radius coordinates (1.0 = Earth radius).
 */
export function propagateTleInEarthRadii(
  tle: ParsedTle,
  dateMs: number,
  out: THREE.Vector3
): void {
  const dtSec = (dateMs - tle.epochMs) * 0.001;
  let M = tle.maRad + tle.meanMotionRadPerSec * dtSec;
  M = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

  let E = tle.ecc > 0.8 ? Math.PI * 0.5 : M + tle.ecc * Math.sin(M);
  for (let i = 0; i < 8; i++) {
    const step = (E - tle.ecc * Math.sin(E) - M) / Math.max(1 - tle.ecc * Math.cos(E), 1e-6);
    E -= step;
    if (Math.abs(step) < 1e-11) break;
  }

  const aRe = tle.semiMajorAxisKm / EARTH_RADIUS_KM;
  const xOrb = aRe * (Math.cos(E) - tle.ecc);
  const yOrb = aRe * Math.sqrt(Math.max(0, 1 - tle.ecc * tle.ecc)) * Math.sin(E);

  const cosO = Math.cos(tle.raanRad);
  const sinO = Math.sin(tle.raanRad);
  const cosW = Math.cos(tle.argpRad);
  const sinW = Math.sin(tle.argpRad);
  const cosI = Math.cos(tle.incRad);
  const sinI = Math.sin(tle.incRad);

  const xEq = (cosO * cosW - sinO * sinW * cosI) * xOrb + (-cosO * sinW - sinO * cosW * cosI) * yOrb;
  const yEq = (sinO * cosW + cosO * sinW * cosI) * xOrb + (-sinO * sinW + cosO * cosW * cosI) * yOrb;
  const zEq = sinW * sinI * xOrb + cosW * sinI * yOrb;

  // Y-up equatorial frame around Earth
  out.set(xEq, zEq, -yEq);
}

const GROUP_COLORS: Record<string, [number, number, number]> = {
  gps: [0.28, 0.92, 0.56], // Emerald
  galileo: [0.35, 0.72, 1.0], // Azure
  glonass: [1.0, 0.62, 0.3], // Amber
  geo: [1.0, 0.86, 0.36], // Gold GEO belt (35,786 km)
  stations: [0.75, 0.98, 1.0], // Bright white-cyan LEO stations
};

const SAT_TRAIL_SEGMENTS = 14; // Smooth ~22° fading comet arc per satellite in 1 draw call

export class EarthConstellationsController {
  public readonly group: THREE.Group;
  private earthMesh: THREE.Mesh;
  private earthBaseRadius: number;
  private loaded = false;
  private loading = false;
  private sats: ParsedTle[] = [];
  private points: THREE.Sprite | null = null;
  private satPosAttr: THREE.InstancedBufferAttribute | null = null;
  private satColorAttr: THREE.InstancedBufferAttribute | null = null;
  private satSizeAttr: THREE.InstancedBufferAttribute | null = null;
  private baseColors: Float32Array | null = null;
  private baseSizes: Float32Array | null = null;
  private baseTrailAlphas: Float32Array | null = null;
  private trailSegments: THREE.LineSegments | null = null;
  private geoRing: THREE.Line | null = null;
  private debrisPoints: THREE.Sprite | null = null;
  private debrisTimeUniform: { value: number } | null = null;
  private lastSatsDateMs = Number.NaN;
  private lastSatsShowTrails = false;
  private selectedSatIndex = -1;
  private selectedOrbitLine: THREE.Line | null = null;
  private selectedMarker: THREE.Sprite | null = null;
  private selectedFootprint: OrbitalFootprintVisual | null = null;
  private readonly tmpFootprintPos = new THREE.Vector3();
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpPrev = new THREE.Vector3();
  private readonly tmpWorld = new THREE.Vector3();
  private readonly tmpEarthWorld = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpRayDir = new THREE.Vector3();
  private readonly tmpOc = new THREE.Vector3();
  private readonly tmpLocalBody = new THREE.Vector3();
  private readonly tmpInvEarthQuat = new THREE.Quaternion();

  constructor(universeGroup: THREE.Group, earthMesh: THREE.Mesh, earthBaseRadius: number) {
    this.earthMesh = earthMesh;
    this.earthBaseRadius = earthBaseRadius;

    this.group = new THREE.Group();
    this.group.name = 'EarthConstellationsGroup';
    this.group.visible = config.showEarthConstellations || config.showEarthDebris;
    universeGroup.add(this.group);

    activeEarthConstellationsController = this;
    registerSpacecraftClickHandler((clientX, clientY, camera, _controls, _mode) => {
      const hit = this.pickVisibleSatelliteAtScreen(clientX, clientY, camera, 18);
      if (!hit) return false;
      this.selectSatellite(hit.index);
      window.dispatchEvent(
        new CustomEvent(INSPECT_EARTH_SATELLITE_EVENT, { detail: { satellite: hit } })
      );
      return true;
    });
  }

  public applyConstellationFilter(): void {
    if (!this.satColorAttr || !this.satSizeAttr || !this.baseColors || !this.baseSizes) return;
    const filter = activeConstellationGroupFilter;
    const colArr = this.satColorAttr.array as Float32Array;
    const sizeArr = this.satSizeAttr.array as Float32Array;
    const n = this.sats.length;

    for (let i = 0; i < n; i++) {
      const match = filter === 'all' || this.sats[i].group === filter;
      const cMult = filter === 'all' ? 1.0 : match ? 1.25 : 0.14;
      const sMult = filter === 'all' ? 1.0 : match ? 1.42 : 0.55;
      colArr[i * 3] = Math.min(1, this.baseColors[i * 3] * cMult);
      colArr[i * 3 + 1] = Math.min(1, this.baseColors[i * 3 + 1] * cMult);
      colArr[i * 3 + 2] = Math.min(1, this.baseColors[i * 3 + 2] * cMult);
      sizeArr[i] = this.baseSizes[i] * sMult;
    }
    this.satColorAttr.needsUpdate = true;
    this.satSizeAttr.needsUpdate = true;

    if (this.trailSegments && this.baseTrailAlphas) {
      const alphaAttr = this.trailSegments.geometry.getAttribute('aAlpha') as THREE.BufferAttribute;
      const aArr = alphaAttr.array as Float32Array;
      const vertsPerSat = SAT_TRAIL_SEGMENTS * 2;
      for (let i = 0; i < n; i++) {
        const match = filter === 'all' || this.sats[i].group === filter;
        const aMult = filter === 'all' ? 1.0 : match ? 1.35 : 0.0;
        const baseV = i * vertsPerSat;
        for (let k = 0; k < vertsPerSat; k++) {
          aArr[baseV + k] = Math.min(1, this.baseTrailAlphas[baseV + k] * aMult);
        }
      }
      alphaAttr.needsUpdate = true;
    }

    if (this.geoRing) {
      const ringMat = this.geoRing.material as THREE.LineBasicMaterial;
      ringMat.opacity = filter === 'all' ? 0.16 : filter === 'geo' ? 0.42 : 0.035;
    }
  }

  private buildSatelliteTelemetry(
    index: number,
    dateMs: number,
    screenX = 0,
    screenY = 0
  ): PickedEarthSatellite {
    const sat = this.sats[index];
    const meta = classifyEarthSatellite(sat.name, sat.group);
    const obliq = -23.439 * DEG2RAD;
    const cosO = Math.cos(obliq);
    const sinO = Math.sin(obliq);

    let lx: number;
    let ly: number;
    let lz: number;
    if (this.satPosAttr && Math.abs(dateMs - this.lastSatsDateMs) < 1000) {
      const arr = this.satPosAttr.array as Float32Array;
      const off = index * 3;
      lx = arr[off];
      ly = arr[off + 1];
      lz = arr[off + 2];
    } else {
      propagateTleInEarthRadii(sat, dateMs, this.tmpPos);
      lx = this.tmpPos.x * cosO - this.tmpPos.y * sinO;
      ly = this.tmpPos.x * sinO + this.tmpPos.y * cosO;
      lz = this.tmpPos.z;
    }

    const rEarthUnits = Math.hypot(lx, ly, lz);
    const rKm = Math.max(EARTH_RADIUS_KM + 120, rEarthUnits * EARTH_RADIUS_KM);
    const altitudeKm = Math.max(0, rKm - EARTH_RADIUS_KM);
    const velocityKmS = Math.sqrt(
      Math.max(0.01, MU_EARTH_KM3_S2 * (2 / rKm - 1 / Math.max(sat.semiMajorAxisKm, EARTH_RADIUS_KM)))
    );
    const periodMinutes = (2 * Math.PI) / sat.meanMotionRadPerSec / 60;

    // Live sub-satellite latitude/longitude in Earth's rotating body frame
    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldPosition(this.tmpEarthWorld);
    this.group.updateWorldMatrix(true, false);
    this.tmpWorld.set(lx, ly, lz).applyMatrix4(this.group.matrixWorld);
    this.earthMesh.getWorldQuaternion(this.tmpInvEarthQuat).invert();
    this.tmpLocalBody
      .set(
        this.tmpWorld.x - this.tmpEarthWorld.x,
        this.tmpWorld.y - this.tmpEarthWorld.y,
        this.tmpWorld.z - this.tmpEarthWorld.z
      )
      .applyQuaternion(this.tmpInvEarthQuat)
      .normalize();
    const subLatDeg = Math.asin(Math.max(-1, Math.min(1, this.tmpLocalBody.y))) * (180 / Math.PI);
    const subLonDeg = Math.atan2(-this.tmpLocalBody.z, this.tmpLocalBody.x) * (180 / Math.PI);
    const footprintRadiusKm = computeHorizonFootprint(altitudeKm).groundRadiusKm;

    return {
      index,
      name: sat.name,
      noradId: sat.noradId,
      group: sat.group,
      groupLabel: GROUP_LABELS[sat.group] ?? sat.group.toUpperCase(),
      constellationColor: GROUP_HEX[sat.group] ?? '#70f4ff',
      country: meta.country,
      flag: meta.flag,
      operator: meta.operator,
      purpose: meta.purpose,
      summary: meta.summary,
      altitudeKm,
      velocityKmS,
      periodMinutes,
      inclinationDeg: sat.incRad * (180 / Math.PI),
      eccentricity: sat.ecc,
      semiMajorAxisKm: sat.semiMajorAxisKm,
      subLatDeg,
      subLonDeg,
      footprintRadiusKm,
      screenX,
      screenY,
    };
  }

  public getCatalogSnapshot(): PickedEarthSatellite[] {
    if (!this.loaded || this.sats.length === 0) return [];
    const dateMs = config.date.getTime();
    const result: PickedEarthSatellite[] = [];
    for (let i = 0; i < this.sats.length; i++) {
      result.push(this.buildSatelliteTelemetry(i, dateMs));
    }
    return result;
  }

  public selectAndBuildTelemetry(index: number): PickedEarthSatellite | null {
    if (!this.loaded || index < 0 || index >= this.sats.length) return null;
    this.selectSatellite(index);
    return this.buildSatelliteTelemetry(index, config.date.getTime());
  }

  public getSatelliteWorldPosition(index: number, out: THREE.Vector3): boolean {
    if (!this.loaded || index < 0 || index >= this.sats.length) return false;
    this.earthMesh.updateWorldMatrix(true, false);
    this.group.position.copy(this.earthMesh.position);
    const earthVisualR = this.earthBaseRadius * config.planetScale;
    this.group.scale.setScalar(earthVisualR);
    this.group.updateWorldMatrix(true, false);
    const sat = this.sats[index];
    const obliq = -23.439 * DEG2RAD;
    const cosO = Math.cos(obliq);
    const sinO = Math.sin(obliq);
    propagateTleInEarthRadii(sat, config.date.getTime(), this.tmpPos);
    out
      .set(
        this.tmpPos.x * cosO - this.tmpPos.y * sinO,
        this.tmpPos.x * sinO + this.tmpPos.y * cosO,
        this.tmpPos.z
      )
      .applyMatrix4(this.group.matrixWorld);
    return true;
  }

  public clearSelection(): void {
    this.selectedSatIndex = -1;
    if (this.selectedOrbitLine) this.selectedOrbitLine.visible = false;
    if (this.selectedMarker) this.selectedMarker.visible = false;
    if (this.selectedFootprint) this.selectedFootprint.group.visible = false;
  }

  private ensureSelectionVisuals(): void {
    if (!this.selectedOrbitLine) {
      const pts = new Float32Array(129 * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0x70f4ff,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      });
      this.selectedOrbitLine = new THREE.Line(geo, mat);
      this.selectedOrbitLine.frustumCulled = false;
      this.selectedOrbitLine.visible = false;
      this.group.add(this.selectedOrbitLine);
    }
    if (!this.selectedMarker) {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.28, 'rgba(120,248,255,0.92)');
        g.addColorStop(0.55, 'rgba(0,220,255,0.28)');
        g.addColorStop(1, 'rgba(0,200,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        ctx.strokeStyle = 'rgba(180,252,255,0.95)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(32, 32, 20, 0, Math.PI * 2);
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      this.selectedMarker = new THREE.Sprite(mat);
      this.selectedMarker.visible = false;
      this.group.add(this.selectedMarker);
    }
    if (!this.selectedFootprint) {
      this.selectedFootprint = createOrbitalFootprintVisual(0x70f4ff, 0.78);
      this.group.add(this.selectedFootprint.group);
    }
  }

  public selectSatellite(index: number): void {
    if (index < 0 || index >= this.sats.length) {
      this.clearSelection();
      return;
    }
    this.selectedSatIndex = index;
    this.ensureSelectionVisuals();
    this.rebuildSelectedOrbit(Number.isFinite(this.lastSatsDateMs) ? this.lastSatsDateMs : Date.now());
  }

  private rebuildSelectedOrbit(dateMs: number): void {
    if (this.selectedSatIndex < 0 || this.selectedSatIndex >= this.sats.length || !this.selectedOrbitLine) {
      return;
    }
    const sat = this.sats[this.selectedSatIndex];
    const obliq = -23.439 * DEG2RAD;
    const cosO = Math.cos(obliq);
    const sinO = Math.sin(obliq);
    const periodMs = ((2 * Math.PI) / sat.meanMotionRadPerSec) * 1000;
    const posAttr = this.selectedOrbitLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const steps = 128;
    for (let s = 0; s <= steps; s++) {
      const t = dateMs + (s / steps) * periodMs;
      propagateTleInEarthRadii(sat, t, this.tmpPos);
      arr[s * 3] = this.tmpPos.x * cosO - this.tmpPos.y * sinO;
      arr[s * 3 + 1] = this.tmpPos.x * sinO + this.tmpPos.y * cosO;
      arr[s * 3 + 2] = this.tmpPos.z;
    }
    posAttr.needsUpdate = true;
    const rgb = GROUP_COLORS[sat.group] ?? [0.44, 0.96, 1.0];
    (this.selectedOrbitLine.material as THREE.LineBasicMaterial).color.setRGB(
      Math.min(1, rgb[0] * 1.15),
      Math.min(1, rgb[1] * 1.15),
      Math.min(1, rgb[2] * 1.15)
    );
    this.selectedOrbitLine.visible = true;
    if (this.selectedFootprint) {
      this.selectedFootprint.setColor(
        new THREE.Color(
          Math.min(1, rgb[0] * 1.15),
          Math.min(1, rgb[1] * 1.15),
          Math.min(1, rgb[2] * 1.15)
        )
      );
    }
    this.syncSelectedMarker();
  }

  private syncSelectedMarker(): void {
    if (
      !this.selectedMarker ||
      !this.satPosAttr ||
      this.selectedSatIndex < 0 ||
      this.selectedSatIndex >= this.sats.length
    ) {
      return;
    }
    const arr = this.satPosAttr.array as Float32Array;
    const off = this.selectedSatIndex * 3;
    this.selectedMarker.position.set(arr[off], arr[off + 1], arr[off + 2]);
    this.selectedMarker.scale.setScalar(0.14);
    this.selectedMarker.visible = true;
    if (this.selectedFootprint) {
      this.tmpFootprintPos.set(arr[off], arr[off + 1], arr[off + 2]);
      this.selectedFootprint.group.visible = true;
      this.selectedFootprint.update(this.tmpFootprintPos, performance.now() * 0.001);
    }
  }

  public pickVisibleSatelliteAtScreen(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    hitRadiusPx = 14
  ): PickedEarthSatellite | null {
    if (!config.showEarthConstellations || !this.loaded || !this.points?.visible || !this.satPosAttr) {
      return null;
    }
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    const earthVisualR = this.earthBaseRadius * config.planetScale;
    if (earthVisualR <= 0) return null;

    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldPosition(this.tmpEarthWorld);
    this.group.updateWorldMatrix(true, false);

    // Only pick when camera is reasonably close to Earth (< 35 Earth radii) so deep-space clicks stay unobstructed
    const camToEarth = camera.position.distanceTo(this.tmpEarthWorld);
    if (camToEarth > earthVisualR * 42) return null;

    const arr = this.satPosAttr.array as Float32Array;
    const occludeR = earthVisualR * 0.99;
    const occludeR2 = occludeR * occludeR;
    this.tmpOc.subVectors(camera.position, this.tmpEarthWorld);
    const ocDotOc = this.tmpOc.lengthSq();

    let bestIdx = -1;
    let bestDistSq = hitRadiusPx * hitRadiusPx;
    let bestScreenX = 0;
    let bestScreenY = 0;

    for (let i = 0; i < this.sats.length; i++) {
      if (
        activeConstellationGroupFilter !== 'all' &&
        this.sats[i].group !== activeConstellationGroupFilter
      ) {
        continue;
      }
      const off = i * 3;
      this.tmpWorld.set(arr[off], arr[off + 1], arr[off + 2]).applyMatrix4(this.group.matrixWorld);
      this.tmpProj.copy(this.tmpWorld).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;

      const sx = (this.tmpProj.x * 0.5 + 0.5) * vw;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * vh;
      const dx = sx - clientX;
      const dy = sy - clientY;
      const d2 = dx * dx + dy * dy;
      if (d2 >= bestDistSq) continue;

      // Exact ray-sphere occlusion check so satellites on the far side of Earth are never picked
      this.tmpRayDir.subVectors(this.tmpWorld, camera.position);
      const rayLen = this.tmpRayDir.length();
      if (rayLen > 1e-8) {
        this.tmpRayDir.multiplyScalar(1 / rayLen);
        const b = this.tmpOc.dot(this.tmpRayDir);
        const c = ocDotOc - occludeR2;
        if (b < 0 && c > 0) {
          const disc = b * b - c;
          if (disc > 0) {
            const tHit = -b - Math.sqrt(disc);
            if (tHit > 0 && tHit < rayLen) continue;
          }
        }
      }

      bestDistSq = d2;
      bestIdx = i;
      bestScreenX = sx;
      bestScreenY = sy;
    }

    if (bestIdx < 0) return null;
    return this.buildSatelliteTelemetry(
      bestIdx,
      Number.isFinite(this.lastSatsDateMs) ? this.lastSatsDateMs : config.date.getTime(),
      bestScreenX,
      bestScreenY
    );
  }

  public setVisible(visible: boolean): void {
    config.showEarthConstellations = visible;
    this.syncVisibility();
  }

  public setDebrisVisible(visible: boolean): void {
    config.showEarthDebris = visible;
    if (visible && !this.debrisPoints) {
      this.buildDebrisBelt();
    }
    this.syncVisibility();
  }

  private syncVisibility(): void {
    const showSats = config.showEarthConstellations;
    const showDebris = config.showEarthDebris;
    this.group.visible = showSats || showDebris;
    if (this.points) this.points.visible = showSats;
    if (this.geoRing) this.geoRing.visible = showSats;
    if (this.trailSegments) this.trailSegments.visible = showSats && config.showSpacecraftTrails;
    if (this.debrisPoints) this.debrisPoints.visible = showDebris;
    if (showSats && !this.loaded && !this.loading) {
      void this.load();
    }
  }

  private buildDebrisBelt(): void {
    const count = 2400;
    const orb1 = new Float32Array(count * 4); // [rEarth, inc, raan, u0]
    const omegaArr = new Float32Array(count); // [rad/sec]
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    // Deterministic LCG for reproducible LEO/MEO/GEO Kessler-belt shells
    let s = 133791;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const p = rand();
      let altKm: number;
      let incDeg: number;
      let rCol: number;
      let gCol: number;
      let bCol: number;
      if (p < 0.62) {
        // Dense LEO sun-synchronous & breakup shells (450–1,100 km)
        altKm = 450 + Math.pow(rand(), 0.75) * 750;
        incDeg = p < 0.36 ? 96 + (rand() - 0.5) * 8 : 51 + (rand() - 0.5) * 32;
        rCol = 1.0;
        gCol = 0.42 + rand() * 0.25;
        bCol = 0.28 + rand() * 0.18;
      } else if (p < 0.84) {
        // Upper LEO / MEO transfer debris (1,200–20,000 km)
        altKm = 1200 + rand() * 19000;
        incDeg = 20 + rand() * 65;
        rCol = 1.0;
        gCol = 0.68;
        bCol = 0.35;
      } else {
        // GEO graveyard belt (~35,800–36,400 km)
        altKm = 35750 + rand() * 650;
        incDeg = (rand() - 0.5) * 14;
        rCol = 1.0;
        gCol = 0.85;
        bCol = 0.45;
      }
      const rEarth = (EARTH_RADIUS_KM + altKm) / EARTH_RADIUS_KM;
      const aKm = EARTH_RADIUS_KM + altKm;
      const omega = Math.sqrt(MU_EARTH_KM3_S2 / (aKm * aKm * aKm));
      orb1[i * 4] = rEarth;
      orb1[i * 4 + 1] = incDeg * DEG2RAD;
      orb1[i * 4 + 2] = rand() * Math.PI * 2;
      orb1[i * 4 + 3] = rand() * Math.PI * 2;
      omegaArr[i] = omega;

      colors[i * 3] = rCol;
      colors[i * 3 + 1] = gCol;
      colors[i * 3 + 2] = bCol;
      sizes[i] = altKm < 1200 ? 2.6 + rand() * 1.4 : 2.1 + rand() * 1.0;
    }

    // GPU TSL Orbital Propagator for all 2,400 debris fragments (0 ms CPU/frame, 0 buffer uploads)
    const orb1Attr = makeInstancedAttr(orb1, 4);
    const omegaAttr = makeInstancedAttr(omegaArr, 1);
    const colorAttr = makeInstancedAttr(colors, 3);
    const sizeAttr = makeInstancedAttr(sizes, 1);

    const obliq = -23.439 * DEG2RAD;
    const uTimeSec = uniform(0.0);
    const uCosO = uniform(Math.cos(obliq));
    const uSinO = uniform(Math.sin(obliq));

    const aOrb1 = instancedBufferAttribute<'vec4'>(orb1Attr, 'vec4');
    const aOmega = instancedBufferAttribute<'float'>(omegaAttr, 'float');
    const aColor = instancedBufferAttribute<'vec3'>(colorAttr, 'vec3');
    const aSize = instancedBufferAttribute<'float'>(sizeAttr, 'float');
    const vColor = varying(aColor);

    const mat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
      toneMapped: false,
    });

    mat.positionNode = Fn(() => {
      const r = aOrb1.x;
      const inc = aOrb1.y;
      const raan = aOrb1.z;
      const u = mod(aOrb1.w.add(aOmega.mul(uTimeSec)), 6.28318530718);
      const cosU = cos(u);
      const sinU = sin(u);
      const cosR = cos(raan);
      const sinR = sin(raan);
      const cosI = cos(inc);
      const sinI = sin(inc);
      const xe = r.mul(cosR.mul(cosU).sub(sinR.mul(sinU).mul(cosI)));
      const ye = r.mul(sinR.mul(cosU).add(cosR.mul(sinU).mul(cosI)));
      const ze = r.mul(sinU.mul(sinI));
      // Equatorial -> Ecliptic Y-up + Earth 23.44 deg axial obliquity
      return vec3(xe.mul(uCosO).sub(ze.mul(uSinO)), xe.mul(uSinO).add(ze.mul(uCosO)), ye.negate());
    })();

    mat.sizeNode = aSize;

    mat.colorNode = Fn(() => {
      const p = uv().sub(0.5);
      const r = length(p).mul(2.0);
      If(r.greaterThan(1.0), () => {
        Discard();
      });
      const a = exp(r.mul(r).mul(-5.0)).mul(0.72);
      return vec4(vColor, a);
    })();

    this.debrisTimeUniform = uTimeSec;
    this.debrisPoints = createInstancedPointsSprite(mat, count, 'EarthSpaceDebris');
    this.debrisPoints.visible = config.showEarthDebris;
    this.group.add(this.debrisPoints);
  }

  public async load(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}assets/data/earth_constellations.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as EarthConstellationsJson;

      const parsed: ParsedTle[] = [];
      for (const [groupName, list] of Object.entries(json.groups ?? {})) {
        for (const item of list) {
          const tle = parseTle(item.name, item.line1, item.line2, groupName);
          if (tle) parsed.push(tle);
        }
      }
      this.sats = parsed;
      this.buildVisuals();
      this.loaded = true;
      this.applyConstellationFilter();
      this.update(config.date);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(EARTH_CONSTELLATIONS_LOADED_EVENT));
      }
    } catch (err) {
      console.warn('[EarthConstellations] Failed to load:', err);
    } finally {
      this.loading = false;
    }
  }

  private buildVisuals(): void {
    const n = this.sats.length;
    const positions = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const sizes = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const grp = this.sats[i].group;
      const col = GROUP_COLORS[grp] ?? [0.8, 0.9, 1.0];
      colors[i * 3] = col[0];
      colors[i * 3 + 1] = col[1];
      colors[i * 3 + 2] = col[2];
      sizes[i] = grp === 'stations' ? 7.5 : grp === 'geo' ? 5.2 : 6.0;
    }

    // Crisp anti-aliased circular sunlit pinpoint TSL shader on WebGPU-native instanced Sprite
    const posAttr = makeInstancedAttr(positions, 3, THREE.DynamicDrawUsage);
    const colorAttr = makeInstancedAttr(colors, 3, THREE.DynamicDrawUsage);
    const sizeAttr = makeInstancedAttr(sizes, 1, THREE.DynamicDrawUsage);
    this.satPosAttr = posAttr;
    this.satColorAttr = colorAttr;
    this.satSizeAttr = sizeAttr;
    this.baseColors = new Float32Array(colors);
    this.baseSizes = new Float32Array(sizes);

    const vColor = varying(instancedBufferAttribute<'vec3'>(colorAttr, 'vec3'));
    const mat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
      toneMapped: false,
    });

    mat.positionNode = instancedBufferAttribute<'vec3'>(posAttr, 'vec3');
    mat.sizeNode = instancedBufferAttribute<'float'>(sizeAttr, 'float');
    mat.colorNode = Fn(() => {
      const p = uv().sub(0.5);
      const r = length(p).mul(2.0);
      If(r.greaterThan(1.0), () => {
        Discard();
      });
      const core = exp(r.mul(r).mul(-10.0));
      const halo = exp(r.mul(-3.0)).mul(0.45);
      const col = mix(vColor, vec3(1.0), core.mul(0.75));
      const alpha = clamp(core.add(halo), 0.0, 1.0);
      return vec4(col, alpha.mul(0.92));
    })();

    this.points = createInstancedPointsSprite(mat, n, 'EarthConstellationsPoints');
    this.group.add(this.points);

    // Single-draw-call short fading comet trails behind all 260 satellites (toggled by config.showSpacecraftTrails)
    const vertsPerSat = SAT_TRAIL_SEGMENTS * 2;
    const trailPos = new Float32Array(n * vertsPerSat * 3);
    const trailCol = new Float32Array(n * vertsPerSat * 3);
    const trailAlpha = new Float32Array(n * vertsPerSat);

    for (let i = 0; i < n; i++) {
      const col = GROUP_COLORS[this.sats[i].group] ?? [0.8, 0.9, 1.0];
      const baseV = i * vertsPerSat;
      for (let s = 0; s < SAT_TRAIL_SEGMENTS; s++) {
        const a0 = Math.pow(1.0 - s / SAT_TRAIL_SEGMENTS, 1.7);
        const a1 = Math.pow(1.0 - (s + 1) / SAT_TRAIL_SEGMENTS, 1.7);
        const v0 = baseV + s * 2;
        const v1 = v0 + 1;
        trailAlpha[v0] = a0;
        trailAlpha[v1] = a1;
        trailCol[v0 * 3] = col[0];
        trailCol[v0 * 3 + 1] = col[1];
        trailCol[v0 * 3 + 2] = col[2];
        trailCol[v1 * 3] = col[0];
        trailCol[v1 * 3 + 1] = col[1];
        trailCol[v1 * 3 + 2] = col[2];
      }
    }

    this.baseTrailAlphas = new Float32Array(trailAlpha);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    trailGeo.setAttribute('aAlpha', new THREE.BufferAttribute(trailAlpha, 1));

    const trailColor = varying(attribute('color', 'vec3'));
    const trailAlphaNode = varying(attribute('aAlpha', 'float'));
    const trailMat = new LineBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    trailMat.colorNode = Fn(() => {
      const col = mix(trailColor, vec3(1.0), pow(max(trailAlphaNode, float(0.0)), 3.5).mul(0.55));
      return vec4(col, trailAlphaNode.mul(0.56));
    })();

    this.trailSegments = new THREE.LineSegments(trailGeo, trailMat);
    this.trailSegments.frustumCulled = false;
    this.trailSegments.visible = config.showSpacecraftTrails;
    this.group.add(this.trailSegments);

    // Subtle Clarke Geostationary Belt ring (6.61 Earth radii)
    const ringPts: THREE.Vector3[] = [];
    const geoR = 42164 / EARTH_RADIUS_KM;
    for (let s = 0; s <= 128; s++) {
      const a = (s / 128) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * geoR, 0, Math.sin(a) * geoR));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const ringMat = new THREE.LineBasicMaterial({
      color: 0xffd260,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    this.geoRing = new THREE.Line(ringGeo, ringMat);
    // Align with Earth's 23.44° axial obliquity
    this.geoRing.rotation.z = -23.439 * DEG2RAD;
    this.group.add(this.geoRing);
  }

  public update(date: Date): void {
    if (!config.showEarthConstellations && !config.showEarthDebris) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;
    if (config.showEarthDebris && !this.debrisPoints) {
      this.buildDebrisBelt();
    }
    if (this.debrisPoints) this.debrisPoints.visible = config.showEarthDebris;

    // Attach cleanly to Earth's live heliocentric position & visual scale (1.0 unit = Earth visual radius)
    this.group.position.copy(this.earthMesh.position);
    const earthVisualR = this.earthBaseRadius * config.planetScale;
    this.group.scale.setScalar(earthVisualR);

    // Rotate equatorial coordinates into Earth's 23.44° tilted frame
    const obliq = -23.439 * DEG2RAD;
    const cosO = Math.cos(obliq);
    const sinO = Math.sin(obliq);
    const dateMs = date.getTime();

    // Update GPU Space Debris Belt uniform (0 ms CPU/frame, J2000-relative float32-safe seconds)
    if (config.showEarthDebris && this.debrisTimeUniform) {
      this.debrisTimeUniform.value = (dateMs - 946728000000) * 0.001;
    }

    if (!config.showEarthConstellations) {
      if (this.points) this.points.visible = false;
      if (this.geoRing) this.geoRing.visible = false;
      if (this.trailSegments) this.trailSegments.visible = false;
      this.clearSelection();
      return;
    }
    if (!this.loaded) {
      if (!this.loading) void this.load();
      return;
    }
    if (!this.points || !this.satPosAttr) return;
    this.points.visible = true;
    if (this.geoRing) this.geoRing.visible = true;

    const showTrails = config.showSpacecraftTrails && !!this.trailSegments;
    if (this.trailSegments) {
      this.trailSegments.visible = showTrails;
    }

    // Skip all 260 TLE propagations & trail uploads when simulation time and trail toggle are unchanged
    if (dateMs === this.lastSatsDateMs && showTrails === this.lastSatsShowTrails) {
      if (this.selectedSatIndex >= 0 && this.selectedFootprint?.group.visible) {
        this.syncSelectedMarker();
      }
      return;
    }
    this.lastSatsDateMs = dateMs;
    this.lastSatsShowTrails = showTrails;

    const posAttr = this.satPosAttr;
    const arr = posAttr.array as Float32Array;
    const trailArr = showTrails && this.trailSegments
      ? ((this.trailSegments.geometry.getAttribute('position') as THREE.BufferAttribute)
          .array as Float32Array)
      : null;

    const vertsPerSat = SAT_TRAIL_SEGMENTS * 2;

    for (let i = 0; i < this.sats.length; i++) {
      const sat = this.sats[i];
      propagateTleInEarthRadii(sat, dateMs, this.tmpPos);
      const x = this.tmpPos.x * cosO - this.tmpPos.y * sinO;
      const y = this.tmpPos.x * sinO + this.tmpPos.y * cosO;
      const z = this.tmpPos.z;
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;

      if (trailArr) {
        const periodMs = ((2 * Math.PI) / sat.meanMotionRadPerSec) * 1000;
        // Short elegant arc: ~22° for LEO/MEO, ~12° for dense GEO ring so it stays crisp and readable
        const trailFrac = sat.group === 'geo' ? 0.032 : sat.group === 'stations' ? 0.11 : 0.062;
        const spanMs = periodMs * trailFrac;
        this.tmpPrev.set(x, y, z);
        const baseV = i * vertsPerSat;

        for (let s = 1; s <= SAT_TRAIL_SEGMENTS; s++) {
          const tSample = dateMs - (s / SAT_TRAIL_SEGMENTS) * spanMs;
          propagateTleInEarthRadii(sat, tSample, this.tmpPos);
          const nx = this.tmpPos.x * cosO - this.tmpPos.y * sinO;
          const ny = this.tmpPos.x * sinO + this.tmpPos.y * cosO;
          const nz = this.tmpPos.z;

          const segOff = (baseV + (s - 1) * 2) * 3;
          trailArr[segOff] = this.tmpPrev.x;
          trailArr[segOff + 1] = this.tmpPrev.y;
          trailArr[segOff + 2] = this.tmpPrev.z;
          trailArr[segOff + 3] = nx;
          trailArr[segOff + 4] = ny;
          trailArr[segOff + 5] = nz;

          this.tmpPrev.set(nx, ny, nz);
        }
      }
    }
    posAttr.needsUpdate = true;
    if (this.selectedSatIndex >= 0) {
      this.syncSelectedMarker();
    }
    if (showTrails && this.trailSegments) {
      (this.trailSegments.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate =
        true;
    }
  }
}
