/**
 * @file mobileShell.ts
 * @description Compact, mobile-native tabbed Bottom-Sheet navigation shell for smartphones
 *   (active automatically on viewports <= 768px). Reuses all existing floating window DOMs
 *   (Explorer, Visual Tools, Time, Radar, Object Info, Music) with zero state duplication
 *   and full live i18n support, while leaving the desktop floating-window UX 100% untouched.
 */
import {
  alignHorizonNorth,
  copyShareableViewLink,
  getCameraMode,
  isAutoOrbitEnabled,
  setCameraMode,
  toggleAutoOrbit,
  toggleCinemaMode,
} from '../features/cameraNavigation';
import {
  getFocusedObject,
  isStationaryFocusActive,
  setStationaryFocus,
} from '../features/focusMode';
import { windowManager } from './WindowManager';

type MobileTabId = 'explore' | 'visual' | 'time' | 'radar' | 'more';
type MoreSubTabId = 'info' | 'atlas' | 'nav' | 'music';

interface MobileShellOptions {
  onResetHome: () => void;
}

const MOBILE_QUERY =
  '(max-width: 768px), (max-width: 960px) and (max-height: 500px), (pointer: coarse) and (max-height: 540px)';

const WINDOW_IDS = [
  'explorer-window',
  'visual-tools',
  'time-window',
  'radar-window',
  'object-info',
  'music-window',
  'earth-atlas-window',
] as const;

