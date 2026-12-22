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

import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AU_TO_SCENE, config } from '../../config';
import { missionData } from '../../data/missions';
import { TrajectoryLoader } from '../../services/TrajectoryLoader';
import type { MissionData, PlanetWrapper } from '../../types';
import { ModelPreview } from '../../ui/components/ModelPreview';
import { ensureMissionLoaded } from './geometry';
import { buildProceduralSpacecraft, isProceduralSpacecraftPath } from './proceduralSpacecraft';
import { getBodyPosition } from './trajectory';

/**
 * Unified normalized bounding radius for all 3D spacecraft models in scene units.
 * 1 AU = 50 units => 1 unit = 3,000,000 km.
 * 2.0e-9 units = 6m radius (~12m overall wingspan/diameter), safely inside
 * foregroundCamera near (1e-10 = 30cm) and matching focusMode framing.
 */
export const PROBE_RADIUS = 2.0e-9;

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

// Reusable scratch vectors & quaternions for zero-allocation per-frame probe updates
const _probeRotEuler = new THREE.Euler();
const _probeRotQuat = new THREE.Quaternion();
const _eclipticNorth = new THREE.Vector3();
const _targetWorldPos = new THREE.Vector3();
const _earthHelioPos = new THREE.Vector3();
const _corrHelioPos = new THREE.Vector3();
const _aimDir = new THREE.Vector3();
const _originZero = new THREE.Vector3(0, 0, 0);
const _lookUpFallback = new THREE.Vector3(1, 0, 0);
const _attitudeMatrix = new THREE.Matrix4();
const _qTarget = new THREE.Quaternion();
const _qSpin = new THREE.Quaternion();
const _tumbleEuler = new THREE.Euler();
const _zAxis = new THREE.Vector3(0, 0, 1);

const _teslaMeshWorldPos = new THREE.Vector3();
const _teslaSearchLocal = new THREE.Vector3();
const _teslaClosestLocal = new THREE.Vector3();
const _teslaP1 = new THREE.Vector3();
const _teslaP2 = new THREE.Vector3();
const _teslaSegDir = new THREE.Vector3();
const _teslaToProbe = new THREE.Vector3();
const _teslaPointOnSeg = new THREE.Vector3();
const _teslaResultWorld = new THREE.Vector3();

type AttitudeTarget = 'earth' | 'sun' | 'tumble';

interface ProbeAttitudeProfile {
  /** What the spacecraft's primary axis physically points toward in space */
  target: AttitudeTarget;
  /** Pre-computed quaternion rotating this GLB's local feature axis (HGA dish / TPS shield / nose) onto +Z */
  modelAlign: THREE.Quaternion;
  /** Spin-stabilization rate in RPM around the primary pointing axis (0 = 3-axis stabilized) */
  spinRpm: number;
}

const ALIGN_POS_Z = new THREE.Quaternion(); // identity (+Z -> +Z)
const ALIGN_NEG_Z = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI); // -Z -> +Z
const ALIGN_POS_Y = new THREE.Quaternion().setFromUnitVectors(
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, 0, 1)
); // +Y -> +Z (+90° around X)

/**
 * Scientifically accurate spacecraft attitude profiles & verified GLB local feature axes:
 * - Deep-space HGA probes point their High-Gain Antenna dish toward Earth (DSN communications)
 * - Parker Solar Probe permanently keeps its TPS carbon heat shield aimed directly at the Sun
 * - Spin-stabilized spacecraft (Pioneer 10/11, Galileo, Ulysses, Juno) rotate cleanly around their dish axis
 * - Tesla Roadster exhibits its measured ~4.75 min gentle multi-axis space tumble along its orbit
 */
