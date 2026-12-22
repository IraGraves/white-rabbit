/**
 * @file WindowManager.ts
 * @description Central window management system for creating and controlling floating UI windows.
 *
 * This singleton class manages all floating windows in the application, providing a unified API for
 * window creation, visibility toggling, z-index ordering, and drag behavior. Windows snap to screen edges
 * for better organization and can be dragged from anywhere except interactive controls.
 *
 * Key features:
 * - Window creation with customizable position, size, and callbacks
 * - Z-index management for focus and layering (auto-incrementing from 1000)
 * - Drag-to-move with 20px snap zones at screen edges
 * - Smart drag detection: Excludes buttons, inputs, and time controls
 * - Visibility management (show/hide/toggle)
 * - Close button with optional onClose callback
 * - transform3d positioning for GPU acceleration
 *
 * Used by Time & Speed window, Info Window, and tabbed Visual Tools window.
 * The system maintains a Map of all windows for efficient lookups and state management.
 */
export const WINDOW_VISIBILITY_EVENT = 'whiterabbit:window-visibility-changed';
export const WINDOW_LAYOUT_CHANGE_EVENT = 'whiterabbit:window-layout-changed';
export const WINDOW_LAYOUT_RESET_EVENT = 'whiterabbit:window-layout-reset';

export interface WindowResizeOptions {
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  corner?: 'bottom-right' | 'bottom-left';
  persist?: boolean;
}

export interface WindowConfig {
  x?: number;
  y?: number;
  width?: string;
  height?: string;
  snap?: { x?: 'left' | 'right'; y?: 'top' | 'bottom' };
  resizable?: boolean | WindowResizeOptions;
  onClose?: () => void;
  [key: string]: unknown;
}

export interface WindowState {
  id: string;
  element: HTMLElement;
  header: HTMLElement;
  content: HTMLElement;
  closeBtn: HTMLElement;
  x: number;
  y: number;
  snapState: { x: string; y: string };
  defaultWidth?: string;
  defaultHeight?: string;
  defaultSnap?: { x?: 'left' | 'right'; y?: 'top' | 'bottom' };
  defaultX?: number;
  defaultY?: number;
  resizeConfig?: WindowResizeOptions;
  userMoved?: boolean;
  userResized?: boolean;
  onClose?: () => void;
  resizeObserver?: ResizeObserver;
  controller?: { selectTab?: (tabId: string) => void };
  update?: () => void;
}

export class WindowManager {
  windows: Map<string, WindowState>;
  zIndexCounter: number;
  container: HTMLElement;

