/**
 * @file geometry.ts
 * @description Line2 geometry creation and initialization for mission trajectories.
 *
 * This module handles:
 * - Creating Line2 geometry from trajectory points
 * - Loading high-precision binary trajectory data
 * - Setting up mission line materials and metadata
 * - Initial influence window analysis for scaling
 */

import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { AU_TO_SCENE, config } from '../../config';
import { missionData } from '../../data/missions';
import { createMissionLineMaterial } from '../../materials/MissionLineMaterial';
import { TrajectoryLoader } from '../../services/TrajectoryLoader';
import { type Vector3Like, vDistSq } from '../../utils/vectorUtils';
// import { getInfluenceWindows } from './scaling';
import { missionLines } from './state';
import {
  createSmoothPath,
  densifyMissionPoints,
  generateBakedTrajectory,
  getAbsoluteMissionWaypointPosition,
  getExitVector,
  getMissionPointType,
} from './trajectory';
import { updateMissionTrajectories } from './updates';

// Global resolution for Line2 materials
const resolution = new THREE.Vector2(
  typeof window !== 'undefined' ? window.innerWidth : 1280,
  typeof window !== 'undefined' ? window.innerHeight : 720
);

/**
 * Updates the resolution for mission line materials.
 * Should be called on window resize.
 * @param width - New window width
 * @param height - New window height
 */
export function resizeMissionVisuals(width: number, height: number): void {
  resolution.set(width, height);
}

// Missions that are orbit-only (no trajectory line)
const ORBIT_ONLY_MISSIONS = new Set(['teslaRoadster']);

let missionHostScene: THREE.Object3D | null = null;
let bakingConfigPromise: Promise<{ defaultAngle: number; exceptions: Record<string, number> }> | null =
  null;
const inFlightMissionLoads = new Map<string, Promise<Line2 | null>>();

function getBakingConfig(): Promise<{ defaultAngle: number; exceptions: Record<string, number> }> {
  if (!bakingConfigPromise) {
    bakingConfigPromise = fetch('data/missions/baking_config.json')
      .then((resp) => (resp.ok ? resp.json() : { defaultAngle: 1.0, exceptions: {} }))
      .catch(() => ({ defaultAngle: 1.0, exceptions: {} }));
  }
  return bakingConfigPromise;
}

/**
 * Lazily loads, bakes, and mounts a single mission trajectory Line2 on first activation.
 * Eliminates ~1.8 MB of boot binary downloads & 140k+ unused spline vertices when missions are off.
 */
