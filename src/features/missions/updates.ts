/**
 * @file updates.ts
 * @description Runtime updates and coordinate system handling for mission trajectories.
 *
 * This module handles:
 * - Mission visibility toggle based on config
 * - Coordinate system recalculation (Heliocentric, Geocentric, etc.)
 * - Per-frame visual uniform updates
 * - Local rebasing for floating-point precision
 */

import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { Line2MaterialCompat as LineMaterial } from '../../materials/tsl/line2Nodes';
import type { SimulationControl } from '../../api/SimulationControl';
import { AU_TO_SCENE, config } from '../../config';
import { missionData } from '../../data/missions';
import { type Vector3Like, vDistSq, vSub } from '../../utils/vectorUtils';
import { ensureVisibleMissionsLoaded } from './geometry';
import { getProbeWorldState } from './probes';
import { missionLines } from './state';
import {
  createSmoothPath,
  getAbsoluteMissionWaypointPosition,
  getBodyPosition,
  getExitVector,
  getMissionPointType,
} from './trajectory';

let lastCoordinateSystem: string | null = null;

// Reusable scratch objects for zero-allocation per-frame mission trajectory updates
const _resolutionVec = new THREE.Vector2();
const _rotMatrix = new THREE.Matrix4();
const _fallbackEuler = new THREE.Euler();
const _fallbackQuat = new THREE.Quaternion();
const _corrVec = new THREE.Vector3();
const _virtualCamFallback = new THREE.Vector3();
const _probeProjVec = new THREE.Vector4();

// Logarithmic fractional offsets inside the bracketing trajectory segment used when zoomed close
// to a probe. Keeps segments crossing the camera plane very short (preventing Float32 clipping
// drift) while forming a buttery-smooth Hermite curve right through the spacecraft center.
const CLOSE_SPLICE_OFFSETS = [
  -0.25, -0.08, -0.02, -0.004, -0.0005, -0.00005, 0, 0.00005, 0.0005, 0.004, 0.02, 0.08, 0.25,
];

/**
 * Helper: write an array of camera-relative vertices (Float64 -> Float32) into a Line2 geometry
 * in-place when segment count matches, avoiding per-frame GPU buffer reallocations.
 */
function writeLinePositionsFast(
  line: Line2,
  verts: Float32Array,
  vertCount: number
): void {
  const segCount = vertCount - 1;
  if (segCount < 1) return;

  const instStart = line.geometry.getAttribute('instanceStart') as
    | THREE.InterleavedBufferAttribute
    | undefined;
  const interleaved = instStart?.data;

  if (interleaved && interleaved.stride === 6 && interleaved.count === segCount) {
    const arr = interleaved.array as Float32Array;
    for (let i = 0; i < segCount; i++) {
      const v0 = i * 3;
      const v1 = v0 + 3;
      const dst = i * 6;
      arr[dst] = verts[v0];
      arr[dst + 1] = verts[v0 + 1];
      arr[dst + 2] = verts[v0 + 2];
      arr[dst + 3] = verts[v1];
      arr[dst + 4] = verts[v1 + 1];
      arr[dst + 5] = verts[v1 + 2];
    }
    interleaved.needsUpdate = true;
  } else {
    line.geometry.setPositions(verts.subarray(0, vertCount * 3));
  }
}

/**
 * Update mission visibility based on config.
 * Called when showMissions config values change.
 */
export function updateMissions(): void {
  ensureVisibleMissionsLoaded();
  Object.keys(missionLines).forEach((id) => {
    const key = id as keyof typeof config.showMissions;
    if (missionLines[id]) {
      missionLines[id].visible = config.showMissions[key];
    }
  });
}

// Extend window interface for global functions
declare global {
  interface Window {
    updateMissions?: () => void;
    _suppressMissionErrors?: boolean;
    _debugCounter?: number;
    SimulationControl?: SimulationControl;
  }
}

// Register global update function
if (typeof window !== 'undefined') {
  window.updateMissions = updateMissions;
}

/**
 * Updates mission trajectories when the coordinate system changes.
 * Recalculates all waypoints relative to the new center (e.g., Earth for Geocentric).
 * @param _scene - The scene (unused, but kept for consistency)
 * @param forceUpdate - If true, recalculate even if system hasn't changed
 */
