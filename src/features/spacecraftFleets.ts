/**
 * @file spacecraftFleets.ts
 * @description Unified On-Demand Spacecraft, Telescope, Lunar/Mars Orbiter Fleet,
 * Surface Lander, Launchpad, and NASA Deep Space Network (DSN) controller.
 *
 * - Reads live NORAD TLEs, Lagrange halo orbits (L1/L2), planetary orbiters, and
 *   surface landmarks from `public/assets/spacecraft_ephemeris.json` +
 *   `public/assets/data/orbital_fleets.json`.
 * - Renders lightweight beacon markers + orbit paths when near a parent body (0 startup GLB cost).
 * - Lazily loads the exact Draco-compressed `.glb` 3D model on demand when focused or approached,
 *   automatically engaging 1:1 Realistic Scale via `autoScale.ts`.
 */
import * as THREE from 'three';
import { LineBasicNodeMaterial } from 'three/webgpu';
import { attribute, mix, pow, uniform, vec3, vec4 } from 'three/tsl';

const _UP_AXIS = new THREE.Vector3(0, 1, 0);
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AU_TO_SCENE, config } from '../config';
import type { CelestialBodyData, FocusableObject, MoonData, OriginAwareControls, PlanetWrapper } from '../types';
import { ensureAutoRealScale } from './autoScale';
import { parseTle, propagateTleInEarthRadii, type ParsedTle } from './earthConstellations';
import { createOrbitalFootprintVisual, type OrbitalFootprintVisual } from './orbitalFootprint';
import {
  focusOnObject,
  getFocusedObject,
  registerExtraClickTargets,
  registerSpacecraftClickHandler,
} from './focusMode';
import { flyToSurfaceLatLon, latLonToPlanetLocalUnit } from './planetaryNomenclature';

const KM_TO_SCENE = AU_TO_SCENE / 149597870.7;
const DEG2RAD = Math.PI / 180;

const BODY_MEAN_RADIUS_KM: Record<string, number> = {
  Earth: 6371.0,
  Moon: 1737.4,
  Mars: 3389.5,
  Mercury: 2439.7,
  Venus: 6051.8,
  Jupiter: 69911.0,
  Ceres: 469.7,
};

export type FleetCategory = 'telescope' | 'station' | 'orbiter' | 'lander' | 'launchpad' | 'dsn';

export interface FleetObjectEntry {
  id: string;
  name: string;
  category: FleetCategory;
  parentBody: string;
  agency?: string;
  country?: string;
  summary: string;
  modelFile?: string;
  realSizeMeters: number;
  mesh: THREE.Mesh; // Root anchor (focusable!)
  beaconSprite?: THREE.Sprite;
  surfaceRing?: THREE.Mesh;
  trailLine?: THREE.Line;
  trailColor: number;
  footprint?: OrbitalFootprintVisual;
  modelLoaded: boolean;
  modelLoading: boolean;
  requiresRealScale: boolean;
  // Propagation recipe
  tle?: ParsedTle;
  lagrange?: {
    point: 'L1' | 'L2';
    haloSemiAxesKm: [number, number, number];
    periodDays: number;
    sunShieldFacesSun?: boolean;
  };
  kepler?: {
    semiMajorAxisKm: number;
    eccentricity: number;
    inclinationDeg: number;
    raanDeg: number;
    argPeriDeg: number;
    periodMinutes: number;
    phaseOffsetRad: number;
  };
  surface?: {
    latDeg: number;
    lonDeg: number;
  };
  orbitLine?: THREE.LineLoop;
}

interface SpacecraftEphemerisJson {
  tles?: Record<string, { noradId: number; name: string; line1: string; line2: string }>;
  lagrangeOrbits?: Record<
    string,
    {
      point: 'L1' | 'L2';
      haloSemiAxesKm: [number, number, number];
      periodDays: number;
      sunShieldFacesSun?: boolean;
      realSizeMeters?: number;
    }
  >;
  planetaryOrbiters?: Record<
    string,
    {
      parentBody: string;
      semiMajorAxisKm: number;
      eccentricity: number;
      inclinationDeg: number;
      periodMinutes: number;
      realSizeMeters?: number;
    }
  >;
  surfaceLandmarks?: Record<
    string,
    {
      name: string;
      parentBody: string;
      latDeg: number;
      lonDeg: number;
      model?: string;
      realSizeMeters?: number;
    }
  >;
}

interface OrbitalFleetsJson {
  moonOrbiters?: Array<{
    id: string;
    name: string;
    agency?: string;
    model?: string;
    semiMajorAxisKm: number;
    eccentricity: number;
    inclinationDeg: number;
    raanDeg?: number;
    argPeriDeg?: number;
    periodMinutes: number;
    realSizeMeters?: number;
    summary?: string;
  }>;
  marsOrbiters?: Array<{
    id: string;
    name: string;
    agency?: string;
    model?: string;
    semiMajorAxisKm: number;
    eccentricity: number;
    inclinationDeg: number;
    raanDeg?: number;
    argPeriDeg?: number;
    periodMinutes: number;
    realSizeMeters?: number;
    summary?: string;
  }>;
  launchSites?: Array<{ id: string; name: string; country: string; latDeg: number; lonDeg: number }>;
  dsnStations?: Array<{ id: string; name: string; country: string; latDeg: number; lonDeg: number }>;
}

const KNOWN_MODELS: Record<string, { file: string; name: string; summary: string; cat: FleetCategory; sizeM: number }> = {
  iss: {
    file: 'iss.glb',
    name: 'International Space Station (ISS)',
    summary: 'Crewed modular research laboratory orbiting Earth at ~420 km altitude (real NORAD TLE).',
    cat: 'station',
    sizeM: 109,
  },
  hubble: {
    file: 'hubble.glb',
    name: 'Hubble Space Telescope',
    summary: '2.4 m optical/UV space observatory in 535 km Low Earth Orbit since 1990 (real NORAD TLE).',
    cat: 'telescope',
    sizeM: 13.2,
  },
  tiangong: {
    file: 'iss.glb',
    name: 'Tiangong Space Station (CSS)',
    summary: 'Chinese modular space station orbiting Earth at ~390 km altitude (real NORAD TLE).',
    cat: 'station',
    sizeM: 55,
  },
  chandra: {
    file: 'chandra.glb',
    name: 'Chandra X-ray Observatory',
    summary: 'High-energy X-ray telescope in a highly elliptical 64-hour Earth orbit (real NORAD TLE).',
    cat: 'telescope',
    sizeM: 13.8,
  },
  jwst: {
    file: 'jwst.glb',
    name: 'James Webb Space Telescope (JWST)',
    summary: '6.5 m infrared observatory orbiting the Sun-Earth L2 point 1.5 million km beyond Earth.',
    cat: 'telescope',
    sizeM: 21.2,
  },
  soho: {
    file: 'soho.glb',
    name: 'SOHO Solar Observatory',
    summary: 'ESA/NASA solar telescope stationed in a halo orbit around the Sun-Earth L1 point.',
    cat: 'telescope',
    sizeM: 4.3,
  },
  dscovr: {
    file: 'dscovr.glb',
    name: 'DSCOVR (Deep Space Climate Observatory)',
    summary: 'Space weather & Earth EPIC full-disc observatory orbiting Sun-Earth L1.',
    cat: 'telescope',
    sizeM: 2.3,
  },
  tess: {
    file: 'tess.glb',
    name: 'TESS Exoplanet Hunter',
    summary: 'Transiting Exoplanet Survey Satellite in a 2:1 lunar-resonant Earth orbit.',
    cat: 'telescope',
    sizeM: 3.7,
  },
  messenger: {
    file: 'messenger.glb',
    name: 'MESSENGER (Mercury Orbiter)',
    summary: 'First spacecraft to orbit Mercury (2011–2015), mapping its entire surface & magnetic field.',
    cat: 'orbiter',
    sizeM: 3.0,
  },
  magellan: {
    file: 'magellan.glb',
    name: 'Magellan (Venus Radar Mapper)',
    summary: 'NASA SAR radar orbiter that mapped 98% of Venus through its thick sulfuric-acid clouds.',
    cat: 'orbiter',
    sizeM: 6.4,
  },
};

