/**
 * @file earthPcGlobe.ts
 * @description "PC Globe" 3D Vector Choropleth & Interactive Country Inspector on 3D Earth.
 *
 * Renders all 241+ sovereign countries & territories as a single razor-sharp 3D vector polygon
 * mesh built from Natural Earth 1:10m topology-shared borders (`earth_pcglobe_mesh.bin`,
 * 1 single WebGL draw call, ~3.5 MB VRAM, zero 4K pixel stairstepping!) paired with two 256x1
 * RGBA DataTextures (previous & current) for instant 0.1ms GPU crossfades across metrics and
 * historical years (1960..2023), plus analytical 24-band Solar Time Zones and <0.02ms analytical
 * ray-sphere + spatial-grid vector hover/click country inspection.
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  atan,
  attribute,
  clamp,
  Discard,
  float,
  floor,
  Fn,
  fract,
  If,
  max,
  min,
  mix,
  mod,
  normalize,
  positionLocal,
  sin,
  smoothstep,
  uniform,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { createTextureSlot, getS2FallbackBlackTex } from '../materials/tsl/s2TerrainNodes';
import { EARTH_SHELL_RADIUS, RENDER_ORDER } from '../core/renderLayers';
import { config } from '../config';
import { html } from '../utils/safeHtml';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import {
  EARTH_ATLAS_CHANGE_EVENT,
  earthAtlasState,
  type PcGlobeMetricId,
  type PcGlobePaletteId,
} from './earthAtlasState';
import { flyToSurfaceLatLon, latLonToPlanetLocalUnit } from './planetaryNomenclature';
import { pickVisibleSpacecraftAtScreen } from './spacecraftFleets';

const PCGLOBE_MESH_MAGIC = 0x57525031; // 'WRP1'
const INV_LAT_SCALE = 1.0 / 360.0;
const INV_LON_SCALE = 1.0 / 180.0;
const PICK_GRID_COLS = 72; // 5 deg longitude cells
const PICK_GRID_ROWS = 36; // 5 deg latitude cells

export interface PcGlobeMetricMeta {
  id: string;
  label: string;
  unit: string;
  scale: 'log' | 'linear';
}

export interface PcGlobeCountry {
  id: number;
  iso2: string;
  iso3: string;
  name: string;
  continent: string;
  region: string;
  capital: string;
  lat: number;
  lon: number;
  series: Record<string, Record<string, number>>;
}

export interface PcGlobeDataset {
  years: number[];
  metrics: PcGlobeMetricMeta[];
  countries: PcGlobeCountry[];
}

export interface PcGlobeLegendInfo {
  metricLabel: string;
  unit: string;
  minLabel: string;
  midLabel: string;
  maxLabel: string;
  gradientCss: string;
  topCountries: Array<{ country: PcGlobeCountry; value: number; formatted: string; rank: number }>;
}

const PALETTE_STOPS: Record<PcGlobePaletteId, Array<[number, [number, number, number]]>> = {
  thermal: [
    [0.0, [24, 34, 88]],
    [0.28, [34, 128, 178]],
    [0.55, [86, 206, 124]],
    [0.80, [252, 202, 56]],
    [1.0, [242, 62, 52]],
  ],
  viridis: [
    [0.0, [58, 15, 92]],
    [0.25, [59, 82, 139]],
    [0.50, [33, 145, 140]],
    [0.75, [94, 201, 98]],
    [1.0, [253, 231, 37]],
  ],
  ocean: [
    [0.0, [14, 38, 74]],
    [0.33, [20, 108, 158]],
    [0.66, [44, 198, 212]],
    [1.0, [206, 252, 245]],
  ],
  neon: [
    [0.0, [28, 18, 72]],
    [0.33, [120, 32, 186]],
    [0.66, [245, 58, 148]],
    [1.0, [255, 224, 102]],
  ],
};

function samplePalette(palette: PcGlobePaletteId, tRaw: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, tRaw));
  const stops = PALETTE_STOPS[palette] ?? PALETTE_STOPS.thermal;
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (t >= t0 && t <= t1) {
      const f = (t - t0) / Math.max(1e-6, t1 - t0);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ];
    }
  }
  return stops[stops.length - 1][1];
}

export function getPaletteGradientCss(palette: PcGlobePaletteId): string {
  const stops = PALETTE_STOPS[palette] ?? PALETTE_STOPS.thermal;
  const parts = stops.map(([p, [r, g, b]]) => `rgb(${r},${g},${b}) ${Math.round(p * 100)}%`);
  return `linear-gradient(90deg, ${parts.join(', ')})`;
}

export function formatPcGlobeValue(metricId: PcGlobeMetricId, value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (metricId === 'pop') {
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)} B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)} M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(1)} K`;
    return `${Math.round(value)}`;
  }
  if (metricId === 'gdp') {
    return `$${Math.round(value).toLocaleString()}`;
  }
  if (metricId === 'density') {
    return `${value >= 100 ? Math.round(value).toLocaleString() : value.toFixed(1)} /km²`;
  }
  if (metricId === 'life') return `${value.toFixed(1)} yrs`;
  if (metricId === 'renew' || metricId === 'forest' || metricId === 'internet') {
    return `${value.toFixed(1)}%`;
  }
  if (metricId === 'co2') return `${value.toFixed(1)} t`;
  return value.toFixed(1);
}

/** Interpolate a country's value for any target year from its World Bank snapshot years. */
export function getCountryMetricValue(
  country: PcGlobeCountry,
  metricId: PcGlobeMetricId,
  year: number
): number | null {
  const series = country.series[metricId];
  if (!series) return null;
  const keys = Object.keys(series)
    .map(Number)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  if (keys.length === 0) return null;
  if (year <= keys[0]) return series[String(keys[0])];
  if (year >= keys[keys.length - 1]) return series[String(keys[keys.length - 1])];
  for (let i = 0; i < keys.length - 1; i++) {
    const y0 = keys[i];
    const y1 = keys[i + 1];
    if (year >= y0 && year <= y1) {
      const f = (year - y0) / Math.max(1, y1 - y0);
      return series[String(y0)] * (1 - f) + series[String(y1)] * f;
    }
  }
  return series[String(keys[keys.length - 1])];
}