  constructor() {
    this.windows = new Map();
    this.zIndexCounter = 1000;
    this.container = (typeof document !== 'undefined' ? document.body : null) as HTMLElement;

    // Bind handler (debounce could be added if performance is an issue, but standard resize is usually fine for few windows)
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => this._handleResize());
    }
  }

  /**
   * Creates or returns an existing window
   * @param {string} id - Unique ID for the window
   * @param {string} title - Window title
   * @param {WindowConfig} options - Options: { x, y, width, height, onClose }
   */
  createWindow(id: string, _title: string, options: WindowConfig = {}): WindowState {
    if (this.windows.has(id)) {
      return this.windows.get(id) as WindowState;
    }

    const win = document.createElement('div');
    win.id = id;
    win.className = 'ui-window';
    win.style.zIndex = this.zIndexCounter++ + '';

    // Default position/size
    let x = options.x || 100;
    let y = options.y || 100;

    // Initial Snap Logic
    let snapX = 'none';
    let snapY = 'none';
    const SNAP_PADDING = 20;
    const TOP_RIGHT_CLEARANCE = 54; // Clears top-right language switcher & settings button

    if (options.snap) {
      if (options.snap.x === 'right') {
        // Calculate position based on width
        // If width is string '300px', we can parse it.
        let widthVal = 300; // default assumption if not retrievable easily yet
        if (options.width && typeof options.width === 'string' && options.width.endsWith('px')) {
          widthVal = parseInt(options.width, 10);
        }

        x = window.innerWidth - widthVal - SNAP_PADDING;
        snapX = 'right';
      } else if (options.snap.x === 'left') {
        x = SNAP_PADDING;
        snapX = 'left';
      }

      if (options.snap.y === 'bottom') {
        // Height is often content-dependent ('auto'), so estimate initial position and correct after render
        let heightVal = 400; // Heuristic default
        if (options.height && typeof options.height === 'string' && options.height.endsWith('px')) {
          heightVal = parseInt(options.height, 10);
        }

        // Set initial position, will be corrected after append
        y = window.innerHeight - heightVal - SNAP_PADDING;
        snapY = 'bottom';
      } else if (options.snap.y === 'top') {
        y = snapX === 'right' ? TOP_RIGHT_CLEARANCE : SNAP_PADDING;
        snapY = 'top';
      }
    }

    win.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    if (options.width) win.style.width = options.width;
    if (options.height) win.style.height = options.height;

    win.innerHTML = `
      <div class="window-header">
        <span class="window-title">${_title || ''}</span>
        <div class="window-drag-handle" title="Drag to move"></div>
        <div class="window-close" title="Close">×</div>
      </div>
      <div class="window-content"></div>
    `;

    this.container.appendChild(win);

    // Update position for 'auto' height if snapped to bottom
    if (snapY === 'bottom') {
      const rect = win.getBoundingClientRect();
      y = window.innerHeight - rect.height - SNAP_PADDING;
      win.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    // Also update X if it was 'right' snap and we guessed width
    if (snapX === 'right') {
      const rect = win.getBoundingClientRect();
      x = window.innerWidth - rect.width - SNAP_PADDING;
      win.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    // Store reference
    const resizeConfig: WindowResizeOptions | undefined =
      options.resizable === true
        ? {}
        : options.resizable && typeof options.resizable === 'object'
          ? options.resizable
          : undefined;

    const windowObj: WindowState = {
      id,
      element: win,
      header: win.querySelector('.window-header') as unknown as HTMLElement,
      content: win.querySelector('.window-content') as unknown as HTMLElement,
      closeBtn: win.querySelector('.window-close') as unknown as HTMLElement,
      x,
      y,
      snapState: { x: snapX, y: snapY }, // 'none', 'left', 'right' | 'none', 'top', 'bottom'
      defaultWidth: options.width,
      defaultHeight: options.height,
      defaultSnap: options.snap ? { ...options.snap } : undefined,
      defaultX: options.x,
      defaultY: options.y,
      resizeConfig,
      onClose: options.onClose,
    };

    this.windows.set(id, windowObj);
    this._setupInteractions(windowObj);
    if (resizeConfig) {
      this._setupResizable(windowObj, resizeConfig);
    }

    return windowObj;
  }

  getWindow(id: string) {
    return this.windows.get(id);
  }

  toggleWindow(id: string) {
    const win = this.windows.get(id);
    if (win) {
      if (win.element.style.display === 'none') {
        this.showWindow(id);
      } else {
        this.hideWindow(id);
      }
    }
  }

  showWindow(id: string) {
    const win = this.windows.get(id);
    if (win) {
      win.element.style.display = 'flex';
      this.bringToFront(id);
      window.dispatchEvent(
        new CustomEvent(WINDOW_VISIBILITY_EVENT, { detail: { id, visible: true } })
      );
    }
  }

  hideWindow(id: string) {
    const win = this.windows.get(id);
    if (win) {
      win.element.style.display = 'none';
      if (win.onClose) win.onClose();
      window.dispatchEvent(
        new CustomEvent(WINDOW_VISIBILITY_EVENT, { detail: { id, visible: false } })
      );
    }
  }

  bringToFront(id: string) {
    const win = this.windows.get(id);
    if (win) {
      win.element.style.zIndex = ++this.zIndexCounter + '';
    }
  }

  setWindowPosition(id: string, x: number, y: number, snapX = 'none', snapY = 'none') {
    const win = this.windows.get(id);
    if (win) {
      win.x = x;
      win.y = y;
      win.snapState = { x: snapX, y: snapY };
      win.element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  }

  /**
   * Resets all windows back to their clean default sizes and snapped 4-corner positions,
   * clearing any persisted custom sizes from localStorage.
   */
  resetLayout(): void {
    const SNAP_PADDING = 20;
    const TOP_RIGHT_CLEARANCE = 54;

    for (const win of this.windows.values()) {
      win.userMoved = false;
      win.userResized = false;
      try {
        window.localStorage.removeItem(`whiterabbit_win_size_${win.id}`);
      } catch {
        // ignore storage errors
      }
      if (win.defaultWidth) win.element.style.width = win.defaultWidth;
      else win.element.style.width = '';
      if (win.defaultHeight) win.element.style.height = win.defaultHeight;
      else win.element.style.height = '';

      const snapX = win.defaultSnap?.x ?? 'none';
      const snapY = win.defaultSnap?.y ?? 'none';
      let x = win.defaultX ?? 100;
      let y = win.defaultY ?? 100;
      const w = win.element.offsetWidth || parseInt(win.defaultWidth || '300', 10) || 300;
      const h = win.element.offsetHeight || parseInt(win.defaultHeight || '400', 10) || 400;

      if (snapX === 'right') x = window.innerWidth - w - SNAP_PADDING;
      else if (snapX === 'left') x = SNAP_PADDING;
      if (snapY === 'bottom') y = window.innerHeight - h - SNAP_PADDING;
      else if (snapY === 'top') y = snapX === 'right' ? TOP_RIGHT_CLEARANCE : SNAP_PADDING;

      this.setWindowPosition(win.id, x, y, snapX, snapY);
    }

    try {
      window.localStorage.removeItem('whiterabbit_radar_size');
    } catch {
      // ignore storage errors
    }

    window.dispatchEvent(new CustomEvent(WINDOW_LAYOUT_RESET_EVENT));
    window.dispatchEvent(new CustomEvent(WINDOW_LAYOUT_CHANGE_EVENT, { detail: { id: 'all' } }));
  }

  private _setupResizable(winObj: WindowState, cfg: WindowResizeOptions): void {
    const corner = cfg.corner ?? (winObj.snapState.x === 'right' ? 'bottom-left' : 'bottom-right');
    const minW = cfg.minWidth ?? 260;
    const minH = cfg.minHeight ?? 200;
    const persist = cfg.persist !== false;
    const storageKey = `whiterabbit_win_size_${winObj.id}`;

    const clampW = (w: number) =>
      Math.round(
        Math.max(minW, Math.min(cfg.maxWidth ?? Math.max(minW, window.innerWidth - 80), w))
      );
    const clampH = (h: number) =>
      Math.round(
        Math.max(minH, Math.min(cfg.maxHeight ?? Math.max(minH, window.innerHeight - 120), h))
      );

    // Restore persisted size if present (keep height='auto' for auto-hugging windows like Explorer)
    if (persist) {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as { w?: number; h?: number };
          if (typeof parsed.w === 'number' && Number.isFinite(parsed.w)) {
            winObj.element.style.width = `${clampW(parsed.w)}px`;
            winObj.userResized = true;
          }
          if (
            winObj.defaultHeight !== 'auto' &&
            typeof parsed.h === 'number' &&
            Number.isFinite(parsed.h)
          ) {
            winObj.element.style.height = `${clampH(parsed.h)}px`;
            winObj.userResized = true;
          }
        }
      } catch {
        // ignore storage errors
      }
    }

    const handle = document.createElement('div');
    handle.className = `wm-resize-handle wm-resize-${corner} window-resize-handle`;
    handle.title = 'Drag corner to resize (double-click to reset)';
    winObj.element.appendChild(handle);

    const badge = document.createElement('div');
    badge.className = 'wm-resize-badge';
    winObj.element.appendChild(badge);

    handle.addEventListener('mousedown', (e: MouseEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      this.bringToFront(winObj.id);

      const startX = e.clientX;
      const startY = e.clientY;
      const startW = winObj.element.offsetWidth || minW;
      const startH = winObj.element.offsetHeight || minH;
      const startWinX = winObj.x;

      winObj.element.classList.add('is-resizing');
      document.body.style.cursor = corner === 'bottom-left' ? 'nesw-resize' : 'nwse-resize';
      badge.textContent = `${Math.round(startW)} × ${Math.round(startH)}`;

      let draggedVertically = false;

      const onMove = (ev: MouseEvent) => {
        if (!(ev.buttons & 1)) {
          onUp();
          return;
        }
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const nextW = clampW(corner === 'bottom-left' ? startW - dx : startW + dx);
        const nextH = clampH(startH + dy);
        if (Math.abs(dy) >= 8) draggedVertically = true;

        winObj.element.style.width = `${nextW}px`;
        if (winObj.defaultHeight !== 'auto' || draggedVertically) {
          winObj.element.style.height = `${nextH}px`;
        }
        winObj.userResized = true;

        if (corner === 'bottom-left') {
          if (winObj.snapState.x === 'right') {
            winObj.x = window.innerWidth - nextW - 20;
          } else {
            winObj.x = Math.max(8, startWinX + (startW - nextW));
          }
          winObj.element.style.transform = `translate3d(${winObj.x}px, ${winObj.y}px, 0)`;
        }

        badge.textContent = `${nextW} × ${nextH}`;
        window.dispatchEvent(
          new CustomEvent(WINDOW_LAYOUT_CHANGE_EVENT, { detail: { id: winObj.id } })
        );
      };

      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        window.removeEventListener('blur', onUp);
        winObj.element.classList.remove('is-resizing');
        document.body.style.cursor = 'default';
        if (persist) {
          try {
            const payload: { w: number; h?: number } = {
              w: Math.round(winObj.element.offsetWidth),
            };
            if (winObj.defaultHeight !== 'auto' || draggedVertically) {
              payload.h = Math.round(winObj.element.offsetHeight);
            }
            window.localStorage.setItem(storageKey, JSON.stringify(payload));
          } catch {
            // ignore storage errors
          }
        }
        window.dispatchEvent(
          new CustomEvent(WINDOW_LAYOUT_CHANGE_EVENT, { detail: { id: winObj.id } })
        );
      };

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      window.addEventListener('blur', onUp);
    });

    handle.addEventListener('dblclick', (e: MouseEvent) => {
      e.stopPropagation();
      winObj.userResized = false;
      winObj.element.style.width = winObj.defaultWidth ?? '';
      winObj.element.style.height = winObj.defaultHeight ?? '';
      if (persist) {
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          // ignore storage errors
        }
      }
      window.dispatchEvent(
        new CustomEvent(WINDOW_LAYOUT_CHANGE_EVENT, { detail: { id: winObj.id } })
      );
    });
  }

  _setupInteractions(winObj: WindowState) {
    // Dragging
    let pointerDown = false;
    let isDragging = false;
    let startX = 0,
      startY = 0;
    let initialWinX = 0,
      initialWinY = 0;
    const DRAG_THRESHOLD_PX = 5;

    const NON_DRAG_SELECTOR = [
      'button',
      'input',
      'select',
      'textarea',
      'a',
      'label',
      'canvas',
      '.mini-orrery-container',
      '.control-btn',
      '.speedometer-interaction',
      '.object-item',
      '.object-toggle',
      '.system-row',
      '.system-slider-container',
      '.tab-button',
      '.window-tab',
      '.lil-gui',
      '.find-item',
      '.mission-item',
      '.mission-card',
      '.track-item',
      '.playlist-item',
      '.model-preview',
      '.window-resize-handle',
    ].join(', ');

    const onMouseDown = (e: MouseEvent) => {
      // Only primary mouse button; never hijack interactive controls, sliders, lists, or embedded 3D canvases
      // (Explicit .window-drag-handle always initiates window drag!)
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (!target || target === winObj.closeBtn) return;
      const isDragHandle = Boolean(target.closest('.window-drag-handle'));
      if (!isDragHandle && target.closest(NON_DRAG_SELECTOR)) {
        return;
      }

      pointerDown = true;
      isDragging = false;
      startX = e.clientX;
      startY = e.clientY;
      initialWinX = winObj.x;
      initialWinY = winObj.y;
      this.bringToFront(winObj.id);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!pointerDown) return;
      // Release automatically if mouse button was released outside the viewport/iframe
      if (!(e.buttons & 1)) {
        pointerDown = false;
        isDragging = false;
        winObj.element.classList.remove('is-dragging');
        document.body.style.cursor = 'default';
        return;
      }

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!isDragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        isDragging = true;
        winObj.element.classList.add('is-dragging');
        document.body.style.cursor = 'grabbing';
      }

      if (isDragging) {
        let newX = initialWinX + dx;
        let newY = initialWinY + dy;

        // Snapping Logic
        const SNAP_THRESHOLD = 20;
        const SNAP_PADDING = 20;
        const TOP_RIGHT_CLEARANCE = 54;
        const winWidth = winObj.element.offsetWidth;
        const winHeight = winObj.element.offsetHeight;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        let snapX = 'none';
        let snapY = 'none';

        // Snap Left
        if (Math.abs(newX - SNAP_PADDING) < SNAP_THRESHOLD) {
          newX = SNAP_PADDING;
          snapX = 'left';
        }
        // Snap Right
        else if (Math.abs(newX - (screenWidth - winWidth - SNAP_PADDING)) < SNAP_THRESHOLD) {
          newX = screenWidth - winWidth - SNAP_PADDING;
          snapX = 'right';
        }

        // Snap Top (preserve clearance under top-right language/settings pills so windows never cover DE/Settings)
        const overlapsTopRightControls = newX + winWidth > screenWidth - 170;
        const topTarget = snapX === 'right' || overlapsTopRightControls ? TOP_RIGHT_CLEARANCE : SNAP_PADDING;
        if (Math.abs(newY - topTarget) < SNAP_THRESHOLD) {
          newY = topTarget;
          snapY = 'top';
        }
        // Snap Bottom
        else if (Math.abs(newY - (screenHeight - winHeight - SNAP_PADDING)) < SNAP_THRESHOLD) {
          newY = screenHeight - winHeight - SNAP_PADDING;
          snapY = 'bottom';
        }
        // Keep top-right language/settings header always clickable
        if (overlapsTopRightControls && newY < TOP_RIGHT_CLEARANCE) {
          newY = TOP_RIGHT_CLEARANCE;
        }

        winObj.x = newX;
        winObj.y = newY;
        winObj.userMoved = true;
        winObj.snapState = { x: snapX, y: snapY };

        winObj.element.style.transform = `translate3d(${winObj.x}px, ${winObj.y}px, 0)`;
        e.preventDefault(); // Prevent selection while dragging
      }
    };

    const onMouseUp = () => {
      if (isDragging) {
        document.body.style.cursor = 'default';
        window.dispatchEvent(
          new CustomEvent(WINDOW_LAYOUT_CHANGE_EVENT, { detail: { id: winObj.id } })
        );
      }
      winObj.element.classList.remove('is-dragging');
      pointerDown = false;
      isDragging = false;
    };

    winObj.element.addEventListener('mousedown', onMouseDown as EventListener);
    document.addEventListener('mousemove', onMouseMove as EventListener);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('pointercancel', onMouseUp);
    window.addEventListener('blur', onMouseUp);

    // Close Button
    winObj.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent drag start if clicking close
      this.hideWindow(winObj.id);
    });

    // Focus on click (already handled by mousedown above essentially, but let's keep explicit bringToFront)
    winObj.element.addEventListener('mousedown', () => {
      this.bringToFront(winObj.id);
    });

    this._setupResizeObserver(winObj);
  }

  _setupResizeObserver(winObj: WindowState) {
    const observer = new ResizeObserver((entries) => {
      for (const _entry of entries) {
        // Use offsetWidth/Height for accurate positioning calculations

        const winWidth = winObj.element.offsetWidth;
        const winHeight = winObj.element.offsetHeight;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const SNAP_PADDING = 20;

        let needsUpdate = false;

        // If snapped to right, update X
        if (winObj.snapState.x === 'right') {
          winObj.x = screenWidth - winWidth - SNAP_PADDING;
          needsUpdate = true;
        }

        // If snapped to bottom, update Y
        if (winObj.snapState.y === 'bottom') {
          winObj.y = screenHeight - winHeight - SNAP_PADDING;
          needsUpdate = true;
        } else if (winObj.snapState.y === 'top' && winObj.snapState.x === 'right') {
          winObj.y = 54;
          needsUpdate = true;
        }

        if (needsUpdate) {
          winObj.element.style.transform = `translate3d(${winObj.x}px, ${winObj.y}px, 0)`;
        }
      }
    });

    observer.observe(winObj.element);

    // Store observer to disconnect later if needed (e.g. on close/destroy?)
    // currently we don't fully destroy windows, just hide. So observer running is fine.
    winObj.resizeObserver = observer;
  }

  _handleResize() {
    const SNAP_PADDING = 20;
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    for (const winObj of this.windows.values()) {
      let needsUpdate = false;
      const winWidth = winObj.element.offsetWidth;
      const winHeight = winObj.element.offsetHeight;

      // Handle Horizontal Snap
      if (winObj.snapState.x === 'right') {
        winObj.x = screenWidth - winWidth - SNAP_PADDING;
        needsUpdate = true;
      }
      // Note: 'left' snap doesn't need update on resize as 0 is always 0,
      // but if we were centering it might. 'left' is anchored to 20px.

      // Handle Vertical Snap
      if (winObj.snapState.y === 'bottom') {
        winObj.y = screenHeight - winHeight - SNAP_PADDING;
        needsUpdate = true;
      } else if (winObj.snapState.y === 'top' && winObj.snapState.x === 'right') {
        winObj.y = 54;
        needsUpdate = true;
      }

      // Non-snapped windows may go off-screen but are not automatically repositioned

      if (needsUpdate) {
        winObj.element.style.transform = `translate3d(${winObj.x}px, ${winObj.y}px, 0)`;
      }
    }
  }
}

export const windowManager = new WindowManager();
