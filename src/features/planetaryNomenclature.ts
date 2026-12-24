/**
 * @file planetaryNomenclature.ts
 * @description LOD-driven 3D surface labels for 1,495 official USGS/IAU planetary features
 * across all 19 solid S2 worlds (Moon, Mars, Mercury, Venus, Ceres, Vesta, Phobos, Galilean
 * & Saturnian moons, Pluto, Charon).
 *
 * Uses a fixed pool of GPU-composited DOM pills with horizon occlusion, screen-space
 * anti-overlap decluttering, and diameter-based LOD reveal so it adds ~0.05 ms/frame.
 */
import * as THREE from 'three';
import { config } from '../config';
import { isCutawayActiveForBody } from './planetaryCutaways';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { cancelFocusAnimation, focusOnObject, getFocusedObject, showFocusNotification } from './focusMode';

export interface SurfaceFeature {
  n: string; // Official IAU name
  t: string; // Feature type (Crater, Mons, Mare, Vallis, Planitia, ...)
  lat: number; // Degrees North
  lon: number; // Degrees East
  d: number; // Diameter in km
}

interface NomenclatureDataset {
  totalFeatures: number;
  bodies: Record<string, SurfaceFeature[]>;
}

const MAX_POOL_LABELS = 28;
const BODY_KEY_ALIASES: Record<string, string> = {
  earth: 'earth',
  moon: 'moon',
  mars: 'mars',
  mercury: 'mercury',
  venus: 'venus',
  ceres: 'ceres',
  vesta: 'vesta',
  phobos: 'phobos',
  io: 'io',
  europa: 'europa',
  ganymede: 'ganymede',
  callisto: 'callisto',
  mimas: 'mimas',
  enceladus: 'enceladus',
  tethys: 'tethys',
  dione: 'dione',
  rhea: 'rhea',
  iapetus: 'iapetus',
  pluto: 'pluto',
  charon: 'charon',
};

/**
 * Converts planetographic (latDeg North, lonDeg East) to Y-up GLTF planet-local unit vector
 * matching S2HeightmapMaterial (`lon = atan2(-z, x)`, `lat = asin(y)`).
 */
export function latLonToPlanetLocalUnit(
  latDeg: number,
  lonDeg: number,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return out.set(cosLat * Math.cos(lon), Math.sin(lat), -cosLat * Math.sin(lon));
}

interface PrecomputedFeature extends SurfaceFeature {
  localUnit: THREE.Vector3;
}

let cachedDataset: NomenclatureDataset | null = null;
let loadPromise: Promise<NomenclatureDataset | null> | null = null;
const bodyLabelOverrides = new Map<string, boolean>();

export function hasSurfaceLabelsForBody(bodyName: string): boolean {
  return Boolean(BODY_KEY_ALIASES[bodyName.trim().toLowerCase()]);
}

export function isSurfaceLabelsVisibleForBody(bodyName: string): boolean {
  const key = BODY_KEY_ALIASES[bodyName.trim().toLowerCase()];
  if (!key) return false;
  const override = bodyLabelOverrides.get(key);
  return override !== undefined ? override : config.showNomenclature;
}

export function setSurfaceLabelsVisibleForBody(bodyName: string, visible: boolean): void {
  const key = BODY_KEY_ALIASES[bodyName.trim().toLowerCase()];
  if (!key) return;
  bodyLabelOverrides.set(key, visible);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
  }
}

export function snapshotSurfaceLabelOverrides(): Record<string, boolean> {
  return Object.fromEntries(bodyLabelOverrides);
}

export function restoreSurfaceLabelOverrides(values: Record<string, boolean>): void {
  bodyLabelOverrides.clear();
  for (const [key, visible] of Object.entries(values)) {
    if (typeof visible === 'boolean' && hasSurfaceLabelsForBody(key)) bodyLabelOverrides.set(key, visible);
  }
}

export function clearSurfaceLabelOverrides(): void {
  bodyLabelOverrides.clear();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
  }
}

export function getActiveSurfaceLabelBodies(): string[] {
  const out = new Set<string>();
  const uniqueCanonical = new Set<string>(Object.values(BODY_KEY_ALIASES));
  for (const key of uniqueCanonical) {
    const ov = bodyLabelOverrides.get(key);
    const active = ov !== undefined ? ov : config.showNomenclature;
    if (active) out.add(key);
  }
  return Array.from(out).sort();
}

