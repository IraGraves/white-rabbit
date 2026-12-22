/**
 * @file focusMode.ts
 * @description Camera focus and tracking system for celestial bodies.
 *
 * This file implements the focus mode feature, which allows users to double-click on any celestial
 * body (sun, planet, moon) to smoothly transition the camera to follow that object.
 *
 * Refactored to support OriginAwareArcballControls:
 * - Uses virtual coordinates for camera/target calculations
 * - Delegates actual camera movement to controls
 */
import * as THREE from 'three';
import { config } from '../config';
import { Logger } from '../utils/logger';
import { syncAutoRealScaleForTarget } from './autoScale';
import { textureManager } from '../managers/TextureManager';
import { getS2GlobeForMesh } from '../systems/lod/S2BodyGlobe';
import type {
  CelestialBodyData,
  FocusableObject,
  MissionData,
  MoonData,
  MoonWrapper,
  OriginAwareControls,
  PlanetWrapper,
  StarData,
} from '../types';
import {
  cancelSmoothDeepSpaceFlight,
  clearActiveDeepSpaceTarget,
} from './extragalacticUniverse';
import {
  flyToPickedGalaxy,
  pickAnyExtragalacticGalaxyAtScreen,
  pickBrightSkyNamedGalaxyAtScreen,
  selectPickedGalaxy,
} from './galaxyCloseup3D';
import {
  flyToCatalogDso,
  flyToCatalogStar,
  pickCatalogDsoAtScreen,
  pickCatalogStarAtScreen,
  selectCatalogDso,
  selectCatalogStar,
} from './skyPicker';
import { isPlanetaryMeasureActive } from './planetaryMeasure';
import { getProbeWorldState } from './missions';

const SCREEN_HIT_RADIUS = 24; // Pixels on screen for hit detection
const ANIMATION_DURATION = 2000; // ms for camera transition
const TARGET_SCREEN_FRACTION = 0.35; // Target screen coverage fraction

export const FOCUS_CHANGE_EVENT = 'whiterabbit:focus-changed';

let focusedObject: FocusableObject | null = null;
let stationaryLock = false;
let externalControlsOverride = false;
let isAnimating = false;
let focusToastTimer: number | null = null;
let animationStartTime = 0;
const animationStartPosition = new THREE.Vector3();
const animationStartTarget = new THREE.Vector3();
const animationEndPosition = new THREE.Vector3();
const animationEndTarget = new THREE.Vector3();
const previousObjectPosition = new THREE.Vector3(); // Tracks object's virtual position
const previousObjectQuat = new THREE.Quaternion();
const tempCurrQuat = new THREE.Quaternion();
const tempInvPrevQuat = new THREE.Quaternion();
const tempDeltaQuat = new THREE.Quaternion();
let hasPreviousQuat = false;
let lastFocusedScale = 0;
const extraClickTargetProviders: Array<() => FocusableObject[]> = [];

type SpacecraftClickHandler = (
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  controls: OriginAwareControls,
  mode: 'inspect' | 'focus'
) => boolean;

const spacecraftClickHandlers: SpacecraftClickHandler[] = [];

/**
 * Registers a screen-space handler for spacecraft, satellites, spaceports, and DSN surface markers
 * so single-click opens their quick/full info card and double-click flies cleanly to them.
 */
export function registerSpacecraftClickHandler(handler: SpacecraftClickHandler): void {
  if (!spacecraftClickHandlers.includes(handler)) {
    spacecraftClickHandlers.push(handler);
  }
}

function dispatchSpacecraftClickHandlers(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  controls: OriginAwareControls,
  mode: 'inspect' | 'focus'
): boolean {
  for (const handler of spacecraftClickHandlers) {
    if (handler(clientX, clientY, camera, controls, mode)) {
      return true;
    }
  }
  return false;
}

/**
 * Registers dynamic 3D click-picking targets (e.g. active exoplanet systems & orbiting exoplanets).
 */
export function registerExtraClickTargets(provider: () => FocusableObject[]): void {
  if (!extraClickTargetProviders.includes(provider)) {
    extraClickTargetProviders.push(provider);
  }
}

function emitFocusChange(): void {
  window.dispatchEvent(new CustomEvent(FOCUS_CHANGE_EVENT));
}

/**
 * Sets up the focus mode system with double-click detection
 */
