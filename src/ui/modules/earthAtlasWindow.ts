/**
 * @file earthAtlasWindow.ts
 * @description Dedicated, compact 4-tab `🗺️ Earth Atlas` window keeping the Earth Finder
 * menu clean while unlocking full PC Globe GPU statistics, live QGIS/Science layers,
 * dynamic Street/Hybrid/NASA GIBS map overlays, and political border controls.
 */
import { config } from '../../config';
import { LOCALE_CHANGE_EVENT, t } from '../../i18n';
import { html, rawHtml } from '../../utils/safeHtml';
import {
  EARTH_ATLAS_CHANGE_EVENT,
  earthAtlasState,
  updateEarthAtlasState,
  type EarthMapOverlayMode,
  type HdSatelliteSourceId,
  type PcGlobeMetricId,
  type PcGlobePaletteId,
} from '../../features/earthAtlasState';
import {
  EARTH_CONSTELLATION_GROUP_CHANGE_EVENT,
  getActiveEarthConstellationFilter,
  setActiveEarthConstellationFilter,
  type EarthConstellationGroup,
} from '../../features/earthConstellations';
import {
  getLiveAuroraSummary,
} from '../../features/earthAtmosphereFlow';
import { EARTH_MAP_PROVIDERS, HD_SATELLITE_SOURCE_IDS } from '../../features/earthMapOverlay';
import {
  flyToPcGlobeCountry,
  formatPcGlobeValue,
  getCountryMetricValue,
  getPcGlobeCountries,
  getPcGlobeLegend,
  getSelectedPcGlobeCountry,
  iso2ToFlagEmoji,
  PCGLOBE_SELECT_EVENT,
  selectPcGlobeCountry,
  type PcGlobeCountry,
} from '../../features/earthPcGlobe';
import {
  flyToEarthScienceLatLon,
  getEarthImpactCraters,
  getEarthVolcanoes,
  getLiveEarthquakeSummary,
} from '../../features/earthScienceLayers';
import {
  isCutawayActiveForBody,
  setCutawayActiveForBody,
} from '../../features/planetaryCutaways';
import {
  isSurfaceLabelsVisibleForBody,
  setSurfaceLabelsVisibleForBody,
} from '../../features/planetaryNomenclature';
import {
  isSpacecraftVisibleForBody,
  setSpacecraftVisibleForBody,
} from '../../features/spacecraftFleets';
import type { PlanetWrapper } from '../../types';
import { TAB_ICONS } from '../dockIcons';
import { windowManager } from '../WindowManager';
import { DISPLAY_SYNC_EVENT, emitDisplaySyncEvent } from './visual/index';
import { updateEarthDisplay } from './visual/sceneUpdates';

export const EARTH_ATLAS_WINDOW_ID = 'earth-atlas-window';

let earthAtlasInitialized = false;

export function openEarthAtlasWindow(tab?: 'pcglobe' | 'maps' | 'science' | 'borders'): void {
  if (document.body.classList.contains('is-mobile')) {
    window.dispatchEvent(new CustomEvent('whiterabbit:mobile-open-atlas', { detail: { tab } }));
  } else {
    windowManager.showWindow(EARTH_ATLAS_WINDOW_ID);
  }
  if (tab) {
    const win = windowManager.windows.get(EARTH_ATLAS_WINDOW_ID);
    win?.controller?.selectTab?.(tab);
  }
}

