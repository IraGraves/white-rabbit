/**
 * @file uiTooltip.ts
 * @description Unified dark-glass UI tooltip engine replacing all native browser `title`
 * popups across windows, toolbars, tabs, Context Bar, Finder, Earth Atlas, and Settings
 * with a consistent space-instrument tooltip matching `.dock-tooltip`.
 */
import { promoteNativeTitleToTooltip } from '../../i18n';

let initialized = false;

const SHOW_DELAY_MS = 240;
const WARM_DELAY_MS = 60;
const WARM_WINDOW_MS = 420;
const VIEWPORT_MARGIN = 10;
const ANCHOR_GAP = 8;

function findTooltipHost(start: EventTarget | null): HTMLElement | null {
  if (!(start instanceof Element)) return null;
  // Dock items already render their own dedicated `.dock-tooltip` pill
  if (start.closest('.dock-item')) return null;

  let host: HTMLElement | null = null;
  let cur: Element | null = start;
  while (cur && cur !== document.documentElement) {
    if (cur instanceof HTMLElement) {
      const hasTitle = cur.hasAttribute('title');
      const hasCustom = cur.hasAttribute('data-wr-tooltip');
      if (hasTitle) {
        // Promote ancestor titles too so no parent ever triggers a native OS popup
        const promoted = promoteNativeTitleToTooltip(cur);
        if (!host && promoted.trim()) host = cur;
      } else if (!host && hasCustom) {
        if ((cur.getAttribute('data-wr-tooltip') ?? '').trim()) {
          host = cur;
        }
      }
    }
    cur = cur.parentElement;
  }
  return host;
}

export function setupUnifiedUiTooltips(): void {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;

  const tip = document.createElement('div');
  tip.id = 'wr-ui-tooltip';
  tip.className = 'wr-ui-tooltip';
  tip.setAttribute('role', 'tooltip');
  tip.setAttribute('aria-hidden', 'true');
  tip.setAttribute('data-i18n-skip', '1');
  document.body.appendChild(tip);

  let activeHost: HTMLElement | null = null;
  let showTimer: number | null = null;
  let lastHiddenAt = 0;
  let isVisible = false;

  const cancelTimer = () => {
    if (showTimer !== null) {
      window.clearTimeout(showTimer);
      showTimer = null;
    }
  };

  const hideTooltip = (markWarm = true) => {
    cancelTimer();
    if (isVisible && markWarm) {
      lastHiddenAt = performance.now();
    }
    isVisible = false;
    activeHost = null;
    tip.classList.remove('visible', 'below');
    tip.setAttribute('aria-hidden', 'true');
  };

  const positionTooltip = (host: HTMLElement) => {
    const rect = host.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      hideTooltip(false);
      return;
    }

    // Reset position to origin before measuring so prior right-edge placement never squishes width
    tip.style.left = '0px';
    tip.style.top = '0px';
    const tipRect = tip.getBoundingClientRect();
    const tipW = tipRect.width || tip.offsetWidth || 120;
    const tipH = tipRect.height || tip.offsetHeight || 26;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Prefer above the element; auto-flip below when near top edge
    let placeBelow = false;
    let top = rect.top - tipH - ANCHOR_GAP;
    if (top < VIEWPORT_MARGIN) {
      const belowTop = rect.bottom + ANCHOR_GAP;
      if (belowTop + tipH <= vh - VIEWPORT_MARGIN || belowTop > rect.top) {
        top = Math.min(belowTop, vh - tipH - VIEWPORT_MARGIN);
        placeBelow = true;
      } else {
        top = VIEWPORT_MARGIN;
      }
    }

    const centerX = rect.left + rect.width * 0.5;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(vw - tipW - VIEWPORT_MARGIN, centerX - tipW * 0.5)
    );

    tip.classList.toggle('below', placeBelow);
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  };

  const showForHost = (host: HTMLElement, immediate = false) => {
    if (!host.isConnected || document.body.classList.contains('cinema-mode')) {
      hideTooltip(false);
      return;
    }
    const text = promoteNativeTitleToTooltip(host).trim();
    if (!text) {
      hideTooltip(false);
      return;
    }

    const doShow = () => {
      showTimer = null;
      if (!host.isConnected || activeHost !== host || document.body.classList.contains('cinema-mode')) {
        return;
      }
      const latestText = promoteNativeTitleToTooltip(host).trim();
      if (!latestText) {
        hideTooltip(false);
        return;
      }
      tip.textContent = latestText;
      positionTooltip(host);
      tip.classList.add('visible');
      tip.setAttribute('aria-hidden', 'false');
      isVisible = true;
    };

    cancelTimer();
    activeHost = host;
    const isWarm = isVisible || performance.now() - lastHiddenAt < WARM_WINDOW_MS;
    if (immediate) {
      doShow();
    } else {
      showTimer = window.setTimeout(doShow, isWarm ? WARM_DELAY_MS : SHOW_DELAY_MS);
    }
  };

  document.addEventListener(
    'pointerover',
    (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const host = findTooltipHost(e.target);
      if (!host) {
        if (activeHost) hideTooltip(true);
        return;
      }
      if (host === activeHost && (isVisible || showTimer !== null)) return;
      showForHost(host, false);
    },
    true
  );

  document.addEventListener(
    'pointerout',
    (e: PointerEvent) => {
      if (!activeHost) return;
      const related = e.relatedTarget as Node | null;
      if (related && activeHost.contains(related)) return;
      const nextHost = findTooltipHost(related);
      if (nextHost === activeHost) return;
      hideTooltip(true);
    },
    true
  );

  document.addEventListener(
    'focusin',
    (e: FocusEvent) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      // Only show on keyboard focus (:focus-visible) so mouse clicks don't re-open tooltips
      try {
        if (!target.matches(':focus-visible')) return;
      } catch {
        return;
      }
      const host = findTooltipHost(target);
      if (host) showForHost(host, true);
    },
    true
  );

  document.addEventListener(
    'focusout',
    () => {
      if (activeHost) hideTooltip(false);
    },
    true
  );

  const dismissImmediate = () => {
    if (activeHost || isVisible || showTimer !== null) {
      hideTooltip(false);
    }
  };

  document.addEventListener('pointerdown', dismissImmediate, true);
  document.addEventListener('wheel', dismissImmediate, { passive: true, capture: true });
  document.addEventListener('scroll', dismissImmediate, { passive: true, capture: true });
  window.addEventListener('blur', dismissImmediate);
  window.addEventListener('resize', dismissImmediate);
  document.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissImmediate();
    },
    true
  );
}
