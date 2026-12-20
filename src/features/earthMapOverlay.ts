/**
 * @file earthMapOverlay.ts
 * @description Dynamic 3D Spherical Web-Mercator Slippy-Tile Map & NASA GIBS Satellite Overlay.
 *
 * Streams live CORS-clean map tiles (zoom 2..15, down to street level!) onto exact curved
 * spherical patches hugging Earth's 3D globe (0.00 deg alignment with S2 tiles, logdepthbuf
 * compatible, and 1/8 Earth cutaway clipped):
 *  - `hybrid`:    CARTO Voyager Labels & Roads Only (transparent over HD S2 satellite!)
 *  - `streets`:   CARTO Voyager Full Street Map (roads, parks, cities, buildings)
 *  - `dark`:      CARTO Dark Matter (sleek dark atlas matching White Rabbit space UI)
 *  - `topo`:      OpenTopoMap (elevation contours & topographic map)
 *  - `nasa_sst`:  NASA GIBS Sea Surface Temperature (daily global thermal satellite mosaic)
 *  - `nasa_ndvi`: NASA GIBS Vegetation Index (MODIS Terra 8-day NDVI)
 *  - `nasa_snow`: NASA GIBS Snow & Sea Ice Cover (MODIS Terra NDSI)
 */
import * as THREE from 'three';
import { config } from '../config';
import type { PlanetWrapper } from '../types';
import {
  EARTH_ATLAS_CHANGE_EVENT,
  earthAtlasState,
  type EarthMapOverlayMode,
} from './earthAtlasState';
import { latLonToPlanetLocalUnit } from './planetaryNomenclature';

interface MapProviderSpec {
  id: Exclude<EarthMapOverlayMode, 'off'>;
  label: string;
  minZoom: number;
  maxZoom: number;
  attribution: string;
  tileUrl: (z: number, x: number, y: number) => string;
}

const GIBS_DATE = '2025-11-15';
const GIBS_NDVI_DATE = '2025-07-04';

export const EARTH_MAP_PROVIDERS: Record<Exclude<EarthMapOverlayMode, 'off'>, MapProviderSpec> = {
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
};

