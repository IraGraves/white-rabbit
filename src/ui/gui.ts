/**
 * @file gui.ts
 * @description Main GUI orchestrator for the White Rabbit solar system simulator.
 *
 * This file manages the main menu GUI using lil-gui, coordinates the tabbed Visual Tools window,
 * and integrates with the WindowManager for floating windows. It serves as the central hub for
 * all UI setup and updates.
 *
 * Key responsibilities:
 * - Setting up the main menu with all folders (Find, Scale, Visual, Missions, Navigation, etc.)
 * - Creating the tabbed Visual Tools window (Objects, Asterisms, Orbits, Magnetism, Guides)
 * - Managing UI state synchronization with the WindowManager
 * - Providing the updateUI() function for frame-by-frame UI updates
 */
import * as THREE from 'three';
import { config, REAL_PLANET_SCALE_FACTOR, REAL_SUN_SCALE_FACTOR } from '../config';
import type { AppRenderer } from '../core/rendererTypes';
import type { OriginAwareArcballControls } from '../controls/OriginAwareArcballControls';
import { getActiveStarCloseup } from '../core/starCloseup';
import {
  FLIGHT_HUD_CHANGE_EVENT,
  isFlightHudVisible,
  setCameraMode,
  toggleFlightHud,
} from '../features/cameraNavigation';
import { exitFocusMode, isFocusModeActive } from '../features/focusMode';
import type { GUIControls, PlanetWrapper, UIState } from '../types';
import { DOCK_ICONS, TAB_ICONS } from './dockIcons';
import { menuDock } from './MenuDock';
import { setupMobileShell } from './mobileShell';
import { setupDiscoveryUX } from './modules/discoveryUX';
import { setupUnifiedUiTooltips } from './modules/uiTooltip';
import { setupGaiaHud } from './modules/gaiaHud';
import { setupEventsControlsCustom } from './modules/events';
import { setupFindControlsCustom } from './modules/find';
import { setupMiniOrreryTab } from './modules/miniOrreryTab';
import { setupMissionsTab, updateMissionTimeline } from './modules/missionsTab';
import {
  getSettingsPopoverState,
  SETTINGS_POPOVER_STATE_EVENT,
  setupSettingsPopover,
} from './modules/settingsPopover';
import { setupMusicWindow } from './modules/sound';
import { setupStarsTab } from './modules/starsTab';
import { setupSystemTab } from './modules/systemTab';
import { TabbedWindow } from './modules/TabbedWindow';
import { setupTimeFolder } from './modules/time';
import { setupToursTab } from './modules/toursTab';
import {
  setupAsterismsControlsCustom,
  setupEarthControlsCustom,
  setupGuidesControlsCustom,
  setupMagneticFieldsControlsCustom,
  setupObjectsControlsCustom,
  setupOrbitsControlsCustom,
} from './modules/visual';
import {
  WINDOW_LAYOUT_CHANGE_EVENT,
  WINDOW_LAYOUT_RESET_EVENT,
  WINDOW_VISIBILITY_EVENT,
  windowManager,
} from './WindowManager';

/**
 * Sets up the GUI with Scale, Visual, Time, and Navigation sections
 *
 * @param {Array} planets - Array of planet objects with mesh, moons, etc.
 * @param {THREE.Mesh} sun - The sun mesh
 * @param {THREE.Group} orbitGroup - Group containing planet orbit lines
 * @param {THREE.Group} zodiacGroup - Group containing zodiac constellation lines
 * @param {THREE.Points} stars - The starfield points object
 * @returns {Object} Object containing uiState and control references for updates
 *
 * - Navigation: Help text for camera and focus controls
 */
