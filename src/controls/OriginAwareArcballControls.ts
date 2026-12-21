/**
 * @file OriginAwareArcballControls.ts
 * @description Extended ArcballControls that keeps camera near origin for precision.
 *
 * This class extends Three.js ArcballControls to solve floating-point precision issues
 * at astronomical distances. It uses a "Proxy Camera" pattern:
 *
 * 1. The controls operate on a private `_virtualCamera` object.
 * 2. This virtual camera effectively moves through the universe (large coordinates).
 * 3. We sync the state to the real `camera` and `universeGroup` for rendering:
 *    - Real Camera stays at (0,0,0) with correct rotation/zoom
 *    - Universe Group moves oppposite to the Virtual Camera position
 *
 * This ensures the controls maintain consistent internal state (rotation pivots, etc.)
 * while the GPU sees small coordinates for accurate rendering.
 */

import * as THREE from 'three';
import { ArcballControls } from 'three/examples/jsm/controls/ArcballControls.js';

export class OriginAwareArcballControls extends ArcballControls {
  _realCamera: THREE.Camera;
  _virtualCamera: THREE.Camera;
  universeGroup: THREE.Group;
  originAwareEnabled: boolean;
  private _galacticPivot: THREE.Vector3 = new THREE.Vector3();
  private _lastPinchDist: number = 0;
  private _pinchLogVel: number = 0;
  private _isPinching: boolean = false;
  private _twoFingerPinched: boolean = false;
  private _pinchInitDist: number = 0;
  private _lastTwoFingerEndMs: number = 0;

  // Declare properties/methods from ArcballControls that might be missing in type definitions
  declare _gizmos: THREE.Group;
  declare _cameraMatrixState: THREE.Matrix4;
  declare _gizmoMatrixState: THREE.Matrix4;
  declare _timeStart: number;
  declare _timeCurrent: number;
  declare _timePrev: number;
  declare _angleCurrent: number;
  declare _anglePrev: number;
  declare _w0: number;
  declare _wCurr: number;
  declare _wPrev: number;
  declare _state: number;
  declare _tbRadius: number;
  declare _animationId: number;
  declare _touchCurrent: PointerEvent[];
  declare _devPxRatio: number;
  declare _startFingerDistance: number;
  declare _currentFingerDistance: number;
  declare _switchSensibility: number;
  declare wMax: number;

  // Declare public properties that TS claims are missing
  declare target: THREE.Vector3;
  declare object: THREE.Camera;
  declare enableDamping: boolean;
  declare enableFocus: boolean;
  declare enableZoom: boolean;
  declare scaleFactor: number;

  // Declare methods - use 'declare' to avoid emitting fields that shadow prototype methods
  declare makeGizmos: (v1: THREE.Vector3, v2: number) => void;
  declare activateGizmos: (v: boolean) => void;
  declare updateTbState: (v1: number, v2: boolean) => void;
  declare calculateTbRadius: (v1: THREE.Camera) => number;
  declare calculatePointersDistance: (p0: PointerEvent, p1: PointerEvent) => number;
  declare scale: (size: number, point: THREE.Vector3, scaleGizmos?: boolean) => THREE.Matrix4;
  // setGizmosVisible declaration removed to avoid conflict with implementation

