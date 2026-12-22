/**
 * @file relativeOrbits.ts
 * @description Dynamic relative orbit trails for non-heliocentric coordinate systems.
 *
 * This file handles the visualization of orbital paths when viewing the solar system from
 * Earth-centered (Geocentric), Barycentric, or Tychonic perspectives. It creates epicycle
 * patterns for planets as seen from Earth.
 *
 * Performance optimization: "Incremental Update"
 * - Maintains a persistent deque of high-resolution points for each planet.
 * - Only calculates NEW points at the head (or tail) when time advances.
 * - Re-uploads the geometry buffer (fast) instead of re-calculating positions (slow).
 * - Ensures smooth epicycles by locking step size to Earth's movement.
 */
import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { Line2MaterialCompat as LineMaterial } from '../materials/tsl/line2Nodes';
import { AU_TO_SCENE, config } from '../config';
import { createOrbitLineMaterial } from '../materials/OrbitLineMaterial';
import { calculateKeplerianPosition } from '../physics/orbits';
import type { CelestialBodyData, PlanetWrapper } from '../types';

// Reusable vectors to avoid garbage collection
const _tempVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _centerPos = new THREE.Vector3();

// Global scratch buffer to reuse memory for geometry updates (avoids GC thrashing)
const MAX_POINTS_BUFFER = 50000;
const scratchPositions = new Float32Array(MAX_POINTS_BUFFER * 3);

interface CoarseSampler {
  t1: number;
  t2: number;
  p1: THREE.Vector3;
  p2: THREE.Vector3;
  coarseStep: number;
}

interface OrbitState {
  points: { x: number; y: number; z: number; t: number }[];
  lastUpdateTime: number; // Time of the last "Grid" point
  lastRenderTime?: number; // Time of the last visual frame update
  sampler?: CoarseSampler;
}

// Global state cache
const orbitStates = new Map<string, OrbitState>();
const lastSystemMode = { value: '' }; // Track system changes to reset cache

// Persistent Earth ephemeris cache shared across bodies AND across frames (bounded to prevent unbounded growth)
const MAX_EARTH_CACHE = 40000;
const persistentEarthCache = new Map<number, THREE.Vector3>();

function cacheEarthPos(tMs: number, pos: THREE.Vector3): void {
  if (persistentEarthCache.size >= MAX_EARTH_CACHE) {
    // Evict oldest ~25% entries in insertion order (O(k), amortized O(1))
    const evictCount = MAX_EARTH_CACHE >> 2;
    let removed = 0;
    for (const key of persistentEarthCache.keys()) {
      persistentEarthCache.delete(key);
      if (++removed >= evictCount) break;
    }
  }
  persistentEarthCache.set(tMs, pos.clone());
}

// Global resolution for Line2 materials
const resolution = new THREE.Vector2(
  typeof window !== 'undefined' ? window.innerWidth : 1280,
  typeof window !== 'undefined' ? window.innerHeight : 720
);

let globalFrameCount = 0;

/**
 * Updates the resolution for orbit line materials.
 * Should be called on window resize.
 * @param width - New window width
 * @param height - New window height
 */
export function resizeRelativeOrbits(width: number, height: number): void {
  resolution.set(width, height);
}

/**
 * Gets heliocentric position for a body at a given time
 */
function getHeliocentricPosition(data: CelestialBodyData, time: Date, target: THREE.Vector3) {
  if (data.body) {
    const vec = Astronomy.HelioVector(
      Astronomy.Body[data.body as keyof typeof Astronomy.Body],
      time
    );
    target.set(vec.x, vec.y, vec.z);
  } else if (data.elements) {
    const vec = calculateKeplerianPosition(data.elements, time);
    target.set(vec.x, vec.y, vec.z);
  } else {
    target.set(0, 0, 0);
  }
  return target;
}

/**
 * Calculates a single relative position at a specific time
 * Optimized with Coarse Sampler for target body
 */