export function setupFocusMode(
  camera: THREE.Camera,
  controls: OriginAwareControls,
  planets: PlanetWrapper[],
  sun: THREE.Mesh,
  starsRef?: { value: THREE.Group | null }
): void {
  // Handle Right-Click Reset & Left Single-Click Extragalactic Galaxy Selection
  const rightClickStartPos = new THREE.Vector2();
  const leftClickStartPos = new THREE.Vector2();
  let leftDownOnMainCanvas = false;

  window.addEventListener('mousedown', (event) => {
    if (event.button === 2) {
      rightClickStartPos.set(event.clientX, event.clientY);
    } else if (event.button === 0) {
      const targetEl = event.target as HTMLElement | null;
      leftDownOnMainCanvas = Boolean(
        targetEl &&
          targetEl.tagName === 'CANVAS' &&
          !targetEl.closest('.ui-window') &&
          !targetEl.closest('.mini-orrery-container')
      );
      leftClickStartPos.set(event.clientX, event.clientY);
    }
  });

  window.addEventListener('mouseup', (event: MouseEvent) => {
    if (externalControlsOverride) return;
    if (event.button === 0 && leftDownOnMainCanvas) {
      leftDownOnMainCanvas = false;
      const moveDist = leftClickStartPos.distanceTo(new THREE.Vector2(event.clientX, event.clientY));
      if (moveDist < 5 && event.detail === 1) {
        if (
          !isPlanetaryMeasureActive() &&
          dispatchSpacecraftClickHandlers(event.clientX, event.clientY, camera, controls, 'inspect')
        ) {
          return;
        }
        const clickedBody = findObjectAtPosition(
          event.clientX,
          event.clientY,
          camera,
          controls,
          planets,
          sun
        );
        if (!clickedBody) {
          const galaxyHit = pickAnyExtragalacticGalaxyAtScreen(
            event.clientX,
            event.clientY,
            camera,
            22
          );
          if (galaxyHit) {
            selectPickedGalaxy(galaxyHit, controls);
          } else {
            const dsoHit = pickCatalogDsoAtScreen(
              event.clientX,
              event.clientY,
              camera,
              starsRef,
              controls,
              22
            );
            if (dsoHit) {
              selectCatalogDso(dsoHit, camera, controls);
            } else {
              const starHit = pickCatalogStarAtScreen(
                event.clientX,
                event.clientY,
                camera,
                starsRef,
                controls,
                16
              );
              if (starHit) {
                selectCatalogStar(starHit, camera, controls);
              } else {
                const brightSkyGal = pickBrightSkyNamedGalaxyAtScreen(
                  event.clientX,
                  event.clientY,
                  camera,
                  18
                );
                if (brightSkyGal) {
                  selectPickedGalaxy(brightSkyGal, controls);
                }
              }
            }
          }
        }
      }
      return;
    }
    if (event.button === 2 && focusedObject) {
      const dist = rightClickStartPos.distanceTo(new THREE.Vector2(event.clientX, event.clientY));
      if (dist < 5) {
        const clickedObj = findObjectAtPosition(
          event.clientX,
          event.clientY,
          camera,
          controls,
          planets,
          sun
        );

        if (clickedObj) {
          if (clickedObj.mesh === focusedObject.mesh) {
            recenterFocus(camera, controls);
          } else {
            lookAtObject(clickedObj.mesh, camera, controls);
          }
        }
      }
    }
  });

  window.addEventListener('dblclick', (event: MouseEvent) => {
    if (externalControlsOverride) return;
    const targetEl = event.target as HTMLElement | null;
    if (targetEl && targetEl.tagName !== 'CANVAS') return;
    if (
      !isPlanetaryMeasureActive() &&
      dispatchSpacecraftClickHandlers(event.clientX, event.clientY, camera, controls, 'focus')
    ) {
      return;
    }
    const clickedObject = findObjectAtPosition(
      event.clientX,
      event.clientY,
      camera,
      controls,
      planets,
      sun
    );
    if (clickedObject) {
      focusOnObject(clickedObject, camera, controls);
    } else {
      const galaxyHit = pickAnyExtragalacticGalaxyAtScreen(
        event.clientX,
        event.clientY,
        camera,
        26
      );
      if (galaxyHit) {
        flyToPickedGalaxy(galaxyHit, controls);
      } else {
        const dsoHit = pickCatalogDsoAtScreen(
          event.clientX,
          event.clientY,
          camera,
          starsRef,
          controls,
          24
        );
        if (dsoHit) {
          flyToCatalogDso(dsoHit, camera, controls);
        } else {
          const starHit = pickCatalogStarAtScreen(
            event.clientX,
            event.clientY,
            camera,
            starsRef,
            controls,
            18
          );
          if (starHit) {
            flyToCatalogStar(starHit, camera, controls);
          } else {
            const brightSkyGal = pickBrightSkyNamedGalaxyAtScreen(
              event.clientX,
              event.clientY,
              camera,
              20
            );
            if (brightSkyGal) {
              flyToPickedGalaxy(brightSkyGal, controls);
            } else if (focusedObject) {
              exitFocusMode(controls);
            }
          }
        }
      }
    }
  });

  window.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      cancelSmoothDeepSpaceFlight();
      clearActiveDeepSpaceTarget();
      if (focusedObject) {
        exitFocusMode(controls);
      }
    }
  });
}

/**
 * Updates the camera position when in focus mode
 */
export function formatDecimal(value: number): string {
  // This function seems to be misplaced or intended for another file.
  // As per the instruction, it's added here, but its purpose within focusMode.ts is unclear.
  // Assuming it's a utility function, a basic implementation is provided.
  return value.toFixed(2);
}

