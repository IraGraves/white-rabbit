import type * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { missionData } from '../../data/missions';
import { focusOnObject } from '../../features/focusMode';
import {
  ensureProbeLoaded,
  getMissionState,
  getProbeForFocus,
  updateMissionProbes,
} from '../../features/missions';
import { TrajectoryLoader } from '../../services/TrajectoryLoader';
import { LOCALE_CHANGE_EVENT, t } from '../../i18n';
import type { Config, CustomWindow, MissionData, OriginAwareControls } from '../../types';
import { ModelPreview } from '../components/ModelPreview';
import { getCosmicSearchProvider } from './cosmicSearch';

interface MissionSimulationControl {
  camera: THREE.Camera;
  controls: OrbitControls;
  jumpToDate?: (date: Date | string, pause?: boolean) => void;
  jumpToMissionLocation: (
    missionId: string,
    date: Date | string,
    pause: boolean,
    moveCamera: boolean
  ) => void;
}

// --- Shared Styles ---
const SHARED_STYLES = `
  .mission-ui-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    color: #e8eef5;
    font-family: var(--font-family);
    overflow-y: auto;
    padding: 6px 2px 4px;
    position: relative;
  }

  .mission-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 380px;
    overflow-y: auto;
    padding-right: 2px;
  }

  .mission-list::-webkit-scrollbar,
  .timeline-col::-webkit-scrollbar {
    width: 5px;
  }

  .mission-list::-webkit-scrollbar-thumb,
  .timeline-col::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.14);
    border-radius: 999px;
  }

  /* Compact single-line Mission List Rows */
  .mission-list-item {
    display: flex;
    align-items: center;
    padding: 2px 6px 2px 3px;
    border-radius: 6px;
    border: 1px solid transparent;
    cursor: pointer;
    transition: background 0.14s ease, border-color 0.14s ease;
    gap: 6px;
    min-height: 28px;
  }
  .mission-list-item:hover {
    background: rgba(0, 255, 255, 0.08);
    border-color: rgba(0, 255, 255, 0.22);
  }

  .mission-toggle-btn {
    width: 28px;
    height: 24px;
    padding: 0;
    border-radius: 6px;
    border: 1px solid transparent;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.14s ease, border-color 0.14s ease;
  }

  .mission-toggle-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.2);
  }

  .mission-toggle-btn:hover .mission-color-dot {
    transform: scale(1.22);
    border-color: rgba(255, 255, 255, 0.9);
  }

  .mission-list-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: baseline;
    gap: 8px;
    overflow: hidden;
  }

  .mission-list-name {
    font-size: 12px;
    font-weight: 500;
    color: #f0f6fc;
    user-select: none;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .mission-list-inline-hint {
    font-size: 10.5px;
    color: rgba(160, 210, 235, 0.62);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0;
    transform: translateX(-4px);
    transition: opacity 0.16s ease, transform 0.16s ease;
    pointer-events: none;
    user-select: none;
  }

  .mission-list-item:hover .mission-list-inline-hint {
    opacity: 1;
    transform: translateX(0);
  }

  .mission-list-year {
    font-size: 10.5px;
    color: rgba(180, 200, 220, 0.62);
    font-family: var(--font-mono);
    min-width: 32px;
    text-align: right;
    flex-shrink: 0;
  }

  .mission-list-agency {
    font-size: 9.5px;
    color: rgba(185, 220, 240, 0.74);
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    padding: 1px 6px;
    border-radius: 999px;
    max-width: 72px;
    text-align: center;
    flex-shrink: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .story-btn {
    opacity: 0.35;
    transform: scale(0.95);
    transition: all 0.15s ease;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 5px;
    font-size: 11px;
    line-height: 1;
    cursor: pointer;
    padding: 3px 5px;
    flex-shrink: 0;
  }

  .mission-list-item:hover .story-btn {
    opacity: 1;
    transform: scale(1);
    background: rgba(0, 225, 255, 0.14);
    border-color: rgba(0, 225, 255, 0.42);
  }

  .mission-color-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
    cursor: pointer;
    transition: all 0.18s ease;
    border: 1px solid rgba(255,255,255,0.22);
  }

  .mission-color-dot:hover {
    transform: scale(1.25);
    border-color: rgba(255,255,255,0.85);
  }

  /* Header Styles (Details View) */
  .mission-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .mission-title-wrap {
    flex: 1;
    min-width: 0;
  }

  .mission-title {
    font-size: 15px;
    font-weight: 700;
    margin: 0;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mission-meta {
    font-size: 10.5px;
    color: rgba(175, 200, 225, 0.65);
  }

  /* Detail Content */
  .mission-image {
    width: 100%;
    height: 180px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 12px;
    background-color: rgba(4, 8, 14, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.08);
    display: block;
  }

  .mission-preview-box {
    width: 100%;
    height: 180px;
    min-height: 180px;
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 45%, rgba(16, 26, 44, 0.6), rgba(3, 5, 10, 0.85));
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .mission-summary {
    font-size: 12px;
    line-height: 1.55;
    color: rgba(215, 228, 240, 0.82);
    margin-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding-top: 10px;
  }

  .mission-crewed-tag {
    font-size: 10px;
    padding: 0 4px;
    border-radius: 999px;
    background: rgba(112, 196, 255, 0.14);
    border: 1px solid rgba(112, 196, 255, 0.34);
    color: #b4e4ff;
    line-height: 1.45;
    flex-shrink: 0;
  }

  .mission-crew-card {
    margin-top: 12px;
    padding: 9px 11px;
    border-radius: 9px;
    background: rgba(96, 185, 255, 0.06);
    border: 1px solid rgba(120, 205, 255, 0.22);
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .mission-crew-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    font-weight: 600;
    color: #9de2ff;
    letter-spacing: 0.3px;
  }

  .mission-crew-meta {
    font-size: 10px;
    font-weight: 400;
    color: rgba(190, 215, 238, 0.72);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mission-crew-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
    gap: 5px;
  }

  .mission-crew-member {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 5px 8px;
    border-radius: 7px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.07);
    cursor: pointer;
    text-align: left;
    font-family: var(--font-family);
    transition: background 0.14s ease, border-color 0.14s ease;
  }

  .mission-crew-member:hover {
    background: rgba(0, 225, 255, 0.12);
    border-color: rgba(0, 225, 255, 0.42);
  }

  .mission-crew-jump {
    margin-left: auto;
    font-size: 10px;
    color: rgba(130, 220, 255, 0.55);
    flex-shrink: 0;
  }

  .mission-crew-member:hover .mission-crew-jump {
    color: #9df4ff;
  }

  .mission-crew-flag {
    font-size: 14px;
    line-height: 1;
    flex-shrink: 0;
  }

  .mission-crew-text {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .mission-crew-name {
    font-size: 11.5px;
    font-weight: 600;
    color: #f2f7fc;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mission-crew-role {
    font-size: 10px;
    color: rgba(180, 205, 228, 0.7);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mission-details-grid {
    display: flex;
    flex-direction: row;
    gap: 18px;
  }

  .overview-col {
    flex: 1;
    min-width: 0;
  }

  .timeline-col {
    flex: 1;
    min-width: 0;
    max-height: 220px;
    overflow-y: auto;
    padding-left: 5px;
  }

  /* Timeline Styles */
  .mission-timeline {
    position: relative;
    padding-left: 12px;
    margin-top: 0;
    border-left: 2px solid rgba(255, 255, 255, 0.1);
    margin-left: 4px;
  }

  .timeline-event {
    position: relative;
    padding: 0 0 8px 6px;
    transition: opacity 0.2s;
    display: flex;
    flex-direction: row;
    align-items: baseline;
    gap: 6px;
  }

  .timeline-event:last-child {
    padding-bottom: 0;
  }

  .timeline-event:hover .timeline-dot {
    background: #fff;
    box-shadow: 0 0 8px rgba(255,255,255,0.8);
  }

  .timeline-dot {
    position: absolute;
    left: -19px;
    top: 4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #555;
    border: 2px solid #222;
    transition: all 0.2s ease;
  }

  .event-date {
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: rgba(165, 195, 220, 0.65);
    min-width: 72px;
    flex-shrink: 0;
    cursor: pointer;
    transition: color 0.16s;
  }
  .event-date:hover {
    color: #7df9ff;
  }

  .event-label {
    font-size: 11.5px;
    font-weight: 500;
    color: #e8eef5;
    cursor: pointer;
  }

  .event-label:hover {
    text-decoration: underline;
    color: #7df9ff;
  }
`;