export async function ensureMissionLoaded(missionId: string): Promise<Line2 | null> {
  if (ORBIT_ONLY_MISSIONS.has(missionId)) return null;
  if (missionLines[missionId]) return missionLines[missionId];
  const existing = inFlightMissionLoads.get(missionId);
  if (existing) return existing;

  const scene = missionHostScene;
  const mission = missionData.find((m) => m.id === missionId);
  if (!scene || !mission) return null;

  const task = (async (): Promise<Line2 | null> => {
    const bakingConfig = await getBakingConfig();
    const binaryData = await TrajectoryLoader.load(mission.id);
    let smoothPoints: Array<{ pos: Vector3Like; date: number; v?: Vector3Like }> | undefined;
    let angleLimit: number | undefined;

    if (binaryData) {
      const isStride7 =
        binaryData.length > 0 && binaryData.length % 7 === 0 && Math.abs(binaryData[4]) < 1000;
      if (isStride7) {
        angleLimit = bakingConfig.exceptions[mission.id] || bakingConfig.defaultAngle;
        smoothPoints = generateBakedTrajectory(binaryData, angleLimit);
      } else {
        console.warn(
          `Mission ${mission.id} has invalid binary data format (not Stride 7). Ignoring.`
        );
      }
    }

    if (!smoothPoints) {
      const calculatedWaypoints = mission.waypoints.map((wp) => {
        const pos = getAbsoluteMissionWaypointPosition(wp);
        const type = getMissionPointType(wp);
        return {
          pos,
          date: new Date(wp.date).getTime(),
          type,
          dist: wp.dist,
        };
      });

      const finalPoints = [];
      for (let i = 0; i < calculatedWaypoints.length; i++) {
        const wp = calculatedWaypoints[i];
        if (wp.pos) {
          finalPoints.push({ pos: wp.pos, date: wp.date });
        } else if (wp.type === 'exit') {
          if (mission.exit) {
            const exitVec = getExitVector(mission.exit.ra, mission.exit.dec);
            const pos = exitVec.multiplyScalar(wp.dist || 0);
            finalPoints.push({ pos, date: wp.date });
          } else {
            finalPoints.push({ pos: new THREE.Vector3(0, 0, 0), date: wp.date });
          }
        } else if (wp.type === 'interpolate') {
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
            const alpha = elapsedTime / totalTime;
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
      try {
        smoothPoints = createSmoothPath(densifiedPoints, 12000);
      } catch (e) {
        console.warn(`Failed to create path for mission ${mission.id}:`, e);
        return null;
      }
    }

    if (!smoothPoints || smoothPoints.length < 2) return null;

    if (!binaryData) {
      const filteredPoints = [smoothPoints[0]];
      for (let i = 1; i < smoothPoints.length; i++) {
        const last = filteredPoints[filteredPoints.length - 1];
        const current = smoothPoints[i];
        if (vDistSq(last.pos, current.pos) > 1e-10) {
          filteredPoints.push(current);
        }
      }
      if (filteredPoints.length < 2) return null;
      smoothPoints = filteredPoints;
    }

    const geometry = new LineGeometry();
    const pointCount = smoothPoints.length;
    const positions = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i++) {
      const p = smoothPoints[i];
      positions[i * 3] = p.pos.x * AU_TO_SCENE;
      positions[i * 3 + 1] = p.pos.y * AU_TO_SCENE;
      positions[i * 3 + 2] = p.pos.z * AU_TO_SCENE;
    }
    geometry.setPositions(positions);

    const material = createMissionLineMaterial({
      color: mission.color ?? 0xffffff,
      linewidth: 3,
      resolution,
    });

    const line = new Line2(geometry, material);
    line.computeLineDistances();
    line.matrixAutoUpdate = false;
    line.position.set(0, 0, 0);
    line.updateMatrix();
    line.updateMatrixWorld(true);

    const startTime = smoothPoints[0].date;
    const endTime = smoothPoints[smoothPoints.length - 1].date;
    const duration = endTime - startTime;

    line.userData.id = mission.id;
    line.userData.startTime = startTime;
    line.userData.duration = duration;
    line.visible = Boolean(config.showMissions[mission.id as keyof typeof config.showMissions]);
    line.userData.hasBinaryData = !!binaryData;
    line.frustumCulled = false;

    line.name = `Trajectory: ${mission.name}`;
    line.userData.missionName = mission.name;
    line.userData.pointCount = smoothPoints.length;
    line.userData.bakingAngle = angleLimit;
    line.userData.originalPointCount = binaryData
      ? binaryData.length / (binaryData.length % 7 === 0 ? 7 : 4)
      : smoothPoints.length;
    line.userData.dateRange = `${new Date(startTime).toISOString()} to ${new Date(endTime).toISOString()}`;

    line.userData.trajectoryData = smoothPoints.map((p) => ({
      pos: { x: p.pos.x * AU_TO_SCENE, y: p.pos.y * AU_TO_SCENE, z: p.pos.z * AU_TO_SCENE },
      date: p.date,
      v: p.v
        ? { x: p.v.x * AU_TO_SCENE, y: p.v.y * AU_TO_SCENE, z: p.v.z * AU_TO_SCENE }
        : undefined,
    }));

    line.userData.localOrigin = new THREE.Vector3(0, 0, 0);

    const kumulativeDistances: number[] = [0];
    let totalDist = 0;
    for (let i = 0; i < pointCount - 1; i++) {
      const p1 = smoothPoints[i].pos;
      const p2 = smoothPoints[i + 1].pos;
      const dist = Math.sqrt(
        ((p2.x - p1.x) * AU_TO_SCENE) ** 2 +
          ((p2.y - p1.y) * AU_TO_SCENE) ** 2 +
          ((p2.z - p1.z) * AU_TO_SCENE) ** 2
      );
      totalDist += dist;
      kumulativeDistances.push(totalDist);
    }
    line.userData.cumulativeDistances = kumulativeDistances;
    line.userData.totalLength = totalDist;

    const runtimeWaypoints = mission.waypoints
      .map((wp) => {
        const pos = getAbsoluteMissionWaypointPosition(wp);
        const v = wp.v ? wp.v.clone().multiplyScalar(AU_TO_SCENE) : undefined;
        return {
          pos,
          date: new Date(wp.date).getTime(),
          v,
        };
      })
      .sort((a, b) => a.date - b.date);
    line.userData.runtimeWaypoints = runtimeWaypoints;

    scene.add(line);
    missionLines[mission.id] = line;
    updateMissionTrajectories(scene as THREE.Scene, true);
    return line;
  })().finally(() => {
    inFlightMissionLoads.delete(missionId);
  });

  inFlightMissionLoads.set(missionId, task);
  return task;
}

/** Triggers lazy loading for every mission currently toggled visible in `config.showMissions`. */
export function ensureVisibleMissionsLoaded(): void {
  if (!missionHostScene) return;
  for (const mission of missionData) {
    if (ORBIT_ONLY_MISSIONS.has(mission.id)) continue;
    if (config.showMissions[mission.id as keyof typeof config.showMissions] && !missionLines[mission.id]) {
      void ensureMissionLoaded(mission.id);
    }
  }
}

/**
 * Registers the mission container group and loads only missions initially marked visible.
 * Remaining missions load lazily on demand when enabled by the user, Tours, or Share Links.
 */
export async function initializeMissions(scene: THREE.Object3D): Promise<Record<string, Line2>> {
  missionHostScene = scene;
  const initialLoads: Array<Promise<Line2 | null>> = [];
  for (const mission of missionData) {
    if (ORBIT_ONLY_MISSIONS.has(mission.id)) continue;
    if (config.showMissions[mission.id as keyof typeof config.showMissions]) {
      initialLoads.push(ensureMissionLoaded(mission.id));
    }
  }
  if (initialLoads.length > 0) {
    await Promise.all(initialLoads);
    updateMissionTrajectories(scene as THREE.Scene, true);
  }
  return missionLines;
}
