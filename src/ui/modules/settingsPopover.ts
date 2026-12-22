/**
 * @file settingsPopover.ts
 * @description Sleek glassmorphic top-right Settings / System / About popover that completely
 * replaces the legacy lil-gui menu, matching the language switcher & cosmic glass UI aesthetic.
 *
 * Tabs:
 * - Settings: Pure system/render controls (Ambient Light, Gamma, HD Surface Tiles S2, FPS Counter)
 * - System:   GPU / WebGL hardware limits & live star/mission counts
 * - About:    White Rabbit emblem (click to replay ALICE flyby), GitHub link & Credits/Notices
 */
import type * as THREE from 'three';
import { inspectRendererBackend, type AppRenderer } from '../../core/rendererTypes';
import {
  getPreferredBackend,
  hasBrowserWebGPU,
  setPreferredBackend,
} from '../../core/rendererTypes';
import { config } from '../../config';
import {
  getHdrRuntimeStatus,
  getHdrSettings,
  HDR_CHANGE_EVENT,
  isFxaaEnabled,
  isFxaaRuntimeActive,
  setFxaaEnabled,
  setHdrBloomStrength,
  setHdrEnabled,
  setHdrPeakLuminance,
} from '../../core/hdrPipeline';
import {
  computeDrsPixelRatio,
  getDetectedQualityTier,
  getDrsRuntimeState,
  getDrsTargetFps,
  getGraphicsQualityMode,
  getResolutionScaleOverride,
  getResolvedQualityTier,
  isIdleSuperResEnabled,
  QUALITY_CHANGE_EVENT,
  setDrsTargetFps,
  setGraphicsQualityMode,
  setIdleSuperResEnabled,
  setResolutionScaleOverride,
  type DrsTargetFps,
  type GraphicsQualityMode,
} from '../../core/qualityProfile';
import {
  getLiveSystemDiagnostics,
  setSystemDiagnosticsProfiling,
} from '../../core/systemDiagnostics';
import { LOCALE_CHANGE_EVENT, t } from '../../i18n';
import { UX_ICONS } from '../dockIcons';
import { windowManager } from '../WindowManager';
import { isZoomToCursorEnabled, setZoomToCursorEnabled } from '../../features/cameraNavigation';
import { escapeHtml } from '../../utils/safeHtml';
import { DISPLAY_SYNC_EVENT } from './visual';
import { getUIPreferences, setUIPreference, UI_PREFS_CHANGE_EVENT } from './uiPreferences';

export const SETTINGS_POPOVER_STATE_EVENT = 'whiterabbit:settings-popover-state';

export interface SettingsPopoverLayoutState {
  open: boolean;
  pinned: boolean;
  width: number;
  rightOffset: number;
}

let activePopoverState: SettingsPopoverLayoutState = {
  open: false,
  pinned: false,
  width: 296,
  rightOffset: 16,
};

export function getSettingsPopoverState(): SettingsPopoverLayoutState {
  return { ...activePopoverState };
}

interface SettingsPopoverDeps {
  renderer: AppRenderer;
  ambientLight: THREE.AmbientLight | null;
  starsRef: { value: THREE.Group | null };
}

interface StarManagerCounts {
  getCounts?: () => { total: number; visible: number };
}

const CREDITS_HTML = `
  <div style="padding: 18px 20px; color: #e2efff; line-height: 1.55; font-size: 13px;">
    <h3 style="margin: 0 0 8px; color: #fff; font-size: 15px;">Third-Party Content Notices</h3>
    <p style="margin: 0 0 12px; color: rgba(210,230,255,0.82);">White Rabbit includes scientific imagery, elevation datasets, 3D models, and catalogs from open sources:</p>
    <hr style="border: 0; border-bottom: 1px solid rgba(130,190,255,0.2); margin: 12px 0;">
    <h4 style="margin: 0 0 6px; color: #7ce2ff;">Planetary Imagery, DEMs &amp; Geography</h4>
    <ul style="padding-left: 18px; margin: 0 0 12px;">
      <li><strong>NASA / USGS / ESA / JAXA</strong>: Blue Marble Next Generation, Black Marble 500m Night Lights, LOLA/LRO, MOLA/MGS, MESSENGER, Magellan, Galileo, Cassini, Voyager &amp; New Horizons global maps.</li>
      <li><strong>Celestia Content</strong>: Moon &amp; planetary textures (Ernst et al. 2023, Paul Schenk, John Van Vliet, Ivan Rivera, Phil Stooke, FarGetaNik, Askaniy, Tom Patterson).</li>
      <li><strong>Natural Earth 1:10m, Eurostat GISCO NUTS &amp; geoBoundaries</strong>: Global country, state/region, and district boundaries &amp; populated places.</li>
      <li><strong>ESA Gaia DR3 &amp; AT-HYG v4.0</strong>: Deep 3D stellar catalog &amp; astrometry.</li>
    </ul>
    <h4 style="margin: 0 0 6px; color: #7ce2ff;">3D Spacecraft Models</h4>
    <ul style="padding-left: 18px; margin: 0 0 12px;">
      <li><strong>NASA 3D Resources (Public Domain)</strong>: ISS, Hubble, JWST, Cassini, Galileo, Juno, MRO, MAVEN, LRO, New Horizons, Parker Solar Probe, Pioneer 10, Rosetta, Ulysses, Voyager.</li>
      <li><strong>Tesla Roadster</strong>: "Tesla Roadster 2020" by metarex.4d (CC BY 4.0).</li>
    </ul>
    <h4 style="margin: 0 0 6px; color: #7ce2ff;">Fonts</h4>
    <p style="margin: 0;"><strong>Outfit</strong> &amp; <strong>Space Mono</strong> — SIL Open Font License 1.1.</p>
  </div>
`;

function ensureCreditsWindow(): void {
  if (windowManager.getWindow('credits-window')) return;
  const win = windowManager.createWindow('credits-window', 'Credits / Notices', {
    width: '480px',
    height: '520px',
    x: 120,
    y: 90,
    resizable: {
      minWidth: 340,
      maxWidth: 760,
      minHeight: 260,
    },
  });
  win.content.style.overflowY = 'auto';
  win.content.innerHTML = CREDITS_HTML;
  windowManager.hideWindow('credits-window');
}