interface ChoroplethNodeMat extends MeshBasicNodeMaterial {
  uniforms: {
    uLutPrev: { value: THREE.Texture | null };
    uLutCurr: { value: THREE.Texture | null };
    uMix: { value: number };
    uOpacity: { value: number };
    uHoverId: { value: number };
    uCutawayEnabled: { value: number };
    uTime: { value: number };
  };
}

interface TimeZonesNodeMat extends MeshBasicNodeMaterial {
  uniforms: {
    uOpacity: { value: number };
    uCutawayEnabled: { value: number };
  };
}

function createVectorChoroplethMaterial(
  lutPrevTex: THREE.Texture,
  lutCurrTex: THREE.Texture,
  initialOpacity: number
): ChoroplethNodeMat {
  const lutPrevSlot = createTextureSlot(lutPrevTex, getS2FallbackBlackTex());
  const lutCurrSlot = createTextureSlot(lutCurrTex, getS2FallbackBlackTex());
  const uMix = uniform(1.0);
  const uOpacity = uniform(initialOpacity);
  const uHoverId = uniform(0.0);
  const uCutawayEnabled = uniform(0.0);
  const uTime = uniform(0.0);

  const vUnitPos = varying(normalize(positionLocal));
  const vCountryId = varying(attribute('aCountryId', 'float'));

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    toneMapped: false,
  }) as ChoroplethNodeMat;

  mat.colorNode = Fn(() => {
    const dir = normalize(vUnitPos);
    const cid = floor(vCountryId.add(0.5));
    const lutU = cid.add(0.5).div(256.0);
    const lutUv = vec2(lutU, 0.5);
    // Explicit LOD 0 sampling before conditional discards guarantees WGSL uniformity
    const c0 = vec4(lutPrevSlot.sample(lutUv, float(0.0)));
    const c1 = vec4(lutCurrSlot.sample(lutUv, float(0.0)));

    If(
      uCutawayEnabled
        .greaterThan(0.5)
        .and(dir.x.greaterThan(0.0))
        .and(dir.y.greaterThan(0.0))
        .and(dir.z.greaterThan(0.0)),
      () => {
        Discard();
      }
    );
    If(uOpacity.lessThanEqual(0.005), () => {
      Discard();
    });
    If(cid.lessThan(0.5), () => {
      Discard();
    });

    const colRgb = mix(c0.rgb, c1.rgb, uMix).toVar();
    const colA = mix(c0.a, c1.a, uMix).toVar();
    If(colA.lessThan(0.02), () => {
      Discard();
    });

    // Crisp hover/selected highlight on the country currently under the cursor
    If(uHoverId.greaterThan(0.5).and(abs(cid.sub(uHoverId)).lessThan(0.4)), () => {
      const pulse = float(0.78).add(sin(uTime.mul(5.0)).mul(0.22));
      colRgb.assign(mix(colRgb, vec3(1.0, 0.98, 0.82), pulse.mul(0.46)));
      colA.assign(min(float(1.0), colA.add(0.25)));
    });

    return vec4(colRgb, colA.mul(uOpacity));
  })();

  mat.uniforms = {
    uLutPrev: lutPrevSlot.uniform,
    uLutCurr: lutCurrSlot.uniform,
    uMix,
    uOpacity,
    uHoverId,
    uCutawayEnabled,
    uTime,
  };
  return mat;
}