export function setupGUI(
  planets: PlanetWrapper[],
  sun: THREE.Mesh,
  orbitGroup: THREE.Group,
  relativeOrbitGroup: THREE.Group,
  zodiacGroup: THREE.Group,
  asterismsGroup: THREE.Group,
  starsRef: { value: THREE.Group | null },
  renderer: AppRenderer,
  camera: THREE.Camera,
  controls: OriginAwareArcballControls,
  zodiacSignsGroup: THREE.Group,
  habitableZone: THREE.Object3D | null,
  magneticFieldsGroup: THREE.Group,
  universeGroup: THREE.Group,
  constellationsGroup: THREE.Group,
  ambientLight: THREE.AmbientLight | null
): GUIControls {
  const uiState = {
    speedExponent: 0,
    date: '',
    time: '',
    stardate: '',
    speedFactor: '0x',
    planetScaleDisplay: `${(1 * REAL_PLANET_SCALE_FACTOR).toFixed(0)}x`,
    sunScaleDisplay: `${(1 * REAL_SUN_SCALE_FACTOR).toFixed(1)}x`,
    rotate: 'Left Click + Drag',
    pan: 'Right Click + Drag',
    zoom: 'Scroll',
    focusEnter: 'Double Click Object',
    focusExit: 'Escape Key',
    fullScreen: 'F11',
    scalePreset: 'Artistic',
    timeWindow: false,
    objectInfo: false,
    musicWindow: false,
    dock: true,
    visualWindow: false,
    explorerWindow: false,
    updateMiniOrrery: null as (() => void) | null,
    updateGaiaHud: null as (() => void) | null,
  };

  let scaleCtrl: { setScalePreset: (_preset: string) => void } = {
    setScalePreset: (_preset: string) => {},
  }; // Placeholder

  // Smart left-column layout: Explorer claims (20, 20); Object Info sits at (20, 20) when Explorer
  // is closed and stacks cleanly underneath Explorer (or neatly alongside only on wide screens
  // without invading the central planet / top Quickbar) when both are open.
  const syncTopLeftWindows = () => {
    const expWin = windowManager.getWindow('explorer-window');
    const infoWin = windowManager.getWindow('object-info');
    const timeWin = windowManager.getWindow('time-window');
    const timeOpen = Boolean(timeWin && timeWin.element.style.display !== 'none');
    const timeRectTop = timeOpen && timeWin ? timeWin.element.getBoundingClientRect().top : 0;
    const timeBottomSnapTop =
      timeOpen && timeWin && timeWin.snapState.y === 'bottom'
        ? window.innerHeight - (timeWin.element.offsetHeight || 256) - 20
        : window.innerHeight;
    const timeTop =
      timeOpen && timeWin
        ? Math.min(timeWin.y, timeRectTop || timeWin.y, timeBottomSnapTop)
        : window.innerHeight - 78;
    const bottomReserve = timeOpen ? Math.max(120, window.innerHeight - timeTop + 14) : 92;

    if (expWin && !expWin.userMoved && expWin.snapState.x === 'left' && expWin.snapState.y === 'top') {
      const maxExpH = Math.max(240, Math.floor(window.innerHeight - 20 - bottomReserve));
      expWin.element.style.maxHeight = `${maxExpH}px`;
    }

    if (!infoWin || infoWin.userMoved) return;
    const expOpen = Boolean(expWin && expWin.element.style.display !== 'none');
    if (expOpen && expWin && expWin.x < 340 && expWin.y < 140) {
      const expWidth = expWin.element.offsetWidth || 500;
      const expHeight = expWin.element.offsetHeight || 480;
      const infoWidth = infoWin.element.offsetWidth || 300;
      const sideX = expWin.x + expWidth + 14;
      // On desktop/widescreen: dock Object Info neatly beside Explorer at the top so Explorer can
      // grow freely downward without ever overlapping Object Info. Clear the centered top Quickbar
      // if Object Info's horizontal span reaches under it (e.g. 1440–1920px viewports).
      const fitsBesideExplorer = sideX + infoWidth <= window.innerWidth - 360;
      const computeDockedY = (targetX: number) => {
        const qb = document.querySelector<HTMLElement>('.wr-quickbar');
        if (qb) {
          const cs = getComputedStyle(qb);
          if (cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0') {
            const qbRect = qb.getBoundingClientRect();
            if (qbRect.width > 0 && targetX < qbRect.right + 8 && targetX + infoWidth > qbRect.left - 8) {
              return Math.max(expWin.y, Math.ceil(qbRect.bottom + 12));
            }
          }
        }
        return expWin.y;
      };
      if (fitsBesideExplorer) {
        const dockedY = computeDockedY(sideX);
        windowManager.setWindowPosition('object-info', sideX, dockedY, 'none', 'top');
        infoWin.element.style.maxHeight = `${Math.max(220, window.innerHeight - dockedY - bottomReserve)}px`;
      } else {
        // Narrow-screen fallback: stack cleanly underneath Explorer along left edge
        const belowY = expWin.y + expHeight + 12;
        const spaceBelow = window.innerHeight - belowY - bottomReserve;
        if (spaceBelow >= 180) {
          windowManager.setWindowPosition('object-info', 20, belowY, 'left', 'none');
          infoWin.element.style.maxHeight = `${Math.max(180, Math.floor(spaceBelow))}px`;
        } else {
          const clampedX = Math.max(20, Math.min(sideX, window.innerWidth - infoWidth - 20));
          const dockedY = computeDockedY(clampedX);
          windowManager.setWindowPosition('object-info', clampedX, dockedY, 'none', 'top');
          infoWin.element.style.maxHeight = `${Math.max(220, window.innerHeight - dockedY - bottomReserve)}px`;
        }
      }
    } else {
      windowManager.setWindowPosition('object-info', 20, 20, 'left', 'top');
      infoWin.element.style.maxHeight = `${Math.max(220, window.innerHeight - 20 - bottomReserve)}px`;
    }
  };

  // --- SETUP DOCK (grouped into Discover | Control | View & Audio below once windows exist) ---

  // --- FIND SECTION ---
  // setupFindFolder removed from here

  // --- TIME SECTION ---
  const { dateCtrl, timeCtrl, stardateCtrl, speedDisplay } = setupTimeFolder(null, uiState, config);

  // --- VISUAL TOOLS WINDOW (Tabbed & Resizable) ---
  const visualWindow = new TabbedWindow('visual-tools', 'Visual Tools', {
    width: '320px',
    height: 'auto',
    snap: { x: 'right', y: 'top' },
    resizable: {
      minWidth: 280,
      maxWidth: 520,
      minHeight: 240,
      corner: 'bottom-left',
    },
    tabOrder: ['objects', 'earth', 'orbits', 'magnetic', 'guides', 'stars', 'asterisms', 'system'],
  });

  // Helper to create a tab with an embedded lil-gui

  // Helper to create a tab with custom content
  const createCustomTab = (
    id: string,
    title: string,
    iconOrSetup: string | ((container: HTMLElement) => void),
    setupFn?: (container: HTMLElement) => void
  ) => {
    let icon = '';
    let setup = setupFn;

    // Handle overload: (id, title, setupFn)
    if (typeof iconOrSetup === 'function') {
      setup = iconOrSetup;
      icon = ''; // Default icon
    } else {
      icon = iconOrSetup;
    }

    if (typeof setup !== 'function') {
      return;
    }

    const container = document.createElement('div');
    container.style.width = '100%';

    setup(container);
    visualWindow.addTab(id, title, container, icon);
  };

  // createGuiTab('objects', 'Objects', (g) => setupObjectsControls(g, planets, sun));

  createCustomTab('objects', 'Bodies', TAB_ICONS.bodies, (container: HTMLElement) =>
    setupObjectsControlsCustom(container, planets, sun)
  );

  createCustomTab('earth', 'Earth', TAB_ICONS.earth, (container: HTMLElement) =>
    setupEarthControlsCustom(container, planets)
  );

  createCustomTab('orbits', 'Orbits', TAB_ICONS.orbits, (container: HTMLElement) =>
    setupOrbitsControlsCustom(container, orbitGroup, planets, relativeOrbitGroup)
  );
  createCustomTab('magnetic', 'Magnetism', TAB_ICONS.magnetic, (container: HTMLElement) =>
    setupMagneticFieldsControlsCustom(container, magneticFieldsGroup, planets, universeGroup)
  );
  createCustomTab('guides', 'Guides', TAB_ICONS.guides, (container: HTMLElement) =>
    setupGuidesControlsCustom(
      container,
      sun as unknown as { axisLine?: THREE.Line },
      planets,
      habitableZone as THREE.Object3D
    )
  );

  createCustomTab('stars', 'Stars', TAB_ICONS.stars, (container: HTMLElement) =>
    setupStarsTab(container, starsRef, renderer)
  );

  createCustomTab('asterisms', 'Asterisms', TAB_ICONS.asterisms, (container: HTMLElement) =>
    setupAsterismsControlsCustom(
      container,
      zodiacGroup,
      asterismsGroup,
      zodiacSignsGroup,
      constellationsGroup
    )
  );

  createCustomTab('system', 'System', TAB_ICONS.system, (container: HTMLElement) => {
    const ctrl = setupSystemTab(
      container,
      uiState,
      planets,
      sun,
      universeGroup,
      orbitGroup,
      relativeOrbitGroup
    );
    scaleCtrl = ctrl;
  });

  // --- SCALE SECTION ---
  // Scale controls moved to System tab in Visual Tools
  // const scaleCtrl = setupScaleFolder(gui, uiState, planets, sun, universeGroup);

  // --- EXPLORER WINDOW (Tabbed & Resizable) ---
  const explorerWindow = new TabbedWindow('explorer-window', 'Explorer', {
    width: '500px',
    height: 'auto',
    snap: { x: 'left', y: 'top' },
    resizable: {
      minWidth: 340,
      maxWidth: 740,
      minHeight: 280,
      corner: 'bottom-right',
    },
    tabOrder: ['find', 'missions', 'events', 'tours'],
  });
  const origExplorerOnClose = explorerWindow.window.onClose;
  explorerWindow.window.onClose = () => {
    origExplorerOnClose?.();
    syncTopLeftWindows();
  };

  // Helper for Explorer tabs (reused logic)
  const createExplorerTab = (
    id: string,
    title: string,
    icon: string,
    setupFn: (container: HTMLElement) => void
  ) => {
    const container = document.createElement('div');
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.minHeight = '0';
    setupFn(container);
    explorerWindow.addTab(id, title, container, icon);
  };

  createExplorerTab('find', 'Find', TAB_ICONS.find, (container: HTMLElement) =>
    setupFindControlsCustom(container, planets, sun, starsRef, camera, controls)
  );
  createExplorerTab('missions', 'Missions', TAB_ICONS.missions, (container: HTMLElement) =>
    setupMissionsTab(container, config)
  );
  createExplorerTab('events', 'Events', TAB_ICONS.events, (container: HTMLElement) =>
    setupEventsControlsCustom(container, camera, controls, planets, scaleCtrl.setScalePreset)
  );
  createExplorerTab('tours', 'Tours', TAB_ICONS.tours, (container: HTMLElement) =>
    setupToursTab(container)
  );

  // --- STANDALONE RADAR / MINI-ORRERY WINDOW (smoothly resizable via top-left handle) ---
  const RADAR_SIZE_KEY = 'whiterabbit_radar_size';
  const RADAR_MIN_SIZE = 200;
  const RADAR_DEFAULT_SIZE = 320;
  const getRadarMaxSize = () =>
    Math.max(RADAR_MIN_SIZE, Math.min(540, window.innerHeight - 140, window.innerWidth - 60));
  const clampRadarSize = (size: number) =>
    Math.round(Math.max(RADAR_MIN_SIZE, Math.min(getRadarMaxSize(), size)));

  let currentRadarSize = RADAR_DEFAULT_SIZE;
  try {
    const saved = Number(window.localStorage.getItem(RADAR_SIZE_KEY));
    if (Number.isFinite(saved) && saved >= RADAR_MIN_SIZE) {
      currentRadarSize = clampRadarSize(saved);
    }
  } catch {
    // ignore storage errors
  }

  const radarWindow = windowManager.createWindow('radar-window', 'Radar', {
    width: `${currentRadarSize}px`,
    height: `${currentRadarSize}px`,
    snap: { x: 'right', y: 'bottom' },
  });
  // Seamless edge-to-edge transparent hologram directly on the unified .ui-window dark glass
  radarWindow.content.style.padding = '0';
  radarWindow.content.style.overflow = 'hidden';
  radarWindow.content.style.borderRadius = '12px';
  const radarContainer = document.createElement('div');
  radarContainer.style.width = '100%';
  radarContainer.style.height = '100%';
  radarWindow.content.appendChild(radarContainer);
  const { update: updateRadar } = setupMiniOrreryTab(radarContainer, planets, controls);
  uiState.updateMiniOrrery = updateRadar;

  // Smart right-side layout: keep Visual Tools & Earth Atlas below top-right controls (y >= 54px),
  // slide cleanly beside an open/pinned Settings/System popover (and slide Earth Atlas left of Visual Tools)
  // so top-right panels NEVER overlap each other or the language/settings header!
  const syncRightSideWindows = () => {
    const visualWin = windowManager.getWindow('visual-tools');
    const atlasWin = windowManager.getWindow('earth-atlas-window');
    const radarOpen = radarWindow.element.style.display !== 'none';
    const radarWidth = radarWindow.element.offsetWidth || currentRadarSize;
    const popoverState = getSettingsPopoverState();
    const rightAnchor = popoverState.open
      ? Math.max(360, window.innerWidth - popoverState.rightOffset - popoverState.width - 14)
      : window.innerWidth - 20;

    const applyTopRightHeightCap = (win: typeof visualWin) => {
      if (!win) return;
      const winW = win.element.offsetWidth || 320;
      const horizOverlap =
        radarWindow.x < win.x + winW + 12 && radarWindow.x + radarWidth > win.x - 12;
      let maxH: number;
      if (radarOpen && horizOverlap && radarWindow.y > win.y + 80) {
        maxH = Math.max(160, Math.floor(radarWindow.y - win.y - 14));
      } else {
        maxH = Math.max(220, Math.floor(window.innerHeight - win.y - 84));
      }
      win.element.style.maxHeight = `${maxH}px`;
    };

    if (visualWin && !visualWin.userMoved) {
      const vw = visualWin.element.offsetWidth || 320;
      const targetX = Math.max(20, rightAnchor - vw);
      const snapX = popoverState.open ? 'none' : 'right';
      if (visualWin.x !== targetX || visualWin.y !== 54 || visualWin.snapState.x !== snapX) {
        windowManager.setWindowPosition('visual-tools', targetX, 54, snapX, 'top');
      }
    }
    applyTopRightHeightCap(visualWin);

    if (atlasWin && !atlasWin.userMoved) {
      const visualOpen = Boolean(visualWin && visualWin.element.style.display !== 'none');
      const atlasW = atlasWin.element.offsetWidth || 328;
      if (visualOpen && visualWin && visualWin.x > window.innerWidth * 0.32) {
        const nextX = Math.max(20, visualWin.x - atlasW - 14);
        windowManager.setWindowPosition('earth-atlas-window', nextX, 54, 'none', 'top');
      } else {
        const nextX = Math.max(20, rightAnchor - atlasW);
        const snapX = popoverState.open ? 'none' : 'right';
        windowManager.setWindowPosition('earth-atlas-window', nextX, 54, snapX, 'top');
      }
    }
    applyTopRightHeightCap(atlasWin);
  };
  window.addEventListener(SETTINGS_POPOVER_STATE_EVENT, () => {
    requestAnimationFrame(() => syncRightSideWindows());
  });

  // Top-left resize corner handle on Radar (keeps bottom-right corner anchored while scaling)
  const radarResizeHandle = document.createElement('div');
  radarResizeHandle.className = 'radar-resize-handle window-resize-handle';
  radarResizeHandle.title = 'Resize Radar (drag corner)';
  radarWindow.element.appendChild(radarResizeHandle);

  const radarResizeBadge = document.createElement('div');
  radarResizeBadge.className = 'radar-resize-badge';
  radarResizeBadge.textContent = `${currentRadarSize} × ${currentRadarSize}`;
  radarWindow.element.appendChild(radarResizeBadge);

  const applyRadarSize = (nextSize: number, anchorWinX?: number, anchorWinY?: number, anchorSize?: number) => {
    const clamped = clampRadarSize(nextSize);
    currentRadarSize = clamped;
    radarWindow.element.style.width = `${clamped}px`;
    radarWindow.element.style.height = `${clamped}px`;
    radarResizeBadge.textContent = `${clamped} × ${clamped}`;

    const SNAP_PADDING = 20;
    if (radarWindow.snapState.x === 'right') {
      radarWindow.x = window.innerWidth - clamped - SNAP_PADDING;
    } else if (anchorWinX !== undefined && anchorSize !== undefined) {
      radarWindow.x = Math.max(8, anchorWinX + (anchorSize - clamped));
    }
    if (radarWindow.snapState.y === 'bottom') {
      radarWindow.y = window.innerHeight - clamped - SNAP_PADDING;
    } else if (anchorWinY !== undefined && anchorSize !== undefined) {
      radarWindow.y = Math.max(8, anchorWinY + (anchorSize - clamped));
    }
    radarWindow.element.style.transform = `translate3d(${radarWindow.x}px, ${radarWindow.y}px, 0)`;
    syncRightSideWindows();
  };

  radarResizeHandle.addEventListener('mousedown', (e: MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    windowManager.bringToFront('radar-window');

    const startX = e.clientX;
    const startY = e.clientY;
    const startSize = radarWindow.element.offsetWidth || currentRadarSize;
    const startWinX = radarWindow.x;
    const startWinY = radarWindow.y;

    radarWindow.element.classList.add('is-resizing');
    document.body.style.cursor = 'nwse-resize';

    const onMove = (ev: MouseEvent) => {
      if (!(ev.buttons & 1)) {
        onUp();
        return;
      }
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      // Moving up-left (negative dx/dy) grows the Radar; moving down-right shrinks it
      const delta = Math.round((-dx - dy) * 0.5);
      applyRadarSize(startSize + delta, startWinX, startWinY, startSize);
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      window.removeEventListener('blur', onUp);
      radarWindow.element.classList.remove('is-resizing');
      document.body.style.cursor = 'default';
      try {
        window.localStorage.setItem(RADAR_SIZE_KEY, String(currentRadarSize));
      } catch {
        // ignore storage errors
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    window.addEventListener('blur', onUp);
  });

  radarResizeHandle.addEventListener('dblclick', (e: MouseEvent) => {
    e.stopPropagation();
    applyRadarSize(RADAR_DEFAULT_SIZE);
    try {
      window.localStorage.setItem(RADAR_SIZE_KEY, String(currentRadarSize));
    } catch {
      // ignore storage errors
    }
  });

  window.addEventListener('resize', () => {
    const clamped = clampRadarSize(currentRadarSize);
    if (clamped !== currentRadarSize) {
      applyRadarSize(clamped);
    } else {
      syncRightSideWindows();
    }
  });

  windowManager.hideWindow('radar-window');
  syncRightSideWindows();

  // --- UNIFIED PRO-SVG DOCK (Discover | Control | View & Audio) ---
  menuDock.addItem('explorer', DOCK_ICONS.explorer, 'Explorer & Finder', () => {
    explorerWindow.toggle();
    syncTopLeftWindows();
  });

  menuDock.addItem('radar', DOCK_ICONS.radar, 'Radar (Mini-Orrery)', () => {
    windowManager.toggleWindow('radar-window');
  });

  menuDock.addItem('objects', DOCK_ICONS.objects, 'Object Info', () => {
    windowManager.toggleWindow('object-info');
    syncTopLeftWindows();
  });

  menuDock.addSeparator();

  menuDock.addItem('time', DOCK_ICONS.time, 'Time & Speed', () => {
    windowManager.toggleWindow('time-window');
  });

  menuDock.addItem('visuals', DOCK_ICONS.visuals, 'Visual Tools', () => {
    visualWindow.toggle();
  });

  menuDock.addItem('navigation', DOCK_ICONS.navigation, 'Navigation Panel', () => {
    const visible = toggleFlightHud();
    menuDock.setActive('navigation', visible);
  });
  menuDock.setActive('navigation', isFlightHudVisible());
  window.addEventListener(FLIGHT_HUD_CHANGE_EVENT, () => {
    menuDock.setActive('navigation', isFlightHudVisible());
  });

  menuDock.addSeparator();

  const resetHomeView = () => {
    setCameraMode('orbit');
    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }
    getActiveStarCloseup()?.clear();
    controls.resetMomentum?.();
    if (controls._virtualCamera) {
      controls._virtualCamera.up.set(0, 1, 0);
      if (controls._virtualCamera instanceof THREE.PerspectiveCamera) {
        controls._virtualCamera.zoom = 1;
        controls._virtualCamera.updateProjectionMatrix();
      }
    }
    controls.setVirtualTarget(new THREE.Vector3(0, 0, 0));
    controls.setVirtualPosition(new THREE.Vector3(0, 200, 400));
    controls.update();
  };

  menuDock.addItem('home', DOCK_ICONS.home, 'Reset View', resetHomeView, 'Home');

  menuDock.addItem('music', DOCK_ICONS.music, 'Music', () => {
    windowManager.toggleWindow('music-window');
  });

  menuDock.addItem('vr', DOCK_ICONS.vr, 'VR Mode', () => {
    window.dispatchEvent(new CustomEvent('toggle-vr-mode'));
  });

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Home') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    e.preventDefault();
    resetHomeView();
  });

  menuDock.addItem(
    'fullscreen',
    DOCK_ICONS.fullscreen,
    'Full Screen',
    () => {
      const doc = document;
      const docEl = document.documentElement as HTMLElement & {
        requestFullscreen(): Promise<void>;
        webkitRequestFullscreen(): Promise<void>;
      };

      const docAny = doc as Document & {
        fullscreenElement: Element | null;
        webkitFullscreenElement: Element | null;
        exitFullscreen(): Promise<void>;
        webkitExitFullscreen(): Promise<void>;
      };

      if (!docAny.fullscreenElement && !docAny.webkitFullscreenElement) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
        }
      } else {
        if (docAny.exitFullscreen) {
          docAny.exitFullscreen();
        } else if (docAny.webkitExitFullscreen) {
          docAny.webkitExitFullscreen();
        }
      }
    },
    'F11'
  );

  // Unified subtle active-state sync for all toggleable Dock items
  const windowToDockId: Record<string, string> = {
    'object-info': 'objects',
    'time-window': 'time',
    'music-window': 'music',
    'explorer-window': 'explorer',
    'radar-window': 'radar',
    'visual-tools': 'visuals',
  };

  const syncWindowDockStates = () => {
    for (const [winId, dockId] of Object.entries(windowToDockId)) {
      const win = windowManager.getWindow(winId);
      const isOpen = Boolean(win && win.element.style.display !== 'none');
      menuDock.setActive(dockId, isOpen);
    }
  };
  syncWindowDockStates();

  window.addEventListener(WINDOW_VISIBILITY_EVENT, (ev: Event) => {
    const detail = (ev as CustomEvent<{ id?: string; visible?: boolean }>).detail;
    if (detail?.id && windowToDockId[detail.id]) {
      menuDock.setActive(windowToDockId[detail.id], Boolean(detail.visible));
    }
    if (
      detail?.id === 'radar-window' ||
      detail?.id === 'visual-tools' ||
      detail?.id === 'earth-atlas-window'
    ) {
      requestAnimationFrame(() => syncRightSideWindows());
    }
    if (
      detail?.id === 'explorer-window' ||
      detail?.id === 'object-info' ||
      detail?.id === 'time-window'
    ) {
      requestAnimationFrame(() => syncTopLeftWindows());
    }
  });

  window.addEventListener(WINDOW_LAYOUT_CHANGE_EVENT, () => {
    requestAnimationFrame(() => {
      syncRightSideWindows();
      syncTopLeftWindows();
    });
  });

  window.addEventListener(WINDOW_LAYOUT_RESET_EVENT, () => {
    applyRadarSize(RADAR_DEFAULT_SIZE);
    requestAnimationFrame(() => {
      syncRightSideWindows();
      syncTopLeftWindows();
    });
  });

  // Restore exact open floating windows when loading a shared #s=<id> link
  window.addEventListener('whiterabbit:restore-ui-windows', (ev: Event) => {
    const wins = (ev as CustomEvent<{ wins?: string[] }>).detail?.wins;
    if (!Array.isArray(wins)) return;
    const openSet = new Set(wins);
    for (const winId of ['object-info', 'time-window', 'visual-tools', 'explorer-window', 'radar-window']) {
      if (openSet.has(winId)) {
        windowManager.showWindow(winId);
      } else {
        windowManager.hideWindow(winId);
      }
    }
    syncWindowDockStates();
    requestAnimationFrame(() => syncRightSideWindows());
  });

  document.addEventListener('fullscreenchange', () => {
    const docAny = document as Document & { webkitFullscreenElement?: Element | null };
    menuDock.setActive('fullscreen', Boolean(document.fullscreenElement || docAny.webkitFullscreenElement));
  });

  // --- SCALE SECTION ---
  // Moved up

  // --- SOUND WINDOW ---
  setupMusicWindow();

  // --- SLEEK GLASS SETTINGS / SYSTEM / ABOUT POPOVER (replaces legacy lil-gui) ---
  setupSettingsPopover({ renderer, ambientLight, starsRef });

  // --- UNIFIED SPACE-GLASS TOOLTIPS (replaces all native white OS title popups) ---
  setupUnifiedUiTooltips();

  // --- DISCOVERY UX LAYER (Quick Search, Surprise Me, Cosmic Passport, Context Bar, Welcome Chips) ---
  setupDiscoveryUX({
    planets,
    sun,
    camera,
    controls,
    syncTopLeftWindows,
  });

  // --- GAIA-STYLE OPTIONAL HUD SUITE (Telemetry Strip, 3D Reticle, Photo Mode, Shortcuts) ---
  const gaiaHud = setupGaiaHud({ renderer, camera, controls, sun });
  uiState.updateGaiaHud = gaiaHud.update;

  // --- COMPACT MOBILE BOTTOM-SHEET SHELL (active automatically on viewports <= 768px) ---
  setupMobileShell({ onResetHome: resetHomeView });

  return { uiState, dateCtrl, timeCtrl, stardateCtrl, speedDisplay };
}

