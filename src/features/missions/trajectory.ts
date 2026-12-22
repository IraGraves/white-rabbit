/**
 * @file trajectory.ts
 * @description Core trajectory calculation and path generation for space missions.
 *
 * This module handles:
 * - Catmull-Rom spline interpolation for smooth paths
 * - Body position calculation using Astronomy Engine
 * - Exit vector calculation for interstellar trajectories
 * - Waypoint position resolution with offset handling
 * - Flyby fillet generation for smooth planetary encounters
 */

import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import { AU_TO_SCENE, config, REAL_PLANET_SCALE_FACTOR } from '../../config';
import { customBodies, missionData } from '../../data/missions';
import { calculateKeplerianPosition } from '../../physics/orbits';
import type { CustomBody, MissionData, MissionWaypoint } from '../../types';
import {
  type Vector3Like,
  vAdd,
  vAngle,
  vec3,
  vLen,
  vMul,
  vNormalize,
  vSub,
} from '../../utils/vectorUtils';

const KM_PER_AU = 149597870.7;

/** Real mean body radii in AU, used for physically bounded visual clearance on Artistic scales. */
const BODY_RADIUS_AU: Record<string, number> = {
  Sun: 696340 / KM_PER_AU,
  Mercury: 2439.7 / KM_PER_AU,
  Venus: 6051.8 / KM_PER_AU,
  Earth: 6371.0 / KM_PER_AU,
  Moon: 1737.4 / KM_PER_AU,
  Mars: 3389.5 / KM_PER_AU,
  Jupiter: 69911 / KM_PER_AU,
  Saturn: 58232 / KM_PER_AU,
  Uranus: 25362 / KM_PER_AU,
  Neptune: 24622 / KM_PER_AU,
  Pluto: 1188.3 / KM_PER_AU,
};

/** Authentic orbital parameters for crewed Low Earth Orbit (LEO) missions. */
export interface LeoOrbitSpec {
  altitudeKm: number;
  inclinationDeg: number;
  raanDeg: number;
  periodMin: number;
  /** True for short flights (<= 6h) whose full launch->orbit->landing arc fits cleanly in one line */
  showFullArc?: boolean;
}

export const LEO_MISSION_ORBITS: Record<string, LeoOrbitSpec> = {
  vostok1: { altitudeKm: 301, inclinationDeg: 64.95, raanDeg: 45, periodMin: 89.3, showFullArc: true },
  mercury6: { altitudeKm: 265, inclinationDeg: 32.54, raanDeg: 115, periodMin: 88.5 },
  vostok6: { altitudeKm: 231, inclinationDeg: 65.09, raanDeg: 70, periodMin: 88.3 },
  sts1: { altitudeKm: 278, inclinationDeg: 40.3, raanDeg: 140, periodMin: 89.9 },
  sts31: { altitudeKm: 613, inclinationDeg: 28.47, raanDeg: 205, periodMin: 96.9 },
  issExp1: { altitudeKm: 408, inclinationDeg: 51.64, raanDeg: 160, periodMin: 92.7 },
  shenzhou5: { altitudeKm: 343, inclinationDeg: 42.4, raanDeg: 95, periodMin: 91.2 },
  crewDemo2: { altitudeKm: 416, inclinationDeg: 51.64, raanDeg: 220, periodMin: 92.9 },
};

export function isLeoEarthMission(missionId: string): boolean {
  return Object.prototype.hasOwnProperty.call(LEO_MISSION_ORBITS, missionId);
}

/**
 * Evaluates a LEO mission's geocentric offset in AU (Ecliptic scene axes: X, Y=North, Z=-Y_eq)
 * at timestamp `timeMs`, keeping clean visual surface clearance at any `planetScale`.
 */
