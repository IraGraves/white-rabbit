/**
 * @file renderLayers.ts
 * @description Single Source of Truth for Three.js `renderOrder` tiers and Earth concentric
 *   overlay shell radii across White Rabbit.
 *
 * Keeping all transparent layer priorities and radial clearances centralized prevents
 * depth-fighting and accidental overdraw between base maps, clouds, choropleths, borders,
 * scientific overlays, and auroral curtains.
 */

export const RENDER_ORDER = {
  // Background / Sky Dome (behind all Solar System geometry)
  SKY_DOME: -100,
  SKY_EQ_GRID: -96,
  SKY_ALTAZ_GRID: -95,
  SKY_ECLIPTIC_LINE: -94,
  SKY_EXTRAS: -85,
  MILKY_WAY_BACKDROP: -10,
  MILKY_WAY_NEBULA: -6,
  MILKY_WAY_STARS: -5,
  DEEP_SKY_SHELL: -2,
  STARFIELD: -1,

  // Planetary Surface & Atmosphere Stack (ascending order)
  AUTO_HD_TILE_BASE: 1, // + z * 0.01 (< 2 so S2 clouds render cleanly over draped aerial tiles)
  S2_CLOUDS: 2,
  S2_ATMOSPHERE_LIMB: 3,
  S2_ATMOSPHERE_HALO: 4,

  // Global Surface Base Map Overlays (Full Globe Satellite, Street, Topo, Dark Atlas, NASA GIBS)
  // Always strictly ABOVE S2 clouds/halo (2..4) and strictly BELOW PC Globe (8), Borders (9), Science (10..13)
  GLOBAL_MAP_OVERLAY_BASE: 5, // + Math.min(18, z) * 0.05 -> 5.00..5.90

  // Thematic & Cartographic Overlays (above any base map)
  EARTH_PC_GLOBE: 8,
  EARTH_BORDERS: 9,

  // Earth Science & Live Atmosphere/Ocean Flow Overlays
  EARTH_SCIENCE_LINES: 10, // Tectonic plates & submarine fiber cables
  EARTH_OCEAN_CURRENTS: 12,
  EARTH_CRATER_RINGS: 12,
  EARTH_VOLCANO_POINTS: 12,
  EARTH_WIND_STREAMLINES: 13,
  EARTH_QUAKE_POINTS: 13,
  EARTH_CRATER_POINTS: 13,
  EARTH_AURORA_BASE: 14, // + shell index 0..6 -> 14..20

  // Special Foreground Effects
  FARAH_EASTER_EGG: 40,
  ECLIPSE_CORONA_BILLBOARD: 60,
} as const;

/**
 * Concentric Earth-local radius multipliers (normalized to `earthRadius = 1.0`).
 * WGS84 equatorial bulge is ~1.00112R; Mt. Everest peak reaches ~1.00251R.
 */
export const EARTH_SHELL_RADIUS = {
  // Vector borders clear Mt. Everest & WGS84 equatorial bulge cleanly while hugging terrain
  COAST_BORDERS: 1.0025,
  DISTRICT_BORDERS: 1.00255,
  STATE_BORDERS: 1.0026,
  LAND_BORDERS: 1.0027,

  // Clouds & Global Base Maps
  S2_CLOUDS: 1.0032,
  GLOBAL_MAP_OVERLAY: 1.0036,

  // Thematic Choropleth (hugs WGS84 ellipsoid just above Global Map Overlays -> zero oblique parallax!)
  PC_GLOBE: 1.0038,

  // Science & Infrastructure Layers
  SUBMARINE_CABLES: 1.0046,
  TECTONIC_PLATES: 1.0052,
  VOLCANOES: 1.0062,
  EARTHQUAKES: 1.0066,
  IMPACT_CRATERS: 1.0068,

  // Dynamic Ocean, Wind & Upper-Atmosphere Aurora Shells
  OCEAN_CURRENTS: 1.0102,
  GLOBAL_WINDS: 1.0125,
  AURORA_BASE: 1.014,
  AURORA_SPAN: 0.036,
} as const;