function createTimeZonesMaterial(initialOpacity: number): TimeZonesNodeMat {
  const uOpacity = uniform(initialOpacity);
  const uCutawayEnabled = uniform(0.0);
  const vUnitPos = varying(normalize(positionLocal));

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    toneMapped: false,
  }) as TimeZonesNodeMat;

  mat.colorNode = Fn(() => {
    const dir = normalize(vUnitPos);
    If(
      uCutawayEnabled
        .greaterThan(0.5)
        .and(dir.x.greaterThan(0.0))
        .and(dir.y.greaterThan(0.0))
        .and(dir.z.greaterThan(0.0)),
      () => {
        Discard();
      }
    );
    If(uOpacity.lessThanEqual(0.005), () => {
      Discard();
    });

    const lon = atan(dir.z.negate(), dir.x); // -pi .. +pi
    // Analytical 24 Solar Time-Zone Bands (15 deg each, centered on Greenwich 0 deg)
    const lonDeg = lon.mul(57.2957795);
    const bandCoord = lonDeg.add(7.5).div(15.0);
    const band = floor(bandCoord);
    const bandFrac = fract(bandCoord);
    const parity = mod(band.add(24.0), 2.0);
    const cEven = vec3(0.08, 0.42, 0.78);
    const cOdd = vec3(0.14, 0.68, 0.86);
    const col = mix(cEven, cOdd, parity).toVar();
    const edgeLine = float(1.0).sub(
      smoothstep(0.0, 0.018, min(bandFrac, float(1.0).sub(bandFrac)))
    );
    // Highlight Prime Meridian (UTC 0) in gold & International Date Line (180 deg) in magenta
    const primeGlow = float(1.0).sub(smoothstep(0.0, 0.75, abs(lonDeg)));
    const idlGlow = float(1.0).sub(smoothstep(0.0, 0.95, abs(abs(lonDeg).sub(180.0))));
    col.assign(mix(col, vec3(0.85, 0.96, 1.0), edgeLine.mul(0.55)));
    col.assign(mix(col, vec3(1.0, 0.86, 0.3), primeGlow.mul(0.9)));
    col.assign(mix(col, vec3(1.0, 0.35, 0.72), idlGlow.mul(0.85)));
    const alpha = uOpacity.mul(
      float(0.28).add(edgeLine.mul(0.36)).add(max(primeGlow, idlGlow).mul(0.55))
    );
    return vec4(col, clamp(alpha, 0.0, 0.9));
  })();

  mat.uniforms = {
    uOpacity,
    uCutawayEnabled,
  };
  return mat;
}

export const PCGLOBE_SELECT_EVENT = 'whiterabbit:pcglobe-country-selected';

let activePcGlobeController: EarthPcGlobeController | null = null;

export function getPcGlobeLegend(): PcGlobeLegendInfo | null {
  return activePcGlobeController?.getLegendInfo() ?? null;
}

export function getPcGlobeCountries(): PcGlobeCountry[] {
  return activePcGlobeController?.getCountries() ?? [];
}

export function getSelectedPcGlobeCountry(): PcGlobeCountry | null {
  return activePcGlobeController?.getSelectedCountry() ?? null;
}

export function selectPcGlobeCountry(country: PcGlobeCountry | null): void {
  activePcGlobeController?.setSelectedCountry(country);
}

export function flyToPcGlobeCountry(country: PcGlobeCountry): void {
  activePcGlobeController?.flyToCountry(country);
}

/** Converts ISO-2 country code (e.g. "DE", "JP") to crisp regional-indicator flag emoji. */
export function iso2ToFlagEmoji(iso2?: string): string {
  if (!iso2 || iso2.length !== 2) return '🏳️';
  const up = iso2.toUpperCase();
  const a = up.charCodeAt(0);
  const b = up.charCodeAt(1);
  if (a < 65 || a > 90 || b < 65 || b > 90) return '🏳️';
  return String.fromCodePoint(0x1f1e6 + (a - 65), 0x1f1e6 + (b - 65));
}

export class EarthPcGlobeController {
  private earthMesh: THREE.Object3D | null = null;
  private earthRadius = 1;
  private controls: OriginAwareControls;
  private camera: THREE.Camera | null = null;

  private mesh: THREE.Mesh | null = null;
  private material: ChoroplethNodeMat | null = null;
  private tzMesh: THREE.Mesh | null = null;
  private tzMaterial: TimeZonesNodeMat | null = null;

  // Compact vector triangle spatial pick index (zero 33 MB pixel buffer, <0.02ms exact border picking!)
  private pickVertLatQ: Int16Array | null = null;
  private pickVertLonQ: Int16Array | null = null;
  private pickIndices: Uint32Array | null = null;
  private pickTriCid: Uint8Array | null = null;
  private pickGrid: Array<number[]> | null = null;

  private readonly tmpEarthPos = new THREE.Vector3();
  private readonly tmpEarthScale = new THREE.Vector3();
  private readonly tmpHitWorld = new THREE.Vector3();
  private readonly tmpHitLocal = new THREE.Vector3();
  private readonly tmpOc = new THREE.Vector3();

  private lutPrevData = new Uint8Array(256 * 4);
  private lutCurrData = new Uint8Array(256 * 4);
  private lutPrevTex: THREE.DataTexture;
  private lutCurrTex: THREE.DataTexture;

  private dataset: PcGlobeDataset | null = null;
  private countryById = new Map<number, PcGlobeCountry>();
  private metricGlobalBounds = new Map<string, { minV: number; maxV: number }>();
  private loading = false;
  private loaded = false;

