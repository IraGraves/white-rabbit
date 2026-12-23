import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { AliceCockpit3DScene, COCKPIT_DESIGN_ASPECT, COCKPIT_HALF_TAN_H } from '../aliceCockpit3D';
import { COCKPIT_DESTINATIONS } from '../aliceCockpit';
import {
  OVERHEAD_ZONES,
  drawAliceNameplate,
  drawAttitudePfd,
  drawBrassChronometerDial,
  drawGazetteFrontPage,
  drawMiniLeftMfd,
  drawNavRadarScope,
  drawOverheadStatus,
  drawRabbitCopilotCrt,
  overheadZoneAt,
} from '../aliceCockpitInstruments';

describe('ALICE Cockpit 2.0 (3D Mesh, MFDs & VR Mounting)', () => {
  it('constructs the full 3D ALICE cockpit scene graph with interactive controls and lights', () => {
    const cockpit = new AliceCockpit3DScene();
    try {
      expect(cockpit.scene.children).toContain(cockpit.cockpitRoot);
      let meshCount = 0;
      let lightCount = 0;
      const interactiveIds = new Set<string>();

      cockpit.cockpitRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          meshCount++;
          const action = obj.userData?.cockpitAction;
          if (typeof action === 'string') {
            interactiveIds.add(action);
          }
        }
        if ((obj as THREE.Light).isLight) {
          lightCount++;
        }
      });

      expect(meshCount).toBeGreaterThanOrEqual(24);
      expect(lightCount).toBeGreaterThanOrEqual(4);
      expect(interactiveIds.has('mfd-left')).toBe(true);
      expect(interactiveIds.has('mfd-right')).toBe(true);
      expect(interactiveIds.has('prop-gazette')).toBe(true);
      expect(interactiveIds.has('throttle')).toBe(true);
      expect(interactiveIds.has('key-brake')).toBe(true);
      expect(interactiveIds.has('key-headlamp')).toBe(true);
      expect(interactiveIds.has('key-scanner')).toBe(true);
      expect(interactiveIds.has('key-surprise')).toBe(true);
    } finally {
      cockpit.dispose();
    }
  });

  it('smoothly animates flight sticks, throttle, sunlight, and inertia without NaN', () => {
    const cockpit = new AliceCockpit3DScene();
    try {
      cockpit.resize(1920, 1080);
      expect(cockpit.camera.aspect).toBeCloseTo(16 / 9, 3);
      expect(cockpit.camera.fov).toBe(56);

      // Narrow portrait viewport pulls camera slightly back & widens FOV cleanly
      cockpit.resize(400, 800);
      expect(cockpit.camera.fov).toBeGreaterThan(56);
      expect(cockpit.camera.position.z).toBeGreaterThan(0.05);

      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, -0.25, 0.08));
      cockpit.update({
        delta: 0.016,
        cameraQuat: quat,
        sunDirWorld: new THREE.Vector3(1, 0.3, -0.5).normalize(),
        yawInput: 0.4,
        pitchInput: -0.2,
        rollInput: 0.1,
        throttle: 0.75,
        speedNorm: 0.75,
        headlampActive: true,
        scannerActive: true,
        pointerNdcX: 0.25,
        pointerNdcY: -0.15,
      });

      cockpit.cockpitRoot.traverse((obj) => {
        expect(Number.isFinite(obj.position.x)).toBe(true);
        expect(Number.isFinite(obj.position.y)).toBe(true);
        expect(Number.isFinite(obj.position.z)).toBe(true);
      });
    } finally {
      cockpit.dispose();
    }
  });

  it('attaches cleanly to a WebXR VR rig at seated 1:1 scale and detaches back to overlay scene', () => {
    const cockpit = new AliceCockpit3DScene();
    const vrRig = new THREE.Group();
    try {
      expect(cockpit.isAttachedToVr()).toBe(false);
      expect(cockpit.scene.children).toContain(cockpit.cockpitRoot);

      cockpit.attachToVrRig(vrRig);
      expect(cockpit.isAttachedToVr()).toBe(true);
      expect(vrRig.children).toContain(cockpit.cockpitRoot);
      expect(cockpit.scene.children).not.toContain(cockpit.cockpitRoot);
      expect(cockpit.cockpitRoot.position.y).toBeGreaterThan(1.0);

      cockpit.detachFromVrRig();
      expect(cockpit.isAttachedToVr()).toBe(false);
      expect(vrRig.children).not.toContain(cockpit.cockpitRoot);
      expect(cockpit.scene.children).toContain(cockpit.cockpitRoot);
      expect(cockpit.cockpitRoot.scale.x).toBe(1);
    } finally {
      cockpit.dispose();
    }
  });

  it('defines a rich curated destination carousel spanning Solar System to Andromeda', () => {
    expect(COCKPIT_DESTINATIONS.length).toBeGreaterThanOrEqual(16);
    const ids = new Set(COCKPIT_DESTINATIONS.map((d) => d.id));
    expect(ids.size).toBe(COCKPIT_DESTINATIONS.length);
    expect(ids.has('earth')).toBe(true);
    expect(ids.has('saturn')).toBe(true);
    expect(ids.has('europa')).toBe(true);
    expect(ids.has('m42')).toBe(true);
    expect(ids.has('m31')).toBe(true);
  });

  it('matches the design camera: fixed horizontal FOV, design aspect framing and overhead click zones', () => {
    const cockpit = new AliceCockpit3DScene();
    try {
      // Design aspect (1603 x 608) -> vertical FOV must reproduce the Blender build camera (~39.5°)
      cockpit.resize(1603, 608);
      const expected = THREE.MathUtils.radToDeg(2 * Math.atan(COCKPIT_HALF_TAN_H / COCKPIT_DESIGN_ASPECT));
      expect(cockpit.camera.fov).toBeCloseTo(expected, 1);
      expect(cockpit.camera.position.length()).toBeLessThan(1e-9);
      // Ultra-wide screens keep the design's vertical FOV
      cockpit.resize(3440, 1000);
      expect(cockpit.camera.fov).toBeCloseTo(expected, 1);
    } finally {
      cockpit.dispose();
    }
    // Overhead status zones tile the full strip without gaps
    expect(OVERHEAD_ZONES[0].x0).toBe(0);
    expect(OVERHEAD_ZONES[OVERHEAD_ZONES.length - 1].x1).toBe(1);
    for (let i = 1; i < OVERHEAD_ZONES.length; i++) {
      expect(OVERHEAD_ZONES[i].x0).toBeCloseTo(OVERHEAD_ZONES[i - 1].x1, 6);
    }
    expect(overheadZoneAt(0.95)).toBe('exit');
    expect(overheadZoneAt(0.7)).toBe('gazette');
  });

  it('renders Artificial Horizon PFD, Bearing Radar Scope, and White Rabbit CRT without errors', () => {
    const grad = { addColorStop: vi.fn() };
    const ctx = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      arc: vi.fn(),
      ellipse: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      clip: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn((t: string) => ({ width: t.length * 6 })),
      createLinearGradient: vi.fn(() => grad),
      createRadialGradient: vi.fn(() => grad),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'left',
    } as unknown as CanvasRenderingContext2D;

    expect(() =>
      drawAttitudePfd(ctx, 166, 118, {
        pitchRad: 0.25,
        rollRad: -0.35,
        headingDeg: 247,
        steerX: 0.4,
        steerY: -0.25,
        throttle: 0.65,
        speedStr: '120 km/s',
        altStr: '420 km',
        mode: 'FREEFLY',
      })
    ).not.toThrow();

    expect(() =>
      drawNavRadarScope(ctx, 114, 114, {
        sweepRad: 1.2,
        blips: [
          { x: 0.3, y: -0.5, kind: 'sun', label: 'SUN' },
          { x: -0.2, y: -0.7, kind: 'target', label: 'Saturn' },
          { x: 0.6, y: 0.2, kind: 'planet', label: 'Mars' },
        ],
        targetName: 'Saturn',
        targetDistStr: '1.2 AU',
        sunBearingDeg: 32,
      })
    ).not.toThrow();

    expect(() =>
      drawRabbitCopilotCrt(ctx, 210, 106, {
        animClock: 4.2,
        mood: 'excited',
        isThrusting: true,
        isWarp: true,
        title: 'ZIEL · SATURN',
        body: 'Fliege dicht an die Eisringe heran — das Sonnenlicht streut direkt hindurch!',
        headlampActive: true,
        scannerActive: true,
      })
    ).not.toThrow();

    expect(() =>
      drawMiniLeftMfd(ctx, 384, 224, {
        throttle: 0.6,
        speedNorm: 0.55,
        speedStr: '12 u/s',
        mode: 'freefly',
        isRealScale: true,
        isGerman: true,
      })
    ).not.toThrow();

    expect(() =>
      drawBrassChronometerDial(ctx, 256, 256, {
        dateStr: '2026-12-23',
        timeStr: '10:15:30',
        secondsFrac: 30.5,
        warpStr: '1×',
        paused: false,
      })
    ).not.toThrow();

    expect(() => drawAliceNameplate(ctx, 256, 64)).not.toThrow();
    expect(() => drawGazetteFrontPage(ctx, 512, 340, '2026-12-23')).not.toThrow();
    expect(() =>
      drawOverheadStatus(ctx, 1024, 58, {
        ship: 'ALICE MK-IV',
        target: 'MARS',
        dist: '12,000 km',
        time: '10:15 · 1×',
        gazette: 'Gazette (J)',
        exit: 'Aussteigen (K)',
        deckActive: false,
        hoverZone: 'exit',
      })
    ).not.toThrow();

    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();
  });
});