export function evaluateLeoGeocentricOffsetAU(
  missionId: string,
  timeMs: number,
  startMs: number,
  endMs: number
): THREE.Vector3 {
  const spec = LEO_MISSION_ORBITS[missionId];
  const earthRealAU = BODY_RADIUS_AU.Earth;
  const factor = Math.max(1, config.planetScale * REAL_PLANET_SCALE_FACTOR);
  const earthVisualAU = earthRealAU * factor;
  const realOrbitR = earthRealAU + (spec ? spec.altitudeKm : 400) / KM_PER_AU;
  const orbitR = Math.max(realOrbitR, earthVisualAU * 1.14);

  const periodMs = (spec ? spec.periodMin : 92) * 60 * 1000;
  const inc = THREE.MathUtils.degToRad(spec ? spec.inclinationDeg : 51.6);
  const raan = THREE.MathUtils.degToRad(spec ? spec.raanDeg : 120);

  // Smooth ascent/descent ramp over the first/last 6 minutes of short missions
  const rampMs = Math.min(6 * 60 * 1000, (endMs - startMs) * 0.12);
  let r = orbitR;
  if (rampMs > 0) {
    const tFromStart = timeMs - startMs;
    const tToEnd = endMs - timeMs;
    if (tFromStart < rampMs) {
      const u = Math.max(0, tFromStart / rampMs);
      const s = u * u * (3 - 2 * u);
      r = earthVisualAU * 1.01 + (orbitR - earthVisualAU * 1.01) * s;
    } else if (tToEnd < rampMs) {
      const u = Math.max(0, tToEnd / rampMs);
      const s = u * u * (3 - 2 * u);
      r = earthVisualAU * 1.01 + (orbitR - earthVisualAU * 1.01) * s;
    }
  }

  const theta = ((timeMs - startMs) / periodMs) * Math.PI * 2;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const cosO = Math.cos(raan);
  const sinO = Math.sin(raan);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);

  // Standard 3D inclined circular orbit in geocentric equatorial frame -> scene axes (X, Y=North, Z=-Y_eq)
  const eqX = r * (cosO * cosT - sinO * sinT * cosI);
  const eqY = r * (sinO * cosT + cosO * sinT * cosI);
  const eqZ = r * (sinT * sinI);

  // Tilt by Earth's obliquity (23.44°) into Heliocentric Ecliptic scene coordinates
  const ob = THREE.MathUtils.degToRad(23.44);
  const cosOb = Math.cos(ob);
  const sinOb = Math.sin(ob);
  const ecX = eqX;
  const ecY = eqY * cosOb + eqZ * sinOb;
  const ecZ = -eqY * sinOb + eqZ * cosOb;

  return new THREE.Vector3(ecX, ecZ, -ecY);
}

/**
 * Returns the mission's start and end timestamps (ms) from its waypoints.
 */
export function getMissionTimeBounds(missionId: string): { start: number; end: number } | null {
  const m: MissionData | undefined = missionData.find((item) => item.id === missionId);
  if (!m || !m.waypoints || m.waypoints.length < 2) return null;
  const start = new Date(m.waypoints[0].date).getTime();
  const end = new Date(m.waypoints[m.waypoints.length - 1].date).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return { start, end };
}

/**
 * Computes exact heliocentric scene-unit position & flight direction for an active LEO mission.
 */
export function getLeoMissionHelioState(
  missionId: string,
  timeMs: number
): { position: THREE.Vector3; direction: THREE.Vector3 } | null {
  if (!isLeoEarthMission(missionId)) return null;
  const bounds = getMissionTimeBounds(missionId);
  if (!bounds || timeMs < bounds.start || timeMs > bounds.end) return null;

  const earthAU = getBodyPosition('Earth', new Date(timeMs));
  const offAU = evaluateLeoGeocentricOffsetAU(missionId, timeMs, bounds.start, bounds.end);
  const posScene = earthAU.clone().add(offAU).multiplyScalar(AU_TO_SCENE);

  // Orbital tangent direction (geocentric velocity gives crisp nose-forward attitude along the LEO ribbon)
  const dtMs = 15000; // 15 seconds forward
  const t2 = Math.min(bounds.end, timeMs + dtMs);
  const t1 = Math.max(bounds.start, t2 - dtMs);
  const off1 = evaluateLeoGeocentricOffsetAU(missionId, t1, bounds.start, bounds.end);
  const off2 = evaluateLeoGeocentricOffsetAU(missionId, t2, bounds.start, bounds.end);
  const dir = off2.sub(off1);
  if (dir.lengthSq() > 1e-24) {
    dir.normalize();
  } else {
    dir.set(0, 0, 1);
  }
  return { position: posScene, direction: dir };
}

/**
 * Builds a smooth 180-segment geocentric LEO orbital ribbon (in heliocentric scene units)
 * centered on `Earth(anchorTimeMs)` around `currentTimeMs` so LEO missions ALWAYS hug Earth cleanly
 * with zero multi-million-km heliocentric chord sag.
 */
export function buildLiveLeoOrbitWindow(
  missionId: string,
  currentTimeMs: number,
  sampleCount = 360,
  halfOrbitSpan = 0.48
): Array<{ pos: Vector3Like; date: number }> | null {
  const spec = LEO_MISSION_ORBITS[missionId];
  const bounds = getMissionTimeBounds(missionId);
  if (!spec || !bounds) return null;

  const periodMs = spec.periodMin * 60 * 1000;
  let winStart: number;
  let winEnd: number;

  if (spec.showFullArc && halfOrbitSpan >= 0.4 && bounds.end - bounds.start <= periodMs * 1.25) {
    winStart = bounds.start;
    winEnd = bounds.end;
  } else {
    // Clamp anchor time into mission lifespan; span <= 0.96 orbits (no self-overlap)
    const anchor = Math.max(bounds.start, Math.min(bounds.end, currentTimeMs));
    winStart = Math.max(bounds.start, anchor - periodMs * halfOrbitSpan);
    winEnd = Math.min(bounds.end, anchor + periodMs * halfOrbitSpan);
    const minSpan = periodMs * Math.min(0.12, halfOrbitSpan);
    if (winEnd - winStart < minSpan) {
      winStart = Math.max(bounds.start, winEnd - periodMs * halfOrbitSpan * 1.8);
      winEnd = Math.min(bounds.end, winStart + periodMs * halfOrbitSpan * 1.8);
    }
  }

  // Anchor Earth's heliocentric position at the live timestamp (or clamped mission timestamp) so
  // the displayed orbital ring is visually locked to Earth's instantaneous position on screen.
  const earthAnchor = getBodyPosition('Earth', new Date(currentTimeMs));
  const points: Array<{ pos: Vector3Like; date: number }> = [];
  const totalSamples = Math.max(60, sampleCount);

  for (let i = 0; i <= totalSamples; i++) {
    const u = i / totalSamples;
    const t = winStart + (winEnd - winStart) * u;
    const offAU = evaluateLeoGeocentricOffsetAU(missionId, t, bounds.start, bounds.end);
    points.push({
      pos: {
        x: (earthAnchor.x + offAU.x) * AU_TO_SCENE,
        y: (earthAnchor.y + offAU.y) * AU_TO_SCENE,
        z: (earthAnchor.z + offAU.z) * AU_TO_SCENE,
      },
      date: t,
    });
  }
  return points;
}

