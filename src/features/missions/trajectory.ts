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
import { config, REAL_PLANET_SCALE_FACTOR } from '../../config';
import { customBodies } from '../../data/missions';
import { calculateKeplerianPosition } from '../../physics/orbits';
import type { CustomBody, MissionWaypoint } from '../../types';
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

  // 2. Apply Offset (Scale-Aware)
  if (wp.offset) {
    // If it's a body-relative waypoint, scale the offset with the planet
    // so the trajectory doesn't end up inside the expanded planet.
    let scale = 1;
    if (wp.body || wp.customBody) {
      // Scale factor based on planet scale config (minimum 1x to prevent invisibility)
      const factor = Math.max(1, config.planetScale * REAL_PLANET_SCALE_FACTOR);
      scale = factor;
    }

    const offsetVec = new THREE.Vector3(wp.offset.x || 0, wp.offset.y || 0, wp.offset.z || 0);
    pos.add(offsetVec.multiplyScalar(scale));
  } else if (wp.lat !== undefined && wp.lon !== undefined && wp.body) {
    // Dynamic Geolocation Offset for launch sites
    const factor = Math.max(1, config.planetScale * REAL_PLANET_SCALE_FACTOR);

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

    // Scale by Altitude (Radius + Alt)
    const radiusAU = 0.000045;
    const sceneOffset = new THREE.Vector3(x, z, -y).multiplyScalar(radiusAU * factor);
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

    // Check if this is a Planetary Flyby (has 'body' and neighbors)
    // We don't fillet Earth (Launch) or Endpoints, only middle flybys.
    if (wp.body && i > 0 && i < points.length - 1) {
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
 * Shared builder for non-binary waypoint-based mission trajectories (cislunar, LEO, and interplanetary).
 * Uses scale-relative degenerate filtering so short trajectories (e.g., Apollo 11 Earth–Moon or
 * Vostok 1 LEO) keep full smooth curvature instead of getting decimated by a fixed AU threshold.
 */
export function buildSmoothNonBinaryTrajectory(mission: {
  id: string;
  waypoints: MissionWaypoint[];
  exit?: { ra: number; dec: number };
}): Array<{ pos: Vector3Like; date: number }> | null {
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

  const densifiedPoints = densifyMissionPoints(finalPoints, mission.waypoints);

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
