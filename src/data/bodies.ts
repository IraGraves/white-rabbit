/**
 * @file bodies.ts
 * @description Static data definitions for planets, dwarf planets, and their physical properties.
 *
 * This file contains comprehensive data for all major planets (Mercury through Neptune) and dwarf
 * planets (Ceres, Pluto, Haumea, Makemake, Eris). Each body includes physical properties, orbital
 * parameters, texture paths, and detailed metadata for the object info display.
 *
 * Data structure:
 * - name: Display name for UI
 * - body: Astronomy Engine identifier (if supported)
 * - radius: Radius relative to Earth (Earth = 1.0)
 * - color: Hex color code fallback before texture loads
 * - period: Orbital period in days
 * - texture: Path to surface texture image
 * - rotationPeriod: Rotation period in hours
 * - axialTilt: Axial tilt in degrees
 * - moons: Array of moon objects (imported from moonData.ts)
 * - magneticField: Optional magnetic field configuration (strength, tilt, color)
 * - details: Physical details for object info window (mass, density, temperature, etc.)
 * - elements: Keplerian orbital elements for bodies not in Astronomy Engine
 *
 * Data sources: NASA JPL, IAU, published scientific literature
 */
import type { CelestialBodyData, MoonData } from '../types';
import { largestMoons, majorMoons, smallMoons } from './moonData';

/**
 * Helper function to merge moon data from multiple categories
 */
function getMoonsForPlanet(planetName: string): MoonData[] {
  const moons: MoonData[] = [];

  // Add largest moons
  if (largestMoons[planetName]) {
    moons.push(...largestMoons[planetName]);
  }

  // Add major moons
  if (majorMoons[planetName]) {
    moons.push(...majorMoons[planetName]);
  }

  // Add small moons
  if (smallMoons[planetName]) {
    moons.push(...smallMoons[planetName]);
  }

  return moons;
}

/**
 * Planet data for major planets
 * @property {string} name - Display name
 * @property {string} body - Astronomy Engine body identifier
 * @property {number} radius - Radius relative to Earth (Earth = 1.0)
 * @property {number} period - Orbital period in days
 * @property {number} rotationPeriod - Rotation period in hours
 * @property {number} axialTilt - Axial tilt in degrees
 * @property {string} texture - Path to surface texture
 * @property {Object[]} [moons] - Array of moon objects (optional)
 */