const PROBE_ATTITUDE_PROFILES: Record<string, ProbeAttitudeProfile> = {
  voyager1: { target: 'earth', modelAlign: ALIGN_POS_Y, spinRpm: 0 },
  voyager2: { target: 'earth', modelAlign: ALIGN_POS_Y, spinRpm: 0 },
  cassini: { target: 'earth', modelAlign: ALIGN_POS_Y, spinRpm: 0 },
  ulysses: { target: 'earth', modelAlign: ALIGN_POS_Y, spinRpm: 5.0 },
  pioneer10: { target: 'earth', modelAlign: ALIGN_NEG_Z, spinRpm: 4.8 },
  pioneer11: { target: 'earth', modelAlign: ALIGN_NEG_Z, spinRpm: 4.8 },
  galileo: { target: 'earth', modelAlign: ALIGN_POS_Z, spinRpm: 3.15 },
  parkerSolarProbe: { target: 'sun', modelAlign: ALIGN_NEG_Z, spinRpm: 0 },
  rosetta: { target: 'sun', modelAlign: ALIGN_POS_Y, spinRpm: 0 },
  newHorizons: { target: 'earth', modelAlign: ALIGN_POS_Y, spinRpm: 0 },
  juno: { target: 'earth', modelAlign: ALIGN_POS_Y, spinRpm: 2.0 },
  teslaRoadster: { target: 'tumble', modelAlign: ALIGN_POS_Z, spinRpm: 0.21 },
};

const DEFAULT_ATTITUDE_PROFILE: ProbeAttitudeProfile = {
  target: 'earth',
  modelAlign: ALIGN_POS_Y,
  spinRpm: 0,
};

// Accumulated spacecraft spin/tumble clock (seconds) synced cleanly to simulationSpeed & pause
let probeSpinClockSec = 0;
let lastProbeSpinPerfMs = 0;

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
// Active load promises by missionId to prevent duplicate loads & allow instant awaiting
const loadingPromises: Record<string, Promise<void> | undefined> = {};

/**
 * Normalizes any spacecraft GLB/GLTF scene so that:
 * - Its bounding box is centered cleanly at (0, 0, 0)
 * - Its largest dimension equals `PROBE_RADIUS * 2` (~12m visual span) regardless of native GLB units
 *   (raw NASA GLBs span from 0.34 units for Voyager to 9,041 units for Galileo!)
 * - Materials are cloned so ModelPreview's cached scene stays unmodified, with subtle emissive fill
 *   that preserves diffuse textures in deep space
 * - Frustum culling is disabled on all child meshes (important at 1e-9 scene scale)
 */
function buildNormalizedProbeGroup(sourceScene: THREE.Object3D, missionId: string): THREE.Group {
  const model = sourceScene.clone(true);
  model.name = `probe_${missionId}`;

  // Measure unscaled native bounding box
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z);
  const normScale = maxDim > 1e-6 ? (PROBE_RADIUS * 2.0) / maxDim : PROBE_RADIUS;

  model.scale.setScalar(normScale);
  model.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);

  // Clone materials & add gentle texture-preserving emissive so probes stay crisp in outer space
  model.traverse((node: THREE.Object3D) => {
    node.frustumCulled = false;
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh && mesh.material) {
      const styleMat = (m: THREE.Material): THREE.Material => {
        const cloned = m.clone();
        if (
          cloned instanceof THREE.MeshStandardMaterial ||
          cloned instanceof THREE.MeshPhongMaterial
        ) {
          if (cloned.map && !cloned.emissiveMap) {
            cloned.emissiveMap = cloned.map;
            cloned.emissive = new THREE.Color(0xffffff);
            cloned.emissiveIntensity = 0.42;
          } else {
            cloned.emissive = cloned.color?.clone() || new THREE.Color(0xdde8ff);
            cloned.emissiveIntensity = 0.45;
          }
        }
        return cloned;
      };
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(styleMat)
        : styleMat(mesh.material);
    }
  });

  const probeGroup = new THREE.Group();
  probeGroup.name = `probeGroup_${missionId}`;
  probeGroup.frustumCulled = false;
  probeGroup.add(model);
  return probeGroup;
}

/**
 * Loads a probe model for a mission (from cache or via GLTFLoader).
 * Uses the same cache as ModelPreview for efficiency and deduplicates concurrent requests.
 * @param missionId - The mission identifier
 * @param modelPath - Path to the GLTF/GLB model file
 */