  /**
   * Creates the origin-aware controls.
   *
   * @param {THREE.Camera} camera - The actual scene camera (will be kept at origin)
   * @param {HTMLElement} domElement - DOM element for input
   * @param {THREE.Scene} scene - The scene
   * @param {THREE.Group} universeGroup - Root group to move relative to camera
   */
  constructor(
    camera: THREE.Camera,
    domElement: HTMLElement,
    scene: THREE.Scene,
    universeGroup: THREE.Group
  ) {
    // 1. Create a virtual proxy camera for the controls to manipulate
    const virtualCamera = camera.clone();

    // Ensure up vector is correctly copied (may not be preserved in clone in Three.js 0.174+)
    virtualCamera.up.copy(camera.up);

    // 2. Initialize ArcballControls with the VIRTUAL camera
    super(virtualCamera, domElement, scene);

    this.setGizmosVisible(false);
    // Disable ArcballControls' built-in double-tap scene raycast focus: White Rabbit's own
    // focusMode.ts handles all celestial/galaxy/DSO double-clicks, whereas ArcballControls'
    // raw recursive raycast hits giant background/star shells and flings the camera away
    // from the Solar System without any selector or visual target change!
    this.enableFocus = false;
    // Cap outer cosmic zoom cleanly just beyond the 46.5 Gly Planck CMB Observable Universe horizon (~65 Gly)
    this.maxDistance = 2.05e17;

    // Prevent releasing 1 finger of a 2-finger pinch/pan from morphing into a 1-finger spin fling,
    // and cap rotational inertia to a dignified speed instead of ArcballControls' default 20 rad/s!
    this._switchSensibility = 999999;
    this.wMax = 4.0;

    /** @type {THREE.Camera} The actual render camera */
    this._realCamera = camera;

    /** @type {THREE.Camera} The proxy camera controls manipulate */
    this._virtualCamera = virtualCamera;

    /** @type {THREE.Group} */
    this.universeGroup = universeGroup;

    /** @type {boolean} Enabled by default */
    this.originAwareEnabled = true;

    // Perform initial sync
    this._syncState();
  }

  /**
   * Converts world coordinates to local (relative to universe origin).
   */
  worldToLocal(worldPos: THREE.Vector3): THREE.Vector3 {
    // If enabled, worldPos is relative to virtual camera position
    return worldPos.clone().sub(this._virtualCamera.position);
  }

  /**
   * Converts local coordinates to world.
   */
  localToWorld(localPos: THREE.Vector3): THREE.Vector3 {
    return localPos.clone().add(this._virtualCamera.position);
  }

  /**
   * Main update loop. Call this every frame.
   */
  update() {
    // 1. Update the virtual camera via parent controls
    // Using property access because internal methods might use this.object
    if (this.originAwareEnabled) {
      this.object = this._virtualCamera;
    } else {
      this.object = this._realCamera;
    }

    // 2. Let ArcballControls update custom logic (momentum, min/max distance clamping)
    // ONLY when enabled! When disabled (Free-Fly, Surface Mode, Focus animations, VR),
    // ArcballControls.update() would otherwise still clamp distance against minDistance/maxDistance
    // and violently fling the camera!
    if (this.enabled) {
      // Smooth post-pinch momentum coasting using altitude-aware scaleFactor
      if (!this._isPinching && Math.abs(this._pinchLogVel) > 0.0025) {
        this._applyScaledPinchNotches(this._pinchLogVel);
        this._pinchLogVel *= 0.84;
        if (Math.abs(this._pinchLogVel) <= 0.0025) {
          this._pinchLogVel = 0;
        }
      }
      super.update();
    } else {
      this._pinchLogVel = 0;
      this._isPinching = false;
    }

    // 3. Sync state from virtual camera to real camera/universe
    this._syncState();
  }

  /**
   * Applies transformation matrix.
   * We intercept this to ensure sync happens immediately after any transform.
   */
  applyTransformMatrix(transformation: THREE.Matrix4): void {
    // Call parent method using prototype access since types don't expose it
    const proto = Object.getPrototypeOf(Object.getPrototypeOf(this));
    if (proto && typeof proto.applyTransformMatrix === 'function') {
      proto.applyTransformMatrix.call(this, transformation);
    }
    this._syncState();
  }