/**
 * Updates the UI display values each frame
 *
 * @param {Object} uiState - UI state object containing display values
 * @param {Object} controls - Object containing GUI control references
 *
 * Updates:
 * - Date, time, and stardate displays
 * - Speed factor (with "Paused" indicator when speed is 0)
 * - Moon orbit scale display (compound of planet and moon scales)
 * - Custom value displays for all sliders
 */
let cachedDateInput: HTMLInputElement | null | undefined;
let lastUiDateMs = Number.NaN;
let lastUiSpeed = Number.NaN;
let lastUiDateStr = '';
let lastUiTimeStr = '';
let lastUiStardateStr = '';
let lastUiSyncMs = 0;

export function updateUI(uiState: UIState, controls: GUIControls): void {
  const nowMs = config.date.getTime();
  const perfNow = performance.now();
  const dateChanged = nowMs !== lastUiDateMs;
  const speedChanged = config.simulationSpeed !== lastUiSpeed;

  // Only format strings & touch lil-gui DOM when date/speed actually changed (max ~15 Hz while running)
  if (dateChanged || speedChanged) {
    if (speedChanged || perfNow - lastUiSyncMs >= 66) {
      lastUiSyncMs = perfNow;
      lastUiDateMs = nowMs;

      if (dateChanged) {
        const y = config.date.getFullYear();
        const m = String(config.date.getMonth() + 1).padStart(2, '0');
        const d = String(config.date.getDate()).padStart(2, '0');
        const dateString = `${y}-${m}-${d}`;
        const timeString = config.date.toLocaleTimeString();

        const startOfYearMs = Date.UTC(y, 0, 0);
        const dayOfYear = Math.floor((nowMs - startOfYearMs) / 86_400_000);
        const stardateString = (y + dayOfYear / 365).toFixed(2);

        let timeTextChanged = false;
        if (dateString !== lastUiDateStr) {
          lastUiDateStr = dateString;
          uiState.date = dateString;
          timeTextChanged = true;
          if (cachedDateInput === undefined) {
            cachedDateInput = controls.dateCtrl.domElement?.querySelector('input') ?? null;
          }
          if (cachedDateInput && cachedDateInput.value !== dateString) {
            cachedDateInput.value = dateString;
          }
          controls.dateCtrl.updateDisplay();
        }
        if (timeString !== lastUiTimeStr) {
          lastUiTimeStr = timeString;
          uiState.time = timeString;
          timeTextChanged = true;
          controls.timeCtrl.updateDisplay();
        }
        if (timeTextChanged && typeof uiState.updateSpeedometer === 'function') {
          uiState.updateSpeedometer();
        }
        if (stardateString !== lastUiStardateStr) {
          lastUiStardateStr = stardateString;
          uiState.stardate = stardateString;
          controls.stardateCtrl.updateDisplay();
        }
      }

      if (speedChanged) {
        lastUiSpeed = config.simulationSpeed;
        uiState.speedFactor =
          config.simulationSpeed === 0
            ? '0x'
            : `${Math.round(config.simulationSpeed).toLocaleString()}x`;
        if (controls.speedDisplay) {
          (controls.speedDisplay as unknown as { update: () => void }).update();
        }
      }
    }
  }

  // Sync Window States
  const timeWin = windowManager.getWindow('time-window');
  if (timeWin) {
    uiState.timeWindow = timeWin.element.style.display !== 'none';
  }

  const infoWin = windowManager.getWindow('object-info');
  if (infoWin) {
    uiState.objectInfo = infoWin.element.style.display !== 'none';
  }

  const musicWin = windowManager.getWindow('music-window');
  if (musicWin) {
    uiState.musicWindow = musicWin.element.style.display !== 'none';
    if (uiState.musicWindow && musicWin.update) musicWin.update();
  }

  const visualWin = windowManager.getWindow('visual-tools');
  if (visualWin) {
    uiState.visualWindow = visualWin.element.style.display !== 'none';
  }

  if (menuDock.dock) {
    uiState.dock = menuDock.dock.style.display !== 'none';
  }

  const explorerWin = windowManager.getWindow('explorer-window');
  if (explorerWin) {
    uiState.explorerWindow = explorerWin.element.style.display !== 'none';
    if (uiState.explorerWindow) {
      updateMissionTimeline(config);
    }
  }

  const updateGaia = (uiState as unknown as { updateGaiaHud?: (() => void) | null }).updateGaiaHud;
  if (typeof updateGaia === 'function') {
    updateGaia();
  }

  const radarWin = windowManager.getWindow('radar-window');
  if (radarWin && radarWin.element.style.display !== 'none') {
    if (typeof uiState.updateMiniOrrery === 'function') {
      (uiState.updateMiniOrrery as () => void)();
    }
  }
}
