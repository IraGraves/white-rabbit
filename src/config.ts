/**
 * @file config.ts
 * @description Global configuration state and constants for the White Rabbit solar system simulator.
 *
 * This file contains:
 * - Scale conversion factors (REAL_PLANET_SCALE_FACTOR, REAL_SUN_SCALE_FACTOR)
 * - Scene unit conversion constants (AU_TO_SCENE)
 * - Global configuration object (config) with all simulation settings
 *
 * The config object is the single source of truth for:
 * - Time settings (date, speed, stop)
 * - Visual settings (scales, brightness, gamma)
 * - Visibility toggles (orbits, axes, objects, overlays, missions)
 * - Reference plane setting (Equatorial vs Ecliptic)
 */

// Scale factors that convert slider values to display values
// e.g., planetScale slider of 1.0 displays as "500x"
export const REAL_PLANET_SCALE_FACTOR = 500;
export const REAL_SUN_SCALE_FACTOR = 20;

// Conversion factor from Astronomical Units to Three.js scene units
export const AU_TO_SCENE = 50;

// Conversion factor from Parsecs to Three.js scene units
// 1 parsec = 206,265 AU, so this gives realistic stellar distances
// Stars will now be ~1000x farther than before (matching true scale)
export const PARSEC_TO_SCENE = AU_TO_SCENE * 206265; // ~10,313,250

import type { Config } from './types';

export const config: Config = {
  speedExponent: 0,
  simulationSpeed: 1,
  planetScale: 1,
  sunScale: 1,
  capMoonOrbits: true,
  capMagneticFields: true,
  starBrightness: 0.6,
  starSaturation: 0.3,
  magnitudeLimit: 6.0,
  showMilkyWay: true,
  milkyWayBrightness: 0.45,
  showDeepSky: false,
  enableProperMotion: true,
  gamma: 1.0,
  showOrbits: true, // Deprecated, kept for safety
  showSunOrbits: true,
  showPlanetOrbits: true,
  showDwarfPlanetOrbits: true,
  showMoonOrbits: true,
  orbitTrailLength: 0.62, // Fraction of full orbit shown as fading trail (0.05..1.0)
  showAxes: false,
  objectInfoMode: 'window', // 'tooltip', 'window', 'off'
  coordinateSystem: 'Heliocentric', // 'Heliocentric', 'Geocentric', 'Barycentric', 'Tychonic'
  referencePlane: 'Ecliptic', // 'Equatorial' or 'Ecliptic'
  showZodiacs: false, // Constellation lines
  showConstellations: false, // Constellation regions/boundaries
  showAsterisms: false,
  showZodiacSigns: false, // Zodiac sign sprites
  showHabitableZone: false,
  showMagneticFields: false,
  showSunMagneticFieldBasic: false,
  showSunMagneticField: false,
  showPlanetColors: false, // New flag for orbit colors
  showDwarfPlanetColors: false, // New flag for dwarf orbit colors
  showSun: true,
  showPlanets: true,
  showLargestMoons: true,
  showMajorMoons: false,
  showSmallMoons: false,
  showDwarfPlanets: false,
  enableS2Terrain: true,
  earthClouds: true,
  earthCloudShadows: true,
  earthLiveClouds: false,
  earthSeasons: true,
  earthNightLights: true,
  earthAtmosphere: true,
  earthBorders: false,
  earthSubNations: false,
  earthDistricts: false,
  earthCapitalFlags: false,
  earthCutaway: false,
  eclipseShadowMode: 'realistic' as 'realistic' | 'highlight' | 'off',
  showNomenclature: false,
  showLatLonGrid: false,
  showSmallBodies: false,
  showEarthConstellations: false,
  showExoplanets: false,
  showSpacecraftFleets: false,
  showSpacecraftTrails: true,
  showExtragalactic: true,
  showExtragalacticLabels: false,
  showPlanetNine: false,
  showHeliosphere: false,
  showOortCloud: false,
  showEarthDebris: false,
  showCosmicWeb: false,
  showRealGalaxies: true,
  showGaiaQuasars: true,
  enableProceduralGalaxies: true,
  showCmbHorizon: true,
  enableDr4SkyStreaming: true,
  enableDr4LiveCone: true,
  enableDr4Octree: true,
  enableBinaryStarOrbits: true,
  enableProceduralGalaxyStars: true,
  showFPS: false,
  showMissions: {
    voyager1: false,
    voyager2: false,
    pioneer10: false,
    pioneer11: false,
    galileo: false,
    cassini: false,
    newHorizons: false,
    parkerSolarProbe: false,
    juno: false,
    rosetta: false,
    ulysses: false,
    teslaRoadster: false,
    europaClipper: false,
    juice: false,
    psyche: false,
    bepiColombo: false,
    lucy: false,
    osirisApex: false,
    hera: false,
    solarOrbiter: false,
    apollo11: false,
    vostok1: false,
    mercury6: false,
    vostok6: false,
    apollo8: false,
    apollo13: false,
    apollo17: false,
    sts1: false,
    sts31: false,
    issExp1: false,
    shenzhou5: false,
    crewDemo2: false,
    artemis2: false,
    dawn: false,
    messenger: false,
    hayabusa2: false,
  },
  date: new Date(),
  stop: false,
  music: {
    enabled: false,
    volume: 0.5,
    playlist: [], // Array of track IDs to play
    currentTrackName: '---', // Display string for UI
    shuffle: false,
  },
  debug: false,
};
