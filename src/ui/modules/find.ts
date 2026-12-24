/**
 * @file find.ts
 * @description Rich astronomical Finder inside the Explorer window:
 * instant search + category browsing (Planets, Moons, Stars, Deep Sky), quick highlights,
 * keyboard navigation, physical/live telemetry cards, and real NASA/Hubble/Wikimedia photographs
 * with instant local planet-globe / spectral-star-plate fallbacks.
 */

import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../../config';
import { DSO_SHELL_RADIUS } from '../../core/deepSky';
import {
  morphCodeLabel,
  type NamedGalaxyRecord,
} from '../../core/galaxyCatalogCodec';
import { getActiveStarCloseup } from '../../core/starCloseup';
import {
  type BinaryStarSystemRecord,
  getActiveBinaryStarOrbits,
  loadGaiaDr4Binaries,
} from '../../features/binaryStarOrbits';
import { CONSTELLATION_NAMES } from '../../data/constellationNames';
import { getAstronautCatalog, type AstronautProfile } from '../../data/astronauts';
import { sunData } from '../../data/sun';
import { applyScalePreset, getScalePreset } from '../../features/autoScale';
import {
  EARTH_ATLAS_CHANGE_EVENT,
  getActiveEarthAtlasLayerCount,
} from '../../features/earthAtlasState';
import {
  EARTH_CONSTELLATION_GROUP_CHANGE_EVENT,
  EARTH_CONSTELLATIONS_LOADED_EVENT,
  ensureEarthConstellationsLoaded,
  getActiveEarthConstellationFilter,
  getEarthConstellationCatalog,
  getEarthSatelliteWorldPos,
  selectEarthSatelliteByIndex,
  setActiveEarthConstellationFilter,
  type EarthConstellationGroup,
  type PickedEarthSatellite,
} from '../../features/earthConstellations';
import { openEarthAtlasWindow } from './earthAtlasWindow';
import {
  CAMERA_MODE_CHANGE_EVENT,
  enterSurfaceModeForObject,
  getCameraMode,
  isSurfaceModeActiveForMesh,
  setCameraMode,
} from '../../features/cameraNavigation';
import {
  approxSunRaDecDeg,
  computeObserverVisibility,
  getLookingGlassNavigationBridge,
  getObserverSearchAliases,
  recommendedObserverFovDeg,
  type ObserverSkyTarget,
} from '../../features/lookingGlass/observerNavigation';
import {
  type ExoplanetRecord,
  type ExoplanetSystem,
  focusExoplanet,
  focusExoplanetSystem,
  getActiveExoplanetPickerState,
  loadExoplanetSystems,
} from '../../features/exoplanets';
import {
  EXTRAGALACTIC_LANDMARKS,
  flyToExtragalacticLandmark,
  raDecDistMlyToEqMpc,
} from '../../features/extragalacticUniverse';
import {
  getActiveGalaxyCloseup3D,
  loadNamedGalaxiesCatalog,
} from '../../features/galaxyCloseup3D';
import {
  flyToGalacticDso3D,
  GALACTIC_DSO_3D_CATALOG,
  resolveGalacticDso3DId,
} from '../../features/galacticDeepSky3D';
import {
  exitFocusMode,
  FOCUS_CHANGE_EVENT,
  focusOnObject,
  getFocusedObject,
  isFocusModeActive,
  isStationaryFocusActive,
  showFocusNotification,
  toggleStationaryFocus,
} from '../../features/focusMode';
import {
  hasCutawayForBody,
  isCutawayActiveForBody,
  isInteriorLabelsVisibleForBody,
  setCutawayActiveForBody,
  setInteriorLabelsVisibleForBody,
} from '../../features/planetaryCutaways';
import {
  flyToSurfaceLatLon,
  focusAndFlyToFeature,
  hasSurfaceLabelsForBody,
  isSurfaceLabelsVisibleForBody,
  loadNomenclatureDataset,
  type SurfaceFeature,
  setSurfaceLabelsVisibleForBody,
} from '../../features/planetaryNomenclature';
import {
  isGraticuleVisibleForBody,
  setGraticuleVisibleForBody,
} from '../../features/planetaryGraticule';
import {
  type FleetObjectEntry,
  focusSpacecraftFleetEntry,
  formatFleetCategoryLabel,
  formatSurfaceCoords,
  getSpacecraftFleetEntries,
  getSpacecraftFleetEntryWorldPos,
  hasSpacecraftForBody,
  INSPECT_FLEET_ENTRY_EVENT,
  isSpacecraftVisibleForBody,
  pickVisibleSpacecraftAtScreen,
  setSpacecraftVisibleForBody,
} from '../../features/spacecraftFleets';
import {
  fetchSpaceportLaunchManifest,
  getCuratedSpaceportManifest,
  resolveLaunchMissionLink,
  type SpaceportLaunchRecord,
  type SpaceportManifestResult,
} from '../../features/spaceportLaunches';
import {
  focusIconicSmallBody,
  ICONIC_SMALL_BODY_CATALOG,
} from '../../features/smallBodies';
import { BUILTIN_TOURS, startBuiltinTour } from '../../features/tourEngine';
import { getS2GlobeForMesh } from '../../systems/lod/S2BodyGlobe';
import { calculatePlanetLiveData, calculateSunLiveData } from '../../systems/tooltips/calculations';
import { formatPlanetMoonsSummary } from '../../systems/tooltips/formatters';
import type {
  CelestialBodyData,
  DeepSkyObjectData,
  FocusableObject,
  MoonData,
  OctreePoint,
  OriginAwareControls,
  PlanetWrapper,
  StarData,
} from '../../types';
import { formatDecimal, formatGravity, formatScientific } from '../../utils/formatting';
import { findClosestObjectScreenSpace } from '../../utils/screenSpace';
import {
  fetchObjectWikiMedia,
  getDsoAccentColor,
  getLocalTextureUrl,
  getSpectralColor,
} from './finderMedia';
import { getLocale, LOCALE_CHANGE_EVENT, t } from '../../i18n';
import { windowManager } from '../WindowManager';
import {
  emitCosmicSearchIndexUpdated,
  registerCosmicSearchProvider,
  scoreLocalizedText,
  type UnifiedSearchResult,
} from './cosmicSearch';
import { DISPLAY_SYNC_EVENT, emitDisplaySyncEvent, updateEarthDisplay } from './visual';

type FinderCategory = 'all' | 'planets' | 'moons' | 'stars' | 'dso' | 'satellites' | 'astronauts';
type FinderKind = 'sun' | 'planet' | 'dwarf' | 'moon' | 'star' | 'dso';

interface FindSelectedObject {
  mesh: THREE.Mesh;
  data: { name: string; radius: number };
  type: 'sun' | 'planet' | 'moon' | 'star';
  onSelect?: () => void;
  [key: string]: unknown;
}

interface FinderEntry {
  id: string;
  name: string;
  wikiName: string;
  catalogId?: string;
  kind: FinderKind;
  badge: string;
  subtitle: string;
  color: string;
  fallbackSummary: string;
  object: FindSelectedObject;
  getFacts: () => Array<{ label: string; value: string }>;
  starData?: StarData;
  dsoData?: DeepSkyObjectData;
  spectralType?: string;
  dsoType?: string;
  scoreBoost?: number;
  planetWrapper?: PlanetWrapper;
  moonData?: MoonData;
  launchpadId?: string;
  isPortrait?: boolean;
  portraitFlag?: string;
  primaryActionLabel?: string;
  secondaryActionLabel?: string;
  customGoTo?: () => void;
  customLookAt?: () => void;
}

interface BodyToggleSpec {
  id: string;
  icon: string;
  label: string;
  title?: string;
  isActive: () => boolean;
  isDimmed?: () => boolean;
  toggle: () => void;
}

let cachedExoSystems: ExoplanetSystem[] | null = null;
let exoLoadStarted = false;
let cachedNomenclature: Record<string, SurfaceFeature[]> | null = null;
let nomLoadStarted = false;
let cachedDr4Binaries: BinaryStarSystemRecord[] | null = null;
let dr4BinariesLoadStarted = false;
let cachedNamedGalaxies: NamedGalaxyRecord[] | null = null;
let namedGalaxiesLoadStarted = false;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hexNumToCss(color?: number | string): string {
  if (typeof color === 'string') return color;
  if (typeof color === 'number') return `#${color.toString(16).padStart(6, '0')}`;
  return '#7cc8ff';
}

function formatPlanetFacts(data: CelestialBodyData): Array<{ label: string; value: string }> {
  const facts: Array<{ label: string; value: string }> = [];
  const radiusKm = data.radius * 6371;
  facts.push({
    label: 'Radius',
    value:
      data.name === 'Earth'
        ? `${formatDecimal(radiusKm)} km`
        : `${formatDecimal(radiusKm)} km (${formatDecimal(data.radius)}× ⊕)`,
  });

  if (data.details && typeof data.details.mass === 'number') {
    const earths = data.details.mass / 5.97e24;
    const rel =
      data.name === 'Earth'
        ? ''
        : ` (${earths < 0.01 ? formatScientific(earths) : formatDecimal(earths)}× ⊕)`;
    facts.push({ label: 'Mass', value: `${formatScientific(data.details.mass)} kg${rel}` });
  }

  const live = calculatePlanetLiveData(data);
  if (live?.distanceAU) {
    facts.push({ label: 'Dist to Earth', value: `${live.distanceAU} AU` });
  }
  if (live?.lightTime) {
    facts.push({ label: 'Light Time', value: `${live.lightTime} min` });
  }
  if (data.period) {
    const years = data.period / 365.25;
    facts.push({
      label: 'Orbital Period',
      value:
        years >= 2
          ? `${years.toFixed(1)} yr (${Math.round(data.period).toLocaleString()} d)`
          : `${formatDecimal(data.period)} days`,
    });
  }
  if (data.details?.temp) {
    facts.push({ label: 'Temperature', value: data.details.temp });
  }
  if (data.details?.gravity) {
    facts.push({ label: 'Gravity', value: formatGravity(data.details.gravity) });
  }
  if (data.details?.solarDay) {
    facts.push({ label: 'Day Length', value: data.details.solarDay });
  } else if (data.details?.siderealDay) {
    facts.push({ label: 'Rotation', value: data.details.siderealDay });
  }
  facts.push({ label: 'Moons', value: formatPlanetMoonsSummary(data, true) });
  return facts.slice(0, 9);
}

function formatMoonFacts(
  data: MoonData,
  parentName: string
): Array<{ label: string; value: string }> {
  const facts: Array<{ label: string; value: string }> = [{ label: 'Orbiting', value: parentName }];
  if (data.diameter) {
    facts.push({ label: 'Diameter', value: `${formatDecimal(data.diameter)} km` });
  }
  if (data.period) {
    facts.push({ label: 'Orbital Period', value: `${data.period.toFixed(2)} days` });
  }
  if (data.mass) {
    const massStr = typeof data.mass === 'number' ? formatScientific(data.mass) : data.mass;
    facts.push({ label: 'Mass', value: `${massStr} kg` });
  }
  if (data.gravity) {
    facts.push({ label: 'Gravity', value: formatGravity(data.gravity) });
  }
  if (data.meanTemp) {
    facts.push({ label: 'Mean Temp', value: `${data.meanTemp} K` });
  }
  if (data.discoveryYear) {
    facts.push({
      label: 'Discovered',
      value: data.discoveredBy ? `${data.discoveryYear} (${data.discoveredBy})` : `${data.discoveryYear}`,
    });
  }
  return facts.slice(0, 8);
}

function formatStarFacts(s: StarData): Array<{ label: string; value: string }> {
  const facts: Array<{ label: string; value: string }> = [];
  if (s.distance) {
    const ly = s.distance * 3.26156;
    facts.push({
      label: 'Distance',
      value: `${ly.toLocaleString('en-US', { maximumFractionDigits: ly < 20 ? 2 : 1 })} ly`,
    });
  }
  if (s.spectralType) {
    facts.push({ label: 'Spectral Class', value: s.spectralType });
  }
  if (s.mag !== undefined) {
    facts.push({ label: 'Apparent Mag', value: s.mag.toFixed(2) });
  }
  if (s.constellation) {
    const conName =
      CONSTELLATION_NAMES[s.constellation as keyof typeof CONSTELLATION_NAMES] || s.constellation;
    facts.push({ label: 'Constellation', value: `${conName} (${s.constellation})` });
  }
  if (s.luminosity) {
    facts.push({
      label: 'Luminosity',
      value: `${s.luminosity.toLocaleString('en-US', { maximumFractionDigits: 2 })} L☉`,
    });
  }
  if (s.temperature) {
    facts.push({
      label: 'Surface Temp',
      value: `${Math.round(s.temperature).toLocaleString('en-US')} K`,
    });
  }
  if (s.radius) {
    facts.push({
      label: 'Radius',
      value: `${s.radius.toLocaleString('en-US', { maximumFractionDigits: 2 })} R☉`,
    });
  }
  const ids = [s.hip ? `HIP ${s.hip}` : '', s.hd ? `HD ${s.hd}` : ''].filter(Boolean).join(' · ');
  if (ids) {
    facts.push({ label: 'Catalog', value: ids });
  }
  return facts.slice(0, 8);
}

function formatDsoFacts(d: DeepSkyObjectData): Array<{ label: string; value: string }> {
  const distStr =
    d.distLy >= 1_000_000
      ? `${(d.distLy / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 2 })} Mly`
      : `${d.distLy.toLocaleString('en-US')} ly`;
  return [
    { label: 'Catalog', value: d.desig ? `${d.id} (${d.desig})` : d.id },
    { label: 'Object Type', value: d.type },
    { label: 'Distance', value: distStr },
    { label: 'Apparent Mag', value: d.mag.toFixed(1) },
    { label: 'Angular Size', value: `${d.sizeArcmin}'` },
    {
      label: 'RA / Dec (J2000)',
      value: `${d.ra.toFixed(1)}° / ${d.dec >= 0 ? '+' : ''}${d.dec.toFixed(1)}°`,
    },
  ];
}

const QUICK_HIGHLIGHT_KEYS = [
  'Sun',
  'Earth',
  'Moon',
  'Mars',
  'Jupiter',
  'Saturn',
  'Neptune',
  'Titan',
  'Europa',
  'Sirius',
  'Betelgeuse',
  'M31',
  'M42',
  'Sgr A*',
];

