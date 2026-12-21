/**
 * @file uiPreferences.ts
 * @description Persistent user-configurable toggles for all optional HUD & Discovery UI elements.
 * Exposed in the dedicated "UI" tab of the Settings popover and synchronized live via CustomEvent.
 */

export const UI_PREFS_CHANGE_EVENT = 'whiterabbit:ui-prefs-changed';
const STORAGE_KEY = 'whiterabbit_ui_prefs_v1';

export interface UIPreferences {
  /** Bottom-left Gaia-style mini telemetry strip (Date · Play/Pause · Distance · Light-time) */
  showTelemetryStrip: boolean;
  /** Subtle animated 3D targeting reticle around the focused celestial body */
  showSelectionReticle: boolean;
  /** Top-center Quick Search / Surprise Me / Passport / Photo pill */
  showQuickbar: boolean;
  /** Auto-dismissing Explore welcome chips on startup */
  showWelcomeChips: boolean;
  /** Focused-object 1-click Context Action Bar above the Dock */
  showContextBar: boolean;
  /** Include subtle NASA-style mission caption stamp on 1-click Photo Mode PNG snapshots */
  showPhotoStamp: boolean;
  /** Dynamic cartographic surface scale bar when zoomed closely onto a planet or moon */
  showScaleBar: boolean;
}

export const DEFAULT_UI_PREFERENCES: Readonly<UIPreferences> = {
  showTelemetryStrip: true,
  showSelectionReticle: true,
  showQuickbar: true,
  showWelcomeChips: true,
  showContextBar: true,
  showPhotoStamp: true,
  showScaleBar: true,
};

let currentPrefs: UIPreferences | null = null;

function loadFromStorage(): UIPreferences {
  const prefs: UIPreferences = { ...DEFAULT_UI_PREFERENCES };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Record<keyof UIPreferences, unknown>>;
        for (const key of Object.keys(DEFAULT_UI_PREFERENCES) as Array<keyof UIPreferences>) {
          if (typeof parsed[key] === 'boolean') {
            prefs[key] = parsed[key] as boolean;
          }
        }
      }
    }
  } catch {
    // ignore storage restrictions
  }
  return prefs;
}

export function getUIPreferences(): UIPreferences {
  if (!currentPrefs) {
    currentPrefs = loadFromStorage();
  }
  return currentPrefs;
}

export function setUIPreference<K extends keyof UIPreferences>(
  key: K,
  value: UIPreferences[K]
): void {
  const prefs = getUIPreferences();
  if (prefs[key] === value) return;
  prefs[key] = value;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    }
  } catch {
    // ignore storage restrictions
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(UI_PREFS_CHANGE_EVENT, { detail: { key, value, prefs: { ...prefs } } })
    );
  }
}

export function resetUIPreferences(): void {
  currentPrefs = { ...DEFAULT_UI_PREFERENCES };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(UI_PREFS_CHANGE_EVENT, { detail: { key: 'all', prefs: { ...currentPrefs } } })
    );
  }
}