export function setupEarthAtlasWindow(planets: PlanetWrapper[]): void {
  if (earthAtlasInitialized) return;
  earthAtlasInitialized = true;

  const win = windowManager.createWindow(EARTH_ATLAS_WINDOW_ID, 'Earth Atlas', {
    width: '382px',
    snap: { x: 'right', y: 'top' },
    resizable: {
      minWidth: 340,
      maxWidth: 540,
      minHeight: 260,
      corner: 'bottom-left',
    },
  });
  windowManager.hideWindow(EARTH_ATLAS_WINDOW_ID);

  const root = document.createElement('div');
  root.className = 'earth-atlas-root';

  const tabBar = document.createElement('div');
  tabBar.className = 'ea-tabs';
  const tabs: Array<{ id: 'pcglobe' | 'maps' | 'science' | 'borders'; icon: string; label: string }> = [
    { id: 'pcglobe', icon: TAB_ICONS.pcglobe, label: 'PC Globe' },
    { id: 'maps', icon: TAB_ICONS.maps, label: 'Maps' },
    { id: 'science', icon: TAB_ICONS.science, label: 'Science' },
    { id: 'borders', icon: TAB_ICONS.borders, label: 'Borders' },
  ];

  const panels = new Map<string, HTMLDivElement>();
  const tabBtns = new Map<string, HTMLButtonElement>();
  let activeTab: 'pcglobe' | 'maps' | 'science' | 'borders' = 'pcglobe';
  let timelapseTimer: number | null = null;
  let resetTimelapseBtn: (() => void) | null = null;

  const stopTimelapse = () => {
    if (timelapseTimer !== null) {
      window.clearInterval(timelapseTimer);
      timelapseTimer = null;
    }
    resetTimelapseBtn?.();
  };

  const selectTab = (id: string) => {
    activeTab = (id as typeof activeTab) || 'pcglobe';
    for (const [k, btn] of tabBtns) btn.classList.toggle('active', k === activeTab);
    for (const [k, p] of panels) p.style.display = k === activeTab ? 'flex' : 'none';
  };
  win.controller = { selectTab };

  for (const t of tabs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ea-tab-btn';
    btn.innerHTML = `<span class="ea-tab-ico" aria-hidden="true">${t.icon}</span><span>${t.label}</span>`;
    btn.addEventListener('click', () => selectTab(t.id));
    tabBar.appendChild(btn);
    tabBtns.set(t.id, btn);
  }

  // --- TAB 1: PC GLOBE ---
  const pcPanel = document.createElement('div');
  pcPanel.className = 'ea-panel';
  pcPanel.innerHTML = `
    <div class="ea-field">
      <label class="ea-label">Thematic Dataset</label>
      <select id="ea-pc-metric" class="ea-select">
        <option value="none">Off</option>
        <option value="pop">Population (1960–2023)</option>
        <option value="density">Population Density (/km²)</option>
        <option value="nasa_pop">Population Density (1 km Grid · 2000–2020)</option>
        <option value="gdp">GDP per Capita (USD)</option>
        <option value="life">Life Expectancy (years)</option>
        <option value="renew">Renewable Energy (% Total Consumption)</option>
        <option value="forest">Forest Cover (%)</option>
        <option value="co2">CO₂ per Capita (t)</option>
        <option value="internet">Internet Access (%)</option>
        <option value="timezones">Solar Time Zones (UTC)</option>
      </select>
    </div>
    <div class="ea-field" id="ea-year-row">
      <div class="ea-row-between">
        <label class="ea-label">Year: <strong id="ea-year-val">2023</strong></label>
        <button type="button" id="ea-year-play" class="ea-mini-btn">▶ Time-Lapse</button>
      </div>
      <input type="range" id="ea-year-slider" class="ea-slider" min="1960" max="2023" step="1" value="2023">
    </div>
    <div class="ea-field">
      <div class="ea-row-between">
        <label class="ea-label">Overlay Opacity</label>
        <span id="ea-pc-op-val" class="ea-val">72%</span>
      </div>
      <input type="range" id="ea-pc-op" class="ea-slider" min="15" max="95" step="1" value="72">
    </div>
    <div class="ea-field" id="ea-palette-field">
      <label class="ea-label">Color Shader Palette</label>
      <div class="ea-pill-row" id="ea-palette-row">
        <button type="button" class="ea-pill" data-pal="thermal">Thermal</button>
        <button type="button" class="ea-pill" data-pal="viridis">Viridis</button>
        <button type="button" class="ea-pill" data-pal="ocean">Ocean</button>
        <button type="button" class="ea-pill" data-pal="neon">Neon</button>
      </div>
    </div>
    <div id="ea-nasa-pop-box" class="ea-legend-box" style="display:none;">
      <div class="ea-row-between">
        <label class="ea-label">1 km Time-Lapse: <strong id="ea-nasa-pop-year-val">2020</strong></label>
        <button type="button" id="ea-nasa-pop-play" class="ea-mini-btn">▶ Time-Lapse</button>
      </div>
      <input type="range" id="ea-nasa-pop-slider" class="ea-slider" min="2000" max="2020" step="0.05" value="2020">
      <div class="ea-legend-ticks" style="margin-top:-2px;">
        <span>2000</span><span>2005</span><span>2010</span><span>2015</span><span>2020</span>
      </div>
      <label class="ea-check-row" style="margin-top:4px;">
        <input type="checkbox" id="ea-nasa-pop-diff">
        <span>Highlight Change (2000 → 2020)</span>
      </label>
      <div id="ea-nasa-pop-legend-bar" class="ea-legend-bar" style="background:linear-gradient(90deg, #fff2d6 0%, #fdc47c 30%, #f58c38 60%, #d94426 84%, #8c0c14 100%);margin-top:4px;"></div>
      <div id="ea-nasa-pop-legend-ticks" class="ea-legend-ticks">
        <span>&lt; 1 /km²</span><span>25</span><span>250</span><span>1,000+ /km²</span>
      </div>
      <div class="ea-hint" style="margin-top:2px;">NASA SEDAC GPW v4.11 (~1 km · 5 epochs)</div>
    </div>
    <div id="ea-pc-legend" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-pc-inspector" class="ea-legend-box ea-inspector-box" style="display:none;"></div>
    <div class="ea-hint">Hover any country on 3D Earth for live stats. Click a country to inspect trends &amp; compare!</div>
  `;
  panels.set('pcglobe', pcPanel);

  // --- TAB 2: MAPS & SATELLITE OVERLAYS ---
  const mapsPanel = document.createElement('div');
  mapsPanel.className = 'ea-panel';
  const hdOptionsHtml = HD_SATELLITE_SOURCE_IDS.map((id) => {
    const p = EARTH_MAP_PROVIDERS[id];
    const tag = [p.resolutionLabel, p.regionLabel].filter(Boolean).join(' · ');
    return `<option value="${id}">${p.label}${tag ? ` (${tag})` : ''}</option>`;
  }).join('');
  const mapButtonsHtml = [
    { id: 'off', label: '🛰️ Satellite Only' },
    { id: 'hybrid', label: '🛣️ Hybrid Roads & Labels' },
    { id: 'streets', label: '🗺️ Street Map' },
    { id: 'dark', label: '🌑 Dark Atlas' },
    { id: 'topo', label: '⛰️ Topographic' },
    { id: 'nasa_sst', label: '🌡️ NASA Sea Temp' },
    { id: 'nasa_ndvi', label: '🌿 NASA Vegetation' },
    { id: 'nasa_snow', label: '❄️ NASA Snow & Ice' },
  ]
    .map((m) => `<button type="button" class="ea-grid-btn" data-map="${m.id}">${m.label}</button>`)
    .join('');

  mapsPanel.innerHTML = `
    <div class="ea-field">
      <div class="ea-row-between">
        <label class="ea-label">🛰️ High-Res Satellite (Sub-Meter)</label>
        <button type="button" id="ea-hd-preview" class="ea-mini-btn" title="Show selected HD satellite across full globe">🌍 Full Globe</button>
      </div>
      <select id="ea-hd-source" class="ea-select">${hdOptionsHtml}</select>
      <label class="ea-check-row">
        <input type="checkbox" id="ea-auto-hd">
        <span>Auto HD Satellite on close-up (&lt; 180 km)</span>
      </label>
    </div>
    <div class="ea-divider"></div>
    <div class="ea-field">
      <label class="ea-label">Map &amp; NASA GIBS Overlay (Zoom up to Street Level)</label>
      <div class="ea-grid" id="ea-map-grid">${mapButtonsHtml}</div>
    </div>
    <div class="ea-field">
      <div class="ea-row-between">
        <label class="ea-label">Map Opacity</label>
        <span id="ea-map-op-val" class="ea-val">88%</span>
      </div>
      <input type="range" id="ea-map-op" class="ea-slider" min="15" max="100" step="1" value="88">
    </div>
    <label class="ea-check-row">
      <input type="checkbox" id="ea-map-autofade">
      <span>Auto-fade map in only when zooming closer</span>
    </label>
    <div id="ea-map-attr" class="ea-hint"></div>
    <div class="ea-divider"></div>
    <div class="ea-field">
      <label class="ea-label">Earth Satellite Base</label>
      <div class="ea-grid" id="ea-base-grid"></div>
    </div>
  `;
  panels.set('maps', mapsPanel);

  // --- TAB 3: EARTH SCIENCE (LIVE QGIS) ---
  const sciPanel = document.createElement('div');
  sciPanel.className = 'ea-panel';
  sciPanel.innerHTML = `
    <div class="ea-field">
      <label class="ea-label">Geoscience & Global Infrastructure Layers</label>
      <div class="ea-stack" id="ea-sci-toggles">
        <button type="button" class="ea-toggle-row" data-sci="aurora">
          <span>🌌 Live Aurora Oval (NOAA Real-Time)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="winds">
          <span>💨 Global Winds &amp; Jetstream (GPU)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="currents">
          <span>🌊 Ocean Currents (Warm / Cold)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="plates">
          <span>🌋 Tectonic Plate Boundaries (PB2002)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="volcanoes">
          <span>🔥 Active Volcanoes · Ring of Fire</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="quakes">
          <span>🔴 Live Earthquakes (USGS 7-Day M2.5+)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="cables">
          <span>🌐 Global Submarine Fiber Cables</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="craters">
          <span>☄️ Major Impact Craters (18)</span><span class="ea-state">OFF</span>
        </button>
        <button type="button" class="ea-toggle-row" data-sci="debris">
          <span>🛰️ LEO Space Debris Belt</span><span class="ea-state">OFF</span>
        </button>
      </div>
    </div>
    <div id="ea-sci-aurora-box" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-sci-quakes-box" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-sci-volc-box" class="ea-legend-box" style="display:none;"></div>
    <div id="ea-sci-craters-box" class="ea-legend-box" style="display:none;"></div>
  `;
  panels.set('science', sciPanel);

  // --- TAB 4: BORDERS, LABELS & ORBITAL ---
  const bordersPanel = document.createElement('div');
  bordersPanel.className = 'ea-panel';
  bordersPanel.innerHTML = `
    <div class="ea-field">
      <label class="ea-label">Cartography, Labels & Interior</label>
      <div class="ea-stack" id="ea-borders-stack"></div>
    </div>
  `;
  panels.set('borders', bordersPanel);

  root.append(tabBar, pcPanel, mapsPanel, sciPanel, bordersPanel);
  win.content.appendChild(root);

  // --- Wire PC Globe controls ---
  const metricSel = pcPanel.querySelector('#ea-pc-metric') as HTMLSelectElement;
  const yearSlider = pcPanel.querySelector('#ea-year-slider') as HTMLInputElement;
  const yearValEl = pcPanel.querySelector('#ea-year-val') as HTMLElement;
  const yearPlayBtn = pcPanel.querySelector('#ea-year-play') as HTMLButtonElement;
  const yearRow = pcPanel.querySelector('#ea-year-row') as HTMLElement;
  const pcOpSlider = pcPanel.querySelector('#ea-pc-op') as HTMLInputElement;
  const pcOpValEl = pcPanel.querySelector('#ea-pc-op-val') as HTMLElement;
  const paletteField = pcPanel.querySelector('#ea-palette-field') as HTMLElement;
  const legendBox = pcPanel.querySelector('#ea-pc-legend') as HTMLDivElement;
  const inspectorBox = pcPanel.querySelector('#ea-pc-inspector') as HTMLDivElement;
  const nasaPopBox = pcPanel.querySelector('#ea-nasa-pop-box') as HTMLDivElement;
  const nasaPopSlider = pcPanel.querySelector('#ea-nasa-pop-slider') as HTMLInputElement;
  const nasaPopYearEl = pcPanel.querySelector('#ea-nasa-pop-year-val') as HTMLElement;
  const nasaPopPlayBtn = pcPanel.querySelector('#ea-nasa-pop-play') as HTMLButtonElement;
  const nasaPopDiffCb = pcPanel.querySelector('#ea-nasa-pop-diff') as HTMLInputElement;
  const nasaPopLegendBar = pcPanel.querySelector('#ea-nasa-pop-legend-bar') as HTMLDivElement;
  const nasaPopLegendTicks = pcPanel.querySelector('#ea-nasa-pop-legend-ticks') as HTMLDivElement;
  resetTimelapseBtn = () => {
    yearPlayBtn.textContent = '▶ Time-Lapse';
  };
  let compareCountryId = 0;

  const buildSparklineSvg = (country: PcGlobeCountry, metricId: PcGlobeMetricId, activeYear: number): string => {
    const series = country.series[metricId];
    if (!series) return '';
    const pts = Object.entries(series)
      .map(([y, v]) => ({ y: Number(y), v }))
      .filter((p) => Number.isFinite(p.y) && Number.isFinite(p.v))
      .sort((a, b) => a.y - b.y);
    if (pts.length < 2) return '';
    const minY = Math.min(...pts.map((p) => p.v));
    const maxY = Math.max(...pts.map((p) => p.v));
    const spanY = Math.max(1e-6, maxY - minY);
    const minX = pts[0].y;
    const maxX = pts[pts.length - 1].y;
    const spanX = Math.max(1, maxX - minX);
    const W = 250;
    const H = 42;
    const padX = 4;
    const padY = 5;
    const toX = (yr: number) => padX + ((yr - minX) / spanX) * (W - padX * 2);
    const toY = (val: number) => H - padY - ((val - minY) / spanY) * (H - padY * 2);
    const pathD = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.y).toFixed(1)},${toY(p.v).toFixed(1)}`)
      .join(' ');
    const areaD = `${pathD} L${toX(maxX).toFixed(1)},${H - padY} L${toX(minX).toFixed(1)},${H - padY} Z`;
    const curVal = getCountryMetricValue(country, metricId, activeYear);
    const dotSvg =
      curVal !== null
        ? `<circle cx="${toX(Math.max(minX, Math.min(maxX, activeYear))).toFixed(1)}" cy="${toY(curVal).toFixed(1)}" r="3.4" fill="#ffd86b" stroke="#081224" stroke-width="1.2"/>`
        : '';
    return `
      <div class="ea-spark-wrap">
        <div class="ea-spark-meta">
          <span>${minX}: ${formatPcGlobeValue(metricId, pts[0].v)}</span>
          <span>${maxX}: ${formatPcGlobeValue(metricId, pts[pts.length - 1].v)}</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="ea-spark-svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="eaSparkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#00e5ff" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          <path d="${areaD}" fill="url(#eaSparkGrad)"/>
          <path d="${pathD}" fill="none" stroke="#00e5ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          ${dotSvg}
        </svg>
      </div>
    `;
  };

  const renderInspector = () => {
    const sel = getSelectedPcGlobeCountry();
    if (!sel || earthAtlasState.pcGlobeMetric === 'none') {
      inspectorBox.style.display = 'none';
      return;
    }
    const year = earthAtlasState.pcGlobeYear;
    const activeMetric = earthAtlasState.pcGlobeMetric;
    const allCountries = [...getPcGlobeCountries()].sort((a, b) => a.name.localeCompare(b.name));
    const cmp = compareCountryId ? allCountries.find((c) => c.id === compareCountryId) ?? null : null;

    const metricList: Array<{ id: PcGlobeMetricId; label: string }> = [
      { id: 'pop', label: 'Population' },
      { id: 'density', label: 'Density' },
      { id: 'gdp', label: 'GDP / Cap' },
      { id: 'life', label: 'Life Exp.' },
      { id: 'renew', label: 'Renewables' },
      { id: 'forest', label: 'Forest' },
      { id: 'co2', label: 'CO₂ / Cap' },
      { id: 'internet', label: 'Internet' },
    ];

    const sparkHtml =
      activeMetric !== 'timezones' ? buildSparklineSvg(sel, activeMetric, year) : '';

    let bodyHtml = '';
    if (cmp && cmp.id !== sel.id) {
      // Side-by-side 2-Country Comparison with dual proportional bars
      const rowsHtml = metricList
        .map((m) => {
          const vA = getCountryMetricValue(sel, m.id, year);
          const vB = getCountryMetricValue(cmp, m.id, year);
          const maxV = Math.max(Math.abs(vA ?? 0), Math.abs(vB ?? 0), 1e-6);
          const pA = vA !== null ? Math.max(4, Math.min(100, (Math.abs(vA) / maxV) * 100)) : 0;
          const pB = vB !== null ? Math.max(4, Math.min(100, (Math.abs(vB) / maxV) * 100)) : 0;
          return `
            <div class="ea-cmp-row">
              <div class="ea-cmp-lbl">${m.label}</div>
              <div class="ea-cmp-bars">
                <div class="ea-cmp-line"><span class="ea-cmp-bar-a" style="width:${pA.toFixed(0)}%"></span><em>${vA !== null ? formatPcGlobeValue(m.id, vA) : '—'}</em></div>
                <div class="ea-cmp-line"><span class="ea-cmp-bar-b" style="width:${pB.toFixed(0)}%"></span><em>${vB !== null ? formatPcGlobeValue(m.id, vB) : '—'}</em></div>
              </div>
            </div>
          `;
        })
        .join('');
      bodyHtml = `
        <div class="ea-cmp-head">
          <span class="ea-cmp-tag-a">${iso2ToFlagEmoji(sel.iso2)} ${sel.name}</span>
          <span>vs</span>
          <span class="ea-cmp-tag-b">${iso2ToFlagEmoji(cmp.iso2)} ${cmp.name}</span>
        </div>
        <div class="ea-cmp-table">${rowsHtml}</div>
      `;
    } else {
      const statsGrid = metricList
        .map((m) => {
          const v = getCountryMetricValue(sel, m.id, year);
          const hi = m.id === activeMetric ? ' active' : '';
          return `<div class="ea-stat-cell${hi}"><span>${m.label}</span><strong>${v !== null ? formatPcGlobeValue(m.id, v) : '—'}</strong></div>`;
        })
        .join('');
      bodyHtml = `<div class="ea-stat-grid">${statsGrid}</div>`;
    }

    const optsHtml =
      `<option value="0">⚔️ Compare with another country…</option>` +
      allCountries
        .filter((c) => c.id !== sel.id)
        .map(
          (c) =>
            html`<option value="${c.id}"${rawHtml(c.id === compareCountryId ? ' selected' : '')}>${iso2ToFlagEmoji(c.iso2)} ${c.name}</option>`
        )
        .join('');

    inspectorBox.style.display = 'flex';
    inspectorBox.innerHTML = html`
      <div class="ea-row-between">
        <div class="ea-insp-title">${iso2ToFlagEmoji(sel.iso2)} <strong>${sel.name}</strong> <span class="ea-insp-sub">${sel.capital || sel.region}</span></div>
        <div class="ea-insp-actions">
          <button type="button" class="ea-mini-btn" id="ea-insp-fly" title="Fly to country">✈</button>
          <button type="button" class="ea-mini-btn" id="ea-insp-close" title="Close">×</button>
        </div>
      </div>
      ${rawHtml(sparkHtml)}
      ${rawHtml(bodyHtml)}
      <select id="ea-cmp-select" class="ea-select ea-cmp-select">${rawHtml(optsHtml)}</select>
    `;

    inspectorBox.querySelector('#ea-insp-fly')?.addEventListener('click', () => flyToPcGlobeCountry(sel));
    inspectorBox.querySelector('#ea-insp-close')?.addEventListener('click', () => {
      compareCountryId = 0;
      selectPcGlobeCountry(null);
    });
    inspectorBox.querySelector('#ea-cmp-select')?.addEventListener('change', (ev) => {
      compareCountryId = Number((ev.target as HTMLSelectElement).value) || 0;
      renderInspector();
    });
  };

  metricSel.addEventListener('change', () => {
    stopTimelapse();
    stopNasaPopTimelapse();
    if (metricSel.value === 'nasa_pop') {
      updateEarthAtlasState({ pcGlobeMetric: 'none', mapOverlay: 'nasa_pop' });
    } else {
      const nextMetric = metricSel.value as PcGlobeMetricId;
      updateEarthAtlasState(
        earthAtlasState.mapOverlay === 'nasa_pop'
          ? { pcGlobeMetric: nextMetric, mapOverlay: 'off' }
          : { pcGlobeMetric: nextMetric }
      );
    }
  });
  yearSlider.addEventListener('input', () => {
    stopTimelapse();
    const yr = Number(yearSlider.value);
    yearValEl.textContent = String(yr);
    updateEarthAtlasState({ pcGlobeYear: yr });
  });
  yearPlayBtn.addEventListener('click', () => {
    if (timelapseTimer !== null) {
      stopTimelapse();
      return;
    }
    if (earthAtlasState.pcGlobeMetric === 'none' || earthAtlasState.pcGlobeMetric === 'timezones') {
      updateEarthAtlasState({ pcGlobeMetric: 'life' });
    }
    if (earthAtlasState.pcGlobeYear >= 2023) {
      updateEarthAtlasState({ pcGlobeYear: 1960 });
    }
    yearPlayBtn.textContent = '⏸ Pause';
    timelapseTimer = window.setInterval(() => {
      const next = earthAtlasState.pcGlobeYear + 1;
      if (next > 2023) {
        stopTimelapse();
        return;
      }
      updateEarthAtlasState({ pcGlobeYear: next });
    }, 160);
  });
  pcOpSlider.addEventListener('input', () => {
    const pct = Number(pcOpSlider.value);
    pcOpValEl.textContent = `${pct}%`;
    if (earthAtlasState.mapOverlay === 'nasa_pop') {
      updateEarthAtlasState({ mapOpacity: pct / 100 });
    } else {
      updateEarthAtlasState({ pcGlobeOpacity: pct / 100 });
    }
  });
  pcPanel.querySelectorAll<HTMLButtonElement>('[data-pal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateEarthAtlasState({ pcGlobePalette: btn.dataset.pal as PcGlobePaletteId });
    });
  });

  // --- Wire Maps controls ---
  const hdSourceSel = mapsPanel.querySelector('#ea-hd-source') as HTMLSelectElement;
  const autoHdCb = mapsPanel.querySelector('#ea-auto-hd') as HTMLInputElement;
  const hdPreviewBtn = mapsPanel.querySelector('#ea-hd-preview') as HTMLButtonElement;
  const mapOpSlider = mapsPanel.querySelector('#ea-map-op') as HTMLInputElement;
  const mapOpValEl = mapsPanel.querySelector('#ea-map-op-val') as HTMLElement;
  const mapAutoFadeCb = mapsPanel.querySelector('#ea-map-autofade') as HTMLInputElement;
  const mapAttrEl = mapsPanel.querySelector('#ea-map-attr') as HTMLElement;
  const baseGrid = mapsPanel.querySelector('#ea-base-grid') as HTMLDivElement;

  let nasaPopRaf: number | null = null;
  let nasaPopLastTs = 0;

  const stopNasaPopTimelapse = () => {
    if (nasaPopRaf !== null) {
      window.cancelAnimationFrame(nasaPopRaf);
      nasaPopRaf = null;
    }
    nasaPopPlayBtn.textContent = '▶ Time-Lapse';
  };

  nasaPopSlider.addEventListener('input', () => {
    stopNasaPopTimelapse();
    const yr = Number(nasaPopSlider.value);
    earthAtlasState.nasaPopYear = yr;
    nasaPopYearEl.textContent = String(Math.round(yr));
    if (earthAtlasState.nasaPopDiffMode) {
      updateEarthAtlasState({ nasaPopDiffMode: false });
    }
  });

  nasaPopDiffCb.addEventListener('change', () => {
    stopNasaPopTimelapse();
    updateEarthAtlasState({ nasaPopDiffMode: nasaPopDiffCb.checked });
  });

  nasaPopPlayBtn.addEventListener('click', () => {
    if (nasaPopRaf !== null) {
      stopNasaPopTimelapse();
      return;
    }
    if (earthAtlasState.nasaPopDiffMode) {
      updateEarthAtlasState({ nasaPopDiffMode: false });
    }
    if (earthAtlasState.mapOverlay !== 'nasa_pop') {
      updateEarthAtlasState({ mapOverlay: 'nasa_pop' });
    }
    if (earthAtlasState.nasaPopYear >= 2019.95) {
      earthAtlasState.nasaPopYear = 2000;
      nasaPopSlider.value = '2000';
      nasaPopYearEl.textContent = '2000';
    }
    nasaPopPlayBtn.textContent = '⏸ Pause';
    nasaPopLastTs = performance.now();

    const stepNasaPop = (ts: number) => {
      if (earthAtlasState.mapOverlay !== 'nasa_pop') {
        stopNasaPopTimelapse();
        return;
      }
      const dtSec = Math.min(0.1, Math.max(0, (ts - nasaPopLastTs) * 0.001));
      nasaPopLastTs = ts;
      // Smooth 2.0 years/sec continuous glide (~10s for 2000 -> 2020, 2.5s GPU crossfade per 5-yr epoch)
      const nextYr = earthAtlasState.nasaPopYear + dtSec * 2.0;
      if (nextYr >= 2020) {
        earthAtlasState.nasaPopYear = 2020;
        nasaPopSlider.value = '2020';
        nasaPopYearEl.textContent = '2020';
        stopNasaPopTimelapse();
        return;
      }
      earthAtlasState.nasaPopYear = nextYr;
      nasaPopSlider.value = nextYr.toFixed(2);
      nasaPopYearEl.textContent = String(Math.round(nextYr));
      nasaPopRaf = window.requestAnimationFrame(stepNasaPop);
    };
    nasaPopRaf = window.requestAnimationFrame(stepNasaPop);
  });

  hdSourceSel.addEventListener('change', () => {
    const nextSrc = hdSourceSel.value as HdSatelliteSourceId;
    const isCurrentlyHdOverlay = HD_SATELLITE_SOURCE_IDS.includes(
      earthAtlasState.mapOverlay as HdSatelliteSourceId
    );
    updateEarthAtlasState(
      isCurrentlyHdOverlay
        ? { hdSatelliteSource: nextSrc, mapOverlay: nextSrc }
        : { hdSatelliteSource: nextSrc }
    );
  });
  autoHdCb.addEventListener('change', () => {
    updateEarthAtlasState({ autoHdSatellite: autoHdCb.checked });
  });
  hdPreviewBtn.addEventListener('click', () => {
    const isCurrentlyHdOverlay = earthAtlasState.mapOverlay === earthAtlasState.hdSatelliteSource;
    updateEarthAtlasState({
      mapOverlay: isCurrentlyHdOverlay ? 'off' : earthAtlasState.hdSatelliteSource,
    });
  });

  mapsPanel.querySelectorAll<HTMLButtonElement>('[data-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateEarthAtlasState({ mapOverlay: btn.dataset.map as EarthMapOverlayMode });
    });
  });
  mapOpSlider.addEventListener('input', () => {
    const pct = Number(mapOpSlider.value);
    mapOpValEl.textContent = `${pct}%`;
    updateEarthAtlasState({ mapOpacity: pct / 100 });
  });
  mapAutoFadeCb.addEventListener('change', () => {
    updateEarthAtlasState({ mapAutoFadeOnZoom: mapAutoFadeCb.checked });
  });

  const baseToggles: Array<{ label: string; isActive: () => boolean; toggle: () => void }> = [
    {
      label: '☁️ Clouds',
      isActive: () => config.earthClouds,
      toggle: () => {
        config.earthClouds = !config.earthClouds;
        updateEarthDisplay(planets);
        emitDisplaySyncEvent();
      },
    },
    {
      label: '🌤️ Shadows',
      isActive: () => config.earthClouds && config.earthCloudShadows,
      toggle: () => {
        config.earthCloudShadows = !config.earthCloudShadows;
        if (config.earthCloudShadows) config.earthClouds = true;
        updateEarthDisplay(planets);
        emitDisplaySyncEvent();
      },
    },
    {
      label: '🛰️ Live Weather',
      isActive: () => config.earthClouds && config.earthLiveClouds,
      toggle: () => {
        config.earthLiveClouds = !config.earthLiveClouds;
        if (config.earthLiveClouds) config.earthClouds = true;
        updateEarthDisplay(planets);
        emitDisplaySyncEvent();
      },
    },
    {
      label: '🍂 Seasons',
      isActive: () => config.earthSeasons,
      toggle: () => {
        config.earthSeasons = !config.earthSeasons;
        updateEarthDisplay(planets);
        emitDisplaySyncEvent();
      },
    },
    {
      label: '✨ Night Lights',
      isActive: () => config.earthNightLights,
      toggle: () => {
        config.earthNightLights = !config.earthNightLights;
        updateEarthDisplay(planets);
        emitDisplaySyncEvent();
      },
    },
    {
      label: '🔵 Atmosphere',
      isActive: () => config.earthAtmosphere,
      toggle: () => {
        config.earthAtmosphere = !config.earthAtmosphere;
        updateEarthDisplay(planets);
        emitDisplaySyncEvent();
      },
    },
  ];
  const baseBtnRefs: Array<{ btn: HTMLButtonElement; isActive: () => boolean }> = [];
  for (const item of baseToggles) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ea-grid-btn';
    b.textContent = item.label;
    b.addEventListener('click', () => {
      item.toggle();
      syncAll();
    });
    baseGrid.appendChild(b);
    baseBtnRefs.push({ btn: b, isActive: item.isActive });
  }

  // --- Wire Science controls ---
  const auroraBox = sciPanel.querySelector('#ea-sci-aurora-box') as HTMLDivElement;
  const quakesBox = sciPanel.querySelector('#ea-sci-quakes-box') as HTMLDivElement;
  const volcBox = sciPanel.querySelector('#ea-sci-volc-box') as HTMLDivElement;
  const cratersBox = sciPanel.querySelector('#ea-sci-craters-box') as HTMLDivElement;
  sciPanel.querySelectorAll<HTMLButtonElement>('[data-sci]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.sci;
      if (k === 'aurora') updateEarthAtlasState({ showAuroraOval: !earthAtlasState.showAuroraOval });
      else if (k === 'winds') updateEarthAtlasState({ showGlobalWinds: !earthAtlasState.showGlobalWinds });
      else if (k === 'currents') updateEarthAtlasState({ showOceanCurrents: !earthAtlasState.showOceanCurrents });
      else if (k === 'plates') updateEarthAtlasState({ showTectonicPlates: !earthAtlasState.showTectonicPlates });
      else if (k === 'volcanoes') updateEarthAtlasState({ showVolcanoes: !earthAtlasState.showVolcanoes });
      else if (k === 'quakes') updateEarthAtlasState({ showEarthquakes: !earthAtlasState.showEarthquakes });
      else if (k === 'cables') updateEarthAtlasState({ showSubmarineCables: !earthAtlasState.showSubmarineCables });
      else if (k === 'craters') updateEarthAtlasState({ showImpactCraters: !earthAtlasState.showImpactCraters });
      else if (k === 'debris') {
        const next = !config.showEarthDebris;
        config.showEarthDebris = next;
        window.dispatchEvent(
          new CustomEvent('whiterabbit:layer-toggle', {
            detail: { key: 'showEarthDebris', visible: next },
          })
        );
        emitDisplaySyncEvent();
      }
    });
  });

  // --- Wire Borders & Interior controls ---
  const bordersStack = bordersPanel.querySelector('#ea-borders-stack') as HTMLDivElement;
  const borderDefs: Array<{ icon: string; labelKey: string; isActive: () => boolean; toggle: () => void }> = [
    {
      icon: '🗺️',
      labelKey: 'Nations, Borders & Capitals',
      isActive: () => config.earthBorders,
      toggle: () => {
        config.earthBorders = !config.earthBorders;
        emitDisplaySyncEvent();
      },
    },
    {
      icon: '🏛️',
      labelKey: 'States / Provinces & Cities',
      isActive: () => config.earthSubNations,
      toggle: () => {
        config.earthSubNations = !config.earthSubNations;
        emitDisplaySyncEvent();
      },
    },
    {
      icon: '🏘️',
      labelKey: 'Districts / Counties & Towns',
      isActive: () => config.earthDistricts,
      toggle: () => {
        config.earthDistricts = !config.earthDistricts;
        emitDisplaySyncEvent();
      },
    },
    {
      icon: '🚩',
      labelKey: 'National Capital Flags',
      isActive: () => config.earthCapitalFlags,
      toggle: () => {
        config.earthCapitalFlags = !config.earthCapitalFlags;
        if (config.earthCapitalFlags) config.earthBorders = true;
        emitDisplaySyncEvent();
      },
    },
    {
      icon: '🏷️',
      labelKey: 'Surface Geographic Labels',
      isActive: () => isSurfaceLabelsVisibleForBody('Earth'),
      toggle: () => {
        setSurfaceLabelsVisibleForBody('Earth', !isSurfaceLabelsVisibleForBody('Earth'));
        emitDisplaySyncEvent();
      },
    },
    {
      icon: '📡',
      labelKey: 'Artificial Satellites & ISS',
      isActive: () => config.showEarthConstellations || isSpacecraftVisibleForBody('Earth'),
      toggle: () => {
        const next = !(config.showEarthConstellations || isSpacecraftVisibleForBody('Earth'));
        config.showEarthConstellations = next;
        setSpacecraftVisibleForBody('Earth', next);
        window.dispatchEvent(
          new CustomEvent('whiterabbit:layer-toggle', {
            detail: { key: 'showEarthConstellations', visible: next },
          })
        );
        emitDisplaySyncEvent();
      },
    },
    {
      icon: '🌠',
      labelKey: 'Satellite Orbital Trails',
      isActive: () => config.showSpacecraftTrails,
      toggle: () => {
        config.showSpacecraftTrails = !config.showSpacecraftTrails;
        emitDisplaySyncEvent();
      },
    },
    {
      icon: '🍰',
      labelKey: '3D Interior Cutaway (Core & Mantle)',
      isActive: () => isCutawayActiveForBody('Earth'),
      toggle: () => {
        setCutawayActiveForBody('Earth', !isCutawayActiveForBody('Earth'));
        emitDisplaySyncEvent();
      },
    },
  ];
  const borderBtnRefs: Array<{
    btn: HTMLButtonElement;
    lblEl: HTMLSpanElement;
    labelKey: string;
    stateEl: HTMLSpanElement;
    isActive: () => boolean;
  }> = [];
  for (const item of borderDefs) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ea-toggle-row';
    const lblWrap = document.createElement('span');
    lblWrap.style.display = 'inline-flex';
    lblWrap.style.alignItems = 'center';
    lblWrap.style.gap = '5px';
    const ico = document.createElement('span');
    ico.textContent = item.icon;
    const lbl = document.createElement('span');
    lbl.textContent = t(item.labelKey);
    lblWrap.append(ico, lbl);
    const st = document.createElement('span');
    st.className = 'ea-state';
    b.append(lblWrap, st);
    b.addEventListener('click', () => {
      item.toggle();
      syncAll();
    });
    bordersStack.appendChild(b);
    borderBtnRefs.push({ btn: b, lblEl: lbl, labelKey: item.labelKey, stateEl: st, isActive: item.isActive });
  }
  window.addEventListener(LOCALE_CHANGE_EVENT, () => {
    for (const ref of borderBtnRefs) {
      ref.lblEl.textContent = t(ref.labelKey);
    }
  });

  // Constellation highlight & filter strip right inside Earth Atlas -> Cartography / Satellites
  const satGroupWrap = document.createElement('div');
  satGroupWrap.className = 'ea-field';
  satGroupWrap.style.marginTop = '4px';
  satGroupWrap.innerHTML = `
    <label class="ea-label">Highlight Satellite Constellation</label>
    <div class="ea-pill-row" id="ea-sat-group-row">
      <button type="button" class="ea-pill" data-sat-grp="all">All</button>
      <button type="button" class="ea-pill" data-sat-grp="gps">GPS</button>
      <button type="button" class="ea-pill" data-sat-grp="galileo">Galileo</button>
      <button type="button" class="ea-pill" data-sat-grp="glonass">GLONASS</button>
      <button type="button" class="ea-pill" data-sat-grp="geo">GEO</button>
      <button type="button" class="ea-pill" data-sat-grp="stations">Stations</button>
    </div>
  `;
  bordersStack.appendChild(satGroupWrap);
  const satGrpBtns = Array.from(
    satGroupWrap.querySelectorAll<HTMLButtonElement>('[data-sat-grp]')
  );
  satGrpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const grp = (btn.dataset.satGrp as EarthConstellationGroup) || 'all';
      setActiveEarthConstellationFilter(grp, true);
      syncAll();
    });
  });

  const syncAll = () => {
    // PC Globe (unified mutually-exclusive selector including 1 km NASA GPW Grid)
    const isNasaPop = earthAtlasState.mapOverlay === 'nasa_pop';
    metricSel.value = isNasaPop ? 'nasa_pop' : earthAtlasState.pcGlobeMetric;
    yearSlider.value = String(earthAtlasState.pcGlobeYear);
    yearValEl.textContent = String(earthAtlasState.pcGlobeYear);
    yearRow.style.display =
      isNasaPop ||
      earthAtlasState.pcGlobeMetric === 'none' ||
      earthAtlasState.pcGlobeMetric === 'timezones'
        ? 'none'
        : 'flex';
    paletteField.style.display = isNasaPop ? 'none' : 'flex';
    const opPct = Math.round(
      (isNasaPop ? earthAtlasState.mapOpacity : earthAtlasState.pcGlobeOpacity) * 100
    );
    pcOpSlider.value = String(opPct);
    pcOpValEl.textContent = `${opPct}%`;
    pcPanel.querySelectorAll<HTMLButtonElement>('[data-pal]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pal === earthAtlasState.pcGlobePalette);
    });

    nasaPopBox.style.display = isNasaPop ? 'flex' : 'none';
    if (!isNasaPop && nasaPopRaf !== null) {
      stopNasaPopTimelapse();
    }
    if (isNasaPop) {
      const diffOn = earthAtlasState.nasaPopDiffMode;
      nasaPopDiffCb.checked = diffOn;
      nasaPopSlider.style.opacity = diffOn ? '0.45' : '1';
      if (nasaPopRaf === null) {
        nasaPopSlider.value = earthAtlasState.nasaPopYear.toFixed(2);
        nasaPopYearEl.textContent = diffOn ? '2000 → 2020' : String(Math.round(earthAtlasState.nasaPopYear));
      }
      if (diffOn) {
        nasaPopLegendBar.style.background =
          'linear-gradient(90deg, #24c7ff 0%, #444248 45%, #ff3885 75%, #ffe038 100%)';
        nasaPopLegendTicks.innerHTML = '<span>Decrease</span><span>Stable</span><span>Growth 2000→2020</span>';
      } else {
        nasaPopLegendBar.style.background =
          'linear-gradient(90deg, #fff2d6 0%, #fdc47c 30%, #f58c38 60%, #d94426 84%, #8c0c14 100%)';
        nasaPopLegendTicks.innerHTML =
          '<span>&lt; 1 /km²</span><span>25</span><span>250</span><span>1,000+ /km²</span>';
      }
    }

    const legend = getPcGlobeLegend();
    if (!isNasaPop && legend && earthAtlasState.pcGlobeMetric !== 'none') {
      legendBox.style.display = 'flex';
      legendBox.innerHTML = html`
        <div class="ea-legend-title">${legend.metricLabel}</div>
        <div class="ea-legend-bar" style="background:${legend.gradientCss};"></div>
        <div class="ea-legend-ticks">
          <span>${legend.minLabel}</span>
          <span>${legend.midLabel}</span>
          <span>${legend.maxLabel}</span>
        </div>
      `;
      if (legend.topCountries.length > 0) {
        const list = document.createElement('div');
        list.className = 'ea-rank-list';
        for (const row of legend.topCountries) {
          const itemBtn = document.createElement('button');
          itemBtn.type = 'button';
          itemBtn.className = 'ea-rank-row';
          itemBtn.innerHTML = html`<span>#${row.rank} ${iso2ToFlagEmoji(row.country.iso2)} ${row.country.name}</span><strong>${row.formatted}</strong>`;
          itemBtn.addEventListener('click', () => {
            selectPcGlobeCountry(row.country);
            flyToPcGlobeCountry(row.country);
          });
          list.appendChild(itemBtn);
        }
        legendBox.appendChild(list);
      }
    } else {
      legendBox.style.display = 'none';
    }
    renderInspector();

    // Maps
    hdSourceSel.value = earthAtlasState.hdSatelliteSource;
    autoHdCb.checked = earthAtlasState.autoHdSatellite;
    const isPreviewingHd = earthAtlasState.mapOverlay === earthAtlasState.hdSatelliteSource;
    hdPreviewBtn.classList.toggle('active', isPreviewingHd);
    mapsPanel.querySelectorAll<HTMLButtonElement>('[data-map]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.map === earthAtlasState.mapOverlay);
    });
    const mPct = Math.round(earthAtlasState.mapOpacity * 100);
    mapOpSlider.value = String(mPct);
    mapOpValEl.textContent = `${mPct}%`;
    mapAutoFadeCb.checked = earthAtlasState.mapAutoFadeOnZoom;
    if (earthAtlasState.mapOverlay !== 'off') {
      mapAttrEl.textContent = `Source: ${EARTH_MAP_PROVIDERS[earthAtlasState.mapOverlay].attribution}`;
    } else if (earthAtlasState.autoHdSatellite) {
      const hdSpec = EARTH_MAP_PROVIDERS[earthAtlasState.hdSatelliteSource];
      mapAttrEl.textContent = `Native S2 globe + Auto-HD (< 180 km): ${hdSpec.attribution}`;
    } else {
      mapAttrEl.textContent = 'Showing native White Rabbit HD S2 satellite globe.';
    }

    for (const ref of baseBtnRefs) ref.btn.classList.toggle('active', ref.isActive());

    // Science
    const sciMap: Record<string, boolean> = {
      aurora: earthAtlasState.showAuroraOval,
      winds: earthAtlasState.showGlobalWinds,
      currents: earthAtlasState.showOceanCurrents,
      plates: earthAtlasState.showTectonicPlates,
      volcanoes: earthAtlasState.showVolcanoes,
      quakes: earthAtlasState.showEarthquakes,
      cables: earthAtlasState.showSubmarineCables,
      craters: earthAtlasState.showImpactCraters,
      debris: config.showEarthDebris,
    };
    sciPanel.querySelectorAll<HTMLButtonElement>('[data-sci]').forEach((btn) => {
      const on = Boolean(sciMap[btn.dataset.sci || '']);
      btn.classList.toggle('active', on);
      const st = btn.querySelector('.ea-state');
      if (st) st.textContent = on ? 'ON' : 'OFF';
    });

    if (earthAtlasState.showAuroraOval) {
      const au = getLiveAuroraSummary();
      auroraBox.style.display = 'flex';
      const label =
        au.status === 'ready'
          ? `🌌 NOAA Live Aurora · Peak ${au.maxProb}%`
          : au.status === 'loading'
            ? '🌌 Loading NOAA SWPC OVATION feed…'
            : '🌌 Geomagnetic Aurora Oval (Offline Model)';
      auroraBox.innerHTML = html`
        <div class="ea-legend-title">${label}</div>
        <div class="ea-pill-row">
          <button type="button" class="ea-pill" id="ea-fly-borealis">🧭 Aurora Borealis (North)</button>
          <button type="button" class="ea-pill" id="ea-fly-australis">🧭 Aurora Australis (South)</button>
        </div>
      `;
      auroraBox.querySelector('#ea-fly-borealis')?.addEventListener('click', () =>
        flyToEarthScienceLatLon(72, -30, 'Aurora Borealis')
      );
      auroraBox.querySelector('#ea-fly-australis')?.addEventListener('click', () =>
        flyToEarthScienceLatLon(-72, 120, 'Aurora Australis')
      );
    } else {
      auroraBox.style.display = 'none';
    }

    if (earthAtlasState.showEarthquakes) {
      const qs = getLiveEarthquakeSummary();
      quakesBox.style.display = 'flex';
      if (qs.status === 'loading') {
        quakesBox.innerHTML = `<div class="ea-legend-title">Loading live USGS feed…</div>`;
      } else if (qs.status === 'error') {
        quakesBox.innerHTML = `<div class="ea-legend-title">USGS feed unavailable (offline?)</div>`;
      } else if (qs.topQuakes.length > 0) {
        quakesBox.innerHTML = `<div class="ea-legend-title">🔴 ${qs.count} Quakes (Past 7 Days · Strongest)</div>`;
        const list = document.createElement('div');
        list.className = 'ea-rank-list';
        for (const q of qs.topQuakes.slice(0, 5)) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ea-rank-row';
          btn.innerHTML = html`<span>M${q.mag.toFixed(1)} · ${q.place}</span><strong>${Math.round(q.depthKm)} km</strong>`;
          btn.addEventListener('click', () =>
            flyToEarthScienceLatLon(q.lat, q.lon, `M${q.mag.toFixed(1)} ${q.place}`)
          );
          list.appendChild(btn);
        }
        quakesBox.appendChild(list);
      }
    } else {
      quakesBox.style.display = 'none';
    }

    if (earthAtlasState.showVolcanoes) {
      const vols = getEarthVolcanoes();
      if (vols.length > 0) {
        volcBox.style.display = 'flex';
        volcBox.innerHTML = `<div class="ea-legend-title">🔥 Famous Active Volcanoes (${vols.length} total)</div>`;
        const row = document.createElement('div');
        row.className = 'ea-pill-row';
        const featured = ['Mount Etna', 'Mount Fuji', 'Kilauea', 'Popocatépetl', 'Mount Merapi', 'Eyjafjallajökull'];
        for (const name of featured) {
          const v = vols.find((item) => item.n === name);
          if (!v) continue;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ea-pill';
          b.textContent = v.n.replace(/^Mount /, '');
          b.addEventListener('click', () => flyToEarthScienceLatLon(v.lat, v.lon, `${v.n} (${v.el} m)`));
          row.appendChild(b);
        }
        volcBox.appendChild(row);
      }
    } else {
      volcBox.style.display = 'none';
    }

    if (earthAtlasState.showImpactCraters) {
      const craters = getEarthImpactCraters();
      cratersBox.style.display = 'flex';
      cratersBox.innerHTML = `<div class="ea-legend-title">☄️ Famous Impact Craters (${craters.length} total)</div>`;
      const row = document.createElement('div');
      row.className = 'ea-pill-row';
      const featured = ['Chicxulub', 'Nördlinger Ries', 'Vredefort', 'Barringer (Meteor Crater)', 'Manicouagan', 'Popigai'];
      for (const name of featured) {
        const cr = craters.find((item) => item.n === name);
        if (!cr) continue;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ea-pill';
        b.textContent = cr.n.replace(' (Meteor Crater)', '');
        b.addEventListener('click', () =>
          flyToEarthScienceLatLon(cr.lat, cr.lon, `${cr.n} (${cr.diamKm} km · ${cr.ageMa})`)
        );
        row.appendChild(b);
      }
      cratersBox.appendChild(row);
    } else {
      cratersBox.style.display = 'none';
    }

    // Borders
    for (const ref of borderBtnRefs) {
      const on = ref.isActive();
      ref.btn.classList.toggle('active', on);
      ref.stateEl.textContent = on ? 'ON' : 'OFF';
    }
    const activeSatGrp = getActiveEarthConstellationFilter();
    satGroupWrap.style.display = config.showEarthConstellations ? 'flex' : 'none';
    for (const btn of satGrpBtns) {
      btn.classList.toggle('active', btn.dataset.satGrp === activeSatGrp);
    }
  };

  window.addEventListener(EARTH_ATLAS_CHANGE_EVENT, syncAll);
  window.addEventListener(EARTH_CONSTELLATION_GROUP_CHANGE_EVENT, syncAll);
  window.addEventListener(PCGLOBE_SELECT_EVENT, () => {
    renderInspector();
    if (getSelectedPcGlobeCountry() && activeTab !== 'pcglobe') selectTab('pcglobe');
  });
  window.addEventListener(DISPLAY_SYNC_EVENT, syncAll);
  selectTab('pcglobe');
  syncAll();
}
