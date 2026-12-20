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

export type EarthMapOverlayMode =
  | 'off'
  | 'hybrid'
  | 'streets'
  | 'dark'
  | 'topo'
  | 'nasa_sst'
  | 'nasa_ndvi'
  | 'nasa_snow';

export interface EarthAtlasState {
  pcGlobeMetric: PcGlobeMetricId;
  pcGlobeYear: number;
  pcGlobeOpacity: number;
  pcGlobePalette: PcGlobePaletteId;
  showTectonicPlates: boolean;
  showVolcanoes: boolean;
  showEarthquakes: boolean;
  showSubmarineCables: boolean;
  showAuroraOval: boolean;
  showGlobalWinds: boolean;
  showOceanCurrents: boolean;
  mapOverlay: EarthMapOverlayMode;
  mapOpacity: number;
  mapAutoFadeOnZoom: boolean;
}

export const EARTH_ATLAS_CHANGE_EVENT = 'whiterabbit:earth-atlas-changed';

export const earthAtlasState: EarthAtlasState = {
  pcGlobeMetric: 'none',
  pcGlobeYear: 2023,
  pcGlobeOpacity: 0.72,
  pcGlobePalette: 'thermal',
  showTectonicPlates: false,
  showVolcanoes: false,
  showEarthquakes: false,
  showSubmarineCables: false,
  showAuroraOval: false,
  showGlobalWinds: false,
  showOceanCurrents: false,
  mapOverlay: 'off',
  mapOpacity: 0.88,
  mapAutoFadeOnZoom: false,
};

export function updateEarthAtlasState(patch: Partial<EarthAtlasState>): void {
  Object.assign(earthAtlasState, patch);
  if (typeof window !== 'undefined') {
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
  if (earthAtlasState.showAuroraOval) n++;
  if (earthAtlasState.showGlobalWinds) n++;
  if (earthAtlasState.showOceanCurrents) n++;
  if (earthAtlasState.mapOverlay !== 'off') n++;
  return n;
}
