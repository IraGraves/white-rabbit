/**
 * @file tourHighlights.ts
 * @description Planetarium Tour Highlight & Callout Engine.
 *
 * Supports four director-grade visual callout styles during guided tours (and MCP calls):
 *  - `surface`:    3D glowing surface ring + vertical laser beacon anchored to planetographic (lat, lon)
 *                  on any planet/moon mesh + screen-projected floating callout badge (backface-culled).
 *  - `body`:       Animated screen-space targeting reticle / pulsing ring framing any planet, moon, or Sun
 *                  at any scale from 500 AU to close orbit + optional floating callout badge.
 *  - `spacecraft`: Targeting reticle & callout locked to an orbital spacecraft (ISS, JWST, Hubble, ...).
 *  - `ui`:         Glowing animated spotlight border + tooltip around any GUI window or dock control.
 */
import * as THREE from 'three';
import type { PlanetWrapper } from '../types';
import { latLonToPlanetLocalUnit } from './planetaryNomenclature';
import {
  type FleetObjectEntry,
  getSpacecraftFleetEntries,
  getSpacecraftFleetEntryWorldPos,
} from './spacecraftFleets';

export type TourHighlightKind = 'body' | 'spacecraft' | 'surface' | 'ui';
export type TourHighlightStyle = 'reticle' | 'ring' | 'beacon' | 'pulse' | 'spotlight';

export interface TourHighlightSpec {
  kind: TourHighlightKind;
  /** Body name (Earth, Mars, Europa, Sun, ...) or spacecraft name (ISS, JWST, ...) */
  target?: string;
  /** Planetographic coordinates in degrees (for kind='surface') */
  lat?: number;
  lon?: number;
  /** Visual style */
  style?: TourHighlightStyle;
  /** Primary floating callout title */
  label?: string;
  /** Optional secondary caption */
  sublabel?: string;
  /** Accent CSS hex color (default '#00e5ff') */
  color?: string;
  /** CSS selector or friendly alias ('radar', 'finder', 'time', 'visual', 'info', 'dock', 'nav', 'settings', 'lang') */
  selector?: string;
}

const UI_SELECTOR_ALIASES: Record<string, string> = {
  radar: '#radar-window',
  orrery: '#radar-window',
  finder: '#finder-window',
  explorer: '#finder-window',
  time: '#time-window',
  visual: '#visual-tools',
  visuals: '#visual-tools',
  info: '#object-info-window',
  'object-info': '#object-info-window',
  dock: '.menu-dock',
  nav: '#navigation-window',
  navigation: '#navigation-window',
  settings: '#settings-popover-root',
  lang: '#lang-switcher',
  language: '#lang-switcher',
  music: '#music-window',
  hud: '.flight-hud',
};

interface ActiveSurfaceHighlight {
  kind: 'surface';
  parentMesh: THREE.Object3D;
  group3D: THREE.Group;
  ringMesh: THREE.Mesh;
  pulseRingMesh: THREE.Mesh;
  beaconMesh?: THREE.Mesh;
  tipLocal: THREE.Vector3;
  normalLocal: THREE.Vector3;
  badgeEl: HTMLDivElement | null;
  disposeList: Array<{ dispose: () => void }>;
}

interface ActiveTargetReticleHighlight {
  kind: 'body' | 'spacecraft';
  targetMesh?: THREE.Object3D;
  bodyRadius: number;
  spacecraftEntry?: FleetObjectEntry;
  style: TourHighlightStyle;
  el: HTMLDivElement;
}

interface ActiveUiHighlight {
  kind: 'ui';
  targetEl: HTMLElement;
  el: HTMLDivElement;
}

type ActiveHighlight =
  | ActiveSurfaceHighlight
  | ActiveTargetReticleHighlight
  | ActiveUiHighlight;

const tmpVecA = new THREE.Vector3();
const tmpVecB = new THREE.Vector3();
const tmpVecC = new THREE.Vector3();
const tmpQuat = new THREE.Quaternion();
const tmpScale = new THREE.Vector3();
const tmpUp = new THREE.Vector3(0, 1, 0);

function sanitizeColor(color?: string): string {
  if (!color || typeof color !== 'string') return '#00e5ff';
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return trimmed;
  return '#00e5ff';
}

export class TourHighlightController {
  private planets: PlanetWrapper[];
  private sun: THREE.Mesh;
  private overlayRoot: HTMLDivElement;
  private active: ActiveHighlight[] = [];
  private elapsed = 0;