export function updateFocusMode(camera: THREE.Camera, controls: OriginAwareControls): void {
  const now = performance.now();

  // Animation logic
  if (isAnimating) {
    // Live-track moving targets (crucial for spacecraft probes moving 10-190 km/s while
    // flying to a 30m framing offset, and also keeps planets/moons dead-center at high sim speeds!)
    if (focusedObject && focusedObject.type !== 'star') {
      let liveWorldPos: THREE.Vector3 | null = null;
      if (
        focusedObject.type === 'probe' &&
        focusedObject.data &&
        (focusedObject.data as MissionData).id
      ) {
        const liveState = getProbeWorldState((focusedObject.data as MissionData).id, config.date);
        if (liveState) liveWorldPos = liveState.position;
      } else {
        liveWorldPos = getObjectVirtualPosition(focusedObject.mesh, controls);
      }

      if (liveWorldPos) {
        const liveDeltaX = liveWorldPos.x - animationEndTarget.x;
        const liveDeltaY = liveWorldPos.y - animationEndTarget.y;
        const liveDeltaZ = liveWorldPos.z - animationEndTarget.z;
        const deltaSq = liveDeltaX * liveDeltaX + liveDeltaY * liveDeltaY + liveDeltaZ * liveDeltaZ;
        if (deltaSq > 0 && deltaSq < 1e12) {
          animationEndTarget.x += liveDeltaX;
          animationEndTarget.y += liveDeltaY;
          animationEndTarget.z += liveDeltaZ;
          animationEndPosition.x += liveDeltaX;
          animationEndPosition.y += liveDeltaY;
          animationEndPosition.z += liveDeltaZ;
        }
      }
    }

    const elapsed = now - animationStartTime;
    const progress = Math.min(elapsed / ANIMATION_DURATION, 1);
    const eased = progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;

    const currentPos = new THREE.Vector3();
    const currentTarget = new THREE.Vector3();

    // Cinematic 2-phase logarithmic deceleration for huge scale jumps (interstellar stars OR 4m spacecraft probes)
    const jumpDist = animationStartPosition.distanceTo(animationEndPosition);
    const finalOffset = new THREE.Vector3().subVectors(animationEndPosition, animationEndTarget);
    const finalOrbitDist = finalOffset.length();

    const useLogApproach =
      finalOrbitDist > 0 &&
      (jumpDist > 500000 ||
        (focusedObject?.type === 'probe' && jumpDist > finalOrbitDist * 100));

    if (useLogApproach) {
      const approachDir = finalOffset.clone().normalize();
      const approachDist = Math.min(jumpDist * 0.25, finalOrbitDist * 95);
      const approachPoint = animationEndTarget.clone().addScaledVector(approachDir, approachDist);

      if (progress < 0.48) {
        const p1 = progress / 0.48;
        const e1 = p1 * p1 * (3 - 2 * p1);
        currentPos.lerpVectors(animationStartPosition, approachPoint, e1);
        currentTarget.lerpVectors(animationStartTarget, animationEndTarget, Math.min(1, e1 * 1.4));
      } else {
        const p2 = (progress - 0.48) / 0.52;
        const e2 = 1 - Math.pow(1 - p2, 3);
        // Smooth logarithmic deceleration from approachDist -> finalOrbitDist
        const logDist = approachDist * Math.pow(finalOrbitDist / approachDist, e2);
        currentPos.copy(animationEndTarget).addScaledVector(approachDir, logDist);
        currentTarget.copy(animationEndTarget);
      }
    } else {
      // Standard smooth interpolation using VIRTUAL positions
      currentPos.lerpVectors(animationStartPosition, animationEndPosition, eased);
      currentTarget.lerpVectors(animationStartTarget, animationEndTarget, eased);
    }

    // Apply via controls API
    if (controls.setVirtualPosition && controls.setVirtualTarget) {
      controls.setVirtualPosition(currentPos);
      controls.setVirtualTarget(currentTarget);
    } else {
      camera.position.copy(currentPos);
      controls.target.copy(currentTarget);
    }

    if (progress >= 1) {
      isAnimating = false;
      // Initialize previous position in VIRTUAL space
      if (focusedObject) {
        if (
          focusedObject.type === 'probe' &&
          focusedObject.data &&
          (focusedObject.data as MissionData).id
        ) {
          const state = getProbeWorldState((focusedObject.data as MissionData).id, config.date);
          if (state) previousObjectPosition.copy(state.position);
          else previousObjectPosition.copy(getObjectVirtualPosition(focusedObject.mesh, controls));
        } else {
          previousObjectPosition.copy(getObjectVirtualPosition(focusedObject.mesh, controls));
        }
        focusedObject.mesh.updateWorldMatrix(true, false);
        focusedObject.mesh.getWorldQuaternion(previousObjectQuat);
        hasPreviousQuat = true;
        const doneData = focusedObject.data as Partial<CelestialBodyData> & {
          isExoplanet?: boolean;
        };
        if (focusedObject.type === 'sun') {
          lastFocusedScale = config.sunScale;
        } else if (
          (focusedObject.type === 'planet' || focusedObject.type === 'moon') &&
          !doneData.isExoplanet
        ) {
          lastFocusedScale = config.planetScale;
        } else {
          lastFocusedScale = 0;
        }
      }

      // Reset momentum to prevent jumps
      if (controls.resetMomentum) {
        controls.resetMomentum();
      }

      controls.enabled = !externalControlsOverride;
    }

    // Controls update loop handles camera sync automatically.
    return;
  }

  // Tracking logic
  if (focusedObject && !isAnimating) {
    if (!focusedObject.mesh.visible) {
      exitFocusMode(controls);
      return;
    }

    // Prevents conflict between Tracking and User Interaction/Momentum
    // If controls are not IDLE (0), user is dragging or momentum is active.
    // We pause tracking to avoid "fighting" the physics which causes acceleration glitches.
    // STATE.IDLE is 0.

    // REMOVED CHECK: For fast moving probes (zoomed in), we MUST continue tracking even during interaction.
    // Applying delta to both camera and target preserves relative view, so rotation should be safe.

    // Get current virtual position of target (the planet/probe)
    let currentObjectPosition: THREE.Vector3;
    if (
      focusedObject.type === 'probe' &&
      focusedObject.data &&
      (focusedObject.data as MissionData).id
    ) {
      const state = getProbeWorldState((focusedObject.data as MissionData).id, config.date);
      if (state) currentObjectPosition = state.position.clone();
      else currentObjectPosition = getObjectVirtualPosition(focusedObject.mesh, controls);
    } else {
      currentObjectPosition = getObjectVirtualPosition(focusedObject.mesh, controls);
    }

    // DYNAMIC ZOOM SENSITIVITY & SURFACE APPROACH TUNING
    // Adjust zoom speed, rotation speed, minDistance, and near-plane smoothly near planetary surfaces
    // (Skipped when Free-Fly / Surface Mode owns camera controls so we never fight its pose or near-plane)
    if (!externalControlsOverride && focusedObject.type !== 'probe') {
      const data = focusedObject.data as Partial<CelestialBodyData> & { isExoplanet?: boolean };
      const radius = data.radius || 5;
      let currentScale = 1;
      if (focusedObject.type === 'sun') currentScale = config.sunScale;
      else if ((focusedObject.type === 'planet' || focusedObject.type === 'moon') && !data.isExoplanet)
        currentScale = config.planetScale;

      const visualRadius = radius * currentScale;
      const s2Globe = getS2GlobeForMesh(focusedObject.mesh);
      const hasS2Globe = !!s2Globe;

      let dist = 0;
      if (controls.getVirtualPosition && controls.getVirtualTarget) {
        dist = controls.getVirtualPosition().distanceTo(controls.getVirtualTarget());
      } else {
        dist = camera.position.distanceTo(controls.target);
      }

      // Compute true local surface radius directly beneath the camera when S2 terrain is active
      let localSurfaceRadius = visualRadius * (hasS2Globe && config.enableS2Terrain ? 1.007 : 1.05);
      if (s2Globe && config.enableS2Terrain && s2Globe.isS2Active()) {
        const sample = s2Globe.sampleSurfaceRadiusMultiplier(camera);
        if (sample) {
          // 120 meters clearance above exact 3D terrain relief in Orbit mode so the camera stops
          // cleanly above mountains/cities without near-plane grazing or sinking underground
          const clearanceMult = 120.0 / sample.meanRadiusMeters;
          localSurfaceRadius = visualRadius * (sample.surfaceMult + clearanceMult);
        }
      }

      // Keep minDistance synced with dynamic planetScale and exact local 3D terrain height
      if (controls.minDistance !== undefined) {
        controls.minDistance = localSurfaceRadius;
      }

      // Enforce hard surface collision floor every frame (even when panning across rising mountains!)
      if (dist > 0 && dist < localSurfaceRadius && controls.getVirtualPosition && controls.getVirtualTarget && controls.setVirtualPosition) {
        const vPos = controls.getVirtualPosition();
        const vTgt = controls.getVirtualTarget();
        const radial = vPos.clone().sub(vTgt);
        if (radial.lengthSq() > 1e-24) {
          radial.normalize().multiplyScalar(localSurfaceRadius);
          controls.setVirtualPosition(vTgt.clone().add(radial));
          dist = localSurfaceRadius;
        }
      }

      const trueAltitude = Math.max(0, dist - localSurfaceRadius);
      const altRatio = Math.max(0.00001, trueAltitude / Math.max(visualRadius, 1e-12));

      if (controls.scaleFactor !== undefined) {
        if (dist < visualRadius * 2.0) {
          controls.scaleFactor = 1.0 + Math.min(0.05, Math.max(0.0008, altRatio * 0.14));
        } else if (dist < visualRadius * 5.0) {
          controls.scaleFactor = 1.05; // Medium
        } else {
          controls.scaleFactor = 1.1; // Standard
        }
      }

      // Match angular orbit rotation speed to the visible ground arc across the viewport
      // (narrow portrait smartphones have smaller trackball radius, so scale down gently from altRatio < 1.0)
      if (controls.rotateSpeed !== undefined) {
        const isNarrowViewport = typeof window !== 'undefined' && window.innerWidth <= 768;
        const baseRotate = isNarrowViewport ? 0.34 : 0.5;
        controls.rotateSpeed =
          altRatio < 1.0
            ? Math.max(0.0003, baseRotate * Math.min(1.0, altRatio * 0.72))
            : baseRotate;
      }

      // Tighten near-plane dynamically on close approaches (including trueAltitude === 0 at minDistance!)
      // so front ground tiles are never sliced away by the near clip plane
      if (camera instanceof THREE.PerspectiveCamera) {
        const surfaceClearance = Math.max(
          trueAltitude,
          Math.max(0, localSurfaceRadius - visualRadius),
          visualRadius * 1e-6
        );
        const targetNear =
          trueAltitude < visualRadius * 0.05
            ? Math.min(1e-7, Math.max(1e-11, surfaceClearance * 0.05))
            : 1e-7;
        if (Math.abs(camera.near - targetNear) > targetNear * 0.15) {
          camera.near = targetNear;
          camera.updateProjectionMatrix();
        }
      }
    } else if (camera instanceof THREE.PerspectiveCamera) {
      // Match foregroundCamera.near (1e-10 = 30cm) during probe focus so world-space trajectory
      // lines pass continuously right through the 30m-distant spacecraft without a 300m near-clip gap
      if (camera.near > 1e-10) {
        camera.near = 1e-10;
        camera.updateProjectionMatrix();
      }
    }

    // Calculate actual movement of the object since last frame
    const delta = new THREE.Vector3().subVectors(currentObjectPosition, previousObjectPosition);

    // Filter out huge jumps (e.g. initial rebase or teleport)
    if (delta.lengthSq() > 0 && delta.lengthSq() < 1000000) {
      // Apply delta to both Camera and Target to move them together
      // This maintains the relative camera position to the object (following)
      if (controls.offsetVirtualCamera) {
        controls.offsetVirtualCamera(delta);
      } else if (
        controls.setVirtualPosition &&
        controls.getVirtualPosition &&
        controls.getVirtualTarget &&
        controls.setVirtualTarget
      ) {
        const camPos = controls.getVirtualPosition();
        const targetPos = controls.getVirtualTarget();

        camPos.add(delta);
        targetPos.add(delta);

        controls.setVirtualPosition(camPos);
        controls.setVirtualTarget(targetPos);
      } else {
        camera.position.add(delta);
        controls.target.add(delta);
      }
    }

    previousObjectPosition.copy(currentObjectPosition);

    // Keep focused Solar System planet/moon/sun framed smoothly when global planetScale/sunScale changes
    // (e.g. toggling Artistic <-> Realistic 1:1 in Finder or System tab)
    if (
      !externalControlsOverride &&
      focusedObject.type !== 'probe' &&
      focusedObject.type !== 'star'
    ) {
      const scaleData = focusedObject.data as Partial<CelestialBodyData> & {
        isExoplanet?: boolean;
      };
      if (!scaleData.isExoplanet) {
        const activeScale =
          focusedObject.type === 'sun' ? config.sunScale : config.planetScale;
        if (
          lastFocusedScale > 0 &&
          activeScale > 0 &&
          Math.abs(activeScale - lastFocusedScale) / lastFocusedScale > 1e-4
        ) {
          const baseRadius = scaleData.radius || 5;
          const oldVisualRadius = baseRadius * lastFocusedScale;
          const newVisualRadius = baseRadius * activeScale;
          const scaleRatio = activeScale / lastFocusedScale;
          const hasS2 = !!getS2GlobeForMesh(focusedObject.mesh);
          const minSafeRadius =
            newVisualRadius * (hasS2 && config.enableS2Terrain ? 1.02 : 1.08);

          const camPos = controls.getVirtualPosition
            ? controls.getVirtualPosition()
            : camera.position.clone();
          const offset = camPos.clone().sub(currentObjectPosition);
          const oldDist = offset.length();

          if (oldDist > 0) {
            let newDist = oldDist;
            if (oldDist < oldVisualRadius * 80) {
              // Preserve apparent angular framing when inspecting the body
              newDist = Math.max(oldDist * scaleRatio, minSafeRadius);
            } else if (oldDist < minSafeRadius * 1.4) {
              // Ensure wide-view camera never ends up clipped inside a newly enlarged planet
              newDist = minSafeRadius * 1.4;
            }

            if (Math.abs(newDist - oldDist) > 1e-12) {
              offset.multiplyScalar(newDist / oldDist);
              const nextCamPos = currentObjectPosition.clone().add(offset);
              if (controls.setVirtualPosition && controls.setVirtualTarget) {
                controls.setVirtualPosition(nextCamPos);
                controls.setVirtualTarget(currentObjectPosition);
              } else {
                camera.position.copy(nextCamPos);
                controls.target.copy(currentObjectPosition);
              }
              if (controls.minDistance !== undefined) {
                controls.minDistance = minSafeRadius;
              }
              if (camera instanceof THREE.PerspectiveCamera) {
                const newAlt = Math.max(0, newDist - minSafeRadius);
                const nextNear =
                  newAlt > 0 && newAlt < 1e-4 ? Math.max(1e-11, newAlt * 0.08) : 1e-7;
                if (Math.abs(camera.near - nextNear) > nextNear * 0.1) {
                  camera.near = nextNear;
                  camera.updateProjectionMatrix();
                }
              }
            }
          }
        }
        lastFocusedScale = activeScale;
      }
    }

    // Co-rotate camera with the focused body's spin when Geostationary / Stationary Mode is active
    focusedObject.mesh.updateWorldMatrix(true, false);
    focusedObject.mesh.getWorldQuaternion(tempCurrQuat);
    if (stationaryLock && hasPreviousQuat) {
      tempInvPrevQuat.copy(previousObjectQuat).invert();
      tempDeltaQuat.copy(tempCurrQuat).multiply(tempInvPrevQuat).normalize();
      if (Math.abs(tempDeltaQuat.w) < 0.99999999999) {
        if (controls.rotateVirtualCameraAroundTarget) {
          controls.rotateVirtualCameraAroundTarget(tempDeltaQuat, currentObjectPosition);
        } else {
          const off = camera.position.clone().sub(currentObjectPosition).applyQuaternion(tempDeltaQuat);
          camera.position.copy(currentObjectPosition).add(off);
          camera.up.applyQuaternion(tempDeltaQuat).normalize();
          camera.quaternion.premultiply(tempDeltaQuat).normalize();
        }
      }
    }
    previousObjectQuat.copy(tempCurrQuat);
    hasPreviousQuat = true;
  }
}