let activeFleetController: SpacecraftFleetsController | null = null;
let sharedBeaconTex: THREE.CanvasTexture | null = null;

function getSoftPinpointTexture(): THREE.CanvasTexture | null {
  if (sharedBeaconTex) return sharedBeaconTex;
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.16, 'rgba(255, 255, 255, 0.92)');
  grad.addColorStop(0.36, 'rgba(210, 240, 255, 0.42)');
  grad.addColorStop(0.68, 'rgba(150, 215, 255, 0.10)');
  grad.addColorStop(1.0, 'rgba(120, 200, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  sharedBeaconTex = new THREE.CanvasTexture(canvas);
  sharedBeaconTex.needsUpdate = true;
  return sharedBeaconTex;
}

const FLEET_TRAIL_SEGMENTS = 96;

function solveKeplerEccentricAnomaly(meanAnomalyRad: number, ecc: number): number {
  const twoPi = Math.PI * 2;
  let M = meanAnomalyRad % twoPi;
  if (M > Math.PI) M -= twoPi;
  else if (M < -Math.PI) M += twoPi;
  let E = ecc > 0.8 ? Math.sign(M || 1) * Math.PI * 0.5 : M + ecc * Math.sin(M);
  for (let it = 0; it < 8; it++) {
    const f = E - ecc * Math.sin(E) - M;
    const fp = 1 - ecc * Math.cos(E);
    const step = f / Math.max(fp, 1e-6);
    E -= step;
    if (Math.abs(step) < 1e-11) break;
  }
  return E;
}

