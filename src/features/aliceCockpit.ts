/**
 * @file aliceCockpit.ts
 * @description ALICE Spaceship Cockpit HUD Overlay (toggle with `K`) & 3D Camera-Mounted
 * Spaceship Headlamp Spotlight (toggle with `L`) for illuminating dark polar craters and
 * night sides of moons/asteroids/planets during close exploration.
 */
import * as THREE from 'three';
import { AU_TO_SCENE, config } from '../config';
import type { CelestialBodyData, OriginAwareControls } from '../types';
import { getCameraMode } from './cameraNavigation';
import { getFocusedObject, getFocusedSurfaceMetrics, showFocusNotification } from './focusMode';

export const COCKPIT_CHANGE_EVENT = 'whiterabbit:cockpit-changed';

let activeCockpit: AliceCockpitController | null = null;

export function toggleAliceCockpit(): boolean {
  return activeCockpit?.toggleCockpit() ?? false;
}

export function isAliceCockpitActive(): boolean {
  return activeCockpit?.isCockpitActive() ?? false;
}

export function toggleAliceHeadlamp(): boolean {
  return activeCockpit?.toggleHeadlamp() ?? false;
}

export function isAliceHeadlampActive(): boolean {
  return activeCockpit?.isHeadlampActive() ?? false;
}

export class AliceCockpitController {
  private camera: THREE.Camera;
  private controls: OriginAwareControls;
  private cockpitActive = false;
  private headlampActive = false;
  private overlayEl: HTMLDivElement;
  private leftReadout: HTMLDivElement;
  private rightReadout: HTMLDivElement;
  private reticleEl: HTMLDivElement;
  private headlampLight: THREE.SpotLight;
  private headlampTarget: THREE.Object3D;
  private lastHudMs = 0;

