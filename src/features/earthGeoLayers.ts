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
import { config } from '../config';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { flyToSurfaceLatLon, latLonToPlanetLocalUnit } from './planetaryNomenclature';

interface EarthBordersJson {
  countries: number[][];
  states: number[][];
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

type LabelTier = 'capital' | 'country' | 'state' | 'city';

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

function createBorderLineMaterial(colorHex: number, opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uCutawayEnabled: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vUnitPos;
      void main() {
        vUnitPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uCutawayEnabled;
      varying vec3 vUnitPos;
      void main() {
        if (uCutawayEnabled > 0.5 && vUnitPos.x > 0.0 && vUnitPos.y > 0.0 && vUnitPos.z > 0.0) {
          discard;
        }
        if (uOpacity < 0.01) discard;
        gl_FragColor = vec4(uColor, uOpacity);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
  });
}

function buildLineSegmentsGeometry(polylines: number[][], radius: number): THREE.BufferGeometry {
  let segCount = 0;
  for (const line of polylines) {
    if (line.length >= 4) segCount += line.length / 2 - 1;
  }
  const positions = new Float32Array(segCount * 2 * 3);
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  let ptr = 0;

  for (const line of polylines) {
    const pts = line.length / 2;
    for (let i = 0; i < pts - 1; i++) {
      const lat0 = line[i * 2];
      const lon0 = line[i * 2 + 1];
      const lat1 = line[(i + 1) * 2];
      const lon1 = line[(i + 1) * 2 + 1];
      // Skip antimeridian wrap artifacts (> 160° longitude jump)
      if (Math.abs(lon1 - lon0) > 160) continue;

      latLonToPlanetLocalUnit(lat0, lon0, v0).multiplyScalar(radius);
      latLonToPlanetLocalUnit(lat1, lon1, v1).multiplyScalar(radius);

      positions[ptr++] = v0.x;
      positions[ptr++] = v0.y;
      positions[ptr++] = v0.z;
      positions[ptr++] = v1.x;
      positions[ptr++] = v1.y;
      positions[ptr++] = v1.z;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, ptr), 3));
  return geo;
}

export class EarthGeoLayersController {
  private readonly earthMesh: THREE.Mesh | null;
  private readonly earthRadius: number;
  private readonly controls: OriginAwareControls | null;
  private readonly bordersGroup: THREE.Group;
  private countryLinesMat: THREE.ShaderMaterial | null = null;
  private stateLinesMat: THREE.ShaderMaterial | null = null;
  private overlay: HTMLDivElement;
  private pool: HTMLDivElement[] = [];