export function updateMissionTrajectories(_scene: THREE.Scene, forceUpdate: boolean = false): void {
  // Visual Trajectories must ALWAYS be Heliocentric to align with the Planets in the UniverseGroup.
  // The UniverseGroup itself is moved to simulate Geocentric/Other views.
  // const currentSystem = 'Heliocentric'; // Unused

  // Check if we need to run (checking global config just for "change" detection is risky if we ignore it).
  // But if we force Heliocentric, we only need to run ONCE (or on data load).
  // AND we need to run if `forceUpdate` is true (rebase).
  // The old logic cached `lastCoordinateSystem`. If we hardcode 'Heliocentric', `lastCoordinateSystem` check might fail.

  // if (lastCoordinateSystem === config.coordinateSystem && !forceUpdate) ...
  // We can just proceed. Recalculating Heliocentric -> Heliocentric is fine/fast enough if lazy?

  // Actually, let's keep the check but use the real config for 'change detection',
  // but use 'Heliocentric' for the math.
  // Wait, if user switches to Geocentric, we do NOT want to update the geometry (it stays Helio).
  // So we should return immediately if not forceUpdate?

  // But `updateMissionTrajectories` is CALLED when coordinate system changes.
  // If we want checking 'Geocentric' to NOT change geometry, we just do nothing?

  // Correct behavior:
  // 1. Geometry is ALWAYS Heliocentric.
  // 2. We only update if `forceUpdate` (Rebase) or Data Loaded.
  // 3. Changing `config.coordinateSystem` should NOT trigger geometry rebuild.

  // Geometry is always Heliocentric; once initialized, coordinate-system switches never need a full rebuild.
  if (!forceUpdate && lastCoordinateSystem !== null) {
    lastCoordinateSystem = config.coordinateSystem;
    return;
  }

  lastCoordinateSystem = config.coordinateSystem;
  // Proceed with 'Heliocentric' math.

  missionData.forEach((mission) => {
    const line = missionLines[mission.id];
    if (!line) return;

    // --- CHECK FOR BINARY DATA ---
    if (line.userData.hasBinaryData && line.userData.trajectoryData) {
      const smoothPoints: { pos: THREE.Vector3; date: number }[] = [];

      // Helper to get correction vector in SCENE units
      const getCorrection = (_time: number) => {
        // Force Heliocentric: Correction is always ZERO.
        return new THREE.Vector3(0, 0, 0);
      };

      const trajData = line.userData.trajectoryData as { pos: Vector3Like; date: number }[];

      if (trajData) {
        // Rebase all points with Point-Based Correction
        // Simple logic: Iterating 1:1 with loaded trajectory
        for (let i = 0; i < trajData.length; i++) {
          const p = trajData[i];
          const correction = getCorrection(p.date);

          // Use raw Heliocentric position for scaling check (matches JSON data)
          const helioPos = p.pos;

          // Now convert to Local Coordinate System (e.g. Earth Centered)
          // vSub returns a plain object. We convert to THREE.Vector3 for the geometry generation loop.
          // Note: 'correction' is a THREE.Vector3, which is compatible with Vector3Like for vSub.
          const finalPosLike = vSub(helioPos, correction);
          const finalPos = new THREE.Vector3(finalPosLike.x, finalPosLike.y, finalPosLike.z);

          smoothPoints.push({ pos: finalPos, date: p.date });
        }
      }

      // Store corrected trajectory for probe interpolation (Legacy name kept for compatibility, now just coordinate-corrected)
      line.userData.correctedTrajectory = smoothPoints;

      // Update Geometry
      const newGeometry = new LineGeometry();

      // First pass: Count valid points to allocate buffer
      // (We filter dense points, so we can't know exact size upfront without a loop or over-allocating)
      // Over-allocating is safer/faster than push. Let's allocate max size and slice?
      // Actually, standard array push for filtering is fine if we convert to Float32Array at the end suitable for setPositions.
      // But user wanted NO intermediate number[]...
      // Let's use two passes or a growable approach?
      // Or just map 1:1 and filter implicit?
      // The filter `p.pos.distanceToSquared(lastPos) < 0.0025` reduces point count.

      // Let's stick to a temporary array of discrete numbers for the filter logic,
      // BUT strictly convert to Float32Array before setPositions.
      // Wait, the user wants NO number[] intermediate if possible.
      // "Ensure the relative positions are calculated as Float64 and then stored in a Float32Array (not Int32)."

      // Let's use a pre-allocated Float32Array of max size (smoothPoints.length * 3)
      // and keep a cursor.

      const maxFloats = smoothPoints.length * 3;
      const tempPositions = new Float32Array(maxFloats);
      let floatIndex = 0;
      let lastPos: THREE.Vector3 | null = null;

      // NOTE: Use raw heliocentric coordinates.
      // The scene hierarchy (universeGroup/missionGroup transforms) handles rebasing.
      // Adding globalOffset here would cause double-transformation.

      smoothPoints.forEach((p) => {
        // Filter out dense points
        if (lastPos && p.pos.distanceToSquared(lastPos) < 0.0025) return;

        tempPositions[floatIndex++] = p.pos.x;
        tempPositions[floatIndex++] = p.pos.y;
        tempPositions[floatIndex++] = p.pos.z;

        lastPos = p.pos;
      });

      if (floatIndex < 18) return; // Need at least 6 points (6 * 3 = 18 floats)

      // Slice exact size
      const positions = tempPositions.subarray(0, floatIndex);

      newGeometry.setPositions(positions);
      line.geometry.dispose();
      line.geometry = newGeometry;

      // Update stored data for gradient/length calculations
      line.computeLineDistances();

      // Calculate new total length
      let newTotalLen = 0;
      // We can use the geometry's line distances if available,
      // but easier to sum purely based on the positions we just pushed
      for (let i = 0; i < positions.length / 3 - 1; i++) {
        const i3 = i * 3;
        const j3 = (i + 1) * 3;
        const dx = positions[j3] - positions[i3];
        const dy = positions[j3 + 1] - positions[i3 + 1];
        const dz = positions[j3 + 2] - positions[i3 + 2];
        newTotalLen += Math.sqrt(dx * dx + dy * dy + dz * dz);
      }

      // Calculate cumulative distances for the new geometry
      const cumDist = [0];
      let currentLen = 0;
      // Iteration is simpler: loop through points
      const numPoints = positions.length / 3;
      for (let i = 0; i < numPoints - 1; i++) {
        const i3 = i * 3;
        const j3 = (i + 1) * 3;
        const dx = positions[j3] - positions[i3];
        const dy = positions[j3 + 1] - positions[i3 + 1];
        const dz = positions[j3 + 2] - positions[i3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        currentLen += dist;
        cumDist.push(currentLen);
      }
      line.userData.cumulativeDistances = cumDist;

      line.userData.totalLength = newTotalLen;
      if (line.material instanceof LineMaterial && line.material.uniforms.uTotalLength) {
        line.material.uniforms.uTotalLength.value = newTotalLen;
      }

      // Note: trajectoryData positions remain in original heliocentric coordinates
      // updateMissionVisuals applies globalOffset when updating geometry each frame

      if (newGeometry.computeBoundingSphere) {
        newGeometry.computeBoundingSphere();
      }

      line.frustumCulled = false;
      line.updateMatrix();
      line.updateMatrixWorld(true);

      return;
    }

    // --- FALLBACK: Non-binary data path ---
    const calculatedWaypoints = mission.waypoints.map((wp) => {
      let pos = new THREE.Vector3();
      // const time = new Date(wp.date); // Unused

      pos = getAbsoluteMissionWaypointPosition(wp);

      // Handle Exit Points
      if (wp.dist && mission.exit && !wp.body && !wp.customBody && !wp.pos) {
        const exitVec = getExitVector(mission.exit.ra, mission.exit.dec);
        pos = exitVec.multiplyScalar(wp.dist);
        if (wp.offset) {
          const offsetVec = new THREE.Vector3(wp.offset.x || 0, wp.offset.y || 0, wp.offset.z || 0);
          pos.add(offsetVec);
        }
      }

      // Apply Coordinate System Correction
      // Since currentSystem is forced to 'Heliocentric' above, this block is effectively disabled.
      // We keep the structure simple or just remove it.

      // if (currentSystem === 'Geocentric' || currentSystem === 'Tychonic') { ... }
      // Removed to resolve lint errors and enforce Heliocentric geometry.
      // pos.sub(correction); // No-op

      return {
        pos,
        date: new Date(wp.date).getTime(),
        type: getMissionPointType(wp),
        dist: wp.dist,
      };
    });

    // Second pass to resolve 'interpolate'
    const finalPoints: { pos: THREE.Vector3; date: number }[] = [];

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

    // Densify and smooth
    // createSmoothPath returns { pos: Vector3Like, date: number }[]
    let smoothPoints: Array<{ pos: Vector3Like; date: number }> | undefined;
    try {
      // createSmoothPath now accepts Vector3Like, and finalPoints are THREE.Vector3 (compatible)
      smoothPoints = createSmoothPath(finalPoints, 12000);
    } catch (e) {
      console.warn(`Failed to update path for mission ${mission.id}:`, e);
      return;
    }

    if (!smoothPoints || smoothPoints.length < 2) {
      return;
    }

    // Filter degenerate points
    const filteredPoints = [smoothPoints[0]];
    for (let i = 1; i < smoothPoints.length; i++) {
      const last = filteredPoints[filteredPoints.length - 1];
      const current = smoothPoints[i];
      // Use vDistSq for Vector3Like
      if (vDistSq(last.pos, current.pos) > 1e-6) {
        filteredPoints.push(current);
      }
    }
    if (filteredPoints.length < 2) return;
    smoothPoints = filteredPoints;

    // Update Line2 Geometry
    const geometry = line.geometry;
    const positions: number[] = [];
    smoothPoints.forEach((p) => {
      // Manual scaling: p.pos is Vector3Like
      const x = p.pos.x * AU_TO_SCENE;
      const y = p.pos.y * AU_TO_SCENE;
      const z = p.pos.z * AU_TO_SCENE;
      positions.push(x, y, z);
    });

    geometry.setPositions(positions);
    line.computeLineDistances();

    // Update stored data
    // Scale and convert to Vector3Like for storage (matching binary path)
    line.userData.trajectoryData = smoothPoints.map((p) => ({
      pos: { x: p.pos.x * AU_TO_SCENE, y: p.pos.y * AU_TO_SCENE, z: p.pos.z * AU_TO_SCENE },
      date: p.date,
    }));

    // Note: trajectoryData already contains positions, no need for separate originalPoints

    geometry.computeBoundingSphere();
    line.userData.localOrigin.set(0, 0, 0);
    line.position.set(0, 0, 0);
    line.userData.totalLength = null;
  });
}

/**
 * Updates visual uniforms for mission lines based on current simulation time.
 * Also handles continuous centering (Local Rebase) to prevent floating point jitter.
 * Should be called every frame.
 * @param currentSimTime - Current simulation time in milliseconds
 */
export function updateMissionVisuals(currentSimTime: number, camera?: THREE.Camera): void {
  try {
    const lines = Object.values(missionLines);
    if (lines.length === 0) return;

    _resolutionVec.set(window.innerWidth, window.innerHeight);

    // --- Continuous Centering (Local Rebase) ---
    const missionGroup = (lines[0] as Line2).parent;
    if (!missionGroup || !missionGroup.parent) return;

    const universeGroup = missionGroup.parent;
    const virtualCameraPos = _virtualCamFallback.copy(universeGroup.position).negate();

    // Check for rebase (threshold 5000 = 100 AU)
    if (missionGroup.position.distanceTo(virtualCameraPos) > 5000.0) {
      missionGroup.position.copy(virtualCameraPos);

      if (missionGroup.userData.rebaseCount === undefined) missionGroup.userData.rebaseCount = 0;
      missionGroup.userData.rebaseCount++;

      // Trigger full recalculation
      const parentScene = missionGroup.parent;
      if (parentScene) {
        updateMissionTrajectories(parentScene as THREE.Scene, true);
      }
    }

    // --- Unified World Transform (matches updateCoordinateSystem + getProbeWorldState 100%) ---
    // MissionLineMaterial bypasses modelViewMatrix (uses uViewRotationMatrix only), so we must
    // apply BOTH the active coordinate-system origin offset AND universeGroup.rotation (-23.44°
    // Ecliptic tilt) in Float64 before subtracting virtualCameraPos!
    const simCtrl = window.SimulationControl;
    let virtualCameraX = 0;
    let virtualCameraY = 0;
    let virtualCameraZ = 0;

    if (simCtrl?.controls?.getVirtualPosition) {
      const vPos = simCtrl.controls.getVirtualPosition();
      virtualCameraX = vPos.x;
      virtualCameraY = vPos.y;
      virtualCameraZ = vPos.z;
    } else {
      virtualCameraX = -universeGroup.position.x;
      virtualCameraY = -universeGroup.position.y;
      virtualCameraZ = -universeGroup.position.z;
    }

    // 1. Coordinate-system center offset in Heliocentric scene units (identical to coordinates.ts & state.ts)
    _corrVec.set(0, 0, 0);
    const coordSys = config.coordinateSystem;
    if (coordSys === 'Geocentric' || coordSys === 'Tychonic') {
      const earthPlanet = simCtrl?.planets?.find((p) => p.data.name === 'Earth');
      if (earthPlanet) {
        _corrVec.copy(earthPlanet.mesh.position);
      } else {
        const ep = getBodyPosition('Earth', new Date(currentSimTime));
        _corrVec.set(ep.x * AU_TO_SCENE, ep.y * AU_TO_SCENE, ep.z * AU_TO_SCENE);
      }
    } else if (coordSys === 'Barycentric') {
      const ssb = Astronomy.HelioVector(Astronomy.Body.SSB, new Date(currentSimTime));
      _corrVec.set(ssb.x * AU_TO_SCENE, ssb.z * AU_TO_SCENE, -ssb.y * AU_TO_SCENE);
    }
    const corrX = _corrVec.x;
    const corrY = _corrVec.y;
    const corrZ = _corrVec.z;

    // 2. Reference-plane rotation (universeGroup.quaternion, e.g. -23.44° around X in Ecliptic mode)
    const uq = simCtrl?.universeGroup?.quaternion ?? universeGroup.quaternion;
    if (uq) {
      _rotMatrix.makeRotationFromQuaternion(uq);
    } else if (config.referencePlane === 'Ecliptic') {
      _fallbackEuler.set(THREE.MathUtils.degToRad(-23.44), 0, 0);
      _fallbackQuat.setFromEuler(_fallbackEuler);
      _rotMatrix.makeRotationFromQuaternion(_fallbackQuat);
    } else {
      _rotMatrix.identity();
    }
    const me = _rotMatrix.elements;
    const m00 = me[0],
      m10 = me[1],
      m20 = me[2];
    const m01 = me[4],
      m11 = me[5],
      m21 = me[6];
    const m02 = me[8],
      m12 = me[9],
      m22 = me[10];

    // Precompute fresh pure view-rotation matrix once per frame for all visible mission lines
    let viewRotMatrix: THREE.Matrix4 | null = null;
    if (camera) {
      camera.updateMatrixWorld(true);
      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      viewRotMatrix = camera.matrixWorldInverse.clone();
      viewRotMatrix.elements[12] = 0;
      viewRotMatrix.elements[13] = 0;
      viewRotMatrix.elements[14] = 0;
    }

    // Material Resolution & Uniforms Update
    lines.forEach((line) => {
      const mat = line.material as LineMaterial;
      if (mat.resolution) {
        mat.resolution.copy(_resolutionVec);
      }

      if (!line.visible) return;

      const trajData = line.userData.trajectoryData as { pos: Vector3Like; date: number }[];
      if (camera && trajData && trajData.length >= 2) {
        const missionId = line.userData.id as string;
        const n = trajData.length;

        // Check if we should splice the exact live Hermite probe position (and local micro-curve
        // when zoomed in close) into the bracketing segment so the trajectory passes dead-center
        // through the 3D probe with zero chord sagitta error, and compute the exact Past/Future split!
        let spliceAfterIdx = -1;
        const splicePoints: Array<{ x: number; y: number; z: number; isProbe?: boolean }> = [];
        let probeCamRelX = 0;
        let probeCamRelY = 0;
        let probeCamRelZ = 0;
        let hasLiveProbe = false;

        if (currentSimTime >= trajData[0].date && currentSimTime <= trajData[n - 1].date) {
          const liveProbe = getProbeWorldState(missionId, currentSimTime);
          if (liveProbe) {
            hasLiveProbe = true;
            // Binary search for largest index k with trajData[k].date <= currentSimTime
            let lo = 0;
            let hi = n - 2;
            while (lo <= hi) {
              const mid = (lo + hi) >> 1;
              if (trajData[mid].date <= currentSimTime) {
                spliceAfterIdx = mid;
                lo = mid + 1;
              } else {
                hi = mid - 1;
              }
            }

            if (spliceAfterIdx >= 0) {
              const t0 = trajData[spliceAfterIdx].date;
              const t1 = trajData[spliceAfterIdx + 1].date;
              const segDt = t1 - t0;

              const dxCam = liveProbe.position.x - virtualCameraX;
              const dyCam = liveProbe.position.y - virtualCameraY;
              const dzCam = liveProbe.position.z - virtualCameraZ;
              probeCamRelX = dxCam;
              probeCamRelY = dyCam;
              probeCamRelZ = dzCam;
              const camDistSq = dxCam * dxCam + dyCam * dyCam + dzCam * dzCam;

              // When zoomed within ~2 scene units (~0.04 AU) of the probe, add a smooth local
              // Hermite fan around currentSimTime so curved flybys bend smoothly right through the probe.
              if (camDistSq < 4.0 && segDt > 1000) {
                for (let s = 0; s < CLOSE_SPLICE_OFFSETS.length; s++) {
                  const frac = CLOSE_SPLICE_OFFSETS[s];
                  if (frac === 0) {
                    splicePoints.push({
                      x: dxCam,
                      y: dyCam,
                      z: dzCam,
                      isProbe: true,
                    });
                  } else {
                    const sampleT = currentSimTime + frac * segDt;
                    if (sampleT > t0 && sampleT < t1) {
                      const st = getProbeWorldState(missionId, sampleT);
                      if (st) {
                        splicePoints.push({
                          x: st.position.x - virtualCameraX,
                          y: st.position.y - virtualCameraY,
                          z: st.position.z - virtualCameraZ,
                        });
                      }
                    }
                  }
                }
              } else {
                // Far view: pin the exact live probe position on the line
                splicePoints.push({ x: dxCam, y: dyCam, z: dzCam, isProbe: true });
              }
            }
          }
        }

        const totalVerts = n + splicePoints.length;
        let scratchBuf = line.userData._posScratch as Float32Array | undefined;
        if (!scratchBuf || scratchBuf.length < totalVerts * 3) {
          scratchBuf = new Float32Array((totalVerts + 16) * 3);
          line.userData._posScratch = scratchBuf;
        }

        let outIdx = 0;
        let lastWrittenX = Number.NaN;
        let lastWrittenY = Number.NaN;
        let lastWrittenZ = Number.NaN;
        let probeVertIndex = -1;

        const pushVert = (x: number, y: number, z: number, isProbe = false) => {
          // Avoid degenerate zero-length Line2 segments (which can cause NaN normals in LineMaterial)
          if (
            outIdx > 0 &&
            Math.abs(x - lastWrittenX) < 1e-12 &&
            Math.abs(y - lastWrittenY) < 1e-12 &&
            Math.abs(z - lastWrittenZ) < 1e-12
          ) {
            if (isProbe) probeVertIndex = outIdx / 3 - 1;
            return;
          }
          if (isProbe) probeVertIndex = outIdx / 3;
          scratchBuf[outIdx++] = x;
          scratchBuf[outIdx++] = y;
          scratchBuf[outIdx++] = z;
          lastWrittenX = x;
          lastWrittenY = y;
          lastWrittenZ = z;
        };

        for (let i = 0; i < n; i++) {
          const p = trajData[i].pos;
          const lx = p.x - corrX;
          const ly = p.y - corrY;
          const lz = p.z - corrZ;
          // Apply universeGroup rotation in Float64, then rebase relative to camera in Float64
          pushVert(
            m00 * lx + m01 * ly + m02 * lz - virtualCameraX,
            m10 * lx + m11 * ly + m12 * lz - virtualCameraY,
            m20 * lx + m21 * ly + m22 * lz - virtualCameraZ
          );

          if (i === spliceAfterIdx && splicePoints.length > 0) {
            for (let s = 0; s < splicePoints.length; s++) {
              const sp = splicePoints[s];
              pushVert(sp.x, sp.y, sp.z, sp.isProbe);
            }
          }
        }

        writeLinePositionsFast(line, scratchBuf, outIdx / 3);

        // Update View Rotation Matrix (Rotation Only) & safe near-plane clip uniform
        if (mat.uniforms.uViewRotationMatrix && viewRotMatrix) {
          mat.uniforms.uViewRotationMatrix.value.copy(viewRotMatrix);
        }
        if (mat.uniforms.uNearClip && camera instanceof THREE.PerspectiveCamera) {
          mat.uniforms.uNearClip.value = -camera.near * 2.5;
        }
        // Update Past (solid) vs. Future (dotted) split index & screen-space anchor
        if (mat.uniforms.uProbeSegmentIndex) {
          if (currentSimTime < trajData[0].date) {
            mat.uniforms.uProbeSegmentIndex.value = 0;
          } else if (currentSimTime > trajData[n - 1].date) {
            mat.uniforms.uProbeSegmentIndex.value = 1e9;
          } else if (probeVertIndex >= 0) {
            mat.uniforms.uProbeSegmentIndex.value = probeVertIndex;
          } else {
            mat.uniforms.uProbeSegmentIndex.value = Math.max(0, spliceAfterIdx + 1);
          }
        }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (mat.uniforms.uDpr) {
          mat.uniforms.uDpr.value = dpr;
        }
        if (mat.uniforms.uProbeScreenPx && hasLiveProbe && viewRotMatrix) {
          _probeProjVec
            .set(probeCamRelX, probeCamRelY, probeCamRelZ, 1.0)
            .applyMatrix4(viewRotMatrix)
            .applyMatrix4(camera.projectionMatrix);
          if (_probeProjVec.w > 1e-12) {
            const ndcX = _probeProjVec.x / _probeProjVec.w;
            const ndcY = _probeProjVec.y / _probeProjVec.w;
            if (Math.abs(ndcX) < 4 && Math.abs(ndcY) < 4) {
              mat.uniforms.uProbeScreenPx.value.set(
                (ndcX * 0.5 + 0.5) * _resolutionVec.x * dpr,
                (ndcY * 0.5 + 0.5) * _resolutionVec.y * dpr
              );
            } else {
              mat.uniforms.uProbeScreenPx.value.set(0, 0);
            }
          } else {
            mat.uniforms.uProbeScreenPx.value.set(0, 0);
          }
        }
      }

      const startTime = line.userData.startTime;
      const duration = line.userData.duration;

      if (!line.userData.totalLength) {
        let dist = 0;
        const trajPts = line.userData.trajectoryData as { pos: Vector3Like }[];
        for (let i = 1; i < trajPts.length; i++) {
          const p1 = trajPts[i - 1].pos;
          const p2 = trajPts[i].pos;
          const dx = p2.x - p1.x,
            dy = p2.y - p1.y,
            dz = p2.z - p1.z;
          dist += Math.sqrt(dx * dx + dy * dy + dz * dz);
        }
        line.userData.totalLength = dist;

        if (mat.uniforms?.uTotalLength) {
          mat.uniforms.uTotalLength.value = dist;
        }
      }

      if (startTime !== undefined && duration > 0) {
        let relativeTime = (currentSimTime - startTime) / duration;
        relativeTime = Math.max(0, Math.min(1, relativeTime));

        if (mat.uniforms?.uCurrentTime) {
          // GEOMETRIC PROJECTION
          // Find closest point on the line relative to the probe (which is at local 0,0,0 relative to camera,
          // or at probe.position relative to camera).
          // Line positions are rebased to (Pos - Camera).
          // Camera World Pos is virtualCameraPos.
          // Probe World Pos is probe.position + virtualCameraPos (conceptually, if probe is scene child).
          // Wait, Probe is added to Scene. Probe.position IS relative to origin (camera).
          // Line vertices are pushed as (Pos - Camera).
          // So Line Vertex 0 = WorldPos0 - Camera.
          // Probe Position = WorldProbePos - Camera.
          // So both are in the same relative frame!
          // We can compare probe.position directly to line vertices.

          // Find the probe object
          const probeGroup = window._mainMissionScene?.getObjectByName(`probe_${line.userData.id}`);
          // The probe group contains the mesh. The group is positioned.

          if (probeGroup && line.userData.cumulativeDistances) {
            const probPos = probeGroup.position; // Local to scene (camera-relative)

            // Accessing attributes from LineGeometry is tricky.
            // Use userData.trajectoryData (which is original Helio).
            // But we need Rebased positions to match Probe (which is Rebased).
            // userData.trajectoryData is Helio.

            // Let's use the same rebasing logic!
            // Vertex[i] = trajData[i].pos - virtualCameraPos

            // Optimization: Start search from expected time index?
            // No, user wants geometric accuracy. Scale of trajectory is large.
            // Brute force nearest vertex search is O(N). N=1000-2000. Cheap.

            const trajData = line.userData.trajectoryData as { pos: Vector3Like }[];
            // Camera position for rebasing
            const simCtrl = window.SimulationControl;
            const camPos = simCtrl?.controls?.getVirtualPosition?.() || new THREE.Vector3(0, 0, 0);
            const cx = camPos.x;
            const cy = camPos.y;
            const cz = camPos.z;

            let minDistSq = Infinity;
            let closestIndex = 0;

            const px = probPos.x;
            const py = probPos.y;
            const pz = probPos.z;

            // Find closest vertex
            for (let i = 0; i < trajData.length; i++) {
              // Rebase vertex
              const vx = trajData[i].pos.x - cx;
              const vy = trajData[i].pos.y - cy;
              const vz = trajData[i].pos.z - cz;

              const dx = px - vx;
              const dy = py - vy;
              const dz = pz - vz;
              const dsq = dx * dx + dy * dy + dz * dz;

              if (dsq < minDistSq) {
                minDistSq = dsq;
                closestIndex = i;
              }
            }

            // Now project onto adjacent segments to find exact spot
            // Check k-1 and k (segment ending at k) vs k and k+1 (segment starting at k)
            const idx = closestIndex;
            const dists = line.userData.cumulativeDistances as number[];
            let finalDist = dists[idx]; // Default to vertex

            let minProjDist = minDistSq; // Initialize with vertex distance

            // Check Previous Segment
            if (idx > 0) {
              const v1 = trajData[idx - 1].pos;
              const v2 = trajData[idx].pos;
              const x1 = v1.x - cx,
                y1 = v1.y - cy,
                z1 = v1.z - cz;
              const x2 = v2.x - cx,
                y2 = v2.y - cy,
                z2 = v2.z - cz;
              const abx = x2 - x1,
                aby = y2 - y1,
                abz = z2 - z1;
              const apx = px - x1,
                apy = py - y1,
                apz = pz - z1;
              const ab2 = abx * abx + aby * aby + abz * abz;
              const t =
                ab2 > 1e-12
                  ? Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / ab2))
                  : 0;

              // Projected point
              const prx = x1 + t * abx,
                pry = y1 + t * aby,
                prz = z1 + t * abz;
              const dx = px - prx,
                dy = py - pry,
                dz = pz - prz;
              const distSq = dx * dx + dy * dy + dz * dz;

              if (distSq < minProjDist) {
                minProjDist = distSq;
                finalDist = dists[idx - 1] + t * Math.sqrt(ab2);
              }
            }

            // Check Next Segment
            if (idx < trajData.length - 1) {
              const v1 = trajData[idx].pos;
              const v2 = trajData[idx + 1].pos;
              const x1 = v1.x - cx,
                y1 = v1.y - cy,
                z1 = v1.z - cz;
              const x2 = v2.x - cx,
                y2 = v2.y - cy,
                z2 = v2.z - cz;
              const abx = x2 - x1,
                aby = y2 - y1,
                abz = z2 - z1;
              const apx = px - x1,
                apy = py - y1,
                apz = pz - z1;
              const ab2 = abx * abx + aby * aby + abz * abz;
              const t =
                ab2 > 1e-12
                  ? Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / ab2))
                  : 0;

              // Projected point
              const prx = x1 + t * abx,
                pry = y1 + t * aby,
                prz = z1 + t * abz;
              const dx = px - prx,
                dy = py - pry,
                dz = pz - prz;
              const distSq = dx * dx + dy * dy + dz * dz;

              if (distSq <= minProjDist) {
                // <= preferentially picks next segment if equal (vertex)
                minProjDist = distSq;
                finalDist = dists[idx] + t * Math.sqrt(ab2);
              }
            }

            if (line.userData.totalLength > 0) {
              mat.uniforms.uCurrentTime.value = finalDist / line.userData.totalLength;
            }
          } else {
            // Fallback to Time-Based
            mat.uniforms.uCurrentTime.value = relativeTime;
          }
        }
      }
    });
  } catch (e) {
    // Suppress spammy visual update errors
    if (!window._suppressMissionErrors) {
      console.warn('Mission update error:', e);
      window._suppressMissionErrors = true;
    }
  }
}