function createFadingTrailLine(colorHex: number): THREE.Line {
  const positions = new Float32Array((FLEET_TRAIL_SEGMENTS + 1) * 3);
  const alphas = new Float32Array(FLEET_TRAIL_SEGMENTS + 1);
  for (let i = 0; i <= FLEET_TRAIL_SEGMENTS; i++) {
    // i=0 is the spacecraft head (alpha=1.0), i=N is the fading tail (alpha=0.0)
    const frac = 1.0 - i / FLEET_TRAIL_SEGMENTS;
    alphas[i] = Math.pow(frac, 1.75);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

  const uColor = uniform(new THREE.Color(colorHex));
  const uOpacity = uniform(0.78);
  const aAlpha = attribute('aAlpha', 'float');
  const mat = new LineBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const col = mix(uColor, vec3(1.0), pow(aAlpha, 4.0).mul(0.65));
  mat.colorNode = vec4(col, aAlpha.mul(uOpacity));
  (mat as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms = {
    uColor,
    uOpacity,
  };

  const line = new THREE.Line(geo, mat);
  line.frustumCulled = false;
  line.visible = false;
  return line;
}

export const INSPECT_FLEET_ENTRY_EVENT = 'whiterabbit:inspect-fleet-entry';

export function formatFleetCategoryLabel(category: FleetCategory): string {
  switch (category) {
    case 'launchpad':
      return 'Orbital Spaceport';
    case 'dsn':
      return 'Deep Space Network (DSN)';
    case 'lander':
      return 'Surface Lander / Rover';
    case 'station':
      return 'Space Station';
    case 'telescope':
      return 'Space Telescope';
    default:
      return 'Orbital Spacecraft';
  }
}

export function formatSurfaceCoords(latDeg: number, lonDeg: number): string {
  const latStr = `${Math.abs(latDeg).toFixed(2)}° ${latDeg >= 0 ? 'N' : 'S'}`;
  const lonStr = `${Math.abs(lonDeg).toFixed(2)}° ${lonDeg >= 0 ? 'E' : 'W'}`;
  return `${latStr}, ${lonStr}`;
}

export function getSpacecraftFleetEntries(): FleetObjectEntry[] {
  return activeFleetController?.getEntries() ?? [];
}

export function getVisibleSpacecraftPickerEntries(): FleetObjectEntry[] {
  return activeFleetController?.getVisibleEntries() ?? [];
}

export function pickVisibleSpacecraftAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera
): FleetObjectEntry | null {
  return activeFleetController?.pickVisibleEntryAtScreen(clientX, clientY, camera) ?? null;
}

export function focusSpacecraftFleetEntry(
  entry: FleetObjectEntry,
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  activeFleetController?.focusEntry(entry, camera, controls);
}

export function getSpacecraftFleetEntryWorldPos(
  entry: FleetObjectEntry,
  camera: THREE.Camera,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 | null {
  return activeFleetController?.getEntryWorldPosition(entry, camera, out) ?? null;
}

const KNOWN_FLEET_BODIES = new Set(['earth', 'moon', 'mars', 'mercury', 'venus', 'ceres']);
const bodyFleetVisibilityOverrides = new Map<string, boolean>();

export function hasSpacecraftForBody(bodyName: string): boolean {
  const key = bodyName.trim().toLowerCase();
  if (KNOWN_FLEET_BODIES.has(key)) return true;
  if (!activeFleetController) return false;
  return activeFleetController.getEntries().some((e) => e.parentBody.toLowerCase() === key);
}

export function isSpacecraftVisibleForBody(bodyName: string): boolean {
  const key = bodyName.trim().toLowerCase();
  const override = bodyFleetVisibilityOverrides.get(key);
  if (override !== undefined) return override;
  return config.showSpacecraftFleets;
}

export function setSpacecraftVisibleForBody(bodyName: string, visible: boolean): void {
  const key = bodyName.trim().toLowerCase();
  bodyFleetVisibilityOverrides.set(key, visible);
  if (activeFleetController) {
    activeFleetController.refreshGroupVisibility();
  }
  window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
}

export function getActiveSpacecraftBodies(): string[] {
  const out: string[] = [];
  for (const key of KNOWN_FLEET_BODIES) {
    if (isSpacecraftVisibleForBody(key)) out.push(key);
  }
  return out.sort();
}

interface ParentBodyRef {
  mesh: THREE.Mesh;
  radius: number;
  data: CelestialBodyData | MoonData;
  type: 'planet' | 'moon';
}

export class SpacecraftFleetsController {
  public readonly group: THREE.Group;
  private planets: PlanetWrapper[];
  private sun: THREE.Mesh;
  private entries: FleetObjectEntry[] = [];
  private bodyLookup = new Map<string, ParentBodyRef>();
  private gltfLoader: GLTFLoader;
  private loaded = false;
  private loading = false;
  private highlightedSurfaceId: string | null = null;
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpVec2 = new THREE.Vector3();
  private readonly tmpLocalParent = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpInvGroupQuat = new THREE.Quaternion();
  private readonly tmpFootprintUnit = new THREE.Vector3();
  private earthFootprintsGroup: THREE.Group;
  private readonly tmpTrailPt = new THREE.Vector3();

  constructor(universeGroup: THREE.Group, planets: PlanetWrapper[], sun: THREE.Mesh) {
    this.planets = planets;
    this.sun = sun;
    activeFleetController = this;
    registerExtraClickTargets(() => this.getClickTargets());
    registerSpacecraftClickHandler((clientX, clientY, camera, controls, mode) => {
      const hit = this.pickVisibleEntryAtScreen(clientX, clientY, camera);
      if (!hit) return false;
      if (mode === 'focus') {
        this.focusEntry(hit, camera, controls);
      } else {
        window.dispatchEvent(
          new CustomEvent(INSPECT_FLEET_ENTRY_EVENT, { detail: { entry: hit } })
        );
      }
      return true;
    });

    this.group = new THREE.Group();
    this.group.name = 'SpacecraftFleetsGroup';
    this.group.visible = config.showSpacecraftFleets;
    universeGroup.add(this.group);

    this.earthFootprintsGroup = new THREE.Group();
    this.earthFootprintsGroup.name = 'EarthOrbitalFootprintsGroup';
    this.group.add(this.earthFootprintsGroup);

    this.gltfLoader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath(`${import.meta.env.BASE_URL}draco/`);
    this.gltfLoader.setDRACOLoader(draco);

    this.rebuildBodyLookup();
    void this.loadCatalogs();
  }

  private rebuildBodyLookup(): void {
    this.bodyLookup.clear();
    for (const p of this.planets) {
      this.bodyLookup.set(p.data.name, {
        mesh: p.mesh,
        radius: p.data.radius || 1,
        data: p.data,
        type: 'planet',
      });
      for (const m of p.moons ?? []) {
        this.bodyLookup.set(m.data.name, {
          mesh: m.mesh,
          radius: m.data.radius || 0.27,
          data: m.data,
          type: 'moon',
        });
      }
    }
  }

  private ensureParentVisible(parent: ParentBodyRef): void {
    if (parent.type === 'moon') {
      parent.mesh.visible = true;
      if (parent.mesh.parent) parent.mesh.parent.visible = true;
      const cat = (parent.data as MoonData).category;
      if (cat === 'major') config.showMajorMoons = true;
      else if (cat === 'small') config.showSmallMoons = true;
      else config.showLargestMoons = true;
    } else if ((parent.data as CelestialBodyData).type === 'dwarf') {
      parent.mesh.visible = true;
      config.showDwarfPlanets = true;
    }
  }

  public getEntryWorldPosition(
    entry: FleetObjectEntry,
    camera: THREE.Camera,
    out: THREE.Vector3 = new THREE.Vector3()
  ): THREE.Vector3 | null {
    const parent = this.bodyLookup.get(entry.parentBody);
    if (!parent) return null;
    this.ensureParentVisible(parent);
    if (!isSpacecraftVisibleForBody(entry.parentBody)) {
      setSpacecraftVisibleForBody(entry.parentBody, true);
    }
    if (!this.group.visible) {
      this.refreshGroupVisibility();
    }
    this.update(config.date, camera, entry.id);
    entry.mesh.updateWorldMatrix(true, false);
    entry.mesh.getWorldPosition(out);
    return out;
  }

  public getEntries(): FleetObjectEntry[] {
    return this.entries;
  }

  public getVisibleEntries(): FleetObjectEntry[] {
    if (!this.group.visible || !this.loaded) return [];
    return this.entries.filter((e) => e.mesh.visible);
  }

  public pickVisibleEntryAtScreen(
    clientX: number,
    clientY: number,
    camera: THREE.Camera
  ): FleetObjectEntry | null {
    const visible = this.getVisibleEntries();
    if (visible.length === 0) return null;

    const vpW = Math.max(window.innerWidth || 1, 1);
    const vpH = Math.max(window.innerHeight || 1, 1);
    const fovDeg = camera instanceof THREE.PerspectiveCamera ? camera.fov : 45;
    const tanHalfFov = Math.tan(fovDeg * 0.5 * DEG2RAD);
    const camPos = camera.position;

    const wp = new THREE.Vector3();
    const proj = new THREE.Vector3();
    const parentPos = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    const seg = new THREE.Vector3();
    const toParent = new THREE.Vector3();
    const closestPt = new THREE.Vector3();

    let bestEntry: FleetObjectEntry | null = null;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const fe of visible) {
      fe.mesh.updateWorldMatrix(true, false);
      fe.mesh.getWorldPosition(wp);

      // Occlusion check against parent planet/moon sphere so back-side markers are never picked
      const parent = this.bodyLookup.get(fe.parentBody);
      if (parent && parent.mesh.visible) {
        parent.mesh.updateWorldMatrix(true, false);
        parent.mesh.getWorldPosition(parentPos);
        const parentVisualR = parent.radius * config.planetScale;
        if (fe.surface) {
          normal.subVectors(wp, parentPos);
          toCam.subVectors(camPos, wp);
          if (normal.lengthSq() > 1e-18 && toCam.lengthSq() > 1e-18) {
            normal.normalize();
            toCam.normalize();
            if (normal.dot(toCam) < -0.02) continue;
          }
        } else {
          seg.subVectors(wp, camPos);
          const segLenSq = seg.lengthSq();
          if (segLenSq > 1e-18) {
            toParent.subVectors(parentPos, camPos);
            const t = THREE.MathUtils.clamp(toParent.dot(seg) / segLenSq, 0, 1);
            if (t > 0 && t < 1) {
              closestPt.copy(camPos).addScaledVector(seg, t);
              if (closestPt.distanceTo(parentPos) < parentVisualR * 0.985) continue;
            }
          }
        }
      }

      proj.copy(wp).project(camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * vpW;
      const sy = (-proj.y * 0.5 + 0.5) * vpH;
      const d = Math.hypot(clientX - sx, clientY - sy);

      const distToCam = camPos.distanceTo(wp);
      const worldR = fe.mesh.scale.x;
      const screenRingPx =
        distToCam > 1e-12 && tanHalfFov > 1e-6 ? (worldR / (2 * distToCam * tanHalfFov)) * vpH : 0;
      const hitRadius = Math.max(18, Math.min(64, screenRingPx + 9));

      if (d <= hitRadius) {
        const score = d / hitRadius;
        if (score < bestScore) {
          bestScore = score;
          bestEntry = fe;
        }
      }
    }

    return bestEntry;
  }

  public getClickTargets(): FocusableObject[] {
    if (!this.group.visible || !this.loaded) return [];
    const out: FocusableObject[] = [];
    for (const e of this.entries) {
      if (!e.mesh.visible) continue;
      out.push({
        mesh: e.mesh,
        data: {
          name: e.name,
          // `isExoplanet: true` bypasses `config.planetScale` in focusMode.ts, so pass scene radius directly!
          radius: Math.max(e.mesh.scale.x * 0.65, 2e-7),
          requiresRealScale: e.requiresRealScale,
          isExoplanet: true, // Prevent TextureManager from trying to fetch planet textures
        } as unknown as CelestialBodyData,
        type: 'planet',
      });
    }
    return out;
  }

  public refreshGroupVisibility(): void {
    const anyOverrideOn = Array.from(bodyFleetVisibilityOverrides.values()).some(Boolean);
    this.group.visible = config.showSpacecraftFleets || anyOverrideOn;
  }

  public setVisible(visible: boolean): void {
    config.showSpacecraftFleets = visible;
    bodyFleetVisibilityOverrides.clear();
    this.group.visible = visible;
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
  }

  public async loadCatalogs(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const [ephRes, fleetRes] = await Promise.all([
        fetch(`${import.meta.env.BASE_URL}assets/spacecraft_ephemeris.json`),
        fetch(`${import.meta.env.BASE_URL}assets/data/orbital_fleets.json`),
      ]);
      const eph = ephRes.ok ? ((await ephRes.json()) as SpacecraftEphemerisJson) : {};
      const fleets = fleetRes.ok ? ((await fleetRes.json()) as OrbitalFleetsJson) : {};

      const seenIds = new Set<string>();
      const anchorGeo = new THREE.SphereGeometry(0.5, 10, 10);
      const anchorMat = new THREE.MeshBasicMaterial({ visible: false });
      const surfaceRingGeo = new THREE.RingGeometry(0.76, 1.0, 36);
      surfaceRingGeo.rotateX(-Math.PI / 2);
      const beaconTex = getSoftPinpointTexture();

      const addEntry = (
        spec: Omit<
          FleetObjectEntry,
          'mesh' | 'beaconSprite' | 'surfaceRing' | 'trailLine' | 'trailColor' | 'modelLoaded' | 'modelLoading'
        >
      ) => {
        if (seenIds.has(spec.id)) return;
        seenIds.add(spec.id);

        const col =
          spec.category === 'station'
            ? 0x7ef5ff
            : spec.category === 'telescope'
              ? 0xffdf80
              : spec.category === 'lander'
                ? 0xff9a6e
                : spec.category === 'dsn'
                  ? 0x6ef2a8
                  : spec.category === 'launchpad'
                    ? 0xbba0ff
                    : 0x9cd4ff;

        // Invisible spherical anchor for clean raycasting & 3D GLB attachment (zero blocky shapes!)
        const mesh = new THREE.Mesh(anchorGeo, anchorMat);
        mesh.name = `Fleet_${spec.id}`;

        let beaconSprite: THREE.Sprite | undefined;
        let surfaceRing: THREE.Mesh | undefined;
        let trailLine: THREE.Line | undefined;

        if (spec.surface) {
          // Subtle flat circular radar ring hugging the planetary surface + crisp center pinpoint
          surfaceRing = new THREE.Mesh(
            surfaceRingGeo,
            new THREE.MeshBasicMaterial({
              color: col,
              transparent: true,
              opacity: 0.78,
              side: THREE.DoubleSide,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          mesh.add(surfaceRing);
          if (beaconTex) {
            const sprMat = new THREE.SpriteMaterial({
              map: beaconTex,
              color: col,
              transparent: true,
              opacity: 0.9,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
              sizeAttenuation: true,
            });
            beaconSprite = new THREE.Sprite(sprMat);
            beaconSprite.scale.setScalar(0.95);
            mesh.add(beaconSprite);
          }
        } else {
          // Sleek star-like circular sunlit spacecraft pinpoint sprite (zero square edges)
          if (beaconTex) {
            const sprMat = new THREE.SpriteMaterial({
              map: beaconTex,
              color: col,
              transparent: true,
              opacity: 0.92,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
              sizeAttenuation: true,
            });
            beaconSprite = new THREE.Sprite(sprMat);
            beaconSprite.scale.setScalar(2.4);
            mesh.add(beaconSprite);
          }

          // Elegant short fading orbital trail behind every orbital spacecraft
          trailLine = createFadingTrailLine(col);
          this.group.add(trailLine);
        }

        const footprintColors: Record<string, number> = {
          iss: 0x6ef6ff,
          tiangong: 0xffbe5c,
          hubble: 0xa89cff,
        };
        let footprint: OrbitalFootprintVisual | undefined;
        if (spec.parentBody === 'Earth' && footprintColors[spec.id] !== undefined) {
          footprint = createOrbitalFootprintVisual(footprintColors[spec.id], 0.56);
          this.earthFootprintsGroup.add(footprint.group);
        }

        const entry: FleetObjectEntry = {
          ...spec,
          mesh,
          beaconSprite,
          surfaceRing,
          trailLine,
          trailColor: col,
          footprint,
          modelLoaded: false,
          modelLoading: false,
        };
        mesh.userData = { fleetEntry: entry };
        this.group.add(mesh);
        this.entries.push(entry);
      };

      // 1. Live Earth TLEs (ISS, Hubble, Tiangong, Chandra)
      for (const [id, raw] of Object.entries(eph.tles ?? {})) {
        const tle = parseTle(raw.name, raw.line1, raw.line2, 'tle');
        if (!tle) continue;
        const meta = KNOWN_MODELS[id];
        addEntry({
          id,
          name: meta?.name ?? raw.name,
          category: meta?.cat ?? 'station',
          parentBody: 'Earth',
          summary: meta?.summary ?? `Live Earth-orbiting spacecraft (NORAD ${raw.noradId}).`,
          modelFile: meta?.file,
          realSizeMeters: meta?.sizeM ?? 15,
          requiresRealScale: true,
          tle,
        });
      }

      // 2. Sun-Earth Lagrange Halo Observatories (JWST, SOHO, DSCOVR)
      for (const [id, raw] of Object.entries(eph.lagrangeOrbits ?? {})) {
        const meta = KNOWN_MODELS[id];
        addEntry({
          id,
          name: meta?.name ?? id.toUpperCase(),
          category: 'telescope',
          parentBody: 'Earth',
          summary: meta?.summary ?? `Space observatory at Sun-Earth ${raw.point}.`,
          modelFile: meta?.file,
          realSizeMeters: raw.realSizeMeters ?? meta?.sizeM ?? 10,
          requiresRealScale: true,
          lagrange: {
            point: raw.point,
            haloSemiAxesKm: raw.haloSemiAxesKm,
            periodDays: raw.periodDays,
            sunShieldFacesSun: raw.sunShieldFacesSun,
          },
        });
      }

      // 3. Lunar & Mars Orbiter Fleets (from orbital_fleets.json)
      let phaseIdx = 0;
      for (const orb of fleets.moonOrbiters ?? []) {
        addEntry({
          id: orb.id,
          name: orb.name,
          category: 'orbiter',
          parentBody: 'Moon',
          agency: orb.agency,
          summary: orb.summary ?? `Lunar orbiter (${orb.agency ?? 'International'}).`,
          modelFile: orb.model,
          realSizeMeters: orb.realSizeMeters ?? 3.5,
          requiresRealScale: true,
          kepler: {
            semiMajorAxisKm: orb.semiMajorAxisKm,
            eccentricity: orb.eccentricity,
            inclinationDeg: orb.inclinationDeg,
            raanDeg: orb.raanDeg ?? phaseIdx * 42,
            argPeriDeg: orb.argPeriDeg ?? 270,
            periodMinutes: orb.periodMinutes,
            phaseOffsetRad: phaseIdx++ * 1.1,
          },
        });
      }

      for (const orb of fleets.marsOrbiters ?? []) {
        addEntry({
          id: orb.id,
          name: orb.name,
          category: 'orbiter',
          parentBody: 'Mars',
          agency: orb.agency,
          summary: orb.summary ?? `Mars orbiter (${orb.agency ?? 'International'}).`,
          modelFile: orb.model,
          realSizeMeters: orb.realSizeMeters ?? 5.0,
          requiresRealScale: true,
          kepler: {
            semiMajorAxisKm: orb.semiMajorAxisKm,
            eccentricity: orb.eccentricity,
            inclinationDeg: orb.inclinationDeg,
            raanDeg: orb.raanDeg ?? phaseIdx * 38,
            argPeriDeg: orb.argPeriDeg ?? 270,
            periodMinutes: orb.periodMinutes,
            phaseOffsetRad: phaseIdx++ * 0.95,
          },
        });
      }

      // 4. Additional Planetary Orbiters from ephemeris (TESS, MESSENGER, Magellan)
      for (const [id, raw] of Object.entries(eph.planetaryOrbiters ?? {})) {
        if (seenIds.has(id)) continue;
        const meta = KNOWN_MODELS[id];
        addEntry({
          id,
          name: meta?.name ?? id.toUpperCase(),
          category: meta?.cat ?? 'orbiter',
          parentBody: raw.parentBody,
          summary: meta?.summary ?? `Planetary orbiter around ${raw.parentBody}.`,
          modelFile: meta?.file,
          realSizeMeters: raw.realSizeMeters ?? meta?.sizeM ?? 4.0,
          requiresRealScale: true,
          kepler: {
            semiMajorAxisKm: raw.semiMajorAxisKm,
            eccentricity: raw.eccentricity,
            inclinationDeg: raw.inclinationDeg,
            raanDeg: phaseIdx * 55,
            argPeriDeg: 270,
            periodMinutes: raw.periodMinutes,
            phaseOffsetRad: phaseIdx++ * 1.3,
          },
        });
      }

      // 5. Historic & Active Surface Landers (Apollo 11, Apollo 17, Perseverance, Ingenuity, Viking 1)
      for (const [id, raw] of Object.entries(eph.surfaceLandmarks ?? {})) {
        addEntry({
          id,
          name: raw.name,
          category: 'lander',
          parentBody: raw.parentBody,
          summary: `Surface landmark on ${raw.parentBody} (${raw.latDeg.toFixed(2)}°N, ${raw.lonDeg.toFixed(2)}°E).`,
          modelFile: raw.model,
          realSizeMeters: raw.realSizeMeters ?? 5.0,
          requiresRealScale: false,
          surface: { latDeg: raw.latDeg, lonDeg: raw.lonDeg },
        });
      }

      // 6. Earth Launch Sites & NASA Deep Space Network (DSN) Stations
      for (const site of fleets.launchSites ?? []) {
        addEntry({
          id: `launch_${site.id}`,
          name: site.name,
          category: 'launchpad',
          parentBody: 'Earth',
          country: site.country,
          summary: `Orbital Spaceport (${site.country}) — ${formatSurfaceCoords(site.latDeg, site.lonDeg)}.`,
          realSizeMeters: 150,
          requiresRealScale: false,
          surface: { latDeg: site.latDeg, lonDeg: site.lonDeg },
        });
      }

      for (const dsn of fleets.dsnStations ?? []) {
        addEntry({
          id: `dsn_${dsn.id}`,
          name: dsn.name,
          category: 'dsn',
          parentBody: 'Earth',
          country: dsn.country,
          summary: `NASA Deep Space Network 70m Antenna Complex (${dsn.country}) — ${formatSurfaceCoords(dsn.latDeg, dsn.lonDeg)}.`,
          realSizeMeters: 70,
          requiresRealScale: false,
          surface: { latDeg: dsn.latDeg, lonDeg: dsn.lonDeg },
        });
      }

      this.loaded = true;
      window.dispatchEvent(new CustomEvent('whiterabbit:fleets-loaded'));
    } catch (err) {
      console.warn('[SpacecraftFleets] Failed to load catalogs:', err);
    } finally {
      this.loading = false;
    }
  }

  private ensureModelLoaded(entry: FleetObjectEntry): void {
    if (entry.modelLoaded || entry.modelLoading || !entry.modelFile) return;
    entry.modelLoading = true;
    const url = `${import.meta.env.BASE_URL}assets/models/${entry.modelFile}`;
    this.gltfLoader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        // Normalize GLB to unit diameter (radius ~0.5) so entry.mesh.scale controls physical size cleanly
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
        const normScale = 1.0 / maxDim;
        model.position.copy(center).multiplyScalar(-normScale);
        model.scale.setScalar(normScale);

        // Attach crisp 3D GLB model cleanly to anchor
        entry.mesh.add(model);
        entry.modelLoaded = true;
        entry.modelLoading = false;
      },
      undefined,
      () => {
        entry.modelLoading = false;
      }
    );
  }

  public focusEntry(
    entry: FleetObjectEntry,
    camera: THREE.Camera,
    controls: OriginAwareControls
  ): void {
    const parent = this.bodyLookup.get(entry.parentBody);
    if (!parent) return;

    this.ensureParentVisible(parent);
    if (!isSpacecraftVisibleForBody(entry.parentBody)) {
      setSpacecraftVisibleForBody(entry.parentBody, true);
    }
    if (!this.group.visible) {
      this.refreshGroupVisibility();
    }

    // 1. Surface sites without a 3D GLB model (Spaceports like Starbase Boca Chica, KSC, Baikonur,
    //    and NASA DSN antenna complexes): focus the parent planet and fly cleanly above (lat, lon)
    //    so the user gets a crisp orbital view of the exact site + glowing beacon ring (never underground!)
    if (entry.surface && !entry.modelFile) {
      this.highlightedSurfaceId = entry.id;
      this.update(config.date, camera, entry.id);
      focusOnObject(
        { mesh: parent.mesh, data: parent.data, type: parent.type },
        camera,
        controls
      );
      flyToSurfaceLatLon(
        parent.mesh,
        parent.radius,
        entry.surface.latDeg,
        entry.surface.lonDeg,
        entry.name,
        camera,
        controls,
        1.22
      );
      this.update(config.date, camera, entry.id);
      return;
    }

    this.highlightedSurfaceId = null;

    // 2. Orbital spacecraft needing 1:1 Realistic Scale: engage 1:1 scale BEFORE computing
    //    position & camera target distance so we never fly to a stale 500x offset!
    if (entry.requiresRealScale) {
      ensureAutoRealScale(entry.name);
    }

    this.ensureModelLoaded(entry);
    // Force-compute fresh position, orientation, scale & visibility even when currently far away
    this.update(config.date, camera, entry.id);
    entry.mesh.updateWorldMatrix(true, false);

    // 3. For 3D surface landers/rovers (Apollo 11, Perseverance, Ingenuity, Viking 1), compute an
    //    explicit outward oblique viewDirection (above the local horizon) so camera never goes underground!
    let viewDirection: THREE.Vector3 | undefined;
    if (entry.surface) {
      parent.mesh.updateWorldMatrix(true, false);
      parent.mesh.getWorldQuaternion(this.tmpQuat);
      const zenith = latLonToPlanetLocalUnit(
        entry.surface.latDeg,
        entry.surface.lonDeg,
        new THREE.Vector3()
      )
        .applyQuaternion(this.tmpQuat)
        .normalize();
      const north = new THREE.Vector3(0, 1, 0).applyQuaternion(this.tmpQuat).normalize();
      const tangent = new THREE.Vector3().crossVectors(north, zenith);
      if (tangent.lengthSq() < 1e-6) tangent.set(1, 0, 0);
      tangent.normalize();
      // 35° off zenith toward local horizon for dramatic 3D lander silhouette against terrain
      viewDirection = zenith.multiplyScalar(0.82).addScaledVector(tangent, 0.57).normalize();
    }

    // `isExoplanet: true` sets `currentScale = 1` in focusMode.ts, so `radius` MUST be in direct
    // scene units (never divide by `config.planetScale`, which blew up 1:1 spacecraft distances by ~5,500x!).
    const visualRadius = Math.max(entry.mesh.scale.x * 0.65, 2e-7);
    const focusable: FocusableObject = {
      mesh: entry.mesh,
      data: {
        name: entry.name,
        radius: visualRadius,
        requiresRealScale: entry.requiresRealScale,
        isExoplanet: true, // Prevents TextureManager from fetching planet textures for spacecraft
      } as unknown as CelestialBodyData,
      type: 'planet',
    };
    focusOnObject(focusable, camera, controls, 0.35, viewDirection);
  }

  private computeKeplerPosAtE(
    k: NonNullable<FleetObjectEntry['kepler']>,
    E: number,
    parentPos: THREE.Vector3,
    parentVisualR: number,
    parentRealKm: number,
    out: THREE.Vector3
  ): void {
    const aRatio = Math.max(1.06, k.semiMajorAxisKm / parentRealKm);
    const xOrb = aRatio * (Math.cos(E) - k.eccentricity);
    const yOrb = aRatio * Math.sqrt(Math.max(0, 1 - k.eccentricity * k.eccentricity)) * Math.sin(E);

    const inc = k.inclinationDeg * DEG2RAD;
    const om = k.raanDeg * DEG2RAD;
    const w = k.argPeriDeg * DEG2RAD;
    const cosO = Math.cos(om),
      sinO = Math.sin(om);
    const cosW = Math.cos(w),
      sinW = Math.sin(w);
    const cosI = Math.cos(inc),
      sinI = Math.sin(inc);

    const lx =
      (cosO * cosW - sinO * sinW * cosI) * xOrb + (-cosO * sinW - sinO * cosW * cosI) * yOrb;
    const ly =
      (sinO * cosW + cosO * sinW * cosI) * xOrb + (-sinO * sinW + cosO * cosW * cosI) * yOrb;
    const lz = sinW * sinI * xOrb + cosW * sinI * yOrb;

    out.set(
      parentPos.x + lx * parentVisualR,
      parentPos.y + lz * parentVisualR,
      parentPos.z - ly * parentVisualR
    );
  }

  private computeOrbitalPos(
    e: FleetObjectEntry,
    sampleMs: number,
    parentPos: THREE.Vector3,
    parentVisualR: number,
    parentRealKm: number,
    out: THREE.Vector3
  ): boolean {
    if (e.tle) {
      propagateTleInEarthRadii(e.tle, sampleMs, this.tmpVec);
      const obliq = -23.439 * DEG2RAD;
      const c = Math.cos(obliq);
      const s = Math.sin(obliq);
      const rx = this.tmpVec.x * c - this.tmpVec.y * s;
      const ry = this.tmpVec.x * s + this.tmpVec.y * c;
      out.set(
        parentPos.x + rx * parentVisualR,
        parentPos.y + ry * parentVisualR,
        parentPos.z + this.tmpVec.z * parentVisualR
      );
      return true;
    }

    if (e.lagrange) {
      this.tmpVec.subVectors(parentPos, this.sun.position);
      const rSE = this.tmpVec.length();
      if (rSE <= 1e-6) return false;
      this.tmpVec.divideScalar(rSE);
      const lDistScene = 1_500_000 * KM_TO_SCENE;
      const sign = e.lagrange.point === 'L2' ? 1 : -1;
      const phase = ((sampleMs / 86400000) / Math.max(e.lagrange.periodDays, 1)) * Math.PI * 2;
      const sideX = -this.tmpVec.z;
      const sideZ = this.tmpVec.x;
      const sideLen = Math.hypot(sideX, sideZ) || 1;
      const [ax, ay, az] = e.lagrange.haloSemiAxesKm;
      out.set(
        parentPos.x +
          this.tmpVec.x * (sign * lDistScene + Math.cos(phase) * ax * KM_TO_SCENE) +
          (sideX / sideLen) * Math.sin(phase) * ay * KM_TO_SCENE,
        parentPos.y +
          this.tmpVec.y * (sign * lDistScene + Math.cos(phase) * ax * KM_TO_SCENE) +
          Math.sin(phase) * az * KM_TO_SCENE,
        parentPos.z +
          this.tmpVec.z * (sign * lDistScene + Math.cos(phase) * ax * KM_TO_SCENE) +
          (sideZ / sideLen) * Math.sin(phase) * ay * KM_TO_SCENE
      );
      return true;
    }

    if (e.kepler) {
      const k = e.kepler;
      const n = (2 * Math.PI) / (Math.max(k.periodMinutes, 1) * 60);
      const M = sampleMs * 0.001 * n + k.phaseOffsetRad;
      const E = solveKeplerEccentricAnomaly(M, k.eccentricity);
      this.computeKeplerPosAtE(k, E, parentPos, parentVisualR, parentRealKm, out);
      return true;
    }

    return false;
  }

  public update(date: Date, camera: THREE.Camera, forceEntryId?: string): void {
    if (!this.group.visible || !this.loaded) return;

    const dateMs = date.getTime();
    const focused = getFocusedObject();
    const camPos = camera.position;
    const showTrails = config.showSpacecraftTrails;

    // Ensure group world matrix is current so Moon / planet world positions & quaternions
    // convert cleanly into this.group local space (zero double-rotation from Ecliptic tilt!)
    this.group.updateWorldMatrix(true, false);
    this.group.getWorldQuaternion(this.tmpInvGroupQuat).invert();

    // Sync Earth-centered live horizon footprint group (1.0 unit = Earth visual radius)
    const earthParent = this.bodyLookup.get('Earth');
    if (earthParent && earthParent.mesh.visible) {
      earthParent.mesh.updateWorldMatrix(true, false);
      earthParent.mesh.getWorldPosition(this.tmpVec2);
      this.tmpLocalParent.copy(this.tmpVec2);
      this.group.worldToLocal(this.tmpLocalParent);
      this.earthFootprintsGroup.position.copy(this.tmpLocalParent);
      this.earthFootprintsGroup.scale.setScalar(earthParent.radius * config.planetScale);
      this.earthFootprintsGroup.visible = true;
    } else {
      this.earthFootprintsGroup.visible = false;
    }
    const footprintTimeSec = performance.now() * 0.001;

    for (let i = 0; i < this.entries.length; i++) {
      const e = this.entries[i];
      const parent = this.bodyLookup.get(e.parentBody);
      const isForced = forceEntryId !== undefined && e.id === forceEntryId;
      const isFocusedEntry = isForced || Boolean(focused && focused.mesh === e.mesh);
      const bodyEnabled = isSpacecraftVisibleForBody(e.parentBody);
      if (!parent || !parent.mesh.visible || (!bodyEnabled && !isFocusedEntry)) {
        e.mesh.visible = false;
        if (e.trailLine) e.trailLine.visible = false;
        if (e.footprint) e.footprint.group.visible = false;
        continue;
      }

      const parentVisualR = parent.radius * config.planetScale;
      const parentRealKm = BODY_MEAN_RADIUS_KM[e.parentBody] ?? 6371.0;

      // On-demand visibility check first to skip trail math for far-away bodies
      parent.mesh.updateWorldMatrix(true, false);
      const parentWorldPos = this.tmpVec2;
      parent.mesh.getWorldPosition(parentWorldPos);
      const camToParent = camPos.distanceTo(parentWorldPos);
      const isHighlightedSite =
        this.highlightedSurfaceId === e.id && Boolean(focused && focused.mesh === parent.mesh);
      const isFocused = isFocusedEntry;
      const isNearParent = e.surface
        ? camToParent < parentVisualR * 4.2
        : e.lagrange
          ? camToParent < AU_TO_SCENE * 0.45
          : camToParent < parentVisualR * 18;

      e.mesh.visible = isFocused || isHighlightedSite || isNearParent;
      if (!e.mesh.visible) {
        if (e.trailLine) e.trailLine.visible = false;
        if (e.footprint) e.footprint.group.visible = false;
        continue;
      }

      // Convert parent world position into this.group local frame (handles BOTH planets and moons!)
      this.tmpLocalParent.copy(parentWorldPos);
      this.group.worldToLocal(this.tmpLocalParent);

      // Compute live position in universeGroup frame
      if (e.surface) {
        parent.mesh.getWorldQuaternion(this.tmpQuat);
        // Convert parent world quaternion to this.group local orientation (no double Ecliptic tilt!)
        this.tmpQuat.premultiply(this.tmpInvGroupQuat);
        latLonToPlanetLocalUnit(e.surface.latDeg, e.surface.lonDeg, this.tmpVec);
        this.tmpVec.applyQuaternion(this.tmpQuat).normalize();
        // Float Earth surface beacons slightly above the 3D cloud deck from orbit,
        // and settle smoothly onto the coastline when zoomed in close (clouds faded)
        let surfaceAltitudeMult = 1.003;
        if (e.parentBody === 'Earth' && !e.modelFile) {
          const tCloud = THREE.MathUtils.clamp(
            (camToParent / Math.max(parentVisualR, 1e-12) - 1.12) / 0.33,
            0,
            1
          );
          surfaceAltitudeMult = 1.0012 + tCloud * (1.0085 - 1.0012);
        }
        e.mesh.position
          .copy(this.tmpLocalParent)
          .addScaledVector(this.tmpVec, parentVisualR * surfaceAltitudeMult);
        e.mesh.quaternion.setFromUnitVectors(_UP_AXIS, this.tmpVec);
      } else {
        this.computeOrbitalPos(
          e,
          dateMs,
          this.tmpLocalParent,
          parentVisualR,
          parentRealKm,
          e.mesh.position
        );
        if (e.lagrange?.sunShieldFacesSun) {
          e.mesh.lookAt(this.sun.position);
        }
      }

      // Scale spacecraft cleanly: real physical meters up close, or crisp delicate pinpoint from orbit.
      // For surface site reticles without a 3D GLB model, also cap screen-space radius so zooming in
      // keeps the ring sleek (~13 px, ~20 px highlighted) instead of bloating across the screen.
      const physScaleScene = Math.max(
        ((e.realSizeMeters * 0.001) / parentRealKm) * parentVisualR,
        parentVisualR * 0.00012
      );
      let markerScale: number;
      if (isFocused) {
        markerScale = Math.max(physScaleScene, 1e-6);
      } else if (e.surface && !e.modelFile) {
        this.tmpTrailPt.copy(e.mesh.position);
        this.group.localToWorld(this.tmpTrailPt);
        const distToEntry = camPos.distanceTo(this.tmpTrailPt);
        const fovDeg = camera instanceof THREE.PerspectiveCamera ? camera.fov : 45;
        const vpH = Math.max(window.innerHeight || 900, 1);
        const pxToWorld = (2 * distToEntry * Math.tan(fovDeg * 0.5 * DEG2RAD)) / vpH;
        const targetScreenPx = isHighlightedSite ? 20 : 13;
        const maxWorldByScreen = targetScreenPx * pxToWorld;
        const baseOrbitalCap = parentVisualR * (isHighlightedSite ? 0.012 : 0.0058);
        markerScale = Math.max(physScaleScene, Math.min(baseOrbitalCap, maxWorldByScreen));
      } else {
        const minOrbital = Math.max(physScaleScene, parentVisualR * 0.0025);
        markerScale = isHighlightedSite
          ? Math.max(minOrbital, parentVisualR * 0.014)
          : e.surface
            ? Math.max(minOrbital, parentVisualR * 0.0065)
            : Math.max(minOrbital, parentVisualR * 0.0068);
      }
      e.mesh.scale.setScalar(markerScale);

      // Hide glowing beacon sprite once the real 3D GLB model is focused up close
      if (e.beaconSprite) {
        e.beaconSprite.visible = !(e.modelLoaded && isFocused);
      }

      // Update short fading orbital trail behind orbital spacecraft (dirty-checked to avoid redundant 96-seg uploads!)
      if (e.trailLine) {
        if (!showTrails) {
          e.trailLine.visible = false;
        } else {
          const ud = e.trailLine.userData;
          const periodMs = e.kepler
            ? Math.max(e.kepler.periodMinutes, 1) * 60_000
            : e.tle
              ? ((2 * Math.PI) / e.tle.meanMotionRadPerSec) * 1000
              : e.lagrange
                ? Math.max(e.lagrange.periodDays, 1) * 86_400_000
                : 0;
          const minDateStepMs = Math.max(250, periodMs * 0.0005);
          const needsRebuild =
            !e.trailLine.visible ||
            ud.lastScale !== parentVisualR ||
            Math.abs((ud.lastDateMs ?? Number.NaN) - dateMs) >= minDateStepMs ||
            Math.abs((ud.lastPx ?? Number.NaN) - this.tmpLocalParent.x) > parentVisualR * 1e-4 ||
            Math.abs((ud.lastPy ?? Number.NaN) - this.tmpLocalParent.y) > parentVisualR * 1e-4 ||
            Math.abs((ud.lastPz ?? Number.NaN) - this.tmpLocalParent.z) > parentVisualR * 1e-4;

          if (!needsRebuild) {
            // Trail geometry is still accurate to sub-pixel precision — skip 96-segment trig & GPU upload
          } else if (e.kepler) {
            const k = e.kepler;
            const n = (2 * Math.PI) / (Math.max(k.periodMinutes, 1) * 60);
            const MNow = dateMs * 0.001 * n + k.phaseOffsetRad;
            const ENow = solveKeplerEccentricAnomaly(MNow, k.eccentricity);
            const dESpan = 1.12;
            const posAttr = e.trailLine.geometry.getAttribute('position') as THREE.BufferAttribute;
            const arr = posAttr.array as Float32Array;
            for (let s = 0; s <= FLEET_TRAIL_SEGMENTS; s++) {
              const ESample = ENow - (s / FLEET_TRAIL_SEGMENTS) * dESpan;
              this.computeKeplerPosAtE(
                k,
                ESample,
                this.tmpLocalParent,
                parentVisualR,
                parentRealKm,
                this.tmpTrailPt
              );
              arr[s * 3] = this.tmpTrailPt.x;
              arr[s * 3 + 1] = this.tmpTrailPt.y;
              arr[s * 3 + 2] = this.tmpTrailPt.z;
            }
            posAttr.needsUpdate = true;
            e.trailLine.visible = true;
            ud.lastDateMs = dateMs;
            ud.lastScale = parentVisualR;
            ud.lastPx = this.tmpLocalParent.x;
            ud.lastPy = this.tmpLocalParent.y;
            ud.lastPz = this.tmpLocalParent.z;
          } else if (periodMs > 0) {
            const trailSpanMs = periodMs * (e.lagrange ? 0.18 : 0.16);
            const posAttr = e.trailLine.geometry.getAttribute('position') as THREE.BufferAttribute;
            const arr = posAttr.array as Float32Array;
            for (let s = 0; s <= FLEET_TRAIL_SEGMENTS; s++) {
              const tSample = dateMs - (s / FLEET_TRAIL_SEGMENTS) * trailSpanMs;
              this.computeOrbitalPos(
                e,
                tSample,
                this.tmpLocalParent,
                parentVisualR,
                parentRealKm,
                this.tmpTrailPt
              );
              arr[s * 3] = this.tmpTrailPt.x;
              arr[s * 3 + 1] = this.tmpTrailPt.y;
              arr[s * 3 + 2] = this.tmpTrailPt.z;
            }
            posAttr.needsUpdate = true;
            e.trailLine.visible = true;
            ud.lastDateMs = dateMs;
            ud.lastScale = parentVisualR;
            ud.lastPx = this.tmpLocalParent.x;
            ud.lastPy = this.tmpLocalParent.y;
            ud.lastPz = this.tmpLocalParent.z;
          } else {
            e.trailLine.visible = false;
          }
        }
      }

      // Live 3D Earth-surface horizon visibility footprint for ISS, Tiangong & Hubble
      if (e.footprint) {
        const showFootprint =
          this.earthFootprintsGroup.visible &&
          (isFocused || (camToParent > parentVisualR * 1.15 && camToParent < parentVisualR * 11.0));
        e.footprint.group.visible = showFootprint;
        if (showFootprint && parentVisualR > 1e-12) {
          this.tmpFootprintUnit
            .copy(e.mesh.position)
            .sub(this.tmpLocalParent)
            .divideScalar(parentVisualR);
          e.footprint.setOpacity(isFocused ? 0.85 : 0.46);
          e.footprint.update(this.tmpFootprintUnit, footprintTimeSec);
        }
      }

      // Lazily fetch 3D Draco-GLB model only when focused or very close
      if (e.modelFile && !e.modelLoaded && !e.modelLoading) {
        if (isFocused || camToParent < parentVisualR * 3.5) {
          this.ensureModelLoaded(e);
        }
      }
    }
  }
}
