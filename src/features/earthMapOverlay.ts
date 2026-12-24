/**
 * @file earthMapOverlay.ts
 * @description Dynamic 3D Spherical Web-Mercator Slippy-Tile Map, NASA GIBS & Sub-Meter HD Satellite Overlay.
 *
 * Streams live CORS-clean tiles (zoom 2..18, down to 10–50 cm aerial/satellite resolution!) onto
 * WGS84 + S2 DEM-draped curved patches hugging Earth's 3D globe (0.00 deg alignment with S2 tiles,
 * logdepthbuf compatible, solar-lit in Auto-HD mode, and 1/8 Earth cutaway clipped):
 *
 *  Auto-HD / Selectable Satellite Sources (zero API key, CORS=*):
 *  - `sat_esri`:      Esri World Imagery (30–50 cm Global, Z2..18) — default seamless Auto-HD source
 *  - `sat_sentinel2`: EOX Sentinel-2 Cloudless 2024 (10 m Global, Z2..14)
 *  - `sat_swisstopo`: Swisstopo SwissImage (10 cm Switzerland/Alps, Z7..18, Esri fallback outside CH)
 *  - `sat_ign_fr`:    IGN France Orthophotos (20 cm France, Z6..18, Esri fallback outside FR)
 *  - `sat_usgs`:      USGS National Map ImageryOnly (30–60 cm USA, Z4..16, Esri fallback outside US)
 *
 *  Cartographic & NASA GIBS Overlays:
 *  - `hybrid`:    Esri World Transportation (transparent roads & labels)
 *  - `streets`:   Esri World Street Map
 *  - `dark`:      Esri Dark Gray Canvas
 *  - `topo`:      Esri World Topographic Map
 *  - `nasa_sst`:  NASA GIBS Sea Surface Temperature
 *  - `nasa_ndvi`: NASA GIBS Vegetation Index (MODIS Terra NDVI)
 *  - `nasa_snow`: NASA GIBS Snow & Sea Ice Cover
 *  - `nasa_pop`:  NASA GIBS / SEDAC GPW v4.11 Population Density (2020 · ~1 km Grid)
 */
import * as THREE from 'three';
import { getCameraMode } from './cameraNavigation';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  Discard,
  dot,
  float,
  Fn,
  If,
  length,
  max,
  mix,
  normalize,
  positionLocal,
  pow,
  smoothstep,
  uniform,
  uv,
  varying,
  vec3,
  vec4,
} from 'three/tsl';
import { createTextureSlot } from '../materials/tsl/s2TerrainNodes';
import { EARTH_SHELL_RADIUS, RENDER_ORDER } from '../core/renderLayers';
import { config } from '../config';
import type { S2Tileset } from '../core/tiles/S2Tileset';
import { getS2GlobeForMesh } from '../systems/lod/S2BodyGlobe';
import type { PlanetWrapper } from '../types';
import {
  EARTH_ATLAS_CHANGE_EVENT,
  earthAtlasState,
  type EarthMapOverlayMode,
  type HdSatelliteSourceId,
} from './earthAtlasState';
import { latLonToPlanetLocalUnit } from './planetaryNomenclature';

export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

export interface MapProviderSpec {
  id: Exclude<EarthMapOverlayMode, 'off'>;
  label: string;
  minZoom: number;
  maxZoom: number;
  attribution: string;
  isSatellite?: boolean;
  resolutionLabel?: string;
  regionLabel?: string;
  bounds?: GeoBounds;
  fallbackId?: Exclude<EarthMapOverlayMode, 'off'>;
  tileUrl: (z: number, x: number, y: number) => string;
}

const GIBS_DATE = '2025-11-15';
const GIBS_NDVI_DATE = '2025-07-04';

export const NASA_POP_EPOCHS = [2000, 2005, 2010, 2015, 2020] as const;

export function getNasaPopTileUrl(epoch: number, z: number, x: number, y: number): string {
  return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GPW_Population_Density_${epoch}/default/GoogleMapsCompatible_Level7/${z}/${y}/${x}.png`;
}

export function resolveNasaPopBracket(year: number): { e0: number; e1: number; blend: number } {
  const clamped = Math.max(2000, Math.min(2020, Number.isFinite(year) ? year : 2020));
  for (let i = 0; i < NASA_POP_EPOCHS.length - 1; i++) {
    const e0 = NASA_POP_EPOCHS[i];
    const e1 = NASA_POP_EPOCHS[i + 1];
    if (clamped >= e0 && clamped <= e1) {
      return { e0, e1, blend: (clamped - e0) / (e1 - e0) };
    }
  }
  const last = NASA_POP_EPOCHS[NASA_POP_EPOCHS.length - 1];
  return { e0: last, e1: last, blend: 0 };
}

export const HD_SATELLITE_SOURCE_IDS: readonly HdSatelliteSourceId[] = [
  'sat_esri',
  'sat_sentinel2',
  'sat_swisstopo',
  'sat_ign_fr',
  'sat_usgs',
] as const;

export const EARTH_MAP_PROVIDERS: Record<Exclude<EarthMapOverlayMode, 'off'>, MapProviderSpec> = {
  sat_esri: {
    id: 'sat_esri',
    label: 'Esri World Imagery',
    minZoom: 2,
    maxZoom: 18,
    isSatellite: true,
    resolutionLabel: '30–50 cm',
    regionLabel: 'Global',
    attribution: '© Esri, Maxar, Earthstar Geographics, USDA, USGS, AeroGRID, IGN',
    tileUrl: (z, x, y) =>
      `https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
  },
  sat_sentinel2: {
    id: 'sat_sentinel2',
    label: 'EOX Sentinel-2 Cloudless',
    minZoom: 2,
    maxZoom: 14,
    isSatellite: true,
    resolutionLabel: '10 m',
    regionLabel: 'Global',
    attribution: 'Sentinel-2 cloudless 2024 by EOX IT Services GmbH (Copernicus)',
    tileUrl: (z, x, y) =>
      `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/GoogleMapsCompatible/${z}/${y}/${x}.jpg`,
  },
  sat_swisstopo: {
    id: 'sat_swisstopo',
    label: 'Swisstopo SwissImage',
    minZoom: 7,
    maxZoom: 18,
    isSatellite: true,
    resolutionLabel: '10 cm',
    regionLabel: 'CH',
    bounds: { minLat: 45.78, maxLat: 47.82, minLon: 5.92, maxLon: 10.5 },
    fallbackId: 'sat_esri',
    attribution: '© swisstopo SwissImage 10 cm (Esri fallback outside CH)',
    tileUrl: (z, x, y) =>
      `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/${z}/${x}/${y}.jpeg`,
  },
  sat_ign_fr: {
    id: 'sat_ign_fr',
    label: 'IGN France Orthophotos',
    minZoom: 6,
    maxZoom: 18,
    isSatellite: true,
    resolutionLabel: '20 cm',
    regionLabel: 'FR',
    bounds: { minLat: 41.3, maxLat: 51.1, minLon: -5.2, maxLon: 9.6 },
    fallbackId: 'sat_esri',
    attribution: '© IGN-F / Géoportail BD ORTHO 20 cm (Esri fallback outside FR)',
    tileUrl: (z, x, y) =>
      `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX=${z}&TILEROW=${y}&TILECOL=${x}`,
  },
  sat_usgs: {
    id: 'sat_usgs',
    label: 'USGS National Map',
    minZoom: 4,
    maxZoom: 16,
    isSatellite: true,
    resolutionLabel: '30–60 cm',
    regionLabel: 'US',
    bounds: { minLat: 24.3, maxLat: 49.5, minLon: -125.0, maxLon: -66.5 },
    fallbackId: 'sat_esri',
    attribution: 'USGS The National Map: Orthoimagery (Esri fallback outside US)',
    tileUrl: (z, x, y) =>
      `https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/${z}/${y}/${x}`,
  },
  hybrid: {
    id: 'hybrid',
    label: 'Hybrid Roads & Labels',
    minZoom: 2,
    maxZoom: 15,
    attribution: '© Esri / HERE / Garmin / OSM',
    tileUrl: (z, x, y) =>
      `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/${z}/${y}/${x}`,
  },
  streets: {
    id: 'streets',
    label: 'Street Map (Esri)',
    minZoom: 2,
    maxZoom: 16,
    attribution: '© Esri World Street Map',
    tileUrl: (z, x, y) =>
      `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`,
  },
  dark: {
    id: 'dark',
    label: 'Dark Atlas Map',
    minZoom: 2,
    maxZoom: 15,
    attribution: '© Esri Dark Gray Canvas',
    tileUrl: (z, x, y) =>
      `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${z}/${y}/${x}`,
  },
  topo: {
    id: 'topo',
    label: 'Topographic Map',
    minZoom: 2,
    maxZoom: 15,
    attribution: '© Esri World Topographic Map',
    tileUrl: (z, x, y) =>
      `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${y}/${x}`,
  },
  nasa_sst: {
    id: 'nasa_sst',
    label: 'NASA Sea Surface Temp',
    minZoom: 2,
    maxZoom: 7,
    attribution: 'NASA GIBS / JPL MUR SST',
    tileUrl: (z, x, y) =>
      `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GHRSST_L4_MUR_Sea_Surface_Temperature/default/${GIBS_DATE}/GoogleMapsCompatible_Level7/${z}/${y}/${x}.png`,
  },
  nasa_ndvi: {
    id: 'nasa_ndvi',
    label: 'NASA Vegetation (NDVI)',
    minZoom: 2,
    maxZoom: 8,
    attribution: 'NASA GIBS / MODIS Terra',
    tileUrl: (z, x, y) =>
      `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_NDVI_8Day/default/${GIBS_NDVI_DATE}/GoogleMapsCompatible_Level9/${z}/${y}/${x}.png`,
  },
  nasa_snow: {
    id: 'nasa_snow',
    label: 'NASA Snow & Sea Ice',
    minZoom: 2,
    maxZoom: 7,
    attribution: 'NASA GIBS / MODIS Terra',
    tileUrl: (z, x, y) =>
      `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_NDSI_Snow_Cover/default/${GIBS_DATE}/GoogleMapsCompatible_Level8/${z}/${y}/${x}.png`,
  },
  nasa_pop: {
    id: 'nasa_pop',
    label: 'NASA Population Density (1 km)',
    minZoom: 2,
    maxZoom: 7,
    attribution: 'NASA GIBS / SEDAC GPW v4.11 (2000–2020 · ~1 km Grid)',
    tileUrl: (z, x, y) => {
      const { e0 } = resolveNasaPopBracket(earthAtlasState.nasaPopYear);
      return getNasaPopTileUrl(e0, z, x, y);
    },
  },
};