  /**
   * Syncs the virtual camera state to the real world.
   * @private
   */
  _syncState() {
    if (!this.originAwareEnabled) {
      // If disabled, we rely on ArcballControls manipulating _realCamera directly
      // ensuring universe is at origin
      if (this.universeGroup.position.lengthSq() > 0) {
        this.universeGroup.position.set(0, 0, 0);
      }
      return;
    }

    // 1. Copy rotation/zoom/projection from virtual to real
    this._realCamera.quaternion.copy(this._virtualCamera.quaternion);
    // Also sync up vector - ArcballControls modifies camera.up during interactions
    this._realCamera.up.copy(this._virtualCamera.up);
    (this._realCamera as THREE.PerspectiveCamera).zoom = (
      this._virtualCamera as THREE.PerspectiveCamera
    ).zoom;

    // Only update projection if it changed (optimization)
    // But ArcballControls updates it inside its logic
    (this._realCamera as THREE.PerspectiveCamera).updateProjectionMatrix();

    // 2. Keep real camera at origin
    this._realCamera.position.set(0, 0, 0);
    this._realCamera.updateMatrix();

    // 3. Move universe opposite to virtual camera
    this.universeGroup.position.copy(this._virtualCamera.position).negate();

    // 4. Gizmos need to be moved to stay with the camera visually?
    // Arcball gizmos are children of scene.
    // If we move universe, gizmos might drift if they are in world space.
    // ArcballControls manages gizmos position relative to target.

    // The target is also in virtual space.
    // We should visually offset gizmos so they appear correct relative to real camera at origin.
    // Real Camera (0,0,0). Gizmo (Target - Camera).
    // Virtual Gizmo Pos = Virtual Target
    // Real Gizmo Pos should be = Virtual Target - Virtual Camera Position

    if (this._gizmos) {
      // Gizmos position is calculated relative to virtual camera but we don't need it
      // We can't easily move _gizmos because ArcballControls owns it.
      // But ArcballControls updates _gizmos.position to match target.
      // If we change target, we break controls.
      // Let's accept that gizmos might be visually offset in OriginAware mode
      // OR hide them (which we do).
      // So no gizmo sync needed if they are hidden.
    }
  }

  /**
   * Gets the virtual camera position.
   */
  getVirtualPosition(): THREE.Vector3 {
    const cam = this.originAwareEnabled ? this._virtualCamera : this._realCamera;
    return cam.position.clone();
  }

  getVirtualOrientation(): THREE.Quaternion {
    const cam = this.originAwareEnabled ? this._virtualCamera : this._realCamera;
    return cam.quaternion.clone();
  }

  /**
   * Directly sets virtual camera position, quaternion, and optional up/target
   * WITHOUT forcing lookAt(target). Keeps ArcballControls internal matrices synced
   * so Free-Fly, Surface Look-Around, and Horizon Leveling transition seamlessly back to Orbit.
   */
  setVirtualPose(
    position: THREE.Vector3,
    quaternion: THREE.Quaternion,
    target?: THREE.Vector3,
    up?: THREE.Vector3
  ): void {
    const cam = this.originAwareEnabled ? this._virtualCamera : this._realCamera;
    cam.position.copy(position);
    cam.quaternion.copy(quaternion).normalize();
    if (up) {
      cam.up.copy(up).normalize();
    } else {
      cam.up.set(0, 1, 0).applyQuaternion(cam.quaternion).normalize();
    }
    if (target) {
      this.target.copy(target);
    }
    cam.updateMatrix();

    if (this._cameraMatrixState) {
      this._cameraMatrixState.copy(cam.matrix);
    }
    if (this._gizmoMatrixState && this._gizmos) {
      this._gizmos.position.copy(this.target);
      this._gizmos.updateMatrix();
      this._gizmoMatrixState.copy(this._gizmos.matrix);
    }

    this._syncState();
  }

  setVirtualPosition(pos: THREE.Vector3): void {
    this._virtualCamera.position.copy(pos);
    this._virtualCamera.lookAt(this.target); // Force orientation update
    this._virtualCamera.updateMatrix(); // Update matrix for internal state sync

    // Sync Arcball internal state to prevent snap-back
    if (this._cameraMatrixState) {
      this._cameraMatrixState.copy(this._virtualCamera.matrix);
    }

    // Also update gizmo state if possible (approximation)
    if (this._gizmoMatrixState && this._gizmos) {
      this._gizmos.position.copy(this.target);
      this._gizmos.updateMatrix();
      this._gizmoMatrixState.copy(this._gizmos.matrix);
    }

    this._syncState();
  }

  getVirtualTarget(): THREE.Vector3 {
    return this.target.clone(); // Target is already in world space for virtual camera
  }

