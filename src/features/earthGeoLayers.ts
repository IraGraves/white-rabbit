/**
 * @file earthGeoLayers.ts
 * @description Optional high-precision Earth political & geographic overlay controller:
 *  - 3D vector country borders & state/province borders (Natural Earth) hugging Earth's sphere
 *    with logarithmic depth buffer & 1/8 interior cutaway clipping support
 *  - Progressive zoom-adaptive DOM labels for Countries, States/Provinces (Bundesländer, US States...),
 *    National Capitals, and Major World Cities with screen-space decluttering & click-to-fly
 *  - Full-color offline sprite-atlas Flags (221 sovereign flags in 1 WebP) for National Capitals
 *
 * Zero startup cost: datasets & flag atlas load lazily only when enabled by the user.
 */
import * as THREE from 'three';
import { LineBasicNodeMaterial } from 'three/webgpu';
import {
  Discard,
  Fn,
  If,
  normalize,
  positionLocal,
  uniform,
  varying,
  vec4,
} from 'three/tsl';
import { EARTH_SHELL_RADIUS, RENDER_ORDER } from '../core/renderLayers';
import { config } from '../config';
import { escapeHtml } from '../utils/safeHtml';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { flyToSurfaceLatLon, latLonToPlanetLocalUnit } from './planetaryNomenclature';

const BORDER_BIN_MAGIC_V1 = 0x57524231; // 'WRB1' (150, 150)
const BORDER_BIN_MAGIC_V2 = 0x57524232; // 'WRB2' (lat*360 ~308m, lon*180 ~395m in Europe)
const DISTRICTS_BIN_MAGIC = 0x57524432; // 'WRD2' (lat*360, lon*180)

interface EarthTownsJson {
  districts: Array<{ n: string; cc: string; lat: number; lon: number }>;
  towns: Array<{ n: string; cc: string; lat: number; lon: number; pop: number }>;
}

interface GeoCountry {
  n: string;
  cc: string;
  lat: number;
  lon: number;
  pop: number;
  r: number;
}

interface GeoPlace {
  n: string;
  cc: string;
  c: string;
  lat: number;
  lon: number;
  pop: number;
}

interface GeoState {
  n: string;
  cc: string;
  lat: number;
  lon: number;
}

interface FlagAtlasMeta {
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  map: Record<string, [number, number]>;
}

interface EarthGeographyJson {
  countries: GeoCountry[];
  capitals: GeoPlace[];
  cities: GeoPlace[];
  states: GeoState[];
  flags: FlagAtlasMeta;
}

type LabelTier = 'capital' | 'country' | 'state' | 'city' | 'district' | 'town';

interface PrecomputedGeoItem {
  key: string;
  name: string;
  sub?: string;
  cc: string;
  tier: LabelTier;
  lat: number;
  lon: number;
  priority: number;
  localUnit: THREE.Vector3;
}

const MAX_GEO_LABELS = 42;

interface BorderLineNodeMat extends LineBasicNodeMaterial {
  uniforms: {
    uColor: { value: THREE.Color };
    uOpacity: { value: number };
    uCutawayEnabled: { value: number };
  };
}

function createBorderLineMaterial(colorHex: number, opacity: number): BorderLineNodeMat {
  const uColor = uniform(new THREE.Color(colorHex));
  const uOpacity = uniform(opacity);
  const uCutawayEnabled = uniform(0.0);
  const vUnitPos = varying(normalize(positionLocal));

  const mat = new LineBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
  }) as BorderLineNodeMat;

  mat.colorNode = Fn(() => {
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
    If(uOpacity.lessThan(0.01), () => {
      Discard();
    });
    return vec4(uColor, uOpacity);
  })();

  mat.uniforms = {
    uColor,
    uOpacity,
    uCutawayEnabled,
  };
  return mat;
}