/**
 * Helper to get the "Virtual" world position of a mesh
 * Handles both OriginAware and standard controls
 */
function getObjectVirtualPosition(
  mesh: THREE.Object3D,
  controls: OriginAwareControls
): THREE.Vector3 {
  if (typeof mesh.userData?.getVirtualPosition === 'function') {
    return (mesh.userData.getVirtualPosition as () => THREE.Vector3)();
  }

  const scenePos = new THREE.Vector3();
  mesh.getWorldPosition(scenePos);

  if (controls.localToWorld) {
    return controls.localToWorld(scenePos);
  }
  return scenePos;
}

/**
 * Focuses the camera on a specific object
 */
export function focusOnObject(
  targetObject: FocusableObject,
  camera: THREE.Camera,
  controls: OriginAwareControls,
  screenFraction: number = TARGET_SCREEN_FRACTION,
  viewDirection?: THREE.Vector3
): void {
  if (!targetObject) return;
  clearActiveDeepSpaceTarget();
  if (focusedObject && focusedObject !== targetObject) {
    disableHighRes(focusedObject);
    stationaryLock = false;
  }

  focusedObject = targetObject;
  hasPreviousQuat = false;
  lastFocusedScale = 0;

  // Auto-reveal hidden moons or dwarf planets when explicitly focused (e.g. Enceladus, Mimas, Pluto)
  if (targetObject.mesh && !targetObject.mesh.visible) {
    targetObject.mesh.visible = true;
    const bodyData = targetObject.data as { category?: string; type?: string } | undefined;
    let changedVisibilityFlag = false;
    if (targetObject.type === 'moon') {
      if (bodyData?.category === 'major' && !config.showMajorMoons) {
        config.showMajorMoons = true;
        changedVisibilityFlag = true;
      } else if (bodyData?.category === 'small' && !config.showSmallMoons) {
        config.showSmallMoons = true;
        changedVisibilityFlag = true;
      } else if (!config.showLargestMoons) {
        config.showLargestMoons = true;
        changedVisibilityFlag = true;
      }
    } else if (bodyData?.type === 'dwarf' && !config.showDwarfPlanets) {
      config.showDwarfPlanets = true;
      changedVisibilityFlag = true;
    }
    if (changedVisibilityFlag && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    }
  }

  // Apply 1:1 Real <-> Artistic auto-scale BEFORE computing visualRadius & framing distance!
  syncAutoRealScaleForTarget(targetObject);

  const isExoplanet = Boolean((targetObject.data as { isExoplanet?: boolean }).isExoplanet);
  if (targetObject.type !== 'probe' && targetObject.type !== 'star' && !isExoplanet) {
    enableHighRes(focusedObject);
    // Safe access to 'name' property
    const data = targetObject.data as Partial<CelestialBodyData>;
    if (data.name) {
      textureManager.loadHighRes(data.name);
    }
  }

  // Calculate target position in Virtual Space
  let worldPos: THREE.Vector3;
  if (targetObject.type === 'probe' && targetObject.data && (targetObject.data as MissionData).id) {
    const state = getProbeWorldState((targetObject.data as MissionData).id, config.date);
    worldPos = state
      ? state.position.clone()
      : getObjectVirtualPosition(targetObject.mesh, controls);
  } else {
    worldPos = getObjectVirtualPosition(targetObject.mesh, controls);
  }

  // Calculate Visual Radius
  const data = targetObject.data as Partial<CelestialBodyData> & { isExoplanet?: boolean };
  const radius = data.radius || 5;
  let currentScale = 1;
  if (targetObject.type === 'sun') currentScale = config.sunScale;
  else if ((targetObject.type === 'planet' || targetObject.type === 'moon') && !data.isExoplanet)
    currentScale = config.planetScale;

  const visualRadius = radius * currentScale;

  // Calculate Distance
  const fovInRadians = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
  let distance = visualRadius / Math.sin((fovInRadians * screenFraction) / 2);
  // Normalized spacecraft have PROBE_RADIUS = 2.0e-9 (~12m bounding diameter); frame at ~9e-9..11e-9 (~30m)
  if (targetObject.type === 'probe') distance = Math.max(distance, visualRadius * 4.5);

  Logger.log('Focus Debug:', {
    name: (targetObject.data as { name?: string }).name,
    radius,
    currentScale,
    visualRadius,
    calcDistance: distance,
    screenFraction,
  });

  // Offset
  let offset: THREE.Vector3;

  if (targetObject.type === 'probe') {
    // Chase Camera: Behind and slightly above using the exact Ecliptic-aligned direction
    const missionId = (targetObject.data as { id: string }).id;
    const state = getProbeWorldState(missionId, config.date);
    const direction = new THREE.Vector3(0, 0, 1); // Default fallback

    if (state?.direction) {
      direction.copy(state.direction);
    }

    // 3/4 hero chase camera: slightly behind, to the side, and elevated above the flight path
    // so the spacecraft silhouette AND the trajectory line passing through its center are both crisp
    const up = new THREE.Vector3(0, 1, 0);
    if (Math.abs(direction.dot(up)) > 0.99) {
      up.set(1, 0, 0); // Gimbal lock fallback when direction is vertical
    }
    const right = new THREE.Vector3().crossVectors(direction, up).normalize();
    const orthoUp = new THREE.Vector3().crossVectors(right, direction).normalize();

    const backDist = distance * 0.85;
    const sideDist = distance * 0.45;
    const upDist = distance * 0.28;

    offset = direction
      .clone()
      .multiplyScalar(-backDist)
      .addScaledVector(right, sideDist)
      .addScaledVector(orthoUp, upDist);
  } else if (viewDirection && viewDirection.lengthSq() > 1e-12) {
    // Explicit hero view direction (e.g. sunlit eclipse side of Earth)
    offset = viewDirection.clone().normalize().multiplyScalar(distance);
  } else {
    // Standard Diagonal view for planets
    const angle = Math.PI / 6;
    offset = new THREE.Vector3(
      distance * Math.cos(angle),
      distance * Math.sin(angle),
      distance * Math.cos(angle)
    );
  }

  // Capture Start State
  if (controls.getVirtualPosition && controls.getVirtualTarget) {
    animationStartPosition.copy(controls.getVirtualPosition());
    animationStartTarget.copy(controls.getVirtualTarget());
  } else {
    animationStartPosition.copy(camera.position);
    animationStartTarget.copy(controls.target);
  }

  // Calculate End State
  animationEndPosition.copy(worldPos).add(offset);
  animationEndTarget.copy(worldPos);

  isAnimating = true;
  animationStartTime = performance.now();
  controls.enabled = false;

  if (controls.enablePan !== undefined) controls.enablePan = false;

  // Adjust Control Sensitivity
  if (controls.scaleFactor !== undefined) {
    if (targetObject.type === 'probe') {
      controls.scaleFactor = 1.02; // Slower/finer zoom for small probes
    } else {
      controls.scaleFactor = 1.1; // Standard zoom speed
    }
  }

  // Reduce Rotation Speed for smoother inspection
  if (controls.rotateSpeed !== undefined) {
    controls.rotateSpeed = 0.5; // Increased from 0.05 to 0.5 for better responsiveness
  }

  const objectName = (targetObject.data as Partial<CelestialBodyData>).name || 'Object';

  // CLAMP ZOOM: Prevent camera from clipping through the surface
  if (controls.minDistance !== undefined) {
    if (targetObject.type === 'probe') {
      // Allow close inspection down to 1.6x normalized probe radius (~10m around ~12m spacecraft) without hull clipping
      controls.minDistance = Math.max(visualRadius * 1.6, 3.2e-9);
      if (camera instanceof THREE.PerspectiveCamera && camera.near > 1e-10) {
        camera.near = 1e-10;
        camera.updateProjectionMatrix();
      }
    } else {
      const hasS2Globe = !!getS2GlobeForMesh(targetObject.mesh);
      // 1.007x for S2 high-res terrain (~12km Moon / ~24km Mars, safely above highest peaks), 1.05x otherwise
      controls.minDistance = visualRadius * (hasS2Globe && config.enableS2Terrain ? 1.007 : 1.05);
    }
  }

  showFocusNotification(objectName);
  emitFocusChange();
}