function calculateRelativePosition(
  data: CelestialBodyData,
  tMs: number,
  system: string,
  allBodiesData: CelestialBodyData[],
  earthCache?: Map<number, THREE.Vector3>,
  sampler?: CoarseSampler
): { x: number; y: number; z: number; t: number } {
  const t = new Date(tMs);

  // 1. Calculate Target (Planet) Position
  if (data.name === 'Sun') {
    _targetPos.set(0, 0, 0);
  } else if (sampler) {
    // --- OPTIMIZED SAMPLER LOGIC ---
    // Advance sampler if needed
    // Assuming sequential access or close proximity

    // Jump forward (common case)
    while (tMs > sampler.t2) {
      sampler.t1 = sampler.t2;
      sampler.p1.copy(sampler.p2);
      sampler.t2 += sampler.coarseStep;
      getHeliocentricPosition(data, new Date(sampler.t2), sampler.p2);
    }

    // Jump backward (reverse scrubbing)
    while (tMs < sampler.t1) {
      sampler.t2 = sampler.t1;
      sampler.p2.copy(sampler.p1);
      sampler.t1 -= sampler.coarseStep;
      getHeliocentricPosition(data, new Date(sampler.t1), sampler.p1);
    }

    // Interpolate
    const alpha = (tMs - sampler.t1) / sampler.coarseStep;
    _targetPos.lerpVectors(sampler.p1, sampler.p2, alpha);
  } else {
    // Standard expensive call
    getHeliocentricPosition(data, t, _targetPos);
  }

  // 2. Calculate Center (Earth/Sun) Position
  // Earth needs high precision, so we use cache or direct calc (no coarse sampling)
  if (system === 'Geocentric' || system === 'Tychonic') {
    // Check Cache for Earth
    let found = false;
    if (earthCache && earthCache.has(tMs)) {
      _centerPos.copy(earthCache.get(tMs)!);
      found = true;
    }

    if (!found) {
      const earthData = allBodiesData.find((d) => d.name === 'Earth');
      if (earthData) {
        getHeliocentricPosition(earthData, t, _centerPos);
        if (earthCache) cacheEarthPos(tMs, _centerPos);
      }
    }
  } else {
    const ssb = Astronomy.HelioVector(Astronomy.Body.SSB, t);
    _centerPos.set(ssb.x, ssb.y, ssb.z);
  }

  _tempVec.subVectors(_targetPos, _centerPos);

  return {
    x: _tempVec.x * AU_TO_SCENE,
    y: _tempVec.z * AU_TO_SCENE, // Y -> Z (Scene Up is Y, but orbit plane is XZ)
    z: -_tempVec.y * AU_TO_SCENE, // Z -> -Y
    t: tMs,
  };
}

/**
 * Initializes a new high-resolution orbit trail state
 */
function initializeOrbitState(
  data: CelestialBodyData,
  system: string,
  allBodiesData: CelestialBodyData[],
  endTimeMs: number,
  durationMs: number,
  stepMs: number,
  earthCache?: Map<number, THREE.Vector3>
): OrbitState {
  const points = [];

  // Align to grid
  const alignedEnd = Math.floor(endTimeMs / stepMs) * stepMs;
  const startTimeMs = alignedEnd - durationMs;

  // Initialize Sampler
  // 360 points per orbit -> smooth linear approximation
  const periodDays = data.period || 365.25;
  const coarseStepDays = Math.max(stepMs / (24 * 3600 * 1000), periodDays / 360); // At least 1 step size
  const coarseStepMs = coarseStepDays * 24 * 60 * 60 * 1000;

  let sampler: CoarseSampler | undefined;

  // Only use sampler if it actually saves calls (coarseStep > 1.5 * step)
  if (coarseStepMs > stepMs * 1.5 && data.name !== 'Sun') {
    const tStart = Math.floor(startTimeMs / coarseStepMs) * coarseStepMs;
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    getHeliocentricPosition(data, new Date(tStart), p1);
    getHeliocentricPosition(data, new Date(tStart + coarseStepMs), p2);

    sampler = {
      t1: tStart,
      t2: tStart + coarseStepMs,
      p1: p1,
      p2: p2,
      coarseStep: coarseStepMs,
    };
  }

  // Generate points
  for (let t = startTimeMs; t <= alignedEnd; t += stepMs) {
    points.push(calculateRelativePosition(data, t, system, allBodiesData, earthCache, sampler));
  }

  return { points, lastUpdateTime: alignedEnd, sampler };
}

