/**
 * @file planetaryGraticule.ts
 * @description Universal 3D Planetographic Latitude/Longitude Coordinate Graticule for every
 * celestial body (Sun, all 8 planets, dwarf planets, and all moons).
 *
 * Architecture:
 * - Pure WebGPU + TSL procedural analytical `fwidth()` anti-aliased sphere shell (1 shared unit
 *   SphereGeometry, 1 draw call per active body, 0 GPU/CPU cost when inactive).
 * - Seam-free across ±180° antimeridian and poles via 3D `length(p.fwidth())` angular footprint.
 * - Adaptive zoom LOD directly in the shader:
 *     - Always visible: Equator (0° cyan), Prime Meridian (0° warm gold), and 30° major grid
 *     - Medium zoom: 15° intermediate parallels & meridians fade in smoothly
 *     - Close approach: 5° fine cartographic sub-grid fades in smoothly
 * - Automatically inherits each body's axial tilt, live axial rotation, oblateness, and `planetScale`.
 * - Respects 1/8 planetary cutaways cleanly (`uCutaway` octant discard).
 * - Horizon-occluded degree pills (latitude along nearest 30° meridian + equator longitudes + poles)
 *   for the focused body when its grid is active.
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  asin,
  atan,
  clamp,
  Discard,
  dot,
  float,
  Fn,
  fract,
  If,
  length,
  max,
  mix,
  normalView,
  normalize,
  positionLocal,
  positionViewDirection,
  pow,
  smoothstep,
  sqrt,
  uniform,
  vec3,
  vec4,
} from 'three/tsl';
import { config } from '../config';
import type { TslNode } from '../materials/tsl/commonNodes';
import type { PlanetWrapper } from '../types';
import { getFocusedObject } from './focusMode';
import { isCutawayActiveForBody } from './planetaryCutaways';
import { latLonToPlanetLocalUnit } from './planetaryNomenclature';

const RAD_TO_DEG = 180 / Math.PI;
const GRATICULE_RADIUS_FACTOR = 1.0076; // Clears Earth's 3D clouds (1.0032) & Mars Olympus Mons (1.0063)
const MAX_LABEL_POOL = 18;

const bodyGridOverrides = new Map<string, boolean>();
const registeredGraticuleBodies = new Set<string>();

function canonicalKey(bodyName: string): string {
  return bodyName.trim().toLowerCase();
}

export function hasGraticuleForBody(bodyName: string): boolean {
  const key = canonicalKey(bodyName);
  return key.length > 0 && registeredGraticuleBodies.has(key);
}

export function isGraticuleVisibleForBody(bodyName: string): boolean {
  const key = canonicalKey(bodyName);
  if (!key) return false;
  const ov = bodyGridOverrides.get(key);
  return ov !== undefined ? ov : config.showLatLonGrid;
}

export function setGraticuleVisibleForBody(bodyName: string, visible: boolean): void {
  const key = canonicalKey(bodyName);
  if (!key) return;
  bodyGridOverrides.set(key, visible);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
  }
}

export function snapshotGraticuleOverrides(): Record<string, boolean> {
  return Object.fromEntries(bodyGridOverrides);
}

// The caller emits display-sync after restoring the global grid flag as well.
export function restoreGraticuleOverrides(values: Record<string, boolean>): void {
  bodyGridOverrides.clear();
  for (const [name, visible] of Object.entries(values)) {
    if (typeof visible === 'boolean') bodyGridOverrides.set(canonicalKey(name), visible);
  }
}

export function clearGraticuleOverrides(): void {
  bodyGridOverrides.clear();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
  }
}

export function getActiveGraticuleBodies(allNames: readonly string[]): string[] {
  const out: string[] = [];
  for (const name of allNames) {
    if (isGraticuleVisibleForBody(name)) out.push(name);
  }
  return out;
}

interface GraticuleBodyEntry {
  name: string;
  key: string;
  parentMesh: THREE.Object3D;
  baseRadius: number;
  shellMesh: THREE.Mesh | null;
  cutawayUniform: { value: number } | null;
}

interface GraticuleMaterialPack {
  material: MeshBasicNodeMaterial;
  uCutaway: { value: number };
}

function createGraticuleMaterial(): GraticuleMaterialPack {
  const uCutaway = uniform(0.0);

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
    toneMapped: false,
  });

  mat.colorNode = Fn(() => {
    const p = normalize(positionLocal);

    // Respect 1/8 planetary cutaway octant (x > 0, y > 0, z > 0) cleanly
    If(
      uCutaway
        .greaterThan(0.5)
        .and(p.x.greaterThan(0.0))
        .and(p.y.greaterThan(0.0))
        .and(p.z.greaterThan(0.0)),
      () => {
        Discard();
      }
    );

    // Exact Y-up planetographic coordinates matching S2HeightmapMaterial & planetaryNomenclature
    const latDeg = asin(clamp(p.y, -1.0, 1.0)).mul(RAD_TO_DEG);
    const lonDeg = atan(p.z.negate(), p.x).mul(RAD_TO_DEG);
    const absLat = abs(latDeg);

    // Exact per-axis screen-space angular pixel footprint (100% seam-free across ±180° & poles!):
    // - latDeg is globally continuous -> fwidth(latDeg) gives exact pixel span along latitude
    // - uLon = (cos lon, sin lon) is globally continuous -> fwidth(uLon) gives exact pixel span along longitude
    const degPerPxLat = latDeg.fwidth().mul(0.72).max(1e-4);
    const cosLat = max(sqrt(max(0.0, float(1.0).sub(p.y.mul(p.y)))), 0.045);
    const uLon = vec3(p.x.div(cosLat), p.z.negate().div(cosLat), float(0.0));
    const degPerPxLon = length(uLon.fwidth()).mul(RAD_TO_DEG * 0.56).max(1e-4);

    // Helper: crisp cartographic hairline anti-aliased coverage for periodic spacing S (deg)
    const gridLine = (
      coordDeg: TslNode,
      degPerPx: TslNode,
      spacingDeg: number,
      halfWidthPx: number
    ) => {
      const distDeg = abs(fract(coordDeg.div(spacingDeg).add(0.5)).sub(0.5)).mul(spacingDeg);
      const distPx = distDeg.div(degPerPx);
      return float(1.0).sub(smoothstep(max(0.0, halfWidthPx - 0.45), halfWidthPx + 0.55, distPx));
    };

    // 1. Adaptive LOD fade weights based on live degrees-per-pixel
    const lod15 = float(1.0).sub(smoothstep(0.28, 0.72, degPerPxLat));
    const lod5 = float(1.0).sub(smoothstep(0.08, 0.22, degPerPxLat));

    // Polar convergence fades so meridians never clump into a bright mess at 90°N/S
    const poleFade5 = float(1.0).sub(smoothstep(64.0, 74.0, absLat));
    const poleFade15 = float(1.0).sub(smoothstep(74.0, 82.0, absLat));
    const poleFade30 = float(1.0).sub(smoothstep(84.5, 89.0, absLat));
    const poleFade90 = float(1.0).sub(smoothstep(88.2, 89.7, absLat));

    // 2. 5° fine sub-grid
    const lat5 = gridLine(latDeg, degPerPxLat, 5.0, 0.35).mul(lod5);
    const lon5 = gridLine(lonDeg, degPerPxLon, 5.0, 0.35).mul(lod5).mul(poleFade5);
    const g5 = max(lat5, lon5).mul(0.2);

    // 3. 15° intermediate grid
    const lat15 = gridLine(latDeg, degPerPxLat, 15.0, 0.42).mul(lod15);
    const lon15 = gridLine(lonDeg, degPerPxLon, 15.0, 0.42).mul(lod15).mul(poleFade15);
    const g15 = max(lat15, lon15).mul(0.32);

    // 4. 30° major cartographic grid (always visible)
    const lat30 = gridLine(latDeg, degPerPxLat, 30.0, 0.5).mul(0.5);
    const lon30 = gridLine(lonDeg, degPerPxLon, 30.0, 0.5).mul(poleFade30).mul(0.5);
    const lon90 = gridLine(lonDeg, degPerPxLon, 90.0, 0.54).mul(poleFade90).mul(0.54);
    const g30 = max(lat30, max(lon30, lon90));

    // 5. Equator (lat = 0°) — crisp luminous cyan-teal hairline
    const eqDistPx = absLat.div(degPerPxLat);
    const eqMask = float(1.0).sub(smoothstep(0.25, 1.15, eqDistPx));

    // 6. Prime Meridian (lon = 0°) — crisp warm gold-amber hairline
    const pmDistDeg = abs(lonDeg);
    const pmDistPx = pmDistDeg.div(degPerPxLon);
    const pmMask = float(1.0).sub(smoothstep(0.25, 1.15, pmDistPx)).mul(poleFade90);

    // Subtle viewing-angle limb attenuation so grazing horizon lines stay refined
    const ndotv = clamp(abs(dot(normalize(normalView), normalize(positionViewDirection))), 0.0, 1.0);
    const limbSoft = float(0.32).add(pow(ndotv, 0.42).mul(0.68));

    const gridAlpha = max(max(g5, g15), g30);
    const baseCol = vec3(0.56, 0.85, 1.0);
    const eqCol = vec3(0.42, 0.96, 1.0);
    const pmCol = vec3(1.0, 0.82, 0.44);

    const col = mix(baseCol, eqCol, eqMask.mul(0.92)).toVar();
    col.assign(mix(col, pmCol, pmMask.mul(0.94)));

    const totalAlpha = max(gridAlpha, max(eqMask.mul(0.82), pmMask.mul(0.82))).mul(limbSoft);
    If(totalAlpha.lessThan(0.015), () => {
      Discard();
    });

    return vec4(col, clamp(totalAlpha, 0.0, 0.92));
  })();

  return {
    material: mat,
    uCutaway: uCutaway as unknown as { value: number },
  };
}

export class PlanetaryGraticuleController {
  private readonly entries: GraticuleBodyEntry[] = [];
  private sharedGeo: THREE.SphereGeometry | null = null;
  private labelOverlay: HTMLDivElement | null = null;
  private labelPool: HTMLDivElement[] = [];

  private readonly tmpWorldCenter = new THREE.Vector3();
  private readonly tmpWorldScale = new THREE.Vector3();
  private readonly tmpWorldQuat = new THREE.Quaternion();
  private readonly tmpInvQuat = new THREE.Quaternion();
  private readonly tmpCamLocal = new THREE.Vector3();
  private readonly tmpLocalPt = new THREE.Vector3();
  private readonly tmpWorldPt = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpWorldNormal = new THREE.Vector3();
  private readonly tmpToCam = new THREE.Vector3();

  constructor(sun: THREE.Object3D, planets: PlanetWrapper[]) {
    registeredGraticuleBodies.clear();
    // Register Sun
    registeredGraticuleBodies.add('sun');
    this.entries.push({
      name: 'Sun',
      key: 'sun',
      parentMesh: sun,
      baseRadius: 4.65,
      shellMesh: null,
      cutawayUniform: null,
    });

    // Register all planets, dwarf planets, and all their moons
    for (const p of planets) {
      if (p.mesh && p.data?.name) {
        const key = canonicalKey(p.data.name);
        registeredGraticuleBodies.add(key);
        this.entries.push({
          name: p.data.name,
          key,
          parentMesh: p.mesh,
          baseRadius: p.data.radius || 1,
          shellMesh: null,
          cutawayUniform: null,
        });
      }
      if (p.moons) {
        for (const m of p.moons) {
          if (m.mesh && m.data?.name) {
            const key = canonicalKey(m.data.name);
            registeredGraticuleBodies.add(key);
            this.entries.push({
              name: m.data.name,
              key,
              parentMesh: m.mesh,
              baseRadius: m.data.radius || 0.25,
              shellMesh: null,
              cutawayUniform: null,
            });
          }
        }
      }
    }
  }

  private ensureShell(entry: GraticuleBodyEntry): void {
    if (entry.shellMesh) return;
    if (!this.sharedGeo) {
      this.sharedGeo = new THREE.SphereGeometry(1, 96, 64);
    }
    const { material, uCutaway } = createGraticuleMaterial();
    const mesh = new THREE.Mesh(this.sharedGeo, material);
    mesh.name = `PlanetaryGraticule_${entry.name}`;
    mesh.scale.setScalar(entry.baseRadius * GRATICULE_RADIUS_FACTOR);
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    mesh.renderOrder = 16;
    entry.parentMesh.add(mesh);
    entry.shellMesh = mesh;
    entry.cutawayUniform = uCutaway;
  }

  private ensureLabelPool(): void {
    if (this.labelOverlay || typeof document === 'undefined') return;
    const overlay = document.createElement('div');
    overlay.className = 'graticule-overlay';
    document.body.appendChild(overlay);
    this.labelOverlay = overlay;
    for (let i = 0; i < MAX_LABEL_POOL; i++) {
      const el = document.createElement('div');
      el.className = 'graticule-label';
      el.style.display = 'none';
      overlay.appendChild(el);
      this.labelPool.push(el);
    }
  }

  private hideAllLabels(): void {
    for (const el of this.labelPool) {
      if (el.style.display !== 'none') el.style.display = 'none';
    }
  }

  public update(camera: THREE.Camera): void {
    const focused = getFocusedObject();
    const focusedName =
      focused?.data && 'name' in focused.data && typeof focused.data.name === 'string'
        ? canonicalKey(focused.data.name)
        : '';

    let labelEntry: GraticuleBodyEntry | null = null;

    for (let i = 0; i < this.entries.length; i++) {
      const entry = this.entries[i];
      const active = isGraticuleVisibleForBody(entry.name);
      if (!active) {
        if (entry.shellMesh) entry.shellMesh.visible = false;
        continue;
      }

      this.ensureShell(entry);
      if (entry.shellMesh) {
        entry.shellMesh.visible = true;
        if (entry.cutawayUniform) {
          entry.cutawayUniform.value = isCutawayActiveForBody(entry.name) ? 1.0 : 0.0;
        }
      }

      if (entry.key === focusedName) {
        labelEntry = entry;
      }
    }

    if (!labelEntry || !config.showPlanets) {
      this.hideAllLabels();
      return;
    }

    this.updateLabelsForBody(labelEntry, camera);
  }

  private updateLabelsForBody(entry: GraticuleBodyEntry, camera: THREE.Camera): void {
    this.ensureLabelPool();
    if (this.labelPool.length === 0) return;

    entry.parentMesh.updateWorldMatrix(true, false);
    entry.parentMesh.getWorldPosition(this.tmpWorldCenter);
    entry.parentMesh.getWorldScale(this.tmpWorldScale);
    entry.parentMesh.getWorldQuaternion(this.tmpWorldQuat);

    const visualRadius = entry.baseRadius * Math.max(this.tmpWorldScale.x, 1e-6);
    const camDist = camera.position.distanceTo(this.tmpWorldCenter);
    if (camDist <= 1e-6 || visualRadius / camDist < 0.055) {
      this.hideAllLabels();
      return;
    }

    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    const cutaway = isCutawayActiveForBody(entry.name);

    // Find the nearest 30° meridian facing the camera so latitude labels always sit cleanly in view
    this.tmpInvQuat.copy(this.tmpWorldQuat).invert();
    this.tmpCamLocal
      .copy(camera.position)
      .sub(this.tmpWorldCenter)
      .applyQuaternion(this.tmpInvQuat)
      .normalize();
    const camLonDeg = Math.atan2(-this.tmpCamLocal.z, this.tmpCamLocal.x) * RAD_TO_DEG;
    const nearestMeridian = Math.round(camLonDeg / 30) * 30;

    type Candidate = { lat: number; lon: number; text: string; kind: 'eq' | 'pm' | 'std' };
    const candidates: Candidate[] = [
      // Equator & Prime Meridian intersection + key longitudes along Equator
      { lat: 0, lon: 0, text: '0°', kind: 'pm' },
      { lat: 0, lon: 30, text: '30°E', kind: 'eq' },
      { lat: 0, lon: 60, text: '60°E', kind: 'eq' },
      { lat: 0, lon: 90, text: '90°E', kind: 'eq' },
      { lat: 0, lon: 120, text: '120°E', kind: 'eq' },
      { lat: 0, lon: 150, text: '150°E', kind: 'eq' },
      { lat: 0, lon: 180, text: '180°', kind: 'eq' },
      { lat: 0, lon: -150, text: '150°W', kind: 'eq' },
      { lat: 0, lon: -120, text: '120°W', kind: 'eq' },
      { lat: 0, lon: -90, text: '90°W', kind: 'eq' },
      { lat: 0, lon: -60, text: '60°W', kind: 'eq' },
      { lat: 0, lon: -30, text: '30°W', kind: 'eq' },
      // Latitude markers along nearest visible 30° meridian
      { lat: 60, lon: nearestMeridian, text: '60°N', kind: 'std' },
      { lat: 30, lon: nearestMeridian, text: '30°N', kind: 'std' },
      { lat: -30, lon: nearestMeridian, text: '30°S', kind: 'std' },
      { lat: -60, lon: nearestMeridian, text: '60°S', kind: 'std' },
      // Poles
      { lat: 90, lon: 0, text: '90°N', kind: 'std' },
      { lat: -90, lon: 0, text: '90°S', kind: 'std' },
    ];

    const placed: Array<{ x: number; y: number }> = [];
    let used = 0;
    const rSurface = entry.baseRadius * (GRATICULE_RADIUS_FACTOR + 0.002);

    for (let i = 0; i < candidates.length && used < this.labelPool.length; i++) {
      const c = candidates[i];
      latLonToPlanetLocalUnit(c.lat, c.lon, this.tmpLocalPt);

      if (cutaway && this.tmpLocalPt.x > 0 && this.tmpLocalPt.y > 0 && this.tmpLocalPt.z > 0) {
        continue;
      }

      // Horizon occlusion test
      this.tmpWorldNormal.copy(this.tmpLocalPt).applyQuaternion(this.tmpWorldQuat).normalize();
      this.tmpWorldPt
        .copy(this.tmpLocalPt)
        .multiplyScalar(rSurface)
        .applyMatrix4(entry.parentMesh.matrixWorld);
      this.tmpToCam.copy(camera.position).sub(this.tmpWorldPt).normalize();
      const facing = this.tmpWorldNormal.dot(this.tmpToCam);
      if (facing < 0.24) continue;

      this.tmpProj.copy(this.tmpWorldPt).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;

      const sx = (this.tmpProj.x * 0.5 + 0.5) * vw;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * vh;
      if (sx < 36 || sx > vw - 36 || sy < 48 || sy > vh - 68) continue;

      // Screen-space declutter so pills never collide
      let overlap = false;
      for (let j = 0; j < placed.length; j++) {
        const dx = placed[j].x - sx;
        const dy = placed[j].y - sy;
        if (Math.abs(dx) < 52 && Math.abs(dy) < 22) {
          overlap = true;
          break;
        }
      }
      if (overlap) continue;

      placed.push({ x: sx, y: sy });
      const el = this.labelPool[used++];
      el.textContent = c.text;
      el.dataset.kind = c.kind;
      el.style.display = 'block';
      el.style.opacity = String(Math.min(0.95, Math.max(0.35, (facing - 0.2) * 1.4)).toFixed(2));
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }

    for (let i = used; i < this.labelPool.length; i++) {
      if (this.labelPool[i].style.display !== 'none') {
        this.labelPool[i].style.display = 'none';
      }
    }
  }

  public dispose(): void {
    for (const entry of this.entries) {
      if (entry.shellMesh) {
        entry.shellMesh.parent?.remove(entry.shellMesh);
        (entry.shellMesh.material as THREE.Material).dispose();
        entry.shellMesh = null;
        entry.cutawayUniform = null;
      }
    }
    this.sharedGeo?.dispose();
    this.sharedGeo = null;
    this.labelOverlay?.remove();
    this.labelOverlay = null;
    this.labelPool.length = 0;
  }
}
