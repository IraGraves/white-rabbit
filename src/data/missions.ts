/**
 * @file missions.ts (data)
 * @description Static data definitions for historic space missions.
 *
 * Contains trajectory waypoints, dates, and mission-specific details for:
 * - Voyager 1 & 2
 * - Pioneer 10 & 11
 * - Galileo, Cassini, Juno
 * - New Horizons, Parker Solar Probe, Ulysses, Rosetta
 */
import * as THREE from 'three';

// Custom orbital elements for bodies not in Astronomy Engine
// These are essential for "Trajectory Pinning" - ensuring flyby waypoints are
// calculated at precise 3D locations rather than interpolated through the Sun.
/**
 * Keplerian Elements Key:
 * a: Semi-major axis in AU (Size of orbit)
 * e: Eccentricity (0 = circular, 0.99 = highly elliptical)
 * i: Inclination in degrees (Tilt relative to ecliptic)
 * Omega: Longitude of Ascending Node in degrees (Orientation of nodal line)
 * w: Argument of Perihelion in degrees (Orientation of ellipse)
 * M: Mean Anomaly in degrees (Position at Epoch)
 * epoch: Reference date (Julian Day or Date string)
 */
import type { CustomBody } from '../types';

export const customBodies: Record<string, CustomBody> = {
  '67P': { a: 3.46, e: 0.641, i: 7.04, Omega: 50.1, w: 12.7, M: 303.7 }, // Comet 67P
  Ulysses: { a: 3.37, e: 0.603, i: 79.1, Omega: 337.2, w: 22.4, M: 0 }, // Ulysses orbit approx
  Arrokoth: { a: 44.58, e: 0.042, i: 2.45, Omega: 293.0, w: 323.0, M: 0 }, // Arrokoth
  // Asteroids for mission flybys (Epochs in JD or Date)
  Gaspra: {
    a: 2.21,
    e: 0.173,
    i: 4.11,
    Omega: 252.99,
    w: 129.88,
    M: 173.1,
    epoch: 2460200.5,
  },
  Ida: {
    a: 2.861,
    e: 0.0444,
    i: 1.13,
    Omega: 323.59,
    w: 113.88,
    M: 205.36,
    epoch: 2460200.5,
  },
  Steins: {
    a: 2.363,
    e: 0.146,
    i: 9.94,
    Omega: 55.37,
    w: 251.08,
    M: 182.24,
    epoch: 2458200.5,
  },
  Lutetia: {
    a: 2.436,
    e: 0.164,
    i: 3.06,
    Omega: 80.84,
    w: 250.3,
    M: 38.89,
    epoch: 2460200.5,
  },
  'Tesla Roadster': {
    a: 1.3249, // a = q / (1-e) = 0.98606 / (1 - 0.25855)
    e: 0.25855,
    i: 1.088,
    Omega: 317.35,
    w: 177.32,
    M: 355.0,
    epoch: 2458164.5,
  },
  Psyche: { a: 2.923, e: 0.134, i: 3.096, Omega: 150.03, w: 228.05, M: 192.4, epoch: 2460600.5 },
  Bennu: { a: 1.1264, e: 0.2037, i: 6.035, Omega: 2.06, w: 66.22, M: 101.7, epoch: 2458455.5 },
  Apophis: { a: 0.9224, e: 0.1912, i: 3.331, Omega: 204.45, w: 126.4, M: 238.1, epoch: 2460600.5 },
  Ryugu: { a: 1.1896, e: 0.1903, i: 5.884, Omega: 251.62, w: 211.43, M: 255.1, epoch: 2458296.5 },
  Didymos: { a: 1.6442, e: 0.3838, i: 3.408, Omega: 73.19, w: 319.32, M: 310.2, epoch: 2460600.5 },
  Eurybates: { a: 5.195, e: 0.089, i: 8.05, Omega: 43.55, w: 27.14, M: 155.0, epoch: 2460600.5 },
  Vesta: { a: 2.3615, e: 0.0887, i: 7.14, Omega: 103.85, w: 151.2, M: 20.9, epoch: 2455758.5 },
  Ceres: { a: 2.7675, e: 0.0758, i: 10.59, Omega: 80.33, w: 72.59, M: 95.99, epoch: 2457087.5 },
  SolarOrbiter: { a: 0.65, e: 0.56, i: 24.0, Omega: 132.0, w: 80.0, M: 40.0, epoch: 2460600.5 },
};

import type { MissionData } from '../types';