function buildLineSegmentsFromInt16(
  i16: Int16Array,
  vertOffset: number,
  vertCount: number,
  radius: number,
  invLatScale: number,
  invLonScale: number
): THREE.BufferGeometry {
  const positions = new Float32Array(vertCount * 3);
  const v = new THREE.Vector3();
  const wgs84Rx = 6378137 / 6371000;
  const wgs84Ry = 6356752.3 / 6371000;
  const base = vertOffset * 2;
  let ptr = 0;

  for (let i = 0; i < vertCount; i++) {
    const lat = i16[base + i * 2] * invLatScale;
    const lon = i16[base + i * 2 + 1] * invLonScale;
    latLonToPlanetLocalUnit(lat, lon, v);
    const ellipMult = Math.hypot(v.x * wgs84Rx, v.y * wgs84Ry, v.z * wgs84Rx);
    v.multiplyScalar(radius * ellipMult);
    positions[ptr++] = v.x;
    positions[ptr++] = v.y;
    positions[ptr++] = v.z;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geo;
}

export class EarthGeoLayersController {
  private readonly earthMesh: THREE.Mesh | null;
  private readonly earthRadius: number;
  private readonly controls: OriginAwareControls | null;
  private readonly bordersGroup: THREE.Group;
  private landLinesMat: BorderLineNodeMat | null = null;
  private coastLinesMat: BorderLineNodeMat | null = null;
  private stateLinesMat: BorderLineNodeMat | null = null;
  private districtLinesMat: BorderLineNodeMat | null = null;
  private overlay: HTMLDivElement;
  private pool: HTMLDivElement[] = [];

  private loaded = false;
  private loading = false;
  private districtsLoaded = false;
  private districtsLoading = false;
  private items: PrecomputedGeoItem[] = [];
  private districtItems: PrecomputedGeoItem[] = [];
  private flagsMeta: FlagAtlasMeta | null = null;
  private readonly flagAtlasUrl: string;

  private readonly tmpEarthPos = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpWorldNormal = new THREE.Vector3();
  private readonly tmpWorldPt = new THREE.Vector3();
  private readonly tmpToCam = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpScale = new THREE.Vector3();

  constructor(planets: PlanetWrapper[], controls: OriginAwareControls | null) {
    this.controls = controls;
    const earth = planets.find((p) => p.data.name === 'Earth');
    this.earthMesh = earth?.mesh ?? null;
    this.earthRadius = earth?.data.radius ?? 1.0;
    this.flagAtlasUrl = `${import.meta.env.BASE_URL}assets/data/earth_flags_atlas.webp`;

    this.bordersGroup = new THREE.Group();
    this.bordersGroup.name = 'EarthBordersGroup';
    this.bordersGroup.visible = false;
    if (this.earthMesh) {
      this.earthMesh.add(this.bordersGroup);
    }

    this.overlay = document.createElement('div');
    this.overlay.className = 'earth-geo-overlay';
    document.body.appendChild(this.overlay);

    for (let i = 0; i < MAX_GEO_LABELS; i++) {
      const el = document.createElement('div');
      el.className = 'earth-geo-label';
      el.style.display = 'none';
      this.overlay.appendChild(el);
      this.pool.push(el);
    }
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const [bordersRes, geoRes] = await Promise.all([
        fetch(`${import.meta.env.BASE_URL}assets/data/earth_borders.bin`),
        fetch(`${import.meta.env.BASE_URL}assets/data/earth_geography.json`),
      ]);

      if (bordersRes.ok && this.earthMesh) {
        const buf = await bordersRes.arrayBuffer();
        const header = new Uint32Array(buf, 0, 4);
        const magic = header[0];
        if (magic === BORDER_BIN_MAGIC_V2 || magic === BORDER_BIN_MAGIC_V1) {
          const invLat = magic === BORDER_BIN_MAGIC_V2 ? 1.0 / 360.0 : 1.0 / 150.0;
          const invLon = magic === BORDER_BIN_MAGIC_V2 ? 1.0 / 180.0 : 1.0 / 150.0;
          const landVerts = header[1];
          const coastVerts = header[2];
          const stateVerts = header[3];
          const i16 = new Int16Array(buf, 16);

          // Hug Earth closely (1.0025–1.0027R, cleanly clearing Mt. Everest & WGS84 equatorial bulge)
          // and draw at renderOrder 9 so borders sit crisply above both Map Overlays (5.x) & PC Globe (8)!
          const landGeo = buildLineSegmentsFromInt16(
            i16,
            0,
            landVerts,
            this.earthRadius * EARTH_SHELL_RADIUS.LAND_BORDERS,
            invLat,
            invLon
          );
          this.landLinesMat = createBorderLineMaterial(0x88f4ff, 0.78);
          const landLines = new THREE.LineSegments(landGeo, this.landLinesMat);
          landLines.frustumCulled = false;
          landLines.renderOrder = RENDER_ORDER.EARTH_BORDERS;
          this.bordersGroup.add(landLines);

          const coastGeo = buildLineSegmentsFromInt16(
            i16,
            landVerts,
            coastVerts,
            this.earthRadius * EARTH_SHELL_RADIUS.COAST_BORDERS,
            invLat,
            invLon
          );
          this.coastLinesMat = createBorderLineMaterial(0x4cc8e6, 0.36);
          const coastLines = new THREE.LineSegments(coastGeo, this.coastLinesMat);
          coastLines.frustumCulled = false;
          coastLines.renderOrder = RENDER_ORDER.EARTH_BORDERS;
          this.bordersGroup.add(coastLines);

          const stateGeo = buildLineSegmentsFromInt16(
            i16,
            landVerts + coastVerts,
            stateVerts,
            this.earthRadius * EARTH_SHELL_RADIUS.STATE_BORDERS,
            invLat,
            invLon
          );
          // Distinct softer warm-amber hue for sub-national borders (Bundesländer, US States, Cantons...)
          this.stateLinesMat = createBorderLineMaterial(0xe6b97a, 0.0);
          const stateLines = new THREE.LineSegments(stateGeo, this.stateLinesMat);
          stateLines.frustumCulled = false;
          stateLines.renderOrder = RENDER_ORDER.EARTH_BORDERS;
          this.bordersGroup.add(stateLines);
        }
      }

      if (geoRes.ok) {
        const geo = (await geoRes.json()) as EarthGeographyJson;
        this.flagsMeta = geo.flags;
        const compiled: PrecomputedGeoItem[] = [];

        for (const cap of geo.capitals) {
          compiled.push({
            key: `cap:${cap.cc}:${cap.n}`,
            name: cap.n,
            sub: cap.c,
            cc: cap.cc,
            tier: 'capital',
            lat: cap.lat,
            lon: cap.lon,
            priority: 1000 + Math.log10(Math.max(cap.pop, 1000)) * 20,
            localUnit: latLonToPlanetLocalUnit(cap.lat, cap.lon, new THREE.Vector3()),
          });
        }

        for (const c of geo.countries) {
          compiled.push({
            key: `ctry:${c.cc}:${c.n}`,
            name: c.n,
            cc: c.cc,
            tier: 'country',
            lat: c.lat,
            lon: c.lon,
            priority: 820 + Math.log10(Math.max(c.pop, 1000)) * 24 - (c.r ?? 4) * 6,
            localUnit: latLonToPlanetLocalUnit(c.lat, c.lon, new THREE.Vector3()),
          });
        }

        for (const st of geo.states) {
          // Boost German Bundesländer & US states slightly so they appear cleanly on regional zoom
          const boost = st.cc === 'DE' || st.cc === 'US' ? 28 : 0;
          compiled.push({
            key: `state:${st.cc}:${st.n}`,
            name: st.n,
            cc: st.cc,
            tier: 'state',
            lat: st.lat,
            lon: st.lon,
            priority: 520 + boost,
            localUnit: latLonToPlanetLocalUnit(st.lat, st.lon, new THREE.Vector3()),
          });
        }

        for (const city of geo.cities) {
          compiled.push({
            key: `city:${city.cc}:${city.n}`,
            name: city.n,
            sub: city.c,
            cc: city.cc,
            tier: 'city',
            lat: city.lat,
            lon: city.lon,
            priority: 620 + Math.log10(Math.max(city.pop, 1000)) * 18,
            localUnit: latLonToPlanetLocalUnit(city.lat, city.lon, new THREE.Vector3()),
          });
        }

        compiled.sort((a, b) => b.priority - a.priority);
        this.items = compiled;
      }

      this.loaded = true;
    } catch {
      // Non-fatal: keep layer hidden if assets fail to fetch
    } finally {
      this.loading = false;
    }
  }

  private async ensureDistrictsLoaded(): Promise<void> {
    if (this.districtsLoaded || this.districtsLoading) return;
    this.districtsLoading = true;
    try {
      const [binRes, townsRes] = await Promise.all([
        fetch(`${import.meta.env.BASE_URL}assets/data/earth_districts.bin`),
        fetch(`${import.meta.env.BASE_URL}assets/data/earth_towns.json`),
      ]);

      if (binRes.ok && this.earthMesh) {
        const buf = await binRes.arrayBuffer();
        const header = new Uint32Array(buf, 0, 2);
        if (header[0] === DISTRICTS_BIN_MAGIC) {
          const vertCount = header[1];
          const i16 = new Int16Array(buf, 8);
          const distGeo = buildLineSegmentsFromInt16(
            i16,
            0,
            vertCount,
            this.earthRadius * EARTH_SHELL_RADIUS.DISTRICT_BORDERS,
            1.0 / 360.0,
            1.0 / 180.0
          );
          // Distinct subtle lavender-violet hue for sub-state districts/Landkreise/counties
          this.districtLinesMat = createBorderLineMaterial(0xb49cff, 0.0);
          const distLines = new THREE.LineSegments(distGeo, this.districtLinesMat);
          distLines.frustumCulled = false;
          distLines.renderOrder = RENDER_ORDER.EARTH_BORDERS;
          this.bordersGroup.add(distLines);
        }
      }

      if (townsRes.ok) {
        const data = (await townsRes.json()) as EarthTownsJson;
        const compiled: PrecomputedGeoItem[] = [];

        for (const t of data.towns) {
          compiled.push({
            key: `town:${t.cc}:${t.n}`,
            name: t.n,
            cc: t.cc,
            tier: 'town',
            lat: t.lat,
            lon: t.lon,
            priority: 410 + Math.log10(Math.max(t.pop, 1000)) * 16,
            localUnit: latLonToPlanetLocalUnit(t.lat, t.lon, new THREE.Vector3()),
          });
        }

        for (const d of data.districts) {
          compiled.push({
            key: `dist:${d.cc}:${d.n}`,
            name: d.n,
            cc: d.cc,
            tier: 'district',
            lat: d.lat,
            lon: d.lon,
            priority: 360,
            localUnit: latLonToPlanetLocalUnit(d.lat, d.lon, new THREE.Vector3()),
          });
        }

        compiled.sort((a, b) => b.priority - a.priority);
        this.districtItems = compiled;
      }

      this.districtsLoaded = true;
    } catch {
      // Non-fatal
    } finally {
      this.districtsLoading = false;
    }
  }

  private hideLabels(): void {
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].style.display !== 'none') {
        this.pool[i].style.display = 'none';
      }
    }
  }

  private buildFlagBadgeHtml(cc: string): string {
    if (!config.earthCapitalFlags || !this.flagsMeta || !cc) return '';
    const coords = this.flagsMeta.map[cc.toUpperCase()];
    if (!coords) return '';
    const [col, row] = coords;
    // Display crisp 18x12 flag sprite scaled cleanly from the 32x22 atlas cells
    const dispW = 18;
    const dispH = 12;
    const bgW = this.flagsMeta.cols * dispW;
    const bgH = this.flagsMeta.rows * dispH;
    const bgX = -col * dispW;
    const bgY = -row * dispH;
    return `<span class="earth-flag-icon" style="background-image:url('${this.flagAtlasUrl}');background-size:${bgW}px ${bgH}px;background-position:${bgX}px ${bgY}px;"></span>`;
  }

  public update(camera: THREE.Camera): void {
    const enabled =
      config.earthBorders ||
      config.earthSubNations ||
      config.earthDistricts ||
      config.earthCapitalFlags;
    if (!enabled || !this.earthMesh || !this.earthMesh.visible) {
      this.bordersGroup.visible = false;
      this.hideLabels();
      return;
    }

    if ((config.earthBorders || config.earthSubNations || config.earthCapitalFlags) && !this.loaded) {
      void this.ensureLoaded();
    }
    if (config.earthDistricts && !this.districtsLoaded) {
      void this.ensureDistrictsLoaded();
    }
    if (!this.loaded && !this.districtsLoaded) {
      return;
    }

    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldPosition(this.tmpEarthPos);
    this.tmpScale.setFromMatrixScale(this.earthMesh.matrixWorld);
    const visualRadius = this.earthRadius * Math.max(this.tmpScale.x, 1e-12);
    const camDist = camera.position.distanceTo(this.tmpEarthPos);
    const distInRadii = camDist / Math.max(visualRadius, 1e-12);

    const cutawayFlag = config.earthCutaway ? 1.0 : 0.0;

    // 1. Update 3D 1:10m HD vector border lines across all 3 progressive hierarchy levels:
    //    - Level 1 (Nations): cyan land borders & coastlines (< 8.5R)
    //    - Level 2 (States & Cities): warm-amber Bundesländer/US States (< 2.35R)
    //    - Level 3 (Districts & Towns): delicate lavender Landkreise/Counties/Départements (< 1.62R)
    const showNationBorders = config.earthBorders && distInRadii < 8.5;
    const showSubBorders = config.earthSubNations && distInRadii < 2.35;
    const showDistBorders = config.earthDistricts && distInRadii < 1.62;
    this.bordersGroup.visible = showNationBorders || showSubBorders || showDistBorders;
    if (this.bordersGroup.visible) {
      const nationFade = showNationBorders
        ? Math.max(0, Math.min(1, (8.5 - distInRadii) / 2.2))
        : 0.0;
      if (this.landLinesMat) {
        this.landLinesMat.uniforms.uOpacity.value = 0.78 * nationFade;
        this.landLinesMat.uniforms.uCutawayEnabled.value = cutawayFlag;
      }
      if (this.coastLinesMat) {
        this.coastLinesMat.uniforms.uOpacity.value = 0.34 * nationFade;
        this.coastLinesMat.uniforms.uCutawayEnabled.value = cutawayFlag;
      }
      if (this.stateLinesMat) {
        const subFade = showSubBorders
          ? Math.max(0, Math.min(1, (2.35 - distInRadii) / 0.65))
          : 0.0;
        this.stateLinesMat.uniforms.uOpacity.value = 0.42 * subFade;
        this.stateLinesMat.uniforms.uCutawayEnabled.value = cutawayFlag;
      }
      if (this.districtLinesMat) {
        const distFade = showDistBorders
          ? Math.max(0, Math.min(1, (1.62 - distInRadii) / 0.32))
          : 0.0;
        this.districtLinesMat.uniforms.uOpacity.value = 0.34 * distFade;
        this.districtLinesMat.uniforms.uCutawayEnabled.value = cutawayFlag;
      }
    }

    // 2. Project progressive zoom-adaptive labels
    if (distInRadii > 5.8 || document.body.classList.contains('cinema-mode')) {
      this.hideLabels();
      return;
    }

    this.earthMesh.getWorldQuaternion(this.tmpQuat);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const showCapitals = config.earthBorders || config.earthCapitalFlags;
    const showCountries = config.earthBorders && distInRadii > 1.22;
    const showStates = config.earthSubNations && distInRadii < 2.3;
    const showCities = config.earthSubNations && distInRadii < 2.15;
    const showTowns = config.earthDistricts && distInRadii < 1.56;
    const showDistricts = config.earthDistricts && distInRadii < 1.42;

    const maxVisible =
      distInRadii > 3.6 ? 14 : distInRadii > 2.3 ? 24 : distInRadii > 1.5 ? 32 : MAX_GEO_LABELS;
    const minSpacingPx = distInRadii > 2.8 ? 84 : distInRadii > 1.7 ? 68 : 54;
    const globalAlpha = Math.max(0, Math.min(1, (5.8 - distInRadii) / 1.1));

    const placed: Array<{ x: number; y: number }> = [];
    let used = 0;

    const lists: PrecomputedGeoItem[][] = [this.items];
    if (showTowns || showDistricts) {
      lists.push(this.districtItems);
    }

    for (const list of lists) {
      for (let i = 0; i < list.length && used < maxVisible; i++) {
        const item = list[i];

        if (item.tier === 'capital' && !showCapitals) continue;
        if (item.tier === 'country' && !showCountries) continue;
        if (item.tier === 'state' && !showStates) continue;
        if (item.tier === 'city' && !showCities) continue;
        if (item.tier === 'town' && !showTowns) continue;
        if (item.tier === 'district' && !showDistricts) continue;

        // Skip labels floating inside the removed 1/8 Earth cutaway octant!
        if (
          config.earthCutaway &&
          item.localUnit.x > 0 &&
          item.localUnit.y > 0 &&
          item.localUnit.z > 0
        ) {
          continue;
        }

        this.tmpWorldNormal.copy(item.localUnit).applyQuaternion(this.tmpQuat).normalize();
        this.tmpWorldPt
          .copy(this.tmpEarthPos)
          .addScaledVector(this.tmpWorldNormal, visualRadius * 1.003);

        // Horizon occlusion
        this.tmpToCam.subVectors(camera.position, this.tmpWorldPt);
        const d = this.tmpToCam.length();
        if (d < 1e-12) continue;
        const facing = this.tmpWorldNormal.dot(this.tmpToCam) / d;
        if (facing < 0.18) continue;

        this.tmpProj.copy(this.tmpWorldPt).project(camera);
        if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;
        const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
        const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
        if (sx < 40 || sx > w - 40 || sy < 44 || sy > h - 74) continue;

        // Anti-overlap decluttering
        let overlaps = false;
        for (let j = 0; j < placed.length; j++) {
          const dx = sx - placed[j].x;
          const dy = sy - placed[j].y;
          if (dx * dx + dy * dy < minSpacingPx * minSpacingPx) {
            overlaps = true;
            break;
          }
        }
        if (overlaps) continue;
        placed.push({ x: sx, y: sy });

        const el = this.pool[used];
        const opacity = globalAlpha * Math.min(1, (facing - 0.18) / 0.25);
        el.style.display = 'inline-flex';
        el.style.opacity = opacity.toFixed(2);
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;

        const renderKey = `${item.key}|f:${config.earthCapitalFlags ? 1 : 0}`;
        if (el.dataset.key !== renderKey) {
          el.dataset.key = renderKey;
          el.className = `earth-geo-label earth-geo-${item.tier}`;
          if (item.tier === 'capital') {
            const flagHtml = this.buildFlagBadgeHtml(item.cc);
            const dotHtml = flagHtml ? '' : '<span class="earth-geo-cap-dot"></span>';
            el.innerHTML = `${flagHtml}${dotHtml}<span class="earth-geo-name">${escapeHtml(item.name)}</span>`;
          } else if (item.tier === 'country' || item.tier === 'state' || item.tier === 'district') {
            el.innerHTML = `<span class="earth-geo-name">${escapeHtml(item.name)}</span>`;
          } else if (item.tier === 'town') {
            el.innerHTML = `<span class="earth-geo-town-dot"></span><span class="earth-geo-name">${escapeHtml(item.name)}</span>`;
          } else {
            el.innerHTML = `<span class="earth-geo-city-dot"></span><span class="earth-geo-name">${escapeHtml(item.name)}</span>`;
          }
          el.onclick = (ev) => {
            ev.stopPropagation();
            if (this.controls && this.earthMesh) {
              const alt =
                item.tier === 'country'
                  ? 1.55
                  : item.tier === 'state'
                    ? 1.32
                    : item.tier === 'district' || item.tier === 'town'
                      ? 1.12
                      : 1.2;
              flyToSurfaceLatLon(
                this.earthMesh,
                this.earthRadius,
                item.lat,
                item.lon,
                item.name,
                camera,
                this.controls,
                alt
              );
            }
          };
        }
        used++;
      }
    }

    for (let i = used; i < this.pool.length; i++) {
      if (this.pool[i].style.display !== 'none') {
        this.pool[i].style.display = 'none';
      }
    }
  }
}
