import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { AliceCockpit3DScene, COCKPIT_DESIGN_ASPECT, COCKPIT_HALF_TAN_H } from '../aliceCockpit3D';
import { config } from '../../config';
import { CockpitNavigation, cockpitNavSnapshot, setCockpitOrbits } from '../aliceCockpitNav';
import { restoreSurfaceLabelOverrides } from '../planetaryNomenclature';
import { restoreActiveCutawayBodies } from '../planetaryCutaways';
import type { PlanetWrapper } from '../../types';
import type { AppRenderer } from '../../core/rendererTypes';
import { restoreGraticuleOverrides } from '../planetaryGraticule';
import { AliceCockpitController, readCockpitDials, COCKPIT_DESTINATIONS } from '../aliceCockpit';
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

  it('cycles cabin lighting without changing the sun or invalidating cached shadows', () => {
    const cockpit = new AliceCockpit3DScene('a4_4');
    try {
      const initial = cockpit.getLightingDiagnostics();
      expect(initial.cabinMode).toBe('flight');
      for (const mode of ['observatory', 'cozy', 'reading', 'night'] as const) {
        cockpit.setCabinLightMode(mode);
        const state = cockpit.getLightingDiagnostics();
        expect(state.cabinMode).toBe(mode);
        expect(Number(state.cabinKeyIntensity)).toBeLessThan(Number(initial.cabinKeyIntensity));
        expect(state.sunIntensity).toBe(initial.sunIntensity);
        expect(state.shadowRefreshCount).toBe(initial.shadowRefreshCount);
        if (mode === 'reading') expect(Number(state.localLightIntensity)).toBeGreaterThan(0);
      }
      cockpit.setCabinLightMode('flight');
      expect(cockpit.getLightingDiagnostics()).toEqual(initial);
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

describe('ALICE A5.3 optics', () => {
  const motion = {
    delta: 0.04, cameraQuat: new THREE.Quaternion(), yawInput: 0, pitchInput: 0, rollInput: 0,
    throttle: 0, speedNorm: 0, headlampActive: false, scannerActive: false, pointerNdcX: 0, pointerNdcY: 0,
  };

  it('rotates tick children from live settings and feeds physical warp clicks back into the same state', () => {
    const scene = new AliceCockpit3DScene();
    const root = new THREE.Group();
    const pivots = ['DIAL_SPEED', 'DIAL_WARP', 'DIAL_STARS', 'DIAL_EXPOSURE', 'WHEEL_SPEED'].map(name => {
      const pivot = new THREE.Group();
      pivot.name = 'PIVOT_' + name;
      const tick = new THREE.Object3D();
      tick.position.z = -1;
      pivot.add(tick);
      root.add(pivot);
      return pivot;
    });
    pivots[4].rotation.z = 0.7;
    const rest = pivots[4].quaternion.clone();
    const { stop, simulationSpeed, gamma, starBrightness } = config;
    try {
      scene['mountLoadedGlb'](root);
      Object.assign(config, { stop: true, simulationSpeed: 0, gamma: 0.4, starBrightness: 0.1 });
      scene.update({ ...motion, dials: readCockpitDials(1) });
      const first = pivots.map(p => p.children[0].getWorldPosition(new THREE.Vector3()));
      const controls = Object.create(AliceCockpitController.prototype) as AliceCockpitController;
      Object.assign(controls, { syncButtonsUi: vi.fn() });
      controls['handle3DInteractiveHit']({ id: 'dial-warp' });
      expect(readCockpitDials(1).warp).toBe(1);
      Object.assign(config, { gamma: 2, starBrightness: 1.5 });
      const updated = { ...motion, dials: readCockpitDials(1e8) };
      scene.update(updated);
      pivots.forEach((pivot, i) => {
        expect(pivot.children[0].getWorldPosition(new THREE.Vector3()).distanceTo(first[i])).toBeGreaterThan(0.01);
      });
      const expected = rest.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pivots[0].rotation.y));
      scene.update(updated);
      expect(pivots[4].quaternion.angleTo(expected)).toBeCloseTo(0);
      config.simulationSpeed = -60;
      scene.update({ ...motion, dials: readCockpitDials(1) });
      expect(pivots[1].rotation.y).toBeGreaterThan(0);
    } finally {
      Object.assign(config, { stop, simulationSpeed, gamma, starBrightness });
      scene.dispose();
    }
  });

  it('isolates mixed orbit flags and body grid overrides and persists cockpit switches', () => {
    const initial = cockpitNavSnapshot();
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (key: string) => storage.get(key), setItem: (k: string, v: string) => storage.set(k, v) });
    const nav = new CockpitNavigation();
    try {
      setCockpitOrbits(true);
      config.showMoonOrbits = false;
      restoreGraticuleOverrides({ earth: true });
      const normal = cockpitNavSnapshot();
      const orbitLine = new THREE.Line();
      const planet = { data: { orbitVisibleOverride: true }, mesh: new THREE.Mesh(), orbitLine } as PlanetWrapper;
      nav.enter([planet]);
      expect(planet.data.orbitVisibleOverride).toBeUndefined();
      expect(config.showOrbits || config.showPlanetOrbits || config.showMoonOrbits ||
        config.showSunOrbits || config.showDwarfPlanetOrbits).toBe(false);
      setCockpitOrbits(true);
      config.showAxes = !normal.flags.showAxes;
      restoreGraticuleOverrides({ mars: true });
      restoreSurfaceLabelOverrides({ mars: true, moon: false });
      restoreActiveCutawayBodies(['earth', 'mars']);
      const cockpit = cockpitNavSnapshot();
      nav.leave(() => {
        orbitLine.visible = false;
        planet.data.orbitVisibleOverride = undefined;
      });
      expect(planet.data.orbitVisibleOverride).toBe(true);
      expect(orbitLine.visible).toBe(true);
      expect(cockpitNavSnapshot()).toEqual(normal);
      nav.enter();
      expect(cockpitNavSnapshot()).toEqual(cockpit);
      nav.leave();
      expect(cockpitNavSnapshot()).toEqual(normal);
    } finally {
      Object.assign(config, initial.flags);
      restoreGraticuleOverrides(initial.grids);
      restoreSurfaceLabelOverrides(initial.labels);
      restoreActiveCutawayBodies(initial.cutaways);
      vi.unstubAllGlobals();
    }
  });

  it('drives the physical orbit switch from the active flags', () => {
    const scene = new AliceCockpit3DScene();
    const root = new THREE.Group();
    const pivot = new THREE.Group();
    pivot.name = 'PIVOT_SW_ORBITS';
    root.add(pivot);
    try {
      scene['mountLoadedGlb'](root);
      for (const active of [false, true, false]) {
        for (let i = 0; i < 16; i++) scene.update({ ...motion, orbitsActive: active });
        expect(pivot.rotation.x).toBeCloseTo(active ? -0.36 : 0.36);
      }
    } finally {
      scene.dispose();
    }
  });

  it('keeps the exterior sun cache independent of head look and ion preview', () => {
    const scene = new AliceCockpit3DScene();
    const root = new THREE.Group();
    root.name = 'Study';
    const hull = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
    hull.name = 'EXT_ALICE_Fuselage';
    root.add(hull);
    try {
      scene['mountLoadedGlb'](root);
      scene.setShadowMode('cached_1024');
      const input = { ...motion, throttle: 0, sunDirWorld: new THREE.Vector3(1, 0, 0) };
      scene.update(input);
      expect(hull.castShadow && hull.receiveShadow).toBe(true);
      expect(scene.getLightingDiagnostics()).toMatchObject({
        ionBounceIntensity: 0, sunShadowRefreshes: 1, sunCastShadow: true,
      });
      scene.setHeadLook(Math.PI, 0, true);
      scene.setThrustPreview(2);
      scene.update({ ...input, sunVisibility: 0 });
      expect(scene.getLightingDiagnostics()).toMatchObject({
        headYawDeg: 180, ionBounceIntensity: 0.38, sunIntensity: 0, sunShadowRefreshes: 1,
      });
      scene.setThrustPreview();
      scene.update({ ...input, throttle: 0.5, sunDirWorld: new THREE.Vector3(0, 1, 0) });
      expect(scene.getLightingDiagnostics()).toMatchObject({ ionBounceIntensity: 0.19, sunShadowRefreshes: 2 });
      scene.update({ ...input, throttle: -1 });
      expect(scene.getLightingDiagnostics().ionBounceIntensity).toBe(0);
    } finally {
      scene.dispose();
    }
  });

  it('switches diagnostic maps and eases back to the current head pose', () => {
    const scene = new AliceCockpit3DScene();
    const root = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.14), new THREE.MeshBasicMaterial());
    mesh.name = 'SCREEN_PFD';
    mesh.position.set(-0.2, -0.3, -1);
    root.add(mesh);
    const ctx = new Proxy({ fillText: vi.fn() }, { get: (target, key) => Reflect.get(target, key) ?? vi.fn() });
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ctx }) });
    try {
      Object.assign(scene, { screenPfd: scene['createScreenSlot'](568, 320, 1024) });
      scene['mountLoadedGlb'](root);
      const live = mesh.material.map;
      scene.setAliceCockpitScreenTestPattern(true);
      expect(mesh.material.map).not.toBe(live);
      expect(ctx.fillText).toHaveBeenCalledWith('SCREEN_PFD 1024 x 577', 0, expect.any(Number));
      expect(mesh.material.map?.minFilter).toBe(THREE.LinearMipmapLinearFilter);
      scene.setAliceCockpitScreenTestPattern(false);
      expect(mesh.material.map).toBe(live);
      scene.setAliceCockpitInstrumentFocus(mesh.name);
      scene.update(motion);
      expect(scene.camera.position.z).toBeLessThan(0);
      expect(scene.camera.position.z).toBeGreaterThan(-0.5);
      scene.setHeadLook(0.25, 0);
      scene.setAliceCockpitInstrumentFocus(null);
      for (let i = 0; i < 50; i++) scene.update(motion);
      expect(scene.camera.position.length()).toBe(0);
      expect(scene.camera.rotation.y).toBeCloseTo(0.25);
    } finally {
      vi.unstubAllGlobals();
      scene.dispose();
    }
  });

  it('resolves back into the existing HDR target and restores clear state even on failure', () => {
    const scene = new AliceCockpit3DScene();
    const hdr = new THREE.RenderTarget(640, 360);
    let dst = hdr;
    const render = vi.fn();
    const clear = vi.fn();
    const renderer = {
      info: { render: { drawCalls: 0 } }, autoClear: true,
      getRenderTarget: () => dst, setRenderTarget: (target: THREE.RenderTarget) => { dst = target; },
      getClearColor: (c: THREE.Color) => c.set(0x123456), getClearAlpha: () => 1,
      setClearColor: vi.fn(), clear, render,
    };
    try {
      scene.setAliceCockpitAaMode('supersample_1_5x');
      scene.render(renderer as unknown as AppRenderer);
      expect(scene['resolve']?.['target']).toMatchObject({ width: 960, height: 540 });
      expect(render).toHaveBeenCalledTimes(2);
      expect(dst).toBe(hdr);
      render.mockImplementationOnce(() => { throw new Error('test failure'); });
      expect(() => scene.render(renderer as unknown as AppRenderer)).toThrow('test failure');
      expect(dst).toBe(hdr);
      expect(renderer.autoClear).toBe(true);
      expect(renderer.setClearColor).toHaveBeenLastCalledWith(new THREE.Color(0x123456), 1);
    } finally {
      scene.dispose();
      hdr.dispose();
    }
  });

  it('selects isolated resolve targets and reverses the metal roughness floor', () => {
    const scene = new AliceCockpit3DScene();
    const metal = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.08 });
    const root = new THREE.Group();
    root.add(new THREE.Mesh(new THREE.BoxGeometry(), metal));
    try {
      scene['mountLoadedGlb'](root);
      for (const mode of ['msaa4', 'supersample_1_5x', 'filtered_materials', 'baseline'] as const) {
        scene.setAliceCockpitAaMode(mode);
        expect(scene.getOptics().aaMode).toBe(mode);
        expect(scene['resolve']?.['target'].samples).toBe(mode === 'msaa4' ? 4 : mode === 'supersample_1_5x' ? 0 : undefined);
        expect(metal.roughness).toBe(mode === 'filtered_materials' ? 0.42 : 0.08);
      }
    } finally {
      scene.dispose();
    }
  });
});