function injectStyles(container: HTMLElement): void {
  const style = document.createElement('style');
  style.textContent = SHARED_STYLES;
  container.appendChild(style);
}

/**
 * Unified Mission Tab
 * Handles both the Mission List and Mission Details (Story) view.
 */
export function setupMissionsTab(container: HTMLElement, config: Config): void {
  container.innerHTML = '';
  container.className = 'mission-ui-container';
  injectStyles(container);

  const contentWrapper = document.createElement('div');
  contentWrapper.style.flexGrow = '1';
  contentWrapper.style.display = 'flex';
  contentWrapper.style.flexDirection = 'column';
  // Check if we need scrolling here or on container. innerHTML needs to be scrollable.
  // container has overflow-y: auto from styles.
  container.appendChild(contentWrapper);

  // State
  let activePreview: ModelPreview | null = null;
  const cleanupListeners: (() => void)[] = [];

  const cleanup = () => {
    cleanupListeners.forEach((fn) => {
      fn();
    });
    cleanupListeners.length = 0;
    if (activePreview) {
      activePreview.dispose();
      activePreview = null;
    }
  };

  // Shared helper: auto-enable mission trajectory, jump into active mission timeframe if needed, & fly camera to probe
  const focusMissionProbe = async (mission: MissionData, onDotSync?: () => void) => {
    const win = window as unknown as CustomWindow;
    const simCtrl = win.SimulationControl as unknown as MissionSimulationControl | undefined;

    if (!config.showMissions[mission.id]) {
      config.showMissions[mission.id] = true;
      onDotSync?.();
      window.dispatchEvent(
        new CustomEvent('mission-visibility-changed', { detail: { missionId: mission.id } })
      );
      if (win.updateMissions) win.updateMissions();
    }

    // Loads BOTH the normalized 3D GLB model AND the high-precision binary trajectory
    const loaded = await ensureProbeLoaded(mission.id);
    if (!loaded) return;

    // If current simulation date is outside this mission's active lifespan (e.g. Cassini ended 2017,
    // Galileo ended 2003, Rosetta ended 2016), automatically jump to an iconic active milestone!
    let state = getMissionState(mission.id, config.date);
    if (!state) {
      const range = TrajectoryLoader.getDetailedRange(mission.id);
      let targetDate: Date | null = null;

      // Prefer a mid-mission milestone (e.g. Saturn Arrival, Jupiter Arrival) strictly inside the trajectory range
      if (mission.timeline && mission.timeline.length > 0) {
        const candidates = mission.timeline.slice(1).concat(mission.timeline.slice(0, 1));
        const inRange = candidates.find((entry) => {
          const ts = new Date(entry.date).getTime();
          if (Number.isNaN(ts)) return false;
          if (!range) return true;
          return ts >= range.start + 86400000 && ts <= range.end - 86400000;
        });
        if (inRange) {
          targetDate = new Date(inRange.date);
        }
      }

      // Fallback to midpoint of binary trajectory or waypoint list
      if (!targetDate && range) {
        targetDate = new Date((range.start + range.end) * 0.5);
      } else if (!targetDate && mission.waypoints?.length) {
        const midWp = mission.waypoints[Math.floor(mission.waypoints.length / 2)] || mission.waypoints[0];
        const parsed = new Date(midWp.date);
        if (!Number.isNaN(parsed.getTime())) targetDate = parsed;
      }

      if (targetDate && !Number.isNaN(targetDate.getTime())) {
        if (simCtrl?.jumpToDate) {
          simCtrl.jumpToDate(targetDate, false);
        } else {
          config.date = targetDate;
        }
        if (config.simulationSpeed === 0 || config.simulationSpeed > 1) {
          config.simulationSpeed = 1;
        }
        if (win.updateMissions) win.updateMissions();
        state = getMissionState(mission.id, config.date);
      }
    }

    updateMissionProbes(config.date);
    onDotSync?.();

    const probeWrapper = getProbeForFocus(mission.id);
    if (probeWrapper && state) {
      const { camera, controls } = simCtrl || {};
      if (camera && controls) {
        focusOnObject(probeWrapper, camera, controls as unknown as OriginAwareControls);
      }
    }
  };

  type MissionFilter = 'all' | 'crewed' | 'visible' | 'nasa' | 'other';
  let activeFilter: MissionFilter = 'all';
  let searchQuery = '';

  // --- RENDER FUNCTIONS ---

  const renderList = () => {
    // Cleanup details view stuff and listeners
    cleanup();

    contentWrapper.innerHTML = '';

    const crewedCount = missionData.filter((m) => Boolean(m.crewed)).length;

    // Unified Search & Filter Bar (matches Finder & Events)
    const toolbar = document.createElement('div');
    toolbar.className = 'finder-root';
    toolbar.style.padding = '0 0 8px';
    toolbar.innerHTML = `
      <div class="finder-search-row">
        <span class="finder-search-icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
        </span>
        <input type="text" class="finder-input mission-search-input" placeholder="Search missions, crew, Apollo, Voyager, NASA…" autocomplete="off" spellcheck="false" />
        <button type="button" class="finder-clear-btn mission-clear-btn" title="Clear search" aria-label="Clear search">×</button>
      </div>
      <div class="finder-filters mission-filters-row">
        <button type="button" class="finder-pill${activeFilter === 'all' ? ' active' : ''}" data-mfilter="all">${t('All')} (${missionData.length})</button>
        <button type="button" class="finder-pill${activeFilter === 'crewed' ? ' active' : ''}" data-mfilter="crewed">👨‍🚀 ${t('Crewed')} (${crewedCount})</button>
        <button type="button" class="finder-pill${activeFilter === 'visible' ? ' active' : ''}" data-mfilter="visible">${t('Visible')}</button>
        <button type="button" class="finder-pill${activeFilter === 'nasa' ? ' active' : ''}" data-mfilter="nasa">NASA</button>
        <button type="button" class="finder-pill${activeFilter === 'other' ? ' active' : ''}" data-mfilter="other">ESA / Int.</button>
        <button type="button" class="finder-pill mission-bulk-btn" style="margin-left:auto;" title="${t('Toggle all mission trajectories')}"></button>
      </div>
    `;
    contentWrapper.appendChild(toolbar);

    const searchInput = toolbar.querySelector('.mission-search-input') as HTMLInputElement;
    const clearBtn = toolbar.querySelector('.mission-clear-btn') as HTMLButtonElement;
    const filterBtns = Array.from(
      toolbar.querySelectorAll('[data-mfilter]')
    ) as HTMLButtonElement[];
    const bulkBtn = toolbar.querySelector('.mission-bulk-btn') as HTMLButtonElement;

    searchInput.value = searchQuery;
    clearBtn.style.display = searchQuery.length > 0 ? 'flex' : 'none';

    const listDiv = document.createElement('div');
    listDiv.className = 'mission-list';
    contentWrapper.appendChild(listDiv);

    // Sort missions by launch date (oldest first) - use first waypoint date for precision
    const sortedMissions = [...missionData].sort((a, b) => {
      const dateA = a.waypoints[0]?.date ? new Date(a.waypoints[0].date).getTime() : 0;
      const dateB = b.waypoints[0]?.date ? new Date(b.waypoints[0].date).getTime() : 0;
      return dateA - dateB;
    });

    const syncBulkBtnLabel = () => {
      const anyVisible = sortedMissions.some((m) => config.showMissions[m.id]);
      bulkBtn.textContent = anyVisible ? t('Hide All') : t('Show All');
    };
    syncBulkBtnLabel();

    const populateRows = () => {
      // Remove previous row visibility listeners before repopulating
      while (cleanupListeners.length > 0) {
        cleanupListeners.pop()?.();
      }
      listDiv.innerHTML = '';

      const q = searchQuery.trim().toLowerCase();
      const filtered = sortedMissions.filter((m) => {
        if (activeFilter === 'crewed' && !m.crewed) return false;
        if (activeFilter === 'visible' && !config.showMissions[m.id]) return false;
        if (activeFilter === 'nasa' && !(m.agency || '').toLowerCase().includes('nasa')) {
          return false;
        }
        if (activeFilter === 'other' && (m.agency || '').toLowerCase().includes('nasa')) {
          return false;
        }
        if (!q) return true;
        const crewText = (m.crew || []).map((c) => `${c.name} ${c.role}`).join(' ');
        const hay = `${m.name || m.id} ${m.agency || ''} ${m.launchYear || ''} ${m.summary || ''} ${crewText} ${m.vehicle || ''} ${m.launchSite || ''} ${m.crewed ? 'crewed bemannt astronaut crew' : ''}`.toLowerCase();
        return hay.includes(q);
      });

      if (filtered.length === 0) {
        listDiv.innerHTML = `<div class="finder-empty">${t('No missions match current filter')}</div>`;
        return;
      }

      filtered.forEach((mission: MissionData) => {
        const row = document.createElement('div');
        row.className = 'mission-list-item mission-item';

        // 1. Wide Toggle Hitbox Button wrapping the Glowing Color Dot (easy, miss-proof clicking!)
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'mission-toggle-btn';
        toggleBtn.title = 'Toggle trajectory visibility';

        const dot = document.createElement('div');
        dot.className = 'mission-color-dot';
        toggleBtn.appendChild(dot);

        const updateDotState = () => {
          const isVisible = config.showMissions[mission.id];
          if (isVisible) {
            const colorHex = `#${(mission.color || 0xffffff).toString(16).padStart(6, '0')}`;
            dot.style.backgroundColor = colorHex;
            dot.style.boxShadow = `0 0 8px ${colorHex}`;
            dot.style.borderColor = 'rgba(255,255,255,0.6)';
            toggleBtn.setAttribute('aria-pressed', 'true');
          } else {
            dot.style.backgroundColor = 'rgba(255,255,255,0.12)';
            dot.style.boxShadow = 'none';
            dot.style.borderColor = 'rgba(255,255,255,0.22)';
            toggleBtn.setAttribute('aria-pressed', 'false');
          }
          syncBulkBtnLabel();
        };

        updateDotState();

        toggleBtn.onclick = (e: MouseEvent) => {
          e.stopPropagation();
          config.showMissions[mission.id] = !config.showMissions[mission.id];
          updateDotState();
          window.dispatchEvent(
            new CustomEvent('mission-visibility-changed', { detail: { missionId: mission.id } })
          );
          const win = window as unknown as CustomWindow;
          if (win.updateMissions) win.updateMissions();
          if (activeFilter === 'visible') populateRows();
        };

        // 2. Single-line Name + subtle inline milestones fading in on row hover (no native tooltip popup)
        const mainWrap = document.createElement('div');
        mainWrap.className = 'mission-list-main';

        const name = document.createElement('span');
        name.className = 'mission-list-name';
        name.textContent = mission.name || mission.id;
        mainWrap.appendChild(name);

        if (mission.crewed) {
          const crewBadge = document.createElement('span');
          crewBadge.className = 'mission-crewed-tag';
          crewBadge.textContent = '👨‍🚀';
          crewBadge.title = mission.crew?.map((c) => c.name).join(', ') || 'Crewed';
          mainWrap.appendChild(crewBadge);
        }

        if (mission.timeline && mission.timeline.length > 1) {
          const hint = document.createElement('span');
          hint.className = 'mission-list-inline-hint';
          hint.textContent = mission.timeline
            .slice(1, 4)
            .map((t) => t.label)
            .join(' · ');
          mainWrap.appendChild(hint);
        }

        row.appendChild(toggleBtn);
        row.appendChild(mainWrap);

        // 3. Year
        if (mission.launchYear) {
          const year = document.createElement('span');
          year.className = 'mission-list-year';
          year.textContent = String(mission.launchYear);
          row.appendChild(year);
        }

        // 4. Agency
        if (mission.agency) {
          const agency = document.createElement('span');
          agency.className = 'mission-list-agency';
          agency.textContent = mission.agency;
          row.appendChild(agency);
        }

        // 5. Focus Button (Satellite Icon)
        const focusBtn = document.createElement('button');
        focusBtn.type = 'button';
        focusBtn.className = 'story-btn';
        focusBtn.textContent = '🛰️';
        focusBtn.title = 'Focus on Probe';
        focusBtn.onclick = (e: MouseEvent) => {
          e.stopPropagation();
          void focusMissionProbe(mission, updateDotState);
        };
        row.appendChild(focusBtn);

        // Row Click -> Go to Details
        row.onclick = () => {
          renderDetails(mission);
        };

        // Listen for external updates
        const onVisibilityChange = (e: Event) => {
          if ((e as CustomEvent).detail.missionId === mission.id && document.body.contains(row)) {
            updateDotState();
          }
        };
        window.addEventListener('mission-visibility-changed', onVisibilityChange);
        cleanupListeners.push(() =>
          window.removeEventListener('mission-visibility-changed', onVisibilityChange)
        );

        listDiv.appendChild(row);
      });
    };

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      clearBtn.style.display = searchQuery.length > 0 ? 'flex' : 'none';
      populateRows();
    });

    clearBtn.onclick = () => {
      searchQuery = '';
      searchInput.value = '';
      clearBtn.style.display = 'none';
      populateRows();
      searchInput.focus();
    };

    filterBtns.forEach((btn) => {
      btn.onclick = () => {
        activeFilter = (btn.dataset.mfilter as MissionFilter) || 'all';
        filterBtns.forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        populateRows();
      };
    });

    bulkBtn.onclick = () => {
      const anyVisible = sortedMissions.some((m) => config.showMissions[m.id]);
      const nextState = !anyVisible;
      sortedMissions.forEach((m) => {
        config.showMissions[m.id] = nextState;
        window.dispatchEvent(
          new CustomEvent('mission-visibility-changed', { detail: { missionId: m.id } })
        );
      });
      const win = window as unknown as CustomWindow;
      if (win.updateMissions) win.updateMissions();
      syncBulkBtnLabel();
      populateRows();
    };

    populateRows();
  };

  const renderDetails = (mission: MissionData) => {
    cleanup();
    contentWrapper.innerHTML = '';

    // Header
    const header = document.createElement('div');
    header.className = 'mission-header';

    // Back Button (unified Finder style)
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'finder-back-btn';
    backBtn.textContent = '← Missions';
    backBtn.title = 'Back to Mission List';
    backBtn.onclick = () => {
      renderList();
    };

    // Toggle Dot (in header)
    const dot = document.createElement('div');
    dot.className = 'mission-color-dot';
    dot.title = 'Toggle trajectory visibility';

    const updateHeaderDot = () => {
      const isVisible = config.showMissions[mission.id];
      if (isVisible) {
        const colorHex = `#${(mission.color || 0xffffff).toString(16).padStart(6, '0')}`;
        dot.style.backgroundColor = colorHex;
        dot.style.boxShadow = `0 0 8px ${colorHex}`;
        dot.style.borderColor = 'rgba(255,255,255,0.55)';
      } else {
        dot.style.backgroundColor = 'rgba(255,255,255,0.12)';
        dot.style.boxShadow = 'none';
        dot.style.borderColor = 'rgba(255,255,255,0.22)';
      }
    };
    updateHeaderDot();

    dot.onclick = () => {
      config.showMissions[mission.id] = !config.showMissions[mission.id];
      updateHeaderDot();
      window.dispatchEvent(
        new CustomEvent('mission-visibility-changed', { detail: { missionId: mission.id } })
      );
      const win = window as unknown as CustomWindow;
      if (win.updateMissions) win.updateMissions();
    };

    // Listen for external updates
    const onVisibilityChange = (e: Event) => {
      if ((e as CustomEvent).detail.missionId === mission.id) {
        updateHeaderDot();
      }
    };
    window.addEventListener('mission-visibility-changed', onVisibilityChange);
    cleanupListeners.push(() =>
      window.removeEventListener('mission-visibility-changed', onVisibilityChange)
    );

    const titleWrap = document.createElement('div');
    titleWrap.className = 'mission-title-wrap';
    const title = document.createElement('h3');
    title.className = 'mission-title';
    title.textContent = mission.name || mission.id;
    titleWrap.appendChild(title);

    const metaParts = [mission.agency, mission.launchYear ? `Launched ${mission.launchYear}` : ''].filter(
      Boolean
    );
    if (metaParts.length > 0) {
      const meta = document.createElement('div');
      meta.className = 'mission-meta';
      meta.textContent = metaParts.join(' · ');
      titleWrap.appendChild(meta);
    }

    const focusProbeBtn = document.createElement('button');
    focusProbeBtn.type = 'button';
    focusProbeBtn.className = 'finder-btn finder-btn-primary';
    focusProbeBtn.style.flex = '0 0 auto';
    focusProbeBtn.style.padding = '5px 10px';
    focusProbeBtn.textContent = '🛰️ Focus Probe';
    focusProbeBtn.onclick = () => {
      void focusMissionProbe(mission, updateHeaderDot);
    };

    header.appendChild(backBtn);
    header.appendChild(dot);
    header.appendChild(titleWrap);
    header.appendChild(focusProbeBtn);
    contentWrapper.appendChild(header);

    // Content Container
    const detailContent = document.createElement('div');
    detailContent.style.animation = 'fadeIn 0.3s ease';

    // Grid Layout
    const grid = document.createElement('div');
    grid.className = 'mission-details-grid';
    detailContent.appendChild(grid);

    // Left Column: Overview
    const leftCol = document.createElement('div');
    leftCol.className = 'overview-col';
    grid.appendChild(leftCol);

    // Right Column: Timeline
    const rightCol = document.createElement('div');
    rightCol.className = 'timeline-col';
    grid.appendChild(rightCol);

    // 1. Model or Image (Left Col)
    if (mission.modelPath) {
      const modelContainer = document.createElement('div');
      modelContainer.className = 'mission-preview-box';
      leftCol.appendChild(modelContainer);

      activePreview = new ModelPreview(modelContainer);
      activePreview.loadModel(mission.modelPath);
    } else if (mission.image) {
      const img = document.createElement('img');
      img.className = 'mission-image';
      img.src = mission.image;
      img.onerror = () => {
        img.style.display = 'none';
      };
      leftCol.appendChild(img);
    }

    // 2. Summary (Bottom, Full Width) - Moved after Grid setup
    // Initialized below

    // 3. Timeline (Right Col)
    // 3. Timeline (Right Col)
    if (mission.timeline && mission.timeline.length > 0) {
      const timelineHeader = document.createElement('h4');
      timelineHeader.textContent = 'Mission Timeline';
      timelineHeader.style.margin = '0 0 10px 0';
      timelineHeader.style.color = '#fff';
      timelineHeader.style.opacity = '0.8';
      rightCol.appendChild(timelineHeader);

      const timelineDiv = document.createElement('div');
      timelineDiv.className = 'mission-timeline';

      mission.timeline.forEach((event) => {
        const row = document.createElement('div');
        row.className = 'timeline-event';
        const dateStr = event.date instanceof Date ? event.date.toISOString() : event.date;
        row.dataset.date = dateStr;
        row.dataset.color = `#${(mission.color || 0xffffff).toString(16).padStart(6, '0')}`;

        // Dot
        const eventDot = document.createElement('div');
        eventDot.className = 'timeline-dot';

        // Visual state logic handled by updateMissionTimeline, but set initial state
        const eventDate = new Date(event.date);
        const simDate = config.date;
        const isFuture = eventDate > simDate;
        const colorHex = row.dataset.color;

        if (isFuture) {
          eventDot.style.backgroundColor = 'transparent';
          eventDot.style.border = '2px solid transparent';
          eventDot.style.boxShadow = `inset 0 0 0 1px ${colorHex}`;
        } else {
          eventDot.style.backgroundColor = colorHex;
          eventDot.style.border = '2px solid #222';
          eventDot.style.boxShadow = 'none';
        }
        row.appendChild(eventDot);

        // Date
        const dateSpan = document.createElement('span');
        dateSpan.className = 'event-date';
        dateSpan.textContent = dateStr.split('T')[0];
        // Time Only Click
        dateSpan.onclick = (e: MouseEvent) => {
          e.stopPropagation();
          const simCtrl = (window as unknown as CustomWindow).SimulationControl;
          if (simCtrl?.jumpToMissionLocation) {
            // pause=true, moveCamera=FALSE
            simCtrl.jumpToMissionLocation(mission.id, event.date, true, false);
          }
        };
        row.appendChild(dateSpan);

        // Label
        const labelSpan = document.createElement('span');
        labelSpan.className = 'event-label';
        labelSpan.textContent = event.label;
        // Time + Space Click
        labelSpan.onclick = (e: MouseEvent) => {
          e.stopPropagation();
          const simCtrl = (window as unknown as CustomWindow).SimulationControl;
          if (simCtrl?.jumpToMissionLocation) {
            // pause=true, moveCamera=TRUE
            simCtrl.jumpToMissionLocation(mission.id, event.date, true, true);
          }
        };
        row.appendChild(labelSpan);

        timelineDiv.appendChild(row);
      });

      rightCol.appendChild(timelineDiv);
    }

    // 2. Crew Roster Card (for Crewed Missions)
    if (mission.crewed && mission.crew && mission.crew.length > 0) {
      const crewCard = document.createElement('div');
      crewCard.className = 'mission-crew-card';

      const crewHead = document.createElement('div');
      crewHead.className = 'mission-crew-head';
      const headLabel = document.createElement('span');
      headLabel.textContent = `👨‍🚀 ${t('Crew')} (${mission.crew.length})`;
      crewHead.appendChild(headLabel);

      const metaBits = [mission.vehicle, mission.launchSite].filter(Boolean);
      if (metaBits.length > 0) {
        const metaSpan = document.createElement('span');
        metaSpan.className = 'mission-crew-meta';
        metaSpan.textContent = metaBits.join(' · ');
        metaSpan.title = metaBits.join(' · ');
        crewHead.appendChild(metaSpan);
      }
      crewCard.appendChild(crewHead);

      const crewGrid = document.createElement('div');
      crewGrid.className = 'mission-crew-grid';
      for (const member of mission.crew) {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'mission-crew-member';
        item.title = `${member.name} — Open in Finder`;

        const flag = document.createElement('span');
        flag.className = 'mission-crew-flag';
        flag.textContent = member.flag || '👨‍🚀';

        const textWrap = document.createElement('div');
        textWrap.className = 'mission-crew-text';

        const nameEl = document.createElement('span');
        nameEl.className = 'mission-crew-name';
        nameEl.textContent = member.name;

        const roleEl = document.createElement('span');
        roleEl.className = 'mission-crew-role';
        roleEl.textContent = member.role;

        const jumpEl = document.createElement('span');
        jumpEl.className = 'mission-crew-jump';
        jumpEl.textContent = '↗';

        textWrap.append(nameEl, roleEl);
        item.append(flag, textWrap, jumpEl);
        item.onclick = () => {
          getCosmicSearchProvider()?.openObjectInExplorer(member.name);
        };
        crewGrid.appendChild(item);
      }
      crewCard.appendChild(crewGrid);
      detailContent.appendChild(crewCard);
    }

    // 3. Summary (Now at Bottom)
    if (mission.summary) {
      const summary = document.createElement('div');
      summary.className = 'mission-summary';
      summary.textContent = mission.summary;
      summary.style.marginTop = '15px'; // Spacing from grid
      summary.style.borderTop = '1px solid rgba(255,255,255,0.1)';
      summary.style.paddingTop = '10px';
      detailContent.appendChild(summary);
    }

    contentWrapper.appendChild(detailContent);
  };

  // Listen for specific event to open details directly (e.g. from searching or deep links)
  const onMissionSelected = (e: Event) => {
    const missionId = (e as CustomEvent).detail.missionId;
    const mission = missionData.find((m: MissionData) => m.id === missionId);
    if (mission) {
      renderDetails(mission);
    }
  };
  window.addEventListener('mission-selected', onMissionSelected);
  window.addEventListener(LOCALE_CHANGE_EVENT, () => {
    if (!contentWrapper.querySelector('.mission-detail-wrapper, .mission-crew-card')) {
      renderList();
    }
  });

  // Initial Render: List
  renderList();
}

/**
 * Updates the mission timeline visuals based on current simulation time.
 * Called every frame by the UI loop.
 */
export function updateMissionTimeline(config: Config): void {
  const events = document.querySelectorAll('.mission-timeline .timeline-event');
  if (events.length === 0) return;

  const simDate = config.date;

  events.forEach((row) => {
    const element = row as HTMLElement;
    const dateAttr = element.dataset.date;
    if (!dateAttr) return;

    const eventDate = new Date(dateAttr);
    const colorHex = element.dataset.color || '#fff';
    const dot = element.querySelector('.timeline-dot') as HTMLElement;

    if (!dot) return;

    const isFuture = eventDate > simDate;

    if (isFuture) {
      // Future: Thin Inner Outline
      dot.style.backgroundColor = 'transparent';
      dot.style.border = '2px solid transparent';
      dot.style.boxShadow = `inset 0 0 0 1px ${colorHex}`;
    } else {
      // Past: Solid
      dot.style.backgroundColor = colorHex;
      dot.style.border = '2px solid #222';
      dot.style.boxShadow = 'none';
    }
  });
}
