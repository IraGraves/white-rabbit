/**
 * @file events.ts (ui/modules)
 * @description Multi-category Celestial Events & Timelapse Explorer:
 * instant search, category filter pills (All / Solar / Lunar / Transits / Conjunctions / Comets / Upcoming),
 * animated category glyphs, rich astronomical telemetry, 1-click Jump to Peak, and 1-click Timelapse Replay.
 */

import type * as THREE from 'three';
import { config } from '../../config';
import { getLocale, LOCALE_CHANGE_EVENT, t } from '../../i18n';
import { DISPLAY_SYNC_EVENT, emitDisplaySyncEvent } from './visual';
import {
  celestialEvents,
  formatEventName,
  navigateToEvent,
  type CelestialEvent,
  type CelestialEventCategory,
} from '../../features/events';
import type { OriginAwareControls, PlanetWrapper } from '../../types';

type EventFilter = 'all' | CelestialEventCategory | 'upcoming';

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

function getEventIconClass(ev: CelestialEvent): string {
  if (ev.category === 'solar') {
    return ev.type === 'Total' ? 'is-total' : 'is-annular';
  }
  if (ev.category === 'lunar') return 'is-lunar';
  if (ev.category === 'transit') return 'is-transit';
  if (ev.category === 'conjunction') return 'is-conjunction';
  return 'is-comet';
}

function getEventBadgeClass(ev: CelestialEvent): string {
  if (ev.category === 'solar') {
    return ev.type === 'Total' ? 'badge-total' : 'badge-annular';
  }
  if (ev.category === 'lunar') return 'badge-lunar';
  if (ev.category === 'transit') return 'badge-transit';
  if (ev.category === 'conjunction') return 'badge-conjunction';
  return 'badge-comet';
}

function getEventBadgeLabel(ev: CelestialEvent): string {
  if (ev.category === 'solar') {
    return ev.type === 'Total' ? t('Total') : t('Annular');
  }
  if (ev.category === 'lunar') return t('Blood Moon');
  if (ev.category === 'transit') return t(ev.type);
  if (ev.category === 'conjunction') return t(ev.type);
  return t('Comet');
}

function getEventJumpLabel(ev: CelestialEvent): string {
  if (ev.category === 'solar') return `🌒 ${t('Jump to Eclipse')}`;
  if (ev.category === 'lunar') return `🩸 ${t('Jump to Blood Moon')}`;
  if (ev.category === 'transit') return `☀️ ${t('Jump to Transit')}`;
  if (ev.category === 'conjunction') return `✨ ${t('Jump to Conjunction')}`;
  return `☄️ ${t('Jump to Comet')}`;
}