const ICONIC_SURFACE_EXTRAS: Record<string, SurfaceFeature[]> = {
  moon: [
    { n: 'Tycho', t: 'Crater', lat: -43.31, lon: -11.36, d: 85.3 },
    { n: 'Copernicus', t: 'Crater', lat: 9.62, lon: -20.08, d: 93.0 },
    { n: 'Shackleton', t: 'Crater', lat: -89.67, lon: 129.78, d: 20.9 },
    { n: 'Aristarchus', t: 'Crater', lat: 23.73, lon: -47.49, d: 40.0 },
    { n: 'Tranquility Base (Apollo 11)', t: 'Landing Site', lat: 0.674, lon: 23.473, d: 1.0 },
  ],
  mars: [
    { n: 'Jezero', t: 'Crater', lat: 18.38, lon: 77.58, d: 45.0 },
    { n: 'Gale', t: 'Crater', lat: -5.4, lon: 137.8, d: 154.0 },
  ],
};

export async function loadNomenclatureDataset(): Promise<NomenclatureDataset | null> {
  if (cachedDataset) return cachedDataset;
  if (loadPromise) return loadPromise;

  loadPromise = fetch(`${import.meta.env.BASE_URL}assets/data/planetary_nomenclature.json`)
    .then((r) => (r.ok ? (r.json() as Promise<NomenclatureDataset>) : null))
    .then((data) => {
      if (data?.bodies) {
        for (const [bodyKey, extras] of Object.entries(ICONIC_SURFACE_EXTRAS)) {
          const list = data.bodies[bodyKey] ?? [];
          const existing = new Set(list.map((f) => f.n.toLowerCase()));
          for (const ex of extras) {
            if (!existing.has(ex.n.toLowerCase())) {
              list.push(ex);
            }
          }
          data.bodies[bodyKey] = list;
        }
      }
      cachedDataset = data;
      return data;
    })
    .catch(() => null);

  return loadPromise;
}

export class PlanetaryNomenclatureController {
  private container: HTMLDivElement;
  private pool: HTMLDivElement[] = [];
  private bodyFeatures = new Map<string, PrecomputedFeature[]>();
  private loaded = false;
  private loading = false;
  private planets: PlanetWrapper[];
  private controls: OriginAwareControls | null = null;

  // Scratch vectors
  private readonly tmpBodyPos = new THREE.Vector3();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpWorldPt = new THREE.Vector3();
  private readonly tmpWorldNormal = new THREE.Vector3();
  private readonly tmpToCam = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpProj = new THREE.Vector3();

  constructor(planets: PlanetWrapper[], controls?: OriginAwareControls) {
    this.planets = planets;
    this.controls = controls ?? null;

    this.container = document.createElement('div');
    this.container.className = 'nomenclature-overlay';
    document.body.appendChild(this.container);

    for (let i = 0; i < MAX_POOL_LABELS; i++) {
      const el = document.createElement('div');
      el.className = 'nomenclature-label';
      el.style.display = 'none';
      this.container.appendChild(el);
      this.pool.push(el);
    }
  }

  private ensureLoaded(): void {
    if (this.loaded || this.loading) return;
    this.loading = true;
    void loadNomenclatureDataset().then((data) => {
      this.loading = false;
      if (!data?.bodies) return;
      for (const [bodyKey, list] of Object.entries(data.bodies)) {
        // Sort largest diameter first so major landmarks win anti-overlap priority
        const sorted = [...list].sort((a, b) => (b.d || 0) - (a.d || 0));
        const pre: PrecomputedFeature[] = sorted.map((f) => ({
          ...f,
          localUnit: latLonToPlanetLocalUnit(f.lat, f.lon, new THREE.Vector3()),
        }));
        this.bodyFeatures.set(bodyKey.toLowerCase(), pre);
      }
      this.loaded = true;
    });
  }