  setVirtualTarget(target: THREE.Vector3): void {
    this.target.copy(target);
    this._virtualCamera.lookAt(this.target); // Force orientation update
    this._virtualCamera.updateMatrix();

    if (this._cameraMatrixState) {
      this._cameraMatrixState.copy(this._virtualCamera.matrix);
    }

    if (this._gizmoMatrixState && this._gizmos) {
      this._gizmos.position.copy(this.target);
      this._gizmos.updateMatrix();
      this._gizmoMatrixState.copy(this._gizmos.matrix);
    }

    if (target.lengthSq() < 1e-6) {
      this._galacticPivot.set(0, 0, 0);
    }

    this._syncState();
  }

  /**
   * Synchronizes the tracked galactic pivot offset without moving the camera
   * (used after explicit teleports like jumping directly to Galactic Center).
   */
  syncGalacticPivot(pivot: THREE.Vector3): void {
    this._galacticPivot.copy(pivot);
  }

  /**
   * Smoothly translates both camera & orbit target by the incremental shift between
   * the previous and desired Sun <-> Sagittarius A* pivot. Preserves viewing angle,
   * zoom radius, and ArcballControls internal state with zero snapping.
   */
  applyGalacticPivot(desiredPivot: THREE.Vector3): void {
    const dx = desiredPivot.x - this._galacticPivot.x;
    const dy = desiredPivot.y - this._galacticPivot.y;
    const dz = desiredPivot.z - this._galacticPivot.z;
    if (dx * dx + dy * dy + dz * dz < 1e-6) return;

    this.target.x += dx;
    this.target.y += dy;
    this.target.z += dz;
    this._virtualCamera.position.x += dx;
    this._virtualCamera.position.y += dy;
    this._virtualCamera.position.z += dz;
    this._virtualCamera.updateMatrix();

    if (this._cameraMatrixState) {
      this._cameraMatrixState.copy(this._virtualCamera.matrix);
    }

    if (this._gizmoMatrixState && this._gizmos) {
      this._gizmos.position.copy(this.target);
      this._gizmos.updateMatrix();
      this._gizmoMatrixState.copy(this._gizmos.matrix);
    }

    this._galacticPivot.copy(desiredPivot);
    this._syncState();
  }

  disableOriginAware() {
    if (this.originAwareEnabled) {
      this.originAwareEnabled = false;
      // Teleport real camera to where virtual was
      this._realCamera.position.copy(this._virtualCamera.position);
      this._realCamera.quaternion.copy(this._virtualCamera.quaternion);
      this._realCamera.updateMatrix();

      // Reset universe
      this.universeGroup.position.set(0, 0, 0);

      // Switch control to real camera
      this.object = this._realCamera;

      this.setGizmosVisible(true); // Show gizmos when debugging
    }
  }

  enableOriginAware() {
    if (!this.originAwareEnabled) {
      this.originAwareEnabled = true;
      // Sync virtual from real
      this._virtualCamera.position.copy(this._realCamera.position);
      this._virtualCamera.quaternion.copy(this._realCamera.quaternion);
      this.target.copy(this.target); // Target remains same in world space

      // Switch control to virtual camera
      this.object = this._virtualCamera;

      this._syncState();
      this.setGizmosVisible(false);
    // Disable ArcballControls' built-in double-tap scene raycast focus: White Rabbit's own
    // focusMode.ts handles all celestial/galaxy/DSO double-clicks, whereas ArcballControls'
    // raw recursive raycast hits giant background/star shells and flings the camera away
    // from the Solar System without any selector or visual target change!
    this.enableFocus = false;
    // Cap outer cosmic zoom cleanly just beyond the 46.5 Gly Planck CMB Observable Universe horizon (~65 Gly)
    this.maxDistance = 2.05e17;

    // Prevent releasing 1 finger of a 2-finger pinch/pan from morphing into a 1-finger spin fling,
    // and cap rotational inertia to a dignified speed instead of ArcballControls' default 20 rad/s!
    this._switchSensibility = 999999;
    this.wMax = 4.0;
    }
  }

