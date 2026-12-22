/**
 * @file state.ts
 * @description Shared state and mission position interpolation for space missions.
 *
 * This module handles:
 * - Shared mission lines storage
 * - Mission state interpolation (position and direction at any time)
 * - Coordinate system corrections
 */
import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { AU_TO_SCENE, config } from '../../config';
import { customBodies } from '../../data/missions';
import { calculateKeplerianPosition } from '../../physics/orbits';
import { TrajectoryLoader } from '../../services/TrajectoryLoader';
import { type Vector3Like, vClone, vec3, vMul, vNormalize, vSub } from '../../utils/vectorUtils';
import {
  getBodyPosition,
  getLeoMissionHelioState,
  hermiteInterpolateState,
  isLeoEarthMission,
} from './trajectory';

// Missions that use Keplerian orbit instead of trajectory data
const ORBIT_ONLY_MISSIONS: Record<string, string> = {
  teslaRoadster: 'Tesla Roadster', // Maps mission ID to customBodies key
};

// Shared storage for mission lines (accessible by other modules)
export const missionLines: Record<string, Line2> = {};

/**
 * Gets the interpolated position and flight direction of a mission at a specific date.
 * Uses piecewise linear interpolation between waypoints to ensure temporal accuracy,
 * especially at flyby dates.
 * @param missionId - The mission identifier
 * @param date - Target date as Date, number (timestamp), or string
 * @returns Object with position and direction vectors, or null if not available
 */