export function setupFindControlsCustom(
  container: HTMLElement,
  planets: PlanetWrapper[],
  sun: THREE.Mesh,
  starsRef: { value: THREE.Group | null },
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  // Clean up any legacy floating dropdown from previous layout
  document.getElementById('find-results-dropdown')?.remove();

  let activeCategory: FinderCategory = 'all';
  let selectedEntry: FinderEntry | null = null;
  let currentResults: FinderEntry[] = [];
  let activeResultIndex = -1;
  let mediaRequestSeq = 0;

  const root = document.createElement('div');
  root.className = 'finder-root';
  root.innerHTML = `
    <div class="finder-search-row">
      <span class="finder-search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>
      </span>
      <input type="text" id="finder-search-input" class="finder-input" placeholder="Search planets, moons, stars, M31, Sgr A*…" autocomplete="off" spellcheck="false" />
      <button type="button" class="finder-clear-btn" title="Clear search" aria-label="Clear search">×</button>
    </div>
    <div class="finder-filters" role="tablist" aria-label="Object categories">
      <button type="button" class="finder-pill active" data-cat="all">All</button>
      <button type="button" class="finder-pill" data-cat="planets">Planets</button>
      <button type="button" class="finder-pill" data-cat="moons">Moons</button>
      <button type="button" class="finder-pill" data-cat="stars">Stars</button>
      <button type="button" class="finder-pill" data-cat="dso">Deep Sky</button>
      <button type="button" class="finder-pill" data-cat="satellites">Satellites</button>
      <button type="button" class="finder-pill" data-cat="astronauts">Astronauts</button>
    </div>
    <div class="finder-sat-groups" style="display:none;" role="group" aria-label="Satellite constellations">
      <button type="button" class="finder-sat-pill active" data-sat-group="all">All</button>
      <button type="button" class="finder-sat-pill" data-sat-group="gps"><i style="background:#47eb8f"></i>GPS</button>
      <button type="button" class="finder-sat-pill" data-sat-group="galileo"><i style="background:#59b8ff"></i>Galileo</button>
      <button type="button" class="finder-sat-pill" data-sat-group="glonass"><i style="background:#ff9e4d"></i>GLONASS</button>
      <button type="button" class="finder-sat-pill" data-sat-group="geo"><i style="background:#ffdb5c"></i>GEO</button>
      <button type="button" class="finder-sat-pill" data-sat-group="stations"><i style="background:#bffaff"></i>Stations</button>
    </div>
    <div class="finder-body">
      <div class="finder-highlights"></div>
      <div class="finder-list" role="listbox"></div>
      <div class="finder-detail" style="display:none;"></div>
    </div>
  `;
  container.appendChild(root);

  const searchInput = root.querySelector('#finder-search-input') as HTMLInputElement;
  const clearBtn = root.querySelector('.finder-clear-btn') as HTMLButtonElement;
  const filterButtons = Array.from(root.querySelectorAll('.finder-pill')) as HTMLButtonElement[];
  const satGroupsBar = root.querySelector('.finder-sat-groups') as HTMLDivElement;
  const satGroupButtons = Array.from(root.querySelectorAll('.finder-sat-pill')) as HTMLButtonElement[];
  const highlightsEl = root.querySelector('.finder-highlights') as HTMLDivElement;
  const listEl = root.querySelector('.finder-list') as HTMLDivElement;
  const detailEl = root.querySelector('.finder-detail') as HTMLDivElement;

  const syncSatGroupBar = () => {
    const showBar = !selectedEntry && activeCategory === 'satellites';
    satGroupsBar.style.display = showBar ? 'flex' : 'none';
    const activeGrp = getActiveEarthConstellationFilter();
    satGroupButtons.forEach((b) => {
      b.classList.toggle('active', b.dataset.satGroup === activeGrp);
    });
  };

  satGroupButtons.forEach((btn) => {
    btn.onclick = () => {
      const grp = (btn.dataset.satGroup as EarthConstellationGroup) || 'all';
      setActiveEarthConstellationFilter(grp, true);
      syncSatGroupBar();
      renderResultsList();
    };
  });

  window.addEventListener(EARTH_CONSTELLATION_GROUP_CHANGE_EVENT, () => {
    syncSatGroupBar();
    if (activeCategory === 'satellites' && !selectedEntry) {
      renderResultsList();
    }
  });

  window.addEventListener(EARTH_CONSTELLATIONS_LOADED_EVENT, () => {
    if (activeCategory === 'satellites' || searchInput.value.trim().length > 0) {
      renderResultsList();
    }
    emitCosmicSearchIndexUpdated();
  });

  const tmpSatWorldPos = new THREE.Vector3();
  const tmpEarthWorldPos = new THREE.Vector3();
  const earthWrapperForSat = planets.find((p) => p.data.name === 'Earth') ?? null;

  function buildEarthSatelliteEntry(sat: PickedEarthSatellite): FinderEntry {
    const periodStr =
      sat.periodMinutes >= 120
        ? `${(sat.periodMinutes / 60).toFixed(2)} h`
        : `${sat.periodMinutes.toFixed(1)} min`;
    const latStr = `${Math.abs(sat.subLatDeg).toFixed(1)}° ${sat.subLatDeg >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(sat.subLonDeg).toFixed(1)}° ${sat.subLonDeg >= 0 ? 'E' : 'W'}`;
    const earthMesh = earthWrapperForSat?.mesh ?? sun;

    const resolveSatelliteWikiName = (s: PickedEarthSatellite): string => {
      const upper = s.name.toUpperCase();
      if (upper.includes('ISS') || upper.includes('ZARYA')) return 'International Space Station';
      if (upper.includes('CSS') || upper.includes('TIANHE') || upper.includes('TIANGONG')) return 'Tiangong space station';
      if (upper.includes('HST') || upper.includes('HUBBLE')) return 'Hubble Space Telescope';
      if (s.group === 'galileo') return 'Galileo (satellite navigation)';
      if (s.group === 'gps') return 'Global Positioning System';
      if (s.group === 'glonass') return 'GLONASS';
      if (upper.includes('METEOSAT') || upper.includes('MSG')) return 'Meteosat';
      if (upper.includes('GOES')) return 'Geostationary Operational Environmental Satellite';
      if (upper.includes('HIMAWARI')) return 'Himawari (satellite)';
      if (upper === 'SDO' || upper.includes('SOLAR DYNAMICS')) return 'Solar Dynamics Observatory';
      if (upper.includes('ASTRA')) return 'Astra (satellite)';
      if (upper.includes('EUTELSAT')) return 'Eutelsat';
      if (upper.includes('INTELSAT')) return 'Intelsat';
      return 'Geosynchronous satellite';
    };

    const focusSatAroundEarth = () => {
      if (!camera || !controls || !earthWrapperForSat) return;
      focusOnObject(
        { mesh: earthWrapperForSat.mesh, data: earthWrapperForSat.data, type: 'planet' },
        camera,
        controls
      );
      // Select & emit satellite inspect AFTER focusing Earth so FOCUS_CHANGE_EVENT does not overwrite the satellite Quick Info card
      const live = selectEarthSatelliteByIndex(sat.index, {
        autoShowLayer: true,
        emitInspect: true,
      });
      if (!live) return;
      if (getEarthSatelliteWorldPos(sat.index, tmpSatWorldPos)) {
        earthWrapperForSat.mesh.getWorldPosition(tmpEarthWorldPos);
        const dir = tmpSatWorldPos.clone().sub(tmpEarthWorldPos);
        const satDist = dir.length();
        const earthR = (earthWrapperForSat.data.radius || 1) * config.planetScale;
        if (satDist > 1e-9) {
          dir.normalize();
          const viewDist = Math.max(satDist * 1.95, earthR * 3.8);
          const camOffset = dir
            .clone()
            .multiplyScalar(viewDist)
            .add(new THREE.Vector3(0, viewDist * 0.22, 0));
          const vTarget = controls.getVirtualTarget?.() ?? tmpEarthWorldPos.clone();
          controls.setVirtualPosition?.(vTarget.clone().add(camOffset));
        }
      }
    };

    return {
      id: `earthsat:${sat.noradId || sat.index}:${sat.name}`,
      name: sat.name,
      wikiName: resolveSatelliteWikiName(sat),
      kind: 'dso',
      badge: `${sat.flag} ${sat.group.toUpperCase()}`,
      subtitle: `${sat.flag} ${sat.country} · ${sat.purpose} · ${Math.round(sat.altitudeKm).toLocaleString()} km`,
      color: sat.constellationColor,
      fallbackSummary: sat.summary,
      object: {
        mesh: earthMesh,
        data: { name: sat.name, radius: 0.05 },
        type: 'planet',
      },
      getFacts: () => [
        { label: 'Country', value: `${sat.flag} ${sat.country}` },
        { label: 'Operator', value: sat.operator },
        { label: 'Function', value: sat.purpose },
        { label: 'Satellite System', value: sat.groupLabel },
        ...(sat.noradId > 0 ? [{ label: 'NORAD ID', value: `#${sat.noradId}` }] : []),
        { label: 'Altitude', value: `${Math.round(sat.altitudeKm).toLocaleString()} km` },
        { label: 'Velocity', value: `${sat.velocityKmS.toFixed(2)} km/s` },
        { label: 'Period', value: periodStr },
        { label: 'Inclination', value: `${sat.inclinationDeg.toFixed(1)}°` },
        { label: 'Sub-Satellite', value: `${latStr}, ${lonStr}` },
        { label: 'Horizon Footprint', value: `±${Math.round(sat.footprintRadiusKm).toLocaleString()} km` },
      ],
      customGoTo: focusSatAroundEarth,
      customLookAt: () => {
        selectEarthSatelliteByIndex(sat.index, { autoShowLayer: true, emitInspect: true });
        if (camera && controls && getEarthSatelliteWorldPos(sat.index, tmpSatWorldPos)) {
          camera.lookAt(tmpSatWorldPos);
          controls.update();
        }
      },
    };
  }

  function openMissionInExplorer(missionId: string): void {
    if (document.body.classList.contains('is-mobile')) {
      window.dispatchEvent(new CustomEvent('whiterabbit:mobile-open-explore'));
    } else {
      ensureExplorerAutoHeight();
      windowManager.showWindow('explorer-window');
    }
    const expWin = windowManager.getWindow('explorer-window');
    expWin?.controller?.selectTab?.('missions');
    window.dispatchEvent(
      new CustomEvent('mission-selected', { detail: { missionId } })
    );
  }

  function buildAstronautEntry(a: AstronautProfile): FinderEntry {
    const primaryMissionId = a.missionIds[0];
    const secondaryMissionId = a.missionIds[1];
    return {
      id: `astronaut:${a.id}`,
      name: a.name,
      wikiName: a.wikiName,
      kind: 'dso',
      badge: `${a.flag} ${t('Astronaut')}`,
      subtitle: `${a.missionNames.join(', ')} · ${a.roles[0] ?? t('Crew')}`,
      color: '#ffd080',
      fallbackSummary: a.summary,
      object: {
        mesh: sun,
        data: { name: a.name, radius: 1 },
        type: 'star',
      },
      isPortrait: true,
      portraitFlag: a.flag,
      primaryActionLabel: `🚀 ${a.missionNames[0]}`,
      secondaryActionLabel: secondaryMissionId ? `🚀 ${a.missionNames[1]}` : undefined,
      getFacts: () => [
        { label: t('Country'), value: `${a.flag} ${a.country}` },
        { label: t('Role'), value: a.roles.join(' / ') },
        { label: t('Missions'), value: a.missionNames.join(', ') },
        { label: t('Agency'), value: a.agencies.join(' / ') },
        { label: t('First Flight'), value: String(a.firstFlightYear) },
      ],
      customGoTo: () => {
        if (primaryMissionId) openMissionInExplorer(primaryMissionId);
      },
      customLookAt: secondaryMissionId
        ? () => {
            openMissionInExplorer(secondaryMissionId);
          }
        : undefined,
    };
  }

  function buildExoPlanetEntry(sys: ExoplanetSystem, pl: ExoplanetRecord): FinderEntry {
    return {
      id: `exo-planet:${sys.host}:${pl.name}`,
      name: pl.name,
      wikiName: pl.name,
      kind: 'planet',
      badge: 'Exoplanet',
      subtitle: `${sys.host} · ${sys.distPc.toFixed(1)} pc · ${pl.periodDays ? `${pl.periodDays.toFixed(1)} d` : `${(pl.aAu ?? 0).toFixed(3)} AU`}`,
      color: '#6ce8c2',
      fallbackSummary: `Confirmed exoplanet ${pl.name} orbiting ${sys.host} (${(sys.distPc * 3.26156).toFixed(1)} light-years away) at ${(pl.aAu ?? 0).toFixed(3)} AU.`,
      object: { mesh: sun, data: { name: pl.name, radius: 1 }, type: 'planet' },
      getFacts: () => [
        { label: 'Host Star', value: sys.host },
        { label: 'Distance', value: `${(sys.distPc * 3.26156).toFixed(1)} ly` },
        { label: 'Semi-Major Axis', value: pl.aAu ? `${pl.aAu.toFixed(4)} AU` : '—' },
        { label: 'Orbital Period', value: pl.periodDays ? `${pl.periodDays.toFixed(2)} d` : '—' },
        { label: 'Radius', value: pl.radiusEarth ? `${pl.radiusEarth.toFixed(2)} R⊕` : '—' },
        { label: 'Eq. Temp', value: pl.eqTempK ? `${Math.round(pl.eqTempK)} K` : '—' },
      ],
      customGoTo: () => {
        if (camera && controls) focusExoplanet(sys, pl.name, camera, controls);
      },
    };
  }

  function buildExoSystemEntry(sys: ExoplanetSystem): FinderEntry {
    return {
      id: `exo:${sys.host}`,
      name: `${sys.host} (${sys.planets.length} exoplanets)`,
      wikiName: sys.host,
      kind: 'star',
      badge: 'Exoplanet System',
      subtitle: `${sys.distPc.toFixed(1)} pc · ${sys.planets.map((p) => p.name).slice(0, 3).join(', ')}`,
      color: '#4de0a8',
      fallbackSummary: `Confirmed NASA exoplanet system ${sys.host} at ${(sys.distPc * 3.26156).toFixed(1)} light-years hosting ${sys.planets.length} known planet(s).`,
      object: { mesh: sun, data: { name: sys.host, radius: 5 }, type: 'star' },
      getFacts: () => [
        { label: 'Distance', value: `${(sys.distPc * 3.26156).toFixed(1)} ly` },
        { label: 'Planets', value: String(sys.planets.length) },
        { label: 'Innermost a', value: `${(sys.planets[0]?.aAu ?? 0).toFixed(3)} AU` },
        { label: 'Eq. Temp', value: sys.planets[0]?.eqTempK ? `${sys.planets[0].eqTempK} K` : '—' },
      ],
      customGoTo: () => {
        if (camera && controls) focusExoplanetSystem(sys, camera, controls);
      },
    };
  }

  function buildSunEntry(): FinderEntry {
    return {
      id: 'sun',
      name: 'Sun',
      wikiName: 'Sun',
      kind: 'sun',
      badge: 'G2V Star',
      subtitle: 'Solar System Center',
      color: '#ffdd66',
      fallbackSummary:
        'Our G2V main-sequence star containing 99.86% of the Solar System’s mass, radiating energy from core nuclear fusion.',
      object: { mesh: sun, data: { name: 'Sun', radius: 5 }, type: 'sun' },
      getFacts: () => {
        const base = sunData.fields.slice(0, 6);
        const live = calculateSunLiveData();
        if (live?.distanceAU) {
          base.push({ label: 'Dist to Earth', value: `${live.distanceAU} AU` });
        }
        if (live?.lightTime) {
          base.push({ label: 'Light Time', value: `${live.lightTime} min` });
        }
        return base.slice(0, 8);
      },
      spectralType: 'G2V',
    };
  }

  function buildPlanetEntry(p: PlanetWrapper): FinderEntry {
    const isDwarf = p.data.type === 'dwarf';
    const badge = isDwarf ? 'Dwarf Planet' : p.data.category || 'Planet';
    const periodYr = p.data.period ? `${(p.data.period / 365.25).toFixed(1)} yr` : '';
    const temp = p.data.details?.temp ? ` · ${p.data.details.temp}` : '';
    return {
      id: `planet:${p.data.name}`,
      name: p.data.name,
      wikiName: p.data.name,
      kind: isDwarf ? 'dwarf' : 'planet',
      badge,
      subtitle: `${badge}${periodYr ? ` · ${periodYr}` : ''}${temp}`,
      color: hexNumToCss(p.data.color),
      fallbackSummary: `${p.data.name} is a ${badge.toLowerCase()} in our Solar System with a radius of ${formatDecimal(p.data.radius * 6371)} km.`,
      object: { mesh: p.mesh, data: p.data, type: 'planet' },
      getFacts: () => formatPlanetFacts(p.data),
      planetWrapper: p,
    };
  }

  function buildMoonEntry(m: { mesh: THREE.Mesh; data: MoonData }, parentName: string): FinderEntry {
    return {
      id: `moon:${parentName}:${m.data.name}`,
      name: m.data.name,
      wikiName: m.data.name,
      kind: 'moon',
      badge: `Moon of ${parentName}`,
      subtitle: `Moon of ${parentName}${m.data.diameter ? ` · ⌀ ${formatDecimal(m.data.diameter)} km` : ''}`,
      color: '#cfd8e6',
      fallbackSummary: `${m.data.name} is a natural satellite orbiting ${parentName} with an orbital period of ${m.data.period.toFixed(2)} days.`,
      object: { mesh: m.mesh, data: m.data, type: 'moon' },
      getFacts: () => formatMoonFacts(m.data, parentName),
      moonData: m.data,
    };
  }

  const DSO_TO_EXTRAGALACTIC_ID: Record<string, string> = {
    M31: 'm31',
    M33: 'm33',
    M13: 'm13',
    M51: 'm51',
    M81: 'm81',
    M82: 'm82',
    M87: 'm87',
    M101: 'm101',
    M104: 'm104',
    LMC: 'lmc',
    SMC: 'smc',
    'NGC 5128': 'cen_a',
    'NGC 5139': 'omega_cen',
    'NGC 253': 'ngc253',
  };

  function buildDsoEntry(d: DeepSkyObjectData, dsoGroup: THREE.Group | undefined): FinderEntry {
    const dummyMesh = new THREE.Mesh();
    dummyMesh.position.set(
      (d.dirX ?? 0) * DSO_SHELL_RADIUS,
      (d.dirY ?? 0) * DSO_SHELL_RADIUS,
      (d.dirZ ?? 0) * DSO_SHELL_RADIUS
    );
    const displayName = d.name && d.name !== d.id ? `${d.id} — ${d.name}` : d.id;
    const distStr =
      d.distLy >= 1_000_000
        ? `${(d.distLy / 1_000_000).toFixed(1)} Mly`
        : `${d.distLy.toLocaleString('en-US')} ly`;
    const galactic3DId = resolveGalacticDso3DId(d.id);
    const extragalId = DSO_TO_EXTRAGALACTIC_ID[d.id.toUpperCase()];
    const entry: FinderEntry = {
      id: `dso:${d.id}`,
      name: displayName,
      wikiName: d.name && d.name !== d.id ? d.name : d.id,
      catalogId: d.id,
      kind: 'dso',
      badge: galactic3DId ? `${d.type || 'Deep Sky'} · 3D` : d.type || 'Deep Sky',
      subtitle: `${d.type} · ${distStr} · mag ${d.mag.toFixed(1)}`,
      color: getDsoAccentColor(d.type),
      fallbackSummary: `${displayName} is a ${d.type.toLowerCase()} located approximately ${distStr} from Earth (apparent magnitude ${d.mag.toFixed(1)}).`,
      object: {
        mesh: dummyMesh,
        data: { name: displayName, radius: 1 },
        type: 'star',
        onSelect: () => {
          if (dsoGroup && !dsoGroup.visible) {
            dsoGroup.visible = true;
            config.showDeepSky = true;
            emitDisplaySyncEvent();
          }
        },
      },
      getFacts: () => formatDsoFacts(d),
      dsoData: d,
      dsoType: d.type,
      customGoTo: () => {
        if (!controls) return;
        if (galactic3DId && flyToGalacticDso3D(galactic3DId, controls)) {
          return;
        }
        if (extragalId && flyToExtragalacticLandmark(extragalId, controls)) {
          return;
        }
        // Sky-chart DSO reticle on background celestial sphere: ensure DSO layer visible & center view on it
        if (dsoGroup) dsoGroup.visible = true;
        config.showDeepSky = true;
        emitDisplaySyncEvent();
        performLookAt(entry);
        showFocusNotification(`Centered on ${displayName} (Sky Chart)`);
      },
    };
    return entry;
  }

  function buildStarEntry(s: StarData): FinderEntry {
    const bayer = typeof s.bayer === 'string' ? s.bayer : '';
    const conCode = typeof s.constellation === 'string' ? s.constellation : '';
    const bayerFull = bayer && conCode ? `${bayer} ${conCode}` : bayer;
    const displayName = s.name || bayerFull || (s.hd ? `HD ${s.hd}` : `HIP ${s.hip}`);
    const x = (s.x ?? 0) * PARSEC_TO_SCENE;
    const y = (s.z ?? 0) * PARSEC_TO_SCENE;
    const z = -(s.y ?? 0) * PARSEC_TO_SCENE;
    const dummyMesh = new THREE.Mesh();
    dummyMesh.position.set(x, y, z);

    const ly = s.distance ? s.distance * 3.26156 : null;
    const distStr = ly ? `${ly.toLocaleString('en-US', { maximumFractionDigits: ly < 20 ? 1 : 0 })} ly` : '';
    const conName = conCode
      ? CONSTELLATION_NAMES[conCode as keyof typeof CONSTELLATION_NAMES] || conCode
      : '';
    const spec = s.spectralType || 'Star';
    return {
      id: `star:${s.id ?? displayName}`,
      name: displayName,
      wikiName: s.name || displayName,
      kind: 'star',
      badge: spec,
      subtitle: [spec, distStr, conName].filter(Boolean).join(' · '),
      color: getSpectralColor(s.spectralType),
      fallbackSummary: `${displayName} is a ${spec} star${conName ? ` in ${conName}` : ''}${distStr ? `, located ${distStr} from the Solar System` : ''}.`,
      object: {
        mesh: dummyMesh,
        data: { name: displayName, radius: s.radius || 1 },
        type: 'star',
      },
      getFacts: () => formatStarFacts(s),
      starData: s,
      spectralType: s.spectralType,
    };
  }

  function buildBinaryEntry(sys: BinaryStarSystemRecord): FinderEntry {
    const isBh = sys.kind === 'black_hole';
    const x = sys.x * PARSEC_TO_SCENE;
    const y = sys.z * PARSEC_TO_SCENE;
    const z = -sys.y * PARSEC_TO_SCENE;
    const dummyMesh = new THREE.Mesh();
    dummyMesh.position.set(x, y, z);

    const ly = sys.distPc * 3.26156;
    const distStr = `${ly.toLocaleString('en-US', { maximumFractionDigits: ly < 30 ? 2 : 0 })} ly`;
    const periodStr =
      sys.periodDays >= 730
        ? `${(sys.periodDays / 365.25).toFixed(1)} yr`
        : `${sys.periodDays.toFixed(1)} d`;

    return {
      id: `dr4bin:${sys.id}`,
      name: sys.name,
      wikiName: sys.name.replace(/\s*A\s*\/\s*B/i, '').replace(/^Gaia-BH(\d+)/i, 'Gaia BH$1'),
      kind: 'star',
      badge: isBh ? `Gaia DR4 BH (${sys.secondary.mass.toFixed(1)} M☉)` : '3D Binary · DR4',
      subtitle: isBh
        ? `Black Hole Binary · ${distStr} · P=${periodStr}`
        : `${sys.primary.spec} + ${sys.secondary.spec} · ${distStr} · P=${periodStr}`,
      color: isBh ? '#b68cff' : getSpectralColor(sys.primary.spec),
      fallbackSummary: sys.summary,
      object: {
        mesh: dummyMesh,
        data: { name: sys.name, radius: 5 },
        type: 'star',
      },
      spectralType: sys.primary.spec,
      getFacts: () => [
        { label: 'Distance', value: distStr },
        { label: 'Primary', value: `${sys.primary.spec} (${sys.primary.mass.toFixed(2)} M☉)` },
        {
          label: isBh ? 'Black Hole' : 'Companion',
          value: isBh
            ? `${sys.secondary.mass.toFixed(1)} M☉ (Dormant BH)`
            : `${sys.secondary.spec} (${sys.secondary.mass.toFixed(2)} M☉)`,
        },
        { label: 'Orbital Period', value: periodStr },
        { label: 'Eccentricity', value: sys.ecc.toFixed(3) },
        { label: 'Semi-Major Axis', value: `${sys.semiMajorAxisAU.toFixed(2)} AU` },
        { label: 'Catalog', value: sys.catalog },
      ],
      customGoTo: () => {
        if (!camera || !controls) return;
        const binCtrl = getActiveBinaryStarOrbits();
        if (!binCtrl) return;
        config.enableBinaryStarOrbits = true;
        getActiveStarCloseup()?.clear();
        const target = binCtrl.activateSystem(sys);
        focusOnObject(target as FocusableObject, camera, controls);
        showFocusNotification(
          isBh
            ? `🕳️ ${sys.name} · ${sys.secondary.mass.toFixed(1)} M☉ Gaia DR4 Black Hole Binary`
            : `✨ ${sys.name} · 3D Keplerian Binary Orbit`
        );
      },
    };
  }

  function buildFleetEntryForInspector(item: FleetObjectEntry): FinderEntry {
    const catLabel = t(formatFleetCategoryLabel(item.category));
    const accent =
      item.category === 'launchpad'
        ? '#bba0ff'
        : item.category === 'dsn'
          ? '#6ef2a8'
          : item.category === 'lander'
            ? '#ff9a6e'
            : item.category === 'telescope'
              ? '#ffdf80'
              : '#7ef5ff';
    const orgOrCountry = item.country ?? item.agency;
    return {
      id: `fleet:${item.id}`,
      name: item.name,
      wikiName: item.name.replace(/\s*\(.*?\)\s*/g, '').trim(),
      kind: 'dso',
      badge: catLabel,
      subtitle: `${t(item.parentBody)} · ${orgOrCountry ?? catLabel}`,
      color: accent,
      fallbackSummary: item.summary,
      launchpadId: item.category === 'launchpad' ? item.id.replace(/^launch_/, '') : undefined,
      object: { mesh: item.mesh, data: { name: item.name, radius: 1 }, type: 'planet' },
      getFacts: () => [
        { label: t('Parent Body'), value: t(item.parentBody) },
        { label: t('Category'), value: catLabel },
        ...(orgOrCountry
          ? [{ label: item.country ? t('Location') : t('Agency'), value: orgOrCountry }]
          : []),
        ...(item.surface
          ? [
              {
                label: t('Coordinates'),
                value: formatSurfaceCoords(item.surface.latDeg, item.surface.lonDeg),
              },
            ]
          : []),
        { label: t('Size'), value: `${item.realSizeMeters} m` },
      ],
      customGoTo: () => {
        if (camera && controls) focusSpacecraftFleetEntry(item, camera, controls);
      },
      customLookAt: () => {
        if (!camera || !controls) return;
        const scenePos = getSpacecraftFleetEntryWorldPos(item, camera);
        if (!scenePos) return;
        if (isFocusModeActive()) exitFocusMode(controls);
        const virtualPos = controls.localToWorld?.(scenePos) ?? scenePos;
        if (controls.setVirtualTarget) {
          controls.setVirtualTarget(virtualPos);
        } else {
          controls.target.copy(virtualPos);
          camera.lookAt(virtualPos);
        }
        controls.update();
      },
    };
  }

  function runSearch(rawQuery: string, category: FinderCategory): FinderEntry[] {
    const query = rawQuery.trim().toLowerCase();
    const matches: Array<{ entry: FinderEntry; rank: number }> = [];

    const useI18n = getLocale() !== 'en';
    const scoreText = (text: string): number => scoreLocalizedText(text, query, t, useI18n);

    // 1. Sun
    if ((category === 'all' || category === 'stars' || category === 'planets') && sun.visible) {
      const sc = scoreText('Sun');
      if (sc > 0 && (query.length > 0 || category === 'planets')) {
        matches.push({ entry: buildSunEntry(), rank: sc + 25 });
      }
    }

    // 2. Planets & Dwarf Planets
    if (category === 'all' || category === 'planets') {
      planets.forEach((p) => {
        if (!p.mesh.visible) return;
        const sc = Math.max(scoreText(p.data.name), scoreText(p.data.category || ''));
        if (sc > 0) {
          matches.push({
            entry: buildPlanetEntry(p),
            rank: sc + (p.data.type === 'dwarf' ? 8 : 20),
          });
        }
      });
    }

    // 3. Moons (search ALL moons including major/small moons even if currently hidden; Go To auto-reveals them!)
    if (category === 'all' || category === 'moons') {
      planets.forEach((p) => {
        if (!p.moons) return;
        p.moons.forEach((m) => {
          const sc = Math.max(
            scoreText(m.data.name),
            query ? scoreText(p.data.name) * 0.5 : 0
          );
          if (sc > 0) {
            const catBoost = m.data.category === 'largest' ? 14 : m.data.category === 'major' ? 10 : 6;
            matches.push({ entry: buildMoonEntry(m, p.data.name), rank: sc + catBoost });
          }
        });
      });
    }

    // 4. Deep-Sky Objects
    if (category === 'all' || category === 'dso') {
      const dsoGroup = starsRef.value?.userData?.deepSkyGroup as THREE.Group | undefined;
      const dsoList = dsoGroup?.userData?.dsoData as DeepSkyObjectData[] | undefined;
      if (dsoList && dsoList.length > 0) {
        let count = 0;
        const limit = category === 'dso' && !query ? 30 : 18;
        for (let i = 0; i < dsoList.length && count < limit; i++) {
          const d = dsoList[i];
          const aliases = getObserverSearchAliases(d.id, d.name);
          const sc = Math.max(
            scoreText(d.id),
            scoreText(d.name || ''),
            scoreText(d.desig || ''),
            scoreText(d.type || ''),
            ...aliases.map((al) => scoreText(al))
          );
          if (sc > 0) {
            matches.push({
              entry: buildDsoEntry(d, dsoGroup),
              rank: sc + (d.mag < 6 ? 12 : 4),
            });
            count++;
          }
        }
      }
    }

    // 5. Stars (from Gaia / HYG catalog)
    if ((category === 'all' || category === 'stars') && starsRef.value?.userData.starData) {
      const stars = starsRef.value.userData.starData as StarData[];
      const limit = category === 'stars' && !query ? 24 : 24;
      let count = 0;
      for (let i = 0; i < stars.length && count < limit; i++) {
        const s = stars[i];
        if (!query) {
          // When browsing Stars with empty query, showcase iconic named bright stars
          if (!s.name) continue;
          matches.push({
            entry: buildStarEntry(s),
            rank: 30 - (s.mag ?? 5),
          });
          count++;
          continue;
        }
        const name = s.name || '';
        const bayer = typeof s.bayer === 'string' ? s.bayer : '';
        const conCode = typeof s.constellation === 'string' ? s.constellation : '';
        const bayerFull = bayer && conCode ? `${bayer} ${conCode}` : bayer;
        const flam = s.flamsteed ? `${String(s.flamsteed)}${conCode ? ` ${conCode}` : ''}` : '';
        const hip = s.hip ? `hip ${s.hip}` : '';
        const hd = s.hd ? `hd ${s.hd}` : '';

        let sc = 0;
        const nameSc = name ? scoreText(name) : 0;
        if (nameSc > 0) sc = Math.max(sc, nameSc + 15);
        for (const al of getObserverSearchAliases(s.hip ? `HIP ${s.hip}` : undefined, name)) {
          const alSc = scoreText(al);
          if (alSc > 0) sc = Math.max(sc, alSc + 15);
        }
        if (bayerFull) sc = Math.max(sc, scoreText(bayerFull));
        if (flam) sc = Math.max(sc, scoreText(flam));
        if (hip && hip.includes(query)) sc = Math.max(sc, 50);
        if (hd && hd.includes(query)) sc = Math.max(sc, 50);
        if (String(s.hip) === query || String(s.hd) === query) sc = Math.max(sc, 85);

        if (sc > 0) {
          matches.push({
            entry: buildStarEntry(s),
            rank: sc + Math.max(0, 6 - (s.mag ?? 6)),
          });
          count++;
        }
      }
    }

    // 5b. ESA Gaia DR4 3D Binary Stars & Dormant Black Hole Binaries (Gaia BH1..BHn, Sirius A/B, Alpha Cen A/B...)
    if (category === 'all' || category === 'stars') {
      if (cachedDr4Binaries) {
        let binCount = 0;
        const binLimit = !query && category === 'stars' ? 6 : 16;
        for (const sys of cachedDr4Binaries) {
          if (binCount >= binLimit) break;
          if (!query) {
            if (
              sys.id === 'sirius' ||
              sys.id === 'alpha-centauri' ||
              sys.name === 'Gaia-BH1' ||
              sys.name === 'Gaia-BH2' ||
              sys.name === 'Gaia-BH3'
            ) {
              matches.push({ entry: buildBinaryEntry(sys), rank: sys.kind === 'black_hole' ? 42 : 38 });
              binCount++;
            }
            continue;
          }
          const kindKeywords =
            sys.kind === 'black_hole' ? 'black hole gaia bh dark companion' : 'binary double star orbit';
          const sc = Math.max(
            scoreText(sys.name),
            scoreText(sys.id),
            scoreText(sys.matchStarName || ''),
            scoreText(sys.candidateId || ''),
            scoreText(kindKeywords) * 0.72
          );
          if (sc >= 35) {
            const boost = sys.kind === 'black_hole' ? 28 : sys.matchStarName ? 24 : 10;
            matches.push({ entry: buildBinaryEntry(sys), rank: sc + boost });
            binCount++;
          }
        }
      } else if (!dr4BinariesLoadStarted) {
        dr4BinariesLoadStarted = true;
        void loadGaiaDr4Binaries().then((list) => {
          cachedDr4Binaries = list;
          if (searchInput.value.trim() || activeCategory === 'stars') renderResultsList();
          emitCosmicSearchIndexUpdated();
        });
      }
    }

    // 5c. 260 Live Earth Satellite Constellations (GPS, Galileo, GLONASS, GEO, Space Stations)
    if (category === 'satellites' || (category === 'all' && query)) {
      const satCatalog = getEarthConstellationCatalog();
      if (satCatalog.length === 0) {
        void ensureEarthConstellationsLoaded();
      } else {
        const activeGrp = category === 'satellites' ? getActiveEarthConstellationFilter() : 'all';
        const groupOrder: Record<string, number> = {
          stations: 5,
          gps: 4,
          galileo: 3,
          glonass: 2,
          geo: 1,
        };
        for (const sat of satCatalog) {
          if (activeGrp !== 'all' && sat.group !== activeGrp) continue;
          if (!query) {
            matches.push({
              entry: buildEarthSatelliteEntry(sat),
              rank: 30 + (groupOrder[sat.group] ?? 0) * 5,
            });
            continue;
          }
          const sc = Math.max(
            scoreText(sat.name),
            scoreText(sat.country) * 0.92,
            scoreText(sat.operator) * 0.88,
            scoreText(sat.purpose) * 0.9,
            scoreText(sat.groupLabel) * 0.82,
            scoreText(sat.group) * 0.8,
            sat.noradId > 0 ? scoreText(String(sat.noradId)) : 0,
            scoreText('Satellites') * 0.45
          );
          if (sc >= 32) {
            matches.push({
              entry: buildEarthSatelliteEntry(sat),
              rank: sc + (category === 'satellites' ? 24 : 16),
            });
          }
        }
      }
      // Also include Hero Earth Spacecraft (ISS, Hubble, Tiangong, Chandra, JWST, SOHO, DSCOVR, TESS) in Satellites tab
      // only when viewing All or Stations (or searching by keyword), so GPS/Galileo/GLONASS/GEO show pure constellation members.
      if (category === 'satellites') {
        const activeGrp = getActiveEarthConstellationFilter();
        if (query || activeGrp === 'all' || activeGrp === 'stations') {
          const fleets = getSpacecraftFleetEntries();
          for (const item of fleets) {
            if (item.category === 'launchpad' || item.category === 'dsn' || item.category === 'lander') continue;
            if (!query) {
              if (item.parentBody === 'Earth') {
                matches.push({ entry: buildFleetEntryForInspector(item), rank: 68 });
              }
            } else {
              const sc = Math.max(
                scoreText(item.name),
                scoreText(item.id),
                item.agency ? scoreText(item.agency) * 0.8 : 0,
                item.country ? scoreText(item.country) * 0.85 : 0
              );
              if (sc >= 32) {
                matches.push({ entry: buildFleetEntryForInspector(item), rank: sc + 26 });
              }
            }
          }
        }
      }
    }

    // 5d. Astronauts & Cosmonauts (all crewed mission crews with NASA/Wikimedia portraits & bios)
    if (category === 'astronauts' || (category === 'all' && query)) {
      const astronauts = getAstronautCatalog();
      for (const a of astronauts) {
        if (!query) {
          matches.push({
            entry: buildAstronautEntry(a),
            rank: 85 - Math.min(30, Math.max(0, a.firstFlightYear - 1960) * 0.35),
          });
        } else {
          const sc = Math.max(
            scoreText(a.name),
            ...a.missionNames.map((mn) => scoreText(mn) * 0.88),
            scoreText(a.country) * 0.78,
            ...a.roles.map((r) => scoreText(r) * 0.72),
            ...a.agencies.map((ag) => scoreText(ag) * 0.76),
            scoreText('astronaut astronauts cosmonaut taikonaut crew astronauten kosmonaut') * 0.65
          );
          if (sc >= 32) {
            matches.push({
              entry: buildAstronautEntry(a),
              rank: sc + (category === 'astronauts' ? 28 : 20),
            });
          }
        }
      }
    }

    if (query) {
      // 6. Spacecraft, Telescopes, Orbiters, Landers, Spaceports & DSN
      if (category === 'all') {
        const fleets = getSpacecraftFleetEntries();
        let fCount = 0;
        for (const item of fleets) {
          if (fCount >= 10) break;
          const catKeywords =
            item.category === 'launchpad'
              ? 'spaceport launchpad weltraumbahnhof startplatz rocket launches'
              : item.category === 'dsn'
                ? 'deep space network antenna dsn'
                : '';
          const sc = Math.max(
            scoreText(item.name),
            scoreText(item.id),
            catKeywords ? scoreText(catKeywords) * 0.78 : 0,
            item.country ? scoreText(item.country) * 0.7 : 0,
            scoreText(item.parentBody) * 0.4
          );
          if (sc >= 30) {
            matches.push({
              entry: buildFleetEntryForInspector(item),
              rank: sc + 18,
            });
            fCount++;
          }
        }

        // 6b. Iconic 3D Small Bodies, Binary Asteroids, Comets & Interstellar Visitors (16 sculpted objects)
        for (const sb of ICONIC_SMALL_BODY_CATALOG) {
          const sc = Math.max(
            scoreText(sb.fullname),
            scoreText(sb.id),
            scoreText(sb.orbitClass),
            ...sb.aliases.map((al) => scoreText(al))
          );
          if (sc >= 35) {
            const accent =
              sb.kind === 'interstellar'
                ? '#ff70d9'
                : sb.kind === 'comet'
                  ? '#62e8ff'
                  : '#ffc65c';
            matches.push({
              entry: {
                id: `smallbody:${sb.id}`,
                name: sb.fullname,
                wikiName: sb.wikiName,
                kind: 'dwarf',
                badge: sb.badge,
                subtitle: sb.orbitClass,
                color: accent,
                fallbackSummary: sb.summary,
                object: { mesh: sun, data: { name: sb.fullname, radius: 0.25 }, type: 'planet' },
                getFacts: () => [
                  { label: 'Class', value: sb.orbitClass },
                  { label: 'Type', value: sb.badge },
                  { label: '3D Model', value: sb.kind === 'comet' ? 'Sculpted + Dual Tail' : 'Sculpted 3D' },
                  { label: 'Orbit', value: 'Live JPL Keplerian' },
                ],
                customGoTo: () => {
                  if (camera && controls) {
                    void focusIconicSmallBody(sb.id, camera, controls);
                  }
                },
              },
              rank: sc + 20,
            });
          }
        }

        // 7. Extragalactic Landmarks (Andromeda, Virgo, Great Attractor, Coma, Laniakea, Shapley)
        let egCount = 0;
        for (const lm of EXTRAGALACTIC_LANDMARKS) {
          if (egCount >= 6) break;
          const sc = Math.max(scoreText(lm.name), scoreText(lm.id));
          if (sc >= 35) {
            const distLabel = lm.distMly < 1 ? `${Math.round(lm.distMly * 1000)}k ly` : `${lm.distMly.toFixed(1)} Mly`;
            matches.push({
              entry: {
                id: `extragal:${lm.id}`,
                name: lm.name,
                wikiName: lm.name,
                kind: 'dso',
                badge: lm.tier === 'supercluster' ? 'Supercluster' : 'Extragalactic',
                subtitle: `${lm.kind} · ${distLabel}`,
                color: '#ffb878',
                fallbackSummary: lm.summary,
                object: { mesh: sun, data: { name: lm.name, radius: 10 }, type: 'star' },
                getFacts: () => [
                  { label: 'Distance', value: distLabel },
                  { label: 'Diameter', value: `${lm.diameterMly.toFixed(2)} Mly` },
                  { label: 'Class', value: lm.kind },
                  { label: 'Scale Tier', value: lm.tier },
                ],
                customGoTo: () => {
                  if (!controls) return;
                  if (resolveGalacticDso3DId(lm.id) && flyToGalacticDso3D(lm.id, controls)) {
                    return;
                  }
                  flyToExtragalacticLandmark(lm.id, controls);
                },
                customLookAt: () => {
                  if (!camera || !controls) return;
                  if (isFocusModeActive()) exitFocusMode(controls);
                  const [mx, my, mz] = raDecDistMlyToEqMpc(lm.raDeg, lm.decDeg, lm.distMly);
                  const dir = new THREE.Vector3(mx, my, mz).normalize().multiplyScalar(DSO_SHELL_RADIUS);
                  if (config.referencePlane === 'Ecliptic') {
                    dir.applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0));
                  }
                  if (controls.setVirtualTarget) {
                    controls.setVirtualTarget(dir);
                  } else {
                    controls.target.copy(dir);
                    camera.lookAt(dir);
                  }
                  controls.update();
                },
              },
              rank: sc + 10,
            });
            egCount++;
          }
        }

        // 7b. Hero 3D Galactic Nebulae, Clusters & Sagittarius A* (not already listed in Messier catalog, e.g. Helix, Carina, Double Cluster)
        const existingMatchIds = new Set(matches.map((m) => m.entry.id.toUpperCase()));
        // 7a. 6,500+ Named Real 3D NGC / IC / Messier Galaxies (OpenNGC + Cosmicflows-4 + 2MRS)
        if (category === 'all' || category === 'dso') {
          if (cachedNamedGalaxies) {
            let ngCount = 0;
            const seenNames = new Set(matches.map((m) => m.entry.name.toUpperCase()));
            for (const gal of cachedNamedGalaxies) {
              if (ngCount >= 14) break;
              const sc = Math.max(
                scoreText(gal.name),
                scoreText(gal.id),
                scoreText(gal.commonName || ''),
                scoreText(gal.messier || ''),
                scoreText(gal.hubble) * 0.6
              );
              if (sc < 40) continue;
              const dispName = gal.commonName ? `${gal.name} (${gal.commonName})` : gal.name;
              if (seenNames.has(gal.name.toUpperCase()) || seenNames.has(dispName.toUpperCase())) {
                continue;
              }
              seenNames.add(dispName.toUpperCase());
              const morphLabel = morphCodeLabel(gal.morphCode);
              matches.push({
                entry: {
                  id: `ngcgal:${gal.id}`,
                  name: dispName,
                  wikiName: gal.commonName || gal.name,
                  kind: 'dso',
                  badge: `${gal.hubble} · 3D Galaxy`,
                  subtitle: `${morphLabel} · ${gal.distMly.toFixed(1)} Mly · Ø ${Math.round(gal.diamKly)} kly`,
                  color: gal.morphCode === 2 ? '#ffd28a' : '#8fd4ff',
                  fallbackSummary: `${dispName} is a ${gal.hubble} ${morphLabel.toLowerCase()} located ${gal.distMly.toFixed(1)} million light-years away (diameter ~${Math.round(gal.diamKly)}k ly, inclination ${Math.round(gal.incDeg)}°).`,
                  object: { mesh: sun, data: { name: dispName, radius: 10 }, type: 'star' },
                  dsoType: 'Galaxy',
                  getFacts: () => [
                    { label: 'Distance', value: `${gal.distMly.toFixed(1)} Mly` },
                    { label: 'Hubble Type', value: `${gal.hubble} (${morphLabel})` },
                    { label: 'Diameter', value: `${Math.round(gal.diamKly).toLocaleString('en-US')}k ly` },
                    { label: 'Inclination / PA', value: `${Math.round(gal.incDeg)}° / ${Math.round(gal.paDeg)}°` },
                    { label: 'Apparent Mag', value: gal.mag.toFixed(1) },
                    ...(gal.con ? [{ label: 'Constellation', value: gal.con }] : []),
                    { label: 'Catalog', value: 'OpenNGC + Cosmicflows-4' },
                  ],
                  customGoTo: () => {
                    if (controls) {
                      getActiveGalaxyCloseup3D()?.flyToNamedGalaxy(gal, controls);
                    }
                  },
                },
                rank: sc + (gal.commonName ? 16 : 6),
              });
              ngCount++;
            }
          } else if (!namedGalaxiesLoadStarted) {
            namedGalaxiesLoadStarted = true;
            void loadNamedGalaxiesCatalog().then((list) => {
              cachedNamedGalaxies = list;
              if (searchInput.value.trim()) renderResultsList();
              emitCosmicSearchIndexUpdated();
            });
          }
        }
        for (const g3d of GALACTIC_DSO_3D_CATALOG) {
          const alreadyListed = g3d.catalogAliases.some((al) => existingMatchIds.has(`DSO:${al.toUpperCase()}`));
          if (alreadyListed) continue;
          const sc = Math.max(
            scoreText(g3d.name),
            ...g3d.catalogAliases.map((al) => scoreText(al))
          );
          if (sc >= 35) {
            matches.push({
              entry: {
                id: `gal3d:${g3d.id}`,
                name: g3d.name,
                wikiName: g3d.name,
                kind: 'dso',
                badge: '3D Deep Sky',
                subtitle: `${g3d.distLy.toLocaleString('en-US')} ly · Ø ${g3d.diameterLy} ly`,
                color: '#ff96c2',
                fallbackSummary: g3d.summary,
                object: { mesh: sun, data: { name: g3d.name, radius: 1 }, type: 'star' },
                getFacts: () => [
                  { label: 'Distance', value: `${g3d.distLy.toLocaleString('en-US')} ly` },
                  { label: 'Diameter', value: `${g3d.diameterLy} ly` },
                  { label: 'RA / Dec', value: `${g3d.raDeg.toFixed(1)}° / ${g3d.decDeg.toFixed(1)}°` },
                  { label: 'Model', value: '3D Volumetric' },
                ],
                customGoTo: () => {
                  if (controls) flyToGalacticDso3D(g3d.id, controls);
                },
              },
              rank: sc + 14,
            });
          }
        }

        // 8. Confirmed Exoplanet Systems & Individual Exoplanets (404 hosts / 651 planets, lazily cached)
        if (cachedExoSystems) {
          let exSysCount = 0;
          let exPlanetCount = 0;
          for (const sys of cachedExoSystems) {
            const hostScore = scoreText(sys.host);
            let bestPlanetScore = 0;
            for (const pl of sys.planets) {
              const pSc = scoreText(pl.name);
              if (pSc > bestPlanetScore) bestPlanetScore = pSc;
              const effPlScore = Math.max(pSc, hostScore >= 50 ? hostScore - 6 : 0);
              if (effPlScore >= 35 && exPlanetCount < 12) {
                matches.push({
                  entry: buildExoPlanetEntry(sys, pl),
                  rank: effPlScore + (pSc > hostScore ? 22 : 12),
                });
                exPlanetCount++;
              }
            }

            const sysScore = Math.max(hostScore, bestPlanetScore);
            if (sysScore >= 35 && exSysCount < 8) {
              matches.push({
                entry: buildExoSystemEntry(sys),
                rank: sysScore + 16,
              });
              exSysCount++;
            }
          }
        } else if (!exoLoadStarted) {
          exoLoadStarted = true;
          void loadExoplanetSystems().then((list) => {
            cachedExoSystems = list;
            if (searchInput.value.trim()) renderResultsList();
            emitCosmicSearchIndexUpdated();
          });
        }

        // 9. Planetary Nomenclature (1,495 official USGS/IAU craters, mountains & basins)
        if (cachedNomenclature) {
          let nCount = 0;
          for (const [bodyKey, feats] of Object.entries(cachedNomenclature)) {
            for (const f of feats) {
              if (nCount >= 8) break;
              const sc = scoreText(f.n);
              if (sc >= 40) {
                const bodyCap = bodyKey.charAt(0).toUpperCase() + bodyKey.slice(1);
                matches.push({
                  entry: {
                    id: `nom:${bodyKey}:${f.n}`,
                    name: `${f.n} (${bodyCap})`,
                    wikiName: f.n,
                    kind: 'dso',
                    badge: f.t || 'Surface Feature',
                    subtitle: `${bodyCap} · ${f.lat.toFixed(1)}°, ${f.lon.toFixed(1)}° · Ø ${Math.round(f.d)} km`,
                    color: '#9be8ff',
                    fallbackSummary: `Official USGS/IAU ${f.t} on ${bodyCap} (diameter ${f.d.toFixed(1)} km at ${f.lat.toFixed(2)}°N, ${f.lon.toFixed(2)}°E).`,
                    object: { mesh: sun, data: { name: f.n, radius: 1 }, type: 'planet' },
                    getFacts: () => [
                      { label: 'World', value: bodyCap },
                      { label: 'Type', value: f.t || 'Feature' },
                      { label: 'Diameter', value: `${f.d.toFixed(1)} km` },
                      { label: 'Coords', value: `${f.lat.toFixed(1)}°, ${f.lon.toFixed(1)}°` },
                    ],
                    customGoTo: () => {
                      if (camera && controls) {
                        focusAndFlyToFeature(bodyCap, f, planets, camera, controls);
                      }
                    },
                  },
                  rank: sc + 8,
                });
                nCount++;
              }
            }
            if (nCount >= 8) break;
          }
        } else if (!nomLoadStarted) {
          nomLoadStarted = true;
          void loadNomenclatureDataset().then((ds) => {
            cachedNomenclature = ds?.bodies ?? null;
            if (searchInput.value.trim()) renderResultsList();
            emitCosmicSearchIndexUpdated();
          });
        }

        // 10. Planck CMB Horizon (Observable Universe Edge)
        const cmbScore = Math.max(
          scoreText('Planck CMB Horizon'),
          scoreText('Cosmic Microwave Background'),
          scoreText('Observable Universe'),
          scoreText('Urknall')
        );
        if (cmbScore >= 40) {
          matches.push({
            entry: {
              id: 'cmb',
              name: 'Planck CMB Horizon',
              wikiName: 'Cosmic microwave background',
              kind: 'dso',
              badge: 'Cosmology',
              subtitle: '46.3 Gly Observable Universe Edge · Big Bang Echo',
              color: '#ff9457',
              fallbackSummary:
                'The Cosmic Microwave Background horizon at 46.3 billion light-years — ancient thermal radiation emitted 380,000 years after the Big Bang (ESA Planck).',
              object: { mesh: sun, data: { name: 'Planck CMB Horizon', radius: 10 }, type: 'star' },
              getFacts: () => [
                { label: 'Radius', value: '46.3 Gly' },
                { label: 'Epoch', value: '380,000 yr post-Big Bang' },
                { label: 'Redshift', value: 'z ≈ 1089' },
                { label: 'Temperature', value: '2.7255 K' },
              ],
              customGoTo: () => {
                if (getCameraMode() === 'surface') setCameraMode('orbit');
                exitFocusMode(controls, true);
                config.showExtragalactic = true;
                config.showCmbHorizon = true;
                const distScene = ((28000 * 1_000_000) / 3.261563777) * PARSEC_TO_SCENE;
                const dir = new THREE.Vector3(0.18, 0.48, 0.86).normalize();
                const origin = new THREE.Vector3(0, 0, 0);
                controls.resetMomentum?.();
                controls.setVirtualTarget?.(origin);
                controls.syncGalacticPivot?.(origin);
                controls.setVirtualPosition?.(dir.multiplyScalar(distScene));
              },
            },
            rank: cmbScore + 18,
          });
        }

        // 11. Built-in Guided Planetarium Tours
        for (const tour of BUILTIN_TOURS) {
          const sc = Math.max(
            scoreText(tour.title),
            scoreText(tour.subtitle),
            scoreText('Tour') * 0.6
          );
          if (sc >= 40) {
            matches.push({
              entry: {
                id: `tour:${tour.id}`,
                name: tour.title,
                wikiName: tour.title,
                kind: 'dso',
                badge: 'Tour',
                subtitle: tour.subtitle,
                color: '#ffd670',
                fallbackSummary: `${tour.title} — ${tour.subtitle} (${tour.steps.length} chapters).`,
                object: { mesh: sun, data: { name: tour.title, radius: 1 }, type: 'star' },
                getFacts: () => [
                  { label: 'Type', value: 'Guided Tour' },
                  { label: 'Chapters', value: `${tour.steps.length}` },
                ],
                customGoTo: () => {
                  startBuiltinTour(tour.id);
                },
              },
              rank: sc + 14,
            });
          }
        }
      }
    }

    matches.sort((a, b) => b.rank - a.rank);

    // Deduplicate overlapping catalog entries (e.g. Messier vs 3D DSO vs OpenNGC) keeping highest rank
    const maxListItems = category === 'satellites' ? 80 : 32;
    const seenKeys = new Set<string>();
    const deduped: FinderEntry[] = [];
    for (const m of matches) {
      const norm = m.entry.name.trim().toLowerCase();
      if (seenKeys.has(m.entry.id) || seenKeys.has(norm)) continue;
      seenKeys.add(m.entry.id);
      seenKeys.add(norm);
      deduped.push(m.entry);
      if (deduped.length >= maxListItems) break;
    }
    return deduped;
  }

  function findHighlightEntry(key: string): FinderEntry | null {
    if (key === 'Sun') return buildSunEntry();
    const planet = planets.find((p) => p.data.name === key);
    if (planet) return buildPlanetEntry(planet);
    for (const p of planets) {
      const moon = p.moons?.find((m) => m.data.name === key);
      if (moon) return buildMoonEntry(moon, p.data.name);
    }
    const dsoGroup = starsRef.value?.userData?.deepSkyGroup as THREE.Group | undefined;
    const dsoList = dsoGroup?.userData?.dsoData as DeepSkyObjectData[] | undefined;
    const dso = dsoList?.find((d) => d.id === key);
    if (dso) return buildDsoEntry(dso, dsoGroup);
    const stars = starsRef.value?.userData.starData as StarData[] | undefined;
    const star = stars?.find((s) => s.name === key);
    if (star) return buildStarEntry(star);
    return null;
  }

  function renderHighlights(): void {
    highlightsEl.innerHTML = '';
    const title = document.createElement('div');
    title.className = 'finder-section-label';
    title.textContent = 'Quick Highlights';
    highlightsEl.appendChild(title);

    const chips = document.createElement('div');
    chips.className = 'finder-chips';

    for (const key of QUICK_HIGHLIGHT_KEYS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'finder-chip';
      btn.textContent =
        key === 'M31'
          ? 'M31 Andromeda'
          : key === 'M42'
            ? 'M42 Orion'
            : key === 'Sgr A*'
              ? 'Sgr A*'
              : key;
      btn.onclick = () => {
        const entry = findHighlightEntry(key);
        if (entry) selectEntry(entry);
      };
      chips.appendChild(btn);
    }
    highlightsEl.appendChild(chips);
  }

  function renderResultsList(): void {
    const query = searchInput.value.trim();
    const shouldShowHighlights = !selectedEntry && query.length === 0 && activeCategory === 'all';
    root.classList.toggle('has-detail', Boolean(selectedEntry));
    syncSatGroupBar();

    highlightsEl.style.display = shouldShowHighlights ? 'block' : 'none';
    if (shouldShowHighlights) {
      renderHighlights();
      listEl.style.display = 'none';
      return;
    }

    if (selectedEntry) {
      listEl.style.display = 'none';
      return;
    }

    currentResults = runSearch(query, activeCategory);
    activeResultIndex = currentResults.length > 0 ? 0 : -1;

    listEl.innerHTML = '';
    listEl.style.display = 'flex';

    if (currentResults.length === 0) {
      listEl.innerHTML = `<div class="finder-empty">No celestial objects found for “${escapeHtml(query)}”</div>`;
      return;
    }

    currentResults.forEach((entry, idx) => {
      const item = document.createElement('div');
      item.className = `finder-item find-item${idx === activeResultIndex ? ' active' : ''}`;
      item.setAttribute('role', 'option');
      item.innerHTML = `
        <span class="finder-item-dot" style="background:${entry.color}; box-shadow:0 0 6px ${entry.color}88;"></span>
        <div class="finder-item-text">
          <div class="finder-item-name">${escapeHtml(entry.name)}</div>
          <div class="finder-item-sub">${escapeHtml(entry.subtitle)}</div>
        </div>
        <span class="finder-item-badge">${escapeHtml(entry.badge)}</span>
      `;
      item.onmouseenter = () => {
        activeResultIndex = idx;
        syncListHighlight();
      };
      item.onclick = () => selectEntry(entry);
      listEl.appendChild(item);
    });
  }

  function syncListHighlight(): void {
    const items = listEl.querySelectorAll('.finder-item');
    items.forEach((el, i) => {
      el.classList.toggle('active', i === activeResultIndex);
    });
  }

  function buildFallbackVisualHtml(entry: FinderEntry): string {
    if (entry.isPortrait) {
      return `
        <div class="finder-portrait-fallback">
          <span class="finder-portrait-emoji" aria-hidden="true">👨‍🚀</span>
          ${entry.portraitFlag ? `<span class="finder-portrait-flag">${escapeHtml(entry.portraitFlag)}</span>` : ''}
        </div>`;
    }
    if (
      entry.kind === 'sun' ||
      entry.kind === 'planet' ||
      entry.kind === 'dwarf' ||
      entry.kind === 'moon'
    ) {
      const texUrl = getLocalTextureUrl(entry.wikiName);
      if (texUrl) {
        const glow = entry.kind === 'sun' ? `0 0 28px ${entry.color}88` : `inset -18px -10px 24px rgba(0,0,0,0.78), 0 0 18px ${entry.color}33`;
        return `<div class="finder-globe-fallback" style="background-image:url('${texUrl}'); box-shadow:${glow};"></div>`;
      }
    }

    if (entry.kind === 'star') {
      const c = getSpectralColor(entry.spectralType);
      return `
        <div class="finder-star-fallback" style="--star-col:${c};">
          <div class="finder-star-spike-h"></div>
          <div class="finder-star-spike-v"></div>
          <div class="finder-star-core"></div>
        </div>`;
    }

    const accent = getDsoAccentColor(entry.dsoType);
    return `
      <div class="finder-dso-fallback" style="--dso-col:${accent};">
        <div class="finder-dso-glow"></div>
      </div>`;
  }

  function ensureEntryVisible(entry: FinderEntry): void {
    const mesh = entry.object?.mesh;
    if (!mesh) return;
    if (entry.kind === 'moon') {
      mesh.visible = true;
      if (mesh.parent) mesh.parent.visible = true;
      const cat = (entry.object.data as { category?: string })?.category;
      if (cat === 'major') config.showMajorMoons = true;
      else if (cat === 'small') config.showSmallMoons = true;
      else config.showLargestMoons = true;
    } else if (entry.kind === 'dwarf') {
      mesh.visible = true;
      if (entry.name === 'Planet Nine') {
        config.showPlanetNine = true;
        if (mesh.parent) mesh.parent.visible = true;
      } else {
        config.showDwarfPlanets = true;
      }
    }
  }

  function buildObserverSkyTarget(entry: FinderEntry): ObserverSkyTarget | null {
    if (!camera) return null;
    const tiltX = config.referencePlane === 'Ecliptic' ? THREE.MathUtils.degToRad(-23.44) : 0;
    const tiltEuler = new THREE.Euler(tiltX, 0, 0);

    let raDeg: number | undefined;
    let decDeg: number | undefined;
    if (entry.dsoData && Number.isFinite(entry.dsoData.ra) && Number.isFinite(entry.dsoData.dec)) {
      raDeg = entry.dsoData.ra;
      decDeg = entry.dsoData.dec;
    } else if (entry.starData) {
      const sx = entry.starData.x ?? 0;
      const sy = entry.starData.y ?? 0;
      const sz = entry.starData.z ?? 0;
      const r = Math.hypot(sx, sy, sz);
      if (r > 1e-6) {
        raDeg = ((THREE.MathUtils.radToDeg(Math.atan2(sy, sx)) % 360) + 360) % 360;
        decDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, sz / r))));
      }
    }

    const getWorldDir = (): THREE.Vector3 | null => {
      if (!camera) return null;
      if (entry.kind === 'star' || entry.kind === 'dso') {
        const localPos = entry.object.mesh.position.clone();
        if (localPos.lengthSq() < 1e-12) return null;
        return localPos.applyEuler(tiltEuler).normalize();
      }
      if (entry.object.mesh) {
        entry.object.mesh.updateWorldMatrix(true, false);
        const wp = new THREE.Vector3();
        entry.object.mesh.getWorldPosition(wp);
        wp.sub(camera.position);
        if (wp.lengthSq() < 1e-12) return null;
        return wp.normalize();
      }
      return null;
    };

    // P1-02: Derive equatorial RA/Dec for moving objects (Sun, Moon, Planets) so rise/set/best-time predictions work!
    let getRaDecAtDate: ((d: Date) => { raDeg: number; decDeg: number } | null) | undefined;
    if (entry.kind === 'sun') {
      getRaDecAtDate = approxSunRaDecDeg;
      const sunNow = approxSunRaDecDeg(config.date);
      raDeg = sunNow.raDeg;
      decDeg = sunNow.decDeg;
    } else if (raDeg === undefined || decDeg === undefined) {
      const wd = getWorldDir();
      if (wd) {
        const invTilt = new THREE.Euler(-tiltX, 0, 0, 'XYZ');
        const eq = wd.clone().applyEuler(invTilt).normalize();
        // Scene equatorial mapping: +X = RA 0h, +Z = RA 6h (or -Z), +Y = +Dec
        raDeg = ((THREE.MathUtils.radToDeg(Math.atan2(-eq.z, eq.x)) % 360) + 360) % 360;
        decDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, eq.y))));
      }
    }

    // Localize target display name for reticle & top nav banner in DE/EN (LG-5A polish)
    const localizedName =
      getLocale() === 'de'
        ? entry.name
            .replace(/Pleiades\s*\(Seven Sisters\)/i, 'Plejaden (Siebengestirn)')
            .replace(/Orion Nebula/i, 'Orionnebel')
            .replace(/Andromeda Galaxy/i, 'Andromedagalaxie')
            .replace(/Crab Nebula/i, 'Krebsnebel')
            .replace(/Ring Nebula/i, 'Ringnebel')
            .replace(/Lagoon Nebula/i, 'Lagunennebel')
            .replace(/Eagle Nebula/i, 'Adlernebel')
            .replace(/Whirlpool Galaxy/i, 'Whirlpool-Galaxie')
        : entry.name;

    return {
      id: entry.id,
      name: localizedName,
      subtitle: entry.subtitle,
      kind: entry.kind,
      catalogId: entry.catalogId,
      raDeg,
      decDeg,
      getRaDecAtDate,
      getWorldDir,
    };
  }

  function performLookAt(entry: FinderEntry): void {
    if (!camera || !controls) return;
    ensureEntryVisible(entry);

    // LG-5A: In Looking Glass (surface mode), NEVER exit focus mode or hijack OrbitControls!
    if (getCameraMode() === 'surface') {
      const bridge = getLookingGlassNavigationBridge();
      const skyTarget = buildObserverSkyTarget(entry);
      const obs = bridge?.getObserverContext();
      if (bridge && skyTarget && obs?.active) {
        const isDe = getLocale() === 'de';
        const vis = computeObserverVisibility({
          latDeg: obs.latDeg,
          lonDeg: obs.lonDeg,
          date: obs.date,
          worldDir: skyTarget.getWorldDir(),
          zenithWorld: obs.zenithWorld,
          northWorld: obs.northWorld,
          eastWorld: obs.eastWorld,
          sunWorld: obs.sunWorld,
          raDeg: skyTarget.raDeg,
          decDeg: skyTarget.decDeg,
          getRaDecAtDate: skyTarget.getRaDecAtDate,
          kind: skyTarget.kind,
          isSun: entry.kind === 'sun',
          locale: isDe ? 'de' : 'en',
        });
        if (!vis.isAboveHorizon && !obs.freeSkyView) {
          showFocusNotification(
            isDe
              ? `${entry.name} steht derzeit unter dem Horizont (${vis.altitudeDeg.toFixed(1)}°).`
              : `${entry.name} is currently below the horizon (${vis.altitudeDeg.toFixed(1)}°).`
          );
          return;
        }
        bridge.slewToSkyTarget(skyTarget, { showReticle: true, allowBelowHorizon: obs.freeSkyView });
        return;
      }
    }

    if (isFocusModeActive()) {
      exitFocusMode(controls);
    }

    const target = entry.object;
    const tiltX = config.referencePlane === 'Ecliptic' ? THREE.MathUtils.degToRad(-23.44) : 0;

    if (entry.kind === 'star' || entry.kind === 'dso') {
      // Stars and DSOs use Equatorial local coordinates rotated by universeGroup's Ecliptic tilt
      const worldPos = target.mesh.position.clone().applyEuler(new THREE.Euler(tiltX, 0, 0));
      if (controls.setVirtualTarget) {
        controls.setVirtualTarget(worldPos);
        controls.update();
      } else {
        controls.target.copy(worldPos);
        camera.lookAt(worldPos);
        controls.update();
      }
      return;
    }

    const scenePos = new THREE.Vector3();
    if (target.mesh) {
      if (target.mesh.getWorldPosition) {
        target.mesh.getWorldPosition(scenePos);
      } else {
        scenePos.copy(target.mesh.position);
      }
    }

    if (controls.setVirtualTarget) {
      const virtualPos = controls.localToWorld?.(scenePos);
      if (virtualPos) controls.setVirtualTarget(virtualPos);
      controls.update();
    } else {
      controls.target.copy(scenePos);
      camera.lookAt(scenePos);
      controls.update();
    }
  }

  function performGoTo(entry: FinderEntry): void {
    if (!camera || !controls) return;
    ensureEntryVisible(entry);
    if (entry.kind === 'star' && entry.starData) {
      // Automatically upgrade iconic/DR4 binaries (e.g. Sirius, Alpha Centauri, Procyon, Albireo) to full 3D Keplerian binary orbits!
      const binCtrl = getActiveBinaryStarOrbits();
      if (binCtrl && config.enableBinaryStarOrbits !== false && cachedDr4Binaries) {
        const norm = entry.name.trim().toLowerCase();
        const hip = entry.starData.hip;
        const binMatch = cachedDr4Binaries.find(
          (b) =>
            (hip && b.hip === hip) ||
            (norm && (b.matchStarName?.toLowerCase() === norm || b.name.toLowerCase() === norm))
        );
        if (binMatch) {
          getActiveStarCloseup()?.clear();
          const binTarget = binCtrl.activateSystem(binMatch);
          focusOnObject(binTarget as FocusableObject, camera, controls);
          return;
        }
      }
      binCtrl?.clear();
      const closeup = getActiveStarCloseup();
      if (closeup) {
        const starTarget = closeup.activateStar(entry.starData, entry.name);
        focusOnObject(starTarget as FocusableObject, camera, controls);
        return;
      }
    }
    getActiveBinaryStarOrbits()?.clear();
    focusOnObject(entry.object as FocusableObject, camera, controls);
  }

  let activeToggleSync: (() => void) | null = null;
  window.addEventListener(DISPLAY_SYNC_EVENT, () => {
    activeToggleSync?.();
  });
  window.addEventListener(EARTH_ATLAS_CHANGE_EVENT, () => {
    activeToggleSync?.();
  });
  window.addEventListener(FOCUS_CHANGE_EVENT, () => {
    activeToggleSync?.();
  });
  window.addEventListener(CAMERA_MODE_CHANGE_EVENT, () => {
    activeToggleSync?.();
  });
  window.addEventListener('whiterabbit:autoscale-changed', () => {
    activeToggleSync?.();
  });

  function buildBodyToggles(entry: FinderEntry): BodyToggleSpec[] {
    const toggles: BodyToggleSpec[] = [];
    const mesh = entry.object?.mesh;

    // 1. Earth: streamlined core toggles + dedicated Earth Atlas window (PC Globe, Maps, Science, Borders)
    if (entry.kind === 'planet' && entry.name === 'Earth') {
      const atlasCount = getActiveEarthAtlasLayerCount();
      toggles.push(
        {
          id: 'earth-atlas-open',
          icon: '🌍',
          label: atlasCount > 0 ? `Earth Atlas (${atlasCount})` : 'Earth Atlas…',
          title: 'Open Earth Atlas: PC Globe statistics, Street/Hybrid/NASA maps, Tectonic Plates, Live Earthquakes, Volcanoes, Submarine Cables & Borders',
          isActive: () => atlasCount > 0,
          toggle: () => {
            openEarthAtlasWindow();
          },
        },
        {
          id: 'earth-clouds',
          icon: '☁️',
          label: 'Clouds',
          title: 'Toggle Earth 8K 3D cloud deck & proxy clouds',
          isActive: () => config.earthClouds,
          toggle: () => {
            config.earthClouds = !config.earthClouds;
            updateEarthDisplay(planets);
            emitDisplaySyncEvent();
          },
        },
        {
          id: 'earth-night-lights',
          icon: '✨',
          label: 'Night Lights',
          title: 'Toggle 500m NASA Black Marble city lights on Earth night side',
          isActive: () => config.earthNightLights,
          toggle: () => {
            config.earthNightLights = !config.earthNightLights;
            updateEarthDisplay(planets);
            emitDisplaySyncEvent();
          },
        },
        {
          id: 'earth-borders',
          icon: '🗺️',
          label: 'Nations',
          title: 'Toggle 1:10m 3D country borders, country names & capitals (more levels in Earth Atlas)',
          isActive: () => config.earthBorders,
          toggle: () => {
            config.earthBorders = !config.earthBorders;
            emitDisplaySyncEvent();
          },
        },
        {
          id: 'earth-satellites',
          icon: '📡',
          label: 'Satellites',
          title: 'Toggle Earth artificial satellites (260 NORAD TLE constellations + ISS, Hubble, Tiangong)',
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
        }
      );
    } else if (mesh && (entry.kind === 'planet' || entry.kind === 'dwarf' || entry.kind === 'moon')) {
      // S2 atmosphere toggle for Mars & Venus
      const s2Globe = getS2GlobeForMesh(mesh);
      if (s2Globe?.hasAtmosphere()) {
        toggles.push({
          id: 's2-atmosphere',
          icon: '🌫️',
          label: 'Atmosphere',
          title: `Toggle ${entry.name} atmospheric halo`,
          isActive: () =>
            s2Globe.atmosphereEnabledOverride !== null
              ? s2Globe.atmosphereEnabledOverride
              : (s2Globe.getAtmosphereLayer()?.atmosphereEnabled ?? true),
          toggle: () => {
            const current =
              s2Globe.atmosphereEnabledOverride !== null
                ? s2Globe.atmosphereEnabledOverride
                : (s2Globe.getAtmosphereLayer()?.atmosphereEnabled ?? true);
            const next = !current;
            s2Globe.atmosphereEnabledOverride = next;
            const layer = s2Globe.getAtmosphereLayer();
            if (layer) layer.atmosphereEnabled = next;
          },
        });
      }
    }

    // 2. Sun magnetic field & solar wind toggles
    if (entry.kind === 'sun') {
      const parentGroup = sun.parent;
      const sunFieldBasic = parentGroup?.getObjectByName('SunMagneticFieldBasic');
      if (sunFieldBasic) {
        toggles.push({
          id: 'sun-mag-basic',
          icon: '🔆',
          label: 'Magnetic Field',
          title: 'Toggle solar coronal magnetic dipole field',
          isActive: () => sunFieldBasic.visible,
          toggle: () => {
            const next = !sunFieldBasic.visible;
            sunFieldBasic.visible = next;
            config.showSunMagneticFieldBasic = next;
          },
        });
      }
      const solarWind = parentGroup?.getObjectByName('MagneticField');
      if (solarWind) {
        toggles.push({
          id: 'sun-solar-wind',
          icon: '🌬️',
          label: 'Solar Wind',
          title: 'Toggle heliospheric Parker spiral magnetic field',
          isActive: () => solarWind.visible,
          toggle: () => {
            const next = !solarWind.visible;
            solarWind.visible = next;
            config.showSunMagneticField = next;
          },
        });
      }
      const sunAxis = (sun as unknown as { axisLine?: THREE.Object3D }).axisLine;
      if (sunAxis) {
        toggles.push({
          id: 'sun-axis',
          icon: '🧭',
          label: 'Axis',
          title: 'Toggle Sun rotational axis',
          isActive: () => sunAxis.visible,
          toggle: () => {
            sunAxis.visible = !sunAxis.visible;
          },
        });
      }
      toggles.push({
        id: 'sun-grid',
        icon: '🌐',
        label: 'Lat/Lon Grid',
        title: 'Toggle heliographic latitude/longitude grid on Sun',
        isActive: () => isGraticuleVisibleForBody('Sun'),
        toggle: () => {
          setGraticuleVisibleForBody('Sun', !isGraticuleVisibleForBody('Sun'));
        },
      });
    }

    // 3. Per-body Magnetic Field, Rings, Orbit & Axis for Planets, Dwarf Planets & Moons
    if (mesh && (entry.kind === 'planet' || entry.kind === 'dwarf' || entry.kind === 'moon')) {
      const magField = mesh.getObjectByName('MagneticField');
      if (magField) {
        toggles.push({
          id: 'body-magnetic-field',
          icon: '🧲',
          label: 'Magnetic Field',
          title: `Toggle ${entry.name} magnetosphere`,
          isActive: () => magField.visible,
          toggle: () => {
            magField.visible = !magField.visible;
          },
        });
      }

      const ringMesh = mesh.getObjectByName('PlanetaryRing');
      if (ringMesh) {
        toggles.push({
          id: 'body-rings',
          icon: '🪐',
          label: 'Rings',
          title: `Toggle ${entry.name} ring system`,
          isActive: () => ringMesh.visible,
          toggle: () => {
            ringMesh.visible = !ringMesh.visible;
          },
        });
      }

      const orbitObj = entry.planetWrapper?.orbitLine ?? entry.moonData?.orbitLine ?? null;
      if (orbitObj) {
        const planetData = entry.planetWrapper?.data;
        const isOrbitShown = (): boolean => {
          if (planetData && planetData.orbitVisibleOverride !== undefined) {
            return planetData.orbitVisibleOverride;
          }
          return orbitObj.visible;
        };
        toggles.push({
          id: 'body-orbit',
          icon: '⭕',
          label: 'Orbit',
          title: `Toggle ${entry.name} orbital path`,
          isActive: isOrbitShown,
          toggle: () => {
            const next = !isOrbitShown();
            if (planetData) {
              planetData.orbitVisibleOverride = next;
            }
            orbitObj.visible = next;
          },
        });
      }

      const axisObj = entry.planetWrapper?.data.axisLine ?? entry.moonData?.axisLine ?? null;
      if (axisObj) {
        toggles.push({
          id: 'body-axis',
          icon: '🧭',
          label: 'Axis',
          title: `Toggle ${entry.name} rotational axis`,
          isActive: () => axisObj.visible,
          toggle: () => {
            axisObj.visible = !axisObj.visible;
          },
        });
      }

      toggles.push({
        id: 'body-grid',
        icon: '🌐',
        label: 'Lat/Lon Grid',
        title: `Toggle latitude/longitude coordinate grid on ${entry.name}`,
        isActive: () => isGraticuleVisibleForBody(entry.name),
        toggle: () => {
          setGraticuleVisibleForBody(entry.name, !isGraticuleVisibleForBody(entry.name));
        },
      });

      if (hasSurfaceLabelsForBody(entry.name)) {
        toggles.push({
          id: 'body-surface-labels',
          icon: '🏷️',
          label: 'Surface Labels',
          title: `Toggle official USGS/IAU surface labels on ${entry.name}`,
          isActive: () => isSurfaceLabelsVisibleForBody(entry.name),
          toggle: () => {
            setSurfaceLabelsVisibleForBody(
              entry.name,
              !isSurfaceLabelsVisibleForBody(entry.name)
            );
          },
        });
      }

      // Artificial orbiters, satellites & surface landers (Moon, Mars, Mercury, Venus, Ceres)
      if (entry.name !== 'Earth' && hasSpacecraftForBody(entry.name)) {
        toggles.push(
          {
            id: 'body-satellites',
            icon: '📡',
            label: 'Satellites',
            title: `Toggle artificial orbiters & spacecraft around ${entry.name}`,
            isActive: () => isSpacecraftVisibleForBody(entry.name),
            toggle: () => {
              setSpacecraftVisibleForBody(entry.name, !isSpacecraftVisibleForBody(entry.name));
              emitDisplaySyncEvent();
            },
          },
          {
            id: 'body-sat-trails',
            icon: '🌠',
            label: 'Trails',
            title: `Toggle short fading orbital trails behind ${entry.name} spacecraft`,
            isActive: () => config.showSpacecraftTrails && isSpacecraftVisibleForBody(entry.name),
            isDimmed: () => !isSpacecraftVisibleForBody(entry.name),
            toggle: () => {
              if (!isSpacecraftVisibleForBody(entry.name)) {
                setSpacecraftVisibleForBody(entry.name, true);
                config.showSpacecraftTrails = true;
              } else {
                config.showSpacecraftTrails = !config.showSpacecraftTrails;
              }
              emitDisplaySyncEvent();
            },
          }
        );
      }
    }

    // 4. Scientifically grounded 1/8 Interior Cutaway for 17 Solar System worlds (Sun, Planets, Major Moons, Pluto, Ceres)
    const cutawayMesh = entry.kind === 'sun' ? sun : mesh;
    if (
      cutawayMesh &&
      (entry.kind === 'sun' || entry.kind === 'planet' || entry.kind === 'dwarf' || entry.kind === 'moon') &&
      hasCutawayForBody(entry.name)
    ) {
      toggles.push({
        id: 'body-cutaway',
        icon: '🌋',
        label: 'Cutaway',
        title: `Toggle 1/8 interior cutaway of ${entry.name} (time-synced internal structure)`,
        isActive: () => isCutawayActiveForBody(entry.name),
        toggle: () => {
          const next = !isCutawayActiveForBody(entry.name);
          setCutawayActiveForBody(entry.name, next);
          if (entry.name === 'Earth') {
            updateEarthDisplay(planets);
          }
          emitDisplaySyncEvent();
          // If focused on this body and viewing the far side, swing smoothly to face the open 1/8 octant
          if (next && camera && controls && getFocusedObject()?.mesh === cutawayMesh) {
            cutawayMesh.updateWorldMatrix(true, false);
            const bodyPos = new THREE.Vector3();
            const bodyQ = new THREE.Quaternion();
            cutawayMesh.getWorldPosition(bodyPos);
            cutawayMesh.getWorldQuaternion(bodyQ);
            const invQ = bodyQ.clone().invert();
            const camLocal = camera.position.clone().sub(bodyPos).applyQuaternion(invQ).normalize();
            const facingCutaway = (camLocal.x + camLocal.y + camLocal.z) * 0.57735;
            if (facingCutaway < 0.55) {
              const baseRadius =
                entry.kind === 'sun'
                  ? 4.65
                  : entry.planetWrapper?.data.radius ?? entry.moonData?.radius ?? 1;
              flyToSurfaceLatLon(
                cutawayMesh,
                baseRadius,
                28,
                -45,
                `${entry.name} Interior Cutaway`,
                camera,
                controls,
                2.55
              );
            }
          }
        },
      });

      // Worlds without Surface Labels (Sun, Gas & Ice Giants) get an explicit toggle for cutaway layer names (OFF by default)
      if (!hasSurfaceLabelsForBody(entry.name)) {
        toggles.push({
          id: 'body-interior-labels',
          icon: '🏷️',
          label: 'Layer Labels',
          title: `Toggle interior layer callouts for ${entry.name} cutaway`,
          isActive: () =>
            isCutawayActiveForBody(entry.name) && isInteriorLabelsVisibleForBody(entry.name),
          isDimmed: () => !isCutawayActiveForBody(entry.name),
          toggle: () => {
            if (!isCutawayActiveForBody(entry.name)) {
              setCutawayActiveForBody(entry.name, true);
              setInteriorLabelsVisibleForBody(entry.name, true);
            } else {
              setInteriorLabelsVisibleForBody(
                entry.name,
                !isInteriorLabelsVisibleForBody(entry.name)
              );
            }
            emitDisplaySyncEvent();
          },
        });
      }
    }

    return toggles;
  }

  function selectEntry(entry: FinderEntry): void {
    selectedEntry = entry;
    root.classList.add('has-detail');
    syncSatGroupBar();
    entry.object.onSelect?.();
    searchInput.value = entry.name;
    clearBtn.style.display = 'flex';
    highlightsEl.style.display = 'none';
    listEl.style.display = 'none';
    detailEl.style.display = 'flex';

    const facts = entry.getFacts();
    const factsHtml = facts
      .map(
        (f) => `
        <div class="finder-stat">
          <span class="finder-stat-label">${escapeHtml(f.label)}</span>
          <span class="finder-stat-value" title="${escapeHtml(f.value)}">${escapeHtml(f.value)}</span>
        </div>`
      )
      .join('');

    const bodyToggles = buildBodyToggles(entry);
    const isSolarSystemBody =
      entry.kind === 'sun' || Boolean(entry.planetWrapper) || Boolean(entry.moonData);
    const scalePresetHtml = isSolarSystemBody
      ? `
        <div class="finder-scale-preset" title="Global Solar System scale preset for all planets, moons & Sun">
          <span class="finder-scale-label">Scale</span>
          <div class="finder-scale-segmented" role="group" aria-label="Solar System Scale Preset">
            <button type="button" class="finder-scale-btn" data-scale-preset="Artistic" title="Artistic overview scale (Planets 500×, Sun 20×)">Artistic</button>
            <button type="button" class="finder-scale-btn" data-scale-preset="Realistic" title="True 1:1 physical scale for all planets, moons & Sun">1:1 Real</button>
          </div>
        </div>`
      : '';
    const togglesSectionHtml =
      bodyToggles.length > 0 || isSolarSystemBody
        ? `
      <div class="finder-toggles-section">
        <div class="finder-toggles-header">
          <div class="finder-section-label">Display Layers</div>
          ${scalePresetHtml}
        </div>
        ${bodyToggles.length > 0 ? '<div class="finder-toggles-row"></div>' : ''}
      </div>`
        : '';

    const supportsStationary =
      entry.kind === 'planet' ||
      entry.kind === 'dwarf' ||
      entry.kind === 'moon' ||
      entry.kind === 'sun';
    const supportsSurface =
      entry.kind === 'planet' || entry.kind === 'dwarf' || entry.kind === 'moon';
    const isGasOrIceGiant =
      entry.badge.toLowerCase().includes('giant');
    const stationaryLabel = entry.name === 'Earth' ? '🛰️ Geostationary' : '🛰️ Stationary';
    const stationaryTitle =
      entry.name === 'Earth'
        ? "Lock camera to Earth's rotation (hover stationary above one location)"
        : `Lock camera to ${entry.name}'s rotation (surface-stationary orbit)`;
    const stationaryBtnHtml = supportsStationary
      ? `<button type="button" id="btn-stationary" class="finder-btn finder-btn-stationary" title="${escapeHtml(stationaryTitle)}">${stationaryLabel}</button>`
      : '';
    const surfaceLabel = isGasOrIceGiant ? '☁️ Horizon' : '🏔️ Surface';
    const surfaceTitle = isGasOrIceGiant
      ? `Hover above ${entry.name}'s upper cloud deck and look around 360°`
      : `Land above ${entry.name}'s 3D terrain and look around the horizon (WASD = glide, Drag = look)`;
    const surfaceBtnHtml = supportsSurface
      ? `<button type="button" id="btn-surface" class="finder-btn finder-btn-surface" title="${escapeHtml(surfaceTitle)}">${surfaceLabel}</button>`
      : '';
    const skyViewBtnHtml =
      supportsSurface && !isGasOrIceGiant
        ? `<button type="button" id="btn-sky-view" class="finder-btn" title="Looking Glass — Through the glass, into the cosmos. Stand on ${escapeHtml(entry.name)} and observe the real starry sky, horizon compass & eclipses">🔭 Looking Glass</button>`
        : '';

    const hasSecondaryActions = Boolean(stationaryBtnHtml || surfaceBtnHtml || skyViewBtnHtml);
    const secondaryActionsHtml = hasSecondaryActions
      ? `<div class="finder-actions finder-actions-secondary">${stationaryBtnHtml}${surfaceBtnHtml}${skyViewBtnHtml}</div>`
      : '';

    const lgBridge = getCameraMode() === 'surface' ? getLookingGlassNavigationBridge() : null;
    const lgCtx = lgBridge?.getObserverContext() ?? null;
    const lgSkyTarget = lgCtx?.active && !entry.isPortrait ? buildObserverSkyTarget(entry) : null;
    const isDe = getLocale() === 'de';
    const localeCode: 'de' | 'en' = isDe ? 'de' : 'en';
    const lgVis =
      lgCtx && lgSkyTarget
        ? computeObserverVisibility({
            latDeg: lgCtx.latDeg,
            lonDeg: lgCtx.lonDeg,
            date: lgCtx.date,
            worldDir: lgSkyTarget.getWorldDir(),
            zenithWorld: lgCtx.zenithWorld,
            northWorld: lgCtx.northWorld,
            eastWorld: lgCtx.eastWorld,
            sunWorld: lgCtx.sunWorld,
            raDeg: lgSkyTarget.raDeg,
            decDeg: lgSkyTarget.decDeg,
            getRaDecAtDate: lgSkyTarget.getRaDecAtDate,
            kind: lgSkyTarget.kind,
            isSun: entry.kind === 'sun',
            locale: localeCode,
          })
        : null;

    const formatUtcHm = (d: Date) =>
      `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;

    let actionsStackHtml = '';
    if (lgVis && lgSkyTarget && lgBridge && lgCtx) {
      const isTracked = lgBridge.getTrackedTargetId() === lgSkyTarget.id;
      const isFreeSky = lgBridge.isFreeSkyViewActive();
      const canShowNow = lgVis.isAboveHorizon || isFreeSky;
      const recFov = recommendedObserverFovDeg(entry.kind, entry.catalogId, entry.name);
      let statusIcon = '🟢';
      let statusLine = isDe
        ? `Sichtbar · Höhe ${lgVis.altitudeDeg.toFixed(1)}° · Azimut ${lgVis.azimuthDeg.toFixed(0)}° (${lgVis.compassLabel})`
        : `Visible · Alt ${lgVis.altitudeDeg.toFixed(1)}° · Az ${lgVis.azimuthDeg.toFixed(0)}° (${lgVis.compassLabel})`;
      let subLine = lgVis.isCircumpolar
        ? isDe
          ? 'Zirkumpolar von diesem Standort (geht nicht unter).'
          : 'Circumpolar from this location (never sets).'
        : lgVis.nextSetDate
          ? isDe
            ? `Untergang: ${formatUtcHm(lgVis.nextSetDate)}`
            : `Sets: ${formatUtcHm(lgVis.nextSetDate)}`
          : '';
      if (lgVis.state === 'NEVER_RISES_AT_LOCATION') {
        statusIcon = '🔴';
        statusLine = isDe
          ? `Von diesem Standort (${lgCtx.latDeg.toFixed(1)}°) nicht sichtbar`
          : `Never rises from this location (${lgCtx.latDeg.toFixed(1)}°)`;
        subLine =
          (isDe
            ? `Bleibt stets unter dem Horizont (max. ${lgVis.maxAltitudeDeg.toFixed(1)}°).`
            : `Always below the horizon (max ${lgVis.maxAltitudeDeg.toFixed(1)}°).`) +
          (lgVis.recommendedSite
            ? isDe
              ? ` Empfohlener Standort: ${lgVis.recommendedSite.label}.`
              : ` Recommended site: ${lgVis.recommendedSite.label}.`
            : '');
      } else if (lgVis.state === 'SEASONALLY_UNFAVORABLE') {
        statusIcon = '🟣';
        const reasonText =
          lgVis.seasonalReason === 'bright_summer_night'
            ? isDe
              ? 'helle Sommernacht / keine astronomische Dunkelheit'
              : 'bright summer night / no dark sky'
            : lgVis.seasonalReason === 'no_dark_overlap'
              ? isDe
                ? 'keine Überschneidung von Dunkelheit & Objekthöhe'
                : 'no overlap of dark sky & object altitude'
              : isDe
                ? `sonnennah${lgVis.sunSeparationDeg !== null ? ` (${lgVis.sunSeparationDeg.toFixed(0)}°)` : ''}`
                : `near the Sun${lgVis.sunSeparationDeg !== null ? ` (${lgVis.sunSeparationDeg.toFixed(0)}°)` : ''}`;
        statusLine = isDe
          ? `Saisonal ungünstig (Höhe ${lgVis.altitudeDeg.toFixed(1)}°, ${reasonText})`
          : `Seasonally unfavorable (Alt ${lgVis.altitudeDeg.toFixed(1)}°, ${reasonText})`;
        subLine = lgVis.nextBestNightDate
          ? isDe
            ? `Nächste gute Nachtsicht: ${lgVis.nextBestNightDate.toISOString().slice(0, 10)} ${formatUtcHm(lgVis.nextBestNightDate)}`
            : `Next good night view: ${lgVis.nextBestNightDate.toISOString().slice(0, 10)} ${formatUtcHm(lgVis.nextBestNightDate)}`
          : isDe
            ? 'Aktuell nicht dunkel beobachtbar.'
            : 'Currently not darkly observable.';
      } else if (lgVis.state === 'BELOW_HORIZON') {
        statusIcon = '🟠';
        statusLine = isDe
          ? `Unter dem Horizont (Höhe ${lgVis.altitudeDeg.toFixed(1)}°)`
          : `Below horizon (Alt ${lgVis.altitudeDeg.toFixed(1)}°)`;
        const parts: string[] = [];
        if (lgVis.nextRiseDate) parts.push(`${isDe ? 'Aufgang' : 'Rises'}: ${formatUtcHm(lgVis.nextRiseDate)}`);
        if (lgVis.nextBestNightDate) parts.push(`${isDe ? 'Beste Nachtsicht' : 'Best dark view'}: ${formatUtcHm(lgVis.nextBestNightDate)}`);
        subLine = parts.join(' · ') || (isDe ? 'Später am Beobachtungsort sichtbar.' : 'Visible later from this site.');
      } else if (lgVis.state === 'DAYLIGHT') {
        statusIcon = '☀️';
        statusLine = isDe
          ? `Über dem Horizont (${lgVis.altitudeDeg.toFixed(1)}° · ${lgVis.compassLabel}), aber Tageslicht`
          : `Above horizon (${lgVis.altitudeDeg.toFixed(1)}° · ${lgVis.compassLabel}), daylight`;
        subLine = lgVis.nextBestNightDate
          ? `${isDe ? 'Nächste dunkle Beobachtungszeit' : 'Next dark observation time'}: ${formatUtcHm(lgVis.nextBestNightDate)}`
          : isDe
            ? 'Sonne steht über dem Horizont.'
            : 'Sun is above the horizon.';
      } else if (lgVis.state === 'LOW_VISIBILITY') {
        statusIcon = '🟡';
        statusLine = isDe
          ? `Horizontnah (Höhe ${lgVis.altitudeDeg.toFixed(1)}° · ${lgVis.compassLabel}) — starke Extinktion`
          : `Low near horizon (Alt ${lgVis.altitudeDeg.toFixed(1)}° · ${lgVis.compassLabel}) — strong extinction`;
        subLine = lgVis.nextBestNightDate
          ? `${isDe ? 'Höher am Himmel um' : 'Higher in sky at'} ${formatUtcHm(lgVis.nextBestNightDate)}`
          : isDe
            ? 'Steht sehr tief über dem Horizont.'
            : 'Very close to the horizon.';
      }

      const jumpDate = lgVis.nextBestNightDate || lgVis.nextRiseDate;
      const showJumpBtn = Boolean(
        jumpDate &&
          lgVis.state !== 'NEVER_RISES_AT_LOCATION' &&
          lgVis.state !== 'VISIBLE'
      );
      const showTimeLapseBtn = Boolean(
        lgVis.state === 'BELOW_HORIZON' || lgVis.state === 'DAYLIGHT' || lgVis.state === 'LOW_VISIBILITY'
      );
      const showAltSiteBtn = Boolean(lgVis.recommendedSite);
      const showFreeSkyBtn = !lgVis.isAboveHorizon || isFreeSky;
      const disabledAttr = !canShowNow ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : '';

      actionsStackHtml = `
        <div class="finder-lg-status" style="padding:8px 10px;border-radius:8px;background:rgba(20,30,48,0.72);border:1px solid rgba(110,165,235,0.28);margin-bottom:8px;font-size:12px;line-height:1.4;">
          <div style="font-weight:600;color:#e8f1ff;">${statusIcon} ${escapeHtml(statusLine)}</div>
          ${subLine ? `<div style="color:#a9bfd9;margin-top:2px;">${escapeHtml(subLine)}</div>` : ''}
        </div>
        <div class="finder-actions-stack">
          <div class="finder-actions finder-actions-primary">
            <button type="button" id="btn-lg-show" class="finder-btn finder-btn-primary" ${disabledAttr}>👁 ${isDe ? 'Am Himmel zeigen' : 'Show in Sky'}</button>
            <button type="button" id="btn-lg-scope" class="finder-btn" ${disabledAttr}>🔭 ${isDe ? 'Im Teleskop' : 'Telescope'} (${recFov.toFixed(1)}°)</button>
          </div>
          <div class="finder-actions finder-actions-secondary" style="flex-wrap:wrap;">
            <button type="button" id="btn-lg-track" class="finder-btn${isTracked ? ' active' : ''}" ${disabledAttr}>${isTracked ? (isDe ? '⏹ Verfolgung stoppen' : '⏹ Stop Tracking') : (isDe ? '🎯 Verfolgen' : '🎯 Track')}</button>
            ${showJumpBtn ? `<button type="button" id="btn-lg-jump-time" class="finder-btn">🕒 ${isDe ? 'Beste Zeit' : 'Best Time'} (${formatUtcHm(jumpDate!)})</button>` : ''}
            ${showTimeLapseBtn ? `<button type="button" id="btn-lg-timelapse" class="finder-btn">⏩ ${isDe ? 'Zeitraffer bis Sicht' : 'Time-Lapse to Rise'}</button>` : ''}
            ${showAltSiteBtn ? `<button type="button" id="btn-lg-alt-site" class="finder-btn">🌍 ${escapeHtml(lgVis.recommendedSite!.label.split(',')[0])}</button>` : ''}
            ${showFreeSkyBtn ? `<button type="button" id="btn-lg-free-sky" class="finder-btn${isFreeSky ? ' active' : ''}">${isFreeSky ? (isDe ? '🌐 Horizont wieder an' : '🌐 Restore Horizon') : (isDe ? '🌐 Freie Himmelssicht' : '🌐 Free Sky View')}</button>` : ''}
            ${lgCtx.hasSavedState ? `<button type="button" id="btn-lg-restore" class="finder-btn">↩ ${isDe ? 'Zurück' : 'Return'}</button>` : ''}
            <button type="button" id="btn-go-to" class="finder-btn" title="${isDe ? 'Looking Glass verlassen und im Weltraum hinfliegen' : 'Leave Looking Glass and fly in space'}">🚀 ${isDe ? 'Mit ALICE' : 'Fly with ALICE'}</button>
          </div>
        </div>
      `;
    } else {
      const primaryBtnLabel = entry.primaryActionLabel ?? '🚀 Go To';
      const lookAtBtnHtml = entry.isPortrait
        ? entry.secondaryActionLabel
          ? `<button type="button" id="btn-look-at" class="finder-btn">${escapeHtml(entry.secondaryActionLabel)}</button>`
          : ''
        : '<button type="button" id="btn-look-at" class="finder-btn">👁 Look At</button>';
      actionsStackHtml = `
        <div class="finder-actions-stack">
          <div class="finder-actions finder-actions-primary">
            <button type="button" id="btn-go-to" class="finder-btn finder-btn-primary">${escapeHtml(primaryBtnLabel)}</button>
            ${lookAtBtnHtml}
          </div>
          ${secondaryActionsHtml}
        </div>
      `;
    }

    detailEl.innerHTML = `
      <div class="finder-detail-topbar">
        <button type="button" class="finder-back-btn">← Browse</button>
        <span class="finder-detail-badge" style="border-color:${entry.color}55; color:${entry.color};">${escapeHtml(entry.badge)}</span>
      </div>
      <div class="finder-hero">
        <div class="finder-media-box">
          ${buildFallbackVisualHtml(entry)}
          <img class="finder-photo${entry.isPortrait ? ' is-portrait' : ''}" alt="${escapeHtml(entry.name)}" referrerpolicy="no-referrer" />
          <a class="finder-wiki-link" target="_blank" rel="noopener noreferrer" title="Open on Wikipedia" style="display:none;">↗</a>
        </div>
        <div class="finder-hero-info">
          <div class="finder-hero-title">${escapeHtml(entry.name)}</div>
          <div class="finder-hero-desc">${escapeHtml(entry.fallbackSummary)}</div>
        </div>
      </div>
      ${actionsStackHtml}
      ${togglesSectionHtml}
      <div class="finder-stats-grid">${factsHtml}</div>
      ${entry.launchpadId ? '<div class="finder-launches" id="finder-launch-manifest"></div>' : ''}
    `;
    ensureExplorerAutoHeight();

    if (entry.launchpadId) {
      const manifestEl = detailEl.querySelector('#finder-launch-manifest') as HTMLDivElement | null;
      const launchpadId = entry.launchpadId;
      if (manifestEl) {
        let activeLaunchTab: 'upcoming' | 'past' = 'upcoming';
        let currentManifest: SpaceportManifestResult = getCuratedSpaceportManifest(launchpadId);
        let isFetchingLive = true;

        const renderManifest = () => {
          const items: SpaceportLaunchRecord[] =
            activeLaunchTab === 'upcoming' ? currentManifest.upcoming : currentManifest.past;
          const sourceBadge = isFetchingLive
            ? t('Loading live…')
            : currentManifest.liveLoaded
              ? 'Live · LL2'
              : t('Curated');
          const rowsHtml =
            items.length > 0
              ? items
                  .slice(0, 10)
                  .map((l, idx) => {
                    const link = resolveLaunchMissionLink(l);
                    const linkBtnHtml = link.missionId
                      ? `<button type="button" class="finder-launch-mission-link" data-mission-id="${escapeHtml(link.missionId)}" title="${escapeHtml(t('Open in Missions'))}">🚀</button>`
                      : link.fleetId
                        ? `<button type="button" class="finder-launch-mission-link is-fleet" data-fleet-id="${escapeHtml(link.fleetId)}" title="${escapeHtml(t('Go To 3D Spacecraft'))}">🛰️</button>`
                        : '';
                    return `
                    <div class="finder-launch-row">
                      <span class="finder-launch-date">${escapeHtml(l.dateLabel)}</span>
                      <div class="finder-launch-info">
                        <div class="finder-launch-mission" title="${escapeHtml(l.mission)}">${escapeHtml(l.mission)}</div>
                        <div class="finder-launch-rocket" title="${escapeHtml(l.rocket)}">${escapeHtml(l.rocket)}</div>
                      </div>
                      <span class="finder-launch-status is-${l.statusKind}">${escapeHtml(l.status)}</span>
                      ${linkBtnHtml}
                      <button type="button" class="finder-launch-jump" data-launch-idx="${idx}" title="${escapeHtml(t('Set Simulation Time'))}">🕒</button>
                    </div>`;
                  })
                  .join('')
              : `<div class="finder-launch-empty">${escapeHtml(t('No launches listed'))}</div>`;

          manifestEl.innerHTML = `
            <div class="finder-launches-head">
              <span class="finder-launches-title">🚀 ${escapeHtml(t('Launches'))}</span>
              <div class="finder-launches-tabs">
                <button type="button" class="finder-launch-tab${activeLaunchTab === 'upcoming' ? ' active' : ''}" data-ltab="upcoming">${escapeHtml(t('Upcoming'))} (${currentManifest.upcoming.length})</button>
                <button type="button" class="finder-launch-tab${activeLaunchTab === 'past' ? ' active' : ''}" data-ltab="past">${escapeHtml(t('Past'))} (${currentManifest.past.length})</button>
              </div>
              <span class="finder-launch-source${currentManifest.liveLoaded ? ' is-live' : ''}">${escapeHtml(sourceBadge)}</span>
            </div>
            <div class="finder-launch-list">${rowsHtml}</div>
          `;

          manifestEl.querySelectorAll<HTMLButtonElement>('.finder-launch-tab').forEach((btn) => {
            btn.onclick = () => {
              activeLaunchTab = btn.dataset.ltab === 'past' ? 'past' : 'upcoming';
              renderManifest();
            };
          });
          manifestEl.querySelectorAll<HTMLButtonElement>('.finder-launch-mission-link').forEach((btn) => {
            btn.onclick = (ev) => {
              ev.stopPropagation();
              const missionId = btn.dataset.missionId;
              const fleetId = btn.dataset.fleetId;
              if (missionId) {
                openMissionInExplorer(missionId);
                return;
              }
              if (fleetId && camera && controls) {
                const target = getSpacecraftFleetEntries().find((f) => f.id === fleetId);
                if (target) {
                  focusSpacecraftFleetEntry(target, camera, controls);
                  showFocusNotification(target.name);
                }
              }
            };
          });
          manifestEl.querySelectorAll<HTMLButtonElement>('.finder-launch-jump').forEach((btn) => {
            btn.onclick = (ev) => {
              ev.stopPropagation();
              const idx = Number(btn.dataset.launchIdx);
              const item = items[idx];
              if (!item) return;
              const d = new Date(item.dateIso);
              if (!Number.isNaN(d.getTime())) {
                config.date = d;
                config.stop = true;
                showFocusNotification(`${item.dateLabel} · ${item.mission}`);
              }
            };
          });
        };

        renderManifest();
        void fetchSpaceportLaunchManifest(launchpadId).then((liveRes) => {
          if (selectedEntry?.id !== entry.id || !document.body.contains(manifestEl)) return;
          isFetchingLive = false;
          currentManifest = liveRes;
          renderManifest();
        });
      }
    }

    const stationaryBtn = detailEl.querySelector('#btn-stationary') as HTMLButtonElement | null;
    const syncStationaryBtn = () => {
      if (!stationaryBtn) return;
      const active = isStationaryFocusActive(entry.object.mesh);
      stationaryBtn.classList.toggle('active', active);
    };
    if (stationaryBtn) {
      stationaryBtn.onclick = () => {
        if (!camera || !controls) return;
        ensureEntryVisible(entry);
        toggleStationaryFocus(entry.object as FocusableObject, camera, controls);
        syncStationaryBtn();
      };
      syncStationaryBtn();
    }

    const surfaceBtn = detailEl.querySelector('#btn-surface') as HTMLButtonElement | null;
    const syncSurfaceBtn = () => {
      if (!surfaceBtn) return;
      const active = isSurfaceModeActiveForMesh(entry.object.mesh);
      surfaceBtn.classList.toggle('active', active);
    };
    if (surfaceBtn) {
      surfaceBtn.onclick = () => {
        if (!camera || !controls) return;
        if (isSurfaceModeActiveForMesh(entry.object.mesh)) {
          setCameraMode('orbit');
        } else {
          ensureEntryVisible(entry);
          enterSurfaceModeForObject(entry.object as FocusableObject);
        }
        syncSurfaceBtn();
      };
      syncSurfaceBtn();
    }

    const skyViewBtn = detailEl.querySelector('#btn-sky-view') as HTMLButtonElement | null;
    if (skyViewBtn) {
      skyViewBtn.onclick = () => {
        ensureEntryVisible(entry);
        window.dispatchEvent(
          new CustomEvent('whiterabbit:enter-sky-view', { detail: { bodyName: entry.name } })
        );
      };
    }

    const togglesRow = detailEl.querySelector('.finder-toggles-row') as HTMLDivElement | null;
    const scalePresetBtns = Array.from(
      detailEl.querySelectorAll('.finder-scale-btn')
    ) as HTMLButtonElement[];
    const syncBodyUiParts: Array<() => void> = [];
    if (stationaryBtn) syncBodyUiParts.push(syncStationaryBtn);
    if (surfaceBtn) syncBodyUiParts.push(syncSurfaceBtn);
    if (scalePresetBtns.length > 0) {
      const syncScalePresetBtns = () => {
        const current = getScalePreset();
        for (const btn of scalePresetBtns) {
          btn.classList.toggle('active', btn.dataset.scalePreset === current);
        }
      };
      for (const btn of scalePresetBtns) {
        btn.onclick = () => {
          const preset = btn.dataset.scalePreset as 'Realistic' | 'Artistic' | undefined;
          if (!preset) return;
          applyScalePreset(preset);
          syncScalePresetBtns();
        };
      }
      syncScalePresetBtns();
      syncBodyUiParts.push(syncScalePresetBtns);
    }
    if (togglesRow && bodyToggles.length > 0) {
      const btnEntries: Array<{ btn: HTMLButtonElement; spec: BodyToggleSpec }> = [];
      for (const spec of bodyToggles) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'finder-toggle-pill';
        btn.dataset.toggleId = spec.id;
        if (spec.title) btn.title = spec.title;
        btn.innerHTML = `<span class="finder-toggle-icon">${spec.icon}</span><span>${escapeHtml(spec.label)}</span>`;
        btn.onclick = () => {
          spec.toggle();
          syncToggles();
        };
        togglesRow.appendChild(btn);
        btnEntries.push({ btn, spec });
      }
      const syncToggles = () => {
        for (const { btn, spec } of btnEntries) {
          btn.classList.toggle('active', spec.isActive());
          btn.classList.toggle('dimmed', Boolean(spec.isDimmed?.()));
        }
      };
      syncToggles();
      syncBodyUiParts.push(syncToggles);
    }
    activeToggleSync =
      syncBodyUiParts.length > 0
        ? () => {
            if (document.body.contains(detailEl)) {
              syncBodyUiParts.forEach((fn) => {
                fn();
              });
            }
          }
        : null;

    const backBtn = detailEl.querySelector('.finder-back-btn') as HTMLButtonElement;
    const lookBtn = detailEl.querySelector('#btn-look-at') as HTMLButtonElement | null;
    const goBtn = detailEl.querySelector('#btn-go-to') as HTMLButtonElement;
    const photoImg = detailEl.querySelector('.finder-photo') as HTMLImageElement;
    const descEl = detailEl.querySelector('.finder-hero-desc') as HTMLDivElement;
    const wikiLink = detailEl.querySelector('.finder-wiki-link') as HTMLAnchorElement;

    backBtn.onclick = () => {
      selectedEntry = null;
      searchInput.value = '';
      clearBtn.style.display = 'none';
      detailEl.style.display = 'none';
      renderResultsList();
      searchInput.focus();
    };
    if (lookBtn) {
      lookBtn.onclick = () => {
        if (entry.customLookAt) entry.customLookAt();
        else performLookAt(entry);
      };
    }
    if (lgVis && lgSkyTarget && lgBridge) {
      const recFov = recommendedObserverFovDeg(entry.kind, entry.catalogId, entry.name);
      const canShowNow = lgVis.isAboveHorizon || lgBridge.isFreeSkyViewActive();
      const lgShowBtn = detailEl.querySelector('#btn-lg-show') as HTMLButtonElement | null;
      const lgScopeBtn = detailEl.querySelector('#btn-lg-scope') as HTMLButtonElement | null;
      const lgTrackBtn = detailEl.querySelector('#btn-lg-track') as HTMLButtonElement | null;
      const lgJumpBtn = detailEl.querySelector('#btn-lg-jump-time') as HTMLButtonElement | null;
      const lgTlBtn = detailEl.querySelector('#btn-lg-timelapse') as HTMLButtonElement | null;
      const lgAltSiteBtn = detailEl.querySelector('#btn-lg-alt-site') as HTMLButtonElement | null;
      const lgFreeSkyBtn = detailEl.querySelector('#btn-lg-free-sky') as HTMLButtonElement | null;
      const lgRestoreBtn = detailEl.querySelector('#btn-lg-restore') as HTMLButtonElement | null;

      lgShowBtn?.addEventListener('click', () => {
        if (!canShowNow) return;
        ensureEntryVisible(entry);
        lgBridge.slewToSkyTarget(lgSkyTarget, { showReticle: true, allowBelowHorizon: lgBridge.isFreeSkyViewActive() });
      });
      lgScopeBtn?.addEventListener('click', () => {
        if (!canShowNow) return;
        ensureEntryVisible(entry);
        lgBridge.slewToSkyTarget(lgSkyTarget, {
          targetFovDeg: recFov,
          showReticle: true,
          allowBelowHorizon: lgBridge.isFreeSkyViewActive(),
        });
      });
      lgTrackBtn?.addEventListener('click', () => {
        if (!canShowNow) return;
        if (lgBridge.getTrackedTargetId() === lgSkyTarget.id) {
          lgBridge.stopTracking();
        } else {
          ensureEntryVisible(entry);
          lgBridge.slewToSkyTarget(lgSkyTarget, {
            track: true,
            showReticle: true,
            allowBelowHorizon: lgBridge.isFreeSkyViewActive(),
          });
        }
        selectEntry(entry);
      });
      lgJumpBtn?.addEventListener('click', () => {
        const targetDate = lgVis.nextBestNightDate || lgVis.nextRiseDate;
        if (!targetDate) return;
        ensureEntryVisible(entry);
        lgBridge.jumpToObservationTime(targetDate, lgSkyTarget, recFov);
        window.setTimeout(() => {
          if (selectedEntry?.id === entry.id) selectEntry(entry);
        }, 220);
      });
      lgTlBtn?.addEventListener('click', () => {
        ensureEntryVisible(entry);
        lgBridge.startTimeLapseToTarget(lgSkyTarget, recFov);
      });
      lgAltSiteBtn?.addEventListener('click', () => {
        if (!lgVis.recommendedSite) return;
        ensureEntryVisible(entry);
        lgBridge.jumpToAlternativeSite(lgVis.recommendedSite, lgSkyTarget, recFov);
        window.setTimeout(() => {
          if (selectedEntry?.id === entry.id) selectEntry(entry);
        }, 320);
      });
      lgFreeSkyBtn?.addEventListener('click', () => {
        const next = !lgBridge.isFreeSkyViewActive();
        lgBridge.setFreeSkyView(next);
        if (next) {
          ensureEntryVisible(entry);
          lgBridge.slewToSkyTarget(lgSkyTarget, { targetFovDeg: recFov, showReticle: true, allowBelowHorizon: true });
        }
        selectEntry(entry);
      });
      lgRestoreBtn?.addEventListener('click', () => {
        lgBridge.restoreSavedObserverState();
        window.setTimeout(() => {
          if (selectedEntry?.id === entry.id) selectEntry(entry);
        }, 250);
      });
    }
    goBtn.onclick = () => {
      if (getCameraMode() === 'surface') {
        setCameraMode('orbit');
      }
      if (entry.customGoTo) entry.customGoTo();
      else performGoTo(entry);
    };

    // Fetch real astronomical photograph + encyclopedia summary asynchronously (cached)
    const reqId = ++mediaRequestSeq;
    fetchObjectWikiMedia(entry.kind, entry.wikiName, entry.catalogId).then((media) => {
      if (reqId !== mediaRequestSeq || selectedEntry?.id !== entry.id) return;
      if (media.extract) {
        descEl.textContent = media.extract;
      }
      if (media.pageUrl) {
        wikiLink.href = media.pageUrl;
        wikiLink.style.display = 'flex';
      }
      if (media.imageUrl) {
        photoImg.onload = () => {
          if (reqId !== mediaRequestSeq) return;
          photoImg.classList.add('loaded');
        };
        photoImg.src = media.imageUrl;
      }
    });
  }

  // Search input handlers
  searchInput.addEventListener('input', () => {
    const val = searchInput.value;
    clearBtn.style.display = val.length > 0 ? 'flex' : 'none';
    if (selectedEntry) {
      selectedEntry = null;
      detailEl.style.display = 'none';
    }
    renderResultsList();
  });

  searchInput.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      clearBtn.style.display = 'none';
      selectedEntry = null;
      detailEl.style.display = 'none';
      renderResultsList();
      return;
    }
    if (selectedEntry) {
      if (e.key === 'Enter') {
        if (selectedEntry.customGoTo) selectedEntry.customGoTo();
        else performGoTo(selectedEntry);
      }
      return;
    }
    if (currentResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeResultIndex = (activeResultIndex + 1) % currentResults.length;
      syncListHighlight();
      listEl.children[activeResultIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeResultIndex = (activeResultIndex - 1 + currentResults.length) % currentResults.length;
      syncListHighlight();
      listEl.children[activeResultIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && activeResultIndex >= 0) {
      e.preventDefault();
      selectEntry(currentResults[activeResultIndex]);
    }
  });

  clearBtn.onclick = () => {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    selectedEntry = null;
    detailEl.style.display = 'none';
    renderResultsList();
    searchInput.focus();
  };

  // Category filter pill clicks
  filterButtons.forEach((btn) => {
    btn.onclick = () => {
      activeCategory = (btn.dataset.cat as FinderCategory) || 'all';
      filterButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      selectedEntry = null;
      detailEl.style.display = 'none';
      if (activeCategory === 'satellites') {
        void ensureEarthConstellationsLoaded();
      }
      renderResultsList();
    };
  });

  // Initial render (Quick Highlights!)
  renderResultsList();

  // --- Scene Click -> Show Clicked Object in Finder (when Finder tab is actively visible) ---
  const pickRaycaster = new THREE.Raycaster();
  const pickMouse = new THREE.Vector2();
  const pickDsoPos = new THREE.Vector3();
  const pickStarPos = new THREE.Vector3();
  const pickInvMatrix = new THREE.Matrix4();
  const pickNormalMatrix = new THREE.Matrix3();
  const pickLocalRay = new THREE.Ray();

  const isEffectivelyVisible = (obj: THREE.Object3D): boolean => {
    for (let curr: THREE.Object3D | null = obj; curr; curr = curr.parent) {
      if (!curr.visible) return false;
    }
    return true;
  };

  const resolvePlanetOrMoonEntry = (mesh: THREE.Object3D): FinderEntry | null => {
    if (mesh === sun) return buildSunEntry();
    for (const p of planets) {
      if (p.mesh === mesh) return buildPlanetEntry(p);
      if (p.moons) {
        for (const m of p.moons) {
          if (m.mesh === mesh) return buildMoonEntry(m, p.data.name);
        }
      }
    }
    return null;
  };

  const pickSceneObjectForFinder = (clientX: number, clientY: number): FinderEntry | null => {
    pickMouse.x = (clientX / window.innerWidth) * 2 - 1;
    pickMouse.y = -(clientY / window.innerHeight) * 2 + 1;
    pickRaycaster.setFromCamera(pickMouse, camera);

    // 0. Active 3D Exoplanet System (host star & orbiting exoplanets in Float64 camera-relative space)
    const exoState = getActiveExoplanetPickerState();
    if (exoState) {
      const exoMeshes: THREE.Object3D[] = [exoState.hostMesh, ...exoState.planets.map((p) => p.mesh)];
      exoMeshes.forEach((m) => {
        m.updateWorldMatrix(true, false);
      });
      const exoHits = pickRaycaster.intersectObjects(exoMeshes, false);
      if (exoHits.length > 0) {
        const hitObj = exoHits[0].object;
        if (hitObj === exoState.hostMesh) return buildExoSystemEntry(exoState.system);
        const foundPl = exoState.planets.find((p) => p.mesh === hitObj);
        if (foundPl) return buildExoPlanetEntry(exoState.system, foundPl.rec);
      }

      // Generous 24px screen-space fallback for small orbiting exoplanets & host star
      let minExoDist = 24;
      let pickedExoEntry: FinderEntry | null = null;
      const checkExoMesh = (mesh: THREE.Object3D, build: () => FinderEntry) => {
        mesh.getWorldPosition(pickStarPos);
        pickStarPos.project(camera);
        if (pickStarPos.z > 1 || pickStarPos.z < -1) return;
        const sx = (pickStarPos.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-pickStarPos.y * 0.5 + 0.5) * window.innerHeight;
        const d = Math.hypot(clientX - sx, clientY - sy);
        if (d < minExoDist) {
          minExoDist = d;
          pickedExoEntry = build();
        }
      };
      for (const pl of exoState.planets) {
        checkExoMesh(pl.mesh, () => buildExoPlanetEntry(exoState.system, pl.rec));
      }
      checkExoMesh(exoState.hostMesh, () => buildExoSystemEntry(exoState.system));
      if (pickedExoEntry) return pickedExoEntry;
    }

    // 0b. Active Orbital Spacecraft & Surface Fleet Objects (ISS, Hubble, Tiangong, LRO, MRO, DSN, Launchpads)
    const pickedFleet = pickVisibleSpacecraftAtScreen(clientX, clientY, camera);
    if (pickedFleet) {
      return buildFleetEntryForInspector(pickedFleet);
    }

    // 1. 3D non-recursive raycast on visible Sun, Planets, and Moons
    const bodies: THREE.Object3D[] = [];
    if (isEffectivelyVisible(sun)) bodies.push(sun);
    for (const p of planets) {
      if (isEffectivelyVisible(p.mesh)) bodies.push(p.mesh);
      if (p.moons) {
        for (const m of p.moons) {
          if (isEffectivelyVisible(m.mesh)) bodies.push(m.mesh);
        }
      }
    }
    const hits = pickRaycaster.intersectObjects(bodies, false);
    if (hits.length > 0) {
      const entry = resolvePlanetOrMoonEntry(hits[0].object);
      if (entry) return entry;
    }

    // 2. Screen-space proximity fallback for distant Planets / Moons / Sun
    const ssHit = findClosestObjectScreenSpace(clientX, clientY, camera, planets, sun);
    if (ssHit) {
      if (ssHit.type === 'sun') return buildSunEntry();
      if (ssHit.type === 'planet') {
        const p = planets.find((pl) => pl.data === ssHit.data);
        if (p) return buildPlanetEntry(p);
      }
      if (ssHit.type === 'moon') {
        for (const p of planets) {
          const m = p.moons?.find((mn) => mn.data === ssHit.data);
          if (m) return buildMoonEntry(m, p.data.name);
        }
      }
    }

    // 3. Deep-Sky Objects when visible OR on Milky Way sky backdrop
    const dsoGroup = starsRef.value?.userData?.deepSkyGroup as THREE.Group | undefined;
    const dsoList = dsoGroup?.userData?.dsoData as DeepSkyObjectData[] | undefined;
    if ((dsoGroup?.visible || config.showMilkyWay !== false) && dsoGroup && dsoList && dsoList.length > 0) {
      let minDsoDist = 20;
      let hitDso: DeepSkyObjectData | null = null;
      for (let i = 0; i < dsoList.length; i++) {
        const d = dsoList[i];
        if (!dsoGroup.visible && d.mag > 10.5 && (d.sizeArcmin ?? 0) < 6) continue;
        pickDsoPos
          .set(
            (d.dirX ?? 0) * DSO_SHELL_RADIUS,
            (d.dirY ?? 0) * DSO_SHELL_RADIUS,
            (d.dirZ ?? 0) * DSO_SHELL_RADIUS
          )
          .applyMatrix4(dsoGroup.matrixWorld)
          .project(camera);
        if (pickDsoPos.z > 1 || pickDsoPos.z < -1) continue;
        const sx = (pickDsoPos.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-pickDsoPos.y * 0.5 + 0.5) * window.innerHeight;
        const dist = Math.hypot(clientX - sx, clientY - sy);
        if (dist < minDsoDist) {
          minDsoDist = dist;
          hitDso = d;
        }
      }
      if (hitDso) return buildDsoEntry(hitDso, dsoGroup);
    }

    // 4. Stars via spatial octrees
    const starsGroup = starsRef.value;
    const manager = starsGroup?.userData?.manager;
    if (starsGroup && manager) {
      const octrees = manager.getOctrees();
      if (octrees && octrees.length > 0) {
        pickInvMatrix.copy(starsGroup.matrixWorld).invert();
        pickLocalRay.origin.copy(pickRaycaster.ray.origin).applyMatrix4(pickInvMatrix);
        pickNormalMatrix.getNormalMatrix(pickInvMatrix);
        pickLocalRay.direction
          .copy(pickRaycaster.ray.direction)
          .applyMatrix3(pickNormalMatrix)
          .normalize();

        const candidates: OctreePoint[] = [];
        for (const octree of octrees) {
          const results = octree.queryRay(pickLocalRay, 50000);
          for (let r = 0; r < results.length; r++) candidates.push(results[r]);
        }

        let minStarDist = 14;
        let hitStar: StarData | null = null;
        for (const candidate of candidates) {
          const star = candidate.data;
          if (!star) continue;
          if (
            star.mag !== undefined &&
            config.magnitudeLimit !== undefined &&
            star.mag > config.magnitudeLimit
          ) {
            continue;
          }
          if (candidate.position) {
            pickStarPos.copy(candidate.position);
          } else {
            pickStarPos.set(
              (star.x ?? 0) * PARSEC_TO_SCENE,
              (star.z ?? 0) * PARSEC_TO_SCENE,
              -(star.y ?? 0) * PARSEC_TO_SCENE
            );
          }
          pickStarPos.applyMatrix4(starsGroup.matrixWorld).project(camera);
          if (pickStarPos.z > 1 || pickStarPos.z < -1) continue;
          const sx = (pickStarPos.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-pickStarPos.y * 0.5 + 0.5) * window.innerHeight;
          const dist = Math.hypot(clientX - sx, clientY - sy);
          if (dist < minStarDist) {
            minStarDist = dist;
            hitStar = star;
          }
        }
        if (hitStar) return buildStarEntry(hitStar);
      }
    }

    return null;
  };

  let pointerDownX = 0;
  let pointerDownY = 0;
  let pointerDownOnCanvas = false;

  window.addEventListener('mousedown', (e: MouseEvent) => {
    if (e.button !== 0) {
      pointerDownOnCanvas = false;
      return;
    }
    const target = e.target as HTMLElement | null;
    pointerDownOnCanvas = Boolean(
      target &&
        target.tagName === 'CANVAS' &&
        !target.closest('.ui-window') &&
        !target.closest('.lil-gui') &&
        !target.closest('.menu-dock') &&
        !target.closest('.mini-orrery-container')
    );
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  });

  window.addEventListener('mouseup', (e: MouseEvent) => {
    if (e.button !== 0 || !pointerDownOnCanvas) return;
    pointerDownOnCanvas = false;

    // Only react to genuine clicks (not camera drags/rotations)
    if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) >= 5) return;

    // Only react when the Finder tab inside Explorer is actively visible
    if (container.offsetParent === null) return;

    const entry = pickSceneObjectForFinder(e.clientX, e.clientY);
    if (entry) {
      selectEntry(entry);
    }
  });

  window.addEventListener(INSPECT_FLEET_ENTRY_EVENT, (ev: Event) => {
    const detail = (ev as CustomEvent<{ entry?: FleetObjectEntry }>).detail;
    if (!detail?.entry) return;
    openExplorerTab();
    selectEntry(buildFleetEntryForInspector(detail.entry));
  });

  window.addEventListener(LOCALE_CHANGE_EVENT, () => {
    if (selectedEntry) {
      selectEntry(selectedEntry);
    }
  });

  // --- Register Single Authoritative Cosmic Search Provider (shared with Spotlight Ctrl+K) ---
  function ensureExplorerAutoHeight() {
    const expWin = windowManager.getWindow('explorer-window');
    if (expWin && expWin.defaultHeight === 'auto') {
      expWin.element.style.height = 'auto';
    }
  }

  const openExplorerTab = () => {
    if (document.body.classList.contains('is-mobile')) {
      window.dispatchEvent(new CustomEvent('whiterabbit:mobile-open-explore'));
    } else {
      ensureExplorerAutoHeight();
      windowManager.showWindow('explorer-window');
    }
    const expWin = windowManager.getWindow('explorer-window');
    expWin?.controller?.selectTab?.('find');
  };

  const toUnifiedResult = (entry: FinderEntry): UnifiedSearchResult => {
    let milestoneKey: string | undefined;
    if (entry.id === 'sun') milestoneKey = 'sun';
    else if (entry.id === 'cmb') milestoneKey = 'cmb_horizon';
    else if (entry.id.startsWith('gal3d:')) milestoneKey = entry.id.slice(6);
    else if (entry.id.startsWith('extragal:')) milestoneKey = entry.id.slice(9);
    else if (entry.id.startsWith('ngcgal:')) milestoneKey = entry.id.slice(7);
    else if (entry.kind === 'planet' || entry.kind === 'dwarf' || entry.kind === 'moon') {
      milestoneKey = entry.name.toLowerCase();
    }
    // Localize target display name for reticle & top nav banner in DE/EN (LG-5A polish)
    const localizedName =
      getLocale() === 'de'
        ? entry.name
            .replace(/Pleiades\s*\(Seven Sisters\)/i, 'Plejaden (Siebengestirn)')
            .replace(/Orion Nebula/i, 'Orionnebel')
            .replace(/Andromeda Galaxy/i, 'Andromedagalaxie')
            .replace(/Crab Nebula/i, 'Krebsnebel')
            .replace(/Ring Nebula/i, 'Ringnebel')
            .replace(/Lagoon Nebula/i, 'Lagunennebel')
            .replace(/Eagle Nebula/i, 'Adlernebel')
            .replace(/Whirlpool Galaxy/i, 'Whirlpool-Galaxie')
        : entry.name;

    return {
      id: entry.id,
      name: localizedName,
      subtitle: entry.subtitle,
      badge: entry.badge,
      color: entry.color,
      kind: entry.kind,
      milestoneKey,
      run: () => {
        if (getCameraMode() === 'surface' && !entry.id.startsWith('tour:')) {
          setCameraMode('orbit');
        }
        if (entry.customGoTo) {
          entry.customGoTo();
        } else {
          performGoTo(entry);
        }
      },
      openInExplorer: () => {
        openExplorerTab();
        selectEntry(entry);
      },
    };
  };

  const buildFeaturedShowcase = (): UnifiedSearchResult[] => {
    const featured: FinderEntry[] = [];
    const addByKey = (key: string) => {
      const e = findHighlightEntry(key);
      if (e) featured.push(e);
    };
    addByKey('Sun');
    addByKey('Earth');
    addByKey('Mars');
    addByKey('Saturn');
    addByKey('Jupiter');
    addByKey('Enceladus');
    addByKey('Pluto');
    const m42 = runSearch('M42', 'all')[0];
    if (m42) featured.push(m42);
    const m31 = runSearch('Andromeda Galaxy', 'all')[0];
    if (m31) featured.push(m31);
    const cmb = runSearch('Planck CMB Horizon', 'all')[0];
    if (cmb) featured.push(cmb);
    const p10 = runSearch('Powers of Ten', 'all')[0];
    if (p10) featured.push(p10);
    return featured.map(toUnifiedResult);
  };

  registerCosmicSearchProvider({
    search: (rawQuery: string, limit = 18) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return buildFeaturedShowcase().slice(0, limit);
      return runSearch(trimmed, 'all').slice(0, limit).map(toUnifiedResult);
    },
    warmCatalogs: () => {
      if (!dr4BinariesLoadStarted) {
        dr4BinariesLoadStarted = true;
        void loadGaiaDr4Binaries().then((list) => {
          cachedDr4Binaries = list;
          emitCosmicSearchIndexUpdated();
        });
      }
      if (!namedGalaxiesLoadStarted) {
        namedGalaxiesLoadStarted = true;
        void loadNamedGalaxiesCatalog().then((list) => {
          cachedNamedGalaxies = list;
          emitCosmicSearchIndexUpdated();
        });
      }
      if (!exoLoadStarted) {
        exoLoadStarted = true;
        void loadExoplanetSystems().then((list) => {
          cachedExoSystems = list;
          emitCosmicSearchIndexUpdated();
        });
      }
      if (!nomLoadStarted) {
        nomLoadStarted = true;
        void loadNomenclatureDataset().then((ds) => {
          cachedNomenclature = ds?.bodies ?? null;
          emitCosmicSearchIndexUpdated();
        });
      }
    },
    openExplorerWithQuery: (query: string) => {
      openExplorerTab();
      selectedEntry = null;
      detailEl.style.display = 'none';
      activeCategory = 'all';
      filterButtons.forEach((b) => {
        b.classList.toggle('active', b.dataset.cat === 'all');
      });
      searchInput.value = query;
      clearBtn.style.display = query.length > 0 ? 'flex' : 'none';
      renderResultsList();
      requestAnimationFrame(() => {
        searchInput.focus();
        searchInput.setSelectionRange(query.length, query.length);
      });
    },
    openObjectInExplorer: (rawName: string) => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        openExplorerTab();
        return false;
      }
      const lower = trimmed.toLowerCase();
      let match = findHighlightEntry(trimmed);
      if (!match) {
        const results = runSearch(trimmed, 'all');
        match =
          results.find(
            (e) =>
              e.name.toLowerCase() === lower ||
              (e.catalogId && e.catalogId.toLowerCase() === lower)
          ) ?? results[0];
      }
      if (match) {
        openExplorerTab();
        selectEntry(match);
        return true;
      }
      openExplorerTab();
      selectedEntry = null;
      detailEl.style.display = 'none';
      activeCategory = 'all';
      filterButtons.forEach((b) => {
        b.classList.toggle('active', b.dataset.cat === 'all');
      });
      searchInput.value = trimmed;
      clearBtn.style.display = trimmed.length > 0 ? 'flex' : 'none';
      renderResultsList();
      return false;
    },
    getDestinationCount: () => {
      let total = 1 + planets.length + GALACTIC_DSO_3D_CATALOG.length + EXTRAGALACTIC_LANDMARKS.length + ICONIC_SMALL_BODY_CATALOG.length + BUILTIN_TOURS.length + 1;
      for (const p of planets) total += p.moons?.length ?? 0;
      const starData = starsRef.value?.userData.starData as StarData[] | undefined;
      if (starData) total += starData.length;
      total += getSpacecraftFleetEntries().length;
      total += getAstronautCatalog().length;
      total += cachedDr4Binaries ? cachedDr4Binaries.length : 120;
      total += cachedNamedGalaxies ? cachedNamedGalaxies.length : 6500;
      total += cachedExoSystems
        ? cachedExoSystems.reduce((acc, s) => acc + 1 + s.planets.length, 0)
        : 1055;
      total += cachedNomenclature
        ? Object.values(cachedNomenclature).reduce((acc, arr) => acc + arr.length, 0)
        : 1495;
      return total;
    },
  });
}