const TILE_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vUnitPos;
  void main() {
    vUv = uv;
    vUnitPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`;

const TILE_FRAG = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uCutawayEnabled;
  varying vec2 vUv;
  varying vec3 vUnitPos;
  void main() {
    #include <logdepthbuf_fragment>
    if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
      discard;
    }
    vec4 tex = texture2D(uMap, vUv);
    float a = tex.a * uOpacity;
    if (a < 0.015) discard;
    gl_FragColor = vec4(tex.rgb, a);
  }
`;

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

function buildSphericalTileGeometry(z: number, x: number, y: number, radius: number): THREE.BufferGeometry {
  const n = 1 << z;
  const segs = z <= 3 ? 28 : z <= 5 ? 16 : z <= 8 ? 8 : 4;
  const vertCount = (segs + 1) * (segs + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const vTmp = new THREE.Vector3();
  let ptr = 0;
  let uvPtr = 0;

  for (let iy = 0; iy <= segs; iy++) {
    const ty = iy / segs; // 0 = top (North), 1 = bottom (South)
    const latDeg = tileYToLatDeg((y + ty) / n);
    for (let ix = 0; ix <= segs; ix++) {
      const tx = ix / segs; // 0 = left (West), 1 = right (East)
      const lonDeg = ((x + tx) / n) * 360 - 180;
      latLonToPlanetLocalUnit(latDeg, lonDeg, vTmp).multiplyScalar(radius);
      positions[ptr++] = vTmp.x;
      positions[ptr++] = vTmp.y;
      positions[ptr++] = vTmp.z;
      uvs[uvPtr++] = tx;
      uvs[uvPtr++] = 1 - ty;
    }
  }

  const stride = segs + 1;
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
  mesh: THREE.Mesh | null;
  material: THREE.ShaderMaterial | null;
  texture: THREE.Texture | null;
  lastUsed: number;
}

const MAX_CACHE_TILES = 96;
const MAX_CONCURRENT_LOADS = 6;
const tmpCamLocal = new THREE.Vector3();
const tmpWorldScale = new THREE.Vector3();

export class EarthMapOverlayController {
  private earthMesh: THREE.Object3D | null = null;
  private earthRadius = 1;
  private rootGroup: THREE.Group;

  private activeMode: EarthMapOverlayMode = 'off';
  private tiles = new Map<string, CachedMapTile>();
  private inFlight = 0;
  private frameCounter = 0;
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
  }

  private syncFromState(): void {
    const nextMode = earthAtlasState.mapOverlay;
    if (nextMode !== this.activeMode) {
      this.clearAllTiles();
      this.activeMode = nextMode;
    }
    this.rootGroup.visible = this.activeMode !== 'off';
  }

  private clearAllTiles(): void {
    for (const tile of this.tiles.values()) {
      if (tile.mesh) {
        this.rootGroup.remove(tile.mesh);
        tile.mesh.geometry.dispose();
      }
      tile.material?.dispose();
      tile.texture?.dispose();
    }
    this.tiles.clear();
    this.inFlight = 0;
  }

  private requestTile(provider: MapProviderSpec, z: number, x: number, y: number): CachedMapTile {
    const key = `${provider.id}:${z}/${x}/${y}`;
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
      mesh: null,
      material: null,
      texture: null,
      lastUsed: this.frameCounter,
    };

    if (this.inFlight >= MAX_CONCURRENT_LOADS) {
      return entry;
    }

    this.tiles.set(key, entry);
    this.inFlight++;
    const expectedMode = this.activeMode;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.inFlight = Math.max(0, this.inFlight - 1);
      if (this.activeMode !== expectedMode || !this.tiles.has(key)) return;
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 4;
      tex.needsUpdate = true;

      // Clear S2 terrain + 1.008 cloud deck cleanly with tiny per-zoom radial separation (zero chord-sag holes!)
      const r = this.earthRadius * (1.0105 + z * 0.00004);
      const geo = buildSphericalTileGeometry(z, x, y, r);
      const mat = new THREE.ShaderMaterial({
        vertexShader: TILE_VERT,
        fragmentShader: TILE_FRAG,
        uniforms: {
          uMap: { value: tex },
          uOpacity: { value: earthAtlasState.mapOpacity },
          uCutawayEnabled: { value: config.earthCutaway ? 1.0 : 0.0 },
        },
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 9 + Math.min(6, z);
      mesh.visible = false;
      this.rootGroup.add(mesh);

      entry.texture = tex;
      entry.material = mat;
      entry.mesh = mesh;
      entry.state = 'ready';
    };
    img.onerror = () => {
      this.inFlight = Math.max(0, this.inFlight - 1);
      entry.state = 'error';
    };
    img.src = provider.tileUrl(z, x, y);
    return entry;
  }

  public update(camera: THREE.Camera): void {
    if (this.activeMode === 'off' || !this.earthMesh) return;
    const provider = EARTH_MAP_PROVIDERS[this.activeMode];
    if (!provider) return;

    this.frameCounter++;
    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldScale(tmpWorldScale);
    const worldRadius = this.earthRadius * Math.max(tmpWorldScale.x, tmpWorldScale.y, tmpWorldScale.z);

    // Camera position in Earth-local normalized sphere coordinates
    tmpCamLocal.copy(camera.position);
    this.earthMesh.worldToLocal(tmpCamLocal);
    const distLocal = tmpCamLocal.length();
    const altRatio = Math.max(0.0002, distLocal / Math.max(this.earthRadius, 1e-6) - 1.0);

    // Hide map overlay completely when zoomed far out into interplanetary space
    if (altRatio > 14 || worldRadius <= 0) {
      this.rootGroup.visible = false;
      return;
    }
    this.rootGroup.visible = true;

    // Optional smooth auto-fade as camera zooms closer to Earth
    let effOpacity = earthAtlasState.mapOpacity;
    if (earthAtlasState.mapAutoFadeOnZoom) {
      const zoomFade = Math.max(0, Math.min(1, (1.8 - altRatio) / 1.45));
      effOpacity *= zoomFade;
      if (effOpacity < 0.015) {
        this.rootGroup.visible = false;
        return;
      }
    }

    // Choose crisp target Web-Mercator zoom level from surface altitude ratio (altRatio = alt / R_earth)
    const idealZ = Math.round(2.4 - Math.log2(Math.max(0.0003, altRatio)));
    const targetZ = Math.max(provider.minZoom, Math.min(provider.maxZoom, idealZ));

    // Sub-camera lat/lon on Earth
    const camDir = tmpCamLocal.clone().normalize();
    const centerLat = (Math.asin(Math.max(-1, Math.min(1, camDir.y))) * 180) / Math.PI;
    const centerLon = (Math.atan2(-camDir.z, camDir.x) * 180) / Math.PI;

    // Hide all meshes first; selectively show ready targetZ tiles or ready base-level fallback
    for (const tile of this.tiles.values()) {
      if (tile.mesh) tile.mesh.visible = false;
    }

    const cutVal = config.earthCutaway ? 1.0 : 0.0;
    const baseZ = provider.minZoom;

    // Always keep base zoom (z=2: 4x4 = 16 tiles) warm as instant fallback so globe never flashes bare
    if (targetZ <= baseZ + 1) {
      const n = 1 << baseZ;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const t = this.requestTile(provider, baseZ, x, y);
          if (t.state === 'ready' && t.mesh && t.material) {
            t.mesh.visible = true;
            t.material.uniforms.uOpacity.value = effOpacity;
            t.material.uniforms.uCutawayEnabled.value = cutVal;
          }
        }
      }
    }

    if (targetZ > baseZ) {
      const n = 1 << targetZ;
      const cx = lonDegToTileX(centerLon, targetZ);
      const cy = latDegToTileY(centerLat, targetZ);
      const span = targetZ <= 4 ? 3 : 2; // (2*span+1)^2 window around sub-camera point
      const missingParents = new Set<string>();

      for (let dy = -span; dy <= span; dy++) {
        const ty = cy + dy;
        if (ty < 0 || ty >= n) continue;
        for (let dx = -span; dx <= span; dx++) {
          const tx = (((cx + dx) % n) + n) % n;
          const tile = this.requestTile(provider, targetZ, tx, ty);
          if (tile.state === 'ready' && tile.mesh && tile.material) {
            tile.mesh.visible = true;
            tile.material.uniforms.uOpacity.value = effOpacity;
            tile.material.uniforms.uCutawayEnabled.value = cutVal;
          } else {
            // Walk up to nearest cached ancestor so no hole appears while streaming
            let pz = targetZ - 1;
            let px = tx >> 1;
            let py = ty >> 1;
            while (pz >= baseZ) {
              const pKey = `${provider.id}:${pz}/${px}/${py}`;
              const parent = this.tiles.get(pKey);
              if (parent && parent.state === 'ready' && parent.mesh && parent.material) {
                parent.lastUsed = this.frameCounter;
                parent.mesh.visible = true;
                parent.material.uniforms.uOpacity.value = effOpacity;
                parent.material.uniforms.uCutawayEnabled.value = cutVal;
                break;
              }
              if (pz === baseZ) missingParents.add(`${pz}/${px}/${py}`);
              pz--;
              px >>= 1;
              py >>= 1;
            }
          }
        }
      }

      // Request any missing base tiles for seamless coverage
      for (const pStr of missingParents) {
        const [pz, px, py] = pStr.split('/').map(Number);
        this.requestTile(provider, pz, px, py);
      }
    }

    // Evict least-recently-used tiles if cache grows above budget
    if (this.tiles.size > MAX_CACHE_TILES) {
      const entries = Array.from(this.tiles.values()).sort((a, b) => a.lastUsed - b.lastUsed);
      const removeCount = this.tiles.size - MAX_CACHE_TILES;
      let removed = 0;
      for (const item of entries) {
        if (removed >= removeCount) break;
        if (item.z === baseZ || item.state === 'loading') continue;
        if (item.mesh) {
          this.rootGroup.remove(item.mesh);
          item.mesh.geometry.dispose();
        }
        item.material?.dispose();
        item.texture?.dispose();
        this.tiles.delete(item.key);
        removed++;
      }
    }
  }

  public dispose(): void {
    window.removeEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
    this.clearAllTiles();
    if (this.earthMesh) this.earthMesh.remove(this.rootGroup);
  }
}
