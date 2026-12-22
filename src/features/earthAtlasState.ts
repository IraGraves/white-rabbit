/**
 * @file earthAtlasState.ts
 * @description Reactive central state for the White Rabbit Earth Atlas:
 *  - PC Globe GPU shader choropleth (metrics, historical year 1960..2023, palette, opacity)
 *  - Earth Science live/open QGIS layers (Tectonic Plates, Volcanoes, Live USGS Earthquakes, Submarine Cables)
 *  - Dynamic Street / Hybrid / Dark / Topo / NASA GIBS spherical map tile overlay
 */

export type PcGlobeMetricId =
  | 'none'
  | 'pop'
  | 'density'
  | 'gdp'
  | 'life'
  | 'renew'
  | 'forest'
  | 'co2'
  | 'internet'
  | 'timezones';

export type PcGlobePaletteId = 'thermal' | 'viridis' | 'ocean' | 'neon';

export type HdSatelliteSourceId =
  | 'sat_esri'
  | 'sat_sentinel2'
  | 'sat_swisstopo'
  | 'sat_ign_fr'
  | 'sat_usgs';

export type EarthMapOverlayMode =
  | 'off'
  | 'hybrid'
  | 'streets'
  | 'dark'
  | 'topo'
  | 'nasa_sst'
  | 'nasa_ndvi'
  | 'nasa_snow'
  | 'nasa_pop'
  | HdSatelliteSourceId;

export interface EarthAtlasState {
  pcGlobeMetric: PcGlobeMetricId;
  pcGlobeYear: number;
  pcGlobeOpacity: number;
  pcGlobePalette: PcGlobePaletteId;
  showTectonicPlates: boolean;
  showVolcanoes: boolean;
  showEarthquakes: boolean;
  showSubmarineCables: boolean;
  showImpactCraters: boolean;
  showAuroraOval: boolean;
  showGlobalWinds: boolean;
  showOceanCurrents: boolean;
  mapOverlay: EarthMapOverlayMode;
  mapOpacity: number;
  mapAutoFadeOnZoom: boolean;
  nasaPopYear: number;
  nasaPopDiffMode: boolean;
  autoHdSatellite: boolean;
  hdSatelliteSource: HdSatelliteSourceId;
}

export const EARTH_ATLAS_CHANGE_EVENT = 'whiterabbit:earth-atlas-changed';

const STORAGE_AUTO_HD = 'whiterabbit_earth_auto_hd';
const STORAGE_HD_SOURCE = 'whiterabbit_earth_hd_source';
const VALID_HD_SOURCES = new Set<string>([
  'sat_esri',
  'sat_sentinel2',
  'sat_swisstopo',
  'sat_ign_fr',
  'sat_usgs',
]);

function readPersistedAutoHd(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_AUTO_HD);
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
  } catch {
    // ignore storage errors
  }
  return true;
}

function readPersistedHdSource(): HdSatelliteSourceId {
  if (typeof window === 'undefined') return 'sat_esri';
  try {
    const raw = window.localStorage.getItem(STORAGE_HD_SOURCE);
    if (raw && VALID_HD_SOURCES.has(raw)) return raw as HdSatelliteSourceId;
  } catch {
    // ignore storage errors
  }
  return 'sat_esri';
}

export const earthAtlasState: EarthAtlasState = {
  pcGlobeMetric: 'none',
  pcGlobeYear: 2023,
  pcGlobeOpacity: 0.72,
  pcGlobePalette: 'thermal',
  showTectonicPlates: false,
  showVolcanoes: false,
  showEarthquakes: false,
  showSubmarineCables: false,
  showImpactCraters: false,
  showAuroraOval: false,
  showGlobalWinds: false,
  showOceanCurrents: false,
  mapOverlay: 'off',
  mapOpacity: 0.88,
  mapAutoFadeOnZoom: false,
  nasaPopYear: 2020,
  nasaPopDiffMode: false,
  autoHdSatellite: readPersistedAutoHd(),
  hdSatelliteSource: readPersistedHdSource(),
};

export function resetEarthAtlasState(): void {
  updateEarthAtlasState({
    pcGlobeMetric: 'none',
    pcGlobeYear: 2023,
    pcGlobeOpacity: 0.72,
    pcGlobePalette: 'thermal',
    showTectonicPlates: false,
    showVolcanoes: false,
    showEarthquakes: false,
    showSubmarineCables: false,
    showImpactCraters: false,
    showAuroraOval: false,
    showGlobalWinds: false,
    showOceanCurrents: false,
    mapOverlay: 'off',
    mapOpacity: 0.88,
    mapAutoFadeOnZoom: false,
    nasaPopYear: 2020,
    nasaPopDiffMode: false,
  });
}

export function updateEarthAtlasState(patch: Partial<EarthAtlasState>): void {
  Object.assign(earthAtlasState, patch);
  if (typeof window !== 'undefined') {
    try {
      if (patch.autoHdSatellite !== undefined) {
        window.localStorage.setItem(STORAGE_AUTO_HD, patch.autoHdSatellite ? '1' : '0');
      }
      if (patch.hdSatelliteSource !== undefined) {
        window.localStorage.setItem(STORAGE_HD_SOURCE, patch.hdSatelliteSource);
      }
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(EARTH_ATLAS_CHANGE_EVENT, { detail: earthAtlasState }));
  }
}

export function getActiveEarthAtlasLayerCount(): number {
  let n = 0;
  if (earthAtlasState.pcGlobeMetric !== 'none') n++;
  if (earthAtlasState.showTectonicPlates) n++;
  if (earthAtlasState.showVolcanoes) n++;
  if (earthAtlasState.showEarthquakes) n++;
  if (earthAtlasState.showSubmarineCables) n++;
  if (earthAtlasState.showImpactCraters) n++;
  if (earthAtlasState.showAuroraOval) n++;
  if (earthAtlasState.showGlobalWinds) n++;
  if (earthAtlasState.showOceanCurrents) n++;
  if (earthAtlasState.mapOverlay !== 'off') n++;
  return n;
}