function loadMissionProbe(missionId: string, modelPath: string): Promise<void> {
  const mainScene = window._mainMissionScene;
  if (!mainScene || missionProbes[missionId]) return Promise.resolve();
  if (loadingPromises[missionId]) return loadingPromises[missionId];

  // Check cache first (synchronous)
  if (ModelPreview.modelCache.has(modelPath)) {
    const gltf = ModelPreview.modelCache.get(modelPath)!;
    const probeGroup = buildNormalizedProbeGroup(gltf.scene, missionId);
    mainScene.add(probeGroup);
    missionProbes[missionId] = probeGroup;
    return Promise.resolve();
  }

  // Synchronous procedural 3D spacecraft models (Apollo CSM/LM, Orion, Crew Dragon, Shuttle, Vostok)
  if (isProceduralSpacecraftPath(modelPath)) {
    const built = buildProceduralSpacecraft(modelPath);
    if (built) {
      ModelPreview.modelCache.set(modelPath, { scene: built });
      const probeGroup = buildNormalizedProbeGroup(built, missionId);
      mainScene.add(probeGroup);
      missionProbes[missionId] = probeGroup;
      return Promise.resolve();
    }
  }

  // Load if not cached (dispose DRACOLoader worker once settled to prevent Web Worker leaks)
  const promise = new Promise<void>((resolve) => {
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelPath,
      (gltf) => {
        dracoLoader.dispose();
        if (!missionProbes[missionId]) {
          ModelPreview.modelCache.set(modelPath, gltf);
          const probeGroup = buildNormalizedProbeGroup(gltf.scene, missionId);
          mainScene.add(probeGroup);
          missionProbes[missionId] = probeGroup;
        }
        delete loadingPromises[missionId];
        resolve();
      },
      undefined,
      (error) => {
        dracoLoader.dispose();
        console.warn(`Failed to load probe model for ${missionId}:`, error);
        delete loadingPromises[missionId];
        resolve();
      }
    );
  });

  loadingPromises[missionId] = promise;
  return promise;
}

/**
 * Single source of truth for a spacecraft probe's world/virtual position and direction,
 * applying BOTH the active coordinate system (Heliocentric/Geocentric/Barycentric/Tychonic)
 * AND the active reference plane rotation (`universeGroup.rotation`, e.g. -23.44° Ecliptic tilt).
 */