export function setupMobileShell(options: MobileShellOptions): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('mobile-nav-bar')) return;

  const mq = window.matchMedia(MOBILE_QUERY);
  let isMobile = mq.matches;
  let activeTab: MobileTabId | null = null;
  let activeMoreSub: MoreSubTabId = 'info';
  let isExpanded = false;

  // Track original desktop parent & inline style snapshots so desktop restore is lossless
  const originalParents = new Map<string, { parent: HTMLElement; nextSibling: Node | null }>();

  // --- 1. Bottom Tab Bar (5 crisp touch targets) ---
  const navBar = document.createElement('nav');
  navBar.id = 'mobile-nav-bar';
  navBar.className = 'mobile-nav-bar';
  navBar.setAttribute('aria-label', 'Mobile Navigation');
  navBar.innerHTML = `
    <button type="button" class="mnav-btn" data-mtab="explore"><span class="mnav-ico">🔍</span><span class="mnav-lbl">Explorer</span></button>
    <button type="button" class="mnav-btn" data-mtab="visual"><span class="mnav-ico">👁️</span><span class="mnav-lbl">Visual Tools</span></button>
    <button type="button" class="mnav-btn" data-mtab="time"><span class="mnav-ico">⏱️</span><span class="mnav-lbl">Time</span></button>
    <button type="button" class="mnav-btn" data-mtab="radar"><span class="mnav-ico">🧭</span><span class="mnav-lbl">Radar</span></button>
    <button type="button" class="mnav-btn" data-mtab="more"><span class="mnav-ico">⋯</span><span class="mnav-lbl">More</span></button>
  `;
  document.body.appendChild(navBar);

  // --- 2. Unified Slide-Up Bottom Sheet ---
  const sheet = document.createElement('section');
  sheet.id = 'mobile-sheet';
  sheet.className = 'mobile-sheet';
  sheet.innerHTML = `
    <div class="msheet-header">
      <div class="msheet-grab" title="Expand / Collapse"><span></span></div>
      <div class="msheet-bar">
        <span class="msheet-title"></span>
        <div class="msheet-actions">
          <button type="button" class="msheet-act-btn" id="msheet-expand-btn" title="Expand / Collapse">⤢</button>
          <button type="button" class="msheet-act-btn" id="msheet-close-btn" title="Close">×</button>
        </div>
      </div>
      <div class="msheet-more-subtabs" id="msheet-more-subtabs" style="display:none;">
        <button type="button" class="msheet-subtab active" data-msub="info">👆 Object Info</button>
        <button type="button" class="msheet-subtab" data-msub="atlas">🌍 Atlas</button>
        <button type="button" class="msheet-subtab" data-msub="nav">🕹️ Navigation</button>
        <button type="button" class="msheet-subtab" data-msub="music">🎵 Music</button>
      </div>
    </div>
    <div class="msheet-body" id="msheet-body"></div>
  `;
  document.body.appendChild(sheet);

  // --- 3. Mobile Compact Nav Panel (inside More -> Navigation) ---
  const navPanel = document.createElement('div');
  navPanel.id = 'mobile-nav-panel';
  navPanel.className = 'mobile-nav-panel';
  navPanel.style.display = 'none';
  navPanel.innerHTML = `
    <div class="mnav-section-label">Camera Mode</div>
    <div class="mnav-grid-3">
      <button type="button" class="mnav-chip" data-cmode="orbit">Orbit</button>
      <button type="button" class="mnav-chip" data-cmode="freefly">Free-Fly</button>
      <button type="button" class="mnav-chip" data-cmode="surface">Surface</button>
    </div>
    <div class="mnav-section-label">Quick Controls</div>
    <div class="mnav-grid-2">
      <button type="button" class="mnav-chip" id="mnav-level">📐 Level Horizon</button>
      <button type="button" class="mnav-chip" id="mnav-autoorbit">🔄 Auto-Orbit</button>
      <button type="button" class="mnav-chip" id="mnav-geolock">🛰️ Stationary</button>
      <button type="button" class="mnav-chip" id="mnav-share">🔗 Share Link</button>
      <button type="button" class="mnav-chip" id="mnav-cinema">🎬 Cinema Mode</button>
      <button type="button" class="mnav-chip" id="mnav-home">🏠 Reset View</button>
    </div>
  `;

  // --- 4. Floating Cinema Exit Pill (since phones don't have an 'H' key) ---
  const cinemaBtn = document.createElement('button');
  cinemaBtn.type = 'button';
  cinemaBtn.id = 'mobile-cinema-exit';
  cinemaBtn.className = 'mobile-cinema-exit';
  cinemaBtn.textContent = '👁️ UI';
  cinemaBtn.title = 'Cinema Mode';
  cinemaBtn.addEventListener('click', () => {
    toggleCinemaMode();
    cinemaBtn.classList.toggle('visible', document.body.classList.contains('cinema-mode'));
  });
  document.body.appendChild(cinemaBtn);

  const sheetTitle = sheet.querySelector('.msheet-title') as HTMLSpanElement;
  const sheetBody = sheet.querySelector('#msheet-body') as HTMLDivElement;
  const sheetHeader = sheet.querySelector('.msheet-header') as HTMLDivElement;
  const expandBtn = sheet.querySelector('#msheet-expand-btn') as HTMLButtonElement;
  const closeBtn = sheet.querySelector('#msheet-close-btn') as HTMLButtonElement;
  const moreSubtabsEl = sheet.querySelector('#msheet-more-subtabs') as HTMLDivElement;

  const navButtons = Array.from(navBar.querySelectorAll<HTMLButtonElement>('.mnav-btn'));
  const moreSubButtons = Array.from(moreSubtabsEl.querySelectorAll<HTMLButtonElement>('.msheet-subtab'));

  const syncNavPanelStates = () => {
    const mode = getCameraMode();
    navPanel.querySelectorAll<HTMLButtonElement>('[data-cmode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.cmode === mode);
    });
    navPanel.querySelector('#mnav-autoorbit')?.classList.toggle('active', isAutoOrbitEnabled());
    navPanel.querySelector('#mnav-geolock')?.classList.toggle('active', isStationaryFocusActive());
    const hasFocus = Boolean(getFocusedObject());
    const geoBtn = navPanel.querySelector('#mnav-geolock') as HTMLButtonElement | null;
    if (geoBtn) geoBtn.disabled = !hasFocus;
  };

  navPanel.querySelectorAll<HTMLButtonElement>('[data-cmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.cmode as 'orbit' | 'freefly' | 'surface';
      setCameraMode(mode);
      syncNavPanelStates();
      closeSheet();
    });
  });
  navPanel.querySelector('#mnav-level')?.addEventListener('click', () => {
    alignHorizonNorth();
    closeSheet();
  });
  navPanel.querySelector('#mnav-autoorbit')?.addEventListener('click', () => {
    toggleAutoOrbit();
    syncNavPanelStates();
  });
  navPanel.querySelector('#mnav-geolock')?.addEventListener('click', () => {
    setStationaryFocus(!isStationaryFocusActive());
    syncNavPanelStates();
  });
  navPanel.querySelector('#mnav-share')?.addEventListener('click', () => {
    void copyShareableViewLink();
  });
  navPanel.querySelector('#mnav-cinema')?.addEventListener('click', () => {
    closeSheet();
    toggleCinemaMode();
    cinemaBtn.classList.toggle('visible', document.body.classList.contains('cinema-mode'));
  });
  navPanel.querySelector('#mnav-home')?.addEventListener('click', () => {
    closeSheet();
    options.onResetHome();
  });

  const restoreDockedWindows = () => {
    for (const id of WINDOW_IDS) {
      const win = windowManager.getWindow(id);
      if (!win) continue;
      win.element.classList.remove('mobile-docked-window');
      const orig = originalParents.get(id);
      if (orig && win.element.parentNode !== orig.parent) {
        orig.parent.insertBefore(win.element, orig.nextSibling);
      }
    }
    if (navPanel.parentNode === sheetBody) {
      sheetBody.removeChild(navPanel);
    }
  };

  const dockWindowIntoSheet = (winId: string) => {
    restoreDockedWindows();
    const win = windowManager.getWindow(winId);
    if (!win) return;
    if (!originalParents.has(winId) && win.element.parentElement) {
      originalParents.set(winId, {
        parent: win.element.parentElement,
        nextSibling: win.element.nextSibling,
      });
    }
    // Hide any other open desktop windows so nothing floats behind the mobile sheet
    for (const otherId of WINDOW_IDS) {
      if (otherId !== winId) {
        const other = windowManager.getWindow(otherId);
        if (other && other.element.style.display !== 'none') {
          windowManager.hideWindow(otherId);
        }
      }
    }
    win.element.classList.add('mobile-docked-window');
    sheetBody.appendChild(win.element);
    windowManager.showWindow(winId);
  };

  const TAB_TITLES: Record<MobileTabId, string> = {
    explore: 'Explorer',
    visual: 'Visual Tools',
    time: 'Time & Speed',
    radar: 'Radar',
    more: 'More',
  };

  const renderActiveSheet = () => {
    if (!isMobile || !activeTab) {
      sheet.classList.remove('open', 'expanded');
      navButtons.forEach((b) => {
      b.classList.remove('active');
    });
      return;
    }

    sheetTitle.textContent = TAB_TITLES[activeTab];
    moreSubtabsEl.style.display = activeTab === 'more' ? 'flex' : 'none';
    navButtons.forEach((b) => {
      b.classList.toggle('active', b.dataset.mtab === activeTab);
    });

    if (activeTab === 'explore') {
      dockWindowIntoSheet('explorer-window');
    } else if (activeTab === 'visual') {
      dockWindowIntoSheet('visual-tools');
    } else if (activeTab === 'time') {
      dockWindowIntoSheet('time-window');
    } else if (activeTab === 'radar') {
      dockWindowIntoSheet('radar-window');
    } else if (activeTab === 'more') {
      moreSubButtons.forEach((b) => {
        b.classList.toggle('active', b.dataset.msub === activeMoreSub);
      });
      if (activeMoreSub === 'info') {
        dockWindowIntoSheet('object-info');
      } else if (activeMoreSub === 'atlas') {
        dockWindowIntoSheet('earth-atlas-window');
      } else if (activeMoreSub === 'music') {
        dockWindowIntoSheet('music-window');
      } else {
        restoreDockedWindows();
        for (const id of WINDOW_IDS) {
          const w = windowManager.getWindow(id);
          if (w && w.element.style.display !== 'none') windowManager.hideWindow(id);
        }
        navPanel.style.display = 'flex';
        sheetBody.appendChild(navPanel);
        syncNavPanelStates();
      }
    }

    sheet.classList.add('open');
    sheet.classList.toggle('expanded', isExpanded);
    expandBtn.textContent = isExpanded ? '⤡' : '⤢';
  };

  const closeSheet = () => {
    activeTab = null;
    isExpanded = false;
    sheet.classList.remove('open', 'expanded');
    navButtons.forEach((b) => {
      b.classList.remove('active');
    });
    restoreDockedWindows();
    if (isMobile) {
      for (const id of WINDOW_IDS) {
        const w = windowManager.getWindow(id);
        if (w && w.element.style.display !== 'none') {
          windowManager.hideWindow(id);
        }
      }
    }
  };

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.mtab as MobileTabId;
      if (activeTab === tab) {
        closeSheet();
      } else {
        activeTab = tab;
        isExpanded = false;
        renderActiveSheet();
      }
    });
  });

  moreSubButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMoreSub = btn.dataset.msub as MoreSubTabId;
      renderActiveSheet();
    });
  });

  expandBtn.addEventListener('click', () => {
    isExpanded = !isExpanded;
    sheet.classList.toggle('expanded', isExpanded);
    expandBtn.textContent = isExpanded ? '⤡' : '⤢';
  });

  closeBtn.addEventListener('click', () => closeSheet());

  window.addEventListener('whiterabbit:mobile-open-atlas', () => {
    if (!isMobile) return;
    activeTab = 'more';
    activeMoreSub = 'atlas';
    isExpanded = true;
    renderActiveSheet();
  });

  window.addEventListener('whiterabbit:mobile-open-explore', () => {
    if (!isMobile) return;
    activeTab = 'explore';
    isExpanded = true;
    renderActiveSheet();
  });

  window.addEventListener('whiterabbit:mobile-open-visual', () => {
    if (!isMobile) return;
    activeTab = 'visual';
    isExpanded = true;
    renderActiveSheet();
  });

  // Touch swipe on sheet header: swipe up to expand, swipe down to collapse/close
  let swipeStartY = 0;
  sheetHeader.addEventListener(
    'touchstart',
    (e: TouchEvent) => {
      if (e.touches.length === 1) {
        swipeStartY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );
  sheetHeader.addEventListener(
    'touchend',
    (e: TouchEvent) => {
      if (e.changedTouches.length !== 1) return;
      const dy = e.changedTouches[0].clientY - swipeStartY;
      if (dy < -36 && !isExpanded) {
        isExpanded = true;
        sheet.classList.add('expanded');
        expandBtn.textContent = '⤡';
      } else if (dy > 44) {
        if (isExpanded) {
          isExpanded = false;
          sheet.classList.remove('expanded');
          expandBtn.textContent = '⤢';
        } else {
          closeSheet();
        }
      }
    },
    { passive: true }
  );

  // Auto-collapse sheet on mobile when user clicks a fly-to / tour / eclipse jump button or card
  sheetBody.addEventListener('click', (e: MouseEvent) => {
    if (!isMobile) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const actionBtn = target.closest(
      '#btn-go-to-event, .tour-play-btn, .tour-card, .finder-btn-primary, .story-btn'
    );
    if (actionBtn) {
      // Short delay so the button click handler fires first, then clear the screen for the fly-to!
      window.setTimeout(() => {
        if (isMobile && activeTab === 'explore') {
          closeSheet();
        }
      }, 80);
    }
  });

  // Hide mobile bottom sheet & nav bar cleanly during guided Planetarium Tours (only tour player stays visible)
  window.addEventListener('whiterabbit:tour-started', () => {
    if (!isMobile) return;
    closeSheet();
    document.body.classList.add('mobile-tour-active');
  });

  window.addEventListener('whiterabbit:tour-ended', () => {
    document.body.classList.remove('mobile-tour-active');
  });

  const syncMobileMode = () => {
    isMobile = mq.matches;
    document.body.classList.toggle('is-mobile', isMobile);
    if (!isMobile) {
      // Returning to desktop: restore docked windows to WindowManager container
      activeTab = null;
      isExpanded = false;
      sheet.classList.remove('open', 'expanded');
      navButtons.forEach((b) => {
      b.classList.remove('active');
    });
      restoreDockedWindows();
      cinemaBtn.classList.remove('visible');
    } else {
      // Entering mobile: hide any loose desktop windows until chosen in bottom bar
      for (const id of WINDOW_IDS) {
        const w = windowManager.getWindow(id);
        if (w && w.element.style.display !== 'none') {
          windowManager.hideWindow(id);
        }
      }
    }
  };

  mq.addEventListener('change', syncMobileMode);
  syncMobileMode();
}