  private loaded = false;
  private loading = false;
  private items: PrecomputedGeoItem[] = [];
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
        fetch(`${import.meta.env.BASE_URL}assets/data/earth_borders.json`),
        fetch(`${import.meta.env.BASE_URL}assets/data/earth_geography.json`),
      ]);

      if (bordersRes.ok && this.earthMesh) {
        const borders = (await bordersRes.json()) as EarthBordersJson;
        // Sit slightly above S2 terrain (1.0042 R) so borders hug continents crisply without Z-fighting
        const countryGeo = buildLineSegmentsGeometry(borders.countries, this.earthRadius * 1.0044);
        this.countryLinesMat = createBorderLineMaterial(0x7beeff, 0.68);
        const countryLines = new THREE.LineSegments(countryGeo, this.countryLinesMat);
        countryLines.frustumCulled = false;
        this.bordersGroup.add(countryLines);

        const stateGeo = buildLineSegmentsGeometry(borders.states, this.earthRadius * 1.0041);
        this.stateLinesMat = createBorderLineMaterial(0x70c6db, 0.0);
        const stateLines = new THREE.LineSegments(stateGeo, this.stateLinesMat);
        stateLines.frustumCulled = false;
        this.bordersGroup.add(stateLines);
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
    const enabled = config.earthBorders || config.earthCapitalFlags;
    if (!enabled || !this.earthMesh || !this.earthMesh.visible) {
      this.bordersGroup.visible = false;
      this.hideLabels();
      return;
    }

    if (!this.loaded) {
      void this.ensureLoaded();
      return;
    }

    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldPosition(this.tmpEarthPos);
    this.tmpScale.setFromMatrixScale(this.earthMesh.matrixWorld);
    const visualRadius = this.earthRadius * Math.max(this.tmpScale.x, 1e-12);
    const camDist = camera.position.distanceTo(this.tmpEarthPos);
    const distInRadii = camDist / Math.max(visualRadius, 1e-12);

    const cutawayFlag = config.earthCutaway ? 1.0 : 0.0;

    // 1. Update 3D vector border lines visibility & zoom-adaptive state-border fade
    const showBorders = config.earthBorders && distInRadii < 8.5;
    this.bordersGroup.visible = showBorders;
    if (showBorders) {
      if (this.countryLinesMat) {
        const countryFade = Math.max(0, Math.min(1, (8.5 - distInRadii) / 2.2));
        this.countryLinesMat.uniforms.uOpacity.value = 0.65 * countryFade;
        this.countryLinesMat.uniforms.uCutawayEnabled.value = cutawayFlag;
      }
      if (this.stateLinesMat) {
        // Reveal Bundesländer / US State border lines smoothly below 2.7R!
        const stateFade = Math.max(0, Math.min(1, (2.7 - distInRadii) / 0.95));
        this.stateLinesMat.uniforms.uOpacity.value = 0.42 * stateFade;
        this.stateLinesMat.uniforms.uCutawayEnabled.value = cutawayFlag;
      }
    }

    // 2. Project progressive zoom-adaptive labels (Countries -> Capitals+Flags -> States -> Cities)
    if (distInRadii > 5.8 || document.body.classList.contains('cinema-mode')) {
      this.hideLabels();
      return;
    }

    this.earthMesh.getWorldQuaternion(this.tmpQuat);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const flagsOnly = !config.earthBorders && config.earthCapitalFlags;
    const showStates = config.earthBorders && distInRadii < 2.5;
    const showCities = config.earthBorders && distInRadii < 2.25;
    const showCountries = config.earthBorders && distInRadii > 1.25;

    const maxVisible =
      distInRadii > 3.6 ? 14 : distInRadii > 2.3 ? 24 : distInRadii > 1.5 ? 32 : MAX_GEO_LABELS;
    const minSpacingPx = distInRadii > 2.8 ? 84 : distInRadii > 1.7 ? 68 : 56;
    const globalAlpha = Math.max(0, Math.min(1, (5.8 - distInRadii) / 1.1));

    const placed: Array<{ x: number; y: number }> = [];
    let used = 0;

    for (let i = 0; i < this.items.length && used < maxVisible; i++) {
      const item = this.items[i];

      if (flagsOnly && item.tier !== 'capital') continue;
      if (item.tier === 'country' && !showCountries) continue;
      if (item.tier === 'state' && !showStates) continue;
      if (item.tier === 'city' && !showCities) continue;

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
        .addScaledVector(this.tmpWorldNormal, visualRadius * 1.005);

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
          el.innerHTML = `${flagHtml}${dotHtml}<span class="earth-geo-name">${item.name}</span>`;
        } else if (item.tier === 'country') {
          el.innerHTML = `<span class="earth-geo-name">${item.name}</span>`;
        } else if (item.tier === 'state') {
          el.innerHTML = `<span class="earth-geo-name">${item.name}</span>`;
        } else {
          el.innerHTML = `<span class="earth-geo-city-dot"></span><span class="earth-geo-name">${item.name}</span>`;
        }
        el.onclick = (ev) => {
          ev.stopPropagation();
          if (this.controls && this.earthMesh) {
            const alt = item.tier === 'country' ? 1.55 : item.tier === 'state' ? 1.32 : 1.2;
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

    for (let i = used; i < this.pool.length; i++) {
      if (this.pool[i].style.display !== 'none') {
        this.pool[i].style.display = 'none';
      }
    }
  }
}