export function getProbeWorldState(
  missionId: string,
  date: Date | number
): { position: THREE.Vector3; direction: THREE.Vector3 } | null {
  if (!getMissionStateFunc) return null;
  const state = getMissionStateFunc(missionId, date);
  if (!state) return null;

  const simCtrl = (
    window as unknown as {
      SimulationControl?: MissionSimulationControl;
    }
  ).SimulationControl;

  const rot = simCtrl?.universeGroup?.rotation;
  if (rot) {
    state.position.applyEuler(rot);
    if (state.direction) {
      state.direction.applyEuler(rot).normalize();
    }
  } else if (config.referencePlane === 'Ecliptic') {
    _probeRotEuler.set(THREE.MathUtils.degToRad(-23.44), 0, 0);
    state.position.applyEuler(_probeRotEuler);
    if (state.direction) {
      state.direction.applyEuler(_probeRotEuler).normalize();
    }
  }

  return state;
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
  const simCtrl = (
    window as unknown as {
      SimulationControl?: MissionSimulationControl;
    }
  ).SimulationControl;

  // Advance spacecraft spin/tumble phase smoothly (real RPM at 1x, paused on stop, capped against strobing at 1e6x)
  const perfNow = performance.now();
  if (lastProbeSpinPerfMs > 0) {
    const dtSec = Math.min((perfNow - lastProbeSpinPerfMs) * 0.001, 0.1);
    const simSpeed = config.stop ? 0 : config.simulationSpeed;
    if (simSpeed !== 0) {
      const visualSpeed = Math.sign(simSpeed) * Math.min(Math.abs(simSpeed), 3.0);
      probeSpinClockSec += dtSec * visualSpeed;
    }
  }
  lastProbeSpinPerfMs = perfNow;

  // Precompute frame-shared Ecliptic rotation quaternion, Ecliptic North, and Sun/Earth world origins
  if (simCtrl?.universeGroup?.quaternion) {
    _probeRotQuat.copy(simCtrl.universeGroup.quaternion);
  } else if (config.referencePlane === 'Ecliptic') {
    _probeRotEuler.set(THREE.MathUtils.degToRad(-23.44), 0, 0);
    _probeRotQuat.setFromEuler(_probeRotEuler);
  } else {
    _probeRotQuat.identity();
  }
  _eclipticNorth.set(0, 1, 0).applyQuaternion(_probeRotQuat).normalize();

  // Compute heliocentric Earth & coordinate-system center offset once per frame
  const earthPlanet = simCtrl?.planets?.find((p: PlanetWrapper) => p.data.name === 'Earth');
  if (earthPlanet) {
    _earthHelioPos.copy(earthPlanet.mesh.position);
  } else {
    const ep = getBodyPosition('Earth', currentDate);
    _earthHelioPos.set(ep.x * AU_TO_SCENE, ep.y * AU_TO_SCENE, ep.z * AU_TO_SCENE);
  }

  _corrHelioPos.set(0, 0, 0);
  if (config.coordinateSystem === 'Geocentric' || config.coordinateSystem === 'Tychonic') {
    _corrHelioPos.copy(_earthHelioPos);
  } else if (config.coordinateSystem === 'Barycentric') {
    const ssb = Astronomy.HelioVector(Astronomy.Body.SSB, currentDate);
    _corrHelioPos.set(ssb.x * AU_TO_SCENE, ssb.z * AU_TO_SCENE, -ssb.y * AU_TO_SCENE);
  }

  Object.keys(missionProbes).forEach((missionId) => {
    const probe = missionProbes[missionId];
    if (!probe) return;

    // Check if mission is visible
    if (!config.showMissions[missionId as keyof typeof config.showMissions]) {
      probe.visible = false;
      return;
    }

    // Unified world-space state (includes active coordinateSystem + Ecliptic/Equatorial tilt!)
    const state = getProbeWorldState(missionId, time);

    if (state) {
      probe.visible = true;

      // PURE SUBTRACTION - No globalOffset, no group positions
      // Probe is direct Scene child (Identity Rule)
      // Use controls.getVirtualPosition() as single source of truth for camera world position
      const controls = (
        window as unknown as {
          SimulationControl?: MissionSimulationControl;
        }
      ).SimulationControl?.controls;
      const cameraWorldPos = controls?.getVirtualPosition?.();

      if (cameraWorldPos) {
        // Pure subtraction: probe.position = worldPos - cameraWorldPos (Float64 precision!)
        probe.position.subVectors(state.position, cameraWorldPos);
      } else {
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

      // Scientifically accurate spacecraft attitude orientation:
      // - Deep-space probes aim their High-Gain Antenna dish directly at Earth (DSN link)
      // - Parker Solar Probe keeps its TPS heat shield permanently aimed at the Sun
      // - Spin-stabilized probes rotate gently around their dish axis; Tesla Roadster tumbles
      const profile = PROBE_ATTITUDE_PROFILES[missionId] ?? DEFAULT_ATTITUDE_PROFILE;

      if (profile.target === 'tumble') {
        // Base heading along orbital velocity + gentle multi-axis Starman space tumble (~4.75 min/rev)
        if (state.direction && state.direction.lengthSq() > 1e-12) {
          _aimDir.copy(state.direction).normalize();
        } else {
          _aimDir.set(0, 0, 1);
        }
        const upVec = Math.abs(_aimDir.dot(_eclipticNorth)) > 0.99 ? _lookUpFallback : _eclipticNorth;
        _attitudeMatrix.lookAt(_aimDir, _originZero, upVec);
        _qTarget.setFromRotationMatrix(_attitudeMatrix);

        const omega = (profile.spinRpm * Math.PI * 2) / 60;
        const phase = probeSpinClockSec * omega;
        _tumbleEuler.set(phase * 0.45, phase * 0.72, phase, 'YXZ');
        _qSpin.setFromEuler(_tumbleEuler);

        probe.quaternion.copy(_qTarget).multiply(_qSpin).multiply(profile.modelAlign);
      } else {
        // Compute target world position (Earth or Sun) in the exact same rotated world frame as state.position
        if (profile.target === 'earth') {
          _targetWorldPos.copy(_earthHelioPos).sub(_corrHelioPos).applyQuaternion(_probeRotQuat);
        } else {
          // Sun is at heliocentric (0, 0, 0)
          _targetWorldPos.copy(_corrHelioPos).negate().applyQuaternion(_probeRotQuat);
        }

        _aimDir.subVectors(_targetWorldPos, state.position);
        if (_aimDir.lengthSq() > 1e-14) {
          _aimDir.normalize();
        } else if (state.direction && state.direction.lengthSq() > 1e-12) {
          _aimDir.copy(state.direction).normalize();
        } else {
          _aimDir.set(0, 0, 1);
        }

        // Align +Z toward aimDir, keeping spacecraft roll referenced to Ecliptic North (Canopus lock)
        const upVec = Math.abs(_aimDir.dot(_eclipticNorth)) > 0.99 ? _lookUpFallback : _eclipticNorth;
        _attitudeMatrix.lookAt(_aimDir, _originZero, upVec);
        _qTarget.setFromRotationMatrix(_attitudeMatrix);

        if (profile.spinRpm > 0) {
          const spinAngle = (probeSpinClockSec * profile.spinRpm * Math.PI * 2) / 60;
          _qSpin.setFromAxisAngle(_zAxis, spinAngle);
          probe.quaternion.copy(_qTarget).multiply(_qSpin).multiply(profile.modelAlign);
        } else {
          probe.quaternion.copy(_qTarget).multiply(profile.modelAlign);
        }
      }

      // Update local matrix AFTER position snapping & attitude orientation are final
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
      radius: PROBE_RADIUS, // Normalized bounding radius for all spacecraft (~6m radius / 12m span)
    },

    type: 'probe',
  };
}

/**
 * Creates a clean fallback spacecraft beacon for missions without a dedicated GLB model.
 */
function createFallbackProbe(missionId: string, colorHex: number | string): void {
  const mainScene = window._mainMissionScene;
  if (!mainScene || missionProbes[missionId]) return;

  const probeGroup = new THREE.Group();
  probeGroup.name = `probeGroup_${missionId}`;
  probeGroup.frustumCulled = false;

  const model = new THREE.Group();
  model.name = `probe_${missionId}`;
  model.scale.setScalar(PROBE_RADIUS);

  const bus = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 1),
    new THREE.MeshBasicMaterial({ color: colorHex })
  );
  bus.frustumCulled = false;
  const dish = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.96, 24),
    new THREE.MeshBasicMaterial({ color: 0xe6f4ff, side: THREE.DoubleSide })
  );
  dish.rotation.x = Math.PI / 2;
  dish.frustumCulled = false;
  model.add(bus, dish);
  probeGroup.add(model);
  mainScene.add(probeGroup);
  missionProbes[missionId] = probeGroup;
}