// Mission Definitions
export const missionData: MissionData[] = [
  {
    id: 'voyager1',
    name: 'Voyager 1',
    launchYear: 1977,
    agency: 'NASA',
    color: 0x00ffff,
    summary:
      'Launched in 1977, Voyager 1 is the farthest human-made object from Earth. After visiting Jupiter and Saturn, it crossed the heliopause in 2012, becoming the first spacecraft to enter interstellar space.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'assets/models/voyager.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Voyager_1',
    exit: { ra: 17.2, dec: 12.1 }, // Ophiuchus
    timeline: [
      { date: '1977-09-05T13:59:25Z', label: 'Launch' },
      { date: '1979-03-05', label: 'Jupiter Flyby' },
      { date: '1980-11-12', label: 'Saturn Flyby' },
      { date: '1990-02-14', label: 'Pale Blue Dot' },
      { date: '2012-08-25', label: 'Interstellar Space' },
    ],
    waypoints: [
      { date: '1977-09-05T13:59:25Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '1979-03-05', body: 'Jupiter', offset: { x: 0.0028, y: 0.001, z: 0 } }, // ~420,000 km (Radius + 349k center-dist)
      { date: '1980-11-12', body: 'Saturn', offset: { x: 0.0012, y: 0.0005, z: 0.0002 } }, // ~184,000 km (Center dist)
      { date: '1990-02-14', dist: 40.11, label: 'Pale Blue Dot' }, // ~6 billion km (40.11 AU) - Explicit Anchor
      { date: '2004-12-16', dist: 94, label: 'Termination Shock' },
      { date: '2012-08-25', dist: 121, label: 'Heliopause' },
      { date: '2024-01-01', dist: 162, label: 'Current' },
      { date: '2050-01-01', dist: 255, label: 'Future' }, // Extrapolated
    ],
  },
  {
    id: 'voyager2',
    name: 'Voyager 2',
    launchYear: 1977,
    agency: 'NASA',
    color: 0xff00ff,
    summary:
      'Voyager 2 is the only spacecraft to have visited Uranus and Neptune. Launched shortly before Voyager 1, it completed the "Grand Tour" of the outer solar system and entered interstellar space in 2018.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'assets/models/voyager.glb', // Same model
    wikiUrl: 'https://en.wikipedia.org/wiki/Voyager_2',
    exit: { ra: 20.0, dec: -60.0 }, // Pavo/Telescopium
    timeline: [
      { date: '1977-08-20T15:32:33Z', label: 'Launch' },
      { date: '1979-07-09', label: 'Jupiter Flyby' },
      { date: '1981-08-25', label: 'Saturn Flyby' },
      { date: '1986-01-24', label: 'Uranus Flyby' },
      { date: '1989-08-25', label: 'Neptune Flyby' },
      { date: '2018-11-05', label: 'Interstellar Space' },
    ],
    waypoints: [
      { date: '1977-08-20T15:32:33Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '1979-07-09', body: 'Jupiter', offset: { x: 0.005, y: 0, z: 0 } }, // ~722,000 km (Radius + 650k altitude)
      { date: '1981-08-25', body: 'Saturn', offset: { x: 0, y: 0.0011, z: 0.0005 } }, // ~161,000 km (Radius + 101k altitude)
      { date: '1986-01-24', body: 'Uranus', offset: { x: 0.001, y: 0.0005, z: 0 } }, // Flyby offset ~150,000km
      { date: '1989-08-25', body: 'Neptune', offset: { x: 0.0005, y: 0.0002, z: 0 } }, // Flyby offset ~75,000km
      { date: '2007-08-30', dist: 84, label: 'Termination Shock' },
      { date: '2018-11-05', dist: 119, label: 'Heliopause' },
      { date: '2024-01-01', dist: 136, label: 'Current' },
      { date: '2050-01-01', dist: 215, label: 'Future' }, // Extrapolated
    ],
  },
  {
    id: 'pioneer10',
    name: 'Pioneer 10',
    launchYear: 1972,
    agency: 'NASA',
    color: 0xffa500,
    summary:
      'Pioneer 10 was the first spacecraft to travel through the asteroid belt and visit Jupiter. It sent back the first close-up images of the giant planet and carried a famous golden plaque with a message for extraterrestrial life.',
    image: 'assets/missions/pioneer.jpg',
    modelPath: 'assets/models/pioneer_10.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Pioneer_10',
    exit: { ra: 5.2, dec: 26.0 }, // Taurus
    timeline: [
      { date: '1972-03-03T02:04:43Z', label: 'Launch' },
      { date: '1973-12-04', label: 'Jupiter Flyby' },
      { date: '1983-06-13', label: 'Neptune Orbit' },
      { date: '2003-01-23', label: 'End of Mission (Signal Lost)' },
    ],
    waypoints: [
      { date: '1972-03-03T02:04:43Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '1973-12-04', body: 'Jupiter', offset: { x: 0.0009, y: 0, z: 0 } }, // ~130,000km
      { date: '1976-01-01', dist: 9.5, label: 'Saturn Orbit' }, // Approx crossing
      { date: '1983-06-13', dist: 30.1, label: 'Neptune Orbit' }, // Approx crossing
      { date: '2003-01-23', dist: 80, label: 'End of Comms' },
      { date: '2024-01-01', dist: 135, label: 'Current' },
      { date: '2050-01-01', dist: 200, label: 'Future' }, // Extrapolated
    ],
  },
  {
    id: 'pioneer11',
    name: 'Pioneer 11',
    launchYear: 1973,
    agency: 'NASA',
    color: 0x00ff00,
    summary:
      'Pioneer 11 was the second mission to investigate Jupiter and the outer solar system and the first to explore Saturn and its main rings.',
    image: 'assets/missions/pioneer.jpg',
    modelPath: 'assets/models/pioneer_10.glb', // Same basic design
    wikiUrl: 'https://en.wikipedia.org/wiki/Pioneer_11',
    exit: { ra: 18.8, dec: -8.0 }, // Scutum
    timeline: [
      { date: '1973-04-06T02:25:45Z', label: 'Launch' },
      { date: '1974-12-02', label: 'Jupiter Flyby' },
      { date: '1979-09-01', label: 'Saturn Flyby' },
      { date: '1995-11-24', label: 'End of Mission (Signal Lost)' },
    ],
    waypoints: [
      { date: '1973-04-06T02:25:45Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '1974-12-02', body: 'Jupiter', offset: { x: 0.00028, y: 0.0004, z: 0 } }, // ~42,000 km (Cloud tops)
      { date: '1979-09-01', body: 'Saturn', offset: { x: 0.00014, y: 0.0001, z: 0.0001 } }, // ~21,000 km
      { date: '1995-11-24', dist: 44, label: 'End of Comms' },
      { date: '2024-01-01', dist: 113, label: 'Current' },
      { date: '2050-01-01', dist: 175, label: 'Future' }, // Extrapolated
    ],
  },
  {
    id: 'galileo',
    name: 'Galileo',
    launchYear: 1989,
    agency: 'NASA',
    color: 0xffd700,
    summary:
      'Galileo was an unmanned spacecraft that studied the planet Jupiter and its moons, as well as several other Solar System bodies. It was the first spacecraft to orbit an outer planet.',
    image: 'assets/missions/galileo.jpg',
    modelPath: 'assets/models/Galileo.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Galileo_(spacecraft)',
    timeline: [
      { date: '1989-10-19T01:29:34Z', label: 'Launch' },
      { date: '1990-02-10', label: 'Venus Flyby' },
      { date: '1990-12-08', label: 'Earth Flyby 1' },
      { date: '1991-10-29', label: 'Gaspra Flyby' },
      { date: '1992-12-08', label: 'Earth Flyby 2' },
      { date: '1993-08-28', label: 'Ida Flyby' },
      { date: '1995-12-07', label: 'Jupiter Arrival' },
      { date: '2003-09-21', label: 'Impact into Jupiter' },
    ],
    waypoints: [
      { date: '1989-10-19T01:29:34Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '1990-02-10', body: 'Venus', offset: { x: 0.00011, y: 0, z: 0 } }, // 16,000 km
      { date: '1990-12-08', body: 'Earth', offset: { x: 0.00005, y: 0, z: 0 } }, // 960 km alt
      { date: '1991-10-29', customBody: 'Gaspra', label: 'Gaspra' }, // Gaspra
      { date: '1992-12-08', body: 'Earth', offset: { x: 0.000045, y: 0, z: 0.00001 } }, // 303 km alt
      { date: '1993-08-28', customBody: 'Ida', label: 'Ida' }, // Ida
      { date: '1995-12-07', body: 'Jupiter', offset: { x: 0.003, y: 0, z: 0 } }, // Arrival
      { date: '2003-09-21', body: 'Jupiter', label: 'Impact' }, // End
    ],
  },
  {
    id: 'cassini',
    name: 'Cassini',
    launchYear: 1997,
    agency: 'NASA/ESA/ASI',
    color: 0x0088ff,
    summary:
      'Cassini-Huygens was a collaboration between NASA, ESA, and ASI to send a probe to study the planet Saturn and its system, including its rings and natural satellites.',
    image: 'assets/missions/cassini.jpg',
    modelPath: 'assets/models/cassini.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Cassini%E2%80%93Huygens',
    timeline: [
      { date: '1997-10-15T09:27:12Z', label: 'Launch' },
      { date: '1998-04-26', label: 'Venus Flyby 1' },
      { date: '1999-06-24', label: 'Venus Flyby 2' },
      { date: '1999-08-18', label: 'Earth Flyby' },
      { date: '2000-12-30', label: 'Jupiter Flyby' },
      { date: '2004-07-01', label: 'Saturn Arrival' },
      { date: '2017-09-15', label: 'Grand Finale' },
    ],
    waypoints: [
      { date: '1997-10-15T09:27:12Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '1998-04-26', body: 'Venus', offset: { x: 0.000042, y: 0.00001, z: 0 } }, // 284 km alt
      { date: '1999-06-24', body: 'Venus', offset: { x: 0.000044, y: 0.00001, z: 0 } }, // 600 km alt
      { date: '1999-08-18', body: 'Earth', offset: { x: 0.00005, y: 0.00001, z: 0 } }, // 1,171 km alt
      { date: '2000-12-30', body: 'Jupiter', offset: { x: 0.065, y: 0.01, z: 0 } }, // 9.7 million km
      { date: '2004-07-01', body: 'Saturn', offset: { x: 0.0005, y: 0, z: 0 } }, // SOI
      { date: '2017-09-15', body: 'Saturn', label: 'Grand Finale' },
    ],
  },
  {
    id: 'newHorizons',
    name: 'New Horizons',
    launchYear: 2006,
    agency: 'NASA',
    color: 0xffffff,
    summary:
      'New Horizons performed the first flyby of Pluto in 2015 and the first flyby of a Kuiper Belt object (Arrokoth) in 2019.',
    image: 'assets/missions/new_horizons.jpg',
    modelPath: 'procedural:new_horizons',
    wikiUrl: 'https://en.wikipedia.org/wiki/New_Horizons',
    exit: { ra: 19.9, dec: -20.0 }, // Sagittarius
    timeline: [
      { date: '2006-01-19T19:51:19Z', label: 'Launch' },
      { date: '2007-02-28', label: 'Jupiter Flyby' },
      { date: '2015-07-14', label: 'Pluto Flyby' },
      { date: '2019-01-01', label: 'Arrokoth Flyby' },
    ],
    waypoints: [
      { date: '2006-01-19T19:51:19Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '2007-02-28', body: 'Jupiter', offset: { x: 0.002, y: 0, z: 0 } }, // ~2.3 million km
      { date: '2015-07-14', body: 'Pluto', offset: { x: 0.0001, y: 0, z: 0 } }, // ~12,500km
      { date: '2019-01-01', customBody: 'Arrokoth' },
      { date: '2024-01-01', dist: 58, label: 'Current' },
      { date: '2050-01-01', dist: 140, label: 'Future' }, // Extrapolated
    ],
  },
  {
    id: 'parkerSolarProbe',
    name: 'Parker Solar Probe',
    launchYear: 2018,
    agency: 'NASA',
    color: 0xff4500,
    summary:
      'Parker Solar Probe is a NASA robotic spacecraft launched in 2018, with the mission of making observations of the outer corona of the Sun.',
    image: 'assets/missions/parker.jpg',
    modelPath: 'assets/models/parker_solar_probe.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Parker_Solar_Probe',
    timeline: [
      { date: '2018-08-12T08:16:24Z', label: 'Launch' },
      { date: '2018-10-03', label: 'Venus Flyby 1' },
      { date: '2018-11-06', label: 'First Perihelion' },
      { date: '2024-12-24', label: 'Closest Approach' },
    ],
    waypoints: [
      { date: '2018-08-12T08:16:24Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '2018-10-03', body: 'Venus' },
      { date: '2018-11-06', label: 'Perihelion 1', pos: new THREE.Vector3(0.16, 0, 0) }, // ~35 solar radii
      { date: '2019-12-26', body: 'Venus' },
      { date: '2020-07-11', body: 'Venus' },
      { date: '2021-02-20', body: 'Venus' },
      { date: '2021-10-16', body: 'Venus' },
      { date: '2023-08-21', body: 'Venus' },
      { date: '2024-11-06', body: 'Venus' },
      { date: '2024-12-24', label: 'Closest', pos: new THREE.Vector3(0.04, 0, 0) }, // ~9 solar radii
    ],
  },
  {
    id: 'juno',
    name: 'Juno',
    launchYear: 2011,
    agency: 'NASA',
    color: 0xff69b4,
    summary:
      "Juno is a NASA space probe orbiting the planet Jupiter. It was built by Lockheed Martin and is operated by NASA's Jet Propulsion Laboratory.",
    image: 'assets/missions/juno.jpg',
    modelPath: 'assets/models/juno.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Juno_(spacecraft)',
    timeline: [
      { date: '2011-08-05T17:19:13Z', label: 'Launch' },
      { date: '2013-10-09', label: 'Earth Flyby' },
      { date: '2016-07-04', label: 'Jupiter Arrival' },
      { date: '2021-06-07', label: 'Ganymede Flyby' },
      { date: '2022-09-29', label: 'Europa Flyby' },
    ],
    waypoints: [
      { date: '2011-08-05T17:19:13Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '2013-10-09', body: 'Earth', offset: { x: 0.000046, y: 0, z: 0.00001 } }, // 559 km alt
      { date: '2016-07-04', body: 'Jupiter' },
      { date: '2021-06-07', body: 'Jupiter', label: 'Ganymede Flyby' }, // Simplified to Jupiter pos
      { date: '2022-09-29', body: 'Jupiter', label: 'Europa Flyby' },
      { date: '2023-12-30', body: 'Jupiter', label: 'Io Flyby' },
      { date: '2024-01-01', body: 'Jupiter' },
    ],
  },
  {
    id: 'rosetta',
    name: 'Rosetta',
    launchYear: 2004,
    agency: 'ESA',
    color: 0x8a2be2,
    summary:
      'Rosetta was a space probe built by the European Space Agency which performed a detailed study of comet 67P/Churyumov–Gerasimenko.',
    image: 'assets/missions/rosetta.jpg',
    modelPath: 'assets/models/rosetta.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Rosetta_(spacecraft)',
    timeline: [
      { date: '2004-03-02T09:27:00Z', label: 'Launch' },
      { date: '2005-03-04', label: 'Earth Flyby 1' },
      { date: '2007-02-25', label: 'Mars Flyby' },
      { date: '2007-11-13', label: 'Earth Flyby 2' },
      { date: '2008-09-05', label: 'Steins Flyby' },
      { date: '2009-11-13', label: 'Earth Flyby 3' },
      { date: '2010-07-10', label: 'Lutetia Flyby' },
      { date: '2014-08-06', label: 'Comet Arrival' },
      { date: '2016-09-30', label: 'End of Mission' },
    ],
    waypoints: [
      { date: '2004-03-02T09:27:00Z', body: 'Earth', lat: 5.2, lon: -52.7 },
      { date: '2005-03-04', body: 'Earth', offset: { x: 0.000055, y: 0, z: 0 } }, // 1954 km alt
      { date: '2007-02-25', body: 'Mars', offset: { x: 0.000025, y: 0, z: 0 } }, // 250 km alt
      { date: '2007-11-13', body: 'Earth', offset: { x: 0.000078, y: 0, z: 0 } }, // 5300 km alt
      { date: '2008-09-05', customBody: 'Steins' },
      { date: '2009-11-13', body: 'Earth', offset: { x: 0.000059, y: 0, z: 0 } }, // 2481 km alt
      { date: '2010-07-10', customBody: 'Lutetia' },
      { date: '2014-08-06', customBody: '67P' },
      { date: '2016-09-30', customBody: '67P' },
    ],
  },
  {
    id: 'ulysses',
    name: 'Ulysses',
    launchYear: 1990,
    agency: 'NASA/ESA',
    color: 0xffff00,
    summary:
      'Ulysses was a robotic space probe designed to study the Sun at all latitudes. It used a gravity assist from Jupiter to leave the ecliptic plane.',
    image: 'assets/missions/ulysses.jpg',
    modelPath: 'assets/models/Ulysses.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Ulysses_(spacecraft)',
    timeline: [
      { date: '1990-10-06T19:05:00Z', label: 'Launch' },
      { date: '1992-02-08', label: 'Jupiter Flyby' },
      { date: '1994-06-26', label: 'South Pole Pass 1' },
      { date: '1995-06-19', label: 'North Pole Pass 1' },
      { date: '2009-06-30', label: 'End of Mission' },
    ],
    waypoints: [
      { date: '1990-10-06T19:05:00Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '1992-02-08', body: 'Jupiter', offset: { x: 0.0025, y: 0.001, z: 0.001 } }, // 378,000 km
      { date: '1994-06-26', customBody: 'Ulysses' }, // South pole
      { date: '1995-06-19', customBody: 'Ulysses' }, // North pole
      { date: '2000-09-08', customBody: 'Ulysses' }, // South pole 2
      { date: '2001-08-31', customBody: 'Ulysses' }, // North pole 2
      { date: '2007-02-07', customBody: 'Ulysses' }, // South pole 3
      { date: '2008-01-14', customBody: 'Ulysses' }, // North pole 3
      { date: '2009-06-30', customBody: 'Ulysses' },
    ],
  },
  {
    id: 'teslaRoadster',
    name: 'Tesla Roadster',
    launchYear: 2018,
    agency: 'SpaceX',
    color: 0xe31937, // Tesla Red
    summary:
      "Elon Musk's personal Tesla Roadster, served as the dummy payload for the February 2018 Falcon Heavy test flight and is now an artificial satellite of the Sun. 'Starman', a mannequin dressed in a spacesuit, occupies the driver's seat.",
    image: 'assets/missions/tesla_roadster.jpg', // Assuming this exists or will be placeholder? The prompt said "integrate", I might need to check if image exists or use a generic one. I'll use a placeholder path for now or check assets.
    modelPath: 'assets/models/tesla_roadster.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Elon_Musk%27s_Tesla_Roadster',
    timeline: [
      { date: '2018-02-06T20:45:00Z', label: 'Launch' },
      { date: '2018-02-08', label: 'Moon Flyby' }, // 0.000936 AU
      { date: '2020-10-07', label: 'Mars Flyby' }, // 0.049 AU
      { date: '2035-04-22', label: 'Mars Flyby' }, // 0.016 AU
      { date: '2047-01-11', label: 'Earth Flyby' }, // 0.032 AU
      { date: '2050-03-19', label: 'Earth Flyby' }, // 0.119 AU
      { date: '2052-09-05', label: 'Mars Flyby' }, // 0.176 AU
      { date: '2067-04-15', label: 'Mars Flyby' }, // 0.044 AU
      { date: '2084-09-17', label: 'Mars Flyby' }, // 0.118 AU
      { date: '2085-01-01', label: 'Earth Flyby' }, // 0.085 AU
      { date: '2088-03-09', label: 'Earth Flyby' }, // 0.048 AU
    ],
    waypoints: [
      { date: '2018-02-06T20:45:00Z', body: 'Earth', lat: 28.5, lon: -80.5 },
      { date: '2018-02-08', body: 'Moon', offset: { x: 0.0009, y: 0.0001, z: 0 } }, // ~0.0009 AU
      {
        date: '2020-10-07',
        body: 'Mars',
        offset: { x: 0.05, y: 0, z: 0 },
      }, // ~0.05 AU
      { date: '2024-01-01', dist: 1.5, label: 'Current' },
    ],
  },
  {
    id: 'europaClipper',
    name: 'Europa Clipper',
    launchYear: 2024,
    agency: 'NASA',
    color: 0x38d9ff,
    summary:
      'Launched in October 2024 on a Falcon Heavy, NASA’s largest planetary science spacecraft will arrive at Jupiter in April 2030 to conduct nearly 50 close flybys of the icy ocean moon Europa.',
    image: 'assets/missions/galileo.jpg',
    modelPath: 'assets/models/juno.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Europa_Clipper',
    timeline: [
      { date: '2024-10-14T16:06:00Z', label: 'Launch' },
      { date: '2025-03-01', label: 'Mars Gravity Assist' },
      { date: '2026-12-03', label: 'Earth Gravity Assist' },
      { date: '2030-04-11', label: 'Jupiter Orbit Insertion' },
      { date: '2034-06-01', label: 'Europa Flyby Campaign' },
    ],
    waypoints: [
      { date: '2024-10-14T16:06:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2025-03-01', body: 'Mars', offset: { x: 0.0005, y: 0.0002, z: 0 } },
      { date: '2026-12-03', body: 'Earth', offset: { x: 0.0003, y: 0.0001, z: 0 } },
      { date: '2030-04-11', body: 'Jupiter', offset: { x: 0.0045, y: 0.0005, z: 0 } },
      { date: '2034-06-01', body: 'Jupiter', offset: { x: 0.0045, y: 0, z: 0.002 } },
    ],
  },
  {
    id: 'juice',
    name: 'ESA JUICE',
    launchYear: 2023,
    agency: 'ESA',
    color: 0x56a8ff,
    summary:
      'ESA’s Jupiter Icy Moons Explorer (JUICE) is en route to Jupiter via Venus and Earth flybys to study Ganymede, Callisto, and Europa—and become the first spacecraft to orbit a moon other than Earth’s.',
    image: 'assets/missions/rosetta.jpg',
    modelPath: 'assets/models/juno.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Jupiter_Icy_Moons_Explorer',
    timeline: [
      { date: '2023-04-14T12:14:00Z', label: 'Launch' },
      { date: '2024-08-20', label: 'Lunar-Earth Flyby' },
      { date: '2025-08-31', label: 'Venus Flyby' },
      { date: '2026-09-29', label: 'Earth Flyby 2' },
      { date: '2029-01-18', label: 'Earth Flyby 3' },
      { date: '2031-07-21', label: 'Jupiter Arrival' },
      { date: '2034-12-01', label: 'Ganymede Orbit' },
    ],
    waypoints: [
      { date: '2023-04-14T12:14:00Z', body: 'Earth', lat: 5.2, lon: -52.8 },
      { date: '2024-08-20', body: 'Earth', offset: { x: 0.0003, y: 0.0001, z: 0 } },
      { date: '2025-08-31', body: 'Venus', offset: { x: 0.0004, y: 0.0001, z: 0 } },
      { date: '2026-09-29', body: 'Earth', offset: { x: 0.0004, y: 0, z: 0.0002 } },
      { date: '2029-01-18', body: 'Earth', offset: { x: 0.0003, y: 0.0001, z: 0 } },
      { date: '2031-07-21', body: 'Jupiter', offset: { x: 0.0072, y: 0.0006, z: 0 } },
      { date: '2035-09-01', body: 'Jupiter', offset: { x: 0.0072, y: 0, z: 0.001 } },
    ],
  },
  {
    id: 'psyche',
    name: 'Psyche',
    launchYear: 2023,
    agency: 'NASA',
    color: 0xffb347,
    summary:
      'NASA’s Psyche mission is traveling via solar-electric propulsion to the metal-rich asteroid 16 Psyche—believed to be the exposed nickel-iron core of a protoplanet.',
    image: 'assets/missions/new_horizons.jpg',
    modelPath: 'assets/models/dawn.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Psyche_(spacecraft)',
    timeline: [
      { date: '2023-10-13T14:19:00Z', label: 'Launch' },
      { date: '2026-05-23', label: 'Mars Gravity Assist' },
      { date: '2029-08-15', label: '16 Psyche Arrival' },
      { date: '2031-11-01', label: 'Prime Science Phase' },
    ],
    waypoints: [
      { date: '2023-10-13T14:19:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2026-05-23', body: 'Mars', offset: { x: 0.0004, y: 0.0001, z: 0 } },
      { date: '2029-08-15', customBody: 'Psyche' },
      { date: '2031-11-01', customBody: 'Psyche' },
    ],
  },
  {
    id: 'bepiColombo',
    name: 'BepiColombo',
    launchYear: 2018,
    agency: 'ESA/JAXA',
    color: 0xd8d8e8,
    summary:
      'Joint ESA/JAXA dual-orbiter mission to Mercury executing nine planetary flybys before entering Mercury orbit in late 2026.',
    image: 'assets/missions/parker.jpg',
    modelPath: 'assets/models/messenger.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/BepiColombo',
    timeline: [
      { date: '2018-10-20T01:45:00Z', label: 'Launch' },
      { date: '2020-04-10', label: 'Earth Flyby' },
      { date: '2020-10-15', label: 'Venus Flyby 1' },
      { date: '2021-08-10', label: 'Venus Flyby 2' },
      { date: '2021-10-01', label: 'Mercury Flyby 1' },
      { date: '2025-01-08', label: 'Mercury Flyby 6' },
      { date: '2026-11-25', label: 'Mercury Orbit Insertion' },
    ],
    waypoints: [
      { date: '2018-10-20T01:45:00Z', body: 'Earth', lat: 5.2, lon: -52.8 },
      { date: '2020-04-10', body: 'Earth', offset: { x: 0.0002, y: 0.0001, z: 0 } },
      { date: '2020-10-15', body: 'Venus', offset: { x: 0.0003, y: 0, z: 0 } },
      { date: '2021-08-10', body: 'Venus', offset: { x: 0.0002, y: 0.0001, z: 0 } },
      { date: '2021-10-01', body: 'Mercury', offset: { x: 0.0002, y: 0, z: 0 } },
      { date: '2025-01-08', body: 'Mercury', offset: { x: 0.0002, y: 0.0001, z: 0 } },
      { date: '2026-11-25', body: 'Mercury', offset: { x: 0.00015, y: 0, z: 0 } },
      { date: '2029-05-01', body: 'Mercury', offset: { x: 0.00015, y: 0.0001, z: 0 } },
    ],
  },
  {
    id: 'lucy',
    name: 'Lucy',
    launchYear: 2021,
    agency: 'NASA',
    color: 0xffd166,
    summary:
      'First spacecraft ever sent to explore the Jupiter Trojan asteroids—primordial fossils of the early Solar System orbiting at Jupiter’s L4 and L5 Lagrange points.',
    image: 'assets/missions/juno.jpg',
    modelPath: 'assets/models/juno.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Lucy_(spacecraft)',
    timeline: [
      { date: '2021-10-16T09:34:00Z', label: 'Launch' },
      { date: '2022-10-16', label: 'Earth Gravity Assist 1' },
      { date: '2024-12-13', label: 'Earth Gravity Assist 2' },
      { date: '2027-08-12', label: 'Eurybates (L4 Trojan)' },
      { date: '2033-03-02', label: 'Patroclus-Menoetius (L5)' },
    ],
    waypoints: [
      { date: '2021-10-16T09:34:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2022-10-16', body: 'Earth', offset: { x: 0.0002, y: 0.0001, z: 0 } },
      { date: '2024-12-13', body: 'Earth', offset: { x: 0.0002, y: 0, z: 0.0001 } },
      { date: '2027-08-12', customBody: 'Eurybates' },
      { date: '2030-12-26', body: 'Earth', offset: { x: 0.0003, y: 0, z: 0 } },
      { date: '2033-03-02', body: 'Jupiter', offset: { x: -2.4, y: 0.2, z: -2.2 } },
    ],
  },
  {
    id: 'osirisApex',
    name: 'OSIRIS-REx / APEX',
    launchYear: 2016,
    agency: 'NASA',
    color: 0x4cd9a8,
    summary:
      'Collected pristine regolith samples from asteroid 101955 Bennu, delivered them to Utah in 2023, and continued as OSIRIS-APEX to rendezvous with asteroid 99942 Apophis right after its 2029 Earth close pass.',
    image: 'assets/missions/rosetta.jpg',
    modelPath: 'assets/models/osiris_rex.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/OSIRIS-REx',
    timeline: [
      { date: '2016-09-08T23:05:00Z', label: 'Launch' },
      { date: '2018-12-03', label: 'Bennu Arrival' },
      { date: '2020-10-20', label: 'TAG Sample Collection' },
      { date: '2023-09-24', label: 'Earth Sample Return' },
      { date: '2029-04-21', label: 'Apophis Rendezvous' },
    ],
    waypoints: [
      { date: '2016-09-08T23:05:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2018-12-03', customBody: 'Bennu' },
      { date: '2021-05-10', customBody: 'Bennu' },
      { date: '2023-09-24', body: 'Earth', offset: { x: 0.0002, y: 0, z: 0 } },
      { date: '2029-04-21', customBody: 'Apophis' },
      { date: '2030-10-01', customBody: 'Apophis' },
    ],
  },
  {
    id: 'hera',
    name: 'ESA Hera (DART Follow-Up)',
    launchYear: 2024,
    agency: 'ESA',
    color: 0xff7b72,
    summary:
      'ESA’s planetary defense detective mission, arriving at binary asteroid 65803 Didymos & Dimorphos in late 2026 to inspect the crater carved by NASA’s DART impactor.',
    image: 'assets/missions/rosetta.jpg',
    modelPath: 'assets/models/osiris_rex.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Hera_(space_mission)',
    timeline: [
      { date: '2024-10-07T14:52:00Z', label: 'Launch' },
      { date: '2025-03-12', label: 'Mars & Deimos Flyby' },
      { date: '2026-12-28', label: 'Didymos / Dimorphos Arrival' },
    ],
    waypoints: [
      { date: '2024-10-07T14:52:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2025-03-12', body: 'Mars', offset: { x: 0.0003, y: 0.0001, z: 0 } },
      { date: '2026-12-28', customBody: 'Didymos' },
      { date: '2028-06-01', customBody: 'Didymos' },
    ],
  },
  {
    id: 'solarOrbiter',
    name: 'Solar Orbiter',
    launchYear: 2020,
    agency: 'ESA/NASA',
    color: 0xffaa22,
    summary:
      'ESA/NASA Sun-observing spacecraft using repeated Venus gravity assists to climb out of the ecliptic plane and capture the first-ever close-up images of the Sun’s poles.',
    image: 'assets/missions/parker.jpg',
    modelPath: 'assets/models/parker_solar_probe.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Solar_Orbiter',
    timeline: [
      { date: '2020-02-10T04:03:00Z', label: 'Launch' },
      { date: '2020-12-27', label: 'Venus Flyby 1' },
      { date: '2025-02-18', label: 'High-Inclination Phase' },
      { date: '2029-07-01', label: '33° Solar Polar Views' },
    ],
    waypoints: [
      { date: '2020-02-10T04:03:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2020-12-27', body: 'Venus', offset: { x: 0.0003, y: 0.0001, z: 0 } },
      { date: '2022-03-26', customBody: 'SolarOrbiter' },
      { date: '2025-02-18', body: 'Venus', offset: { x: 0.0002, y: 0.0002, z: 0 } },
      { date: '2029-07-01', customBody: 'SolarOrbiter' },
    ],
  },
  {
    id: 'apollo11',
    name: 'Apollo 11',
    launchYear: 1969,
    agency: 'NASA',
    crewed: true,
    vehicle: 'Saturn V · CSM Columbia & LM Eagle',
    launchSite: 'Kennedy Space Center (LC-39A)',
    crew: [
      { name: 'Neil Armstrong', role: 'Commander', flag: '🇺🇸' },
      { name: 'Buzz Aldrin', role: 'Lunar Module Pilot', flag: '🇺🇸' },
      { name: 'Michael Collins', role: 'Command Module Pilot', flag: '🇺🇸' },
    ],
    color: 0xf4f8ff,
    summary:
      'Humanity’s first crewed Moon landing. Launched July 16, 1969 from Kennedy Space Center, Eagle touched down at Mare Tranquillitatis on July 20, and Columbia splashed down in the Pacific on July 24.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:apollo_csm_lm',
    wikiUrl: 'https://en.wikipedia.org/wiki/Apollo_11',
    timeline: [
      { date: '1969-07-16T13:32:00Z', label: 'Saturn V Launch' },
      { date: '1969-07-19T17:21:00Z', label: 'Lunar Orbit Insertion' },
      { date: '1969-07-20T20:17:40Z', label: 'Eagle Touchdown' },
      { date: '1969-07-21T17:54:00Z', label: 'Lunar Liftoff' },
      { date: '1969-07-24T16:50:35Z', label: 'Pacific Splashdown' },
    ],
    waypoints: [
      { date: '1969-07-16T13:32:00Z', body: 'Earth', lat: 28.6, lon: -80.6 },
      { date: '1969-07-18T00:00:00Z', body: 'Earth', offset: { x: 0.0012, y: 0.0002, z: 0.0006 } },
      { date: '1969-07-19T17:21:00Z', body: 'Moon', offset: { x: 0.00003, y: 0.00001, z: 0 } },
      { date: '1969-07-20T20:17:40Z', body: 'Moon', offset: { x: 0.000012, y: 0, z: 0.000006 } },
      { date: '1969-07-21T17:54:00Z', body: 'Moon', offset: { x: 0.00002, y: 0.00001, z: 0 } },
      { date: '1969-07-24T16:50:35Z', body: 'Earth', lat: 13.3, lon: -169.1 },
    ],
  },
  {
    id: 'vostok1',
    name: 'Vostok 1',
    launchYear: 1961,
    agency: 'USSR',
    crewed: true,
    vehicle: 'Vostok-K · Vostok 3KA',
    launchSite: 'Baikonur Cosmodrome (Site 1)',
    crew: [{ name: 'Yuri Gagarin', role: 'Pilot / Cosmonaut', flag: '🇷🇺' }],
    color: 0xff6b6b,
    summary:
      'First human spaceflight in history. Yuri Gagarin completed one full orbit around Earth in 108 minutes on April 12, 1961, reaching an apogee of 327 km.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:vostok',
    wikiUrl: 'https://en.wikipedia.org/wiki/Vostok_1',
    timeline: [
      { date: '1961-04-12T06:07:00Z', label: 'Baikonur Launch' },
      { date: '1961-04-12T06:55:00Z', label: 'Orbital Apogee (327 km)' },
      { date: '1961-04-12T07:55:00Z', label: 'Saratov Landing' },
    ],
    waypoints: [
      { date: '1961-04-12T06:07:00Z', body: 'Earth', lat: 45.92, lon: 63.34 },
      { date: '1961-04-12T06:35:00Z', body: 'Earth', offset: { x: -0.00005, y: 0.00004, z: 0.00005 } },
      { date: '1961-04-12T07:05:00Z', body: 'Earth', offset: { x: -0.00004, y: -0.00005, z: -0.00004 } },
      { date: '1961-04-12T07:55:00Z', body: 'Earth', lat: 51.27, lon: 45.99 },
    ],
  },
  {
    id: 'mercury6',
    name: 'Friendship 7 (Mercury-Atlas 6)',
    launchYear: 1962,
    agency: 'NASA',
    crewed: true,
    vehicle: 'Atlas LV-3B · Mercury Capsule',
    launchSite: 'Cape Canaveral (LC-14)',
    crew: [{ name: 'John Glenn', role: 'Pilot', flag: '🇺🇸' }],
    color: 0x66c2ff,
    summary:
      'First American orbital spaceflight. John Glenn completed three orbits around Earth in nearly 5 hours on February 20, 1962, flying manual attitude control during reentry.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:mercury_capsule',
    wikiUrl: 'https://en.wikipedia.org/wiki/Mercury-Atlas_6',
    timeline: [
      { date: '1962-02-20T14:47:39Z', label: 'Atlas Launch' },
      { date: '1962-02-20T17:15:00Z', label: '3 Earth Orbits' },
      { date: '1962-02-20T19:43:02Z', label: 'Atlantic Splashdown' },
    ],
    waypoints: [
      { date: '1962-02-20T14:47:39Z', body: 'Earth', lat: 28.49, lon: -80.55 },
      { date: '1962-02-20T17:15:00Z', body: 'Earth', offset: { x: 0.00005, y: 0.00003, z: -0.00005 } },
      { date: '1962-02-20T19:43:02Z', body: 'Earth', lat: 21.43, lon: -68.67 },
    ],
  },
  {
    id: 'vostok6',
    name: 'Vostok 6',
    launchYear: 1963,
    agency: 'USSR',
    crewed: true,
    vehicle: 'Vostok-K · Vostok 3KA',
    launchSite: 'Baikonur Cosmodrome (Site 1)',
    crew: [{ name: 'Valentina Tereshkova', role: 'Pilot / Cosmonaut', flag: '🇷🇺' }],
    color: 0xff85c0,
    summary:
      'First woman in space. Valentina Tereshkova completed 48 orbits around Earth over nearly three days (70 hours 50 minutes) in June 1963—still the only solo spaceflight by a woman.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:vostok',
    wikiUrl: 'https://en.wikipedia.org/wiki/Vostok_6',
    timeline: [
      { date: '1963-06-16T09:29:52Z', label: 'Baikonur Launch' },
      { date: '1963-06-17T12:00:00Z', label: 'Joint Flight with Vostok 5' },
      { date: '1963-06-19T08:20:00Z', label: 'Altai Landing (48 Orbits)' },
    ],
    waypoints: [
      { date: '1963-06-16T09:29:52Z', body: 'Earth', lat: 45.92, lon: 63.34 },
      { date: '1963-06-17T21:00:00Z', body: 'Earth', offset: { x: 0.00004, y: 0.00006, z: 0.00003 } },
      { date: '1963-06-19T08:20:00Z', body: 'Earth', lat: 53.27, lon: 80.84 },
    ],
  },
  {
    id: 'apollo8',
    name: 'Apollo 8',
    launchYear: 1968,
    agency: 'NASA',
    crewed: true,
    vehicle: 'Saturn V · CSM-103',
    launchSite: 'Kennedy Space Center (LC-39A)',
    crew: [
      { name: 'Frank Borman', role: 'Commander', flag: '🇺🇸' },
      { name: 'Jim Lovell', role: 'Command Module Pilot', flag: '🇺🇸' },
      { name: 'Bill Anders', role: 'Lunar Module Pilot', flag: '🇺🇸' },
    ],
    color: 0x99d6ff,
    summary:
      'First crewed spacecraft to leave Low Earth Orbit and orbit the Moon (10 lunar orbits on Christmas Eve 1968), capturing the iconic “Earthrise” photograph.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:apollo_csm',
    wikiUrl: 'https://en.wikipedia.org/wiki/Apollo_8',
    timeline: [
      { date: '1968-12-21T12:51:00Z', label: 'Saturn V Launch' },
      { date: '1968-12-24T09:59:00Z', label: 'Lunar Orbit Insertion' },
      { date: '1968-12-24T16:40:00Z', label: 'Earthrise Photo' },
      { date: '1968-12-27T15:51:42Z', label: 'Pacific Splashdown' },
    ],
    waypoints: [
      { date: '1968-12-21T12:51:00Z', body: 'Earth', lat: 28.6, lon: -80.6 },
      { date: '1968-12-23T00:00:00Z', body: 'Earth', offset: { x: 0.0011, y: 0.0002, z: 0.0006 } },
      { date: '1968-12-24T09:59:00Z', body: 'Moon', offset: { x: 0.00003, y: 0.00001, z: 0 } },
      { date: '1968-12-25T06:10:00Z', body: 'Moon', offset: { x: -0.00003, y: 0.00001, z: 0.00001 } },
      { date: '1968-12-27T15:51:42Z', body: 'Earth', lat: 8.1, lon: -165.0 },
    ],
  },
  {
    id: 'apollo13',
    name: 'Apollo 13',
    launchYear: 1970,
    agency: 'NASA',
    crewed: true,
    vehicle: 'Saturn V · Odyssey & LM Aquarius',
    launchSite: 'Kennedy Space Center (LC-39A)',
    crew: [
      { name: 'Jim Lovell', role: 'Commander', flag: '🇺🇸' },
      { name: 'Jack Swigert', role: 'Command Module Pilot', flag: '🇺🇸' },
      { name: 'Fred Haise', role: 'Lunar Module Pilot', flag: '🇺🇸' },
    ],
    color: 0xffb366,
    summary:
      'After an oxygen tank ruptured 321,860 km from Earth, the crew used Lunar Module Aquarius as a lifeboat, looping around the lunar far side (setting the human distance record of 400,171 km from Earth) for a safe return.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:apollo_csm_lm',
    wikiUrl: 'https://en.wikipedia.org/wiki/Apollo_13',
    timeline: [
      { date: '1970-04-11T19:13:00Z', label: 'Saturn V Launch' },
      { date: '1970-04-14T03:07:53Z', label: 'Service Module Anomaly' },
      { date: '1970-04-15T00:21:00Z', label: 'Lunar Far-Side Swingby' },
      { date: '1970-04-17T18:07:41Z', label: 'Pacific Splashdown' },
    ],
    waypoints: [
      { date: '1970-04-11T19:13:00Z', body: 'Earth', lat: 28.6, lon: -80.6 },
      { date: '1970-04-14T03:08:00Z', body: 'Earth', offset: { x: 0.0014, y: 0.0002, z: 0.0005 } },
      { date: '1970-04-15T00:21:00Z', body: 'Moon', offset: { x: 0.00004, y: 0.00001, z: 0.00002 } },
      { date: '1970-04-17T18:07:41Z', body: 'Earth', lat: -21.64, lon: -165.37 },
    ],
  },
  {
    id: 'apollo17',
    name: 'Apollo 17',
    launchYear: 1972,
    agency: 'NASA',
    crewed: true,
    vehicle: 'Saturn V · America & LM Challenger',
    launchSite: 'Kennedy Space Center (LC-39A)',
    crew: [
      { name: 'Eugene Cernan', role: 'Commander', flag: '🇺🇸' },
      { name: 'Harrison Schmitt', role: 'Lunar Module Pilot · Geologist', flag: '🇺🇸' },
      { name: 'Ronald Evans', role: 'Command Module Pilot', flag: '🇺🇸' },
    ],
    color: 0xd6e6ff,
    summary:
      'Final crewed Apollo Moon landing (Taurus–Littrow valley), setting records for longest lunar stay (75 h), longest EVA distance (35.9 km by Lunar Rover), and largest sample return (110.5 kg), plus the famous “Blue Marble” photograph.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:apollo_csm_lm',
    wikiUrl: 'https://en.wikipedia.org/wiki/Apollo_17',
    timeline: [
      { date: '1972-12-07T05:33:00Z', label: 'Night Saturn V Launch' },
      { date: '1972-12-11T19:54:57Z', label: 'Taurus–Littrow Landing' },
      { date: '1972-12-14T22:54:37Z', label: 'Lunar Liftoff' },
      { date: '1972-12-19T19:24:59Z', label: 'Pacific Splashdown' },
    ],
    waypoints: [
      { date: '1972-12-07T05:33:00Z', body: 'Earth', lat: 28.6, lon: -80.6 },
      { date: '1972-12-09T12:00:00Z', body: 'Earth', offset: { x: 0.0012, y: 0.0002, z: 0.0006 } },
      { date: '1972-12-11T19:55:00Z', body: 'Moon', offset: { x: 0.000014, y: 0.00001, z: 0.000005 } },
      { date: '1972-12-14T22:55:00Z', body: 'Moon', offset: { x: 0.000025, y: 0.00001, z: 0 } },
      { date: '1972-12-19T19:24:59Z', body: 'Earth', lat: -17.88, lon: -166.11 },
    ],
  },
  {
    id: 'sts1',
    name: 'STS-1 Columbia',
    launchYear: 1981,
    agency: 'NASA',
    crewed: true,
    vehicle: 'Space Shuttle Columbia (OV-102)',
    launchSite: 'Kennedy Space Center (LC-39A)',
    crew: [
      { name: 'John Young', role: 'Commander', flag: '🇺🇸' },
      { name: 'Robert Crippen', role: 'Pilot', flag: '🇺🇸' },
    ],
    color: 0xe2e8f5,
    summary:
      'Maiden orbital test flight of the Space Shuttle program—the first crewed reusable winged spacecraft in history, completing 36 orbits and landing on a runway at Edwards AFB.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:space_shuttle',
    wikiUrl: 'https://en.wikipedia.org/wiki/STS-1',
    timeline: [
      { date: '1981-04-12T12:00:03Z', label: 'Columbia Launch' },
      { date: '1981-04-13T12:00:00Z', label: '36 Earth Orbits' },
      { date: '1981-04-14T18:20:57Z', label: 'Edwards AFB Runway Landing' },
    ],
    waypoints: [
      { date: '1981-04-12T12:00:03Z', body: 'Earth', lat: 28.61, lon: -80.6 },
      { date: '1981-04-13T15:00:00Z', body: 'Earth', offset: { x: 0.00005, y: 0.00004, z: 0.00004 } },
      { date: '1981-04-14T18:20:57Z', body: 'Earth', lat: 34.91, lon: -117.88 },
    ],
  },
  {
    id: 'sts31',
    name: 'STS-31 (Hubble Deployment)',
    launchYear: 1990,
    agency: 'NASA',
    crewed: true,
    vehicle: 'Space Shuttle Discovery (OV-103)',
    launchSite: 'Kennedy Space Center (LC-39B)',
    crew: [
      { name: 'Loren Shriver', role: 'Commander', flag: '🇺🇸' },
      { name: 'Charles Bolden', role: 'Pilot', flag: '🇺🇸' },
      { name: 'Steven Hawley', role: 'Mission Specialist 1', flag: '🇺🇸' },
      { name: 'Bruce McCandless II', role: 'Mission Specialist 2', flag: '🇺🇸' },
      { name: 'Kathryn Sullivan', role: 'Mission Specialist 3', flag: '🇺🇸' },
    ],
    color: 0xffe082,
    summary:
      'High-altitude 613 km Shuttle mission that deployed the Hubble Space Telescope into orbit, opening a new era of deep-space astronomy.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'assets/models/hubble.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/STS-31',
    timeline: [
      { date: '1990-04-24T12:33:51Z', label: 'Discovery Launch' },
      { date: '1990-04-25T19:38:00Z', label: 'Hubble Deployed (613 km)' },
      { date: '1990-04-29T13:49:57Z', label: 'Edwards AFB Landing' },
    ],
    waypoints: [
      { date: '1990-04-24T12:33:51Z', body: 'Earth', lat: 28.63, lon: -80.62 },
      { date: '1990-04-25T19:38:00Z', body: 'Earth', offset: { x: 0.00006, y: 0.00004, z: -0.00005 } },
      { date: '1990-04-29T13:49:57Z', body: 'Earth', lat: 34.91, lon: -117.88 },
    ],
  },
  {
    id: 'issExp1',
    name: 'ISS Expedition 1',
    launchYear: 2000,
    agency: 'NASA/Roscosmos',
    crewed: true,
    vehicle: 'Soyuz TM-31 · ISS',
    launchSite: 'Baikonur Cosmodrome (Site 1)',
    crew: [
      { name: 'William Shepherd', role: 'ISS Commander', flag: '🇺🇸' },
      { name: 'Yuri Gidzenko', role: 'Soyuz Commander', flag: '🇷🇺' },
      { name: 'Sergei Krikalev', role: 'Flight Engineer', flag: '🇷🇺' },
    ],
    color: 0x7ef5ff,
    summary:
      'First long-duration resident crew aboard the International Space Station (141 days), marking the start of continuous human presence in Low Earth Orbit since November 2, 2000.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'assets/models/iss.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Expedition_1',
    timeline: [
      { date: '2000-10-31T07:52:47Z', label: 'Soyuz TM-31 Launch' },
      { date: '2000-11-02T09:21:00Z', label: 'ISS Docking & Activation' },
      { date: '2001-03-21T07:33:06Z', label: 'Return via STS-102' },
    ],
    waypoints: [
      { date: '2000-10-31T07:52:47Z', body: 'Earth', lat: 45.92, lon: 63.34 },
      { date: '2001-01-10T12:00:00Z', body: 'Earth', offset: { x: 0.00005, y: 0.00005, z: 0.00004 } },
      { date: '2001-03-21T07:33:06Z', body: 'Earth', lat: 28.61, lon: -80.69 },
    ],
  },
  {
    id: 'shenzhou5',
    name: 'Shenzhou 5',
    launchYear: 2003,
    agency: 'CNSA',
    crewed: true,
    vehicle: 'Long March 2F · Shenzhou',
    launchSite: 'Jiuquan Satellite Launch Center',
    crew: [{ name: 'Yang Liwei', role: 'Commander / Taikonaut', flag: '🇨🇳' }],
    color: 0xff7052,
    summary:
      'China’s first crewed spaceflight, making China the third nation to independently launch a human into orbit. Yang Liwei completed 14 orbits over 21 hours in October 2003.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:shenzhou',
    wikiUrl: 'https://en.wikipedia.org/wiki/Shenzhou_5',
    timeline: [
      { date: '2003-10-15T01:00:03Z', label: 'Jiuquan Launch' },
      { date: '2003-10-15T12:00:00Z', label: '14 Earth Orbits' },
      { date: '2003-10-15T22:22:48Z', label: 'Inner Mongolia Landing' },
    ],
    waypoints: [
      { date: '2003-10-15T01:00:03Z', body: 'Earth', lat: 40.96, lon: 100.29 },
      { date: '2003-10-15T12:00:00Z', body: 'Earth', offset: { x: -0.00005, y: 0.00004, z: -0.00004 } },
      { date: '2003-10-15T22:22:48Z', body: 'Earth', lat: 42.35, lon: 111.41 },
    ],
  },
  {
    id: 'crewDemo2',
    name: 'Crew Dragon Demo-2',
    launchYear: 2020,
    agency: 'SpaceX/NASA',
    crewed: true,
    vehicle: 'Falcon 9 · Crew Dragon Endeavour',
    launchSite: 'Kennedy Space Center (LC-39A)',
    crew: [
      { name: 'Doug Hurley', role: 'Spacecraft Commander', flag: '🇺🇸' },
      { name: 'Bob Behnken', role: 'Joint Operations Commander', flag: '🇺🇸' },
    ],
    color: 0x62f2c8,
    summary:
      'First crewed orbital test flight of a commercial spacecraft. Doug Hurley and Bob Behnken docked with the ISS for 64 days before splashing down in the Gulf of Mexico.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:crew_dragon',
    wikiUrl: 'https://en.wikipedia.org/wiki/Crew_Dragon_Demo-2',
    timeline: [
      { date: '2020-05-30T19:22:45Z', label: 'LC-39A Launch' },
      { date: '2020-05-31T14:16:00Z', label: 'ISS Autonomous Docking' },
      { date: '2020-08-02T18:48:06Z', label: 'Gulf Splashdown' },
    ],
    waypoints: [
      { date: '2020-05-30T19:22:45Z', body: 'Earth', lat: 28.61, lon: -80.6 },
      { date: '2020-07-01T12:00:00Z', body: 'Earth', offset: { x: 0.00005, y: 0.00005, z: -0.00004 } },
      { date: '2020-08-02T18:48:06Z', body: 'Earth', lat: 29.78, lon: -87.38 },
    ],
  },
  {
    id: 'artemis2',
    name: 'Artemis II',
    launchYear: 2026,
    agency: 'NASA/CSA',
    crewed: true,
    vehicle: 'SLS Block 1 · Orion Integrity',
    launchSite: 'Kennedy Space Center (LC-39B)',
    crew: [
      { name: 'Reid Wiseman', role: 'Commander', flag: '🇺🇸' },
      { name: 'Victor Glover', role: 'Pilot', flag: '🇺🇸' },
      { name: 'Christina Koch', role: 'Mission Specialist 1', flag: '🇺🇸' },
      { name: 'Jeremy Hansen', role: 'Mission Specialist 2 (CSA)', flag: '🇨🇦' },
    ],
    color: 0x70c4ff,
    summary:
      'First crewed mission beyond Low Earth Orbit since Apollo 17 (1972). A 10-day free-return lunar flyby carrying four astronauts—including the first woman, first person of color, and first Canadian to journey around the Moon.',
    image: 'assets/missions/voyager.jpg',
    modelPath: 'procedural:orion_esm',
    wikiUrl: 'https://en.wikipedia.org/wiki/Artemis_II',
    timeline: [
      { date: '2026-04-01T12:00:00Z', label: 'SLS Launch (LC-39B)' },
      { date: '2026-04-02T18:00:00Z', label: 'Trans-Lunar Injection' },
      { date: '2026-04-06T12:00:00Z', label: 'Lunar Far-Side Flyby' },
      { date: '2026-04-10T18:00:00Z', label: 'Pacific Splashdown' },
    ],
    waypoints: [
      { date: '2026-04-01T12:00:00Z', body: 'Earth', lat: 28.63, lon: -80.62 },
      { date: '2026-04-04T00:00:00Z', body: 'Earth', offset: { x: 0.0013, y: 0.0002, z: 0.0006 } },
      { date: '2026-04-06T12:00:00Z', body: 'Moon', offset: { x: 0.00008, y: 0.00001, z: 0.00004 } },
      { date: '2026-04-10T18:00:00Z', body: 'Earth', lat: 31.5, lon: -119.5 },
    ],
  },
  {
    id: 'dawn',
    name: 'Dawn (Vesta & Ceres)',
    launchYear: 2007,
    agency: 'NASA',
    color: 0x7be0ff,
    summary:
      'First spacecraft to orbit two extraterrestrial bodies—mapping giant asteroid Vesta (2011–2012) and dwarf planet Ceres (2015–2018) with ion thrusters.',
    image: 'assets/missions/new_horizons.jpg',
    modelPath: 'assets/models/dawn.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Dawn_(spacecraft)',
    timeline: [
      { date: '2007-09-27T11:34:00Z', label: 'Launch' },
      { date: '2009-02-17', label: 'Mars Gravity Assist' },
      { date: '2011-07-16', label: 'Vesta Orbit' },
      { date: '2015-03-06', label: 'Ceres Orbit' },
      { date: '2018-11-01', label: 'End of Mission' },
    ],
    waypoints: [
      { date: '2007-09-27T11:34:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2009-02-17', body: 'Mars', offset: { x: 0.0002, y: 0.0001, z: 0 } },
      { date: '2011-07-16', customBody: 'Vesta' },
      { date: '2012-09-05', customBody: 'Vesta' },
      { date: '2015-03-06', customBody: 'Ceres' },
      { date: '2018-11-01', customBody: 'Ceres' },
    ],
  },
  {
    id: 'messenger',
    name: 'MESSENGER',
    launchYear: 2004,
    agency: 'NASA',
    color: 0xb8c8e8,
    summary:
      'First spacecraft to orbit Mercury (2011–2015), mapping 100% of the innermost planet and discovering water ice in permanently shadowed polar craters.',
    image: 'assets/missions/parker.jpg',
    modelPath: 'assets/models/messenger.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/MESSENGER',
    timeline: [
      { date: '2004-08-03T06:15:00Z', label: 'Launch' },
      { date: '2006-10-24', label: 'Venus Flyby 1' },
      { date: '2008-01-14', label: 'Mercury Flyby 1' },
      { date: '2011-03-18', label: 'Mercury Orbit Insertion' },
      { date: '2015-04-30', label: 'Mercury Impact' },
    ],
    waypoints: [
      { date: '2004-08-03T06:15:00Z', body: 'Earth', lat: 28.5, lon: -80.6 },
      { date: '2005-08-02', body: 'Earth', offset: { x: 0.0002, y: 0, z: 0 } },
      { date: '2006-10-24', body: 'Venus', offset: { x: 0.0002, y: 0, z: 0 } },
      { date: '2008-01-14', body: 'Mercury', offset: { x: 0.00015, y: 0, z: 0 } },
      { date: '2011-03-18', body: 'Mercury', offset: { x: 0.00012, y: 0.00005, z: 0 } },
      { date: '2015-04-30', body: 'Mercury', offset: { x: 0.00002, y: 0, z: 0 } },
    ],
  },
  {
    id: 'hayabusa2',
    name: 'Hayabusa2',
    launchYear: 2014,
    agency: 'JAXA',
    color: 0xa2f5ff,
    summary:
      'JAXA sample-return mission that explored diamond-shaped asteroid 162173 Ryugu, deployed MINERVA/MASCOT landers, created an artificial crater, and returned samples to Australia in 2020.',
    image: 'assets/missions/rosetta.jpg',
    modelPath: 'assets/models/osiris_rex.glb',
    wikiUrl: 'https://en.wikipedia.org/wiki/Hayabusa2',
    timeline: [
      { date: '2014-12-03T04:22:00Z', label: 'Launch' },
      { date: '2018-06-27', label: 'Ryugu Arrival' },
      { date: '2019-04-05', label: 'Artificial Crater Impact' },
      { date: '2020-12-05', label: 'Earth Sample Return' },
    ],
    waypoints: [
      { date: '2014-12-03T04:22:00Z', body: 'Earth', lat: 30.4, lon: 130.97 },
      { date: '2018-06-27', customBody: 'Ryugu' },
      { date: '2019-11-13', customBody: 'Ryugu' },
      { date: '2020-12-05', body: 'Earth', lat: -30.9, lon: 136.5 },
    ],
  },
];