  constructor(camera: THREE.Camera, controls: OriginAwareControls, scene: THREE.Scene) {
    this.camera = camera;
    this.controls = controls;
    activeCockpit = this;

    // 1. Real 3D Spaceship Headlamp mounted directly onto the active world camera
    this.headlampLight = new THREE.SpotLight(0xeef6ff, 0, 200, Math.PI * 0.24, 0.55, 1.2);
    this.headlampLight.position.set(0, 0, 0);
    this.headlampTarget = new THREE.Object3D();
    this.headlampTarget.position.set(0, 0, -10);
    this.headlampLight.target = this.headlampTarget;
    this.headlampLight.visible = false;

    camera.add(this.headlampLight);
    camera.add(this.headlampTarget);
    if (!camera.parent) {
      scene.add(camera);
    }

    // 2. Translucent ALICE Cockpit Canopy & Instrument HUD
    this.overlayEl = document.createElement('div');
    this.overlayEl.className = 'alice-cockpit-overlay';
    this.overlayEl.innerHTML = `
      <svg class="alice-canopy-frame" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 0 110 L 185 38 L 1415 38 L 1600 110" fill="none" stroke="rgba(110,210,255,0.22)" stroke-width="2" />
        <path d="M 0 760 L 240 835 L 1360 835 L 1600 760" fill="none" stroke="rgba(110,210,255,0.18)" stroke-width="1.8" />
        <line x1="185" y1="38" x2="105" y2="795" stroke="rgba(110,210,255,0.10)" stroke-width="1.5" />
        <line x1="1415" y1="38" x2="1495" y2="795" stroke="rgba(110,210,255,0.10)" stroke-width="1.5" />
      </svg>
      <div class="alice-reticle">
        <div class="alice-reticle-ring"></div>
        <div class="alice-reticle-dot"></div>
      </div>
      <div class="alice-panel alice-panel-left"></div>
      <div class="alice-panel alice-panel-right"></div>
    `;
    document.body.appendChild(this.overlayEl);

    this.leftReadout = this.overlayEl.querySelector('.alice-panel-left') as HTMLDivElement;
    this.rightReadout = this.overlayEl.querySelector('.alice-panel-right') as HTMLDivElement;
    this.reticleEl = this.overlayEl.querySelector('.alice-reticle') as HTMLDivElement;

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyK') {
        e.preventDefault();
        this.toggleCockpit();
      } else if (e.code === 'KeyL') {
        e.preventDefault();
        this.toggleHeadlamp();
      }
    });
  }

  public isCockpitActive(): boolean {
    return this.cockpitActive;
  }

  public isHeadlampActive(): boolean {
    return this.headlampActive;
  }

  public toggleCockpit(): boolean {
    this.cockpitActive = !this.cockpitActive;
    this.overlayEl.classList.toggle('visible', this.cockpitActive);
    showFocusNotification(this.cockpitActive ? 'ALICE Cockpit ON (K · L = Headlamp)' : 'ALICE Cockpit OFF');
    window.dispatchEvent(
      new CustomEvent(COCKPIT_CHANGE_EVENT, {
        detail: { active: this.cockpitActive, headlamp: this.headlampActive },
      })
    );
    return this.cockpitActive;
  }

  public toggleHeadlamp(): boolean {
    this.headlampActive = !this.headlampActive;
    this.headlampLight.visible = this.headlampActive;
    this.headlampLight.intensity = this.headlampActive ? 2.6 : 0;
    showFocusNotification(this.headlampActive ? 'ALICE Headlamp ON (L)' : 'ALICE Headlamp OFF');
    window.dispatchEvent(
      new CustomEvent(COCKPIT_CHANGE_EVENT, {
        detail: { active: this.cockpitActive, headlamp: this.headlampActive },
      })
    );
    return this.headlampActive;
  }

  public update(): void {
    // Dynamically adapt headlamp reach to current target distance so it illuminates
    // both 1:1 close craters and mid-orbit dark moons cleanly!
    if (this.headlampActive) {
      const metrics = getFocusedSurfaceMetrics(this.camera, this.controls);
      const reach = metrics ? Math.max(0.05, (metrics.altitudeScene + metrics.visualRadius * 1.5) * 3.5) : 120;
      this.headlampLight.distance = reach;
      this.headlampLight.intensity = 2.8;
    }

    if (!this.cockpitActive) return;

    const now = performance.now();
    if (now - this.lastHudMs < 110) return;
    this.lastHudMs = now;

    const focused = getFocusedObject();
    const targetName = focused ? (focused.data as Partial<CelestialBodyData>).name || 'Target' : 'Deep Space';
    const metrics = getFocusedSurfaceMetrics(this.camera, this.controls);
    const altStr = metrics
      ? metrics.altitudeMeters < 1000
        ? `${Math.round(metrics.altitudeMeters)} m`
        : `${Math.round(metrics.altitudeMeters / 1000).toLocaleString('en-US')} km`
      : `${((this.controls.getVirtualPosition?.().length() ?? 0) / AU_TO_SCENE).toFixed(2)} AU`;

    const mode = getCameraMode().toUpperCase();
    const lampState = this.headlampActive ? 'ON' : 'OFF';

    this.leftReadout.innerHTML = `
      <div class="alice-tag">ALICE · FLIGHT TELEMETRY</div>
      <div class="alice-kv"><span>MODE</span><strong>${mode}</strong></div>
      <div class="alice-kv"><span>TARGET</span><strong>${targetName}</strong></div>
      <div class="alice-kv"><span>ALT / DIST</span><strong>${altStr}</strong></div>
      <div class="alice-kv"><span>HEADLAMP (L)</span><strong>${lampState}</strong></div>
    `;

    const iso = config.date.toISOString().replace('T', ' ').slice(0, 19);
    const spd = config.simulationSpeed === 0 ? 'PAUSED' : `${config.simulationSpeed}×`;
    this.rightReadout.innerHTML = `
      <div class="alice-tag">EPHEMERIS · NAV</div>
      <div class="alice-kv"><span>UTC</span><strong>${iso}</strong></div>
      <div class="alice-kv"><span>TIME WARP</span><strong>${spd}</strong></div>
      <div class="alice-kv"><span>FRAME</span><strong>${config.coordinateSystem}</strong></div>
      <div class="alice-kv"><span>COCKPIT</span><strong>K TO EXIT</strong></div>
    `;

    // Subtle pitch indicator shift on center reticle
    const quat = this.controls.getVirtualOrientation?.() ?? this.camera.quaternion;
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(quat);
    const pitchPx = Math.max(-28, Math.min(28, fwd.y * 32));
    this.reticleEl.style.transform = `translate(-50%, calc(-50% + ${pitchPx.toFixed(1)}px))`;
  }
}