function renderHeroGlyphHtml(ev: CelestialEvent): string {
  const iconCls = getEventIconClass(ev);
  if (ev.category === 'solar') {
    return `
      <div class="eclipse-hero-glyph ${iconCls}">
        <div class="eclipse-corona"></div>
        <div class="eclipse-moon"></div>
      </div>`;
  }
  if (ev.category === 'lunar') {
    return `
      <div class="eclipse-hero-glyph is-lunar">
        <div class="eclipse-corona"></div>
        <div class="eclipse-bloodmoon"></div>
      </div>`;
  }
  if (ev.category === 'transit') {
    return `
      <div class="eclipse-hero-glyph is-transit">
        <div class="event-transit-sun"></div>
        <div class="event-transit-planet"></div>
      </div>`;
  }
  if (ev.category === 'conjunction') {
    return `
      <div class="eclipse-hero-glyph is-conjunction">
        <div class="event-conj-orb is-primary"></div>
        <div class="event-conj-orb is-secondary"></div>
      </div>`;
  }
  return `
    <div class="eclipse-hero-glyph is-comet">
      <div class="event-comet-tail is-dust"></div>
      <div class="event-comet-tail is-ion"></div>
      <div class="event-comet-coma"></div>
    </div>`;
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

  const sortedEvents = [...celestialEvents].sort((a, b) => a.date.getTime() - b.date.getTime());
  let activeFilter: EventFilter = 'all';
  let selectedEvent: CelestialEvent | null = null;
  let currentMatches: CelestialEvent[] = sortedEvents;
  let activeIndex = 0;

  const root = document.createElement('div');
  root.className = 'finder-root events-root';
  root.innerHTML = `
    <div class="finder-search-row">
      <span class="finder-search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
      </span>
      <input type="text" id="events-search-input" class="finder-input" autocomplete="off" spellcheck="false" />
      <button type="button" class="finder-clear-btn" title="Clear search" aria-label="Clear search">×</button>
    </div>
    <div class="finder-filters" role="tablist" aria-label="Celestial event filters">
      <button type="button" class="finder-pill active" data-filter="all"></button>
      <button type="button" class="finder-pill" data-filter="solar"></button>
      <button type="button" class="finder-pill" data-filter="lunar"></button>
      <button type="button" class="finder-pill" data-filter="transit"></button>
      <button type="button" class="finder-pill" data-filter="conjunction"></button>
      <button type="button" class="finder-pill" data-filter="comet"></button>
      <button type="button" class="finder-pill" data-filter="upcoming"></button>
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

  function syncStaticLabels(): void {
    searchInput.placeholder = t('Search eclipse, Blood Moon, Venus, Halley, 2061…');
    const labels: Record<EventFilter, string> = {
      all: `${t('All')} (${sortedEvents.length})`,
      solar: t('Solar'),
      lunar: t('Blood Moon'),
      transit: t('Transits'),
      conjunction: t('Conjunctions'),
      comet: t('Comets'),
      upcoming: t('Upcoming'),
    };
    filterBtns.forEach((btn) => {
      const f = (btn.dataset.filter as EventFilter) || 'all';
      btn.textContent = labels[f] ?? f;
    });
  }
  syncStaticLabels();

  function filterEvents(): CelestialEvent[] {
    const query = searchInput.value.trim().toLowerCase();
    const nowMs = Date.now();
    return sortedEvents.filter((ev) => {
      if (activeFilter === 'upcoming') {
        if (ev.date.getTime() < nowMs) return false;
      } else if (activeFilter !== 'all' && ev.category !== activeFilter) {
        return false;
      }
      if (!query) return true;
      const haystack = `${ev.category} ${ev.title} ${ev.type} ${formatUtcDate(ev.date)} ${ev.date.getUTCFullYear()} ${ev.region} ${ev.highlight} ${ev.bodies.join(' ')} ${ev.saros ? `saros ${ev.saros}` : ''}`.toLowerCase();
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
      listEl.innerHTML = `<div class="finder-empty">${escapeHtml(t('No celestial events match'))} “${escapeHtml(searchInput.value.trim())}”</div>`;
      return;
    }

    const nowMs = Date.now();

    currentMatches.forEach((ev, idx) => {
      const isUpcoming = ev.date.getTime() >= nowMs;
      const item = document.createElement('div');
      item.className = `finder-item find-item${idx === activeIndex ? ' active' : ''}`;
      item.setAttribute('role', 'option');
      const yearStr = String(ev.date.getUTCFullYear());
      const primaryLine =
        ev.category === 'solar'
          ? `${formatUtcDate(ev.date)}`
          : ev.title.includes(yearStr)
            ? ev.title
            : `${ev.title} · ${yearStr}`;
      const subLine =
        ev.category === 'solar'
          ? `${ev.region} · ${ev.duration}`
          : `${formatUtcDate(ev.date)} · ${ev.duration}`;
      item.innerHTML = `
        <span class="eclipse-mini-icon ${getEventIconClass(ev)}" aria-hidden="true"></span>
        <div class="finder-item-text">
          <div class="finder-item-name">${escapeHtml(primaryLine)}${isUpcoming ? ` <span class="event-upcoming-dot" title="${escapeHtml(t('Upcoming'))}"></span>` : ''}</div>
          <div class="finder-item-sub">${escapeHtml(subLine)}</div>
        </div>
        <span class="finder-item-badge ${getEventBadgeClass(ev)}">${escapeHtml(getEventBadgeLabel(ev))}</span>
      `;
      item.onmouseenter = () => {
        activeIndex = idx;
        syncHighlight();
      };
      item.onclick = () => selectEvent(ev);
      listEl.appendChild(item);
    });
  }

  function selectEvent(ev: CelestialEvent): void {
    selectedEvent = ev;
    const isUpcoming = ev.date.getTime() >= Date.now();
    const supportsShadowToggle = ev.category === 'solar' || ev.category === 'lunar';

    listEl.style.display = 'none';
    detailEl.style.display = 'flex';

    const detailHeading =
      ev.category === 'solar'
        ? formatUtcDate(ev.date)
        : ev.title;

    detailEl.innerHTML = `
      <div class="finder-detail-topbar">
        <button type="button" class="finder-back-btn">← ${escapeHtml(t('All Events'))}</button>
        <span class="finder-detail-badge ${getEventBadgeClass(ev)}">${escapeHtml(getEventBadgeLabel(ev))}</span>
      </div>
      <div class="finder-hero">
        <div class="finder-media-box eclipse-visual-box">
          ${renderHeroGlyphHtml(ev)}
        </div>
        <div class="finder-hero-info">
          <div class="finder-hero-title">${escapeHtml(detailHeading)}</div>
          <div class="finder-hero-desc">${escapeHtml(ev.highlight)}</div>
          <div class="finder-actions">
            <button type="button" id="btn-go-to-event" class="finder-btn finder-btn-primary">${escapeHtml(getEventJumpLabel(ev))}</button>
            <button type="button" id="btn-timelapse-event" class="finder-btn finder-btn-timelapse" title="${escapeHtml(ev.timelapse.summary)}">▶ ${escapeHtml(t('Timelapse'))}</button>
            ${
              supportsShadowToggle
                ? '<button type="button" id="btn-toggle-shadow" class="finder-btn" title="Toggle eclipse shadow: Realistic → Highlight → Off"></button>'
                : ''
            }
          </div>
        </div>
      </div>
      <div class="finder-stats-grid">
        <div class="finder-stat" style="grid-column: 1 / -1;">
          <span class="finder-stat-label">${escapeHtml(t('Visibility / Region'))}</span>
          <span class="finder-stat-value" title="${escapeHtml(ev.region)}">${escapeHtml(ev.region)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">${escapeHtml(t(ev.metricLabel))}</span>
          <span class="finder-stat-value">${escapeHtml(ev.duration)}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">${escapeHtml(t('Peak Time'))}</span>
          <span class="finder-stat-value">${escapeHtml(formatUtcDate(ev.date))} · ${escapeHtml(formatUtcTime(ev.date))}</span>
        </div>
        <div class="finder-stat">
          <span class="finder-stat-label">${escapeHtml(t('Timelapse'))}</span>
          <span class="finder-stat-value">${escapeHtml(ev.timelapse.summary)}</span>
        </div>
        ${
          ev.saros !== undefined
            ? `<div class="finder-stat">
                <span class="finder-stat-label">${escapeHtml(t('Saros Cycle'))}</span>
                <span class="finder-stat-value">Saros ${ev.saros}</span>
              </div>`
            : `<div class="finder-stat">
                <span class="finder-stat-label">${escapeHtml(t('Celestial Bodies'))}</span>
                <span class="finder-stat-value">${escapeHtml(ev.bodies.join(' · '))}</span>
              </div>`
        }
        <div class="finder-stat">
          <span class="finder-stat-label">${escapeHtml(t('Timeline'))}</span>
          <span class="finder-stat-value">${escapeHtml(isUpcoming ? t('Upcoming') : t('Historical'))}</span>
        </div>
      </div>
    `;

    const backBtn = detailEl.querySelector('.finder-back-btn') as HTMLButtonElement;
    const goToBtn = detailEl.querySelector('#btn-go-to-event') as HTMLButtonElement;
    const timelapseBtn = detailEl.querySelector('#btn-timelapse-event') as HTMLButtonElement;
    const shadowBtn = detailEl.querySelector('#btn-toggle-shadow') as HTMLButtonElement | null;

    if (shadowBtn) {
      const syncShadowBtn = (): void => {
        const mode = config.eclipseShadowMode;
        if (mode === 'highlight') {
          shadowBtn.textContent = `🎯 ${t('Shadow: Highlight')}`;
          shadowBtn.classList.add('active');
        } else if (mode === 'off') {
          shadowBtn.textContent = `☀️ ${t('Shadow: Off')}`;
          shadowBtn.classList.remove('active');
        } else {
          shadowBtn.textContent = `🌑 ${t('Shadow: Realistic')}`;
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
    }

    backBtn.onclick = () => {
      selectedEvent = null;
      detailEl.style.display = 'none';
      renderList();
    };

    goToBtn.onclick = () => {
      if (camera && controls) {
        navigateToEvent(ev, camera, controls, planets, { timelapse: false });
        const origLabel = getEventJumpLabel(ev);
        goToBtn.textContent = `✓ ${ev.date.getUTCFullYear()}…`;
        setTimeout(() => {
          if (document.body.contains(goToBtn)) {
            goToBtn.textContent = origLabel;
          }
        }, 1600);
      }
    };

    timelapseBtn.onclick = () => {
      if (camera && controls) {
        navigateToEvent(ev, camera, controls, planets, { timelapse: true });
        timelapseBtn.textContent = `▶ ${t('Playing')}…`;
        timelapseBtn.classList.add('active');
        setTimeout(() => {
          if (document.body.contains(timelapseBtn)) {
            timelapseBtn.textContent = `▶ ${t('Timelapse')}`;
            timelapseBtn.classList.remove('active');
          }
        }, 2000);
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

  root.dataset.eventCount = String(sortedEvents.length);
  if (sortedEvents[0]) {
    root.dataset.firstEvent = formatEventName(sortedEvents[0]);
  }

  window.addEventListener(LOCALE_CHANGE_EVENT, () => {
    if (!document.body.contains(root)) return;
    syncStaticLabels();
    if (selectedEvent) {
      selectEvent(selectedEvent);
    } else {
      renderList();
    }
  });

  renderList();
}