export function isStationaryFocusActive(mesh?: THREE.Object3D): boolean {
  if (!focusedObject || !stationaryLock) return false;
  if (mesh && focusedObject.mesh !== mesh) return false;
  return true;
}

export function setStationaryFocus(enabled: boolean, silent: boolean = false): void {
  if (!focusedObject) {
    stationaryLock = false;
    emitFocusChange();
    return;
  }
  stationaryLock = enabled;
  if (enabled) {
    focusedObject.mesh.updateWorldMatrix(true, false);
    focusedObject.mesh.getWorldQuaternion(previousObjectQuat);
    hasPreviousQuat = true;
    const cancelData = focusedObject.data as Partial<CelestialBodyData> & {
      isExoplanet?: boolean;
    };
    if (focusedObject.type === 'sun') {
      lastFocusedScale = config.sunScale;
    } else if (
      (focusedObject.type === 'planet' || focusedObject.type === 'moon') &&
      !cancelData.isExoplanet
    ) {
      lastFocusedScale = config.planetScale;
    } else {
      lastFocusedScale = 0;
    }
  }
  if (!silent) {
    const name = (focusedObject.data as Partial<CelestialBodyData>).name || 'Object';
    const modeLabel = name === 'Earth' ? 'Geostationary' : 'Stationary';
    showFocusNotification(enabled ? `${modeLabel} Lock: ${name}` : `Free Orbit: ${name}`);
  }
  emitFocusChange();
}