/**
 * Ensures BOTH the probe's 3D model AND its high-precision binary trajectory are loaded.
 * @param missionId - The mission identifier
 * @returns True if probe is loaded successfully
 */
export async function ensureProbeLoaded(missionId: string): Promise<boolean> {
  const mission = missionData.find((m: MissionData) => m.id === missionId);
  if (!mission) return false;

  // Enable and sync mission trajectory
  (config.showMissions as Record<string, boolean>)[missionId] = true;
  const win = window as unknown as { updateMissions?: () => void };
  if (win.updateMissions) win.updateMissions();

  // Always ensure both mission trajectory Line2 and binary ephemeris are loaded in parallel
  const trajPromise =
    missionId !== 'teslaRoadster'
      ? Promise.all([TrajectoryLoader.load(missionId), ensureMissionLoaded(missionId)])
      : Promise.resolve(null);

  let modelPromise: Promise<void>;
  if (missionProbes[missionId]) {
    modelPromise = Promise.resolve();
  } else if (!mission.modelPath) {
    createFallbackProbe(missionId, mission.color || 0x00ffff);
    modelPromise = Promise.resolve();
  } else {
    modelPromise = loadMissionProbe(missionId, mission.modelPath);
  }

  await Promise.all([trajPromise, modelPromise]);

  if (!missionProbes[missionId]) {
    createFallbackProbe(missionId, mission.color || 0x00ffff);
  }

  return !!missionProbes[missionId];
}
