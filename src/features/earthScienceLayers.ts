/**
 * @file earthScienceLayers.ts
 * @description QGIS / Earth Science live & open-data 3D layers on Earth:
 *  - PB2002 Tectonic Plate Boundaries (glowing amber 3D lines, cutaway-aware)
 *  - TeleGeography Global Submarine Fiber-Optic Cables (electric cyan/violet 3D ocean network)
 *  - Active Volcanoes / Ring of Fire (58 major volcanoes with glowing beacons + click-to-fly)
 *  - Live USGS Earthquakes (past 7 days M2.5+ GeoJSON feed, animated pulsing seismic rings)
 *
 * Zero startup cost: loads lazily only when the user enables any Science layer.
 */
import * as THREE from 'three';
import { EARTH_SHELL_RADIUS, RENDER_ORDER } from '../core/renderLayers';
import { config } from '../config';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { EARTH_ATLAS_CHANGE_EVENT, earthAtlasState } from './earthAtlasState';
import { flyToSurfaceLatLon, latLonToPlanetLocalUnit } from './planetaryNomenclature';

interface ScienceLineEntry {
  n: string;
  col?: string;
  c: Array<[number, number]>; // [lon, lat]
}

export interface VolcanoEntry {
  n: string;
  c: string;
  lat: number;
  lon: number;
  el: number;
}

interface EarthScienceJson {
  plates: ScienceLineEntry[];
  cables: ScienceLineEntry[];
  volcanoes: VolcanoEntry[];
}

export interface LiveEarthquake {
  id: string;
  mag: number;
  place: string;
  lat: number;
  lon: number;
  depthKm: number;
  timeMs: number;
}

export interface LiveEarthquakeSummary {
  status: 'idle' | 'loading' | 'ready' | 'error';
  count: number;
  strongest: LiveEarthquake | null;
  topQuakes: LiveEarthquake[];
  updatedAt: number;
}

const USGS_WEEK_FEED =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson';

// Exact WGS84 ellipsoid ratios matching S2 Earth globe & earthGeoLayers (eliminates limb float & equatorial clipping)
const EARTH_WGS84_RX = 6378137.0 / 6371000.0;
const EARTH_WGS84_RY = 6356752.3142 / 6371000.0;

function applyEarthEllipsoidPoint(unit: THREE.Vector3, radius: number, out: THREE.Vector3): THREE.Vector3 {
  return out.set(
    unit.x * radius * EARTH_WGS84_RX,
    unit.y * radius * EARTH_WGS84_RY,
    unit.z * radius * EARTH_WGS84_RX
  );
}