  /**
   * Offsets the virtual camera and target by a delta vector.
   * This updates the position WITHOUT changing the rotation (no lookAt).
   * Essential for tracking moving objects while allowing independent rotation control.
   */
  offsetVirtualCamera(delta: THREE.Vector3): void {
    this._virtualCamera.position.add(delta);
    this.target.add(delta);

    // Update matrix strictly for translation to keep internal state consistent
    this._virtualCamera.updateMatrix();

    // Correctly shift the internal state matrices by the delta
    // This effectively moves the "pivot" of the operation along with the camera,
    // preserving the relative rotation calculated by ArcballControls.
    if (this._cameraMatrixState) {
      this._cameraMatrixState.elements[12] += delta.x;
      this._cameraMatrixState.elements[13] += delta.y;
      this._cameraMatrixState.elements[14] += delta.z;
    }

    if (this._gizmoMatrixState) {
      this._gizmoMatrixState.elements[12] += delta.x;
      this._gizmoMatrixState.elements[13] += delta.y;
      this._gizmoMatrixState.elements[14] += delta.z;
    }

    // Update gizmos visual position if they exist
    if (this._gizmos) {
      this._gizmos.position.copy(this.target);
      this._gizmos.updateMatrix();
    }

    this._syncState();
  }

  /**
   * Co-rotates the virtual camera (position, orientation, and up-vector) around a world-space pivot
   * by `deltaQuat`. Used for Geostationary / Surface-Stationary Focus Mode so the camera hovers
   * fixed above one latitude/longitude on a rotating body while allowing smooth free drag & zoom.
   */
  rotateVirtualCameraAroundTarget(deltaQuat: THREE.Quaternion, pivot?: THREE.Vector3): void {
    const center = pivot ?? this.target;
    const cam = this.originAwareEnabled ? this._virtualCamera : this._realCamera;

    // 1. Rotate camera position around the planet's center
    const offset = cam.position.clone().sub(center).applyQuaternion(deltaQuat);
    cam.position.copy(center).add(offset);

    // 2. If orbit target is slightly offset from the pivot, rotate target consistently too
    if (pivot) {
      const targetOffset = this.target.clone().sub(center).applyQuaternion(deltaQuat);
      this.target.copy(center).add(targetOffset);
    }

    // 3. Rotate camera orientation & up-vector seamlessly (preserves exact horizon tilt without roll snap)
    cam.quaternion.premultiply(deltaQuat).normalize();
    cam.up.applyQuaternion(deltaQuat).normalize();
    cam.updateMatrix();

    // 4. Keep ArcballControls internal state synced so subsequent drag/zoom never snaps back
    if (this._cameraMatrixState) {
      this._cameraMatrixState.copy(cam.matrix);
    }
    if (this._gizmoMatrixState && this._gizmos) {
      this._gizmos.position.copy(this.target);
      this._gizmos.updateMatrix();
      this._gizmoMatrixState.copy(this._gizmos.matrix);
    }

    this._syncState();
  }

  /**
   * Altitude-aware, damped mobile pinch-to-zoom.
   * Directly adjusts radial distance along (camera - target) using `this.scaleFactor` so
   * two-finger pinch matches desktop mouse-wheel zoom across every scale (silky slow near
   * Earth/Moon/Mars surface, brisk in interstellar/extragalactic space) and can never be
   * reverted or twisted by ArcballControls' concurrent two-finger Z-rotate handler.
   */
  private _applyScaledPinchNotches(notches: number): void {
    if (!this.enabled || !this.enableZoom || !Number.isFinite(notches) || Math.abs(notches) < 1e-5) {
      return;
    }
    const cam = this.originAwareEnabled ? this._virtualCamera : this._realCamera;
    const pivot = this.target;
    const offset = cam.position.clone().sub(pivot);
    const curDist = offset.length();
    if (curDist <= 1e-12) return;

    const sf = Math.max(1.0005, this.scaleFactor || 1.1);
    const clampedNotches = THREE.MathUtils.clamp(notches, -4.0, 4.0);
    const minD = Number.isFinite(this.minDistance) && this.minDistance > 0 ? this.minDistance : 1e-6;
    const maxD = Number.isFinite(this.maxDistance) && this.maxDistance > minD ? this.maxDistance : 2.05e17;
    const nextDist = THREE.MathUtils.clamp(curDist / Math.pow(sf, clampedNotches), minD, maxD);

    offset.multiplyScalar(nextDist / curDist);
    cam.position.copy(pivot).add(offset);
    cam.updateMatrix();

    if (this._cameraMatrixState) {
      this._cameraMatrixState.copy(cam.matrix);
    }
    if (this._gizmos && this._gizmoMatrixState) {
      this._gizmos.position.copy(pivot);
      this._gizmos.updateMatrix();
      this._gizmoMatrixState.copy(this._gizmos.matrix);
    }
    this._syncState();
  }