/**
 * Incrementally updates the orbit state
 */
function updateOrbitState(
  state: OrbitState,
  data: CelestialBodyData,
  system: string,
  allBodiesData: CelestialBodyData[],
  targetTimeMs: number,
  durationMs: number,
  stepMs: number,
  earthCache?: Map<number, THREE.Vector3>
) {
  const lastTime = state.points[state.points.length - 1].t;
  const timeDiff = targetTimeMs - lastTime;

  // Detect Jumps
  if (Math.abs(timeDiff) > stepMs * 2000) {
    return initializeOrbitState(
      data,
      system,
      allBodiesData,
      targetTimeMs,
      durationMs,
      stepMs,
      earthCache
    );
  }

  const sampler = state.sampler;

  // Forward Time
  if (timeDiff > 0) {
    let nextTime = lastTime + stepMs;
    let added = 0;
    while (nextTime <= targetTimeMs) {
      state.points.push(
        calculateRelativePosition(data, nextTime, system, allBodiesData, earthCache, sampler)
      );
      nextTime += stepMs;
      added++;
      if (added > 2000) {
        break;
      }
    }
  }
  // Backward Time
  else if (timeDiff < -stepMs) {
    while (state.points.length > 0 && state.points[state.points.length - 1].t > targetTimeMs) {
      state.points.pop();
    }

    if (state.points.length > 0) {
      const firstTime = state.points[0].t;
      const targetStart = targetTimeMs - durationMs;

      // Reset sampler to start (if it exists) to ensure reverse iteration works effeciently or correct?
      // calculateRelativePosition handles reverse jumps automatically!

      let prevTime = firstTime - stepMs;
      let added = 0;
      while (prevTime >= targetStart) {
        state.points.unshift(
          calculateRelativePosition(data, prevTime, system, allBodiesData, earthCache, sampler)
        );
        prevTime -= stepMs;
        added++;
        if (added > 2000) break;
      }
    }
  }

  // Prune
  const cutoffTime = targetTimeMs - durationMs;
  let removeCount = 0;
  for (let i = 0; i < state.points.length; i++) {
    if (state.points[i].t < cutoffTime) removeCount++;
    else break;
  }
  if (removeCount > 0) {
    state.points.splice(0, removeCount);
  }

  state.lastUpdateTime = targetTimeMs;
  return state;
}

/**
 * Creates or updates the gradient material for a relative orbit line
 */