function makeScienceLineMaterial(opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: opacity },
      uCutawayEnabled: { value: 0 },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec3 aColor;
      varying vec3 vColor;
      varying vec3 vUnitPos;
      void main() {
        vColor = aColor;
        vUnitPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <logdepthbuf_pars_fragment>
      uniform float uOpacity;
      uniform float uCutawayEnabled;
      varying vec3 vColor;
      varying vec3 vUnitPos;
      void main() {
        #include <logdepthbuf_fragment>
        if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
          discard;
        }
        gl_FragColor = vec4(vColor, uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function makePulsePointMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCutawayEnabled: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vPhase;
      varying vec3 vUnitPos;
      void main() {
        vColor = aColor;
        vPhase = fract(uTime * 0.55 + aPhase);
        vUnitPos = normalize(position);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        float dist = max(0.25, -mvPos.z);
        gl_PointSize = clamp((aSize * 28.0 / dist) * uPixelRatio, 5.0, 44.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <logdepthbuf_pars_fragment>
      uniform float uCutawayEnabled;
      varying vec3 vColor;
      varying float vPhase;
      varying vec3 vUnitPos;
      void main() {
        #include <logdepthbuf_fragment>
        if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
          discard;
        }
        vec2 uv = gl_PointCoord * 2.0 - 1.0;
        float r = length(uv);
        if (r > 1.0) discard;
        // Bright epicenter core + expanding seismic ripple ring
        float core = exp(-r * r * 26.0);
        float ringR = 0.22 + vPhase * 0.72;
        float ring = smoothstep(0.11, 0.0, abs(r - ringR)) * (1.0 - vPhase);
        float alpha = clamp(core * 0.95 + ring * 0.85, 0.0, 1.0);
        vec3 col = mix(vColor, vec3(1.0, 0.98, 0.92), core * 0.65);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function buildLineSegmentsMesh(
  entries: ScienceLineEntry[],
  radius: number,
  defaultColor: THREE.Color,
  useEntryColor: boolean,
  opacity: number
): { mesh: THREE.LineSegments; material: THREE.ShaderMaterial } {
  const posArr: number[] = [];
  const colArr: number[] = [];
  const u0 = new THREE.Vector3();
  const u1 = new THREE.Vector3();
  const uStepPrev = new THREE.Vector3();
  const uStepCurr = new THREE.Vector3();
  const pPrev = new THREE.Vector3();
  const pCurr = new THREE.Vector3();
  const tmpCol = new THREE.Color();
  const MAX_SEG_ANGLE_RAD = (1.5 * Math.PI) / 180; // Subdivide long ocean chords every 1.5° so lines hug the curved WGS84 globe

  for (const entry of entries) {
    if (useEntryColor && entry.col) {
      try {
        tmpCol.set(entry.col);
        // Brighten slightly so cables pop cleanly against dark oceans
        tmpCol.lerp(new THREE.Color(0x66f0ff), 0.35);
      } catch {
        tmpCol.copy(defaultColor);
      }
    } else {
      tmpCol.copy(defaultColor);
    }

    const pts = entry.c;
    for (let i = 0; i < pts.length - 1; i++) {
      const [lon0, lat0] = pts[i];
      const [lon1, lat1] = pts[i + 1];
      // Skip dateline wrap jumps (> 120 deg)
      if (Math.abs(lon1 - lon0) > 120) continue;
      latLonToPlanetLocalUnit(lat0, lon0, u0);
      latLonToPlanetLocalUnit(lat1, lon1, u1);
      const dot = Math.max(-1, Math.min(1, u0.dot(u1)));
      const angle = Math.acos(dot);
      const subSteps = Math.max(1, Math.min(48, Math.ceil(angle / MAX_SEG_ANGLE_RAD)));

      uStepPrev.copy(u0);
      applyEarthEllipsoidPoint(uStepPrev, radius, pPrev);
      for (let s = 1; s <= subSteps; s++) {
        const t = s / subSteps;
        if (s === subSteps) {
          uStepCurr.copy(u1);
        } else {
          uStepCurr.copy(u0).lerp(u1, t).normalize();
        }
        applyEarthEllipsoidPoint(uStepCurr, radius, pCurr);
        posArr.push(pPrev.x, pPrev.y, pPrev.z, pCurr.x, pCurr.y, pCurr.z);
        colArr.push(tmpCol.r, tmpCol.g, tmpCol.b, tmpCol.r, tmpCol.g, tmpCol.b);
        pPrev.copy(pCurr);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(colArr, 3));
  const material = makeScienceLineMaterial(opacity);
  const mesh = new THREE.LineSegments(geo, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = RENDER_ORDER.EARTH_SCIENCE_LINES;
  return { mesh, material };
}

let activeScienceController: EarthScienceLayersController | null = null;

export function getLiveEarthquakeSummary(): LiveEarthquakeSummary {
  return (
    activeScienceController?.getEarthquakeSummary() ?? {
      status: 'idle',
      count: 0,
      strongest: null,
      topQuakes: [],
      updatedAt: 0,
    }
  );
}

export interface ImpactCraterEntry {
  n: string;
  country: string;
  lat: number;
  lon: number;
  diamKm: number;
  ageMa: string;
}

export const EARTH_IMPACT_CRATERS: readonly ImpactCraterEntry[] = [
  { n: 'Vredefort', country: 'South Africa', lat: -27.0, lon: 27.5, diamKm: 160, ageMa: '2,023 Ma' },
  { n: 'Chicxulub', country: 'Mexico', lat: 21.33, lon: -89.5, diamKm: 150, ageMa: '66 Ma' },
  { n: 'Sudbury', country: 'Canada', lat: 46.6, lon: -81.18, diamKm: 130, ageMa: '1,849 Ma' },
  { n: 'Popigai', country: 'Russia', lat: 71.65, lon: 111.18, diamKm: 90, ageMa: '35.7 Ma' },
  { n: 'Acraman', country: 'Australia', lat: -32.02, lon: 135.45, diamKm: 90, ageMa: '580 Ma' },
  { n: 'Manicouagan', country: 'Canada', lat: 51.38, lon: -68.7, diamKm: 85, ageMa: '214 Ma' },
  { n: 'Morokweng', country: 'South Africa', lat: -26.47, lon: 23.53, diamKm: 70, ageMa: '145 Ma' },
  { n: 'Kara', country: 'Russia', lat: 69.1, lon: 64.15, diamKm: 65, ageMa: '70.3 Ma' },
  { n: 'Siljan', country: 'Sweden', lat: 61.03, lon: 14.87, diamKm: 52, ageMa: '377 Ma' },
  { n: 'Chesapeake Bay', country: 'USA', lat: 37.28, lon: -76.02, diamKm: 40, ageMa: '35.5 Ma' },
  { n: 'Nördlinger Ries', country: 'Germany', lat: 48.88, lon: 10.62, diamKm: 24, ageMa: '14.8 Ma' },
  { n: 'Gosses Bluff', country: 'Australia', lat: -23.82, lon: 132.32, diamKm: 22, ageMa: '142 Ma' },
  { n: 'Bosumtwi', country: 'Ghana', lat: 6.5, lon: -1.42, diamKm: 10.5, ageMa: '1.07 Ma' },
  { n: 'Pingualuit', country: 'Canada', lat: 61.28, lon: -73.66, diamKm: 3.4, ageMa: '1.4 Ma' },
  { n: 'Roter Kamm', country: 'Namibia', lat: -27.77, lon: 16.3, diamKm: 2.5, ageMa: '3.7 Ma' },
  { n: 'Lonar', country: 'India', lat: 19.98, lon: 76.51, diamKm: 1.8, ageMa: '0.05 Ma' },
  { n: 'Barringer (Meteor Crater)', country: 'USA', lat: 35.03, lon: -111.02, diamKm: 1.2, ageMa: '0.05 Ma' },
  { n: 'Wolfe Creek', country: 'Australia', lat: -19.17, lon: 127.8, diamKm: 0.9, ageMa: '0.12 Ma' },
];

export function getEarthVolcanoes(): VolcanoEntry[] {
  return activeScienceController?.getVolcanoes() ?? [];
}

export function getEarthImpactCraters(): readonly ImpactCraterEntry[] {
  return EARTH_IMPACT_CRATERS;
}

export function flyToEarthScienceLatLon(lat: number, lon: number, label: string): void {
  activeScienceController?.flyToLatLon(lat, lon, label);
}

export class EarthScienceLayersController {
  private earthMesh: THREE.Object3D | null = null;
  private earthRadius = 1;
  private controls: OriginAwareControls;
  private camera: THREE.Camera | null = null;

  private rootGroup: THREE.Group;
  private platesObj: { mesh: THREE.LineSegments; material: THREE.ShaderMaterial } | null = null;
  private cablesObj: { mesh: THREE.LineSegments; material: THREE.ShaderMaterial } | null = null;
  private volcanoesObj: { points: THREE.Points; material: THREE.ShaderMaterial } | null = null;
  private quakesObj: { points: THREE.Points; material: THREE.ShaderMaterial } | null = null;
  private cratersObj: {
    rings: THREE.LineSegments;
    ringMat: THREE.ShaderMaterial;
    points: THREE.Points;
    pointMat: THREE.ShaderMaterial;
  } | null = null;

  private scienceData: EarthScienceJson | null = null;
  private loadingStatic = false;
  private quakesSummary: LiveEarthquakeSummary = {
    status: 'idle',
    count: 0,
    strongest: null,
    topQuakes: [],
    updatedAt: 0,
  };
  private elapsed = 0;

  private boundOnStateChange: () => void;

  constructor(planets: PlanetWrapper[], controls: OriginAwareControls) {
    this.controls = controls;
    activeScienceController = this;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'EarthScienceLayers';

    const earth = planets.find((p) => p.data.name === 'Earth');
    if (earth) {
      this.earthMesh = earth.mesh;
      this.earthRadius = earth.data.radius || 1;
      this.earthMesh.add(this.rootGroup);
    }

    this.boundOnStateChange = () => this.syncFromState();
    window.addEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
  }

  public getEarthquakeSummary(): LiveEarthquakeSummary {
    return this.quakesSummary;
  }

  public getVolcanoes(): VolcanoEntry[] {
    return this.scienceData?.volcanoes ?? [];
  }

  public flyToLatLon(lat: number, lon: number, label: string): void {
    if (!this.earthMesh || !this.camera) return;
    flyToSurfaceLatLon(
      this.earthMesh,
      this.earthRadius,
      lat,
      lon,
      label,
      this.camera,
      this.controls,
      1.5
    );
  }

  private async ensureStaticLoaded(): Promise<void> {
    if (this.scienceData || this.loadingStatic) return;
    this.loadingStatic = true;
    try {
      const res = await fetch('./assets/data/earth_science.json');
      if (!res.ok) return;
      this.scienceData = (await res.json()) as EarthScienceJson;
      this.buildStaticMeshes();
      this.syncFromState();
      window.dispatchEvent(new CustomEvent(EARTH_ATLAS_CHANGE_EVENT, { detail: earthAtlasState }));
    } catch {
      // ignore gracefully
    } finally {
      this.loadingStatic = false;
    }
  }

  private buildStaticMeshes(): void {
    if (!this.scienceData) return;

    if (!this.platesObj && this.scienceData.plates.length > 0) {
      this.platesObj = buildLineSegmentsMesh(
        this.scienceData.plates,
        this.earthRadius * EARTH_SHELL_RADIUS.TECTONIC_PLATES,
        new THREE.Color('#ff8c38'),
        false,
        0.85
      );
      this.platesObj.mesh.visible = earthAtlasState.showTectonicPlates;
      this.rootGroup.add(this.platesObj.mesh);
    }

    if (!this.cablesObj && this.scienceData.cables.length > 0) {
      this.cablesObj = buildLineSegmentsMesh(
        this.scienceData.cables,
        this.earthRadius * EARTH_SHELL_RADIUS.SUBMARINE_CABLES,
        new THREE.Color('#00e5ff'),
        true,
        0.62
      );
      this.cablesObj.mesh.visible = earthAtlasState.showSubmarineCables;
      this.rootGroup.add(this.cablesObj.mesh);
    }

    if (!this.volcanoesObj && this.scienceData.volcanoes.length > 0) {
      const n = this.scienceData.volcanoes.length;
      const pos = new Float32Array(n * 3);
      const col = new Float32Array(n * 3);
      const size = new Float32Array(n);
      const phase = new Float32Array(n);
      const v = new THREE.Vector3();
      const cHot = new THREE.Color('#ff4d24');
      const cGold = new THREE.Color('#ff9d2e');
      for (let i = 0; i < n; i++) {
        const vol = this.scienceData.volcanoes[i];
        latLonToPlanetLocalUnit(vol.lat, vol.lon, v);
        applyEarthEllipsoidPoint(v, this.earthRadius * EARTH_SHELL_RADIUS.VOLCANOES, v);
        pos[i * 3] = v.x;
        pos[i * 3 + 1] = v.y;
        pos[i * 3 + 2] = v.z;
        const c = vol.el > 3500 ? cHot : cGold;
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
        size[i] = 0.85 + Math.min(1.0, vol.el / 6000) * 0.55;
        phase[i] = (i * 0.137) % 1;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
      const material = makePulsePointMaterial();
      const points = new THREE.Points(geo, material);
      points.frustumCulled = false;
      points.renderOrder = RENDER_ORDER.EARTH_VOLCANO_POINTS;
      points.visible = earthAtlasState.showVolcanoes;
      this.rootGroup.add(points);
      this.volcanoesObj = { points, material };
    }
  }

  private async ensureQuakesLoaded(): Promise<void> {
    const now = Date.now();
    if (
      this.quakesSummary.status === 'loading' ||
      (this.quakesSummary.status === 'ready' && now - this.quakesSummary.updatedAt < 5 * 60 * 1000)
    ) {
      return;
    }
    this.quakesSummary = { ...this.quakesSummary, status: 'loading' };
    try {
      const res = await fetch(USGS_WEEK_FEED);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        features?: Array<{
          id?: string;
          properties?: { mag?: number; place?: string; time?: number };
          geometry?: { coordinates?: [number, number, number] };
        }>;
      };
      const quakes: LiveEarthquake[] = [];
      for (const f of json.features ?? []) {
        const coords = f.geometry?.coordinates;
        const mag = Number(f.properties?.mag);
        if (!coords || !Number.isFinite(mag)) continue;
        quakes.push({
          id: String(f.id ?? quakes.length),
          mag,
          place: String(f.properties?.place ?? 'Unknown'),
          lon: coords[0],
          lat: coords[1],
          depthKm: Number.isFinite(coords[2]) ? coords[2] : 10,
          timeMs: Number(f.properties?.time ?? now),
        });
      }
      quakes.sort((a, b) => b.mag - a.mag);
      this.quakesSummary = {
        status: 'ready',
        count: quakes.length,
        strongest: quakes[0] ?? null,
        topQuakes: quakes.slice(0, 6),
        updatedAt: now,
      };
      this.buildQuakesMesh(quakes.slice(0, 500));
      window.dispatchEvent(new CustomEvent(EARTH_ATLAS_CHANGE_EVENT, { detail: earthAtlasState }));
    } catch {
      this.quakesSummary = { ...this.quakesSummary, status: 'error' };
    }
  }

  private buildQuakesMesh(quakes: LiveEarthquake[]): void {
    if (this.quakesObj) {
      this.rootGroup.remove(this.quakesObj.points);
      this.quakesObj.points.geometry.dispose();
      this.quakesObj.material.dispose();
      this.quakesObj = null;
    }
    if (quakes.length === 0) return;

    const n = quakes.length;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const phase = new Float32Array(n);
    const v = new THREE.Vector3();
    const cLow = new THREE.Color('#ffe066');
    const cMid = new THREE.Color('#ff8822');
    const cHigh = new THREE.Color('#ff2244');

    for (let i = 0; i < n; i++) {
      const q = quakes[i];
      latLonToPlanetLocalUnit(q.lat, q.lon, v);
      applyEarthEllipsoidPoint(v, this.earthRadius * EARTH_SHELL_RADIUS.EARTHQUAKES, v);
      pos[i * 3] = v.x;
      pos[i * 3 + 1] = v.y;
      pos[i * 3 + 2] = v.z;
      const c = q.mag >= 5.5 ? cHigh : q.mag >= 4.2 ? cMid : cLow;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      size[i] = 0.55 + Math.max(0, q.mag - 2.5) * 0.42;
      phase[i] = (i * 0.213) % 1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    const material = makePulsePointMaterial();
    const points = new THREE.Points(geo, material);
    points.frustumCulled = false;
    points.renderOrder = RENDER_ORDER.EARTH_QUAKE_POINTS;
    points.visible = earthAtlasState.showEarthquakes;
    this.rootGroup.add(points);
    this.quakesObj = { points, material };
  }

  private ensureCratersBuilt(): void {
    if (this.cratersObj || !this.earthMesh) return;
    const n = EARTH_IMPACT_CRATERS.length;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const phase = new Float32Array(n);
    const ringPos: number[] = [];
    const ringCol: number[] = [];

    const cBig = new THREE.Color('#ff70ff');
    const cMed = new THREE.Color('#ffd055');
    const center = new THREE.Vector3();
    const north = new THREE.Vector3(0, 1, 0);
    const tangentA = new THREE.Vector3();
    const tangentB = new THREE.Vector3();
    const ptA = new THREE.Vector3();
    const ptB = new THREE.Vector3();
    const surfR = this.earthRadius * EARTH_SHELL_RADIUS.IMPACT_CRATERS;
    const segs = 28;

    for (let i = 0; i < n; i++) {
      const cr = EARTH_IMPACT_CRATERS[i];
      latLonToPlanetLocalUnit(cr.lat, cr.lon, center);
      pos[i * 3] = center.x * surfR;
      pos[i * 3 + 1] = center.y * surfR;
      pos[i * 3 + 2] = center.z * surfR;
      const c = cr.diamKm >= 60 ? cBig : cMed;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      size[i] = cr.diamKm >= 100 ? 1.45 : cr.diamKm >= 20 ? 1.1 : 0.85;
      phase[i] = (i * 0.17) % 1;

      // Build crisp tangent impact rim circle scaled visibly by crater diameter
      tangentA.crossVectors(north, center);
      if (tangentA.lengthSq() < 1e-4) tangentA.set(1, 0, 0);
      tangentA.normalize();
      tangentB.crossVectors(center, tangentA).normalize();
      const angRad = Math.max(0.012, Math.min(0.055, (cr.diamKm / 6371) * 1.9 + 0.012));
      for (let s = 0; s < segs; s++) {
        const a0 = (s / segs) * Math.PI * 2;
        const a1 = ((s + 1) / segs) * Math.PI * 2;
        ptA
          .copy(center)
          .addScaledVector(tangentA, Math.cos(a0) * angRad)
          .addScaledVector(tangentB, Math.sin(a0) * angRad)
          .normalize()
          .multiplyScalar(surfR);
        ptB
          .copy(center)
          .addScaledVector(tangentA, Math.cos(a1) * angRad)
          .addScaledVector(tangentB, Math.sin(a1) * angRad)
          .normalize()
          .multiplyScalar(surfR);
        ringPos.push(ptA.x, ptA.y, ptA.z, ptB.x, ptB.y, ptB.z);
        ringCol.push(c.r, c.g, c.b, c.r, c.g, c.b);
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPos, 3));
    rGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(ringCol, 3));
    const ringMat = makeScienceLineMaterial(0.88);
    const rings = new THREE.LineSegments(rGeo, ringMat);
    rings.frustumCulled = false;
    rings.renderOrder = RENDER_ORDER.EARTH_CRATER_RINGS;
    rings.visible = earthAtlasState.showImpactCraters;
    this.rootGroup.add(rings);

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    pGeo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    const pointMat = makePulsePointMaterial();
    const points = new THREE.Points(pGeo, pointMat);
    points.frustumCulled = false;
    points.renderOrder = RENDER_ORDER.EARTH_QUAKE_POINTS;
    points.visible = earthAtlasState.showImpactCraters;
    this.rootGroup.add(points);

    this.cratersObj = { rings, ringMat, points, pointMat };
  }

  private syncFromState(): void {
    const needStatic =
      earthAtlasState.showTectonicPlates ||
      earthAtlasState.showSubmarineCables ||
      earthAtlasState.showVolcanoes;
    if (needStatic && !this.scienceData) {
      void this.ensureStaticLoaded();
    }
    if (earthAtlasState.showEarthquakes) {
      void this.ensureQuakesLoaded();
    }
    if (earthAtlasState.showImpactCraters) {
      this.ensureCratersBuilt();
    }
    if (this.platesObj) this.platesObj.mesh.visible = earthAtlasState.showTectonicPlates;
    if (this.cablesObj) this.cablesObj.mesh.visible = earthAtlasState.showSubmarineCables;
    if (this.volcanoesObj) this.volcanoesObj.points.visible = earthAtlasState.showVolcanoes;
    if (this.quakesObj) this.quakesObj.points.visible = earthAtlasState.showEarthquakes;
    if (this.cratersObj) {
      this.cratersObj.rings.visible = earthAtlasState.showImpactCraters;
      this.cratersObj.points.visible = earthAtlasState.showImpactCraters;
    }
  }

  public update(camera: THREE.Camera, deltaSec: number): void {
    this.camera = camera;
    const anyVisible =
      earthAtlasState.showTectonicPlates ||
      earthAtlasState.showSubmarineCables ||
      earthAtlasState.showVolcanoes ||
      earthAtlasState.showEarthquakes ||
      earthAtlasState.showImpactCraters;
    if (!anyVisible) return;

    this.elapsed += Math.min(0.1, Math.max(0.001, deltaSec));
    const cutVal = config.earthCutaway ? 1.0 : 0.0;

    if (this.platesObj) this.platesObj.material.uniforms.uCutawayEnabled.value = cutVal;
    if (this.cablesObj) this.cablesObj.material.uniforms.uCutawayEnabled.value = cutVal;
    if (this.volcanoesObj) {
      this.volcanoesObj.material.uniforms.uCutawayEnabled.value = cutVal;
      this.volcanoesObj.material.uniforms.uTime.value = this.elapsed * 0.6;
    }
    if (this.quakesObj) {
      this.quakesObj.material.uniforms.uCutawayEnabled.value = cutVal;
      this.quakesObj.material.uniforms.uTime.value = this.elapsed;
    }
    if (this.cratersObj) {
      this.cratersObj.ringMat.uniforms.uCutawayEnabled.value = cutVal;
      this.cratersObj.pointMat.uniforms.uCutawayEnabled.value = cutVal;
      this.cratersObj.pointMat.uniforms.uTime.value = this.elapsed * 0.45;
    }
  }

  public dispose(): void {
    window.removeEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
    if (this.earthMesh) this.earthMesh.remove(this.rootGroup);
    this.platesObj?.mesh.geometry.dispose();
    this.platesObj?.material.dispose();
    this.cablesObj?.mesh.geometry.dispose();
    this.cablesObj?.material.dispose();
    this.volcanoesObj?.points.geometry.dispose();
    this.volcanoesObj?.material.dispose();
    this.quakesObj?.points.geometry.dispose();
    this.quakesObj?.material.dispose();
    this.cratersObj?.rings.geometry.dispose();
    this.cratersObj?.ringMat.dispose();
    this.cratersObj?.points.geometry.dispose();
    this.cratersObj?.pointMat.dispose();
  }
}