/**
 * Toggles Geostationary / Surface-Stationary co-rotation for a celestial body.
 * If not yet focused on that body, flies straight to it and activates stationary lock on arrival.
 */
export function toggleStationaryFocus(
  targetObject: FocusableObject,
  camera: THREE.Camera,
  controls: OriginAwareControls
): boolean {
  const alreadyFocused = focusedObject && focusedObject.mesh === targetObject.mesh;
  if (alreadyFocused) {
    setStationaryFocus(!stationaryLock);
    return stationaryLock;
  }

  focusOnObject(targetObject, camera, controls);
  stationaryLock = true;
  targetObject.mesh.updateWorldMatrix(true, false);
  targetObject.mesh.getWorldQuaternion(previousObjectQuat);
  hasPreviousQuat = true;
  const name = (targetObject.data as Partial<CelestialBodyData>).name || 'Object';
  const modeLabel = name === 'Earth' ? 'Geostationary' : 'Stationary';
  showFocusNotification(`${modeLabel}: ${name}`);
  emitFocusChange();
  return true;
}

/**
 * Recenters focus
 */
export function recenterFocus(camera: THREE.Camera, controls: OriginAwareControls): void {
  if (!focusedObject) return;

  const worldPos = getObjectVirtualPosition(focusedObject.mesh, controls);

  let currentTarget: THREE.Vector3;
  if (controls.getVirtualTarget) {
    currentTarget = controls.getVirtualTarget();
  } else {
    currentTarget = controls.target.clone();
  }

  const panOffset = new THREE.Vector3().subVectors(currentTarget, worldPos);
  if (panOffset.lengthSq() < 0.0001) return;

  if (controls.getVirtualPosition) {
    animationStartPosition.copy(controls.getVirtualPosition());
  } else {
    animationStartPosition.copy(camera.position);
  }
  animationStartTarget.copy(currentTarget);

  // End State: Camera stays put (virtual), Target centers on object (virtual)
  animationEndPosition.copy(animationStartPosition);
  animationEndTarget.copy(worldPos);

  animationStartTime = performance.now();
  isAnimating = true;
  controls.enabled = false;

  // Ensure sensitivity is correct (in case we switched context somehow, though focusOnObject should handle it)
  if (controls.scaleFactor !== undefined && focusedObject.type === 'probe') {
    controls.scaleFactor = 1.02;
  }
  if (controls.rotateSpeed !== undefined) {
    controls.rotateSpeed = 0.05;
  }

  showFocusNotification('View Recentered');
}

/**
 * Looks at object (rotates view)
 */
function lookAtObject(
  targetMesh: THREE.Object3D,
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  const worldPos = getObjectVirtualPosition(targetMesh, controls);

  if (controls.getVirtualPosition && controls.getVirtualTarget) {
    animationStartPosition.copy(controls.getVirtualPosition());
    animationStartTarget.copy(controls.getVirtualTarget());
  } else {
    animationStartPosition.copy(camera.position);
    animationStartTarget.copy(controls.target);
  }

  animationEndPosition.copy(animationStartPosition); // Keep camera pos
  animationEndTarget.copy(worldPos); // New target

  animationStartTime = performance.now();
  isAnimating = true;
  controls.enabled = false;

  showFocusNotification('Looking at Target');
}