/**
 * Determines the type of a mission waypoint.
 * @param wp - The waypoint to classify
 * @returns 'exit' for deep space points, 'interpolate' for intermediate points, 'fixed' for known positions
 */
export function getMissionPointType(wp: MissionWaypoint): string {
  if (wp.dist && !wp.body && !wp.customBody && !wp.pos) return 'exit';
  if (!wp.body && !wp.customBody && !wp.pos && !wp.dist) return 'interpolate';
  return 'fixed';
}

/**
 * Generate smooth path points from waypoints using Catmull-Rom spline interpolation.
 * Also interpolates time between waypoints for accurate temporal positioning.
 * @param waypoints - Array of waypoints with position and date
 * @param segments - Number of interpolated segments (default: 100)
 * @returns Array of smoothly interpolated points with positions and dates
 */
export function createSmoothPath(
  waypoints: Array<{ pos: Vector3Like; date: number }>,
  segments: number = 100
): Array<{ pos: Vector3Like; date: number }> {
  if (!waypoints || waypoints.length < 2) {
    return waypoints || [];
  }

  const positions = waypoints.map((wp) => new THREE.Vector3(wp.pos.x, wp.pos.y, wp.pos.z));
  // Use 'centripetal' to handle the extreme scale difference between interplanetary legs (5 AU)
  // and the dense flyby fillets (0.02 AU). Uniform 'catmullrom' causes wild loops/overshoots here.
  // Since the corners are now "baked" Bezier curves, centripetal will follow them smoothly without cutting corners.
  const curve = new THREE.CatmullRomCurve3(positions, false, 'centripetal');

  const points: Array<{ pos: Vector3Like; date: number }> = [];
  const numWaypoints = waypoints.length;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pos = curve.getPoint(t); // Returns THREE.Vector3

    // Interpolate Date
    // Since we use Uniform parameterization, t maps linearly to waypoint indices
    const floatIndex = t * (numWaypoints - 1);
    const lowerIndex = Math.floor(floatIndex);

    // Safety check just in case
    if (lowerIndex < 0) {
      points.push({ pos, date: waypoints[0].date });
      continue;
    }

    // Ensure upperIndex does not exceed array bounds
    const upperIndex = Math.min(lowerIndex + 1, numWaypoints - 1);
    const alpha = Math.max(0, floatIndex - lowerIndex);

    const date =
      waypoints[lowerIndex].date +
      (waypoints[upperIndex].date - waypoints[lowerIndex].date) * alpha;

    points.push({ pos, date });
  }

  return points;
}

/**
 * Gets the position of a celestial body at a specific date.
 * Supports both Astronomy Engine bodies and custom Keplerian elements.
 * @param bodyName - Name of the body (e.g., 'Earth', 'Jupiter')
 * @param dateStr - Date as string or Date object
 * @param customElements - Optional custom Keplerian elements for minor bodies
 * @returns Position in scene coordinates (AU)
 */

export function getBodyPosition(
  bodyName: string | null,
  dateStr: string | Date,
  customElements: CustomBody | null = null
): THREE.Vector3 {
  const date = new Date(dateStr);

  if (customElements) {
    const pos = calculateKeplerianPosition(customElements, date);
    // calculateKeplerianPosition returns {x, y, z} in HELIOCENTRIC coordinates
    // where Z is North Ecliptic Pole.
    // Scene coordinates: X=x, Y=z, Z=-y
    return new THREE.Vector3(pos.x, pos.z, -pos.y);
  }

  if (!bodyName) {
    return new THREE.Vector3(0, 0, 0);
  }

  if (!Astronomy || !Astronomy.Body) {
    console.error('[Trajectory Error] Astronomy Engine not loaded correctly!', Astronomy);
    return new THREE.Vector3(0, 0, 0);
  }

  const body = Astronomy.Body[bodyName as keyof typeof Astronomy.Body];
  if (!body) {
    // console.warn(`Body ${bodyName} not found in Astronomy engine`); // Reduce spam
    return new THREE.Vector3(0, 0, 0);
  }

  const vec = Astronomy.HelioVector(body, date);
  if (!vec) {
    console.warn(`Failed to calculate vector for ${bodyName} at ${date}`);
    return new THREE.Vector3(0, 0, 0);
  }

  // Convert Astronomy engine coordinates to Scene coordinates
  // Astronomy: x=Equinox, y=90deg, z=North
  // Scene: x=x, y=z, z=-y
  return new THREE.Vector3(vec.x, vec.z, -vec.y);
}