export const planetData: CelestialBodyData[] = [
  {
    name: 'Mercury',
    category: 'Terrestrial',
    body: 'Mercury',
    radius: 0.38,
    color: 0xaaaaaa,
    period: 88,
    texture: `${import.meta.env.BASE_URL}assets/textures/mercury.jpg`,
    rotationPeriod: 1408,
    axialTilt: 0.01,
    details: {
      mass: 0.33e24,
      density: '5427 kg/m³',
      gravity: '0.38 g',
      albedo: '0.12',
      temp: '-173°C to 427°C',
      pressure: '~0 bar',
      solarDay: '176 days',
      siderealDay: '58.6 days',
      eccentricity: '0.205',
      inclination: '7.0°',
    },
    magneticField: { strength: 1.5, tilt: 0, color: 0x00ffff }, // Weak (~1.5 radii)
  },
  {
    name: 'Venus',
    category: 'Terrestrial',
    body: 'Venus',
    radius: 0.95,
    color: 0xffcc00,
    period: 225,
    texture: `${import.meta.env.BASE_URL}assets/textures/venus.jpg`,
    rotationPeriod: 5832,
    axialTilt: 177.4,
    details: {
      mass: 4.87e24,
      density: '5243 kg/m³',
      gravity: '0.90 g',
      albedo: '0.75',
      temp: '462°C',
      pressure: '92 bar',
      solarDay: '116.75 days',
      siderealDay: '243 days',
      eccentricity: '0.007',
      inclination: '3.4°',
    },
  },
  {
    name: 'Earth',
    category: 'Terrestrial',
    body: 'Earth',
    radius: 1,
    color: 0x2233ff,
    period: 365.25,
    texture: `${import.meta.env.BASE_URL}assets/textures/earth.jpg`,
    cloudTexture: `${import.meta.env.BASE_URL}assets/textures/earth_clouds.png`,
    rotationPeriod: 24,
    axialTilt: 23.4,
    details: {
      mass: 5.97e24,
      density: '5514 kg/m³',
      gravity: '1.0 g',
      albedo: '0.30',
      temp: '-88°C to 58°C',
      pressure: '1.013 bar',
      solarDay: '24 h',
      siderealDay: '23h 56m',
      eccentricity: '0.017',
      inclination: '0.0°',
    },
    moons: getMoonsForPlanet('Earth'),
    magneticField: { strength: 10, tilt: 11.5, color: 0x00ffff }, // Moderate (~10 radii)
  },
  {
    name: 'Mars',
    category: 'Terrestrial',
    body: 'Mars',
    radius: 0.53,
    color: 0xff4400,
    period: 687,
    texture: `${import.meta.env.BASE_URL}assets/textures/mars.jpg`,
    rotationPeriod: 24.6,
    axialTilt: 25.2,
    details: {
      mass: 0.642e24,
      density: '3933 kg/m³',
      gravity: '0.38 g',
      albedo: '0.16',
      temp: '-153°C to 20°C',
      pressure: '0.006 bar',
      solarDay: '24h 40m',
      siderealDay: '24h 37m',
      eccentricity: '0.094',
      inclination: '1.85°',
    },
    moons: getMoonsForPlanet('Mars'),
  },
  {
    name: 'Jupiter',
    category: 'Gas Giant',
    body: 'Jupiter',
    radius: 11,
    color: 0xd2b48c,
    period: 4333,
    texture: `${import.meta.env.BASE_URL}assets/textures/jupiter.jpg`,
    rotationPeriod: 9.9,
    axialTilt: 3.1,
    details: {
      mass: 1898e24,
      density: '1326 kg/m³',
      gravity: '2.53 g',
      albedo: '0.34',
      temp: '-108°C',
      pressure: 'n/a',
      solarDay: '9h 56m',
      siderealDay: '9h 55m',
      eccentricity: '0.049',
      inclination: '1.3°',
    },
    moons: getMoonsForPlanet('Jupiter'),
    magneticField: { strength: 65, tilt: 9.6, color: 0x00ffff }, // Massive (~65 radii)
  },
  {
    name: 'Saturn',
    category: 'Gas Giant',
    body: 'Saturn',
    radius: 9,
    color: 0xeebb88,
    period: 10759,
    texture: `${import.meta.env.BASE_URL}assets/textures/saturn.jpg`,
    rotationPeriod: 10.7,
    axialTilt: 26.7,
    ring: {
      inner: 11.0,
      outer: 21.2,
      color: 0xaa8866,
      texture: `${import.meta.env.BASE_URL}assets/textures/saturn_ring.png`,
    },
    details: {
      mass: 568e24,
      density: '687 kg/m³',
      gravity: '1.07 g',
      albedo: '0.34',
      temp: '-139°C',
      pressure: 'n/a',
      solarDay: '10h 33m',
      siderealDay: '10h 33m',
      eccentricity: '0.057',
      inclination: '2.49°',
    },
    moons: getMoonsForPlanet('Saturn'),
    magneticField: { strength: 20, tilt: 0, color: 0x00ffff }, // Strong (~20 radii)
  },
  {
    name: 'Uranus',
    category: 'Ice Giant',
    body: 'Uranus',
    radius: 4,
    color: 0x4fd0e7,
    period: 30687,
    texture: `${import.meta.env.BASE_URL}assets/textures/uranus.jpg`,
    rotationPeriod: 17.2,
    axialTilt: 97.8,
    ring: {
      inner: 6.2,
      outer: 8.6,
      color: 0x99b8cc,
    },
    details: {
      mass: 86.8e24,
      density: '1271 kg/m³',
      gravity: '0.89 g',
      albedo: '0.30',
      temp: '-197°C',
      pressure: 'n/a',
      solarDay: '17h 14m',
      siderealDay: '17h 14m',
      eccentricity: '0.046',
      inclination: '0.77°',
    },
    moons: getMoonsForPlanet('Uranus'),
    magneticField: { strength: 18, tilt: 59, color: 0x00ffff }, // Moderate (~18 radii)
  },
  {
    name: 'Neptune',
    category: 'Ice Giant',
    body: 'Neptune',
    radius: 3.9,
    color: 0x4b70dd,
    period: 60190,
    texture: `${import.meta.env.BASE_URL}assets/textures/neptune.jpg`,
    rotationPeriod: 16.1,
    axialTilt: 28.3,
    ring: {
      inner: 6.5,
      outer: 9.8,
      color: 0x7799cc,
    },
    details: {
      mass: 102e24,
      density: '1638 kg/m³',
      gravity: '1.14 g',
      albedo: '0.29',
      temp: '-201°C',
      pressure: 'n/a (Gas Giant)',
      solarDay: '16h 6m',
      siderealDay: '16h 6m',
      eccentricity: '0.011',
      inclination: '1.77°',
    },
    moons: getMoonsForPlanet('Neptune'),
    magneticField: { strength: 24, tilt: 47, color: 0x00ffff }, // Moderate (~24 radii)
  },
];

