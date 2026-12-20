/**
 * @file autoScale.ts
 * @description Smooth, reversible automatic 1:1 Realistic Scale manager.
 *
 * When focusing spacecraft, orbital fleets, Earth constellations, eclipses, or close surface
 * targets while an exaggerated overview `planetScale` is active, automatically switches to
 * true 1:1 physical scale so orbits never collide with oversized planets, and seamlessly
 * restores the user's prior scale preset when exiting back to solar-system overview.
 */
import { config, REAL_PLANET_SCALE_FACTOR } from '../config';
import { FOCUS_CHANGE_EVENT, getFocusedObject, showFocusNotification } from './focusMode';

export interface ScaleControlBridge {
  setScalePreset: (preset: string) => void;
  setCustomScale?: (planetScale: number, sunScale: number, presetLabel: string) => void;
  getPreset: () => string;
}

interface SavedScaleState {
  planetScale: number;
  sunScale: number;
  preset: string;
}

let bridge: ScaleControlBridge | null = null;
let savedState: SavedScaleState | null = null;
let autoRealScaleActive = false;
let autoEnabled = true;

const REAL_SCALE_THRESHOLD = 1.05 / REAL_PLANET_SCALE_FACTOR; // ~1.05x real

export function registerScaleControlBridge(b: ScaleControlBridge): void {
  bridge = b;
}

export function isAutoRealScaleActive(): boolean {
  return autoRealScaleActive;
}

export function setAutoRealScaleEnabled(enabled: boolean): void {
  autoEnabled = enabled;
  if (!enabled && autoRealScaleActive) {
    restoreAutoRealScale(true);
  }
}

export function isAutoRealScaleEnabled(): boolean {
  return autoEnabled;
}

/**
 * Returns the active global Solar System scale preset ('Realistic', 'Artistic', or 'Custom').
 */
export function getScalePreset(): string {
  if (bridge) {
    return bridge.getPreset();
  }
  return config.planetScale <= REAL_SCALE_THRESHOLD ? 'Realistic' : 'Artistic';
}

/**
 * Explicitly applies a global Solar System scale preset ('Realistic' | 'Artistic')
 * for the Sun and all planets/moons, syncing the System tab and Finder UI.
 */
export function applyScalePreset(preset: 'Realistic' | 'Artistic'): void {
  notifyManualScaleOverride();
  if (!bridge) return;
  bridge.setScalePreset(preset);
  showFocusNotification(
    preset === 'Realistic' ? 'Scale: Realistic (1:1)' : 'Scale: Artistic (500×)'
  );
}

/**
 * Switches to true 1:1 physical scale if currently exaggerated, remembering the previous state.
 */
export function ensureAutoRealScale(reason?: string): boolean {
  if (!autoEnabled || !bridge) return false;
  if (config.planetScale <= REAL_SCALE_THRESHOLD) {
    return false; // Already at 1:1 realistic scale
  }

  if (!autoRealScaleActive) {
    savedState = {
      planetScale: config.planetScale,
      sunScale: config.sunScale,
      preset: bridge.getPreset(),
    };
    autoRealScaleActive = true;
    bridge.setScalePreset('Realistic');
    showFocusNotification(reason ? `1:1 Real Scale (${reason})` : '1:1 Real Scale (Auto)');
    window.dispatchEvent(new CustomEvent('whiterabbit:autoscale-changed', { detail: { active: true } }));
    return true;
  }
  return false;
}

/**
 * Restores the user's previous overview scale when leaving a close 1:1 target.
 */
export function restoreAutoRealScale(silent: boolean = false): boolean {
  if (!autoRealScaleActive || !savedState || !bridge) return false;
  const prev = savedState;
  savedState = null;
  autoRealScaleActive = false;

  if (prev.preset === 'Artistic' || prev.preset === 'Realistic') {
    bridge.setScalePreset(prev.preset);
  } else if (bridge.setCustomScale) {
    bridge.setCustomScale(prev.planetScale, prev.sunScale, prev.preset);
  } else {
    bridge.setScalePreset('Artistic');
  }

  if (!silent) {
    showFocusNotification(`Restored ${prev.preset} Scale`);
  }
  window.dispatchEvent(new CustomEvent('whiterabbit:autoscale-changed', { detail: { active: false } }));
  return true;
}

/**
 * If the user manually changes scale in System tab while auto-scale is active,
 * release the auto-restore lock so we never overwrite explicit user intent.
 */
export function notifyManualScaleOverride(): void {
  if (autoRealScaleActive) {
    autoRealScaleActive = false;
    savedState = null;
    window.dispatchEvent(new CustomEvent('whiterabbit:autoscale-changed', { detail: { active: false } }));
  }
}

/**
 * Synchronously aligns auto-real-scale BEFORE focusOnObject() computes framing distance
 * so switching between 1:1 probes (e.g. Apollo 11) and enlarged Artistic planets never
 * computes a target camera distance using the stale pre-switch planetScale!
 */
export function syncAutoRealScaleForTarget(
  focused: { type?: string; data?: unknown } | null
): void {
  if (!focused) {
    if (autoRealScaleActive) {
      restoreAutoRealScale(false);
    }
    return;
  }

  const needsRealScale =
    focused.type === 'probe' ||
    Boolean((focused.data as { requiresRealScale?: boolean })?.requiresRealScale);
  if (needsRealScale) {
    ensureAutoRealScale((focused.data as { name?: string })?.name || 'Spacecraft');
  } else if (autoRealScaleActive) {
    restoreAutoRealScale(true);
  }
}

let listenerBound = false;
export function initAutoRealScaleListener(): void {
  if (listenerBound || typeof window === 'undefined') return;
  listenerBound = true;

  window.addEventListener(FOCUS_CHANGE_EVENT, () => {
    syncAutoRealScaleForTarget(getFocusedObject());
  });
}
