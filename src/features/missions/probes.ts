/**
 * @file probes.ts
 * @description 3D probe model loading and positioning for space missions.
 *
 * This module handles:
 * - Loading GLTF/GLB probe models with DRACO compression
 * - Positioning probes along their trajectories based on simulation time
 * - Model caching for efficiency (shared with ModelPreview)
 * - Probe visibility management
 */

import * as THREE from 'three';
import { config } from '../../config';
import { missionData } from '../../data/missions';
import type { MissionData, PlanetWrapper } from '../../types';

// Extend window interface for mission scene reference
declare global {
  interface Window {
    _mainMissionScene?: THREE.Object3D;
  }
}

interface MissionSimulationControl {
  planets: PlanetWrapper[];
  camera?: THREE.Camera;
  universeGroup?: THREE.Group;
  controls?: {
    getVirtualPosition: () => THREE.Vector3;
  };
}

// Store probe groups by missionId
const missionProbes: Record<string, THREE.Object3D> = {};

// Reusable scratch vectors for zero-allocation per-frame probe updates
const _probeLookTarget = new THREE.Vector3();
const _teslaMeshWorldPos = new THREE.Vector3();
const _teslaSearchLocal = new THREE.Vector3();
const _teslaClosestLocal = new THREE.Vector3();
const _teslaP1 = new THREE.Vector3();
const _teslaP2 = new THREE.Vector3();
const _teslaSegDir = new THREE.Vector3();
const _teslaToProbe = new THREE.Vector3();
const _teslaPointOnSeg = new THREE.Vector3();
const _teslaResultWorld = new THREE.Vector3();

// Reference to missionLines - will be set by missionState module
let getMissionStateFunc:
  | ((
      missionId: string,
      date: Date | number,
      overrideSystem?: string
    ) => { position: THREE.Vector3; direction: THREE.Vector3 } | null)
  | null = null;

/**
 * Sets the getMissionState function reference (to avoid circular dependency).
 * @param fn - The getMissionState function from missionState module
 */
export function setGetMissionStateFunc(
  fn: (
    missionId: string,
    date: Date | number,
    overrideSystem?: string
  ) => { position: THREE.Vector3; direction: THREE.Vector3 } | null
): void {
  getMissionStateFunc = fn;
}

/**
 * Sets the scene reference for probe models.
 * @param scene - The main scene to add probes to
 */
export function setMissionProbeScene(scene: THREE.Object3D): void {
  window._mainMissionScene = scene;
}

/**
 * Loads a probe model for a mission (from cache or via GLTFLoader).
 * Uses the same cache as ModelPreview for efficiency.
 * @param missionId - The mission identifier
 * @param modelPath - Path to the GLTF/GLB model file
 */
// Loading state tracker to prevent race conditions
const loadingProbes: Record<string, boolean> = {};

/**
 * Loads a probe model for a mission (from cache or via GLTFLoader).
 * Uses the same cache as ModelPreview for efficiency.
 * @param missionId - The mission identifier
 * @param modelPath - Path to the GLTF/GLB model file
 */