function getOrCreateMaterial(data: CelestialBodyData, line: Line2 | null) {
  const isSun = data.name === 'Sun';
  const showColors = config.showPlanetColors;
  const showDwarfColors = config.showDwarfPlanetColors;
  const isDwarf = data.type === 'dwarf';
  const isTesla = data.name === 'Tesla Roadster';
  const useColor = isTesla ? true : isDwarf ? showDwarfColors : showColors;

  const defaultColor = 0x4488ff;
  const colorVal = isSun
    ? data.color || 0xffff00
    : useColor
      ? data.color || defaultColor
      : 0x4488ff; // Default bluish

  const opacity = isSun ? 0.8 : useColor ? 0.9 : 0.9;

  // If line exists, update its material color and return it
  if (line) {
    // Cast to LineMaterial with our custom uniforms
    const mat = line.material as LineMaterial & {
      uniforms: { uMode: { value: number } };
      userData?: { shader?: { uniforms?: Record<string, { value: unknown }> } };
    };
    const target = new THREE.Color(colorVal);

    // LineMaterial has color property
    if (mat.color && !mat.color.equals(target)) {
      mat.color.copy(target);
    }

    // Ensure mode is set for existing lines
    if (mat.uniforms?.uMode) mat.uniforms.uMode.value = 1.0;

    // Ensure shader uniforms are accessible via userData if compiled
    if (mat.userData && mat.userData.shader && mat.userData.shader.uniforms) {
      // Sync uniforms object reference if needed or just rely on userData.shader.uniforms being the source of truth
    }

    return mat;
  }

  const mat = createOrbitLineMaterial({
    color: colorVal,
    opacity: opacity,
    linewidth: isSun ? 3.5 : 2.5,
    resolution: resolution,
  });

  // Set explicit mode for Sliding Window (Geocentric)
  // Note: These will only apply after compilation if we set them on the shader uniforms.
  // But createOrbitLineMaterial returns a LineMaterial which has its own uniforms?
  // No, we injected them in onBeforeCompile. Values set here might be lost if we don't store them.
  // Actually, standard practice is to wait for compile or shim the properties.
  // For now, we trust OrbitLineMaterial setup.

  return mat;
}

/**
 * Updates relative orbits dynamically using Line2
 */