  // Disable ArcballControls' built-in double-tap focus (focusMode.ts owns all double-click flights)
  onDoubleTap(): void {
    // intentionally no-op
  }

  // Disable ArcballControls' concurrent two-finger Z-roll rotation:
  // 1-finger drag already gives full 3D Arcball rotation, while 2-finger Z-rotate otherwise
  // hijacks pinch-to-zoom and overwrites `_cameraMatrixState` with the pre-zoom camera pose!
  onRotateStart(): void {
    // intentionally no-op so 2-finger touch performs clean pinch-to-zoom
  }

  onRotateMove(): void {
    // intentionally no-op so 2-finger pinch never spins the camera or reverts zoom
  }

  onRotateEnd(): void {
    // intentionally no-op
  }

  private _clearRotationInertia(): void {
    if (this._animationId !== -1) {
      window.cancelAnimationFrame(this._animationId);
      this._animationId = -1;
    }
    this._w0 = 0;
    this._wCurr = 0;
    this._wPrev = 0;
    this._angleCurrent = 0;
    this._anglePrev = 0;
    this._timeStart = -1;
    this._timeCurrent = 0;
    this._timePrev = 0;
  }

  onSinglePanEnd(): void {
    // Never fire a rotational fling right after lifting fingers from a 2-finger pinch/pan
    if (performance.now() - this._lastTwoFingerEndMs < 350) {
      this._clearRotationInertia();
      this.updateTbState(0, false);
      this.activateGizmos(false);
      return;
    }
    const proto = Object.getPrototypeOf(Object.getPrototypeOf(this));
    if (proto && typeof proto.onSinglePanEnd === 'function') {
      proto.onSinglePanEnd.call(this);
    }
  }

  onDoublePanStart(): void {
    this._clearRotationInertia();
    if (!this.enabled || !this.enablePan) return;
    const proto = Object.getPrototypeOf(Object.getPrototypeOf(this));
    if (proto && typeof proto.onDoublePanStart === 'function') {
      proto.onDoublePanStart.call(this);
    }
  }

  onDoublePanMove(): void {
    // Suppress 2-finger pan whenever pan is disabled (planet focus) or this gesture locked to pinch
    if (!this.enabled || !this.enablePan || this._twoFingerPinched || Math.abs(this._pinchLogVel) > 0.04) {
      return;
    }
    const proto = Object.getPrototypeOf(Object.getPrototypeOf(this));
    if (proto && typeof proto.onDoublePanMove === 'function') {
      proto.onDoublePanMove.call(this);
    }
  }

  onDoublePanEnd(): void {
    this._lastTwoFingerEndMs = performance.now();
    this._clearRotationInertia();
    const proto = Object.getPrototypeOf(Object.getPrototypeOf(this));
    if (proto && typeof proto.onDoublePanEnd === 'function') {
      proto.onDoublePanEnd.call(this);
    }
  }

  onPinchStart(): void {
    if (!this.enabled || !this.enableZoom) return;
    this._clearRotationInertia();
    this._isPinching = true;
    this._twoFingerPinched = false;
    this._pinchLogVel = 0;
    const proto = Object.getPrototypeOf(Object.getPrototypeOf(this));
    if (proto && typeof proto.onPinchStart === 'function') {
      proto.onPinchStart.call(this);
    }
    if (this._touchCurrent && this._touchCurrent.length >= 2) {
      const minD = 12 * (this._devPxRatio || 1);
      this._lastPinchDist = Math.max(
        this.calculatePointersDistance(this._touchCurrent[0], this._touchCurrent[1]),
        minD
      );
      this._pinchInitDist = this._lastPinchDist;
    }
  }