interface HardwareInfo {
  gpuRaw: string;
  gpuShort: string;
  cores: string;
  maxTex: string;
  maxAniso: string;
  deviceRam: string;
}

function readHardwareInfo(renderer: AppRenderer): HardwareInfo {
  const bInfo = inspectRendererBackend(renderer);
  const gpuRaw = bInfo.gpuName || bInfo.backendName;
  // Extract full GPU model out of Chrome ANGLE wrapper while keeping (TM)/(R) intact (stop at PCI ID or backend)
  const angleMatch = gpuRaw.match(
    /ANGLE\s*\([^,]+,\s*(.+?)(?:\s*\(0x|\s+Direct3D|\s+OpenGL|\s+Vulkan|\s+Metal|,|$)/i
  );
  const gpuShort = angleMatch ? angleMatch[1].trim() : gpuRaw;
  const maxTexNum = bInfo.maxTextureSize || 0;
  const maxTex = maxTexNum >= 1024 ? `${Math.round(maxTexNum / 1024)}K px` : `${maxTexNum} px`;
  const maxAniso = bInfo.maxAnisotropy ? `${bInfo.maxAnisotropy}×` : '—';
  const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency}` : '—';
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;

  return {
    gpuRaw,
    gpuShort,
    cores,
    maxTex,
    maxAniso,
    deviceRam: mem ? `${mem} GB` : '—',
  };
}

function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function setupSettingsPopover(deps: SettingsPopoverDeps): void {
  if (typeof document === 'undefined' || document.getElementById('settings-popover-root')) return;

  ensureCreditsWindow();

  const root = document.createElement('div');
  root.id = 'settings-popover-root';
  root.className = 'settings-popover-root';

  const triggerBtn = document.createElement('button');
  triggerBtn.type = 'button';
  triggerBtn.className = 'settings-trigger-btn';
  triggerBtn.title = 'Settings';
  triggerBtn.setAttribute('aria-label', 'Settings');
  triggerBtn.setAttribute('aria-haspopup', 'dialog');
  triggerBtn.setAttribute('aria-expanded', 'false');
  triggerBtn.innerHTML = UX_ICONS.settings;

  const card = document.createElement('div');
  card.className = 'settings-popover-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Settings');

  // --- Tabs header ---
  const tabBar = document.createElement('div');
  tabBar.className = 'settings-tab-bar';
  const tabs: Array<{ id: 'settings' | 'ui' | 'system' | 'about'; label: string }> = [
    { id: 'settings', label: 'Settings' },
    { id: 'ui', label: 'UI' },
    { id: 'system', label: 'System' },
    { id: 'about', label: 'About' },
  ];

  const tabBtns = new Map<string, HTMLButtonElement>();
  const tabPanels = new Map<string, HTMLDivElement>();

  let currentTabId = 'settings';
  let isPinned = false;
  let liveRefreshTimer: number | null = null;

  const emitPopoverLayout = () => {
    const isOpen = card.classList.contains('open');
    const width = isOpen
      ? Math.max(card.offsetWidth || 0, currentTabId === 'system' ? 326 : 296)
      : 0;
    const rect = isOpen ? card.getBoundingClientRect() : null;
    const rightOffset = rect && rect.width > 0 ? Math.max(12, Math.round(window.innerWidth - rect.right)) : 16;
    activePopoverState = { open: isOpen, pinned: isPinned, width, rightOffset };
    window.dispatchEvent(new CustomEvent(SETTINGS_POPOVER_STATE_EVENT, { detail: activePopoverState }));
  };

  const stopSystemMonitor = () => {
    if (liveRefreshTimer !== null) {
      window.clearInterval(liveRefreshTimer);
      liveRefreshTimer = null;
    }
    setSystemDiagnosticsProfiling(false);
  };

  const syncSystemMonitorTimer = () => {
    const shouldRun = card.classList.contains('open') && currentTabId === 'system';
    if (shouldRun) {
      setSystemDiagnosticsProfiling(true);
      refreshLiveStats();
      if (liveRefreshTimer === null) {
        liveRefreshTimer = window.setInterval(refreshLiveStats, 500);
      }
    } else {
      stopSystemMonitor();
    }
  };

  const setActiveTab = (tabId: string) => {
    currentTabId = tabId;
    for (const [id, b] of tabBtns) b.classList.toggle('active', id === tabId);
    for (const [id, p] of tabPanels) p.style.display = id === tabId ? 'flex' : 'none';
    card.classList.toggle('system-wide', tabId === 'system');
    syncSystemMonitorTimer();
    if (card.classList.contains('open')) {
      requestAnimationFrame(emitPopoverLayout);
    }
  };

  for (const t of tabs) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'settings-tab-btn';
    b.textContent = t.label;
    b.addEventListener('click', () => setActiveTab(t.id));
    tabBar.appendChild(b);
    tabBtns.set(t.id, b);
  }

  // Pin toggle button so System / Settings stays open while orbiting, zooming, and testing
  const pinBtn = document.createElement('button');
  pinBtn.type = 'button';
  pinBtn.className = 'settings-pin-btn';
  pinBtn.setAttribute('aria-pressed', 'false');
  pinBtn.setAttribute('data-i18n-skip', '1');
  pinBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
  const syncPinUi = () => {
    pinBtn.classList.toggle('active', isPinned);
    card.classList.toggle('pinned', isPinned);
    pinBtn.setAttribute('aria-pressed', String(isPinned));
    pinBtn.title = isPinned
      ? 'Angepinnt (bleibt bei Interaktion offen) – Klicken zum Lösen'
      : 'Fenster anpinnen (bleibt beim Fliegen/Drehen offen)';
  };
  pinBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isPinned = !isPinned;
    syncPinUi();
    emitPopoverLayout();
  });
  syncPinUi();
  tabBar.appendChild(pinBtn);

  // --- Tab 1: Pure System Settings ---
  const settingsPanel = document.createElement('div');
  settingsPanel.className = 'settings-panel';

  const makeSlider = (
    label: string,
    min: number,
    max: number,
    step: number,
    getVal: () => number,
    onVal: (v: number) => void,
    fmt: (v: number) => string,
    targetPanel: HTMLElement = settingsPanel
  ) => {
    const row = document.createElement('div');
    row.className = 'settings-slider-row';
    const top = document.createElement('div');
    top.className = 'settings-row-head';
    const lbl = document.createElement('span');
    lbl.textContent = label;
    const valEl = document.createElement('span');
    valEl.className = 'settings-val';
    top.append(lbl, valEl);

    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'settings-range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);

    const sync = () => {
      const v = getVal();
      input.value = String(v);
      valEl.textContent = fmt(v);
    };
    sync();

    input.addEventListener('input', () => {
      const v = parseFloat(input.value);
      onVal(v);
      valEl.textContent = fmt(v);
    });

    row.append(top, input);
    targetPanel.appendChild(row);
    return sync;
  };

  const makeToggle = (
    label: string,
    getVal: () => boolean,
    onToggle: (v: boolean) => void,
    targetPanel: HTMLElement = settingsPanel
  ) => {
    const row = document.createElement('label');
    row.className = 'settings-toggle-row';
    const lbl = document.createElement('span');
    lbl.textContent = label;
    const sw = document.createElement('input');
    sw.type = 'checkbox';
    sw.className = 'settings-checkbox';
    const sync = () => {
      sw.checked = getVal();
    };
    sync();
    sw.addEventListener('change', () => onToggle(sw.checked));
    row.append(lbl, sw);
    targetPanel.appendChild(row);
    return sync;
  };

  const syncFns: Array<() => void> = [];

  // Graphics Quality segmented selector (Auto / Performance / Balanced / Ultra)
  const qualityRow = document.createElement('div');
  qualityRow.className = 'settings-slider-row';
  const qualityHead = document.createElement('div');
  qualityHead.className = 'settings-row-head';
  const qualityLbl = document.createElement('span');
  const qualityBadge = document.createElement('span');
  qualityBadge.className = 'settings-val';
  qualityHead.append(qualityLbl, qualityBadge);

  const qualitySeg = document.createElement('div');
  qualitySeg.className = 'settings-seg-group';
  const qualityModes: Array<{ id: GraphicsQualityMode; labelKey: string }> = [
    { id: 'auto', labelKey: 'Auto' },
    { id: 'performance', labelKey: 'Performance' },
    { id: 'balanced', labelKey: 'Balanced' },
    { id: 'ultra', labelKey: 'Ultra' },
  ];
  const qualityBtns = new Map<GraphicsQualityMode, HTMLButtonElement>();
  const tierLabel = (tier: string) => {
    if (tier === 'performance') return t('Performance');
    if (tier === 'balanced') return t('Balanced');
    return t('Ultra');
  };
  const syncQualityUi = () => {
    const mode = getGraphicsQualityMode();
    const resolved = getResolvedQualityTier();
    qualityLbl.textContent = t('Graphics Quality');
    qualityBadge.textContent =
      mode === 'auto' ? `${t('Auto')} → ${tierLabel(resolved)}` : tierLabel(resolved);
    for (const qm of qualityModes) {
      const btn = qualityBtns.get(qm.id);
      if (btn) {
        btn.textContent = t(qm.labelKey);
        btn.classList.toggle('active', mode === qm.id);
      }
    }
  };
  for (const qm of qualityModes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'settings-seg-btn';
    btn.addEventListener('click', () => {
      setGraphicsQualityMode(qm.id);
      syncQualityUi();
    });
    qualityBtns.set(qm.id, btn);
    qualitySeg.appendChild(btn);
  }
  syncQualityUi();
  syncFns.push(syncQualityUi);
  window.addEventListener(QUALITY_CHANGE_EVENT, syncQualityUi);
  qualityRow.append(qualityHead, qualitySeg);
  settingsPanel.appendChild(qualityRow);

  // Render Resolution slider (50%..100%) with 1-click Auto reset pill + Dynamic Idle Super-Resolution toggle
  const resRow = document.createElement('div');
  resRow.className = 'settings-slider-row';
  const resHead = document.createElement('div');
  resHead.className = 'settings-row-head';
  const resLbl = document.createElement('span');
  resLbl.textContent = 'Render Resolution';
  const resRight = document.createElement('span');
  resRight.className = 'settings-res-right';
  const resAutoBtn = document.createElement('button');
  resAutoBtn.type = 'button';
  resAutoBtn.className = 'settings-mini-pill';
  resAutoBtn.textContent = 'Auto';
  resAutoBtn.title = 'Reset render resolution to automatic quality preset budget';
  const resValEl = document.createElement('span');
  resValEl.className = 'settings-val';
  resValEl.setAttribute('data-i18n-skip', '1');
  resRight.append(resAutoBtn, resValEl);
  resHead.append(resLbl, resRight);

  const resInput = document.createElement('input');
  resInput.type = 'range';
  resInput.className = 'settings-range';
  resInput.min = '0.5';
  resInput.max = '1.0';
  resInput.step = '0.05';

  const syncResUi = () => {
    const manual = getResolutionScaleOverride();
    const nativeDpr = Math.max(window.devicePixelRatio || 1, 1);
    const effDpr = computeDrsPixelRatio(window.innerWidth, window.innerHeight, nativeDpr);
    const pct = Math.round((manual !== null ? manual : Math.min(1, effDpr / nativeDpr)) * 100);
    resLbl.textContent = t('Render Resolution');
    resAutoBtn.textContent = t('Auto');
    resAutoBtn.classList.toggle('active', manual === null);
    resInput.value = String(manual !== null ? manual : Math.max(0.5, Math.min(1.0, Math.round((effDpr / nativeDpr) * 20) / 20)));
    resValEl.textContent = `${pct}%`;
  };
  resInput.addEventListener('input', () => {
    setResolutionScaleOverride(parseFloat(resInput.value));
    syncResUi();
  });
  resAutoBtn.addEventListener('click', () => {
    setResolutionScaleOverride(null);
    syncResUi();
  });
  syncResUi();
  syncFns.push(syncResUi);
  window.addEventListener(QUALITY_CHANGE_EVENT, syncResUi);
  resRow.append(resHead, resInput);
  settingsPanel.appendChild(resRow);

  const idleRow = document.createElement('label');
  idleRow.className = 'settings-toggle-row';
  idleRow.title = 'Automatically renders at crisp native resolution when the camera is stationary, dropping instantly back to smooth motion resolution while moving.';
  const idleLbl = document.createElement('span');
  idleLbl.textContent = 'Idle Super-Resolution';
  const idleSwitch = document.createElement('input');
  idleSwitch.type = 'checkbox';
  idleSwitch.className = 'settings-checkbox';
  idleSwitch.checked = isIdleSuperResEnabled();
  idleSwitch.addEventListener('change', () => {
    setIdleSuperResEnabled(idleSwitch.checked);
  });
  const syncIdleUi = () => {
    idleLbl.textContent = t('Idle Super-Resolution');
    idleSwitch.checked = isIdleSuperResEnabled();
  };
  syncFns.push(syncIdleUi);
  window.addEventListener(QUALITY_CHANGE_EVENT, syncIdleUi);
  idleRow.append(idleLbl, idleSwitch);
  settingsPanel.appendChild(idleRow);

  // Star-safe lightweight FXAA toggle (auto-active whenever hardware MSAA is off)
  const fxaaRow = document.createElement('label');
  fxaaRow.className = 'settings-toggle-row';
  fxaaRow.title =
    'Lightweight star-preserving edge anti-aliasing (~0.3 ms GPU) that smooths planet silhouettes and orbits whenever hardware MSAA is off.';
  const fxaaLbl = document.createElement('span');
  fxaaLbl.textContent = 'Edge Smoothing (FXAA)';
  const fxaaSwitch = document.createElement('input');
  fxaaSwitch.type = 'checkbox';
  fxaaSwitch.className = 'settings-checkbox';
  fxaaSwitch.checked = isFxaaEnabled();
  fxaaSwitch.addEventListener('change', () => {
    setFxaaEnabled(fxaaSwitch.checked);
  });
  const syncFxaaUi = () => {
    fxaaLbl.textContent = t('Edge Smoothing (FXAA)');
    fxaaSwitch.checked = isFxaaEnabled();
  };
  syncFns.push(syncFxaaUi);
  window.addEventListener(HDR_CHANGE_EVENT, syncFxaaUi);
  fxaaRow.append(fxaaLbl, fxaaSwitch);
  settingsPanel.appendChild(fxaaRow);

  // FPS-Driven Dynamic Resolution Scaling (DRS) + Motion-Adaptive Shader LOD selector
  const drsRow = document.createElement('div');
  drsRow.className = 'settings-slider-row';
  drsRow.title =
    'Automatically scales render resolution (50%–100%) and motion shader LOD to hold your target FPS during interaction; Idle Super-Resolution still restores 100% sharpness at rest.';
  const drsHead = document.createElement('div');
  drsHead.className = 'settings-row-head';
  const drsLbl = document.createElement('span');
  drsLbl.textContent = 'Dynamic Scaling (DRS)';
  const drsStatusEl = document.createElement('span');
  drsStatusEl.className = 'settings-val';
  drsStatusEl.setAttribute('data-i18n-skip', '1');
  drsHead.append(drsLbl, drsStatusEl);

  const drsSeg = document.createElement('div');
  drsSeg.className = 'settings-seg-group';
  const drsModes: Array<{ value: DrsTargetFps; labelKey: string; rawLabel?: string }> = [
    { value: 0, labelKey: 'Off' },
    { value: 30, labelKey: '30 FPS', rawLabel: '30' },
    { value: 45, labelKey: '45 FPS', rawLabel: '45' },
    { value: 60, labelKey: '60 FPS', rawLabel: '60' },
  ];
  const drsBtns: Array<{ value: DrsTargetFps; btn: HTMLButtonElement; labelKey: string; rawLabel?: string }> = [];

  const syncDrsUi = () => {
    const target = getDrsTargetFps();
    const state = getDrsRuntimeState();
    const manualLocked = getResolutionScaleOverride() !== null;
    drsLbl.textContent = t('Dynamic Scaling (DRS)');
    if (manualLocked) {
      drsStatusEl.textContent = t('Manual');
    } else if (target === 0) {
      drsStatusEl.textContent = t('Off');
    } else {
      const pct = Math.round(state.currentScale * 100);
      drsStatusEl.textContent = `${pct}% · ${target} FPS`;
    }
    for (const item of drsBtns) {
      item.btn.textContent = item.rawLabel ? `${item.rawLabel} FPS` : t(item.labelKey);
      item.btn.classList.toggle('active', !manualLocked && target === item.value);
    }
  };

  for (const item of drsModes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'settings-seg-btn';
    btn.setAttribute('data-i18n-skip', '1');
    btn.addEventListener('click', () => {
      setDrsTargetFps(item.value);
      syncDrsUi();
      syncResUi();
    });
    drsBtns.push({ ...item, btn });
    drsSeg.appendChild(btn);
  }
  syncDrsUi();
  syncFns.push(syncDrsUi);
  window.addEventListener(QUALITY_CHANGE_EVENT, syncDrsUi);
  drsRow.append(drsHead, drsSeg);
  settingsPanel.appendChild(drsRow);

  if (deps.ambientLight) {
    const light = deps.ambientLight;
    syncFns.push(
      makeSlider(
        'Ambient Light',
        0,
        5,
        0.05,
        () => light.intensity,
        (v) => {
          light.intensity = v;
        },
        (v) => v.toFixed(2)
      )
    );
  }

  syncFns.push(
    makeSlider(
      'Gamma',
      0.1,
      5,
      0.05,
      () => config.gamma,
      (v) => {
        config.gamma = v;
        deps.renderer.toneMappingExposure = v;
      },
      (v) => v.toFixed(2)
    )
  );

  // HDR Mode toggle + capability badge + conditional Peak Brightness & Bloom sliders
  const hdrRow = document.createElement('label');
  hdrRow.className = 'settings-toggle-row';
  const hdrLabelWrap = document.createElement('span');
  hdrLabelWrap.className = 'settings-hdr-label';
  const hdrLabelText = document.createElement('span');
  hdrLabelText.textContent = 'HDR Mode';
  const hdrCapBadge = document.createElement('span');
  hdrCapBadge.className = 'settings-hdr-badge';
  hdrCapBadge.setAttribute('data-i18n-skip', '1');
  hdrLabelWrap.append(hdrLabelText, hdrCapBadge);
  const hdrSwitch = document.createElement('input');
  hdrSwitch.type = 'checkbox';
  hdrSwitch.className = 'settings-checkbox';
  hdrRow.append(hdrLabelWrap, hdrSwitch);
  settingsPanel.appendChild(hdrRow);

  const hdrSubBox = document.createElement('div');
  hdrSubBox.className = 'settings-hdr-sub';
  settingsPanel.appendChild(hdrSubBox);

  const syncHdrPeak = makeSlider(
    'HDR Peak Brightness',
    1.5,
    6.0,
    0.1,
    () => getHdrSettings().peakLuminance,
    (v) => setHdrPeakLuminance(v),
    (v) => `${v.toFixed(1)}×`,
    hdrSubBox
  );
  const syncHdrBloom = makeSlider(
    'HDR Bloom',
    0,
    1.5,
    0.05,
    () => getHdrSettings().bloomStrength,
    (v) => setHdrBloomStrength(v),
    (v) => `${Math.round(v * 100)}%`,
    hdrSubBox
  );

  const syncHdrUi = () => {
    const status = getHdrRuntimeStatus();
    hdrSwitch.checked = status.enabled;
    hdrSubBox.style.display = status.enabled ? 'flex' : 'none';
    if (status.extendedHdrActive) {
      hdrCapBadge.textContent = 'HDR16F';
      hdrCapBadge.className = 'settings-hdr-badge active';
    } else if (status.displaySupportsHdr) {
      hdrCapBadge.textContent = 'HDR';
      hdrCapBadge.className = 'settings-hdr-badge ready';
    } else {
      hdrCapBadge.textContent = 'SDR';
      hdrCapBadge.className = 'settings-hdr-badge sdr';
    }
    syncHdrPeak();
    syncHdrBloom();
  };
  hdrSwitch.addEventListener('change', () => {
    setHdrEnabled(hdrSwitch.checked, { allowReload: true });
    syncHdrUi();
  });
  syncHdrUi();
  syncFns.push(syncHdrUi);
  window.addEventListener(HDR_CHANGE_EVENT, () => {
    syncHdrUi();
    if (card.classList.contains('open') && currentTabId === 'system') {
      refreshLiveStats();
    }
  });

  // WebGPU Renderer toggle (switches between native WebGPU and WebGL2 TSL fallback via clean reload)
  const webgpuRow = document.createElement('label');
  webgpuRow.className = 'settings-toggle-row';
  const webgpuSupported = hasBrowserWebGPU();
  webgpuRow.title = webgpuSupported
    ? 'Wechselt zwischen WebGPU und WebGL2 (lädt die Seite kurz neu)'
    : 'WebGPU wird von diesem Browser nicht unterstützt (WebGL2-Fallback aktiv)';
  const webgpuLabelWrap = document.createElement('span');
  webgpuLabelWrap.className = 'settings-hdr-label';
  const webgpuLabelText = document.createElement('span');
  webgpuLabelText.textContent = 'WebGPU';
  webgpuLabelText.setAttribute('data-i18n-skip', '1');
  const webgpuBadge = document.createElement('span');
  webgpuBadge.className = 'settings-hdr-badge';
  webgpuBadge.setAttribute('data-i18n-skip', '1');
  webgpuLabelWrap.append(webgpuLabelText, webgpuBadge);
  const webgpuSwitch = document.createElement('input');
  webgpuSwitch.type = 'checkbox';
  webgpuSwitch.className = 'settings-checkbox';
  webgpuSwitch.disabled = !webgpuSupported;
  webgpuRow.append(webgpuLabelWrap, webgpuSwitch);
  settingsPanel.appendChild(webgpuRow);

  const syncWebGpuUi = () => {
    const wantsWebGpu = webgpuSupported && getPreferredBackend() === 'webgpu';
    webgpuSwitch.checked = wantsWebGpu;
    if (wantsWebGpu) {
      webgpuBadge.textContent = 'WebGPU';
      webgpuBadge.className = 'settings-hdr-badge active';
    } else {
      webgpuBadge.textContent = 'WebGL2';
      webgpuBadge.className = 'settings-hdr-badge sdr';
    }
  };
  webgpuSwitch.addEventListener('change', () => {
    setPreferredBackend(webgpuSwitch.checked ? 'webgpu' : 'webgl');
  });
  syncWebGpuUi();
  syncFns.push(syncWebGpuUi);

  syncFns.push(
    makeToggle(
      'HD Surface Tiles (S2)',
      () => config.enableS2Terrain,
      (v) => {
        config.enableS2Terrain = v;
      }
    )
  );

  syncFns.push(
    makeToggle(
      'Zoom to Cursor',
      () => isZoomToCursorEnabled(),
      (v) => {
        setZoomToCursorEnabled(v);
      }
    )
  );

  // --- Tab 2: Dedicated Optional UI / Interface Section ---
  const uiPanel = document.createElement('div');
  uiPanel.className = 'settings-panel';

  syncFns.push(
    makeToggle(
      'Telemetry Strip',
      () => getUIPreferences().showTelemetryStrip,
      (v) => setUIPreference('showTelemetryStrip', v),
      uiPanel
    )
  );
  syncFns.push(
    makeToggle(
      '3D Target Reticle',
      () => getUIPreferences().showSelectionReticle,
      (v) => setUIPreference('showSelectionReticle', v),
      uiPanel
    )
  );
  syncFns.push(
    makeToggle(
      'Quick Search Bar',
      () => getUIPreferences().showQuickbar,
      (v) => setUIPreference('showQuickbar', v),
      uiPanel
    )
  );
  syncFns.push(
    makeToggle(
      'Context Action Bar',
      () => getUIPreferences().showContextBar,
      (v) => setUIPreference('showContextBar', v),
      uiPanel
    )
  );
  syncFns.push(
    makeToggle(
      'Explore Welcome Chips',
      () => getUIPreferences().showWelcomeChips,
      (v) => setUIPreference('showWelcomeChips', v),
      uiPanel
    )
  );
  syncFns.push(
    makeToggle(
      'Photo Mission Stamp',
      () => getUIPreferences().showPhotoStamp,
      (v) => setUIPreference('showPhotoStamp', v),
      uiPanel
    )
  );
  syncFns.push(
    makeToggle(
      'Surface Scale Bar',
      () => getUIPreferences().showScaleBar,
      (v) => setUIPreference('showScaleBar', v),
      uiPanel
    )
  );

  // 1-click Reset Window Layout button (restores all dragged/resized windows & Radar to clean 4-corner defaults)
  const resetLayoutBtn = document.createElement('button');
  resetLayoutBtn.type = 'button';
  resetLayoutBtn.className = 'settings-reset-layout-btn';
  resetLayoutBtn.innerHTML = `${UX_ICONS.resetLayout}<span>Reset Window Layout</span>`;
  resetLayoutBtn.addEventListener('click', () => {
    windowManager.resetLayout();
    resetLayoutBtn.classList.add('done');
    window.setTimeout(() => resetLayoutBtn.classList.remove('done'), 900);
  });
  uiPanel.appendChild(resetLayoutBtn);

  window.addEventListener(UI_PREFS_CHANGE_EVENT, () => {
    for (const fn of syncFns) fn();
  });

  // --- Tab 3: Live System Resource & Debug Monitor ---
  const systemPanel = document.createElement('div');
  systemPanel.className = 'settings-panel settings-sys-panel';
  const hw = readHardwareInfo(deps.renderer);

  const liveMetricsContainer = document.createElement('div');
  liveMetricsContainer.className = 'settings-sys-live';
  systemPanel.appendChild(liveMetricsContainer);

  let copyFeedbackActive = false;
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'settings-about-btn settings-sys-copy-btn';
  const syncCopyBtnLabel = () => {
    if (!copyFeedbackActive) {
      copyBtn.textContent = `📋 ${t('Copy Debug Snapshot')}`;
    }
  };
  syncCopyBtnLabel();
  copyBtn.addEventListener('click', () => {
    const snap = getLiveSystemDiagnostics();
    const payload = {
      hardware: hw,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        dpr: Number((window.devicePixelRatio || 1).toFixed(2)),
      },
      diagnostics: snap,
    };
    const text = JSON.stringify(payload, null, 2);
    void navigator.clipboard?.writeText(text).then(
      () => {
        copyFeedbackActive = true;
        copyBtn.textContent = `✓ ${t('Copied!')}`;
        window.setTimeout(() => {
          copyFeedbackActive = false;
          syncCopyBtnLabel();
        }, 1200);
      },
      () => {
        copyFeedbackActive = false;
        syncCopyBtnLabel();
      }
    );
  });
  window.addEventListener(LOCALE_CHANGE_EVENT, () => {
    syncQualityUi();
    syncCopyBtnLabel();
    if (card.classList.contains('open') && currentTabId === 'system') {
      refreshLiveStats();
    }
  });
  systemPanel.appendChild(copyBtn);

  const refreshLiveStats = () => {
    const snap = getLiveSystemDiagnostics();
    const mgr = deps.starsRef.value?.userData?.manager as StarManagerCounts | undefined;
    const starCounts = mgr?.getCounts ? mgr.getCounts() : null;
    const dpr = (window.devicePixelRatio || 1).toFixed(1);

    if (!snap) {
      liveMetricsContainer.innerHTML = `<div class="settings-sys-block"><div class="settings-sys-label">${escapeHtml(t('Live Monitor'))}</div><div class="settings-sys-gpu">${escapeHtml(t('Initializing…'))}</div></div>`;
      return;
    }

    const fpsClass = snap.fps >= 50 ? 'good' : snap.fps >= 30 ? 'warn' : 'bad';
    const budgetMs = 16.67;
    const cpuPct = Math.min(100, (snap.cpuUpdateAvgMs / budgetMs) * 100);
    const gpuPct = Math.min(100 - cpuPct, (snap.gpuSubmitAvgMs / budgetMs) * 100);

    const ramText =
      snap.heapUsedMB !== null
        ? `${snap.heapUsedMB.toFixed(0)} / ${(snap.heapTotalMB ?? snap.heapUsedMB).toFixed(0)} MB`
        : hw.deviceRam;
    const ramPct =
      snap.heapUsedMB !== null && snap.heapLimitMB && snap.heapLimitMB > 0
        ? Math.min(100, Math.round((snap.heapUsedMB / snap.heapLimitMB) * 100))
        : snap.heapUsedMB !== null && snap.heapTotalMB && snap.heapTotalMB > 0
          ? Math.min(100, Math.round((snap.heapUsedMB / snap.heapTotalMB) * 100))
          : 0;

    const s2Dl = snap.s2.activeReq + snap.s2.queuedReq;
    const s2BodySummary =
      snap.s2.bodies.length > 0
        ? snap.s2.bodies
            .slice(0, 3)
            .map(
              (b) =>
                `${b.id.charAt(0).toUpperCase() + b.id.slice(1)} ${b.visible}/${b.loaded}`
            )
            .join(' · ')
        : t('None active');

    const earthHdText =
      snap.earthHd.cached > 0 || snap.earthHd.inFlight > 0
        ? `${snap.earthHd.visible} / ${snap.earthHd.cached}${snap.earthHd.inFlight > 0 ? ` · ↓${snap.earthHd.inFlight}` : ''}`
        : t('Idle');

    const starsText = starCounts
      ? `${formatCompactCount(starCounts.visible)} / ${formatCompactCount(starCounts.total)}`
      : `${formatCompactCount(snap.stars.visible)} / ${formatCompactCount(snap.stars.total)}`;

    const procHtml =
      snap.activeProcesses.length > 0
        ? snap.activeProcesses
            .slice(0, 6)
            .map(
              (p) =>
                `<span class="settings-sys-pill is-${p.kind}"><strong>${escapeHtml(p.label)}</strong> ${escapeHtml(p.detail)}</span>`
            )
            .join('')
        : `<span class="settings-sys-pill is-idle">${escapeHtml(t('Idle — no active downloads'))}</span>`;

    const subText =
      snap.topSubsystems.length > 0
        ? `${t('Top CPU')}: ${snap.topSubsystems
            .map((s) => `${s.name} ${s.ms.toFixed(1)}ms`)
            .join(' · ')}`
        : `${t('Top CPU')}: —`;
    const subHtml = `<div class="settings-sys-subrow" title="${escapeHtml(subText)}">${escapeHtml(subText)}</div>`;
    const layersText = snap.activeLayers.length > 0 ? snap.activeLayers.join(' · ') : '—';
    const errBadgeHtml =
      snap.errorCount > 0
        ? `<span class="settings-sys-err-badge" title="${escapeHtml(
            snap.recentErrors.map((e) => `[${e.time}] ${e.message}`).join('\n')
          )}">⚠ ${snap.errorCount}</span>`
        : '';

    const renderW = deps.renderer.domElement.width || window.innerWidth;
    const renderH = deps.renderer.domElement.height || window.innerHeight;
    const effDpr = (deps.renderer.getPixelRatio() || 1).toFixed(2).replace(/\.00$/, '.0');
    const resolvedTier = getResolvedQualityTier();
    const modeLabel =
      getGraphicsQualityMode() === 'auto'
        ? `${t('Auto')} (${tierLabel(getDetectedQualityTier())})`
        : tierLabel(resolvedTier);

    const backendInfo = inspectRendererBackend(deps.renderer);
    const depthMode = backendInfo.reversedDepthBuffer ? 'Rev-Z 32F' : 'Log-Z';
    const msaaLabel =
      backendInfo.msaaSamples > 0
        ? `MSAA ${backendInfo.msaaSamples}×`
        : isFxaaRuntimeActive()
          ? 'FXAA'
          : 'MSAA Off';
    const tmLabel = deps.renderer.toneMapping === 6 ? 'AgX' : 'ACES'; // THREE.AgXToneMapping === 6
    const backendLabel = backendInfo.backendName;
    const drsState = getDrsRuntimeState();
    const drsModeTag = drsState.idleSuperResActive
      ? ' · Auto-HD'
      : drsState.motionLodActive
        ? ' · Motion-LOD'
        : '';
    const drsSummary = drsState.enabled
      ? `DRS ${Math.round(drsState.currentScale * 100)}% (${drsState.targetFps} FPS${drsModeTag})`
      : drsState.idleSuperResActive
        ? 'DRS Off · Auto-HD'
        : drsState.motionLodActive
          ? 'DRS Off · Motion-LOD'
          : 'DRS Off';

    liveMetricsContainer.innerHTML = `
      <div class="settings-sys-block settings-sys-perf-hero">
        <div class="settings-sys-hero-top">
          <div class="settings-sys-fps is-${fpsClass}">${snap.fps} <span>FPS</span></div>
          <div class="settings-sys-frame-ms">
            <span>${snap.frameAvgMs.toFixed(1)} ms</span>
            <small>p95 ${snap.frameP95Ms.toFixed(1)} ms</small>
          </div>
        </div>
        <div class="settings-sys-bar" title="Frame budget (16.7 ms = 60 FPS)">
          <div class="settings-sys-bar-cpu" style="width:${cpuPct.toFixed(1)}%"></div>
          <div class="settings-sys-bar-gpu" style="width:${gpuPct.toFixed(1)}%"></div>
        </div>
        <div class="settings-sys-bar-legend">
          <span><i class="dot-cpu"></i>CPU ${snap.cpuUpdateAvgMs.toFixed(1)} ms</span>
          <span><i class="dot-gpu"></i>GPU ${snap.gpuSubmitAvgMs.toFixed(1)} ms</span>
        </div>
      </div>

      <div class="settings-sys-grid">
        <div class="settings-sys-cell">
          <span>${escapeHtml(t('RAM (JS Heap)'))}</span>
          <strong>${escapeHtml(ramText)}</strong>
          ${ramPct > 0 ? `<div class="settings-sys-mini-bar"><div style="width:${ramPct}%"></div></div>` : ''}
        </div>
        <div class="settings-sys-cell">
          <span>${escapeHtml(t('VRAM (Est.)'))}</span>
          <strong>~${snap.estimatedVramMB} MB</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${escapeHtml(t('Draw Calls'))}</span>
          <strong>${snap.drawCalls.toLocaleString()}</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${escapeHtml(t('Triangles'))}</span>
          <strong>${formatCompactCount(snap.triangles)}</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${escapeHtml(t('Textures / Shaders'))}</span>
          <strong>${snap.textures.toLocaleString()} · ${snap.programs}</strong>
        </div>
        <div class="settings-sys-cell">
          <span>${escapeHtml(t('Geometries'))}</span>
          <strong>${snap.geometries.toLocaleString()}</strong>
        </div>
      </div>

      <div class="settings-sys-block">
        <div class="settings-sys-label">${escapeHtml(t('Loaded Tiles & Catalogs'))}</div>
        <div class="settings-sys-kv">
          <span>${escapeHtml(t('S2 Terrain Tiles'))}</span>
          <strong>${snap.s2.visible} / ${snap.s2.loaded}${s2Dl > 0 ? ` · ↓${s2Dl}` : ''}</strong>
        </div>
        <div class="settings-sys-subnote">${escapeHtml(s2BodySummary)}</div>
        <div class="settings-sys-kv">
          <span>${escapeHtml(t('Earth HD Tiles'))}</span>
          <strong>${escapeHtml(earthHdText)}</strong>
        </div>
        <div class="settings-sys-kv">
          <span>${escapeHtml(t('Visible Stars'))}</span>
          <strong>${escapeHtml(starsText)}</strong>
        </div>
      </div>

      <div class="settings-sys-block">
        <div class="settings-sys-label-row">
          <span class="settings-sys-label">${escapeHtml(t('Active Processes'))}</span>
          ${errBadgeHtml}
        </div>
        <div class="settings-sys-subrow settings-sys-cam" title="${escapeHtml(snap.cameraContext.summary)}">${escapeHtml(snap.cameraContext.summary)}</div>
        <div class="settings-sys-subrow" title="${escapeHtml(layersText)}">Layers: ${escapeHtml(layersText)}</div>
        <div class="settings-sys-pills">${procHtml}</div>
        ${subHtml}
      </div>

      <div class="settings-sys-block settings-sys-hw">
        <div class="settings-sys-label">${escapeHtml(t('Hardware'))} · ${escapeHtml(modeLabel)} · BUILD ${escapeHtml(snap.buildHash)}</div>
        <div class="settings-sys-gpu" title="${escapeHtml(hw.gpuRaw)}">${escapeHtml(hw.gpuShort)}</div>
        <div class="settings-sys-subnote">${escapeHtml(hw.cores)} ${escapeHtml(t('cores'))} · ${renderW}×${renderH} (@${effDpr}× / ${dpr}×) · ${escapeHtml(drsSummary)}</div>
        <div class="settings-sys-subnote">${escapeHtml(t('Display'))}: ${snap.hdr.displaySupportsHdr ? 'HDR' : 'SDR'} · ${escapeHtml(snap.hdr.modeLabel)} · ${backendLabel} · ${msaaLabel} · ${depthMode} · ${tmLabel} · ${escapeHtml(t('Max Texture'))} ${escapeHtml(hw.maxTex)}</div>
      </div>
    `;
  };

  // --- Tab 3: About, Credits & Quick Feedback ---
  const aboutPanel = document.createElement('div');
  aboutPanel.className = 'settings-panel settings-about-panel';
  aboutPanel.innerHTML = `
    <img src="./assets/images/WhiteRabbit.webp" alt="White Rabbit" title="Click to launch ALICE flyby!" class="settings-about-logo">
    <div class="settings-about-actions">
      <a href="https://github.com/IraGraves/white-rabbit" target="_blank" rel="noopener noreferrer" class="settings-about-btn">GitHub ↗</a>
      <button type="button" class="settings-about-btn" id="settings-open-credits">Credits / Notices</button>
    </div>
    <details class="settings-feedback-box">
      <summary class="settings-feedback-summary">💬 Feedback / Bug</summary>
      <div class="settings-feedback-form">
        <select id="wr-fb-cat" class="settings-fb-select">
          <option value="suggestion">Suggestion</option>
          <option value="bug">Bug</option>
          <option value="visual">Visual</option>
          <option value="performance">Performance</option>
        </select>
        <textarea id="wr-fb-msg" class="settings-fb-text" rows="3" maxlength="2000" placeholder="Idea or bug report…"></textarea>
        <button type="button" id="wr-fb-send" class="settings-about-btn settings-fb-send">Send Feedback</button>
        <div id="wr-fb-status" class="settings-fb-status"></div>
      </div>
    </details>
  `;
  const logoImg = aboutPanel.querySelector('.settings-about-logo');
  logoImg?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('replay-alice-flyby'));
    closePopover();
  });
  const creditsBtn = aboutPanel.querySelector('#settings-open-credits');
  creditsBtn?.addEventListener('click', () => {
    windowManager.toggleWindow('credits-window');
    closePopover();
  });
  const fbSendBtn = aboutPanel.querySelector('#wr-fb-send') as HTMLButtonElement | null;
  const fbCatEl = aboutPanel.querySelector('#wr-fb-cat') as HTMLSelectElement | null;
  const fbMsgEl = aboutPanel.querySelector('#wr-fb-msg') as HTMLTextAreaElement | null;
  const fbStatusEl = aboutPanel.querySelector('#wr-fb-status') as HTMLDivElement | null;
  fbSendBtn?.addEventListener('click', async () => {
    const message = (fbMsgEl?.value || '').trim();
    if (message.length < 3) {
      if (fbStatusEl) fbStatusEl.textContent = 'Please enter at least 3 characters.';
      return;
    }
    if (fbSendBtn) fbSendBtn.disabled = true;
    if (fbStatusEl) fbStatusEl.textContent = 'Sending…';
    try {
      const resp = await fetch('https://whiterabbit-share-links.live-clouds-mirror.workers.dev/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'human',
          category: fbCatEl?.value || 'suggestion',
          message,
          sceneUrl: window.location.href,
          context: {
            locale: document.documentElement.lang || 'en',
            viewport: `${window.innerWidth}x${window.innerHeight}`,
            isMobile: document.body.classList.contains('is-mobile'),
          },
        }),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      if (fbMsgEl) fbMsgEl.value = '';
      if (fbStatusEl) fbStatusEl.textContent = '✓ Saved — thank you!';
    } catch {
      if (fbStatusEl) fbStatusEl.textContent = 'Could not send (offline?)';
    } finally {
      if (fbSendBtn) fbSendBtn.disabled = false;
    }
  });

  tabPanels.set('settings', settingsPanel);
  tabPanels.set('ui', uiPanel);
  tabPanels.set('system', systemPanel);
  tabPanels.set('about', aboutPanel);

  card.append(tabBar, settingsPanel, uiPanel, systemPanel, aboutPanel);
  setActiveTab('settings');

  const closePopover = (force = false) => {
    if (!force && isPinned) return;
    if (card.classList.contains('open')) {
      card.classList.remove('open');
      triggerBtn.classList.remove('active');
      triggerBtn.setAttribute('aria-expanded', 'false');
      if (force) {
        isPinned = false;
        syncPinUi();
      }
      stopSystemMonitor();
      emitPopoverLayout();
    }
  };

  triggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = card.classList.toggle('open');
    triggerBtn.classList.toggle('active', isOpen);
    triggerBtn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      for (const fn of syncFns) fn();
      syncSystemMonitorTimer();
      requestAnimationFrame(emitPopoverLayout);
    } else {
      isPinned = false;
      syncPinUi();
      stopSystemMonitor();
      emitPopoverLayout();
    }
  });

  card.addEventListener('click', (e) => e.stopPropagation());
  card.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  document.addEventListener('click', () => closePopover(false));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePopover(true);
  });
  window.addEventListener(DISPLAY_SYNC_EVENT, () => {
    for (const fn of syncFns) fn();
  });

  root.append(triggerBtn, card);
  document.body.appendChild(root);
}