export function updateRelativeOrbits(
  orbitGroup: THREE.Group,
  relativeOrbitGroup: THREE.Group,
  planets: PlanetWrapper[],
  _sun: THREE.Mesh
) {
  const system = config.coordinateSystem;

  // relativeOrbitGroup is already a child of universeGroup (same parent as orbitGroup),
  // so it inherits universeGroup.rotation automatically. Never copy parent.rotation on top
  // (doing so double-applied the -23.44° Ecliptic tilt, shifting outer planet trails by >10 AU!).
  if (relativeOrbitGroup.parent && relativeOrbitGroup.parent === orbitGroup.parent) {
    relativeOrbitGroup.rotation.set(0, 0, 0);
  } else if (orbitGroup.parent) {
    relativeOrbitGroup.rotation.copy(orbitGroup.parent.rotation);
  }

  // Reset cache if system changed (dispose GPU LineGeometry & LineMaterial before clearing!)
  if (system !== lastSystemMode.value) {
    orbitStates.clear();
    relativeOrbitGroup.traverse((obj) => {
      const meshLike = obj as THREE.Mesh | THREE.Line;
      meshLike.geometry?.dispose?.();
      if (meshLike.material) {
        const mats = Array.isArray(meshLike.material) ? meshLike.material : [meshLike.material];
        mats.forEach((m) => {
          m.dispose();
        });
      }
    });
    relativeOrbitGroup.clear();
    lastSystemMode.value = system;
  }

  // Handle Heliocentric Mode (Early Exit)
  if (system === 'Heliocentric') {
    orbitGroup.visible = true;
    relativeOrbitGroup.visible = false;

    orbitGroup.children.forEach((child) => {
      const bodyMatch = planets.find((p) => child.name === `${p.data.name}_Orbit`);
      const isTesla = child.name === 'Tesla Roadster_Orbit';

      if (isTesla) {
        child.visible = config.showMissions.teslaRoadster;
      } else if (bodyMatch) {
        const isDwarf = bodyMatch.data.type === 'dwarf';
        const bodyShown = isDwarf ? config.showDwarfPlanets : config.showPlanets;
        const baseOrbits = isDwarf ? config.showDwarfPlanetOrbits : config.showPlanetOrbits;
        const orbitWanted =
          bodyMatch.data.orbitVisibleOverride !== undefined
            ? bodyMatch.data.orbitVisibleOverride
            : baseOrbits;
        child.visible = orbitWanted && bodyShown;
      } else {
        child.visible = true;
      }
    });
    return;
  }

  // Handle Non-Heliocentric Modes
  orbitGroup.visible = false;
  relativeOrbitGroup.visible = true;

  const allBodiesData = planets.map((p) => p.data);
  const bodiesToTrace: { data: CelestialBodyData }[] = [...planets];

  if (system === 'Geocentric' || system === 'Tychonic') {
    bodiesToTrace.push({
      data: {
        name: 'Sun',
        body: 'Sun',
        color: 0xffff00,
        period: 365.25,
      } as unknown as CelestialBodyData,
    });
  } else if (system === 'Barycentric') {
    bodiesToTrace.push({
      data: {
        name: 'Sun',
        body: 'Sun',
        color: 0xffff00,
        period: 12 * 365.25,
      } as unknown as CelestialBodyData,
    });
  }

  const currentSimTime = config.date.getTime();
  const earthCache = persistentEarthCache;

  // Stagger heavy initializations when switching to Geocentric/Barycentric so Frame 1 stays at 120 FPS
  const MAX_INIT_POINTS_PER_FRAME = 4500;
  let initPointsBudget = MAX_INIT_POINTS_PER_FRAME;

  globalFrameCount++;

  // Process inner/faster bodies first so Sun, Mercury..Jupiter appear immediately on Frame 1
  bodiesToTrace.sort((a, b) => (a.data.period || 365.25) - (b.data.period || 365.25));

  bodiesToTrace.forEach((bodyObj, index: number) => {
    const data = bodyObj.data;

    // Check Visibility (respect per-body Finder override when set)
    let isVisible = true;
    if (data.name === 'Tesla Roadster') {
      isVisible = config.showMissions.teslaRoadster;
    } else if (data.type === 'dwarf') {
      const orbitWanted =
        data.orbitVisibleOverride !== undefined
          ? data.orbitVisibleOverride
          : config.showDwarfPlanetOrbits;
      isVisible = orbitWanted && config.showDwarfPlanets;
    } else if (data.name === 'Sun') {
      isVisible = config.showSunOrbits && config.showSun;
    } else {
      const orbitWanted =
        data.orbitVisibleOverride !== undefined
          ? data.orbitVisibleOverride
          : config.showPlanetOrbits;
      isVisible = orbitWanted && config.showPlanets;
    }

    if ((system === 'Geocentric' || system === 'Tychonic') && data.name === 'Earth') {
      isVisible = false;
    }
    if (system === 'Tychonic' && data.name !== 'Sun') {
      isVisible = false;
    }

    const line = relativeOrbitGroup.getObjectByName(`${data.name}_Trail`) as Line2;
    const head = relativeOrbitGroup.getObjectByName(`${data.name}_Head`) as Line2;

    if (!isVisible) {
      if (line) line.visible = false;
      if (head) head.visible = false;
      return;
    }

    // --- INCREMENTAL UPDATE LOGIC ---

    const durationDays = data.period || 365.25;

    // Step Size Logic
    let baseStepDays = 2.0;

    if (durationDays > 50000) {
      // Neptune (60k) and beyond -> 6.0 days
      baseStepDays = 6.0;
    } else if (durationDays > 20000) {
      // Uranus (30k) -> 4.0 days (User requested multiple of 2)
      baseStepDays = 4.0;
    }

    const targetMaxPoints = 3600;
    const minStepForLimit = durationDays / targetMaxPoints;

    const stepDays = Math.max(baseStepDays, minStepForLimit);
    const stepMs = stepDays * 24 * 60 * 60 * 1000;

    const trailDurationMs = durationDays * 24 * 60 * 60 * 1000;

    const cacheKey = `${data.name}_${system}`;
    let state = orbitStates.get(cacheKey);
    let isNew = false;

    if (!state) {
      const estPoints = Math.ceil(durationDays / stepDays);
      // Always initialize at least one body per frame even if > budget; defer additional heavy outer bodies to next frames
      if (initPointsBudget < estPoints && initPointsBudget < MAX_INIT_POINTS_PER_FRAME) {
        return;
      }
      initPointsBudget -= estPoints;
      state = initializeOrbitState(
        data,
        system,
        allBodiesData,
        currentSimTime,
        trailDurationMs,
        stepMs,
        earthCache
      );
      orbitStates.set(cacheKey, state);
      isNew = true;
    } else {
      // Update State (Staggered)
      const timeSinceLast = Math.abs(currentSimTime - state.lastUpdateTime);
      const staggerInterval = 2; // Spread updates over 2 frames to balance load
      const isStaggerFrame = (globalFrameCount + index) % staggerInterval === 0;

      // Force update if lagging too much (High Speed Safety) to prevent visual artifacts
      const isLagging = timeSinceLast > stepMs * 4;

      if (timeSinceLast > stepMs && (isStaggerFrame || isLagging)) {
        state = updateOrbitState(
          state,
          data,
          system,
          allBodiesData,
          currentSimTime,
          trailDurationMs,
          stepMs,
          earthCache
        );
        orbitStates.set(cacheKey, state);
        isNew = true;
      }
    }

    // --- DUAL LINE RENDERING ---
    // 1. Main Static Trail (Cached points, updated on Grid Step)
    // 2. Head Dynamic Segment (Bridge to current time, updated every frame)

    let lineMain = relativeOrbitGroup.getObjectByName(`${data.name}_Trail`) as Line2;
    let lineHead = relativeOrbitGroup.getObjectByName(`${data.name}_Head`) as Line2;

    if (!lineMain) {
      const mat = getOrCreateMaterial(data, null);
      if (mat.uniforms && mat.uniforms.uMode) mat.uniforms.uMode.value = 1.0;
      lineMain = new Line2(new LineGeometry(), mat);
      lineMain.name = `${data.name}_Trail`;
      relativeOrbitGroup.add(lineMain);
      isNew = true;
    } else {
      getOrCreateMaterial(data, lineMain);
    }

    if (!lineHead) {
      // CRITICAL: Do NOT clone material. The onBeforeCompile closure binds to the original instance.
      // We must create a fresh material for the Head to ensure independent uniforms (uDistanceOffset).
      const mat = getOrCreateMaterial(data, null);

      // Ensure Mode 1 (Geocentric)
      if (mat.uniforms && mat.uniforms.uMode) mat.uniforms.uMode.value = 1.0;

      // Pre-allocate 1-segment GPU buffers once so per-frame head updates are 100% zero-allocation
      const headGeo = new LineGeometry();
      headGeo.setPositions([0, 0, 0, 0, 0, 0]);
      lineHead = new Line2(headGeo, mat);
      lineHead.computeLineDistances();
      lineHead.frustumCulled = false;
      lineHead.name = `${data.name}_Head`;
      relativeOrbitGroup.add(lineHead);
    } else {
      // Sync color etc
      getOrCreateMaterial(data, lineHead);
    }

    lineMain.visible = true;
    lineHead.visible = true;

    // Fast path when paused and trail already up to date (zero ephemeris & zero GPU uploads)
    if (!isNew && state.lastRenderTime === currentSimTime) {
      return;
    }

    // --- Update Static Trail (Only if Grid Changed or New) ---
    // We assume state.points has been updated by logic above if needed.
    // Check if we need to re-upload cached geometry.
    // We can track a 'geometryVersion' in OrbitState? Or just use isNew/time check?
    // state.points only changes when updateOrbitState returns.

    // Let's assume we recalculate Main ONLY if 'isNew' was true (OrbitState updated/created this frame).
    // Note: updateOrbitState is called above if time > step.

    // We need to store the computed length of the main trail to offset the head.
    // Let's store it on the line userData to avoid modifying OrbitState interface right now.
    if (lineMain.userData.worldLen === undefined) lineMain.userData.worldLen = 0;

    if (isNew) {
      let vCount = 0;
      // Copy state.points to scratch
      for (let i = 0; i < state.points.length; i++) {
        const p = state.points[i];
        const idx = vCount * 3;
        scratchPositions[idx] = p.x;
        scratchPositions[idx + 1] = p.y;
        scratchPositions[idx + 2] = p.z;
        vCount++;
        if (vCount >= MAX_POINTS_BUFFER) break;
      }

      if (vCount >= 2) {
        lineMain.geometry.setPositions(scratchPositions.subarray(0, vCount * 3));
        lineMain.computeLineDistances();

        // Calculate Length
        let dist = 0;
        for (let i = 1; i < vCount; i++) {
          const idx = i * 3;
          const idxP = (i - 1) * 3;
          const dx = scratchPositions[idx] - scratchPositions[idxP];
          const dy = scratchPositions[idx + 1] - scratchPositions[idxP + 1];
          const dz = scratchPositions[idx + 2] - scratchPositions[idxP + 2];
          dist += Math.sqrt(dx * dx + dy * dy + dz * dz);
        }
        lineMain.userData.worldLen = dist;
      } else {
        lineMain.visible = false;
      }
    }

    // --- Update Dynamic Head (Every Frame) ---
    // Use exact ephemeris (no coarse sampler!) so the glowing trail head matches the planet's
    // live position to sub-kilometer precision even for slow outer planets like Neptune/Pluto.
    const currentHead = calculateRelativePosition(
      data,
      currentSimTime,
      system,
      allBodiesData,
      earthCache
    );

    if (state.points.length > 0) {
      const lastP = state.points[state.points.length - 1];

      // Zero-allocation in-place GPU buffer update for 1-segment Head (last cached -> live planet pos)
      const dx = currentHead.x - lastP.x;
      const dy = currentHead.y - lastP.y;
      const dz = currentHead.z - lastP.z;
      const headLen = Math.sqrt(dx * dx + dy * dy + dz * dz);

      const instStart = lineHead.geometry.getAttribute('instanceStart') as
        | THREE.InterleavedBufferAttribute
        | undefined;
      const instDist = lineHead.geometry.getAttribute('instanceDistanceStart') as
        | THREE.InterleavedBufferAttribute
        | undefined;
      if (instStart && instDist) {
        const posArr = instStart.data.array as Float32Array;
        posArr[0] = lastP.x;
        posArr[1] = lastP.y;
        posArr[2] = lastP.z;
        posArr[3] = currentHead.x;
        posArr[4] = currentHead.y;
        posArr[5] = currentHead.z;
        instStart.data.needsUpdate = true;

        const distArr = instDist.data.array as Float32Array;
        distArr[0] = 0;
        distArr[1] = headLen;
        instDist.data.needsUpdate = true;
      }

      const totalLen = lineMain.userData.worldLen + headLen;

      // Update Uniforms
      const updateUniforms = (line: Line2, offset: number, total: number) => {
        const mat = line.material as LineMaterial & {
          uniforms?: {
            uTotalLength: { value: number };
            uCenterDistance: { value: number };
            uTrailLength: { value: number };
            uDistanceOffset: { value: number };
          };
        };
        // Update material properties directly (Reference linked to shader in onBeforeCompile)
        // This works even before the shader is compiled/linked.
        if (mat.uniforms) {
          if (mat.uniforms.uTotalLength) mat.uniforms.uTotalLength.value = total;
          if (mat.uniforms.uCenterDistance) mat.uniforms.uCenterDistance.value = total; // Head is at max
          if (mat.uniforms.uTrailLength) mat.uniforms.uTrailLength.value = total; // Or fixed length?
          if (mat.uniforms.uDistanceOffset) mat.uniforms.uDistanceOffset.value = offset;
        }
      };

      updateUniforms(lineMain, 0, totalLen);
      updateUniforms(lineHead, lineMain.userData.worldLen, totalLen);
      state.lastRenderTime = currentSimTime;
    } else {
      lineHead.visible = false;
    }
  });

  if (system === 'Tychonic') {
    orbitGroup.visible = true;
    relativeOrbitGroup.visible = true;
  }
} // End updateRelativeOrbits