  onPinchMove(): void {
    if (!this.enabled || !this.enableZoom) return;
    if (!this._touchCurrent || this._touchCurrent.length < 2) return;

    const minD = 12 * (this._devPxRatio || 1);
    const curDist = Math.max(
      this.calculatePointersDistance(this._touchCurrent[0], this._touchCurrent[1]),
      minD
    );
    if (this._lastPinchDist <= 0) {
      this._lastPinchDist = curDist;
      this._pinchInitDist = curDist;
      return;
    }

    if (this._pinchInitDist > 0 && Math.abs(curDist / this._pinchInitDist - 1.0) > 0.04) {
      this._twoFingerPinched = true;
    }

    const rawRatio = THREE.MathUtils.clamp(curDist / this._lastPinchDist, 0.75, 1.33);
    this._lastPinchDist = curDist;

    // Map 2x finger spread -> ~5.5 smooth wheel notches, modulated automatically by `scaleFactor`
    // (silky slow near Earth/Moon/Mars surface, brisk in interstellar/extragalactic space)
    const rawNotches = Math.log2(rawRatio) * 5.5;
    const smoothedNotches = this._pinchLogVel * 0.4 + rawNotches * 0.6;
    this._pinchLogVel = THREE.MathUtils.clamp(smoothedNotches, -1.8, 1.8);

    this._applyScaledPinchNotches(smoothedNotches);
    this.dispatchEvent({ type: 'change' } as never);
  }

  onPinchEnd(): void {
    this._isPinching = false;
    this._twoFingerPinched = false;
    this._lastPinchDist = 0;
    this._pinchInitDist = 0;
    this._lastTwoFingerEndMs = performance.now();
    this._clearRotationInertia();
    const proto = Object.getPrototypeOf(Object.getPrototypeOf(this));
    if (proto && typeof proto.onPinchEnd === 'function') {
      proto.onPinchEnd.call(this);
    }
  }

  /**
   * Manually resets momentum and animation state.
   * Useful when externally setting camera position to prevent "jumps" or residual velocity.
   */
  resetMomentum() {
    this._isPinching = false;
    this._lastPinchDist = 0;
    this._pinchLogVel = 0;
    // 1. Cancel animation frame
    if (this._animationId !== -1) {
      window.cancelAnimationFrame(this._animationId);
      this._animationId = -1;
    }

    // 2. Toggle damping to force internal state reset if loop persists
    const originalDamping = this.enableDamping;
    this.enableDamping = false;

    this._timeStart = -1;
    this._angleCurrent = 0;
    this._w0 = 0;

    // 3. Force state to IDLE
    if (this.updateTbState) {
      this.updateTbState(0, false);
    } else {
      this._state = 0;
    }

    // 4. Recalculate radius
    if (typeof this.calculateTbRadius === 'function') {
      this._tbRadius = this.calculateTbRadius(this.object);
    }
    if (this.makeGizmos && this._gizmos) {
      this.makeGizmos(this._gizmos.position, this._tbRadius);
    }

    if (this.activateGizmos) {
      this.activateGizmos(false);
    }

    // 5. Restore damping (Arcball will re-read this on next interaction)
    this.enableDamping = originalDamping;
  }

  /**
   * Safe implementation of setGizmosVisible to prevent runtime errors
   * if the base class does not have it (or if versions mismatch).
   */
  setGizmosVisible(value: boolean) {
    // Check if super has the method (as it should in modern Three.js)
    if (typeof super.setGizmosVisible === 'function') {
      super.setGizmosVisible(value);
    } else if (this._gizmos) {
      // Fallback: Manually toggle gizmos if they exist
      this._gizmos.visible = value;
      this.dispatchEvent({ type: 'change' });
    }
  }
}