interface MapTileNodeMat extends MeshBasicNodeMaterial {
  uniforms: {
    uMap: { value: THREE.Texture | null };
    uMapNext: { value: THREE.Texture | null };
    uBlend: { value: number };
    uDiffMode: { value: number };
    uOpacity: { value: number };
    uCutawayEnabled: { value: number };
    uUseLighting: { value: number };
    uFadeNight: { value: number };
    uAmbientIntensity: { value: number };
    uSunDirLocal: { value: THREE.Vector3 };
    uColorSat: { value: number };
    uColorGamma: { value: number };
    uFeatherEnabled: { value: number };
    uFocusDirLocal: { value: THREE.Vector3 };
    uFeatherInnerCos: { value: number };
    uFeatherOuterCos: { value: number };
  };
}

function createMapTileMaterial(
  tex: THREE.Texture,
  drapeOnTerrain: boolean,
  isAutoHd: boolean,
  sunDirLocal: THREE.Vector3,
  focusDirLocal: THREE.Vector3
): MapTileNodeMat {
  const mapSlot = createTextureSlot(tex, tex);
  const mapNextSlot = createTextureSlot(tex, tex);
  const uBlend = uniform(0.0);
  const uDiffMode = uniform(0.0);
  const uOpacity = uniform(earthAtlasState.mapOpacity);
  const uCutawayEnabled = uniform(config.earthCutaway ? 1.0 : 0.0);
  const uUseLighting = uniform(drapeOnTerrain ? 1.0 : 0.0);
  const uFadeNight = uniform(drapeOnTerrain ? 1.0 : 0.0);
  const uAmbientIntensity = uniform(0.12);
  const uSunDirLocal = uniform(sunDirLocal.clone());
  const uColorSat = uniform(1.06);
  const uColorGamma = uniform(1.06);
  const uFeatherEnabled = uniform(isAutoHd ? 1.0 : 0.0);
  const uFocusDirLocal = uniform(focusDirLocal.clone());
  const uFeatherInnerCos = uniform(0.99);
  const uFeatherOuterCos = uniform(0.98);

  const vUv = varying(uv());
  const vUnitPos = varying(normalize(positionLocal));

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -8,
    polygonOffsetUnits: -8,
  }) as MapTileNodeMat;

  mat.colorNode = Fn(() => {
    // Sample both texture slots in uniform control flow before any conditional Discard()
    const tex0 = vec4(mapSlot.sample(vUv));
    const tex1 = vec4(mapNextSlot.sample(vUv));

    If(
      uCutawayEnabled
        .greaterThan(0.5)
        .and(vUnitPos.x.greaterThan(0.0))
        .and(vUnitPos.y.greaterThan(0.0))
        .and(vUnitPos.z.greaterThan(0.0)),
      () => {
        Discard();
      }
    );

    const blendedTex = uBlend.greaterThan(0.001).select(mix(tex0, tex1, uBlend), tex0);
    const rgb = blendedTex.rgb.toVar();
    const a = blendedTex.a.mul(uOpacity).toVar();

    // NASA GPW 2000 -> 2020 Change-Highlight mode: amplifies subtle logarithmic density step shifts
    // into luminous Coral/Gold (Growth) vs Electric Cyan (Decline) over a muted reference city base.
    If(uDiffMode.greaterThan(0.5), () => {
      const luma0 = dot(tex0.rgb, vec3(0.3, 0.5, 0.2));
      const luma1 = dot(tex1.rgb, vec3(0.3, 0.5, 0.2));
      const d0 = float(1.0).sub(luma0).mul(tex0.a);
      const d1 = float(1.0).sub(luma1).mul(tex1.a);
      const signedDelta = d1.sub(d0).add(tex1.a.sub(tex0.a).mul(0.42));
      const colorDiff = length(tex1.rgb.sub(tex0.rgb));
      const changeMag = smoothstep(0.012, 0.14, abs(signedDelta).add(colorDiff.mul(0.55)));
      const growthCol = mix(vec3(1.0, 0.22, 0.52), vec3(1.0, 0.88, 0.22), smoothstep(0.25, 0.9, changeMag));
      const declineCol = vec3(0.14, 0.78, 1.0);
      const diffCol = signedDelta.greaterThanEqual(0.0).select(growthCol, declineCol);
      const baseAlpha = max(tex0.a, tex1.a);
      const mutedBase = mix(vec3(0.26, 0.25, 0.28), tex1.rgb.mul(0.45), 0.45);
      rgb.assign(mix(mutedBase, diffCol, changeMag));
      a.assign(baseAlpha.mul(mix(float(0.28), float(0.98), changeMag)).mul(uOpacity));
    });

    If(uUseLighting.greaterThan(0.5), () => {
      const n = normalize(vUnitPos);
      const ndotl = dot(n, normalize(uSunDirLocal));
      // Match S2HeightmapMaterial PBR Lambertian irradiance (sunIntensity=2.0 / PI ≈ 0.637)
      // so Sentinel-2 & Esri/Swisstopo tiles blend seamlessly in brightness with earth_z6!
      const sunDiff = max(float(0.0), ndotl).mul(0.65);
      const amb = max(float(0.025), uAmbientIntensity.mul(0.55));
      const luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
      const graded = mix(vec3(luma), rgb, uColorSat);
      rgb.assign(pow(max(graded, vec3(0.0)), vec3(uColorGamma)).mul(sunDiff.add(amb)));

      If(uFadeNight.greaterThan(0.5), () => {
        const dayMask = smoothstep(-0.12, 0.08, ndotl);
        const ambOverride = smoothstep(0.32, 0.75, uAmbientIntensity);
        a.mulAssign(max(dayMask, ambOverride));
      });
    });

    If(uFeatherEnabled.greaterThan(0.5), () => {
      const cosAng = dot(normalize(vUnitPos), normalize(uFocusDirLocal));
      const safeInner = max(uFeatherOuterCos.add(1e-5), uFeatherInnerCos);
      a.mulAssign(smoothstep(uFeatherOuterCos, safeInner, cosAng));
    });

    If(a.lessThan(0.015), () => {
      Discard();
    });

    return vec4(rgb, a);
  })();

  mat.uniforms = {
    uMap: mapSlot.uniform,
    uMapNext: mapNextSlot.uniform,
    uBlend,
    uDiffMode,
    uOpacity,
    uCutawayEnabled,
    uUseLighting,
    uFadeNight,
    uAmbientIntensity,
    uSunDirLocal,
    uColorSat,
    uColorGamma,
    uFeatherEnabled,
    uFocusDirLocal,
    uFeatherInnerCos,
    uFeatherOuterCos,
  };
  return mat;
}