  private hideAll(): void {
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].style.display !== 'none') {
        this.pool[i].style.display = 'none';
      }
    }
  }

  private resolveTargetMesh(): { key: string; mesh: THREE.Object3D; radius: number } | null {
    const focused = getFocusedObject();
    if (focused && (focused.type === 'planet' || focused.type === 'moon')) {
      const name = ((focused.data as { name?: string }).name || '').toLowerCase();
      const key = BODY_KEY_ALIASES[name];
      if (key) {
        const radius = (focused.data as { radius?: number }).radius || 1;
        return { key, mesh: focused.mesh, radius };
      }
    }
    return null;
  }

  update(camera: THREE.Camera): void {
    if (document.body.classList.contains('cinema-mode')) {
      this.hideAll();
      return;
    }

    const target = this.resolveTargetMesh();
    if (!target || !isSurfaceLabelsVisibleForBody(target.key)) {
      this.hideAll();
      return;
    }

    target.mesh.updateWorldMatrix(true, false);
    this.tmpBodyPos.setFromMatrixPosition(target.mesh.matrixWorld);
    this.tmpScale.setFromMatrixScale(target.mesh.matrixWorld);
    const visualRadius = target.radius * Math.max(this.tmpScale.x, 1e-12);
    const camDist = camera.position.distanceTo(this.tmpBodyPos);
    const distInRadii = camDist / Math.max(visualRadius, 1e-12);

    // Only activate when reasonably close (< 5.2 radii) so solar system overview stays spotless
    if (distInRadii > 5.2) {
      this.hideAll();
      return;
    }

    this.ensureLoaded();
    if (!this.loaded) return;

    const features = this.bodyFeatures.get(target.key);
    if (!features || features.length === 0) {
      this.hideAll();
      return;
    }

    target.mesh.getWorldQuaternion(this.tmpQuat);
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Altitude-based LOD: from far away show top landmarks; closer reveals smaller craters
    const maxVisible =
      distInRadii > 3.2 ? 10 : distInRadii > 2.0 ? 16 : distInRadii > 1.35 ? 22 : MAX_POOL_LABELS;
    const minSpacingPx = distInRadii > 2.5 ? 92 : 74;
    const placed: Array<{ x: number; y: number }> = [];
    let used = 0;

    // Distance fade so labels materialize smoothly as you approach 5.2R -> 4.0R
    const globalAlpha = Math.max(0, Math.min(1, (5.2 - distInRadii) / 1.2));

    for (let i = 0; i < features.length && used < maxVisible; i++) {
      const f = features[i];

      // Skip surface landmarks floating inside the removed 1/8 interior cutaway octant
      if (
        isCutawayActiveForBody(target.key) &&
        f.localUnit.x > 0 &&
        f.localUnit.y > 0 &&
        f.localUnit.z > 0
      ) {
        continue;
      }

      // World-space outward normal & surface point (slightly above surface to avoid clipping)
      this.tmpWorldNormal.copy(f.localUnit).applyQuaternion(this.tmpQuat).normalize();
      this.tmpWorldPt
        .copy(this.tmpBodyPos)
        .addScaledVector(this.tmpWorldNormal, visualRadius * 1.004);

      // Horizon occlusion check: feature must face the camera cleanly
      this.tmpToCam.subVectors(camera.position, this.tmpWorldPt);
      const featDist = this.tmpToCam.length();
      if (featDist < 1e-12) continue;
      const facing = this.tmpWorldNormal.dot(this.tmpToCam) / featDist;
      if (facing < 0.16) continue;

      // Project to screen
      this.tmpProj.copy(this.tmpWorldPt).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;
      const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
      if (sx < 40 || sx > w - 40 || sy < 44 || sy > h - 74) continue;

      // Screen-space anti-overlap decluttering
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
      const opacity = globalAlpha * Math.min(1, (facing - 0.16) / 0.25);
      el.style.display = 'flex';
      el.style.opacity = opacity.toFixed(2);
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;

      const labelKey = `${target.key}:${f.n}`;
      if (el.dataset.key !== labelKey) {
        el.dataset.key = labelKey;
        const typeTag = f.t && f.t !== 'Crater' ? ` · ${f.t}` : '';
        el.innerHTML = `<span class="nomenclature-dot"></span><span class="nomenclature-text">${f.n}<span class="nomenclature-type">${typeTag}</span></span>`;
        el.onclick = (ev) => {
          ev.stopPropagation();
          if (this.controls) {
            flyToSurfaceLatLon(target.mesh, target.radius, f.lat, f.lon, f.n, camera, this.controls);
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

  getPlanets(): PlanetWrapper[] {
    return this.planets;
  }
}

/**
 * Smoothly positions the camera directly above a specific (latDeg, lonDeg) landmark on a body.
 */
export function flyToSurfaceLatLon(
  mesh: THREE.Object3D,
  bodyRadius: number,
  latDeg: number,
  lonDeg: number,
  label: string,
  camera: THREE.Camera,
  controls: OriginAwareControls,
  altitudeMult: number = 1.45
): void {
  mesh.updateWorldMatrix(true, false);
  const scale = new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld);
  const visualRadius = bodyRadius * Math.max(scale.x, 1e-12);
  const quat = new THREE.Quaternion();
  mesh.getWorldQuaternion(quat);

  const scenePos = new THREE.Vector3();
  mesh.getWorldPosition(scenePos);
  const center = controls.localToWorld ? controls.localToWorld(scenePos) : scenePos;

  const safeLat = Number.isFinite(latDeg) ? latDeg : 0;
  const safeLon = Number.isFinite(lonDeg) ? lonDeg : 0;
  const safeAltMult = Number.isFinite(altitudeMult) && altitudeMult > 1.0001 ? altitudeMult : 1.45;

  const dirWorld = latLonToPlanetLocalUnit(safeLat, safeLon).applyQuaternion(quat).normalize();
  const northWorld = new THREE.Vector3(0, 1, 0).applyQuaternion(quat).normalize();

  const camPos = center.clone().addScaledVector(dirWorld, visualRadius * safeAltMult);
  if (!Number.isFinite(camPos.x) || !Number.isFinite(camPos.y) || !Number.isFinite(camPos.z)) {
    return;
  }
  const fwd = dirWorld.clone().negate();
  const right = new THREE.Vector3().crossVectors(fwd, northWorld);
  if (right.lengthSq() < 1e-8) right.set(1, 0, 0);
  right.normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const m = new THREE.Matrix4().makeBasis(right, up, fwd.clone().negate());
  const camQuat = new THREE.Quaternion().setFromRotationMatrix(m).normalize();

  cancelFocusAnimation(controls);
  controls.resetMomentum?.();
  if (controls.setVirtualPose) {
    controls.setVirtualPose(camPos, camQuat, center, up);
  } else {
    controls.setVirtualTarget?.(center);
    controls.setVirtualPosition?.(camPos);
  }
  showFocusNotification(`${label} (${latDeg.toFixed(1)}°, ${lonDeg.toFixed(1)}°)`);
  void camera;
}

/**
 * Helper to focus a body by name and jump directly over an IAU surface feature.
 */
export function focusAndFlyToFeature(
  bodyName: string,
  feature: SurfaceFeature,
  planets: PlanetWrapper[],
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  const low = bodyName.toLowerCase();
  for (const p of planets) {
    if (p.data.name.toLowerCase() === low) {
      if (p.data.type === 'dwarf') {
        p.mesh.visible = true;
        config.showDwarfPlanets = true;
      }
      focusOnObject({ mesh: p.mesh, data: p.data, type: 'planet' }, camera, controls);
      flyToSurfaceLatLon(p.mesh, p.data.radius || 1, feature.lat, feature.lon, feature.n, camera, controls);
      return;
    }
    for (const m of p.moons ?? []) {
      if (m.data.name.toLowerCase() === low) {
        m.mesh.visible = true;
        if (m.mesh.parent) m.mesh.parent.visible = true;
        const cat = (m.data as { category?: string })?.category;
        if (cat === 'major') config.showMajorMoons = true;
        else if (cat === 'small') config.showSmallMoons = true;
        else config.showLargestMoons = true;
        focusOnObject({ mesh: m.mesh, data: m.data, type: 'moon' }, camera, controls);
        flyToSurfaceLatLon(m.mesh, m.data.radius || 0.27, feature.lat, feature.lon, feature.n, camera, controls);
        return;
      }
    }
  }
}