/**
 * Calculates exit vector direction for deep space missions.
 * Used for Voyager, Pioneer, and other interstellar trajectories.
 * @param raHours - Right Ascension in hours
 * @param decDeg - Declination in degrees
 * @returns Normalized direction vector in scene coordinates
 */
export function getExitVector(raHours: number, decDeg: number): THREE.Vector3 {
  const raRad = raHours * 15 * (Math.PI / 180);
  const decRad = decDeg * (Math.PI / 180);

  // Spherical to Cartesian (Heliocentric)
  const x = Math.cos(decRad) * Math.cos(raRad);
  const y = Math.cos(decRad) * Math.sin(raRad);
  const z = Math.sin(decRad);

  // Convert to Scene: X=x, Y=z, Z=-y
  return new THREE.Vector3(x, z, -y);
}

/**
 * Gets the absolute heliocentric position of a mission waypoint.
 * Applies dynamic scaling to offsets based on planet scale to prevent clipping.
 * @param wp - The waypoint to resolve
 * @returns Position in heliocentric scene coordinates (AU)
 */
export function getAbsoluteMissionWaypointPosition(wp: MissionWaypoint): THREE.Vector3 {
  let pos = new THREE.Vector3(0, 0, 0);

  // 1. Base Position
  if (wp.body) {
    pos = getBodyPosition(wp.body, wp.date);
  } else if (wp.customBody && customBodies[wp.customBody]) {
    pos = getBodyPosition(null, wp.date, customBodies[wp.customBody]);
  } else if (wp.pos) {
    pos = wp.pos.clone();
  } else if (wp.dist) {
    // Dist is handled by context (exit vector) usually, but return 0 here
    return new THREE.Vector3(0, 0, 0);
  }

  // 2. Apply Offset (Scale-Aware Clearance WITHOUT exploding interplanetary/cislunar offsets by 500x!)
  if (wp.offset) {
    const offsetVec = new THREE.Vector3(wp.offset.x || 0, wp.offset.y || 0, wp.offset.z || 0);
    if (wp.body && BODY_RADIUS_AU[wp.body]) {
      // Only push close flyby / orbital offsets radially outside an inflated Artistic planet sphere.
      // Distant offsets (e.g. Lucy Jupiter L5 at 3.2 AU or Apollo translunar mid-course at 0.0012 AU)
      // stay physically accurate instead of exploding to 1,600 AU!
      const factor = Math.max(1, config.planetScale * REAL_PLANET_SCALE_FACTOR);
      const minClearanceAU = BODY_RADIUS_AU[wp.body] * factor * 1.15;
      const offsetMag = offsetVec.length();
      if (offsetMag > 1e-12 && offsetMag < minClearanceAU) {
        offsetVec.multiplyScalar(minClearanceAU / offsetMag);
      }
    }
    pos.add(offsetVec);
  } else if (wp.lat !== undefined && wp.lon !== undefined && wp.body) {
    // Dynamic Geolocation Offset for launch / splashdown sites
    const factor = Math.max(1, config.planetScale * REAL_PLANET_SCALE_FACTOR);
    const bodyRadiusAU = BODY_RADIUS_AU[wp.body] ?? 0.0000426;

    // Get Sidereal Time
    const date = new Date(wp.date);
    const gst = Astronomy.SiderealTime(date);

    // Convert Lon to RA
    const lonHours = wp.lon / 15.0;
    const raLocal = (gst + lonHours + 24) % 24;
    const decLocal = wp.lat;

    // Convert RA/Dec to Cartesian
    const raRad = (raLocal * 15 * Math.PI) / 180;
    const decRad = (decLocal * Math.PI) / 180;

    const x = Math.cos(decRad) * Math.cos(raRad);
    const y = Math.cos(decRad) * Math.sin(raRad);
    const z = Math.sin(decRad);

    // Place cleanly just above the visible planetary surface at any scale
    const sceneOffset = new THREE.Vector3(x, z, -y).multiplyScalar(bodyRadiusAU * factor * 1.04);
    pos.add(sceneOffset);
  }

  return pos;
}

/**
 * Densifies mission points by adding approach/departure helpers at flybys.
 * This fixes "sharp corner" artifacts by forcing the spline to curve around planets
 * using quadratic Bezier curves at flyby points.
 * @param points - Original trajectory points
 * @param waypoints - Mission waypoint definitions
 * @returns Densified points with smooth flyby curves
 */