function tileYToLatDeg(yNorm: number): number {
  const n = Math.PI * (1 - 2 * yNorm);
  return (Math.atan(Math.sinh(n)) * 180) / Math.PI;
}

function latDegToTileY(latDeg: number, z: number): number {
  const clamped = Math.max(-85.0511, Math.min(85.0511, latDeg));
  const rad = (clamped * Math.PI) / 180;
  const n = 1 << z;
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) * 0.5) * n;
  return Math.max(0, Math.min(n - 1, Math.floor(y)));
}

function lonDegToTileX(lonDeg: number, z: number): number {
  const n = 1 << z;
  const x = Math.floor(((lonDeg + 180) / 360) * n);
  return ((x % n) + n) % n;
}

function tileCenterLatLon(z: number, x: number, y: number): { lat: number; lon: number } {
  const n = 1 << z;
  return {
    lat: tileYToLatDeg((y + 0.5) / n),
    lon: ((x + 0.5) / n) * 360 - 180,
  };
}

function isTileInsideProviderBounds(
  provider: MapProviderSpec,
  z: number,
  x: number,
  y: number
): boolean {
  if (z < provider.minZoom || z > provider.maxZoom) return false;
  if (!provider.bounds) return true;
  const { lat, lon } = tileCenterLatLon(z, x, y);
  const b = provider.bounds;
  return lat >= b.minLat && lat <= b.maxLat && lon >= b.minLon && lon <= b.maxLon;
}