  constructor(planets: PlanetWrapper[], sun: THREE.Mesh) {
    this.planets = planets;
    this.sun = sun;

    this.overlayRoot = document.createElement('div');
    this.overlayRoot.className = 'tour-highlights-layer';
    document.body.appendChild(this.overlayRoot);
  }

  private findBodyMesh(name?: string): { mesh: THREE.Object3D; radius: number } | null {
    if (!name) return null;
    const low = name.trim().toLowerCase();
    if (low === 'sun') return { mesh: this.sun, radius: 4.65 };
    for (const p of this.planets) {
      if (p.data.name.toLowerCase() === low) {
        return { mesh: p.mesh, radius: p.data.radius || 1 };
      }
      for (const m of p.moons ?? []) {
        if (m.data.name.toLowerCase() === low) {
          return { mesh: m.mesh, radius: m.data.radius || 0.27 };
        }
      }
    }
    return null;
  }

  private createCalloutBadge(label?: string, sublabel?: string, color: string = '#00e5ff'): HTMLDivElement | null {
    if (!label && !sublabel) return null;
    const el = document.createElement('div');
    el.className = 'tour-hl-badge';
    el.style.setProperty('--hl-color', color);
    const titleDiv = document.createElement('div');
    titleDiv.className = 'tour-hl-badge-title';
    titleDiv.textContent = label || '';
    el.appendChild(titleDiv);
    if (sublabel) {
      const subDiv = document.createElement('div');
      subDiv.className = 'tour-hl-badge-sub';
      subDiv.textContent = sublabel;
      el.appendChild(subDiv);
    }
    this.overlayRoot.appendChild(el);
    return el;
  }

  public setHighlights(specs: TourHighlightSpec[] | undefined, fallbackBody?: string): void {
    this.clear();
    if (!Array.isArray(specs) || specs.length === 0) return;

    for (const spec of specs.slice(0, 8)) {
      if (!spec || typeof spec !== 'object') continue;
      const color = sanitizeColor(spec.color);
      const style: TourHighlightStyle = spec.style ?? (spec.kind === 'surface' ? 'beacon' : spec.kind === 'ui' ? 'spotlight' : 'reticle');

      if (spec.kind === 'surface') {
        const body = this.findBodyMesh(spec.target ?? fallbackBody);
        if (!body || typeof spec.lat !== 'number' || typeof spec.lon !== 'number') continue;
        this.addSurfaceHighlight(body.mesh, body.radius, spec.lat, spec.lon, style, color, spec.label, spec.sublabel);
      } else if (spec.kind === 'body') {
        const body = this.findBodyMesh(spec.target ?? fallbackBody);
        if (!body) continue;
        this.addReticleHighlight('body', body.mesh, body.radius, undefined, style, color, spec.label, spec.sublabel);
      } else if (spec.kind === 'spacecraft') {
        const q = (spec.target ?? '').trim().toLowerCase();
        if (!q) continue;
        const entries = getSpacecraftFleetEntries();
        const match =
          entries.find((e) => e.id.toLowerCase() === q || e.name.toLowerCase() === q) ??
          entries.find((e) => e.name.toLowerCase().includes(q));
        if (!match) continue;
        this.addReticleHighlight('spacecraft', undefined, 0.02, match, style, color, spec.label ?? match.name, spec.sublabel);
      } else if (spec.kind === 'ui') {
        const rawSel = (spec.selector ?? spec.target ?? '').trim();
        if (!rawSel) continue;
        const resolved = UI_SELECTOR_ALIASES[rawSel.toLowerCase()] ?? rawSel;
        let targetEl: HTMLElement | null = null;
        try {
          targetEl = document.querySelector(resolved) as HTMLElement | null;
        } catch {
          targetEl = null;
        }
        if (!targetEl) continue;
        this.addUiHighlight(targetEl, color, spec.label, spec.sublabel);
      }
    }
  }