export function densifyMissionPoints(
  points: { pos: Vector3Like; date: number }[],
  waypoints: MissionWaypoint[]
): { pos: Vector3Like; date: number }[] {
  const densified: { pos: Vector3Like; date: number }[] = [];
  // Waypoint positions are in AU (not scene units).
  const FILLET_DIST_AU = 0.2;

  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const wp = waypoints[i];

    // Check if this is a Planetary or Small-Body Flyby (has 'body' or 'customBody' and neighbors)
    // We don't fillet Earth (Launch) or Endpoints, only middle flybys.
    if ((wp.body || wp.customBody) && i > 0 && i < points.length - 1) {
      const prev = points[i - 1];
      const next = points[i + 1];

      const vecIn = vSub(curr.pos, prev.pos);
      const distIn = vLen(vecIn);
      const vecOut = vSub(next.pos, curr.pos);
      const distOut = vLen(vecOut);

      // Guard degenerate coincident waypoints against NaN normalization / division
      if (distIn < 1e-12 || distOut < 1e-12) {
        densified.push(curr);
        continue;
      }

      // 1. Approach Point
      const offsetIn = Math.min(distIn * 0.1, FILLET_DIST_AU);
      const appPos = vSub(curr.pos, vMul(vNormalize(vecIn), offsetIn));
      const appAlpha = offsetIn / distIn;
      const appDate = curr.date - (curr.date - prev.date) * appAlpha;

      // 2. Departure Point
      const offsetOut = Math.min(distOut * 0.1, FILLET_DIST_AU);
      const depPos = vAdd(curr.pos, vMul(vNormalize(vecOut), offsetOut));
      const depAlpha = offsetOut / distOut;
      const depDate = curr.date + (next.date - curr.date) * depAlpha;

      // 3. Generate Bezier Curve points (Quadratic Bezier)
      const NUM_SUB_STEPS = 8;
      for (let k = 0; k <= NUM_SUB_STEPS; k++) {
        const t = k / NUM_SUB_STEPS;

        const p0 = appPos;
        const p1 = curr.pos;
        const p2 = depPos;

        const term0 = vMul(p0, (1 - t) * (1 - t));
        const term1 = vMul(p1, 2 * (1 - t) * t);
        const term2 = vMul(p2, t * t);

        const pos = vAdd(vAdd(term0, term1), term2);

        const date = appDate + (depDate - appDate) * t;
        densified.push({ pos, date });
      }
    } else {
      // Pass through normal point
      densified.push(curr);
    }
  }

  return densified;
}

/**
 * Generates heliocentric cylindrical (r, lon, y) intermediate points for interplanetary legs
 * so multi-month / multi-year transfers curve prograde around the Sun instead of cutting
 * straight Cartesian chords across the inner Solar System or collapsing on 1-year Earth loops.
 */