export function buildSphericalTileGeometry(
  z: number,
  x: number,
  y: number,
  earthRadius: number,
  s2Tileset: Pick<S2Tileset, 'meanRadius' | 'ellipsoidRadii' | 'sampleSurfaceHeightMeters'> | null,
  drapeOnTerrain: boolean
): THREE.BufferGeometry {
  const n = 1 << z;
  const isDraped = drapeOnTerrain || z >= 9;
  // Dense 24x24 grid for draped terrain hugs steep Alpine/Sayan ridges tightly so S2 peaks never poke through!
  const segs = isDraped ? 24 : z <= 3 ? 24 : z <= 5 ? 14 : 10;
  const stride = segs + 1;
  const gridVertCount = stride * stride;
  // Draped terrain tiles include 4 downward edge skirts so sub-pixel MSAA-off cracks or async S2 DEM
  // refinement steps between neighboring tiles can never open a shimmering 1-px slit.
  const skirtVertCount = isDraped ? stride * 4 : 0;
  const vertCount = gridVertCount + skirtVertCount;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const vTmp = new THREE.Vector3();
  const vSub = new THREE.Vector3();
  const hasS2 = Boolean(s2Tileset && s2Tileset.meanRadius > 1000);
  const scaleToLocal = hasS2 && s2Tileset ? earthRadius / s2Tileset.meanRadius : 1;
  const rx = hasS2 && s2Tileset ? s2Tileset.ellipsoidRadii.x : 6378137;
  const ry = hasS2 && s2Tileset ? s2Tileset.ellipsoidRadii.y : 6356752.3;
  const rz = hasS2 && s2Tileset ? s2Tileset.ellipsoidRadii.z : 6378137;

  // Tapered clearance above DEM: keeps oblique terrain parallax tiny while ensuring sub-cell ridges stay covered
  const terrainClearanceMeters = isDraped
    ? Math.max(45, 460 / Math.pow(1.4, Math.max(0, z - 8)))
    : 0;
  const skirtDropMeters = isDraped ? Math.max(140, terrainClearanceMeters * 2.5) : 0;
  const halfStep = 0.5 / segs;

  // Cache grid unit normals & elevations for draped skirt generation without re-sampling DEM
  const gridUnitPos = isDraped ? new Float32Array(gridVertCount * 3) : null;
  const gridHOffset = isDraped ? new Float32Array(gridVertCount) : null;

  let ptr = 0;
  let uvPtr = 0;
  let gIdx = 0;

  for (let iy = 0; iy <= segs; iy++) {
    const ty = iy / segs; // 0 = top (North), 1 = bottom (South)
    // Exact integer tile-space boundary coordinates guarantee bitwise-identical shared border vertices!
    const gy = iy === 0 ? y : iy === segs ? y + 1 : y + ty;
    const latDeg = tileYToLatDeg(gy / n);
    for (let ix = 0; ix <= segs; ix++) {
      const tx = ix / segs; // 0 = left (West), 1 = right (East)
      const gx = ix === 0 ? x : ix === segs ? x + 1 : x + tx;
      const lonDeg = (gx / n) * 360 - 180;
      latLonToPlanetLocalUnit(latDeg, lonDeg, vTmp);

      // Exact component-wise WGS84 ellipsoid matching S2HeightmapMaterial (`spherePos * (uRadii + h)`):
      // eliminates the ~10.7 km mid-latitude North-South shift that caused double-image crossfades!
      if (hasS2 && s2Tileset) {
        if (isDraped) {
          // Sample exact vertex DEM plus symmetric GLOBAL 8-neighbor half-cell peak envelope (unclamped
          // across tile borders!) so adjacent tiles always compute the exact same elevation along shared edges.
          let demH = s2Tileset.sampleSurfaceHeightMeters(vTmp, 80000) ?? 0;
          if (z <= 13) {
            const subOffsets: ReadonlyArray<readonly [number, number]> = [
              [-halfStep, 0],
              [halfStep, 0],
              [0, -halfStep],
              [0, halfStep],
              [-halfStep, -halfStep],
              [halfStep, -halfStep],
              [-halfStep, halfStep],
              [halfStep, halfStep],
            ];
            for (const [ox, oy] of subOffsets) {
              const sGy = Math.max(0, Math.min(n, gy + oy));
              const sGx = (((gx + ox) % n) + n) % n;
              const sLat = tileYToLatDeg(sGy / n);
              const sLon = (sGx / n) * 360 - 180;
              latLonToPlanetLocalUnit(sLat, sLon, vSub);
              const sh = s2Tileset.sampleSurfaceHeightMeters(vSub, 80000);
              if (sh !== null && sh > demH) {
                demH = sh;
              }
            }
          }
          const hOffset = Math.max(0, demH) + terrainClearanceMeters;
          positions[ptr++] = vTmp.x * (rx + hOffset) * scaleToLocal;
          positions[ptr++] = vTmp.y * (ry + hOffset) * scaleToLocal;
          positions[ptr++] = vTmp.z * (rz + hOffset) * scaleToLocal;
          if (gridUnitPos && gridHOffset) {
            gridUnitPos[gIdx * 3] = vTmp.x;
            gridUnitPos[gIdx * 3 + 1] = vTmp.y;
            gridUnitPos[gIdx * 3 + 2] = vTmp.z;
            gridHOffset[gIdx] = hOffset;
          }
        } else {
          // Low-zoom global map overlay: float cleanly above S2 cloud deck yet below PC Globe
          const shell = EARTH_SHELL_RADIUS.GLOBAL_MAP_OVERLAY;
          const zLift = z * 80;
          positions[ptr++] = vTmp.x * (rx * shell + zLift) * scaleToLocal;
          positions[ptr++] = vTmp.y * (ry * shell + zLift) * scaleToLocal;
          positions[ptr++] = vTmp.z * (rz * shell + zLift) * scaleToLocal;
        }
      } else {
        // Proxy sphere fallback when S2 is inactive (stays aligned with GLOBAL_MAP_OVERLAY shell)
        const rLocal =
          drapeOnTerrain || z >= 9
            ? earthRadius * (1.0012 + Math.max(0, z - 9) * 0.00002)
            : earthRadius * (EARTH_SHELL_RADIUS.GLOBAL_MAP_OVERLAY + z * 0.00001);
        positions[ptr++] = vTmp.x * rLocal;
        positions[ptr++] = vTmp.y * rLocal;
        positions[ptr++] = vTmp.z * rLocal;
        if (gridUnitPos && gridHOffset) {
          gridUnitPos[gIdx * 3] = vTmp.x;
          gridUnitPos[gIdx * 3 + 1] = vTmp.y;
          gridUnitPos[gIdx * 3 + 2] = vTmp.z;
          gridHOffset[gIdx] = rLocal;
        }
      }
      uvs[uvPtr++] = tx;
      uvs[uvPtr++] = 1 - ty;
      gIdx++;
    }
  }

  for (let iy = 0; iy < segs; iy++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      // Front-facing outward winding
      indices.push(a, c, b, b, c, d);
    }
  }

  // Append 4 inward-dropping skirts along North/South/West/East borders of draped tiles
  if (isDraped && gridUnitPos && gridHOffset) {
    const appendSkirtVertex = (srcIdx: number): number => {
      const vIdx = ptr / 3;
      const ux = gridUnitPos[srcIdx * 3];
      const uy = gridUnitPos[srcIdx * 3 + 1];
      const uz = gridUnitPos[srcIdx * 3 + 2];
      if (hasS2 && s2Tileset) {
        const hSkirt = gridHOffset[srcIdx] - skirtDropMeters;
        positions[ptr++] = ux * (rx + hSkirt) * scaleToLocal;
        positions[ptr++] = uy * (ry + hSkirt) * scaleToLocal;
        positions[ptr++] = uz * (rz + hSkirt) * scaleToLocal;
      } else {
        const rSkirt = gridHOffset[srcIdx] * 0.9997;
        positions[ptr++] = ux * rSkirt;
        positions[ptr++] = uy * rSkirt;
        positions[ptr++] = uz * rSkirt;
      }
      uvs[uvPtr++] = uvs[srcIdx * 2];
      uvs[uvPtr++] = uvs[srcIdx * 2 + 1];
      return vIdx;
    };

    // North edge (iy = 0, ix = 0..segs): outward normal = North -> (t0, t1, s0), (t1, s1, s0)
    const northStart = ptr / 3;
    for (let ix = 0; ix <= segs; ix++) appendSkirtVertex(ix);
    for (let ix = 0; ix < segs; ix++) {
      const t0 = ix;
      const t1 = ix + 1;
      const s0 = northStart + ix;
      const s1 = northStart + ix + 1;
      indices.push(t0, t1, s0, t1, s1, s0);
    }

    // South edge (iy = segs, ix = 0..segs): outward normal = South -> (t0, s0, t1), (t1, s0, s1)
    const southRow = segs * stride;
    const southStart = ptr / 3;
    for (let ix = 0; ix <= segs; ix++) appendSkirtVertex(southRow + ix);
    for (let ix = 0; ix < segs; ix++) {
      const t0 = southRow + ix;
      const t1 = southRow + ix + 1;
      const s0 = southStart + ix;
      const s1 = southStart + ix + 1;
      indices.push(t0, s0, t1, t1, s0, s1);
    }

    // West edge (ix = 0, iy = 0..segs): outward normal = West -> (t0, s0, t1), (t1, s0, s1)
    const westStart = ptr / 3;
    for (let iy = 0; iy <= segs; iy++) appendSkirtVertex(iy * stride);
    for (let iy = 0; iy < segs; iy++) {
      const t0 = iy * stride;
      const t1 = (iy + 1) * stride;
      const s0 = westStart + iy;
      const s1 = westStart + iy + 1;
      indices.push(t0, s0, t1, t1, s0, s1);
    }

    // East edge (ix = segs, iy = 0..segs): outward normal = East -> (t0, t1, s0), (t1, s1, s0)
    const eastStart = ptr / 3;
    for (let iy = 0; iy <= segs; iy++) appendSkirtVertex(iy * stride + segs);
    for (let iy = 0; iy < segs; iy++) {
      const t0 = iy * stride + segs;
      const t1 = (iy + 1) * stride + segs;
      const s0 = eastStart + iy;
      const s1 = eastStart + iy + 1;
      indices.push(t0, t1, s0, t1, s1, s0);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

interface CachedMapTile {
  key: string;
  z: number;
  x: number;
  y: number;
  state: 'loading' | 'ready' | 'error';
  readyAtMs: number;
  mesh: THREE.Mesh | null;
  material: MapTileNodeMat | null;
  texture: THREE.Texture | null;
  /** Per-epoch GPU texture cache for multi-epoch crossfade overlays (e.g. NASA GPW 2000..2020) */
  epochTextures?: Map<number, THREE.Texture>;
  epochLoading?: Set<number>;
  epochFailed?: Set<number>;
  lastUsed: number;
}

const MAX_CACHE_TILES = 520;
const MAX_CONCURRENT_LOADS = 24;
const AUTO_HD_PREFETCH_ALT_RATIO = 0.145; // ~925 km: silently pre-warm Z8 carpet well before crossfade begins
const AUTO_HD_START_ALT_RATIO = 0.095; // ~605 km above Earth: gentle crossfade onset
const AUTO_HD_FULL_ALT_RATIO = 0.032; // ~204 km above Earth: silky 400 km handoff with zero hard jump
const AUTO_HD_SUBMETER_MIN_Z = 13; // Z8..12 = uniform EOX Sentinel-2 Cloudless 10m; Z13..18 = 10-50cm aerial!
const TILE_FADE_IN_MS = 520;
const MAX_MESH_BUILDS_PER_FRAME = 6;
const MAX_MESH_BUILD_BUDGET_MS = 3.0;

interface PendingMeshBuild {
  entry: CachedMapTile;
  key: string;
  expectedSession: string;
  img: HTMLImageElement;
  z: number;
  x: number;
  y: number;
  drapeOnTerrain: boolean;
  isAutoHd: boolean;
  initialEpoch?: number;
}

const tmpCamLocal = new THREE.Vector3();
const tmpWorldScale = new THREE.Vector3();
const tmpSunWorld = new THREE.Vector3();
const tmpSunLocal = new THREE.Vector3(1, 0, 0);
const tmpCamForwardWorld = new THREE.Vector3();
const tmpLookTargetWorld = new THREE.Vector3();
const tmpLookTargetLocal = new THREE.Vector3();
const tmpRayDirLocal = new THREE.Vector3();
const tmpTargetDir = new THREE.Vector3();

export class EarthMapOverlayController {
  private earthMesh: THREE.Object3D | null = null;
  private earthRadius = 1;
  private rootGroup: THREE.Group;

  private activeSessionKey = 'off';
  private tiles = new Map<string, CachedMapTile>();
  private pendingMeshBuilds: PendingMeshBuild[] = [];
  private lastAutoTargetZ = -1;
  private cachedOffsetsKey = '';
  private cachedOffsets: Array<{ dx: number; dy: number; d2: number }> = [];
  private inFlight = 0;
  private frameCounter = 0;
  private autoHdReadyFade = 0;
  private lastUpdateMs = 0;
  private boundOnStateChange: () => void;

  constructor(planets: PlanetWrapper[]) {
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'EarthMapOverlay';
    this.rootGroup.visible = false;

    const earth = planets.find((p) => p.data.name === 'Earth');
    if (earth) {
      this.earthMesh = earth.mesh;
      this.earthRadius = earth.data.radius || 1;
      this.earthMesh.add(this.rootGroup);
    }

    this.boundOnStateChange = () => this.syncFromState();
    window.addEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
    this.syncFromState();
  }

  private computeSessionKey(): string {
    if (earthAtlasState.mapOverlay !== 'off') {
      return `overlay:${earthAtlasState.mapOverlay}`;
    }
    if (earthAtlasState.autoHdSatellite) {
      return `autohd:${earthAtlasState.hdSatelliteSource}`;
    }
    return 'off';
  }

  private syncFromState(): void {
    const nextKey = this.computeSessionKey();
    if (nextKey !== this.activeSessionKey) {
      this.clearAllTiles();
      this.activeSessionKey = nextKey;
    }
    if (this.activeSessionKey === 'off') {
      this.rootGroup.visible = false;
    }
  }

  private disposeTileEntry(tile: CachedMapTile): void {
    if (tile.mesh) {
      this.rootGroup.remove(tile.mesh);
      tile.mesh.geometry.dispose();
    }
    tile.material?.dispose();
    if (tile.epochTextures) {
      for (const etex of tile.epochTextures.values()) {
        if (etex !== tile.texture) etex.dispose();
      }
      tile.epochTextures.clear();
    }
    tile.texture?.dispose();
  }

  private clearAllTiles(): void {
    for (const tile of this.tiles.values()) {
      this.disposeTileEntry(tile);
    }
    this.tiles.clear();
    this.pendingMeshBuilds.length = 0;
    this.lastAutoTargetZ = -1;
    this.autoHdReadyFade = 0;
    this.inFlight = 0;
  }

  private drainPendingMeshBuilds(): void {
    if (this.pendingMeshBuilds.length === 0 || !this.earthMesh) return;
    const t0 = performance.now();
    const earthS2 = getS2GlobeForMesh(this.earthMesh);
    const s2Tileset = earthS2?.isS2Active() ? earthS2.getTileset() : null;
    let built = 0;

    while (this.pendingMeshBuilds.length > 0 && built < MAX_MESH_BUILDS_PER_FRAME) {
      if (built > 0 && performance.now() - t0 >= MAX_MESH_BUILD_BUDGET_MS) break;
      const job = this.pendingMeshBuilds.shift()!;
      if (this.activeSessionKey !== job.expectedSession || !this.tiles.has(job.key)) continue;

      const tex = new THREE.Texture(job.img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;

      const geo = buildSphericalTileGeometry(
        job.z,
        job.x,
        job.y,
        this.earthRadius,
        s2Tileset,
        job.drapeOnTerrain
      );
      const mat = createMapTileMaterial(
        tex,
        job.drapeOnTerrain,
        job.isAutoHd,
        tmpSunLocal,
        tmpTargetDir
      );
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = job.drapeOnTerrain
        ? RENDER_ORDER.AUTO_HD_TILE_BASE + job.z * 0.01
        : RENDER_ORDER.GLOBAL_MAP_OVERLAY_BASE + Math.min(18, job.z) * 0.05;
      mesh.visible = false;
      this.rootGroup.add(mesh);

      job.entry.texture = tex;
      if (job.initialEpoch !== undefined) {
        if (!job.entry.epochTextures) job.entry.epochTextures = new Map();
        job.entry.epochTextures.set(job.initialEpoch, tex);
      }
      job.entry.material = mat;
      job.entry.mesh = mesh;
      job.entry.readyAtMs = performance.now();
      job.entry.state = 'ready';
      built++;
    }
  }

  private resolveTileProvider(
    primary: MapProviderSpec,
    z: number,
    x: number,
    y: number,
    isAutoHd: boolean
  ): { provider: MapProviderSpec; fallback: MapProviderSpec | null } {
    // In seamless Auto-HD mode, use color-calibrated EOX Sentinel-2 Cloudless 2024 (10 m) for
    // regional zoom levels Z8..Z12 (~400 km -> ~40 km) to avoid Esri's seasonal patchwork mosaics,
    // then hand off seamlessly at Z13..Z18 (< ~40 km) to the selected sub-meter aerial source!
    if (isAutoHd && z < AUTO_HD_SUBMETER_MIN_Z) {
      return {
        provider: EARTH_MAP_PROVIDERS.sat_sentinel2,
        fallback: EARTH_MAP_PROVIDERS.sat_esri,
      };
    }
    const fallback = primary.fallbackId ? EARTH_MAP_PROVIDERS[primary.fallbackId] : null;
    if (isTileInsideProviderBounds(primary, z, x, y)) {
      return { provider: primary, fallback };
    }
    if (fallback && z >= fallback.minZoom && z <= fallback.maxZoom) {
      return { provider: fallback, fallback: null };
    }
    return { provider: primary, fallback };
  }

  private requestTile(
    primary: MapProviderSpec,
    z: number,
    x: number,
    y: number,
    drapeOnTerrain: boolean,
    isAutoHd: boolean
  ): CachedMapTile {
    const key = `${this.activeSessionKey}:${z}/${x}/${y}`;
    const existing = this.tiles.get(key);
    if (existing) {
      existing.lastUsed = this.frameCounter;
      return existing;
    }

    const entry: CachedMapTile = {
      key,
      z,
      x,
      y,
      state: 'loading',
      readyAtMs: 0,
      mesh: null,
      material: null,
      texture: null,
      lastUsed: this.frameCounter,
    };

    if (this.inFlight >= MAX_CONCURRENT_LOADS) {
      return entry;
    }

    const { provider: resolvedProvider, fallback: fallbackProvider } = this.resolveTileProvider(
      primary,
      z,
      x,
      y,
      isAutoHd
    );

    this.tiles.set(key, entry);
    this.inFlight++;
    const expectedSession = this.activeSessionKey;
    const isNasaPop = resolvedProvider.id === 'nasa_pop';
    const initialEpoch = isNasaPop ? resolveNasaPopBracket(earthAtlasState.nasaPopYear).e0 : undefined;
    let triedFallback = false;

    const loadImage = (url: string, canRetryFallback: boolean) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        this.inFlight = Math.max(0, this.inFlight - 1);
        if (this.activeSessionKey !== expectedSession || !this.tiles.has(key)) return;
        this.pendingMeshBuilds.push({
          entry,
          key,
          expectedSession,
          img,
          z,
          x,
          y,
          drapeOnTerrain,
          isAutoHd,
          initialEpoch,
        });
      };
      img.onerror = () => {
        if (
          canRetryFallback &&
          !triedFallback &&
          fallbackProvider &&
          z >= fallbackProvider.minZoom &&
          z <= fallbackProvider.maxZoom &&
          this.activeSessionKey === expectedSession &&
          this.tiles.has(key)
        ) {
          triedFallback = true;
          loadImage(fallbackProvider.tileUrl(z, x, y), false);
          return;
        }
        this.inFlight = Math.max(0, this.inFlight - 1);
        entry.state = 'error';
      };
      img.src = url;
    };

    loadImage(resolvedProvider.tileUrl(z, x, y), Boolean(fallbackProvider));
    return entry;
  }

  /** Lazily streams an additional GPW epoch texture (2000..2020) into an already-mounted nasa_pop tile. */
  private requestNasaPopEpoch(tile: CachedMapTile, epoch: number): void {
    if (this.inFlight >= MAX_CONCURRENT_LOADS) return;
    if (!tile.epochTextures) tile.epochTextures = new Map();
    if (!tile.epochLoading) tile.epochLoading = new Set();
    if (!tile.epochFailed) tile.epochFailed = new Set();
    if (tile.epochTextures.has(epoch) || tile.epochLoading.has(epoch) || tile.epochFailed.has(epoch)) {
      return;
    }

    tile.epochLoading.add(epoch);
    this.inFlight++;
    const expectedSession = this.activeSessionKey;
    const key = tile.key;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.inFlight = Math.max(0, this.inFlight - 1);
      tile.epochLoading?.delete(epoch);
      if (this.activeSessionKey !== expectedSession || !this.tiles.has(key)) return;
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      tile.epochTextures?.set(epoch, tex);
    };
    img.onerror = () => {
      this.inFlight = Math.max(0, this.inFlight - 1);
      tile.epochLoading?.delete(epoch);
      tile.epochFailed?.add(epoch);
    };
    img.src = getNasaPopTileUrl(epoch, tile.z, tile.x, tile.y);
  }

  /** Resolves the closest already-loaded epoch texture for glitch-free fallback while epochs stream in. */
  private findNearestEpochTexture(tile: CachedMapTile, targetEpoch: number): THREE.Texture | null {
    const map = tile.epochTextures;
    if (!map || map.size === 0) return tile.texture;
    const exact = map.get(targetEpoch);
    if (exact) return exact;
    let bestTex: THREE.Texture | null = tile.texture;
    let bestDiff = Infinity;
    for (const [ep, tex] of map.entries()) {
      const diff = Math.abs(ep - targetEpoch);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestTex = tex;
      }
    }
    return bestTex;
  }

  public update(
    camera: THREE.Camera,
    sunObj?: THREE.Object3D | null,
    ambientLight?: THREE.AmbientLight | null
  ): void {
    if (!this.earthMesh) return;
    if (this.activeSessionKey === 'off') {
      this.rootGroup.visible = false;
      return;
    }

    const overlayMode = earthAtlasState.mapOverlay;
    const isAutoHd = overlayMode === 'off';
    const providerId: Exclude<EarthMapOverlayMode, 'off'> = isAutoHd
      ? earthAtlasState.hdSatelliteSource
      : overlayMode;
    const provider = EARTH_MAP_PROVIDERS[providerId];
    if (!provider) return;

    this.frameCounter++;
    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldScale(tmpWorldScale);
    const worldRadius =
      this.earthRadius * Math.max(tmpWorldScale.x, tmpWorldScale.y, tmpWorldScale.z);
    if (worldRadius <= 0) {
      this.rootGroup.visible = false;
      return;
    }

    // Camera position in Earth-local sphere coordinates
    tmpCamLocal.copy(camera.position);
    this.earthMesh.worldToLocal(tmpCamLocal);
    const distLocal = tmpCamLocal.length();
    const altRatio = Math.max(1e-6, distLocal / Math.max(this.earthRadius, 1e-6) - 1.0);

    // Compute visibility & effective opacity (plus silent pre-warming above crossfade altitude)
    let effOpacity: number;
    let isPrefetchOnly = false;
    if (isAutoHd) {
      if (altRatio >= AUTO_HD_PREFETCH_ALT_RATIO) {
        this.rootGroup.visible = false;
        this.lastAutoTargetZ = -1;
        this.autoHdReadyFade = 0;
        // Flush stale low-altitude decoded images so JS heap is freed immediately upon zooming out
        if (this.pendingMeshBuilds.length > 0) {
          for (const job of this.pendingMeshBuilds) {
            if (job.entry.state === 'loading') {
              this.tiles.delete(job.key);
            }
          }
          this.pendingMeshBuilds.length = 0;
        }
        return;
      }
      if (altRatio >= AUTO_HD_START_ALT_RATIO) {
        isPrefetchOnly = true;
        effOpacity = 0;
      } else {
        const t = Math.max(
          0,
          Math.min(
            1,
            (AUTO_HD_START_ALT_RATIO - altRatio) /
              (AUTO_HD_START_ALT_RATIO - AUTO_HD_FULL_ALT_RATIO)
          )
        );
        effOpacity = t * t * (3 - 2 * t); // Smoothstep crossfade from S2 -> live HD satellite
      }
    } else {
      if (altRatio > 14) {
        this.rootGroup.visible = false;
        return;
      }
      effOpacity = earthAtlasState.mapOpacity;
      if (earthAtlasState.mapAutoFadeOnZoom) {
        const zoomFade = Math.max(0, Math.min(1, (1.8 - altRatio) / 1.45));
        effOpacity *= zoomFade;
      }
    }

    // Drain up to 4 decoded tiles per frame within 2.5 ms budget (zero img.onload frame spikes!)
    this.drainPendingMeshBuilds();

    if (!isPrefetchOnly && effOpacity < 0.015) {
      this.rootGroup.visible = false;
      return;
    }
    this.rootGroup.visible = !isPrefetchOnly;

    // Transform Sun direction into Earth-local frame for seamless solar lighting on Auto-HD satellite
    if (sunObj) {
      sunObj.getWorldPosition(tmpSunWorld);
      tmpSunLocal.copy(tmpSunWorld);
      this.earthMesh.worldToLocal(tmpSunLocal).normalize();
    } else {
      tmpSunLocal.set(1, 0.15, 0).normalize();
    }
    const ambientIntensity = Math.min(1.0, (ambientLight?.intensity ?? 0.05) * 0.65 + 0.05);

    // Center tile streaming on where the camera is actually looking on Earth (handles oblique orbits!),
    // falling back to sub-camera nadir when looking past Earth's horizon.
    let effectiveDistRatio = altRatio;
    tmpTargetDir.copy(tmpCamLocal).normalize();
    camera.getWorldDirection(tmpCamForwardWorld);
    tmpLookTargetWorld.copy(camera.position).addScaledVector(tmpCamForwardWorld, worldRadius * 0.5);
    tmpLookTargetLocal.copy(tmpLookTargetWorld);
    this.earthMesh.worldToLocal(tmpLookTargetLocal);
    tmpRayDirLocal.copy(tmpLookTargetLocal).sub(tmpCamLocal).normalize();

    // LG-6 Perf Fix: In Surface / Looking Glass mode, when the telescope frustum points strictly
    // above the local horizon (e.g. zooming on the Moon or stars), skip Auto-HD Earth ground tile
    // requests & mesh rebuilds completely so weaker GPUs/CPUs aren't bogged down by unseen ground!
    if (getCameraMode() === 'surface') {
      const fovDeg = (camera as THREE.PerspectiveCamera).fov ?? 60;
      const horizonClearance = Math.sin(THREE.MathUtils.degToRad(Math.min(115, fovDeg) * 0.55)) + 0.08;
      if (tmpRayDirLocal.dot(tmpTargetDir) > horizonClearance) {
        return;
      }
    }
    const bDot = tmpCamLocal.dot(tmpRayDirLocal);
    const cVal = tmpCamLocal.lengthSq() - this.earthRadius * this.earthRadius;
    const disc = bDot * bDot - cVal;
    if (disc >= 0) {
      const tHit = -bDot - Math.sqrt(disc);
      if (tHit > 0 && tHit < distLocal * 1.35) {
        tmpTargetDir
          .copy(tmpCamLocal)
          .addScaledVector(tmpRayDirLocal, tHit)
          .normalize();
        effectiveDistRatio = Math.max(
          altRatio,
          Math.min(altRatio * 2.5, tHit / Math.max(this.earthRadius, 1e-6))
        );
      }
    }

    const centerLat = (Math.asin(Math.max(-1, Math.min(1, tmpTargetDir.y))) * 180) / Math.PI;
    const centerLon = (Math.atan2(-tmpTargetDir.z, tmpTargetDir.x) * 180) / Math.PI;

    // Effective zoom ceiling: respect regional provider maxZoom inside bounds, fallback maxZoom outside
    const fallbackSpec = provider.fallbackId ? EARTH_MAP_PROVIDERS[provider.fallbackId] : null;
    const insideRegional =
      !provider.bounds ||
      (centerLat >= provider.bounds.minLat &&
        centerLat <= provider.bounds.maxLat &&
        centerLon >= provider.bounds.minLon &&
        centerLon <= provider.bounds.maxLon);
    const effMaxZoom =
      insideRegional || !fallbackSpec ? provider.maxZoom : fallbackSpec.maxZoom;
    const effMinZoom = isAutoHd
      ? 8
      : fallbackSpec
        ? Math.min(provider.minZoom, fallbackSpec.minZoom)
        : provider.minZoom;

    // Crisp ~1:1 physical-pixel Web-Mercator zoom level from ground distance ratio + FOV
    const vFovRad =
      camera instanceof THREE.PerspectiveCamera
        ? THREE.MathUtils.degToRad(camera.fov)
        : THREE.MathUtils.degToRad(45);
    const aspect =
      camera instanceof THREE.PerspectiveCamera && camera.aspect > 0.2 ? camera.aspect : 16 / 9;
    const fovScale = Math.tan(THREE.MathUtils.degToRad(22.5)) / Math.max(0.05, Math.tan(vFovRad * 0.5));
    const idealZFloat =
      4.05 - Math.log2(Math.max(1e-6, effectiveDistRatio / Math.max(0.5, fovScale)));
    let idealZ: number;
    if (isPrefetchOnly) {
      idealZ = effMinZoom;
    } else if (this.lastAutoTargetZ >= effMinZoom && this.lastAutoTargetZ <= effMaxZoom) {
      // ±0.28-level hysteresis prevents 1-notch mousewheel thrashing across Z boundaries
      const delta = idealZFloat - this.lastAutoTargetZ;
      if (Math.abs(delta) < 0.78) {
        idealZ = this.lastAutoTargetZ;
      } else {
        idealZ = Math.round(idealZFloat);
      }
    } else {
      idealZ = Math.round(idealZFloat);
    }
    const targetZ = Math.max(effMinZoom, Math.min(effMaxZoom, idealZ));
    if (!isPrefetchOnly) {
      this.lastAutoTargetZ = targetZ;
    }

    // Hide all meshes first; selectively reveal ready targetZ tiles or cached ancestors
    for (const tile of this.tiles.values()) {
      if (tile.mesh) tile.mesh.visible = false;
    }

    const cutVal = config.earthCutaway ? 1.0 : 0.0;
    const useLightingVal = isAutoHd ? 1.0 : 0.0;
    const fadeNightVal = isAutoHd ? 1.0 : 0.0;
    const drapeOnTerrain = isAutoHd || Boolean(provider.isSatellite && targetZ >= 9);
    const nowMs = performance.now();

    // Subtle color/gamma harmony with Blue Marble at regional heights, relaxing to 100% raw aerials < 25 km
    const closeRelax = Math.max(0, Math.min(1, (altRatio - 0.004) / 0.024));
    const colorSat = 1.0 + 0.08 * closeRelax;
    const colorGamma = 1.0 + 0.08 * closeRelax;

    // Precompute rotation-safe isotropic circular tile disk & guaranteed-inside radial feather ring
    // so rotated 16:9 & 21:9 ultrawide viewports stay filled edge-to-edge without hard diagonal cutoffs.
    const nTarget = 1 << targetZ;
    const groundHalfH = effectiveDistRatio * Math.tan(vFovRad * 0.5);
    const groundHalfW = groundHalfH * aspect;
    const groundDiagHalf = Math.hypot(groundHalfW, groundHalfH);
    const cosLat = Math.max(0.28, Math.cos((centerLat * Math.PI) / 180));
    const tileArcRad = ((2 * Math.PI) / nTarget) * cosLat;
    const neededR = Math.ceil((groundDiagHalf * 1.15) / Math.max(1e-6, tileArcRad));
    const spanR = isPrefetchOnly
      ? 3
      : targetZ <= 4
        ? 3
        : Math.max(2, Math.min(7, neededR));
    // Keep outer feather strictly inside the loaded circular disk so no hard square tile border ever shows
    const safeDiskArc = Math.max(0.6, spanR - 0.12) * tileArcRad;
    const outerArcRad = Math.min(Math.PI * 0.48, safeDiskArc);
    const innerArcRad = outerArcRad * 0.72;
    const featherOuterCos = Math.cos(outerArcRad);
    const featherInnerCos = Math.cos(innerArcRad);

    const dtSec = this.lastUpdateMs > 0 ? Math.min(0.1, Math.max(0.001, (nowMs - this.lastUpdateMs) / 1000)) : 0.016;
    this.lastUpdateMs = nowMs;

    const isNasaPopOverlay = overlayMode === 'nasa_pop';
    const popBracket = isNasaPopOverlay ? resolveNasaPopBracket(earthAtlasState.nasaPopYear) : null;

    const applyUniforms = (tile: CachedMapTile, fadeMultiplier = 1.0) => {
      if (!tile.mesh || !tile.material) return;
      let ageFade = 1.0;
      if (isAutoHd && tile.readyAtMs > 0) {
        const raw = Math.max(0, Math.min(1, (nowMs - tile.readyAtMs) / TILE_FADE_IN_MS));
        ageFade = raw * raw * (3 - 2 * raw); // Cubic smoothstep melt-in
      }
      const readyGate = isAutoHd ? this.autoHdReadyFade : 1.0;
      const tileAlpha = effOpacity * readyGate * ageFade * fadeMultiplier;
      if (tileAlpha < 0.012) return;
      tile.mesh.visible = true;
      if (isNasaPopOverlay && earthAtlasState.nasaPopDiffMode) {
        this.requestNasaPopEpoch(tile, 2000);
        this.requestNasaPopEpoch(tile, 2020);
        const tex2000 = this.findNearestEpochTexture(tile, 2000);
        const tex2020 = this.findNearestEpochTexture(tile, 2020);
        if (tex2000) tile.material.uniforms.uMap.value = tex2000;
        if (tex2020) tile.material.uniforms.uMapNext.value = tex2020;
        tile.material.uniforms.uBlend.value = 0.0;
        tile.material.uniforms.uDiffMode.value = tex2000 && tex2020 && tex2000 !== tex2020 ? 1.0 : 0.0;
      } else if (isNasaPopOverlay && popBracket) {
        const { e0, e1, blend } = popBracket;
        // Prioritize active bracketing epochs first, then silently pre-warm all 5 GPW epochs (2000..2020)
        this.requestNasaPopEpoch(tile, e0);
        if (e1 !== e0) this.requestNasaPopEpoch(tile, e1);
        for (const ep of NASA_POP_EPOCHS) {
          if (ep !== e0 && ep !== e1) this.requestNasaPopEpoch(tile, ep);
        }
        const tex0 = this.findNearestEpochTexture(tile, e0);
        const tex1 = this.findNearestEpochTexture(tile, e1);
        if (tex0) tile.material.uniforms.uMap.value = tex0;
        if (tex1) tile.material.uniforms.uMapNext.value = tex1;
        tile.material.uniforms.uBlend.value = tex0 && tex1 && tex0 !== tex1 ? blend : 0.0;
        tile.material.uniforms.uDiffMode.value = 0.0;
      } else {
        tile.material.uniforms.uBlend.value = 0.0;
        tile.material.uniforms.uDiffMode.value = 0.0;
      }
      tile.material.uniforms.uOpacity.value = tileAlpha;
      tile.material.uniforms.uCutawayEnabled.value = cutVal;
      tile.material.uniforms.uUseLighting.value = useLightingVal;
      tile.material.uniforms.uFadeNight.value = fadeNightVal;
      tile.material.uniforms.uAmbientIntensity.value = ambientIntensity;
      tile.material.uniforms.uSunDirLocal.value.copy(tmpSunLocal);
      tile.material.uniforms.uColorSat.value = colorSat;
      tile.material.uniforms.uColorGamma.value = colorGamma;
      tile.material.uniforms.uFeatherEnabled.value = isAutoHd ? 1.0 : 0.0;
      tile.material.uniforms.uFocusDirLocal.value.copy(tmpTargetDir);
      tile.material.uniforms.uFeatherInnerCos.value = featherInnerCos;
      tile.material.uniforms.uFeatherOuterCos.value = featherOuterCos;
    };

    const baseZ = effMinZoom;

    // For explicit global overlays, keep z=2 warm so the globe never flashes bare from orbit
    if (!isAutoHd && targetZ <= baseZ + 1) {
      const n = 1 << baseZ;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const t = this.requestTile(provider, baseZ, x, y, false, false);
          if (t.state === 'ready') applyUniforms(t);
        }
      }
    }

    if (isAutoHd || targetZ > baseZ) {
      const n = nTarget;
      const cx = lonDegToTileX(centerLon, targetZ);
      const cy = latDegToTileY(centerLat, targetZ);
      const missingParents = new Set<string>();

      // Request center-out circular disk so rotated 16:9 / 21:9 ultrawide screens fill seamlessly
      const offsetsKey = `${targetZ <= 4 ? 0 : 1}:${spanR}`;
      if (offsetsKey !== this.cachedOffsetsKey) {
        this.cachedOffsetsKey = offsetsKey;
        const nextOffsets: Array<{ dx: number; dy: number; d2: number }> = [];
        const maxD2 = (spanR + 0.45) * (spanR + 0.45);
        for (let dy = -spanR; dy <= spanR; dy++) {
          for (let dx = -spanR; dx <= spanR; dx++) {
            const d2 = dx * dx + dy * dy;
            if (targetZ > 4 && d2 > maxD2) continue;
            nextOffsets.push({ dx, dy, d2 });
          }
        }
        nextOffsets.sort((a, b) => a.d2 - b.d2);
        this.cachedOffsets = nextOffsets;
      }
      const offsets = this.cachedOffsets;

      // In Auto-HD, first measure core readiness (targetZ or cached HD ancestor) so an uncached dive
      // reveals smoothly as one unified landscape instead of popping in tile-by-tile!
      if (isAutoHd && !isPrefetchOnly) {
        let coreTotal = 0;
        let coreCovered = 0;
        const ancestorFloor = Math.max(8, targetZ - 3);
        for (const { dx, dy, d2 } of offsets) {
          if (d2 > 4) break; // central 13 tiles
          const ty = cy + dy;
          if (ty < 0 || ty >= n) continue;
          const tx = (((cx + dx) % n) + n) % n;
          coreTotal++;
          const exact = this.tiles.get(`${this.activeSessionKey}:${targetZ}/${tx}/${ty}`);
          if (exact && exact.state === 'ready') {
            coreCovered++;
            continue;
          }
          let pz = targetZ - 1;
          let px = tx >> 1;
          let py = ty >> 1;
          while (pz >= ancestorFloor) {
            const p = this.tiles.get(`${this.activeSessionKey}:${pz}/${px}/${py}`);
            if (p && p.state === 'ready') {
              coreCovered++;
              break;
            }
            pz--;
            px >>= 1;
            py >>= 1;
          }
        }
        const coverage = coreTotal > 0 ? coreCovered / coreTotal : 1;
        const targetReady = coverage >= 0.72 ? 1.0 : coverage >= 0.45 ? 0.35 : 0.0;
        const rate = targetReady > this.autoHdReadyFade ? 3.2 : 1.5;
        this.autoHdReadyFade += (targetReady - this.autoHdReadyFade) * Math.min(1, dtSec * rate);
        if (Math.abs(targetReady - this.autoHdReadyFade) < 0.005) {
          this.autoHdReadyFade = targetReady;
        }
      }

      // Prioritize coarse parent carpet (targetZ - 1) BEFORE fine targetZ sockets so fast dives
      // fill the entire viewport uniformly in ~120ms and child tiles then melt in softly on top!
      if (isAutoHd && !isPrefetchOnly && targetZ > 8) {
        const parentZ = targetZ - 1;
        const parentSeen = new Set<string>();
        for (const { dx, dy } of offsets) {
          const ty = cy + dy;
          if (ty < 0 || ty >= n) continue;
          const tx = (((cx + dx) % n) + n) % n;
          const exact = this.tiles.get(`${this.activeSessionKey}:${targetZ}/${tx}/${ty}`);
          if (exact && exact.state === 'ready') continue;
          const px = tx >> 1;
          const py = ty >> 1;
          const pk = `${px}/${py}`;
          if (parentSeen.has(pk)) continue;
          parentSeen.add(pk);
          this.requestTile(provider, parentZ, px, py, drapeOnTerrain, isAutoHd);
        }
      }

      for (const { dx, dy } of offsets) {
        const ty = cy + dy;
        if (ty < 0 || ty >= n) continue;
        const tx = (((cx + dx) % n) + n) % n;
        const tile = this.requestTile(provider, targetZ, tx, ty, drapeOnTerrain, isAutoHd);
        if (isPrefetchOnly) continue;
        const isFadingIn =
          isAutoHd && tile.state === 'ready' && nowMs - tile.readyAtMs < TILE_FADE_IN_MS;
        if (tile.state === 'ready') {
          applyUniforms(tile);
        }
        if (tile.state !== 'ready' || isFadingIn) {
          // Walk up to nearest cached ancestor so zooming & per-tile fade-in never flash gaps
          let pz = targetZ - 1;
          let px = tx >> 1;
          let py = ty >> 1;
          let foundAncestor = false;
          const ancestorFloor = isAutoHd ? Math.max(8, targetZ - 3) : baseZ;
          while (pz >= ancestorFloor) {
            const pKey = `${this.activeSessionKey}:${pz}/${px}/${py}`;
            const parent = this.tiles.get(pKey);
            if (parent && parent.state === 'ready') {
              parent.lastUsed = this.frameCounter;
              applyUniforms(parent);
              foundAncestor = true;
              break;
            }
            if (tile.state !== 'ready' && (pz === targetZ - 1 || pz === ancestorFloor)) {
              missingParents.add(`${pz}/${px}/${py}`);
            }
            pz--;
            px >>= 1;
            py >>= 1;
          }
          // In Auto-HD, if no ancestor is ready yet, the native S2 globe shines cleanly underneath!
          if (!foundAncestor && !isAutoHd && targetZ === baseZ && tile.state !== 'ready') {
            missingParents.add(`${baseZ}/${tx}/${ty}`);
          }
        }
      }

      // Request missing fallback parent tiles
      for (const pStr of missingParents) {
        const [pz, px, py] = pStr.split('/').map(Number);
        this.requestTile(provider, pz, px, py, drapeOnTerrain, isAutoHd);
      }
    }

    // Evict least-recently-used tiles if cache grows above budget
    if (this.tiles.size > MAX_CACHE_TILES) {
      const entries = Array.from(this.tiles.values()).sort((a, b) => a.lastUsed - b.lastUsed);
      const removeCount = this.tiles.size - MAX_CACHE_TILES;
      let removed = 0;
      for (const item of entries) {
        if (removed >= removeCount) break;
        if ((!isAutoHd && item.z === baseZ) || item.state === 'loading') continue;
        this.disposeTileEntry(item);
        this.tiles.delete(item.key);
        removed++;
      }
    }
  }

  public getStats(): {
    activeMode: string;
    targetZ: number;
    cached: number;
    visible: number;
    inFlight: number;
    pendingBuilds: number;
  } {
    let visible = 0;
    if (this.rootGroup.visible) {
      for (const tile of this.tiles.values()) {
        if (tile.mesh?.visible) visible++;
      }
    }
    return {
      activeMode: this.activeSessionKey,
      targetZ: this.lastAutoTargetZ > 0 ? this.lastAutoTargetZ : 0,
      cached: this.tiles.size,
      visible,
      inFlight: this.inFlight,
      pendingBuilds: this.pendingMeshBuilds.length,
    };
  }

  public dispose(): void {
    window.removeEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
    this.clearAllTiles();
    if (this.earthMesh) this.earthMesh.remove(this.rootGroup);
  }
}