export function getMissionState(
  missionId: string,
  date: Date | number | string,
  overrideSystem?: string // Optional override for coordinate system
): { position: THREE.Vector3; direction: THREE.Vector3 } | null {
  const time = typeof date === 'string' || date instanceof Date ? new Date(date).getTime() : date;

  // 0. Handle orbit-only missions (use Keplerian elements instead of trajectory)
  const orbitBodyName = ORBIT_ONLY_MISSIONS[missionId];
  if (orbitBodyName) {
    const elements = customBodies[orbitBodyName];
    if (elements) {
      const currentDate = new Date(time);
      const pos = calculateKeplerianPosition(elements, currentDate);

      // Convert to scene coordinates - MUST match planets.ts updatePlanets()
      // planets.ts uses: mesh.x = pos.x, mesh.z = -pos.y, mesh.y = pos.z
      const scenePos = new THREE.Vector3(
        pos.x * AU_TO_SCENE,
        pos.z * AU_TO_SCENE,
        -pos.y * AU_TO_SCENE
      );

      // Calculate direction via finite difference
      const delta = 3600 * 1000; // 1 hour
      const nextPos = calculateKeplerianPosition(elements, new Date(time + delta));
      const nextScenePos = new THREE.Vector3(
        nextPos.x * AU_TO_SCENE,
        nextPos.z * AU_TO_SCENE,
        -nextPos.y * AU_TO_SCENE
      );
      const dir = new THREE.Vector3().subVectors(nextScenePos, scenePos).normalize();

      // Note: NO coordinate system correction needed here!
      // The orbit line is in heliocentric coordinates and moves with universeGroup.
      // The probe (added to missionGroup inside universeGroup) should also be heliocentric.
      // The coordinate system transformation is handled by moving the entire universeGroup.

      return { position: scenePos, direction: dir };
    }
  }

  // 0.5 Handle Earth-Orbital LEO crewed missions analytically so probe stays locked above Earth
  //     at real orbital altitude with zero heliocentric chord sag (even across 141-day ISS flights!)
  if (isLeoEarthMission(missionId)) {
    const leo = getLeoMissionHelioState(missionId, time);
    if (!leo) return null;
    const currentSystemLeo = overrideSystem || config.coordinateSystem;
    if (currentSystemLeo === 'Geocentric' || currentSystemLeo === 'Tychonic') {
      const earthPos = getBodyPosition('Earth', new Date(time));
      leo.position.sub(earthPos.multiplyScalar(AU_TO_SCENE));
    } else if (currentSystemLeo === 'Barycentric') {
      const ssb = Astronomy.HelioVector(Astronomy.Body.SSB, new Date(time));
      leo.position.sub(new THREE.Vector3(ssb.x, ssb.z, -ssb.y).multiplyScalar(AU_TO_SCENE));
    }
    return leo;
  }

  // 1. Fallback: Try to use High-Precision Trajectory Data (Binary) - uncorrected
  // Now returns { pos, v }
  let preciseState = TrajectoryLoader.getStateAtTime(missionId, time);

  // If undefined/null, check if we are just slightly off the start/end bounds (e.g. rounding error or small mismatch)
  if (!preciseState) {
    const range = TrajectoryLoader.getDetailedRange(missionId);
    if (range) {
      if (time >= range.start - 86400000 && time <= range.start) {
        // Within 24 hours before start -> Clamp to start
        preciseState = TrajectoryLoader.getStateAtTime(missionId, range.start);
      } else if (time >= range.end && time <= range.end + 86400000) {
        // Within 24 hours after end -> Clamp to end
        preciseState = TrajectoryLoader.getStateAtTime(missionId, range.end);
      }
    }
  }

  if (preciseState) {
    // Convert AU to Scene Units (Still High Precision Object)
    const pos = vMul(preciseState.pos, AU_TO_SCENE);

    // Velocity is in AU/Day.
    // Direction is just normalized velocity.
    // Note: If coordinate system is NOT Ecliptic, we need to rotate velocity too.

    // Original velocity in Heliocentric Ecliptic (AU/Day)
    const vel = vClone(preciseState.v);

    // Apply Coordinate System Correction to Position
    const currentSystem = overrideSystem || config.coordinateSystem;
    const correction: Vector3Like = { x: 0, y: 0, z: 0 };

    if (currentSystem === 'Geocentric' || currentSystem === 'Tychonic') {
      const earthPosThree = getBodyPosition('Earth', new Date(time));
      const earthPos: Vector3Like = {
        x: earthPosThree.x,
        y: earthPosThree.y,
        z: earthPosThree.z,
      };

      const earthPosScaled = vMul(earthPos, AU_TO_SCENE);
      // correction = earthPosScaled
      correction.x = earthPosScaled.x;
      correction.y = earthPosScaled.y;
      correction.z = earthPosScaled.z;

      // Velocity Correction:
      // V_display = V_probe - V_center
      // Calculate Earth velocity via finite difference (AU/Day)
      // delta = 1 minute = 1/(24*60) days
      const dtDays = 1.0 / 1440.0;
      const tNext = time + dtDays * 86400000.0;

      const p1 = Astronomy.HelioVector(Astronomy.Body.Earth, new Date(time));
      const p2 = Astronomy.HelioVector(Astronomy.Body.Earth, new Date(tNext));

      // Velocity in AU/Day
      // coordinate flip: x -> x, y -> z, z -> -y
      const vx = (p2.x - p1.x) / dtDays;
      const vy = (p2.z - p1.z) / dtDays; // z comes from y
      const vz = (-p2.y - -p1.y) / dtDays; // y comes from -z

      const earthVel = vec3(vx, vy, vz);

      // Subtract Earth velocity from Probe velocity to get Geocentric Velocity
      // vel.sub(earthVel);
      const velDiff = vSub(vel, earthVel);
      vel.x = velDiff.x;
      vel.y = velDiff.y;
      vel.z = velDiff.z;
    } else if (currentSystem === 'Barycentric') {
      const ssb = Astronomy.HelioVector(Astronomy.Body.SSB, new Date(time));
      const ssbVec: Vector3Like = { x: ssb.x, y: ssb.z, z: -ssb.y };

      const ssbVecScaled = vMul(ssbVec, AU_TO_SCENE);
      correction.x = ssbVecScaled.x;
      correction.y = ssbVecScaled.y;
      correction.z = ssbVecScaled.z;

      // Velocity Correction for Barycentric
      // V_display = V_probe - V_SSB
      const dtDays = 1.0 / 1440.0;
      const tNext = time + dtDays * 86400000.0;

      const p1 = Astronomy.HelioVector(Astronomy.Body.SSB, new Date(time));
      const p2 = Astronomy.HelioVector(Astronomy.Body.SSB, new Date(tNext));

      const vx = (p2.x - p1.x) / dtDays;
      const vy = (p2.z - p1.z) / dtDays;
      const vz = (-p2.y - -p1.y) / dtDays;

      const ssbVel = vec3(vx, vy, vz);

      // vel.sub(ssbVel);
      const velDiff = vSub(vel, ssbVel);
      vel.x = velDiff.x;
      vel.y = velDiff.y;
      vel.z = velDiff.z;
    }

    const finalPos = vSub(pos, correction);

    // Normalize velocity to get direction
    const dir = vNormalize(vel);

    // If velocity is zero (unlikely in orbit), fallback to (0,0,1) or strict check?
    if (dir.x === 0 && dir.y === 0 && dir.z === 0) {
      dir.z = 1;
    }

    return {
      position: new THREE.Vector3(finalPos.x, finalPos.y, finalPos.z),
      direction: new THREE.Vector3(dir.x, dir.y, dir.z),
    };
  }

  // 3. Fallback: Interpolate from runtime waypoints (or trajectory data)
  const line = missionLines[missionId];
  if (!line || (!line.userData.runtimeWaypoints && !line.userData.trajectoryData)) return null;

  // Try precise runtime waypoints first (for Hermite)
  let interpolatedState = line.userData.runtimeWaypoints
    ? interpolateFromWaypoints(line, time)
    : null;

  // If no state (e.g. no velocities for loose waypoints), fallback to Dense `trajectoryData`
  if (!interpolatedState) {
    const trajData = line.userData.trajectoryData as {
      pos: Vector3Like;
      date: number;
      v?: Vector3Like;
    }[];
    if (!trajData || trajData.length < 2) return null;

    // Find bracketing waypoints
    let lowerIdx2 = -1;
    for (let i = 0; i < trajData.length - 1; i++) {
      if (trajData[i].date <= time && trajData[i + 1].date >= time) {
        lowerIdx2 = i;
        break;
      }
    }

    // If before start or after end
    if (lowerIdx2 === -1) {
      if (time < trajData[0].date) return null;
      if (time > trajData[trajData.length - 1].date) return null;
      return null;
    }

    const wp1Fallback = trajData[lowerIdx2];
    const wp2Fallback = trajData[lowerIdx2 + 1];

    const totalTimeFallback = wp2Fallback.date - wp1Fallback.date;
    const alphaFallback = (time - wp1Fallback.date) / totalTimeFallback;
    const dtDaysFallback = totalTimeFallback / 86400000.0;

    // Hermite Interpolation
    if (wp1Fallback.v && wp2Fallback.v) {
      const state = hermiteInterpolateState(
        wp1Fallback.pos,
        wp1Fallback.v,
        wp2Fallback.pos,
        wp2Fallback.v,
        alphaFallback,
        dtDaysFallback
      );
      const dir = vNormalize(state.v);
      interpolatedState = {
        position: new THREE.Vector3(state.pos.x, state.pos.y, state.pos.z),
        direction: new THREE.Vector3(dir.x, dir.y, dir.z),
      };
    } else {
      // Linear Fallback with real geometric flight tangent direction
      const pA = new THREE.Vector3(wp1Fallback.pos.x, wp1Fallback.pos.y, wp1Fallback.pos.z);
      const pB = new THREE.Vector3(wp2Fallback.pos.x, wp2Fallback.pos.y, wp2Fallback.pos.z);
      const pos = new THREE.Vector3().lerpVectors(pA, pB, alphaFallback);
      const tangent = new THREE.Vector3().subVectors(pB, pA);
      if (tangent.lengthSq() > 1e-24) {
        tangent.normalize();
      } else {
        tangent.set(0, 0, 1);
      }
      interpolatedState = {
        position: pos,
        direction: tangent,
      };
    }
  }

  if (!interpolatedState) {
    return null;
  }

  const { position: posFallback, direction: dirFallback } = interpolatedState;

  // Apply Coordinate System Correction
  const currentSystemFallback = overrideSystem || config.coordinateSystem;
  const correctionFallback = new THREE.Vector3(0, 0, 0);

  if (currentSystemFallback === 'Geocentric' || currentSystemFallback === 'Tychonic') {
    const earthPos = getBodyPosition('Earth', new Date(time));
    correctionFallback.copy(earthPos).multiplyScalar(AU_TO_SCENE);
  } else if (currentSystemFallback === 'Barycentric') {
    const ssb = Astronomy.HelioVector(Astronomy.Body.SSB, new Date(time));
    correctionFallback.set(ssb.x, ssb.z, -ssb.y).multiplyScalar(AU_TO_SCENE);
  }

  posFallback.sub(correctionFallback);

  return { position: posFallback, direction: dirFallback };
}

