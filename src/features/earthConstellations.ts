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
import { config } from '../config';

const EARTH_RADIUS_KM = 6371.0;
const MU_EARTH_KM3_S2 = 398600.4418;
const DEG2RAD = Math.PI / 180;

export interface ParsedTle {
  name: string;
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

interface EarthConstellationsJson {
  groups: Record<string, Array<{ name: string; line1: string; line2: string }>>;
}

/**
 * Parses standard NORAD Two-Line Element (TLE) orbital parameters.
 */
export function parseTle(name: string, line1: string, line2: string, group: string): ParsedTle | null {
  try {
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

  let E = M + tle.ecc * Math.sin(M);
  for (let i = 0; i < 4; i++) {
    E -= (E - tle.ecc * Math.sin(E) - M) / (1 - tle.ecc * Math.cos(E));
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
  stations: [1.0, 1.0, 1.0], // Bright white-cyan LEO stations
};

export class EarthConstellationsController {
  public readonly group: THREE.Group;
  private earthMesh: THREE.Mesh;
  private earthBaseRadius: number;
  private loaded = false;
  private loading = false;
  private sats: ParsedTle[] = [];
  private points: THREE.Points | null = null;
  private geoRing: THREE.LineLoop | null = null;
  private readonly tmpPos = new THREE.Vector3();

  constructor(universeGroup: THREE.Group, earthMesh: THREE.Mesh, earthBaseRadius: number) {
    this.earthMesh = earthMesh;
    this.earthBaseRadius = earthBaseRadius;

    this.group = new THREE.Group();
    this.group.name = 'EarthConstellationsGroup';
    this.group.visible = config.showEarthConstellations;
    universeGroup.add(this.group);
  }

  public setVisible(visible: boolean): void {
    config.showEarthConstellations = visible;
    this.group.visible = visible;
    if (visible && !this.loaded && !this.loading) {
      void this.load();
    }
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
      this.update(config.date);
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

    for (let i = 0; i < n; i++) {
      const col = GROUP_COLORS[this.sats[i].group] ?? [0.8, 0.9, 1.0];
      colors[i * 3] = col[0];
      colors[i * 3 + 1] = col[1];
      colors[i * 3 + 2] = col[2];
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 3.4,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.group.add(this.points);

    // Subtle Clarke Geostationary Belt ring (6.61 Earth radii)
    const ringPts: THREE.Vector3[] = [];
    const geoR = 42164 / EARTH_RADIUS_KM;
    for (let s = 0; s < 128; s++) {
      const a = (s / 128) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * geoR, 0, Math.sin(a) * geoR));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const ringMat = new THREE.LineBasicMaterial({
      color: 0xffd260,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.geoRing = new THREE.LineLoop(ringGeo, ringMat);
    // Align with Earth's 23.44° axial obliquity
    this.geoRing.rotation.z = -23.439 * DEG2RAD;
    this.group.add(this.geoRing);
  }

  public update(date: Date): void {
    if (!this.group.visible) return;
    if (!this.loaded) {
      if (!this.loading) void this.load();
      return;
    }

    // Attach cleanly to Earth's live heliocentric position & visual scale (1.0 unit = Earth visual radius)
    this.group.position.copy(this.earthMesh.position);
    const earthVisualR = this.earthBaseRadius * config.planetScale;
    this.group.scale.setScalar(earthVisualR);

    if (!this.points) return;
    const posAttr = this.points.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const dateMs = date.getTime();

    // Rotate equatorial satellite coordinates into Earth's 23.44° tilted frame
    const obliq = -23.439 * DEG2RAD;
    const cosO = Math.cos(obliq);
    const sinO = Math.sin(obliq);

    for (let i = 0; i < this.sats.length; i++) {
      propagateTleInEarthRadii(this.sats[i], dateMs, this.tmpPos);
      const x = this.tmpPos.x * cosO - this.tmpPos.y * sinO;
      const y = this.tmpPos.x * sinO + this.tmpPos.y * cosO;
      const z = this.tmpPos.z;
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }
    posAttr.needsUpdate = true;
  }
}