function expandInterplanetaryLegs(
  finalPoints: Array<{ pos: THREE.Vector3; date: number }>,
  rawWaypoints: MissionWaypoint[]
): { points: Array<{ pos: THREE.Vector3; date: number }>; waypoints: MissionWaypoint[] } {
  const outPts: Array<{ pos: THREE.Vector3; date: number }> = [];
  const outWps: MissionWaypoint[] = [];

  for (let i = 0; i < finalPoints.length; i++) {
    outPts.push(finalPoints[i]);
    outWps.push(rawWaypoints[i]);

    if (i >= finalPoints.length - 1) break;

    const p0 = finalPoints[i];
    const p1 = finalPoints[i + 1];
    const w0 = rawWaypoints[i];
    const w1 = rawWaypoints[i + 1];
    const dtMs = p1.date - p0.date;
    const dtDays = dtMs / 86400000;
    if (dtDays < 35) continue;

    // 1. Same-body orbital science phase (e.g. Jupiter->Jupiter, Mercury->Mercury, Ceres->Ceres,
    //    Bennu->Bennu, Ryugu->Ryugu, Didymos->Didymos, Vesta->Vesta, SolarOrbiter->SolarOrbiter):
    //    Follow the target body's real heliocentric ephemeris instead of cutting a multi-AU chord!
    const samePlanet = Boolean(w0.body && w1.body && w0.body === w1.body && w0.body !== 'Earth');
    const sameCustom = Boolean(
      w0.customBody && w1.customBody && w0.customBody === w1.customBody && customBodies[w0.customBody]
    );
    if (samePlanet || sameCustom) {
      const steps = Math.max(8, Math.min(72, Math.ceil(dtDays / 18)));
      const off0 = w0.offset ? new THREE.Vector3(w0.offset.x || 0, w0.offset.y || 0, w0.offset.z || 0) : new THREE.Vector3();
      const off1 = w1.offset ? new THREE.Vector3(w1.offset.x || 0, w1.offset.y || 0, w1.offset.z || 0) : new THREE.Vector3();
      for (let s = 1; s < steps; s++) {
        const u = s / steps;
        const t = p0.date + dtMs * u;
        const bodyPos = samePlanet
          ? getBodyPosition(w0.body!, new Date(t))
          : getBodyPosition(null, new Date(t), customBodies[w0.customBody!]);
        // Keep scale-safe clearance on planet stay offsets
        const off = off0.clone().lerp(off1, u);
        if (samePlanet && w0.body && BODY_RADIUS_AU[w0.body]) {
          const factor = Math.max(1, config.planetScale * REAL_PLANET_SCALE_FACTOR);
          const minClear = BODY_RADIUS_AU[w0.body] * factor * 1.15;
          const mag = off.length();
          if (mag > 1e-12 && mag < minClear) off.multiplyScalar(minClear / mag);
        }
        outPts.push({ pos: bodyPos.add(off), date: t });
        outWps.push({ date: new Date(t).toISOString() });
      }
      continue;
    }

    // 2. Interplanetary heliocentric transfer arc (prograde cylindrical/polar curve around Sun)
    const r0 = Math.hypot(p0.pos.x, p0.pos.z);
    const r1 = Math.hypot(p1.pos.x, p1.pos.z);
    if (r0 < 0.05 || r1 < 0.05) continue;

    // In scene coords (X, Y=North, Z=-Y_eq), prograde CCW around +Y decreases atan2(z, x),
    // so prograde ecliptic longitude is lon = atan2(-z, x).
    const lon0 = Math.atan2(-p0.pos.z, p0.pos.x);
    const lon1 = Math.atan2(-p1.pos.z, p1.pos.x);
    let dLon = lon1 - lon0;
    while (dLon <= 0) dLon += Math.PI * 2;

    const rAvg = 0.5 * (r0 + r1);
    const expectedRevs = (dtDays / 365.25) / Math.pow(Math.max(0.25, rAvg), 1.5);
    const extraRevs = Math.max(0, Math.round(expectedRevs - dLon / (Math.PI * 2)));
    const totalDLon = dLon + extraRevs * Math.PI * 2;

    // Only expand if angular sweep is meaningful (> 25 deg)
    if (totalDLon < 0.44) continue;

    // Resonant Earth->Earth loops (e.g. Lucy 2021->2022) bow gently outward to ~1.22 AU at aphelion
    const isResonantEarthLoop =
      w0.body === 'Earth' && w1.body === 'Earth' && dtDays > 250;
    const radialBow = isResonantEarthLoop ? 0.24 : 0;

    const steps = Math.max(8, Math.min(64, Math.ceil((totalDLon * 180) / (Math.PI * 16))));
    for (let s = 1; s < steps; s++) {
      const u = s / steps;
      const t = p0.date + dtMs * u;
      const r = r0 + (r1 - r0) * u + radialBow * Math.sin(Math.PI * u);
      const lon = lon0 + totalDLon * u;
      const y = p0.pos.y + (p1.pos.y - p0.pos.y) * u;
      outPts.push({
        pos: new THREE.Vector3(r * Math.cos(lon), y, -r * Math.sin(lon)),
        date: t,
      });
      outWps.push({ date: new Date(t).toISOString() });
    }
  }

  return { points: outPts, waypoints: outWps };
}

/**
 * Shared builder for non-binary waypoint-based mission trajectories (LEO, cislunar, and interplanetary).
 * - LEO Earth-orbital missions generate exact geocentric inclined orbits synced to `Earth(t)`.
 * - Cislunar missions (Apollo 8/11/13/17, Artemis II) spline in Geocentric space and add `Earth(t)`
 *   at every sample so Earth's heliocentric motion never introduces 350k–900k km chord sag.
 * - Interplanetary missions track target bodies during science orbit phases and use prograde
 *   heliocentric transfer arcs so paths curve naturally around the Sun.
 */
