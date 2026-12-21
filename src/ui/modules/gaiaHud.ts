/**
 * @file gaiaHud.ts
 * @description Optional ESA Gaia Sky / SpaceEngine-inspired HUD Suite for White Rabbit:
 *
 *  1. Mini-Telemetry Strip (#wr-telemetry-strip, bottom-left):
 *     - 1-click Play/Pause toggle (+ Spacebar shortcut)
 *     - Live Simulation Date (click to open Time & Speed window)
 *     - Live Target & Distance (km -> AU -> ly -> kly -> Mly -> Gly)
 *     - Live Light-Travel Time (ms -> s -> min -> h -> yr -> Myr -> Gyr)
 *     - Automatically steps clear when #time-window is open (zero overlap!)
 *  2. 3D Selection Reticle (#wr-selection-reticle):
 *     - Feather-light animated 4-corner SVG bracket projected onto the focused body's live
 *       3D screen position (dynamically scales to apparent angular size, fades smoothly up close)
 *  3. 1-Click Photo Mode Snapshot (P shortcut / Quickbar camera button):
 *     - Clean UI-free PNG export directly from the WebGL canvas with optional subtle NASA-style
 *       mission caption stamp (White Rabbit · Target · Date · Distance)
 *  4. Keyboard Shortcut Cheatsheet Modal (#wr-shortcuts-modal, '?' key / Quickbar help button)
 *
 * Every visual element is individually toggleable from Settings -> UI (`uiPreferences.ts`).
 */
import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../../config';
import { getCameraMode } from '../../features/cameraNavigation';
import { getFocusedObject } from '../../features/focusMode';
import type { OriginAwareControls } from '../../types';
import { UX_ICONS } from '../dockIcons';
import { WINDOW_VISIBILITY_EVENT, windowManager } from '../WindowManager';
import { getUIPreferences, UI_PREFS_CHANGE_EVENT } from './uiPreferences';

const KM_PER_AU = 149_597_870.7;
const LY_PER_PC = 3.261563777;
const LIGHT_SEC_PER_AU = 499.004784;
const SPEED_OF_LIGHT_KM_S = 299_792.458;
const SEC_PER_YEAR = 365.25 * 86400;

/**
 * Formats a scene-unit distance into astronomical units (km -> AU -> ly -> kly -> Mly -> Gly)
 * alongside the corresponding one-way light travel time.
 */
export function formatCosmicDistanceAndLightTime(distScene: number): {
  distanceText: string;
  lightTimeText: string;
} {
  if (!Number.isFinite(distScene) || distScene <= 0) {
    return { distanceText: '0 km', lightTimeText: '0 s' };
  }

  const distAU = distScene / AU_TO_SCENE;
  const distLy = (distScene / PARSEC_TO_SCENE) * LY_PER_PC;

  let distanceText: string;
  if (distLy >= 1_000_000_000) {
    distanceText = `${(distLy / 1_000_000_000).toFixed(2)} Gly`;
  } else if (distLy >= 1_000_000) {
    const mly = distLy / 1_000_000;
    distanceText = mly >= 100 ? `${Math.round(mly).toLocaleString()} Mly` : `${mly.toFixed(2)} Mly`;
  } else if (distLy >= 1_000) {
    const kly = distLy / 1_000;
    distanceText = kly >= 100 ? `${Math.round(kly).toLocaleString()} kly` : `${kly.toFixed(1)} kly`;
  } else if (distLy >= 0.1) {
    distanceText = distLy >= 10 ? `${distLy.toFixed(1)} ly` : `${distLy.toFixed(2)} ly`;
  } else if (distAU >= 0.01) {
    distanceText =
      distAU >= 100
        ? `${Math.round(distAU).toLocaleString()} AU`
        : distAU >= 10
          ? `${distAU.toFixed(1)} AU`
          : `${distAU.toFixed(2)} AU`;
  } else {
    const km = distAU * KM_PER_AU;
    if (km >= 1_000_000) {
      distanceText = `${(km / 1_000_000).toFixed(2)}M km`;
    } else if (km >= 1000) {
      distanceText = `${Math.round(km).toLocaleString()} km`;
    } else {
      distanceText = `${km.toFixed(km >= 10 ? 0 : 1)} km`;
    }
  }

  // Light travel time
  let lightTimeText: string;
  if (distLy >= 1_000_000_000) {
    lightTimeText = `${(distLy / 1_000_000_000).toFixed(2)} Gyr`;
  } else if (distLy >= 1_000_000) {
    lightTimeText = `${(distLy / 1_000_000).toFixed(1)} Myr`;
  } else if (distLy >= 1_000) {
    lightTimeText = `${(distLy / 1_000).toFixed(1)} kyr`;
  } else if (distLy >= 1) {
    lightTimeText = `${distLy.toFixed(2)} yr`;
  } else {
    const lightSec = distAU * LIGHT_SEC_PER_AU;
    if (lightSec >= 86400) {
      lightTimeText = `${(lightSec / 86400).toFixed(1)} d`;
    } else if (lightSec >= 3600) {
      const h = Math.floor(lightSec / 3600);
      const m = Math.floor((lightSec % 3600) / 60);
      lightTimeText = `${h}h ${m}m`;
    } else if (lightSec >= 60) {
      const m = Math.floor(lightSec / 60);
      const s = Math.floor(lightSec % 60);
      lightTimeText = `${m}m ${s}s`;
    } else if (lightSec >= 0.1) {
      lightTimeText = `${lightSec.toFixed(1)} s`;
    } else {
      const ms = (distAU * KM_PER_AU * 1000) / SPEED_OF_LIGHT_KM_S;
      lightTimeText = ms >= 1 ? `${Math.round(ms)} ms` : '<1 ms';
    }
  }

  // Silence unused constant lint if refactored
  void SEC_PER_YEAR;
  return { distanceText, lightTimeText };
}

