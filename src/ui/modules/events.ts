/**
 * @file events.ts (ui/modules)
 * @description Cohesive Finder-style Solar Eclipse Events Explorer:
 * instant search by year/region/type, filter pills (All / Total / Annular / Upcoming),
 * inline scrollable list, rich eclipse detail card with animated visual + telemetry,
 * and 1-click navigation straight to the eclipse on Earth.
 */

import type * as THREE from 'three';
import { config } from '../../config';
import { getLocale, LOCALE_CHANGE_EVENT } from '../../i18n';
import { DISPLAY_SYNC_EVENT, emitDisplaySyncEvent } from './visual';
import {
  events,
  formatEventName,
  navigateToEvent,
  type SolarEclipseEvent,
} from '../../features/events';
import type { OriginAwareControls, PlanetWrapper } from '../../types';

type EventFilter = 'all' | 'total' | 'annular' | 'upcoming';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatUtcDate(date: Date): string {
  const loc = getLocale();
  return date.toLocaleDateString(loc === 'en' ? 'en-US' : loc, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function formatUtcTime(date: Date): string {
  return `${date.toISOString().slice(11, 16)} UTC`;
}

export function setupEventsControlsCustom(
  container: HTMLElement,
  camera: THREE.Camera,
  controls: OriginAwareControls,
  planets: PlanetWrapper[],
  _setScalePreset: (preset: string) => void
): void {
  // Clean up any legacy floating body dropdown
  document.getElementById('events-results-dropdown')?.remove();

  const sortedEvents = [...events].sort((a, b) => a.date.getTime() - b.date.getTime());
  let activeFilter: EventFilter = 'all';
  let selectedEvent: SolarEclipseEvent | null = null;
  let currentMatches: SolarEclipseEvent[] = sortedEvents;
  let activeIndex = 0;

  const root = document.createElement('div');
  root.className = 'finder-root events-root';
  root.innerHTML = `
    <div class="finder-search-row">
      <span class="finder-search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
      </span>
      <input type="text" id="events-search-input" class="finder-input" placeholder="Search year, region, Spain, USA, Total…" autocomplete="off" spellcheck="false" />
      <button type="button" class="finder-clear-btn" title="Clear search" aria-label="Clear search">×</button>
    </div>
    <div class="finder-filters" role="tablist" aria-label="Eclipse filters">
      <button type="button" class="finder-pill active" data-filter="all">All (${sortedEvents.length})</button>
      <button type="button" class="finder-pill" data-filter="total">Total</button>
      <button type="button" class="finder-pill" data-filter="annular">Annular</button>
      <button type="button" class="finder-pill" data-filter="upcoming">Upcoming</button>
    </div>
    <div class="finder-body">
      <div class="finder-list events-list" role="listbox"></div>
      <div class="finder-detail events-detail" style="display:none;"></div>
    </div>
  `;
  container.appendChild(root);

  const searchInput = root.querySelector('#events-search-input') as HTMLInputElement;
  const clearBtn = root.querySelector('.finder-clear-btn') as HTMLButtonElement;
  const filterBtns = Array.from(root.querySelectorAll('.finder-pill')) as HTMLButtonElement[];
  const listEl = root.querySelector('.events-list') as HTMLDivElement;
  const detailEl = root.querySelector('.events-detail') as HTMLDivElement;

  function filterEvents(): SolarEclipseEvent[] {
    const query = searchInput.value.trim().toLowerCase();
    const nowMs = Date.now();
    return sortedEvents.filter((ev) => {
      if (activeFilter === 'total' && ev.type !== 'Total') return false;
      if (activeFilter === 'annular' && ev.type !== 'Annular') return false;
      if (activeFilter === 'upcoming' && ev.date.getTime() < nowMs) return false;
      if (!query) return true;
      const haystack = `${ev.type} ${formatUtcDate(ev.date)} ${ev.date.getUTCFullYear()} ${ev.region} ${ev.highlight} saros ${ev.saros}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  function syncHighlight(): void {
    listEl.querySelectorAll('.finder-item').forEach((el, i) => {
      el.classList.toggle('active', i === activeIndex);
    });
  }

  function renderList(): void {
    if (selectedEvent) {
      listEl.style.display = 'none';
      return;
    }
    currentMatches = filterEvents();
    activeIndex = currentMatches.length > 0 ? 0 : -1;

    listEl.innerHTML = '';
    listEl.style.display = 'flex';

    if (currentMatches.length === 0) {
      listEl.innerHTML = `<div class="finder-empty">No solar eclipses match “${escapeHtml(searchInput.value.trim())}”</div>`;
      return;
    }

    const nowMs = Date.now();

    currentMatches.forEach((ev, idx) => {
      const isTotal = ev.type === 'Total';
      const isUpcoming = ev.date.getTime() >= nowMs;
      const item = document.createElement('div');
      item.className = `finder-item find-item${idx === activeIndex ? ' active' : ''}`;
      item.setAttribute('role', 'option');
      item.innerHTML = `
        <span class="eclipse-mini-icon ${isTotal ? 'is-total' : 'is-annular'}" aria-hidden="true"></span>
        <div class="finder-item-text">
          <div class="finder-item-name">${escapeHtml(formatUtcDate(ev.date))}${isUpcoming ? ' <span class="event-upcoming-dot" title="Upcoming"></span>' : ''}</div>
          <div class="finder-item-sub">${escapeHtml(ev.region)} · ${escapeHtml(ev.duration)}</div>
        </div>
        <span class="finder-item-badge ${isTotal ? 'badge-total' : 'badge-annular'}">${ev.type}</span>
      `;
      item.onmouseenter = () => {
        activeIndex = idx;
        syncHighlight();
      };
      item.onclick = () => selectEvent(ev);
      listEl.appendChild(item);
    });
  }

  function selectEvent(ev: SolarEclipseEvent): void {
    selectedEvent = ev;
    const isTotal = ev.type === 'Total';
    const isUpcoming = ev.date.getTime() >= Date.now();

    listEl.style.display = 'none';
    detailEl.style.display = 'flex';

    detailEl.innerHTML = `
      <div class="finder-detail-topbar">
        <button type="button" class="finder-back-btn">← All Eclipses</button>
        <span class="finder-detail-badge ${isTotal ? 'badge-total' : 'badge-annular'}">${ev.type} Solar Eclipse</span>
      </div>
      <div class="finder-hero">
        <div class="finder-media-box eclipse-visual-box">
          <div class="eclipse-hero-glyph ${isTotal ? 'is-total' : 'is-annular'}">
            <div class="eclipse-corona"></div>
            <div class="eclipse-moon"></div>
          </div>
        </div>
        <div class="finder-hero-info">
          <div class="finder-hero-title">${escapeHtml(formatUtcDate(ev.date))}</div>
          <div class="finder-hero-desc">${escapeHtml(ev.highlight)}</div>
          <div class="finder-actions">
            <button type="button" id="btn-go-to-event" class="finder-btn finder-btn-primary">🌒 Jump to Eclipse</button>
            <button type="button" id="btn-toggle-shadow" class="finder-btn" title="Toggle Moon eclipse shadow: Realistic → Highlight (umbra/penumbra rings) → Off"></button>
          </div>
        </div>
      </div>
      <div class="finder-stats-grid">
        <div class="finder-stat" style="grid-column: 1 / -1;">
          <span class="finder-stat-label">Path / Region</span>
          <span class="finder-stat-value" title="${escapeHtml(ev.region)}">${escapeHtml(ev.region)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Max Duration</span>
          <span class="finder-stat-value">${escapeHtml(ev.duration)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Greatest Eclipse</span>
          <span class="finder-stat-value">${escapeHtml(formatUtcTime(ev.date))}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Saros Cycle</span>
          <span class="finder-stat-value">Saros ${ev.saros}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Eclipse Type</span>
          <span class="finder-stat-value">${isTotal ? 'Total (Umbra)' : 'Annular (Ring of Fire)'}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">Timeline</span>
          <span class="finder-stat-value">${isUpcoming ? 'Upcoming' : 'Historical'}</span>
        </div>
      </div>
    `;

    const backBtn = detailEl.querySelector('.finder-back-btn') as HTMLButtonElement;
    const goToBtn = detailEl.querySelector('#btn-go-to-event') as HTMLButtonElement;
    const shadowBtn = detailEl.querySelector('#btn-toggle-shadow') as HTMLButtonElement;

    const syncShadowBtn = (): void => {
      const mode = config.eclipseShadowMode;
      if (mode === 'highlight') {
        shadowBtn.textContent = '🎯 Shadow: Highlight';
        shadowBtn.classList.add('active');
      } else if (mode === 'off') {
        shadowBtn.textContent = '☀️ Shadow: Off';
        shadowBtn.classList.remove('active');
      } else {
        shadowBtn.textContent = '🌑 Shadow: Realistic';
        shadowBtn.classList.remove('active');
      }
    };
    syncShadowBtn();

    shadowBtn.onclick = () => {
      const order: Array<'realistic' | 'highlight' | 'off'> = ['realistic', 'highlight', 'off'];
      const next = order[(order.indexOf(config.eclipseShadowMode) + 1) % order.length];
      config.eclipseShadowMode = next;
      syncShadowBtn();
      emitDisplaySyncEvent();
    };
    const onSync = () => {
      if (document.body.contains(shadowBtn)) syncShadowBtn();
    };
    window.addEventListener(DISPLAY_SYNC_EVENT, onSync);

    backBtn.onclick = () => {
      selectedEvent = null;
      detailEl.style.display = 'none';
      renderList();
    };

    goToBtn.onclick = () => {
      if (camera && controls) {
        navigateToEvent(ev, camera, controls, planets);
        goToBtn.textContent = `✓ Jumping to ${ev.date.getUTCFullYear()}…`;
        setTimeout(() => {
          if (document.body.contains(goToBtn)) {
            goToBtn.textContent = '🌒 Jump to Eclipse';
          }
        }, 1600);
      }
    };
  }

  searchInput.addEventListener('input', () => {
    clearBtn.style.display = searchInput.value.length > 0 ? 'flex' : 'none';
    if (selectedEvent) {
      selectedEvent = null;
      detailEl.style.display = 'none';
    }
    renderList();
  });

  searchInput.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      clearBtn.style.display = 'none';
      selectedEvent = null;
      detailEl.style.display = 'none';
      renderList();
      return;
    }
    if (selectedEvent) {
      if (e.key === 'Enter') {
        navigateToEvent(selectedEvent, camera, controls, planets);
      }
      return;
    }
    if (currentMatches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % currentMatches.length;
      syncHighlight();
      listEl.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + currentMatches.length) % currentMatches.length;
      syncHighlight();
      listEl.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      selectEvent(currentMatches[activeIndex]);
    }
  });

  clearBtn.onclick = () => {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    selectedEvent = null;
    detailEl.style.display = 'none';
    renderList();
    searchInput.focus();
  };

  filterBtns.forEach((btn) => {
    btn.onclick = () => {
      activeFilter = (btn.dataset.filter as EventFilter) || 'all';
      filterBtns.forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      selectedEvent = null;
      detailEl.style.display = 'none';
      renderList();
    };
  });

  // Keep formatEventName referenced cleanly for debugging/accessibility
  root.dataset.eventCount = String(sortedEvents.length);
  if (sortedEvents[0]) {
    root.dataset.firstEvent = formatEventName(sortedEvents[0]);
  }

  // Re-render localized UTC dates whenever the active UI language changes
  window.addEventListener(LOCALE_CHANGE_EVENT, () => {
    if (!document.body.contains(root)) return;
    if (selectedEvent) {
      selectEvent(selectedEvent);
    } else {
      renderList();
    }
  });

  renderList();
}