/**
 * Helper to interpolate position using runtime waypoints
 */
function interpolateFromWaypoints(
  line: Line2,
  time: number
): { position: THREE.Vector3; direction: THREE.Vector3 } | null {
  const waypoints = line.userData.runtimeWaypoints as Array<{
    pos: THREE.Vector3;
    date: number;
    v?: THREE.Vector3;
  }>;

  if (!waypoints || waypoints.length < 2) return null;

  // Find segment
  let idx = -1;
  for (let i = 0; i < waypoints.length - 1; i++) {
    if (time >= waypoints[i].date && time <= waypoints[i + 1].date) {
      idx = i;
      break;
    }
  }

  if (idx === -1) {
    return null;
  }

  const p1 = waypoints[idx];
  const p2 = waypoints[idx + 1];

  const totalTime = p2.date - p1.date;
  if (totalTime <= 0) return { position: p1.pos.clone(), direction: new THREE.Vector3(0, 0, 1) };

  const alpha = (time - p1.date) / totalTime;
  const dtDays = totalTime / 86400000.0;

  // Hermite Interpolation if velocities exist
  if (p1.v && p2.v) {
    const state = hermiteInterpolateState(p1.pos, p1.v, p2.pos, p2.v, alpha, dtDays);
    const dir = vNormalize(state.v);
    return {
      position: new THREE.Vector3(state.pos.x, state.pos.y, state.pos.z),
      direction: new THREE.Vector3(dir.x, dir.y, dir.z),
    };
  }

  // Strict: No Linear Fallback for sparse waypoints
  return null;
}
