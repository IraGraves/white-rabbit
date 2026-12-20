/**
 * @file earthPcGlobe.ts
 * @description "PC Globe" GPU Shader Choropleth & Interactive Country Inspector on 3D Earth.
 *
 * Uses a single 4096x2048 8-bit lossless Country-ID lookup texture (`earth_country_ids.png`,
 * pixel value = country ID 1..254, 0 = ocean) paired with two 256x1 RGBA DataTextures
 * (previous & current) for instant 0.1ms GPU crossfades across metrics and historical years
 * (1960..2023), plus analytical 24-band Solar Time Zones and raycasted hover/click country cards.
 */
import * as THREE from 'three';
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
import { flyToSurfaceLatLon } from './planetaryNomenclature';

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

const CHOROPLETH_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vUnitPos;
  void main() {
    vUnitPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`;

const CHOROPLETH_FRAG = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D uCountryIdMap;
  uniform sampler2D uLutPrev;
  uniform sampler2D uLutCurr;
  uniform float uMix;
  uniform float uOpacity;
  uniform float uHoverId;
  uniform float uMode; // 0 = off, 1 = country choropleth, 2 = solar time zones
  uniform float uCutawayEnabled;
  uniform float uTime;

  varying vec3 vUnitPos;

  void main() {
    #include <logdepthbuf_fragment>
    vec3 dir = normalize(vUnitPos);
    if (uCutawayEnabled > 0.5 && dir.x > 0.0 && dir.y > 0.0 && dir.z > 0.0) {
      discard;
    }
    if (uMode < 0.5 || uOpacity <= 0.005) discard;

    float lon = atan(-dir.z, dir.x); // -pi .. +pi
    float lat = asin(clamp(dir.y, -1.0, 1.0)); // -pi/2 .. +pi/2
    float u = (lon + 3.14159265359) / 6.28318530718;
    float v = (1.57079632679 - lat) / 3.14159265359;

    if (uMode > 1.5) {
      // Analytical 24 Solar Time-Zone Bands (15 deg each, centered on Greenwich 0 deg)
      float lonDeg = lon * 57.2957795;
      float band = floor((lonDeg + 7.5) / 15.0);
      float bandFrac = fract((lonDeg + 7.5) / 15.0);
      float parity = mod(band + 24.0, 2.0);
      vec3 cEven = vec3(0.08, 0.42, 0.78);
      vec3 cOdd  = vec3(0.14, 0.68, 0.86);
      vec3 col = mix(cEven, cOdd, parity);
      float edgeLine = smoothstep(0.018, 0.0, min(bandFrac, 1.0 - bandFrac));
      // Highlight Prime Meridian (UTC 0) in gold & International Date Line (180 deg) in magenta
      float primeGlow = smoothstep(0.75, 0.0, abs(lonDeg));
      float idlGlow = smoothstep(0.95, 0.0, abs(abs(lonDeg) - 180.0));
      col = mix(col, vec3(0.85, 0.96, 1.0), edgeLine * 0.55);
      col = mix(col, vec3(1.0, 0.86, 0.30), primeGlow * 0.9);
      col = mix(col, vec3(1.0, 0.35, 0.72), idlGlow * 0.85);
      float alpha = uOpacity * (0.28 + edgeLine * 0.36 + max(primeGlow, idlGlow) * 0.55);
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
      return;
    }

    float cidNorm = texture2D(uCountryIdMap, vec2(u, v)).r;
    float cid = floor(cidNorm * 255.0 + 0.5);
    if (cid < 0.5) discard;

    float lutU = (cid + 0.5) / 256.0;
    vec4 c0 = texture2D(uLutPrev, vec2(lutU, 0.5));
    vec4 c1 = texture2D(uLutCurr, vec2(lutU, 0.5));
    vec4 col = mix(c0, c1, uMix);
    if (col.a < 0.02) discard;

    // Crisp hover highlight on the country currently under the cursor
    if (uHoverId > 0.5 && abs(cid - uHoverId) < 0.4) {
      float pulse = 0.78 + 0.22 * sin(uTime * 5.0);
      col.rgb = mix(col.rgb, vec3(1.0, 0.98, 0.82), 0.46 * pulse);
      col.a = min(1.0, col.a + 0.25);
    }

    gl_FragColor = vec4(col.rgb, col.a * uOpacity);
  }
`;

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
  private material: THREE.ShaderMaterial | null = null;
  private countryIdTex: THREE.Texture | null = null;
  private countryIdPixels: Uint8ClampedArray | null = null;
  private countryIdW = 0;
  private countryIdH = 0;

  private lutPrevData = new Uint8Array(256 * 4);
  private lutCurrData = new Uint8Array(256 * 4);
  private lutPrevTex: THREE.DataTexture;
  private lutCurrTex: THREE.DataTexture;

  private dataset: PcGlobeDataset | null = null;
  private countryById = new Map<number, PcGlobeCountry>();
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

  private ensureMesh(): void {
    if (this.mesh || !this.earthMesh) return;
    // Hug Earth cleanly above S2 clouds & Map Overlay with minimal limb parallax
    const geo = new THREE.SphereGeometry(this.earthRadius * EARTH_SHELL_RADIUS.PC_GLOBE, 128, 64);
    const dummyTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    dummyTex.needsUpdate = true;

    this.material = new THREE.ShaderMaterial({
      vertexShader: CHOROPLETH_VERT,
      fragmentShader: CHOROPLETH_FRAG,
      uniforms: {
        uCountryIdMap: { value: this.countryIdTex ?? dummyTex },
        uLutPrev: { value: this.lutPrevTex },
        uLutCurr: { value: this.lutCurrTex },
        uMix: { value: 1.0 },
        uOpacity: { value: earthAtlasState.pcGlobeOpacity },
        uHoverId: { value: 0 },
        uMode: { value: 0 },
        uCutawayEnabled: { value: 0 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.name = 'EarthPcGlobeChoropleth';
    this.mesh.renderOrder = RENDER_ORDER.EARTH_PC_GLOBE;
    this.mesh.visible = false;
    this.earthMesh.add(this.mesh);
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const [jsonRes, img] = await Promise.all([
        fetch('./assets/data/earth_pcglobe.json').then((r) => (r.ok ? r.json() : null)),
        new Promise<HTMLImageElement>((resolve, reject) => {
          const im = new Image();
          im.crossOrigin = 'anonymous';
          im.onload = () => resolve(im);
          im.onerror = reject;
          im.src = './assets/data/earth_country_ids.png';
        }),
      ]);

      if (jsonRes) {
        this.dataset = jsonRes as PcGlobeDataset;
        this.countryById.clear();
        for (const c of this.dataset.countries) {
          this.countryById.set(c.id, c);
        }
      }

      // Extract exact raw pixel IDs for zero-cost CPU hover lookup + upload crisp NearestFilter GPU texture
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        this.countryIdPixels = imgData.data;
        this.countryIdW = canvas.width;
        this.countryIdH = canvas.height;
      }

      const tex = new THREE.Texture(img);
      tex.flipY = false;
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
      this.countryIdTex = tex;

      this.ensureMesh();
      if (this.material) {
        this.material.uniforms.uCountryIdMap.value = tex;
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
      this.hoverCard.style.display = 'none';
      this.lastLegend = null;
      return;
    }

    this.ensureMesh();
    if (this.mesh) this.mesh.visible = true;
    if (this.material) {
      this.material.uniforms.uOpacity.value = earthAtlasState.pcGlobeOpacity;
      this.material.uniforms.uMode.value = mode === 'timezones' ? 2.0 : 1.0;
    }

    if (mode === 'timezones') {
      this.lastLegend = {
        metricLabel: 'Solar Time Zones (UTC −12 … +12)',
        unit: 'UTC',
        minLabel: 'UTC−12',
        midLabel: 'UTC 0 (Greenwich)',
        maxLabel: 'UTC+12',
        gradientCss: 'linear-gradient(90deg, #146bc7 0%, #24addb 48%, #ffdb4d 50%, #24addb 52%, #ff59b8 100%)',
        topCountries: [],
      };
      return;
    }

    if (!this.loaded) {
      void this.ensureLoaded();
      return;
    }
    this.rebuildLut();
  }

  private rebuildLut(): void {
    if (!this.dataset) return;
    const metricId = earthAtlasState.pcGlobeMetric;
    if (metricId === 'none' || metricId === 'timezones') return;

    const meta = this.dataset.metrics.find((m) => m.id === metricId);
    const year = earthAtlasState.pcGlobeYear;
    const palette = earthAtlasState.pcGlobePalette;
    const isLog = meta?.scale === 'log';

    // Copy current LUT into previous for smooth 400ms GPU crossfade
    this.lutPrevData.set(this.lutCurrData);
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

    vals.sort((a, b) => a.value - b.value);
    // Use 2nd..98th percentile bounds so extreme microstates don't compress the global color scale
    const loIdx = Math.floor(vals.length * 0.02);
    const hiIdx = Math.min(vals.length - 1, Math.floor(vals.length * 0.98));
    const minV = vals[loIdx].value;
    const maxV = Math.max(vals[hiIdx].value, minV + 1e-6);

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
    if (!this.mesh || !this.mesh.visible || !this.camera || !this.countryIdPixels) return null;
    this.pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObject(this.mesh, false);
    if (hits.length === 0) return null;

    const localPt = this.mesh.worldToLocal(hits[0].point.clone()).normalize();
    if (config.earthCutaway && localPt.x > 0 && localPt.y > 0 && localPt.z > 0) return null;

    const lon = Math.atan2(-localPt.z, localPt.x);
    const lat = Math.asin(Math.max(-1, Math.min(1, localPt.y)));
    const u = (lon + Math.PI) / (2 * Math.PI);
    const v = (Math.PI * 0.5 - lat) / Math.PI;
    const px = Math.max(0, Math.min(this.countryIdW - 1, Math.floor(u * this.countryIdW)));
    const py = Math.max(0, Math.min(this.countryIdH - 1, Math.floor(v * this.countryIdH)));
    const cid = this.countryIdPixels[(py * this.countryIdW + px) * 4];
    if (!cid) return null;
    return this.countryById.get(cid) ?? null;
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
      !this.countryIdPixels ||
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
    if (!this.mesh || !this.mesh.visible || !this.material) return;
    const dt = Math.min(0.1, Math.max(0.001, deltaSec));
    this.elapsed += dt;
    if (this.mixProgress < 1.0) {
      this.mixProgress = Math.min(1.0, this.mixProgress + dt * 2.6);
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
    this.mesh?.geometry.dispose();
    this.material?.dispose();
    this.countryIdTex?.dispose();
    this.lutPrevTex.dispose();
    this.lutCurrTex.dispose();
  }
}