  private addSurfaceHighlight(
    parentMesh: THREE.Object3D,
    bodyRadius: number,
    lat: number,
    lon: number,
    style: TourHighlightStyle,
    colorHex: string,
    label?: string,
    sublabel?: string
  ): void {
    const unitDir = latLonToPlanetLocalUnit(lat, lon).normalize();
    const surfacePos = unitDir.clone().multiplyScalar(bodyRadius * 1.006);
    const group3D = new THREE.Group();
    group3D.name = 'TourSurfaceHighlight';
    group3D.position.copy(surfacePos);
    group3D.quaternion.setFromUnitVectors(tmpUp, unitDir);

    const threeColor = new THREE.Color(colorHex);
    const disposeList: Array<{ dispose: () => void }> = [];

    const ringR = bodyRadius * 0.045;
    const ringGeo = new THREE.RingGeometry(ringR * 0.72, ringR, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: threeColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.renderOrder = 25;
    group3D.add(ringMesh);
    disposeList.push(ringGeo, ringMat);

    const pulseGeo = new THREE.RingGeometry(ringR * 0.85, ringR * 1.15, 48);
    pulseGeo.rotateX(-Math.PI / 2);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: threeColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
      depthTest: false,
    });
    const pulseRingMesh = new THREE.Mesh(pulseGeo, pulseMat);
    pulseRingMesh.renderOrder = 25;
    group3D.add(pulseRingMesh);
    disposeList.push(pulseGeo, pulseMat);

    let beaconMesh: THREE.Mesh | undefined;
    const beaconH = style === 'beacon' ? bodyRadius * 0.24 : bodyRadius * 0.08;
    if (style === 'beacon' || style === 'reticle') {
      const cylGeo = new THREE.CylinderGeometry(ringR * 0.06, ringR * 0.16, beaconH, 12, 1, true);
      cylGeo.translate(0, beaconH * 0.5, 0);
      const cylMat = new THREE.MeshBasicMaterial({
        color: threeColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
        depthTest: false,
      });
      beaconMesh = new THREE.Mesh(cylGeo, cylMat);
      beaconMesh.renderOrder = 25;
      group3D.add(beaconMesh);
      disposeList.push(cylGeo, cylMat);
    }

    parentMesh.add(group3D);
    const tipLocal = unitDir.clone().multiplyScalar(bodyRadius * 1.006 + beaconH);
    const badgeEl = this.createCalloutBadge(label, sublabel, colorHex);