export function buildSmoothNonBinaryTrajectory(mission: {
  id: string;
  waypoints: MissionWaypoint[];
  exit?: { ra: number; dec: number };
}): Array<{ pos: Vector3Like; date: number }> | null {
  if (!mission.waypoints || mission.waypoints.length < 2) return null;

  // --- Regime 1: Earth-Orbital LEO Crewed Missions ---
  if (isLeoEarthMission(mission.id)) {
    const start = new Date(mission.waypoints[0].date).getTime();
    const end = new Date(mission.waypoints[mission.waypoints.length - 1].date).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
    const samples = 240;
    const pts: Array<{ pos: Vector3Like; date: number }> = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const t = start + (end - start) * u;
      const earthAU = getBodyPosition('Earth', new Date(t));
      const offAU = evaluateLeoGeocentricOffsetAU(mission.id, t, start, end);
      pts.push({
        pos: { x: earthAU.x + offAU.x, y: earthAU.y + offAU.y, z: earthAU.z + offAU.z },
        date: t,
      });
    }
    return pts;
  }

  // --- Regime 2: Cislunar Missions (Earth + Moon waypoints only) ---
  const isCislunar =
    mission.waypoints.every((wp) => wp.body === 'Earth' || wp.body === 'Moon') &&
    mission.waypoints.some((wp) => wp.body === 'Moon');
  if (isCislunar) {
    const geoWaypoints: Array<{ pos: THREE.Vector3; date: number }> = mission.waypoints.map((wp) => {
      const dateMs = new Date(wp.date).getTime();
      const absAU = getAbsoluteMissionWaypointPosition(wp);
      const earthAU = getBodyPosition('Earth', new Date(dateMs));
      return {
        pos: absAU.sub(earthAU),
        date: dateMs,
      };
    });

    const smoothGeo = createSmoothPath(geoWaypoints, 480);
    if (!smoothGeo || smoothGeo.length < 2) return null;
    return smoothGeo.map((pt) => {
      const earthAU = getBodyPosition('Earth', new Date(pt.date));
      return {
        pos: { x: earthAU.x + pt.pos.x, y: earthAU.y + pt.pos.y, z: earthAU.z + pt.pos.z },
        date: pt.date,
      };
    });
  }

  // --- Regime 3: Interplanetary Non-Binary Missions ---
  const calculatedWaypoints = mission.waypoints.map((wp) => {
    let pos = getAbsoluteMissionWaypointPosition(wp);
    const type = getMissionPointType(wp);

    if (type === 'exit' && mission.exit) {
      const exitVec = getExitVector(mission.exit.ra, mission.exit.dec);
      pos = exitVec.multiplyScalar(wp.dist || 0);
      if (wp.offset) {
        pos.add(new THREE.Vector3(wp.offset.x || 0, wp.offset.y || 0, wp.offset.z || 0));
      }
    }

    return {
      pos,
      date: new Date(wp.date).getTime(),
      type,
      dist: wp.dist,
    };
  });

  const finalPoints: Array<{ pos: THREE.Vector3; date: number }> = [];
  for (let i = 0; i < calculatedWaypoints.length; i++) {
    const wp = calculatedWaypoints[i];
    if (wp.type === 'interpolate') {
      const prev = finalPoints[i - 1];
      let next = null;
      for (let j = i + 1; j < calculatedWaypoints.length; j++) {
        if (calculatedWaypoints[j].type !== 'interpolate') {
          next = calculatedWaypoints[j];
          break;
        }
      }
      if (prev && next) {
        const totalTime = next.date - prev.date;
        const elapsedTime = wp.date - prev.date;
        const alpha = totalTime > 0 ? elapsedTime / totalTime : 0;
        const pos = new THREE.Vector3().lerpVectors(prev.pos, next.pos, alpha);
        finalPoints.push({ pos, date: wp.date });
      } else {
        finalPoints.push({ pos: new THREE.Vector3(0, 0, 0), date: wp.date });
      }
    } else {
      finalPoints.push({ pos: wp.pos, date: wp.date });
    }
  }

  const expanded = expandInterplanetaryLegs(finalPoints, mission.waypoints);
  const densifiedPoints = densifyMissionPoints(expanded.points, expanded.waypoints);

  let totalChordLen = 0;
  for (let i = 1; i < densifiedPoints.length; i++) {
    totalChordLen += vLen(vSub(densifiedPoints[i].pos, densifiedPoints[i - 1].pos));
  }

  const targetSegments = Math.min(2400, Math.max(400, densifiedPoints.length * 48));
  let smoothPoints: Array<{ pos: Vector3Like; date: number }>;
  try {
    smoothPoints = createSmoothPath(densifiedPoints, targetSegments);
  } catch (e) {
    console.warn(`Failed to create path for mission ${mission.id}:`, e);
    return null;
  }

  if (!smoothPoints || smoothPoints.length < 2) return null;

  // Scale-relative degenerate point threshold: prevents 150,000 km decimation on cislunar / LEO paths
  // while keeping vertex counts bounded (~800–2400 verts) for fast per-frame Float64 CPU rebasing.
  const minStepAU = Math.max(1e-8, totalChordLen / 2200);
  const minStepSqAU = minStepAU * minStepAU;

  const filteredPoints = [smoothPoints[0]];
  for (let i = 1; i < smoothPoints.length - 1; i++) {
    const last = filteredPoints[filteredPoints.length - 1];
    const current = smoothPoints[i];
    const dx = current.pos.x - last.pos.x;
    const dy = current.pos.y - last.pos.y;
    const dz = current.pos.z - last.pos.z;
    if (dx * dx + dy * dy + dz * dz > minStepSqAU) {
      filteredPoints.push(current);
    }
  }
  // Always keep the exact final endpoint
  const lastSmooth = smoothPoints[smoothPoints.length - 1];
  const prevFiltered = filteredPoints[filteredPoints.length - 1];
  if (
    lastSmooth !== prevFiltered &&
    (lastSmooth.pos.x !== prevFiltered.pos.x ||
      lastSmooth.pos.y !== prevFiltered.pos.y ||
      lastSmooth.pos.z !== prevFiltered.pos.z)
  ) {
    filteredPoints.push(lastSmooth);
  }

  return filteredPoints.length >= 2 ? filteredPoints : null;
}

// --- Client-Side High-Precision Baking ---

/**
 * Calculates angle (in degrees) between two vectors.
 */
function getAngleDegrees(v1: Vector3Like, v2: Vector3Like): number {
  return vAngle(v1, v2) * (180.0 / Math.PI);
}

/**
 * Cubic Hermite Interpolation
 * Returns a point at ratio 't' (0.0 to 1.0) between p0 and p1.
 */
