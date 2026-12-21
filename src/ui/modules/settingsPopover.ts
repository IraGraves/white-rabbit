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
import { config } from '../../config';
import { missionData } from '../../data/missions';
import { UX_ICONS } from '../dockIcons';
import { windowManager } from '../WindowManager';
import { isZoomToCursorEnabled, setZoomToCursorEnabled } from '../../features/cameraNavigation';
import { DISPLAY_SYNC_EVENT } from './visual';
import { getUIPreferences, setUIPreference, UI_PREFS_CHANGE_EVENT } from './uiPreferences';

interface SettingsPopoverDeps {
  renderer: THREE.WebGLRenderer;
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

function buildSystemDiagnosticsHtml(renderer: THREE.WebGLRenderer): string {
  const gl = renderer.getContext();
  if (!gl) return '<div class="settings-sys-row">WebGL unavailable</div>';

  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : 'WebGL2';
  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const maxCube = gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE);
  const extAniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const maxAniso = extAniso ? `${gl.getParameter(extAniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}×` : '—';
  const cores = navigator.hardwareConcurrency || '—';
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;

  return `
    <div class="settings-sys-block">
      <div class="settings-sys-label">GPU</div>
      <div class="settings-sys-gpu">${gpu}</div>
    </div>
    <div class="settings-sys-grid">
      <div class="settings-sys-cell"><span>CPU</span><strong>${cores} cores</strong></div>
      <div class="settings-sys-cell"><span>RAM</span><strong>${mem ? `${mem} GB` : '—'}</strong></div>
      <div class="settings-sys-cell"><span>Max Texture</span><strong>${maxTex} px</strong></div>
      <div class="settings-sys-cell"><span>Anisotropy</span><strong>${maxAniso}</strong></div>
      <div class="settings-sys-cell"><span>Max CubeMap</span><strong>${maxCube} px</strong></div>
      <div class="settings-sys-cell"><span>Missions</span><strong>${missionData.length}</strong></div>
    </div>
  `;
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

  const setActiveTab = (tabId: string) => {
    for (const [id, b] of tabBtns) b.classList.toggle('active', id === tabId);
    for (const [id, p] of tabPanels) p.style.display = id === tabId ? 'flex' : 'none';
    if (tabId === 'system') refreshLiveStats();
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
    fmt: (v: number) => string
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
    settingsPanel.appendChild(row);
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

  syncFns.push(
    makeToggle(
      'FPS Counter',
      () => config.showFPS,
      (v) => {
        config.showFPS = v;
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

  // --- Tab 2: System Diagnostics ---
  const systemPanel = document.createElement('div');
  systemPanel.className = 'settings-panel';
  systemPanel.innerHTML = buildSystemDiagnosticsHtml(deps.renderer);

  const liveStarBox = document.createElement('div');
  liveStarBox.className = 'settings-sys-block settings-live-stars';
  liveStarBox.innerHTML = `
    <div class="settings-sys-label">Visible Stars</div>
    <div class="settings-sys-stars-val">—</div>
  `;
  systemPanel.appendChild(liveStarBox);

  const refreshLiveStats = () => {
    const valEl = liveStarBox.querySelector('.settings-sys-stars-val');
    if (!valEl) return;
    const mgr = deps.starsRef.value?.userData?.manager as StarManagerCounts | undefined;
    if (mgr?.getCounts) {
      const { visible, total } = mgr.getCounts();
      valEl.textContent = `${visible.toLocaleString()} / ${total.toLocaleString()}`;
    } else {
      valEl.textContent = 'Loading…';
    }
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

  const closePopover = () => {
    if (card.classList.contains('open')) {
      card.classList.remove('open');
      triggerBtn.classList.remove('active');
      triggerBtn.setAttribute('aria-expanded', 'false');
    }
  };

  triggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = card.classList.toggle('open');
    triggerBtn.classList.toggle('active', isOpen);
    triggerBtn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      for (const fn of syncFns) fn();
      refreshLiveStats();
    }
  });

  card.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', closePopover);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePopover();
  });
  window.addEventListener(DISPLAY_SYNC_EVENT, () => {
    for (const fn of syncFns) fn();
  });

  root.append(triggerBtn, card);
  document.body.appendChild(root);
}