    this.active.push({
      kind: 'surface',
      parentMesh,
      group3D,
      ringMesh,
      pulseRingMesh,
      beaconMesh,
      tipLocal,
      normalLocal: unitDir.clone(),
      badgeEl,
      disposeList,
    });
  }

  private addReticleHighlight(
    kind: 'body' | 'spacecraft',
    targetMesh: THREE.Object3D | undefined,
    bodyRadius: number,
    spacecraftEntry: FleetObjectEntry | undefined,
    style: TourHighlightStyle,
    colorHex: string,
    label?: string,
    sublabel?: string
  ): void {
    const el = document.createElement('div');
    el.className = `tour-hl-reticle style-${style}`;
    el.style.setProperty('--hl-color', colorHex);
    el.innerHTML = `
      <div class="tour-hl-ring"></div>
      <div class="tour-hl-corners"><span></span><span></span><span></span><span></span></div>
    `;
    if (label || sublabel) {
      const cap = document.createElement('div');
      cap.className = 'tour-hl-reticle-label';
      cap.innerHTML = `<strong></strong>${sublabel ? '<small></small>' : ''}`;
      (cap.querySelector('strong') as HTMLElement).textContent = label || '';
      if (sublabel) (cap.querySelector('small') as HTMLElement).textContent = sublabel;
      el.appendChild(cap);
    }
    this.overlayRoot.appendChild(el);

    this.active.push({
      kind,
      targetMesh,
      bodyRadius,
      spacecraftEntry,
      style,
      el,
    });
  }

  private addUiHighlight(
    targetEl: HTMLElement,
    colorHex: string,
    label?: string,
    sublabel?: string
  ): void {
    const el = document.createElement('div');
    el.className = 'tour-hl-ui-spotlight';
    el.style.setProperty('--hl-color', colorHex);
    if (label || sublabel) {
      const cap = document.createElement('div');
      cap.className = 'tour-hl-ui-label';
      cap.innerHTML = `<strong></strong>${sublabel ? '<small></small>' : ''}`;
      (cap.querySelector('strong') as HTMLElement).textContent = label || '';
      if (sublabel) (cap.querySelector('small') as HTMLElement).textContent = sublabel;
      el.appendChild(cap);
    }
    this.overlayRoot.appendChild(el);
    this.active.push({ kind: 'ui', targetEl, el });
  }

  public update(camera: THREE.Camera, deltaSec: number): void {
    if (this.active.length === 0) return;
    this.elapsed += Math.min(0.1, Math.max(0.001, deltaSec));
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pulsePhase = (this.elapsed * 0.85) % 1;
    const persp = camera as THREE.PerspectiveCamera;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 45);
    const tanHalfFov = Math.tan(fovRad * 0.5);

    for (const item of this.active) {
      if (item.kind === 'surface') {
        const s = 1 + pulsePhase * 2.1;
        item.pulseRingMesh.scale.setScalar(s);
        (item.pulseRingMesh.material as THREE.MeshBasicMaterial).opacity = (1 - pulsePhase) * 0.7;

        if (item.badgeEl) {
          item.parentMesh.updateWorldMatrix(true, false);
          tmpVecA.copy(item.tipLocal).applyMatrix4(item.parentMesh.matrixWorld);
          item.parentMesh.getWorldQuaternion(tmpQuat);
          tmpVecB.copy(item.normalLocal).applyQuaternion(tmpQuat).normalize();
          tmpVecC.copy(camera.position).sub(tmpVecA).normalize();
          // Front hemisphere check (slight horizon tolerance)
          const visibleSide = tmpVecB.dot(tmpVecC) > -0.15;
          tmpVecA.project(camera);
          const inFront = tmpVecA.z > -1 && tmpVecA.z < 1;
          if (visibleSide && inFront) {
            const sx = (tmpVecA.x * 0.5 + 0.5) * w;
            const sy = (-tmpVecA.y * 0.5 + 0.5) * h;
            item.badgeEl.style.display = 'block';
            item.badgeEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${(sy - 14).toFixed(1)}px, 0) translate(-50%, -100%)`;
          } else {
            item.badgeEl.style.display = 'none';
          }
        }
      } else if (item.kind === 'body' || item.kind === 'spacecraft') {
        let hasPos = false;
        let worldRadius = item.bodyRadius;
        if (item.kind === 'body' && item.targetMesh) {
          item.targetMesh.updateWorldMatrix(true, false);
          item.targetMesh.getWorldPosition(tmpVecA);
          item.targetMesh.getWorldScale(tmpScale);
          worldRadius = item.bodyRadius * Math.max(tmpScale.x, tmpScale.y, tmpScale.z);
          hasPos = true;
        } else if (item.kind === 'spacecraft' && item.spacecraftEntry) {
          hasPos = getSpacecraftFleetEntryWorldPos(item.spacecraftEntry, camera, tmpVecA) !== null;
          worldRadius = 0.004;
        }
        if (!hasPos) {
          item.el.style.display = 'none';
          continue;
        }
        const dist = camera.position.distanceTo(tmpVecA);
        tmpVecB.copy(tmpVecA).project(camera);
        const inFront = tmpVecB.z > -1 && tmpVecB.z < 1;
        if (!inFront || dist <= 1e-6) {
          item.el.style.display = 'none';
          continue;
        }
        const sx = (tmpVecB.x * 0.5 + 0.5) * w;
        const sy = (-tmpVecB.y * 0.5 + 0.5) * h;
        const appRadiusPx = (worldRadius / (dist * tanHalfFov)) * (h * 0.5);
        const boxSize = Math.max(44, Math.min(Math.min(w, h) * 0.68, appRadiusPx * 2.28));
        item.el.style.display = 'block';
        item.el.style.width = `${boxSize.toFixed(0)}px`;
        item.el.style.height = `${boxSize.toFixed(0)}px`;
        item.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      } else if (item.kind === 'ui') {
        const rect = item.targetEl.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) {
          item.el.style.display = 'none';
          continue;
        }
        item.el.style.display = 'block';
        item.el.style.left = `${(rect.left - 5).toFixed(1)}px`;
        item.el.style.top = `${(rect.top - 5).toFixed(1)}px`;
        item.el.style.width = `${(rect.width + 10).toFixed(1)}px`;
        item.el.style.height = `${(rect.height + 10).toFixed(1)}px`;
      }
    }
  }

  public clear(): void {
    for (const item of this.active) {
      if (item.kind === 'surface') {
        item.parentMesh.remove(item.group3D);
        for (const d of item.disposeList) d.dispose();
        item.badgeEl?.remove();
      } else {
        item.el.remove();
      }
    }
    this.active = [];
  }

  public dispose(): void {
    this.clear();
    this.overlayRoot.remove();
  }
}