async function loadMissionProbe(missionId: string, modelPath: string): Promise<void> {
  const mainScene = window._mainMissionScene;
  if (!mainScene || missionProbes[missionId] || loadingProbes[missionId]) return;

  loadingProbes[missionId] = true;

  // Dynamic import to avoid circular dependency
  const { ModelPreview } = await import('../../ui/components/ModelPreview');
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js');

  // Practical scale: 1.33e-9 scene units (~4m visual size)
  // 1 AU = 50 units. 1 unit = 3,000,000 km.
  // 4m = 0.004 km.
  // 0.004 / 3,000,000 = 1.333333e-9
  const PROBE_SCALE = 1.333333e-9;

  // Check cache first
  if (ModelPreview.modelCache.has(modelPath)) {
    const gltf = ModelPreview.modelCache.get(modelPath)!;
    const model = gltf.scene.clone();

    model.name = `probe_${missionId}`;
    model.scale.setScalar(PROBE_SCALE);

    // Make materials emissive so probe is visible in dark space
    model.traverse((node: THREE.Object3D) => {
      if ((node as THREE.Mesh).isMesh && (node as THREE.Mesh).material) {
        const material = (node as THREE.Mesh).material;
        if (Array.isArray(material)) {
          material.forEach((m) => {
            const stdMat = m as THREE.MeshStandardMaterial;
            if (stdMat.color) {
              stdMat.emissive = stdMat.color.clone();
              stdMat.emissiveIntensity = 0.5;
            }
          });
        } else {
          (material as THREE.MeshStandardMaterial).emissive =
            (material as THREE.MeshStandardMaterial).color?.clone() || new THREE.Color(1, 1, 1);
          (material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;
        }
      }
    });

    const probeGroup = new THREE.Group();
    probeGroup.add(model);
    mainScene.add(probeGroup);
    missionProbes[missionId] = probeGroup;
    loadingProbes[missionId] = false;
    return;
  }

  // Load if not cached (dispose DRACOLoader worker once settled to prevent Web Worker leaks)
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/draco/');
  dracoLoader.setDecoderConfig({ type: 'js' });
  loader.setDRACOLoader(dracoLoader);

  loader.load(
    modelPath,
    (gltf) => {
      dracoLoader.dispose();
      // Check if another load finished race (unlikely with flag but good practice)
      if (missionProbes[missionId]) {
        loadingProbes[missionId] = false;
        return;
      }

      // Cache it
      ModelPreview.modelCache.set(modelPath, gltf);

      const model = gltf.scene.clone();
      model.name = `probe_${missionId}`;
      model.scale.setScalar(PROBE_SCALE);

      // Clone materials on our probe instance before making emissive so cached ModelPreview scene stays unmodified
      model.traverse((node: THREE.Object3D) => {
        if ((node as THREE.Mesh).isMesh && (node as THREE.Mesh).material) {
          const mat = (node as THREE.Mesh).material;
          if (Array.isArray(mat)) {
            (node as THREE.Mesh).material = mat.map((m) => {
              const cloned = m.clone();
              if (
                cloned instanceof THREE.MeshStandardMaterial ||
                cloned instanceof THREE.MeshPhongMaterial
              ) {
                cloned.emissive = cloned.color?.clone() || new THREE.Color(1, 1, 1);
                cloned.emissiveIntensity = 0.5;
              }
              return cloned;
            });
          } else {
            const cloned = mat.clone();
            if (
              cloned instanceof THREE.MeshStandardMaterial ||
              cloned instanceof THREE.MeshPhongMaterial
            ) {
              cloned.emissive = cloned.color?.clone() || new THREE.Color(1, 1, 1);
              cloned.emissiveIntensity = 0.5;
            }
            (node as THREE.Mesh).material = cloned;
          }
        }
      });

      const probeGroup = new THREE.Group();
      probeGroup.add(model);
      mainScene.add(probeGroup);
      missionProbes[missionId] = probeGroup;
      loadingProbes[missionId] = false;
    },
    undefined,
    (error) => {
      dracoLoader.dispose();
      console.warn(`Failed to load probe model for ${missionId}:`, error);
      loadingProbes[missionId] = false;
    }
  );
}

/**
 * Updates all probe model positions based on current simulation time.
 * Should be called every frame from the animation loop.
 * @param currentDate - Current simulation date
 */
export function updateMissionProbes(currentDate: Date): void {
  const mainScene = window._mainMissionScene;
  if (!mainScene || !getMissionStateFunc) return;

  const time = currentDate.getTime();

  Object.keys(missionProbes).forEach((missionId) => {
    const probe = missionProbes[missionId];
    if (!probe) return;

    // Check if mission is visible
    if (!config.showMissions[missionId as keyof typeof config.showMissions]) {
      probe.visible = false;
      return;
    }

    // Get current position from getMissionState
    if (!getMissionStateFunc) return;
    const state = getMissionStateFunc(missionId, time, 'Heliocentric');

    if (state) {
      probe.visible = true;

      // PURE SUBTRACTION - No globalOffset, no group positions
      // Probe is direct Scene child (Identity Rule)
      // Use controls.getVirtualPosition() as single source of truth for camera world position
      const controls = (
        window as unknown as {
          SimulationControl: MissionSimulationControl;
        }
      ).SimulationControl?.controls;
      const cameraWorldPos = controls?.getVirtualPosition?.();

      if (cameraWorldPos) {
        // Pure subtraction: probe.position = helioPos - cameraWorldPos
        probe.position.subVectors(state.position, cameraWorldPos);
      } else {
        // Fallback if controls not available - use raw heliocentric
        probe.position.copy(state.position);
      }

      // Ensure no culling
      probe.frustumCulled = false;

      // Special handling for Tesla Roadster: snap to the orbit line
      // The orbit line is a 360-sample polygon. We find the closest point ON the orbit segments.
      if (missionId === 'teslaRoadster') {
        const simCtrl = (
          window as unknown as {
            SimulationControl: MissionSimulationControl;
          }
        ).SimulationControl;
        if (simCtrl?.planets) {
          const teslaPlanet = simCtrl.planets.find(
            (p: PlanetWrapper) => p.data.name === 'Tesla Roadster'
          );
          if (teslaPlanet?.orbitLine?.geometry) {
            const geom = teslaPlanet.orbitLine.geometry;
            const posAttr = geom.getAttribute('position');

            if (posAttr && posAttr.count > 2) {
              // Get the calculated Keplerian position from the mesh (already positioned by updatePlanets)
              teslaPlanet.mesh.getWorldPosition(_teslaMeshWorldPos);

              if (teslaPlanet.orbitLine.parent) {
                teslaPlanet.orbitLine.parent.updateMatrixWorld(true);
              }
              teslaPlanet.orbitLine.updateMatrixWorld(true);

              _teslaSearchLocal.copy(_teslaMeshWorldPos);
              teslaPlanet.orbitLine.worldToLocal(_teslaSearchLocal);

              // Find closest point ON the orbit line segments in Local Space (zero heap allocations)
              let minDistSq = Infinity;

              for (let i = 0; i < posAttr.count; i++) {
                const nextIdx = (i + 1) % posAttr.count;
                _teslaP1.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
                _teslaP2.set(posAttr.getX(nextIdx), posAttr.getY(nextIdx), posAttr.getZ(nextIdx));

                _teslaSegDir.subVectors(_teslaP2, _teslaP1);
                const segLen = _teslaSegDir.length();
                if (segLen < 1e-10) continue;
                _teslaSegDir.divideScalar(segLen);

                _teslaToProbe.subVectors(_teslaSearchLocal, _teslaP1);
                const t = Math.max(0, Math.min(segLen, _teslaToProbe.dot(_teslaSegDir)));

                _teslaPointOnSeg.copy(_teslaP1).addScaledVector(_teslaSegDir, t);
                const distSq = _teslaSearchLocal.distanceToSquared(_teslaPointOnSeg);

                if (distSq < minDistSq) {
                  minDistSq = distSq;
                  _teslaClosestLocal.copy(_teslaPointOnSeg);
                }
              }

              _teslaResultWorld.copy(_teslaClosestLocal);
              teslaPlanet.orbitLine.localToWorld(_teslaResultWorld);
              if (probe.parent) {
                probe.parent.worldToLocal(_teslaResultWorld);
              }
              probe.position.copy(_teslaResultWorld);
            }
          }
        }
      }

      // Orient probe along flight direction
      if (state.direction) {
        _probeLookTarget.copy(probe.position).add(state.direction);
        probe.lookAt(_probeLookTarget);
      }

      // Update local matrix AFTER position snapping & lookAt orientation are final
      probe.matrixAutoUpdate = false;
      probe.updateMatrix();
    } else {
      // Before launch or after mission end
      probe.visible = false;
    }
  });
}

/**
 * Ensures probes are loaded for all visible missions.
 * Called when mission visibility changes.
 */
export function syncMissionProbes(): void {
  missionData.forEach((mission: MissionData) => {
    if (
      config.showMissions[mission.id as keyof typeof config.showMissions] &&
      !missionProbes[mission.id] &&
      mission.modelPath
    ) {
      loadMissionProbe(mission.id, mission.modelPath);
    }
  });
}

/**
 * Returns a focus-compatible object for a probe.
 * @param missionId - The mission identifier
 * @returns Focus object with mesh, data, and type, or null if not found
 */
export function getProbeForFocus(missionId: string): {
  mesh: THREE.Object3D;
  data: { id: string; name: string; radius: number };
  type: 'probe';
} | null {
  const probe = missionProbes[missionId];
  if (!probe) return null;

  const mission = missionData.find((m: MissionData) => m.id === missionId);
  if (!mission) return null;

  return {
    mesh: probe,
    data: {
      id: missionId,
      name: mission.name,
      radius: 1.333333e-9, // Matches PROBE_SCALE (~4m)
    },

    type: 'probe',
  };
}

/**
 * Ensures a probe is loaded, returning a promise that resolves when ready.
 * @param missionId - The mission identifier
 * @returns True if probe is loaded successfully
 */
export async function ensureProbeLoaded(missionId: string): Promise<boolean> {
  // If already loaded
  if (missionProbes[missionId]) return true;

  const mission = missionData.find((m: MissionData) => m.id === missionId);
  if (!mission || !mission.modelPath) return false;

  // Enable and sync
  (config.showMissions as Record<string, boolean>)[missionId] = true;
  const win = window as unknown as { updateMissions?: () => void };
  if (win.updateMissions) win.updateMissions();

  // Wait for loading (poll with timeout)
  const maxWait = 5000;
  const interval = 100;
  let waited = 0;

  while (!missionProbes[missionId] && waited < maxWait) {
    await new Promise((r) => setTimeout(r, interval));
    waited += interval;
  }

  return !!missionProbes[missionId];
}