export interface GaiaHudOptions {
  renderer: THREE.WebGLRenderer;
  camera: THREE.Camera;
  controls: OriginAwareControls;
  sun: THREE.Mesh;
}

export interface GaiaHudHandle {
  update: () => void;
  capturePhoto: () => void;
  toggleShortcuts: () => void;
}

const KEYBOARD_SHORTCUTS: ReadonlyArray<{ keys: string; desc: string }> = [
  { keys: 'Ctrl K / /', desc: 'Quick Search Cosmos' },
  { keys: 'Space', desc: 'Pause / Resume Time' },
  { keys: 'H', desc: 'Cinema Mode (Hide HUD)' },
  { keys: 'P', desc: 'Photo Mode Snapshot (PNG)' },
  { keys: 'Home', desc: 'Reset View (Home)' },
  { keys: 'Esc', desc: 'Exit Focus / Close Modal' },
  { keys: 'Double-Click', desc: 'Focus Celestial Body' },
  { keys: 'W A S D · Q E', desc: 'Free-Fly Thrust & Roll' },
  { keys: 'F11', desc: 'Full Screen' },
  { keys: '?', desc: 'Keyboard Shortcuts' },
];

export function setupGaiaHud(opts: GaiaHudOptions): GaiaHudHandle {
  const { renderer, camera, controls, sun } = opts;

  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { update: () => {}, capturePhoto: () => {}, toggleShortcuts: () => {} };
  }

  // --- 1. Bottom-Left Mini-Telemetry Strip (#wr-telemetry-strip) ---
  const strip = document.createElement('div');
  strip.id = 'wr-telemetry-strip';
  strip.className = 'wr-telemetry-strip';
  strip.setAttribute('aria-label', 'Live Telemetry');

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'wr-tel-play';
  playBtn.title = 'Pause / Resume (Space)';
  playBtn.setAttribute('aria-label', 'Pause / Resume');

  const dateBtn = document.createElement('button');
  dateBtn.type = 'button';
  dateBtn.className = 'wr-tel-date';
  dateBtn.title = 'Open Time & Speed';

  const sep1 = document.createElement('span');
  sep1.className = 'wr-tel-sep';

  const targetSpan = document.createElement('span');
  targetSpan.className = 'wr-tel-target';

  const distSpan = document.createElement('span');
  distSpan.className = 'wr-tel-dist';

  const lightSpan = document.createElement('span');
  lightSpan.className = 'wr-tel-light';
  lightSpan.title = 'One-way light travel time';

  strip.append(playBtn, dateBtn, sep1, targetSpan, distSpan, lightSpan);
  document.body.appendChild(strip);

  const togglePlayPause = () => {
    if (config.stop || config.simulationSpeed === 0) {
      config.stop = false;
      if (config.simulationSpeed === 0) config.simulationSpeed = 1;
    } else {
      config.stop = true;
    }
    syncPlayButton();
  };

  const syncPlayButton = () => {
    const paused = config.stop || config.simulationSpeed === 0;
    playBtn.innerHTML = paused ? UX_ICONS.play : UX_ICONS.pause;
    playBtn.classList.toggle('paused', paused);
  };

  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePlayPause();
  });

  dateBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    windowManager.toggleWindow('time-window');
  });

  // Hide telemetry strip gracefully when #time-window is open so they never collide at bottom-left
  const syncTelemetryVisibility = () => {
    const prefs = getUIPreferences();
    const timeWin = windowManager.getWindow('time-window');
    const timeOpen = Boolean(timeWin && timeWin.element.style.display !== 'none');
    const visible = prefs.showTelemetryStrip && !timeOpen;
    strip.classList.toggle('hidden', !visible);
  };

  // --- 2. 3D Selection Reticle (#wr-selection-reticle) ---
  const reticle = document.createElement('div');
  reticle.id = 'wr-selection-reticle';
  reticle.className = 'wr-selection-reticle';
  reticle.innerHTML = `
    <span class="wr-ret-corner tl"></span>
    <span class="wr-ret-corner tr"></span>
    <span class="wr-ret-corner bl"></span>
    <span class="wr-ret-corner br"></span>
    <span class="wr-ret-tag"></span>
  `;
  document.body.appendChild(reticle);
  const reticleTag = reticle.querySelector<HTMLSpanElement>('.wr-ret-tag')!;

  // --- 3. Keyboard Shortcuts Modal (#wr-shortcuts-modal) ---
  const shortcutsModal = document.createElement('div');
  shortcutsModal.id = 'wr-shortcuts-modal';
  shortcutsModal.className = 'wr-cmd-backdrop';
  shortcutsModal.innerHTML = `
    <div class="wr-shortcuts-dialog" role="dialog" aria-label="Keyboard Shortcuts">
      <div class="wr-shortcuts-header">
        <span class="wr-shortcuts-title">${UX_ICONS.help}<span>Keyboard Shortcuts</span></span>
        <button type="button" class="wr-welcome-close" id="wr-shortcuts-close" aria-label="Close">${UX_ICONS.exit}</button>
      </div>
      <div class="wr-shortcuts-grid">
        ${KEYBOARD_SHORTCUTS.map(
          (s) =>
            `<div class="wr-shortcut-row"><kbd class="wr-shortcut-kbd">${s.keys}</kbd><span class="wr-shortcut-desc">${s.desc}</span></div>`
        ).join('')}
      </div>
    </div>
  `;
  document.body.appendChild(shortcutsModal);

  const toggleShortcuts = () => {
    shortcutsModal.classList.toggle('open');
  };
  const closeShortcuts = () => {
    shortcutsModal.classList.remove('open');
  };

  shortcutsModal.addEventListener('click', (e) => {
    if (e.target === shortcutsModal) closeShortcuts();
  });
  shortcutsModal.querySelector('#wr-shortcuts-close')?.addEventListener('click', closeShortcuts);

  // --- 4. 1-Click Photo Mode Clean PNG Snapshot ---
  const shutterFlash = document.createElement('div');
  shutterFlash.className = 'wr-shutter-flash';
  document.body.appendChild(shutterFlash);

  let lastTargetName = 'Sun';
  let lastDistText = '';
  let lastDateIso = '';

  const capturePhoto = () => {
    try {
      const srcCanvas = renderer.domElement;
      const w = srcCanvas.width;
      const h = srcCanvas.height;
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d');
      if (!ctx) return;

      // Composite clean 3D WebGL canvas (zero HTML HUD!)
      ctx.drawImage(srcCanvas, 0, 0, w, h);

      if (getUIPreferences().showPhotoStamp) {
        const pad = Math.max(18, Math.round(w * 0.018));
        const fontSize = Math.max(13, Math.round(h * 0.016));
        ctx.save();
        ctx.font = `600 ${fontSize}px "Space Mono", "Courier New", monospace`;
        const stamp = `WHITE RABBIT  ·  ${lastTargetName.toUpperCase()}  ·  ${lastDateIso}  ·  ${lastDistText}`;
        const metrics = ctx.measureText(stamp);
        const boxH = Math.round(fontSize * 1.9);
        const boxW = Math.round(metrics.width + pad * 1.4);
        ctx.fillStyle = 'rgba(5, 8, 16, 0.56)';
        ctx.fillRect(pad, h - pad - boxH, boxW, boxH);
        ctx.strokeStyle = 'rgba(120, 215, 255, 0.32)';
        ctx.lineWidth = 1;
        ctx.strokeRect(pad + 0.5, h - pad - boxH + 0.5, boxW - 1, boxH - 1);
        ctx.fillStyle = 'rgba(235, 246, 255, 0.92)';
        ctx.textBaseline = 'middle';
        ctx.fillText(stamp, pad + Math.round(pad * 0.7), h - pad - boxH / 2);
        ctx.restore();
      }

      // Subtle shutter flash feedback
      shutterFlash.classList.remove('active');
      void shutterFlash.offsetWidth;
      shutterFlash.classList.add('active');

      const safeTarget = lastTargetName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const link = document.createElement('a');
      link.download = `whiterabbit-${safeTarget}-${lastDateIso || 'snapshot'}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.warn('[PhotoMode] Snapshot failed:', err);
    }
  };

  // --- Wire Photo & '?' buttons cleanly into existing #wr-quickbar ---
  const quickbar = document.getElementById('wr-quickbar');
  if (quickbar) {
    const sepP = document.createElement('div');
    sepP.className = 'wr-qb-sep';

    const photoBtn = document.createElement('button');
    photoBtn.type = 'button';
    photoBtn.className = 'wr-qb-btn wr-qb-icon-only';
    photoBtn.title = 'Photo Snapshot (P)';
    photoBtn.setAttribute('aria-label', 'Photo Snapshot');
    photoBtn.innerHTML = UX_ICONS.camera;
    photoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      capturePhoto();
    });

    const helpBtn = document.createElement('button');
    helpBtn.type = 'button';
    helpBtn.className = 'wr-qb-btn wr-qb-icon-only';
    helpBtn.title = 'Keyboard Shortcuts (?)';
    helpBtn.setAttribute('aria-label', 'Keyboard Shortcuts');
    helpBtn.innerHTML = UX_ICONS.help;
    helpBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleShortcuts();
    });

    quickbar.append(sepP, photoBtn, helpBtn);
  }

  // --- Global Keyboard Shortcuts (Space, P, ?, Esc) ---
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape' && shortcutsModal.classList.contains('open')) {
      e.preventDefault();
      e.stopPropagation();
      closeShortcuts();
      return;
    }
    if (isEditing || e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === '?') {
      e.preventDefault();
      toggleShortcuts();
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      capturePhoto();
    } else if (e.code === 'Space') {
      e.preventDefault();
      togglePlayPause();
    }
  });

  window.addEventListener(WINDOW_VISIBILITY_EVENT, (ev: Event) => {
    const d = (ev as CustomEvent<{ id?: string }>).detail;
    if (d?.id === 'time-window') syncTelemetryVisibility();
  });
  window.addEventListener(UI_PREFS_CHANGE_EVENT, () => {
    syncTelemetryVisibility();
    if (!getUIPreferences().showSelectionReticle) {
      reticle.classList.remove('visible');
    }
  });

  syncPlayButton();
  syncTelemetryVisibility();

  // Reusable scratch vectors (0 per-frame GC!)
  const tmpTargetWorld = new THREE.Vector3();
  const tmpCamWorld = new THREE.Vector3();
  const tmpProj = new THREE.Vector3();
  const tmpScale = new THREE.Vector3();
  let lastTextSyncMs = 0;

  const update = () => {
    const prefs = getUIPreferences();
    const now = performance.now();
    const focused = getFocusedObject();

    // 1. Update 3D Selection Reticle every frame when focused & enabled
    if (
      prefs.showSelectionReticle &&
      focused?.mesh &&
      getCameraMode() !== 'surface' &&
      !document.body.classList.contains('cinema-mode')
    ) {
      focused.mesh.getWorldPosition(tmpTargetWorld);
      camera.getWorldPosition(tmpCamWorld);
      const distWorld = tmpCamWorld.distanceTo(tmpTargetWorld);
      tmpProj.copy(tmpTargetWorld).project(camera);

      // Show only when target is in front of camera and on-screen
      if (tmpProj.z > -1 && tmpProj.z < 1 && Math.abs(tmpProj.x) <= 1.05 && Math.abs(tmpProj.y) <= 1.05) {
        const sx = (tmpProj.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-tmpProj.y * 0.5 + 0.5) * window.innerHeight;

        const baseR =
          focused.data && 'radius' in focused.data && typeof focused.data.radius === 'number'
            ? focused.data.radius
            : focused.type === 'sun'
              ? 4.65
              : 1;
        focused.mesh.getWorldScale(tmpScale);
        const worldR = Math.max(1e-6, baseR * tmpScale.x);
        const fovRad =
          camera instanceof THREE.PerspectiveCamera
            ? THREE.MathUtils.degToRad(camera.fov)
            : Math.PI / 4;
        const pxRadius = (worldR / Math.max(distWorld, 1e-6)) * (window.innerHeight / (2 * Math.tan(fovRad / 2)));

        // Fade reticle smoothly once the planet already fills > 38% of screen height (keeps close-ups pristine!)
        const boxSize = Math.round(THREE.MathUtils.clamp(pxRadius * 2.35, 36, 260));
        const tooBig = pxRadius > window.innerHeight * 0.36;
        if (tooBig) {
          reticle.classList.remove('visible');
        } else {
          reticle.style.width = `${boxSize}px`;
          reticle.style.height = `${boxSize}px`;
          reticle.style.transform = `translate3d(${Math.round(sx - boxSize / 2)}px, ${Math.round(sy - boxSize / 2)}px, 0)`;
          reticle.classList.add('visible');
        }
      } else {
        reticle.classList.remove('visible');
      }
    } else if (reticle.classList.contains('visible')) {
      reticle.classList.remove('visible');
    }

    // 2. Throttle Telemetry DOM text updates to ~8 Hz for zero overhead
    if (now - lastTextSyncMs < 120) return;
    lastTextSyncMs = now;

    syncPlayButton();

    // Compute exact distance to focused object or Sun
    let distScene = 0;
    let label = 'Sun';
    if (focused?.mesh) {
      focused.mesh.getWorldPosition(tmpTargetWorld);
      camera.getWorldPosition(tmpCamWorld);
      distScene = tmpCamWorld.distanceTo(tmpTargetWorld);
      if (focused.data && 'name' in focused.data && typeof focused.data.name === 'string') {
        label = focused.data.name;
      }
    } else {
      const vCam = controls.getVirtualPosition?.();
      if (vCam) {
        distScene = Math.hypot(vCam.x, vCam.y, vCam.z);
      } else {
        sun.getWorldPosition(tmpTargetWorld);
        camera.getWorldPosition(tmpCamWorld);
        distScene = tmpCamWorld.distanceTo(tmpTargetWorld);
      }
    }

    const { distanceText, lightTimeText } = formatCosmicDistanceAndLightTime(distScene);
    const isoDate = config.date.toISOString().slice(0, 10);

    lastTargetName = label;
    lastDistText = distanceText;
    lastDateIso = isoDate;

    if (reticleTag.textContent !== `${label} · ${distanceText}`) {
      reticleTag.textContent = `${label} · ${distanceText}`;
    }

    if (!prefs.showTelemetryStrip || strip.classList.contains('hidden')) return;

    if (dateBtn.textContent !== isoDate) dateBtn.textContent = isoDate;
    if (targetSpan.textContent !== label) targetSpan.textContent = label;
    if (distSpan.textContent !== distanceText) distSpan.textContent = distanceText;
    const ltStr = `c · ${lightTimeText}`;
    if (lightSpan.textContent !== ltStr) lightSpan.textContent = ltStr;
  };

  return { update, capturePhoto, toggleShortcuts };
}