/**
 * Dwarf planet data
 * Uses Keplerian orbital elements for bodies not in Astronomy Engine
 * @property {Object} elements - Keplerian orbital elements
 * @property {number} elements.a - Semi-major axis in AU
 * @property {number} elements.e - Eccentricity (0 = circular, >0 = elliptical)
 * @property {number} elements.i - Inclination in degrees
 * @property {number} elements.Omega - Longitude of ascending node in degrees
 * @property {number} elements.w - Argument of perihelion in degrees
 * @property {number} elements.M - Mean anomaly at J2000 epoch in degrees
 */
export const dwarfPlanetData: CelestialBodyData[] = [
  {
    name: 'Ceres',
    type: 'dwarf',
    radius: 0.07,
    color: 0xaaaaaa,
    period: 1682,
    texture: `${import.meta.env.BASE_URL}assets/textures/ceres.jpg`,
    rotationPeriod: 9.1,
    axialTilt: 4,
    elements: { a: 2.767, e: 0.079, i: 10.59, Omega: 80.33, w: 73.51, M: 77.37 },
    details: {
      mass: 0.0009e24,
      density: '2162 kg/m³',
      gravity: '0.03 g',
      albedo: '0.09',
      temp: '-105°C to -38°C',
      pressure: '0',
      solarDay: '9h 4m',
      siderealDay: '9h 4m',
      eccentricity: '0.079',
      inclination: '10.59°',
    },
  },
  {
    name: 'Vesta',
    type: 'dwarf',
    radius: 0.041,
    color: 0xb8b2a8,
    period: 1325.75,
    texture: `${import.meta.env.BASE_URL}assets/textures/vesta.webp`,
    rotationPeriod: 5.342,
    axialTilt: 29,
    elements: { a: 2.3615, e: 0.0887, i: 7.14, Omega: 103.85, w: 151.2, M: 20.86 },
    details: {
      mass: 0.000259e24,
      density: '3456 kg/m³',
      gravity: '0.025 g',
      albedo: '0.42',
      temp: '-188°C to -18°C',
      pressure: '0',
      solarDay: '5h 20m',
      siderealDay: '5h 20m',
      eccentricity: '0.0887',
      inclination: '7.14°',
    },
  },
  {
    name: 'Pluto',
    type: 'dwarf',
    body: 'Pluto',
    radius: 0.18,
    color: 0xddaa88,
    period: 90560,
    texture: `${import.meta.env.BASE_URL}assets/textures/pluto.png`,
    rotationPeriod: 153.3,
    axialTilt: 122.5,
    moons: getMoonsForPlanet('Pluto'),
    details: {
      mass: 0.013e24,
      density: '1860 kg/m³',
      gravity: '0.06 g',
      albedo: '0.5',
      temp: '-240°C to -218°C',
      pressure: '0.00001 bar',
      solarDay: '6.39 days',
      siderealDay: '6.39 days',
      eccentricity: '0.248',
      inclination: '17.16°',
    },
  },
  {
    name: 'Haumea',
    type: 'dwarf',
    radius: 0.13,
    color: 0xeeeeee,
    period: 103468,
    texture: `${import.meta.env.BASE_URL}assets/textures/haumea.png`,
    rotationPeriod: 3.9,
    axialTilt: 14,
    ring: { inner: 0.34, outer: 0.39, color: 0xdde8f2 },
    moons: getMoonsForPlanet('Haumea'),
    elements: { a: 43.18, e: 0.195, i: 28.21, Omega: 122.16, w: 238.78, M: 219.87 },
    details: {
      mass: 0.004e24,
      density: '1885 kg/m³',
      gravity: '0.04 g',
      albedo: '0.7',
      temp: '-241°C',
      pressure: '0',
      solarDay: '3.9 h',
      siderealDay: '3.9 h',
      eccentricity: '0.195',
      inclination: '28.21°',
    },
  },
  {
    name: 'Makemake',
    type: 'dwarf',
    radius: 0.11,
    color: 0xddbb99,
    period: 112897,
    texture: `${import.meta.env.BASE_URL}assets/textures/makemake.jpg`,
    rotationPeriod: 22.5,
    axialTilt: 0,
    moons: getMoonsForPlanet('Makemake'),
    elements: { a: 45.43, e: 0.161, i: 28.98, Omega: 79.62, w: 294.84, M: 200.0 },
    details: {
      mass: 0.003e24,
      density: '1700 kg/m³',
      gravity: '0.05 g',
      albedo: '0.7',
      temp: '-243°C',
      pressure: '0',
      solarDay: '22.5 h',
      siderealDay: '22.5 h',
      eccentricity: '0.161',
      inclination: '28.98°',
    },
  },
  {
    name: 'Eris',
    type: 'dwarf',
    radius: 0.18,
    color: 0xffffff,
    period: 203830,
    texture: `${import.meta.env.BASE_URL}assets/textures/eris.jpg`,
    rotationPeriod: 25.9,
    axialTilt: 0,
    moons: getMoonsForPlanet('Eris'),
    elements: { a: 67.86, e: 0.436, i: 44.04, Omega: 35.95, w: 151.64, M: 200.0 },
    details: {
      mass: 0.016e24,
      density: '2520 kg/m³',
      gravity: '0.08 g',
      albedo: '0.96',
      temp: '-243°C to -217°C',
      pressure: '0',
      solarDay: '25.9 h',
      siderealDay: '25.9 h',
      eccentricity: '0.436',
      inclination: '44.04°',
    },
  },
  {
    name: 'Sedna',
    type: 'dwarf',
    radius: 0.078,
    color: 0xc85232,
    period: 4160000,
    texture: '',
    rotationPeriod: 10.27,
    axialTilt: 12,
    elements: { a: 506.0, e: 0.8496, i: 11.93, Omega: 144.25, w: 311.35, M: 358.12 },
    details: {
      mass: '~0.001e24',
      density: '~2000 kg/m³',
      gravity: '0.03 g',
      albedo: '0.32',
      temp: '-261°C',
      pressure: '0',
      solarDay: '10.3 h',
      siderealDay: '10.3 h',
      eccentricity: '0.850',
      inclination: '11.93°',
    },
  },
  {
    name: 'Quaoar',
    type: 'dwarf',
    radius: 0.087,
    color: 0xb87a62,
    period: 105490,
    texture: '',
    rotationPeriod: 17.68,
    axialTilt: 14,
    ring: { inner: 0.56, outer: 0.65, color: 0xd8c4b2 },
    moons: getMoonsForPlanet('Quaoar'),
    elements: { a: 43.69, e: 0.039, i: 7.99, Omega: 188.93, w: 147.48, M: 298.5 },
    details: {
      mass: 0.0012e24,
      density: '1700 kg/m³',
      gravity: '0.03 g',
      albedo: '0.11',
      temp: '-229°C',
      pressure: '0',
      solarDay: '17.7 h',
      siderealDay: '17.7 h',
      eccentricity: '0.039',
      inclination: '7.99°',
    },
  },
  {
    name: 'Gonggong',
    type: 'dwarf',
    radius: 0.097,
    color: 0xa84836,
    period: 201780,
    texture: '',
    rotationPeriod: 22.4,
    axialTilt: 8,
    moons: getMoonsForPlanet('Gonggong'),
    elements: { a: 67.33, e: 0.503, i: 30.74, Omega: 336.86, w: 207.88, M: 107.1 },
    details: {
      mass: 0.00175e24,
      density: '1740 kg/m³',
      gravity: '0.03 g',
      albedo: '0.14',
      temp: '-243°C',
      pressure: '0',
      solarDay: '22.4 h',
      siderealDay: '22.4 h',
      eccentricity: '0.503',
      inclination: '30.74°',
    },
  },
  {
    name: 'Orcus',
    type: 'dwarf',
    radius: 0.072,
    color: 0x9aa4ae,
    period: 89560,
    texture: '',
    rotationPeriod: 13.19,
    axialTilt: 15,
    moons: getMoonsForPlanet('Orcus'),
    elements: { a: 39.17, e: 0.227, i: 20.59, Omega: 268.78, w: 72.31, M: 180.5 },
    details: {
      mass: 0.00063e24,
      density: '1530 kg/m³',
      gravity: '0.02 g',
      albedo: '0.23',
      temp: '-229°C',
      pressure: '0',
      solarDay: '13.2 h',
      siderealDay: '13.2 h',
      eccentricity: '0.227',
      inclination: '20.59°',
    },
  },
  {
    name: 'Chariklo',
    type: 'dwarf',
    category: 'Centaur',
    radius: 0.024,
    color: 0x73685f,
    period: 22980,
    texture: '',
    rotationPeriod: 7.0,
    axialTilt: 34,
    ring: { inner: 0.068, outer: 0.086, color: 0xd9cbb8 },
    elements: { a: 15.82, e: 0.172, i: 23.38, Omega: 300.45, w: 242.02, M: 112.4 },
    details: {
      mass: '~7e18 kg',
      density: '~1000 kg/m³',
      gravity: '0.003 g',
      albedo: '0.04',
      temp: '-203°C',
      pressure: '0',
      solarDay: '7.0 h',
      siderealDay: '7.0 h',
      eccentricity: '0.172',
      inclination: '23.38°',
    },
  },
  {
    name: 'Arrokoth',
    type: 'dwarf',
    category: 'Kuiper Belt Contact Binary',
    radius: 0.016,
    color: 0xa64e38,
    period: 108700,
    texture: '',
    rotationPeriod: 15.92,
    axialTilt: 98,
    elements: { a: 44.58, e: 0.042, i: 2.45, Omega: 158.99, w: 174.4, M: 317.6 },
    details: {
      mass: '~7.5e14 kg',
      density: '~235 kg/m³',
      gravity: '0.0001 g',
      albedo: '0.06',
      temp: '-231°C',
      pressure: '0',
      solarDay: '15.9 h',
      siderealDay: '15.9 h',
      eccentricity: '0.042',
      inclination: '2.45°',
    },
  },
  {
    name: 'Planet Nine',
    type: 'dwarf',
    category: 'Hypothetical Ice Giant',
    radius: 2.8,
    color: 0x3b6ee8,
    period: 4080000,
    texture: '',
    rotationPeriod: 16.0,
    axialTilt: 22,
    elements: { a: 500.0, e: 0.25, i: 16.0, Omega: 98.0, w: 150.0, M: 175.0 },
    details: {
      mass: '~5–6 M⊕ (hypothetical)',
      density: '~2500 kg/m³',
      gravity: '~0.8 g',
      albedo: '~0.45',
      temp: '~-226°C (47 K)',
      pressure: 'H₂/He envelope',
      solarDay: '~16 h',
      siderealDay: '~16 h',
      eccentricity: '0.25',
      inclination: '16.0°',
    },
    visible: false, // Research layer: toggled via config.showPlanetNine
  },
  {
    name: 'Tesla Roadster',
    type: 'dwarf', // Treated as a dwarf/custom body for rendering logic
    radius: 0.00001, // Tiny
    color: 0xe31937,
    period: 557, // ~1.5 years
    texture: '', // No texture, just color or maybe model
    rotationPeriod: 4, // Tumble
    axialTilt: 0,
    elements: {
      a: 1.3249,
      e: 0.25855,
      i: 1.088,
      Omega: 317.35,
      w: 177.32,
      M: 355.0,
      epoch: 2458164.5,
    },
    details: {
      mass: '1250 kg',
      density: 'n/a',
      gravity: '0 g',
      albedo: 'Variable',
      temp: 'Variable',
      pressure: '0',
      solarDay: 'n/a',
      siderealDay: 'n/a',
      eccentricity: '0.259',
      inclination: '1.09°',
    },
    visible: false, // Hidden by default, toggled by mission logic
  },
];