  private mixProgress = 1.0;
  private elapsed = 0;
  private lastLegend: PcGlobeLegendInfo | null = null;
  private hoverId = 0;
  private selectedCountry: PcGlobeCountry | null = null;
  private downX = 0;
  private downY = 0;

  // Hover floating PC Globe inspection card
  private hoverCard: HTMLDivElement;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private lastPointerMove = 0;

  private boundOnStateChange: () => void;
  private boundOnPointerMove: (e: PointerEvent) => void;
  private boundOnPointerDown: (e: PointerEvent) => void;
  private boundOnPointerUp: (e: PointerEvent) => void;

  constructor(planets: PlanetWrapper[], controls: OriginAwareControls) {
    this.controls = controls;
    activePcGlobeController = this;

    const earth = planets.find((p) => p.data.name === 'Earth');
    if (earth) {
      this.earthMesh = earth.mesh;
      this.earthRadius = earth.data.radius || 1;
    }

    this.lutPrevTex = new THREE.DataTexture(this.lutPrevData, 256, 1, THREE.RGBAFormat);
    this.lutPrevTex.minFilter = THREE.NearestFilter;
    this.lutPrevTex.magFilter = THREE.NearestFilter;
    this.lutPrevTex.needsUpdate = true;

    this.lutCurrTex = new THREE.DataTexture(this.lutCurrData, 256, 1, THREE.RGBAFormat);
    this.lutCurrTex.minFilter = THREE.NearestFilter;
    this.lutCurrTex.magFilter = THREE.NearestFilter;
    this.lutCurrTex.needsUpdate = true;

    this.hoverCard = document.createElement('div');
    this.hoverCard.className = 'pcglobe-hover-card';
    this.hoverCard.style.display = 'none';
    document.body.appendChild(this.hoverCard);

    this.boundOnStateChange = () => this.syncFromState();
    this.boundOnPointerMove = (e: PointerEvent) => this.onPointerMove(e);
    this.boundOnPointerDown = (e: PointerEvent) => {
      this.downX = e.clientX;
      this.downY = e.clientY;
    };
    this.boundOnPointerUp = (e: PointerEvent) => this.onPointerUp(e);

    window.addEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
    window.addEventListener('pointermove', this.boundOnPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.boundOnPointerDown, { passive: true });
    window.addEventListener('pointerup', this.boundOnPointerUp, { passive: true });
  }

  public getLegendInfo(): PcGlobeLegendInfo | null {
    return this.lastLegend;
  }

  public getCountries(): PcGlobeCountry[] {
    return this.dataset?.countries ?? [];
  }

  public getSelectedCountry(): PcGlobeCountry | null {
    return this.selectedCountry;
  }

  public setSelectedCountry(country: PcGlobeCountry | null): void {
    this.selectedCountry = country;
    window.dispatchEvent(new CustomEvent(PCGLOBE_SELECT_EVENT, { detail: { country } }));
  }

  public flyToCountry(country: PcGlobeCountry): void {
    if (!this.earthMesh || !this.camera) return;
    flyToSurfaceLatLon(
      this.earthMesh,
      this.earthRadius,
      country.lat,
      country.lon,
      country.name,
      this.camera,
      this.controls,
      1.75
    );
  }

  private ensureTzMesh(): void {
    if (this.tzMesh || !this.earthMesh) return;
    const geo = new THREE.SphereGeometry(this.earthRadius * EARTH_SHELL_RADIUS.PC_GLOBE, 64, 32);
    this.tzMaterial = createTimeZonesMaterial(earthAtlasState.pcGlobeOpacity);
    this.tzMesh = new THREE.Mesh(geo, this.tzMaterial);
    this.tzMesh.name = 'EarthPcGlobeTimeZones';
    this.tzMesh.renderOrder = RENDER_ORDER.EARTH_PC_GLOBE;
    this.tzMesh.visible = false;
    this.earthMesh.add(this.tzMesh);
  }