export function exitFocusMode(
  controls: OriginAwareControls,
  suppressFeedback: boolean = false
): void {
  if (focusedObject) {
    disableHighRes(focusedObject);
    focusedObject = null;
  }
  stationaryLock = false;
  hasPreviousQuat = false;
  lastFocusedScale = 0;
  emitFocusChange();
  controls.enabled = !externalControlsOverride;
  if (controls.enablePan !== undefined) controls.enablePan = true;

  // Restore default sensitivity
  if (controls.scaleFactor !== undefined) {
    controls.scaleFactor = 1.1;
  }
  if (controls.rotateSpeed !== undefined) {
    controls.rotateSpeed = 1.0;
  }
  if (controls.minDistance !== undefined) {
    controls.minDistance = 0;
  }
  const camerasToReset = [controls.object, (controls as { _realCamera?: THREE.Camera })._realCamera];
  for (const cam of camerasToReset) {
    if (cam instanceof THREE.PerspectiveCamera && cam.near !== 1e-7) {
      cam.near = 1e-7;
      cam.updateProjectionMatrix();
    }
  }

  if (!suppressFeedback) {
    showFocusNotification('Focus mode deactivated');
  }
}

// NOTE: findObjectAtPosition uses raycasting which operates in Scene Space.
// No virtual coordinate conversion needed since camera is at origin and objects are shifted.

function enableHighRes(objectWrapper: FocusableObject): void {
  if (!objectWrapper || !objectWrapper.mesh) return;
  // Already upgraded to high-res geometry: avoid allocating & leaking a second SphereGeometry
  if (objectWrapper.originalGeometry) return;
  const currentGeo = (objectWrapper.mesh as THREE.Mesh).geometry;
  // Do not overwrite an active 7/8 interior cutaway or custom non-spherical body (Arrokoth, Haumea)
  if (currentGeo?.userData?.isCutawayGeo || currentGeo?.userData?.preserveCustomShape) return;

  objectWrapper.originalGeometry = currentGeo;
  const radius =
    (objectWrapper.data as Partial<CelestialBodyData>).radius ||
    (objectWrapper.type === 'sun' ? 4.65 : 5);
  const highResGeo = new THREE.SphereGeometry(radius, 128, 128);
  (objectWrapper.mesh as THREE.Mesh).geometry = highResGeo;
}

function disableHighRes(objectWrapper: FocusableObject): void {
  if (!objectWrapper || !objectWrapper.mesh || !objectWrapper.originalGeometry) return;
  const currentGeo = (objectWrapper.mesh as THREE.Mesh).geometry;
  // Never dispose or replace an active 7/8 cutaway geometry; PlanetaryCutawaysController manages it
  if (currentGeo?.userData?.isCutawayGeo) {
    delete objectWrapper.originalGeometry;
    return;
  }
  currentGeo.dispose();
  (objectWrapper.mesh as THREE.Mesh).geometry = objectWrapper.originalGeometry;
  delete objectWrapper.originalGeometry;
}

function findObjectAtPosition(
  mouseX: number,
  mouseY: number,
  camera: THREE.Camera,
  _controls: OriginAwareControls,
  planets: PlanetWrapper[],
  sun: THREE.Mesh | null
): FocusableObject | null {
  // Raycasting works in Scene Space (Visual)
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  mouse.x = (mouseX / window.innerWidth) * 2 - 1;
  mouse.y = -(mouseY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  const interactableObjects: THREE.Object3D[] = [];
  const objectMap = new Map<string, FocusableObject>();

  if (sun) {
    interactableObjects.push(sun);
    objectMap.set(sun.uuid, {
      mesh: sun,
      data: { name: 'Sun', radius: 4.65 } as CelestialBodyData,
      type: 'sun',
    });
  }

  planets.forEach((planet) => {
    if (planet.mesh?.visible) {
      interactableObjects.push(planet.mesh);
      objectMap.set(planet.mesh.uuid, {
        mesh: planet.mesh,
        data: planet.data,
        type: 'planet',
      });
      planet.moons?.forEach((moon: MoonWrapper) => {
        if (moon.mesh?.visible) {
          interactableObjects.push(moon.mesh);
          objectMap.set(moon.mesh.uuid, {
            mesh: moon.mesh,
            data: moon.data,
            type: 'moon',
          });
        }
      });
    }
  });

  const extraTargets: FocusableObject[] = [];
  for (const provider of extraClickTargetProviders) {
    for (const target of provider()) {
      if (target.mesh?.visible) {
        target.mesh.updateWorldMatrix(true, false);
        extraTargets.push(target);
        interactableObjects.push(target.mesh);
        objectMap.set(target.mesh.uuid, target);
      }
    }
  }

  const intersects = raycaster.intersectObjects(interactableObjects, false);
  if (intersects.length > 0) {
    // Prefer small front-facing spacecraft / DSN stations / spaceports sitting on or above
    // a planet's surface when the user clicks right on their visual beacon or target ring.
    const primaryDist = intersects[0].distance;
    const primaryHit = objectMap.get(intersects[0].object.uuid) || null;
    if (primaryHit && !extraTargets.includes(primaryHit) && extraTargets.length > 0) {
      let bestExtra: FocusableObject | null = null;
      let bestPx = 18;
      const wp = new THREE.Vector3();
      const proj = new THREE.Vector3();
      for (const extra of extraTargets) {
        extra.mesh.getWorldPosition(wp);
        const distToCam = wp.distanceTo(camera.position);
        if (distToCam > primaryDist * 1.035) continue; // Occluded behind planet
        proj.copy(wp).project(camera);
        if (proj.z < -1 || proj.z > 1) continue;
        const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
        const pxDist = Math.hypot(mouseX - sx, mouseY - sy);
        if (pxDist < bestPx) {
          bestPx = pxDist;
          bestExtra = extra;
        }
      }
      if (bestExtra) return bestExtra;
    }
    return primaryHit;
  }

  // Fallback: Proximity (Screen Space) — skip Solar System bodies once far into interstellar/extragalactic space
  // (> 50 ly) so sub-pixel planets at the origin never hijack clicks on Milky Way / extragalactic galaxies!
  const vCamPos = _controls.getVirtualPosition?.();
  if (vCamPos && vCamPos.length() > 50 * (20626.48 / 3.261563777)) {
    return null;
  }

  let closestObject: FocusableObject | null = null;
  let closestDistance = SCREEN_HIT_RADIUS;

  const checkObject = (
    mesh: THREE.Object3D,
    objectData: CelestialBodyData | MoonData | StarData | Record<string, unknown>,
    objectType: 'sun' | 'planet' | 'moon' | 'star' | 'probe'
  ) => {
    if (!mesh || !mesh.position || !mesh.visible) return;
    const worldPos = new THREE.Vector3();
    mesh.getWorldPosition(worldPos); // Scene Space
    const projected = worldPos.clone().project(camera);
    if (projected.z > 1 || projected.z < -1) return;
    const screenX = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const screenY = (-(projected.y * 0.5) + 0.5) * window.innerHeight;
    const dx = mouseX - screenX;
    const dy = mouseY - screenY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestObject = { mesh, data: objectData, type: objectType };
    }
  };

  if (sun) checkObject(sun, { name: 'Sun', radius: 4.65 } as CelestialBodyData, 'sun');
  planets.forEach((planet) => {
    checkObject(planet.mesh, planet.data, 'planet');
    planet.moons?.forEach((moon: MoonWrapper) => {
      checkObject(moon.mesh, moon.data, 'moon');
    });
  });
  for (const target of extraTargets) {
    checkObject(target.mesh, target.data, target.type);
  }

  return closestObject;
}