/**
 * Cubic Hermite Interpolation with Velocity
 * Returns position and velocity at ratio 't' (0.0 to 1.0).
 */
export function hermiteInterpolateState(
  p0: Vector3Like,
  v0: Vector3Like,
  p1: Vector3Like,
  v1: Vector3Like,
  tRatio: number,
  durationDays: number
): { pos: Vector3Like; v: Vector3Like } {
  // Horizon velocities are typically AU/Day.
  // We scale velocity by the segment duration (in days) to get the control vector.
  // Tangent = velocity * duration
  const m0 = vMul(v0, durationDays);
  const m1 = vMul(v1, durationDays);

  const t = tRatio;
  const t2 = t * t;
  const t3 = t * t2;

  // Hermite Basis Functions for Position
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  // P(t) = h00*p0 + h10*m0 + h01*p1 + h11*m1
  const pos = vAdd(vAdd(vMul(p0, h00), vMul(m0, h10)), vAdd(vMul(p1, h01), vMul(m1, h11)));

  // Derivatives for Velocity
  // dP/dt = h00' * p0 + h10' * m0 + h01' * p1 + h11' * m1
  // Then v(t) = (dP/dt) / durationDays
  // So v(t) = (dP/ds) / T

  const h00_d = 6 * t2 - 6 * t;
  const h10_d = 3 * t2 - 4 * t + 1;
  const h01_d = -6 * t2 + 6 * t;
  const h11_d = 3 * t2 - 2 * t;

  const tangent = vAdd(
    vAdd(vMul(p0, h00_d), vMul(m0, h10_d)),
    vAdd(vMul(p1, h01_d), vMul(m1, h11_d))
  );

  const v = vMul(tangent, 1 / durationDays);

  return { pos, v };
}

/**
 * Generates a dense, baked trajectory from sparse high-precision physics data.
 * Uses Adaptive Hermite Spline Subdivision based on angular velocity divergence.
 *
 * @param data Stride-7 Float64Array [T, X, Y, Z, VX, VY, VZ, ...]
 * @returns Array of points for visualization with interpolated state vectors.
 */
export function generateBakedTrajectory(
  data: Float64Array,
  visualAngleLimitDeg = 1.0
): Array<{ pos: Vector3Like; date: number; v: Vector3Like }> {
  const bakedPoints: Array<{ pos: Vector3Like; date: number; v: Vector3Like }> = [];
  const stride = 7;

  if (data.length < stride * 2) return []; // Need at least 2 points

  const count = data.length / stride;

  let p0: Vector3Like;
  let v0: Vector3Like;
  let p1: Vector3Like;
  let v1: Vector3Like;

  for (let i = 0; i < count - 1; i++) {
    const idx0 = i * stride;
    const idx1 = (i + 1) * stride;

    // Load P0, V0
    const t0 = data[idx0];
    p0 = vec3(data[idx0 + 1], data[idx0 + 2], data[idx0 + 3]);
    v0 = vec3(data[idx0 + 4], data[idx0 + 5], data[idx0 + 6]);

    // Load P1, V1
    const t1 = data[idx1];
    p1 = vec3(data[idx1 + 1], data[idx1 + 2], data[idx1 + 3]);
    v1 = vec3(data[idx1 + 4], data[idx1 + 5], data[idx1 + 6]);

    // 1. Calculate Curvature (Angular Divergence of Velocity)
    const angle = getAngleDegrees(v0, v1);

    // 2. Determine Subdivisions
    let steps = Math.ceil(angle / visualAngleLimitDeg);
    steps = Math.max(1, Math.min(steps, 50)); // Clamp 1..50

    // 3. Time Duration
    const isJD = t0 < 1e9;
    let dtDays: number;
    let dtMs: number;

    if (isJD) {
      // Native JD Input
      dtDays = t1 - t0; // Days
      dtMs = dtDays * 86400000.0;
    } else {
      // Legacy Ms Input
      dtMs = t1 - t0;
      dtDays = dtMs / 86400000.0;
    }

    // 4. Generate Sub-points
    for (let s = 0; s < steps; s++) {
      const u = s / steps; // 0.0, ...

      // Interpolate State (Hermite)
      const state = hermiteInterpolateState(p0, v0, p1, v1, u, dtDays);

      const currentInputT = t0 + (isJD ? dtDays : dtMs) * u;
      const outputTime = isJD ? (currentInputT - 2440587.5) * 86400000.0 : currentInputT;

      bakedPoints.push({ pos: state.pos, v: state.v, date: outputTime });
    }
  }

  // 5. Add the very last point
  const lastIdx = (count - 1) * stride;
  const lastT = data[lastIdx];
  const lastDate = lastT < 1e9 ? (lastT - 2440587.5) * 86400000.0 : lastT;

  bakedPoints.push({
    pos: vec3(data[lastIdx + 1], data[lastIdx + 2], data[lastIdx + 3]),
    v: vec3(data[lastIdx + 4], data[lastIdx + 5], data[lastIdx + 6]),
    date: lastDate,
  });

  return bakedPoints;
}