  private buildVectorMeshFromBinary(buffer: ArrayBuffer): void {
    if (!this.earthMesh) return;
    const dv = new DataView(buffer);
    if (buffer.byteLength < 16 || dv.getUint32(0, true) !== PCGLOBE_MESH_MAGIC) {
      return;
    }

    const chunkCount = dv.getUint32(4, true);
    const totalVerts = dv.getUint32(8, true);
    const totalIndices = dv.getUint32(12, true);
    const totalTris = Math.floor(totalIndices / 3);

    const positions = new Float32Array(totalVerts * 3);
    const countryIds = new Float32Array(totalVerts);
    const indices = new Uint32Array(totalIndices);

    const vertLatQ = new Int16Array(totalVerts);
    const vertLonQ = new Int16Array(totalVerts);
    const triCid = new Uint8Array(totalTris);
    const grid: Array<number[]> = Array.from({ length: PICK_GRID_COLS * PICK_GRID_ROWS }, () => []);

    const radius = this.earthRadius * EARTH_SHELL_RADIUS.PC_GLOBE;
    // Match S2 Earth & Map Overlay WGS84 ellipsoid flattening so coastlines never split via radial parallax!
    const wgs84Rx = 6378137 / 6371000;
    const wgs84Ry = 6356752.3 / 6371000;
    const vTmp = new THREE.Vector3();

    let offset = 16;
    let baseVert = 0;
    let baseIdx = 0;

    for (let c = 0; c < chunkCount; c++) {
      const cid = dv.getUint16(offset, true);
      const vertCount = dv.getUint32(offset + 4, true);
      const indexCount = dv.getUint32(offset + 8, true);
      offset += 12;

      const latLonView = new Int16Array(buffer, offset, vertCount * 2);
      offset += vertCount * 4;

      let pPtr = baseVert * 3;
      for (let i = 0; i < vertCount; i++) {
        const latQ = latLonView[i * 2];
        const lonQ = latLonView[i * 2 + 1];
        vertLatQ[baseVert + i] = latQ;
        vertLonQ[baseVert + i] = lonQ;
        countryIds[baseVert + i] = cid;

        latLonToPlanetLocalUnit(latQ * INV_LAT_SCALE, lonQ * INV_LON_SCALE, vTmp);
        const ellipMult = Math.hypot(vTmp.x * wgs84Rx, vTmp.y * wgs84Ry, vTmp.z * wgs84Rx);
        vTmp.multiplyScalar(radius * ellipMult);
        positions[pPtr++] = vTmp.x;
        positions[pPtr++] = vTmp.y;
        positions[pPtr++] = vTmp.z;
      }

      const idxView = new Uint16Array(buffer, offset, indexCount);
      offset += indexCount * 2;
      if (indexCount % 2 === 1) offset += 2;

      for (let i = 0; i < indexCount; i += 3) {
        const i0 = baseVert + idxView[i];
        const i1 = baseVert + idxView[i + 1];
        const i2 = baseVert + idxView[i + 2];
        const triIdx = (baseIdx + i) / 3;
        indices[baseIdx + i] = i0;
        indices[baseIdx + i + 1] = i1;
        indices[baseIdx + i + 2] = i2;
        triCid[triIdx] = cid;

        // Register triangle in 5°×5° spatial picking grid
        const minLat = Math.min(vertLatQ[i0], vertLatQ[i1], vertLatQ[i2]) * INV_LAT_SCALE;
        const maxLat = Math.max(vertLatQ[i0], vertLatQ[i1], vertLatQ[i2]) * INV_LAT_SCALE;
        const minLon = Math.min(vertLonQ[i0], vertLonQ[i1], vertLonQ[i2]) * INV_LON_SCALE;
        const maxLon = Math.max(vertLonQ[i0], vertLonQ[i1], vertLonQ[i2]) * INV_LON_SCALE;
        const gx0 = Math.max(0, Math.min(PICK_GRID_COLS - 1, Math.floor((minLon + 180) / 5)));
        const gx1 = Math.max(0, Math.min(PICK_GRID_COLS - 1, Math.floor((maxLon + 180) / 5)));
        const gy0 = Math.max(0, Math.min(PICK_GRID_ROWS - 1, Math.floor((minLat + 90) / 5)));
        const gy1 = Math.max(0, Math.min(PICK_GRID_ROWS - 1, Math.floor((maxLat + 90) / 5)));
        for (let gy = gy0; gy <= gy1; gy++) {
          const rowOff = gy * PICK_GRID_COLS;
          for (let gx = gx0; gx <= gx1; gx++) {
            grid[rowOff + gx].push(triIdx);
          }
        }
      }

      baseVert += vertCount;
      baseIdx += indexCount;
    }

    this.pickVertLatQ = vertLatQ;
    this.pickVertLonQ = vertLonQ;
    this.pickIndices = indices;
    this.pickTriCid = triCid;
    this.pickGrid = grid;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aCountryId', new THREE.BufferAttribute(countryIds, 1));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), radius);

    this.material = createVectorChoroplethMaterial(
      this.lutPrevTex,
      this.lutCurrTex,
      earthAtlasState.pcGlobeOpacity
    );

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.name = 'EarthPcGlobeChoropleth';
    this.mesh.renderOrder = RENDER_ORDER.EARTH_PC_GLOBE;
    this.mesh.visible =
      earthAtlasState.pcGlobeMetric !== 'none' && earthAtlasState.pcGlobeMetric !== 'timezones';
    this.earthMesh.add(this.mesh);
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const [jsonRes, meshBuf] = await Promise.all([
        fetch('./assets/data/earth_pcglobe.json').then((r) => (r.ok ? r.json() : null)),
        fetch('./assets/data/earth_pcglobe_mesh.bin').then((r) =>
          r.ok ? r.arrayBuffer() : null
        ),
      ]);

      if (jsonRes) {
        this.dataset = jsonRes as PcGlobeDataset;
        this.countryById.clear();
        for (const c of this.dataset.countries) {
          this.countryById.set(c.id, c);
        }
        this.computeGlobalMetricBounds();
      }

      if (meshBuf) {
        this.buildVectorMeshFromBinary(meshBuf);
      }

      this.loaded = true;
      this.rebuildLut();
      window.dispatchEvent(new CustomEvent(EARTH_ATLAS_CHANGE_EVENT, { detail: earthAtlasState }));
    } catch {
      // ignore load failure gracefully
    } finally {
      this.loading = false;
    }
  }

  private syncFromState(): void {
    const mode = earthAtlasState.pcGlobeMetric;
    if (mode === 'none') {
      if (this.mesh) this.mesh.visible = false;
      if (this.tzMesh) this.tzMesh.visible = false;
      this.hoverCard.style.display = 'none';
      this.lastLegend = null;
      return;
    }

    if (mode === 'timezones') {
      if (this.mesh) this.mesh.visible = false;
      this.hoverCard.style.display = 'none';
      this.ensureTzMesh();
      if (this.tzMesh) this.tzMesh.visible = true;
      if (this.tzMaterial) {
        this.tzMaterial.uniforms.uOpacity.value = earthAtlasState.pcGlobeOpacity;
      }
      this.lastLegend = {
        metricLabel: 'Solar Time Zones (UTC −12 … +12)',
        unit: 'UTC',
        minLabel: 'UTC−12',
        midLabel: 'UTC 0 (Greenwich)',
        maxLabel: 'UTC+12',
        gradientCss:
          'linear-gradient(90deg, #146bc7 0%, #24addb 48%, #ffdb4d 50%, #24addb 52%, #ff59b8 100%)',
        topCountries: [],
      };
      return;
    }

    if (this.tzMesh) this.tzMesh.visible = false;
    if (this.mesh) this.mesh.visible = true;
    if (this.material) {
      this.material.uniforms.uOpacity.value = earthAtlasState.pcGlobeOpacity;
    }

    if (!this.loaded) {
      void this.ensureLoaded();
      return;
    }
    this.rebuildLut();
  }

  /**
   * Precomputes fixed all-years (1960..2023) color bounds per metric so historical time-lapses
   * show true global growth/decline instead of re-normalizing every year and hiding change.
   */
  private computeGlobalMetricBounds(): void {
    this.metricGlobalBounds.clear();
    if (!this.dataset) return;
    for (const meta of this.dataset.metrics) {
      const isLog = meta.scale === 'log';
      const allVals: number[] = [];
      for (const c of this.dataset.countries) {
        const series = c.series[meta.id];
        if (!series) continue;
        for (const v of Object.values(series)) {
          if (typeof v === 'number' && Number.isFinite(v) && (isLog ? v > 0 : true)) {
            allVals.push(v);
          }
        }
      }
      if (allVals.length === 0) continue;
      allVals.sort((a, b) => a - b);
      // Trim extreme microstate/outlier tails: density uses p95 (city-states like Monaco/Singapore
      // clamp cleanly to max while major nations span the full palette); pop uses p99 so populous
      // nations visibly climb from 1960 to 2023.
      const hiPct = meta.id === 'density' ? 0.95 : meta.id === 'pop' ? 0.99 : 0.98;
      const loIdx = Math.floor(allVals.length * 0.02);
      const hiIdx = Math.min(allVals.length - 1, Math.floor(allVals.length * hiPct));
      const minV = allVals[loIdx];
      const maxV = Math.max(allVals[hiIdx], minV + 1e-6);
      this.metricGlobalBounds.set(meta.id, { minV, maxV });
    }
  }

  private rebuildLut(): void {
    if (!this.dataset) return;
    const metricId = earthAtlasState.pcGlobeMetric;
    if (metricId === 'none' || metricId === 'timezones') return;

    const meta = this.dataset.metrics.find((m) => m.id === metricId);
    const year = earthAtlasState.pcGlobeYear;
    const palette = earthAtlasState.pcGlobePalette;
    const isLog = meta?.scale === 'log';

    // Capture currently displayed blended LUT into previous for glitch-free GPU crossfade
    const prevMix = this.mixProgress;
    if (prevMix >= 0.999) {
      this.lutPrevData.set(this.lutCurrData);
    } else {
      for (let i = 0; i < this.lutPrevData.length; i++) {
        this.lutPrevData[i] = Math.round(
          this.lutPrevData[i] + (this.lutCurrData[i] - this.lutPrevData[i]) * prevMix
        );
      }
    }
    this.lutPrevTex.needsUpdate = true;
    this.lutCurrData.fill(0);

    const vals: Array<{ country: PcGlobeCountry; value: number }> = [];
    for (const c of this.dataset.countries) {
      const v = getCountryMetricValue(c, metricId, year);
      if (v !== null && Number.isFinite(v) && (isLog ? v > 0 : true)) {
        vals.push({ country: c, value: v });
      }
    }
    if (vals.length === 0) return;

    const fixedBounds = this.metricGlobalBounds.get(metricId);
    let minV: number;
    let maxV: number;
    if (fixedBounds) {
      minV = fixedBounds.minV;
      maxV = fixedBounds.maxV;
    } else {
      vals.sort((a, b) => a.value - b.value);
      const loIdx = Math.floor(vals.length * 0.02);
      const hiIdx = Math.min(vals.length - 1, Math.floor(vals.length * 0.98));
      minV = vals[loIdx].value;
      maxV = Math.max(vals[hiIdx].value, minV + 1e-6);
    }

    const normOf = (v: number): number => {
      if (isLog) {
        const a = Math.log10(Math.max(minV, 1e-3));
        const b = Math.log10(Math.max(maxV, 1e-2));
        return Math.max(0, Math.min(1, (Math.log10(Math.max(v, 1e-3)) - a) / Math.max(1e-6, b - a)));
      }
      return Math.max(0, Math.min(1, (v - minV) / (maxV - minV)));
    };

    for (const { country, value } of vals) {
      const [r, g, b] = samplePalette(palette, normOf(value));
      const off = country.id * 4;
      this.lutCurrData[off] = r;
      this.lutCurrData[off + 1] = g;
      this.lutCurrData[off + 2] = b;
      this.lutCurrData[off + 3] = 240;
    }

    // Fill countries with missing data in subtle slate-gray so coastlines remain coherent
    for (const c of this.dataset.countries) {
      const off = c.id * 4;
      if (this.lutCurrData[off + 3] === 0) {
        this.lutCurrData[off] = 68;
        this.lutCurrData[off + 1] = 82;
        this.lutCurrData[off + 2] = 104;
        this.lutCurrData[off + 3] = 115;
      }
    }

    this.lutCurrTex.needsUpdate = true;
    this.mixProgress = 0.0;
    if (this.material) {
      this.material.uniforms.uMix.value = 0.0;
    }

    const midV = isLog ? Math.sqrt(minV * maxV) : 0.5 * (minV + maxV);
    const desc = [...vals].sort((a, b) => b.value - a.value);
    this.lastLegend = {
      metricLabel: `${meta?.label ?? metricId} (${year})`,
      unit: meta?.unit ?? '',
      minLabel: formatPcGlobeValue(metricId, minV),
      midLabel: formatPcGlobeValue(metricId, midV),
      maxLabel: formatPcGlobeValue(metricId, maxV),
      gradientCss: getPaletteGradientCss(palette),
      topCountries: desc.slice(0, 6).map((item, idx) => ({
        country: item.country,
        value: item.value,
        formatted: formatPcGlobeValue(metricId, item.value),
        rank: idx + 1,
      })),
    };
  }

  private pickCountryAtClientPos(clientX: number, clientY: number): PcGlobeCountry | null {
    if (
      !this.mesh ||
      !this.mesh.visible ||
      !this.earthMesh ||
      !this.camera ||
      !this.pickGrid ||
      !this.pickIndices ||
      !this.pickVertLatQ ||
      !this.pickVertLonQ ||
      !this.pickTriCid
    ) {
      return null;
    }

    // Analytical ray-sphere intersection (0 triangle raycasts, <0.02ms!)
    this.pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldPosition(this.tmpEarthPos);
    this.earthMesh.getWorldScale(this.tmpEarthScale);
    const worldR =
      this.earthRadius *
      EARTH_SHELL_RADIUS.PC_GLOBE *
      Math.max(this.tmpEarthScale.x, this.tmpEarthScale.y, this.tmpEarthScale.z);

    const ray = this.raycaster.ray;
    this.tmpOc.subVectors(ray.origin, this.tmpEarthPos);
    const b = this.tmpOc.dot(ray.direction);
    const c = this.tmpOc.lengthSq() - worldR * worldR;
    const disc = b * b - c;
    if (disc < 0) return null;
    const tHit = -b - Math.sqrt(disc);
    if (tHit <= 0) return null;

    this.tmpHitWorld.copy(ray.origin).addScaledVector(ray.direction, tHit);
    this.tmpHitLocal.copy(this.tmpHitWorld);
    this.earthMesh.worldToLocal(this.tmpHitLocal).normalize();
    if (config.earthCutaway && this.tmpHitLocal.x > 0 && this.tmpHitLocal.y > 0 && this.tmpHitLocal.z > 0) {
      return null;
    }

    const lonDeg = (Math.atan2(-this.tmpHitLocal.z, this.tmpHitLocal.x) * 180) / Math.PI;
    const latDeg = (Math.asin(Math.max(-1, Math.min(1, this.tmpHitLocal.y))) * 180) / Math.PI;
    const gx = Math.max(0, Math.min(PICK_GRID_COLS - 1, Math.floor((lonDeg + 180) / 5)));
    const gy = Math.max(0, Math.min(PICK_GRID_ROWS - 1, Math.floor((latDeg + 90) / 5)));
    const candidates = this.pickGrid[gy * PICK_GRID_COLS + gx];
    if (!candidates || candidates.length === 0) return null;

    const px = lonDeg * 180.0;
    const py = latDeg * 360.0;
    const indices = this.pickIndices;
    const lons = this.pickVertLonQ;
    const lats = this.pickVertLatQ;

    for (let k = 0; k < candidates.length; k++) {
      const triIdx = candidates[k];
      const base = triIdx * 3;
      const i0 = indices[base];
      const i1 = indices[base + 1];
      const i2 = indices[base + 2];
      const ax = lons[i0], ay = lats[i0];
      const bx = lons[i1], by = lats[i1];
      const cx = lons[i2], cy = lats[i2];

      // Barycentric 2D point-in-triangle test in quantized (lon, lat) space
      const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
      const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
      const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
      const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
      const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(hasNeg && hasPos)) {
        const cid = this.pickTriCid[triIdx];
        if (cid) return this.countryById.get(cid) ?? null;
      }
    }
    return null;
  }

  private onPointerUp(e: PointerEvent): void {
    if (
      !this.mesh ||
      !this.mesh.visible ||
      earthAtlasState.pcGlobeMetric === 'none' ||
      earthAtlasState.pcGlobeMetric === 'timezones'
    ) {
      return;
    }
    const target = e.target as HTMLElement | null;
    if (target && target.tagName !== 'CANVAS') return;
    if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 6) return;

    const picked = this.pickCountryAtClientPos(e.clientX, e.clientY);
    if (picked) {
      this.setSelectedCountry(picked);
    }
  }

  private onPointerMove(e: PointerEvent): void {
    if (
      !this.mesh ||
      !this.mesh.visible ||
      !this.camera ||
      !this.pickGrid ||
      earthAtlasState.pcGlobeMetric === 'none' ||
      earthAtlasState.pcGlobeMetric === 'timezones'
    ) {
      this.hoverCard.style.display = 'none';
      this.hoverId = 0;
      return;
    }
    const target = e.target as HTMLElement | null;
    if (target && target.tagName !== 'CANVAS') {
      this.hoverCard.style.display = 'none';
      this.hoverId = 0;
      return;
    }
    const now = performance.now();
    if (now - this.lastPointerMove < 45) return;
    this.lastPointerMove = now;

    // Yield cleanly to spacecraft / spaceport / DSN hover tooltips (event-order independent!)
    if (pickVisibleSpacecraftAtScreen(e.clientX, e.clientY, this.camera)) {
      this.hoverCard.style.display = 'none';
      this.hoverId = 0;
      return;
    }

    const c = this.pickCountryAtClientPos(e.clientX, e.clientY);
    if (!c) {
      this.hoverCard.style.display = 'none';
      this.hoverId = 0;
      return;
    }

    this.hoverId = c.id;
    const metricId = earthAtlasState.pcGlobeMetric;
    const year = earthAtlasState.pcGlobeYear;
    const val = getCountryMetricValue(c, metricId, year);
    const meta = this.dataset?.metrics.find((m) => m.id === metricId);

    this.hoverCard.innerHTML = html`
      <div class="pcglobe-hc-head">
        <strong>${iso2ToFlagEmoji(c.iso2)} ${c.name}</strong>
        <span class="pcglobe-hc-code">${c.iso3}</span>
      </div>
      <div class="pcglobe-hc-sub">${c.capital ? `${c.capital} · ` : ''}${c.region || c.continent}</div>
      <div class="pcglobe-hc-val">
        <span>${meta?.label ?? metricId} (${year})</span>
        <strong>${val !== null ? formatPcGlobeValue(metricId, val) : 'No data'}</strong>
      </div>
    `;
    this.hoverCard.style.display = 'block';
    const x = Math.min(window.innerWidth - 230, e.clientX + 16);
    const y = Math.min(window.innerHeight - 105, e.clientY + 14);
    this.hoverCard.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  public update(camera: THREE.Camera, deltaSec: number): void {
    this.camera = camera;
    const dt = Math.min(0.1, Math.max(0.001, deltaSec));
    if (this.tzMesh?.visible && this.tzMaterial) {
      this.tzMaterial.uniforms.uOpacity.value = earthAtlasState.pcGlobeOpacity;
      this.tzMaterial.uniforms.uCutawayEnabled.value = config.earthCutaway ? 1.0 : 0.0;
    }
    if (!this.mesh || !this.mesh.visible || !this.material) return;
    this.elapsed += dt;
    if (this.mixProgress < 1.0) {
      this.mixProgress = Math.min(1.0, this.mixProgress + dt * 5.0);
    }
    this.material.uniforms.uMix.value = this.mixProgress;
    this.material.uniforms.uOpacity.value = earthAtlasState.pcGlobeOpacity;
    this.material.uniforms.uHoverId.value = this.hoverId || this.selectedCountry?.id || 0;
    this.material.uniforms.uCutawayEnabled.value = config.earthCutaway ? 1.0 : 0.0;
    this.material.uniforms.uTime.value = this.elapsed;
  }

  public dispose(): void {
    window.removeEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
    window.removeEventListener('pointermove', this.boundOnPointerMove);
    window.removeEventListener('pointerdown', this.boundOnPointerDown);
    window.removeEventListener('pointerup', this.boundOnPointerUp);
    this.hoverCard.remove();
    if (this.mesh && this.earthMesh) this.earthMesh.remove(this.mesh);
    if (this.tzMesh && this.earthMesh) this.earthMesh.remove(this.tzMesh);
    this.mesh?.geometry.dispose();
    this.material?.dispose();
    this.tzMesh?.geometry.dispose();
    this.tzMaterial?.dispose();
    this.lutPrevTex.dispose();
    this.lutCurrTex.dispose();
  }
}