export function showFocusNotification(message: string): void {
  let notification = document.getElementById('focus-notification');
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'focus-notification';
    notification.style.cssText = `
            position: fixed;
            top: 58px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(6, 10, 18, 0.84);
            border: 1px solid rgba(130, 190, 255, 0.22);
            color: #eaf4ff;
            padding: 8px 18px;
            border-radius: 999px;
            font-family: var(--font-family, 'Inter', sans-serif);
            font-size: 12.5px;
            letter-spacing: 0.02em;
            z-index: 2100;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.22s ease;
            box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
        `;
    document.body.appendChild(notification);
  }
  notification.textContent = message;
  notification.style.opacity = '1';
  if (focusToastTimer !== null) {
    window.clearTimeout(focusToastTimer);
  }
  focusToastTimer = window.setTimeout(() => {
    if (notification) notification.style.opacity = '0';
    focusToastTimer = null;
  }, 2100);
}

export function setExternalControlsOverride(active: boolean): void {
  externalControlsOverride = active;
}

export function isFocusAnimating(): boolean {
  return isAnimating;
}

export function cancelFocusAnimation(controls: OriginAwareControls): void {
  if (!isAnimating) return;
  isAnimating = false;
  if (focusedObject) {
    if (
      focusedObject.type === 'probe' &&
      focusedObject.data &&
      (focusedObject.data as MissionData).id
    ) {
      const state = getProbeWorldState((focusedObject.data as MissionData).id, config.date);
      if (state) previousObjectPosition.copy(state.position);
      else previousObjectPosition.copy(getObjectVirtualPosition(focusedObject.mesh, controls));
    } else {
      previousObjectPosition.copy(getObjectVirtualPosition(focusedObject.mesh, controls));
    }
    focusedObject.mesh.updateWorldMatrix(true, false);
    focusedObject.mesh.getWorldQuaternion(previousObjectQuat);
    hasPreviousQuat = true;
    const cancelData = focusedObject.data as Partial<CelestialBodyData> & {
      isExoplanet?: boolean;
    };
    if (focusedObject.type === 'sun') {
      lastFocusedScale = config.sunScale;
    } else if (
      (focusedObject.type === 'planet' || focusedObject.type === 'moon') &&
      !cancelData.isExoplanet
    ) {
      lastFocusedScale = config.planetScale;
    } else {
      lastFocusedScale = 0;
    }
  }
  controls.resetMomentum?.();
  controls.enabled = !externalControlsOverride;
}

export interface FocusedSurfaceMetrics {
  bodyCenter: THREE.Vector3;
  visualRadius: number;
  localSurfaceRadius: number;
  meanRadiusMeters: number;
  altitudeScene: number;
  altitudeMeters: number;
  surfaceNormal: THREE.Vector3;
  hasS2Globe: boolean;
}

/**
 * Computes exact real-time altitude above the focused body's local S2 3D terrain (or visual sphere)
 * and outward surface normal for Surface Mode and Flight-HUD telemetry.
 */
export function getFocusedSurfaceMetrics(
  camera: THREE.Camera,
  controls: OriginAwareControls
): FocusedSurfaceMetrics | null {
  if (!focusedObject || focusedObject.type === 'probe' || focusedObject.type === 'star') {
    return null;
  }
  const data = focusedObject.data as Partial<CelestialBodyData> & { isExoplanet?: boolean };
  const radius = data.radius || 5;
  let currentScale = 1;
  if (focusedObject.type === 'sun') currentScale = config.sunScale;
  else if ((focusedObject.type === 'planet' || focusedObject.type === 'moon') && !data.isExoplanet) {
    currentScale = config.planetScale;
  }
  const visualRadius = Math.max(radius * currentScale, 1e-12);
  const bodyCenter = getObjectVirtualPosition(focusedObject.mesh, controls);
  const camPos = controls.getVirtualPosition
    ? controls.getVirtualPosition()
    : camera.position.clone();
  const offset = camPos.clone().sub(bodyCenter);
  const dist = offset.length();
  const surfaceNormal = dist > 1e-12 ? offset.clone().divideScalar(dist) : new THREE.Vector3(0, 1, 0);

  const s2Globe = getS2GlobeForMesh(focusedObject.mesh);
  const hasS2Globe = !!s2Globe;
  let meanRadiusMeters =
    focusedObject.type === 'sun' ? 696340000 : (typeof data.radius === 'number' && data.radius > 0 ? data.radius * 6371000 : 6371000);
  let localSurfaceRadius = visualRadius * (hasS2Globe && config.enableS2Terrain ? 1.001 : 1.01);

  if (s2Globe && config.enableS2Terrain && s2Globe.isS2Active()) {
    const sample = s2Globe.sampleSurfaceRadiusMultiplier(camera);
    if (sample) {
      meanRadiusMeters = sample.meanRadiusMeters;
      localSurfaceRadius = visualRadius * sample.surfaceMult;
    }
  } else {
    const realRadiusKm = (data as { realRadiusKm?: number }).realRadiusKm;
    if (typeof realRadiusKm === 'number' && realRadiusKm > 0) {
      meanRadiusMeters = realRadiusKm * 1000;
    }
  }

  const altitudeScene = Math.max(0, dist - localSurfaceRadius);
  const altitudeMeters = (altitudeScene / visualRadius) * meanRadiusMeters;

  return {
    bodyCenter,
    visualRadius,
    localSurfaceRadius,
    meanRadiusMeters,
    altitudeScene,
    altitudeMeters,
    surfaceNormal,
    hasS2Globe,
  };
}

export function isFocusModeActive(): boolean {
  return focusedObject !== null;
}

export function getFocusedObject(): FocusableObject | null {
  return focusedObject;
}
