import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { planetData } from '../../data/bodies';
import {
  chooseNiceScaleStep,
  geodesicDistanceKm,
  getBodyRealRadiusKm,
  initialBearingDeg,
  sphericalPolygonAreaKm2,
} from '../../features/planetaryMeasure';
import {
  evaluateSolarFlareLifecycle,
  getSolarCycleState,
  SolarSystemRealismController,
} from '../../features/solarSystemRealism';
import { createSunMaterial } from '../../materials/SunMaterial';
import { getS2AtmospherePreset } from '../../systems/lod/S2AtmosphereLayer';
import { createRing, type PlanetaryRingUniforms } from '../../systems/rings';
import type { PlanetWrapper } from '../../types';

describe('Solar System Celestial Realism (Sun, Rings, Atmospheres, Moons)', () => {
  it('initializes upgraded Sun photosphere shader uniforms cleanly', () => {
    const uniforms: { uTime: { value: number }; uRealTime?: { value: number }; uCloseup?: { value: number } } = {
      uTime: { value: 12.5 },
    };
    const mat = createSunMaterial(uniforms);
    expect((mat as unknown as { isNodeMaterial?: boolean; isMeshBasicMaterial?: boolean }).isNodeMaterial || mat instanceof THREE.MeshBasicMaterial).toBe(true);
    expect(uniforms.uRealTime?.value).toBe(0);
    expect(uniforms.uCloseup?.value).toBe(0);
    mat.dispose();
  });

  it('builds physical shadow-casting ring shaders for Saturn, Uranus, and Neptune', () => {
    for (const name of ['Saturn', 'Uranus', 'Neptune'] as const) {
      const data = planetData.find((b) => b.name === name);
      expect(data?.ring).toBeDefined();
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(data!.radius || 1, 16, 12));
      createRing(data!, mesh);
      const ring = mesh.userData.planetaryRing as THREE.Mesh | undefined;
      expect(ring).toBeDefined();
      expect((ring?.material as unknown as { isNodeMaterial?: boolean })?.isNodeMaterial).toBe(true);
      const u = ring?.userData.ringUniforms as PlanetaryRingUniforms | undefined;
      expect(u?.uMap.value).toBeInstanceOf(THREE.DataTexture);
      expect(u?.uPlanetRadius.value).toBe(data!.radius);
      expect(u?.uInnerRadius.value).toBe(data!.ring!.inner);
      expect(u?.uOuterRadius.value).toBe(data!.ring!.outer);
      ring?.geometry.dispose();
      (ring?.material as THREE.Material)?.dispose();
      mesh.geometry.dispose();
    }
  });

  it('distance-gates close-up Sun flares and Saturn ring-ice boulders cleanly', () => {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(4.65, 16, 12));
    sun.userData.customUniforms = {
      uTime: { value: 0 },
      uRealTime: { value: 0 },
      uCloseup: { value: 0 },
    };
    sun.position.set(0, 0, 0);

    const saturnData = planetData.find((b) => b.name === 'Saturn')!;
    const saturnMesh = new THREE.Mesh(new THREE.SphereGeometry(saturnData.radius!, 16, 12));
    saturnMesh.position.set(500, 0, 0);
    createRing(saturnData, saturnMesh);

    const enceladusData = saturnData.moons!.find((m) => m.name === 'Enceladus')!;
    const enceladusMesh = new THREE.Mesh(new THREE.SphereGeometry(enceladusData.radius, 12, 8));
    enceladusMesh.position.set(530, 0, 0);

    const saturnGroup = new THREE.Group();
    saturnGroup.add(saturnMesh);
    saturnGroup.add(enceladusMesh);

    const planets: PlanetWrapper[] = [
      {
        group: saturnGroup,
        mesh: saturnMesh,
        data: saturnData,
        moons: [
          {
            mesh: enceladusMesh,
            data: enceladusData,
          },
        ],
      },
    ];

    const ctrl = new SolarSystemRealismController(sun, planets);
    const cam = new THREE.PerspectiveCamera(45, 1.6, 0.1, 1e6);

    // 1. Far away from both Sun & Saturn -> flares and Saturn ice boulders stay hidden (0 GPU cost)
    cam.position.set(0, 0, 260);
    cam.updateMatrixWorld();
    sun.updateMatrixWorld();
    saturnMesh.updateMatrixWorld();
    enceladusMesh.updateMatrixWorld();
    ctrl.update({
      delta: 0.016,
      date: new Date(),
      camera: cam,
      sun,
      ambientLight: null,
      virtualCamPos: null,
      universeRotation: null,
    });
    let tel = ctrl.getTelemetry();
    expect(tel.sunFlaresVisible).toBe(false);
    expect(tel.saturnRingBouldersVisible).toBe(false);
    expect(tel.activeRingUniformCount).toBe(1);

    // 2. Close approach to Sun -> flares & strong corona activate
    cam.position.set(0, 0, 22);
    cam.updateMatrixWorld();
    ctrl.update({
      delta: 0.016,
      date: new Date(),
      camera: cam,
      sun,
      ambientLight: null,
      virtualCamPos: null,
      universeRotation: null,
    });
    tel = ctrl.getTelemetry();
    expect(tel.sunFlaresVisible).toBe(true);
    expect(tel.activeSolarFlaresCount).toBeGreaterThan(0);
    expect(tel.sunCoronaVisible).toBe(true);
    expect(tel.sunCloseupFactor).toBeGreaterThan(0.7);

    // 3. Close approach to Saturn's rings -> 3D orbiting ring-ice boulders & aurora activate
    cam.position.set(500, 12, 34);
    cam.updateMatrixWorld();
    ctrl.update({
      delta: 0.016,
      date: new Date(),
      camera: cam,
      sun,
      ambientLight: null,
      virtualCamPos: null,
      universeRotation: null,
    });
    tel = ctrl.getTelemetry();
    expect(tel.sunFlaresVisible).toBe(false);
    expect(tel.saturnRingBouldersVisible).toBe(true);
    expect(tel.saturnCloseupFactor).toBeGreaterThan(0.5);
    expect(tel.activeAtmospheres).toContain('Saturn');
    expect(tel.activeAuroras.length).toBeGreaterThanOrEqual(1);

    ctrl.dispose();
    saturnMesh.geometry.dispose();
    enceladusMesh.geometry.dispose();
    sun.geometry.dispose();
  });

  it('evolves 3-tier solar phenomena across realistic timescales and 11-year Schwabe cycle', () => {
    // 1. 11-year Schwabe solar cycle: 2024–2025 Solar Max vs Dec 2019 Solar Min
    const minState = getSolarCycleState(Date.UTC(2019, 11, 15) * 0.001);
    const maxState = getSolarCycleState(Date.UTC(2024, 6, 1) * 0.001);
    expect(minState.activity).toBeLessThan(0.25);
    expect(maxState.activity).toBeGreaterThan(0.85);

    const t0 = Date.UTC(2025, 0, 15, 12, 0, 0) * 0.001;
    // Tier 1: Eruptive flares (15..120 min = 900..7200 s)
    const flare = evaluateSolarFlareLifecycle(t0, 0, 'eruptive_flare');
    expect(flare.activeDurationSec).toBeGreaterThanOrEqual(900);
    expect(flare.activeDurationSec).toBeLessThanOrEqual(7200);
    expect(flare.quietDurationSec).toBeGreaterThanOrEqual(14400);

    // Deterministic for identical timestamps
    expect(evaluateSolarFlareLifecycle(t0, 0, 'eruptive_flare')).toEqual(flare);

    // Sample across 2 full cycles -> birth, peak, decay, dormant & respawn at new coordinates
    const cycle = flare.activeDurationSec + flare.quietDurationSec;
    let sawActive = false;
    let sawDormant = false;
    let peakHeat = 0;
    const seenEpochs = new Map<number, { lat: number; lon: number }>();

    for (let step = 0; step < 90; step++) {
      const st = evaluateSolarFlareLifecycle(t0 + (step / 45) * cycle, 0, 'eruptive_flare');
      if (st.active) sawActive = true;
      else sawDormant = true;
      if (st.heatSurge > peakHeat) peakHeat = st.heatSurge;
      if (!seenEpochs.has(st.epoch)) {
        seenEpochs.set(st.epoch, { lat: st.latDeg, lon: st.lonDeg });
      }
      expect(Math.abs(st.latDeg)).toBeGreaterThanOrEqual(7);
      expect(Math.abs(st.latDeg)).toBeLessThanOrEqual(42);
    }

    expect(sawActive).toBe(true);
    expect(sawDormant).toBe(true);
    expect(peakHeat).toBeGreaterThan(0.5);
    const epochs = Array.from(seenEpochs.values());
    expect(epochs.length).toBeGreaterThanOrEqual(2);
    expect(Math.abs(epochs[0].lon - epochs[1].lon) + Math.abs(epochs[0].lat - epochs[1].lat)).toBeGreaterThan(1);

    // Tier 2: Active coronal loops (12..48 h)
    const loop = evaluateSolarFlareLifecycle(t0, 6, 'active_loop');
    expect(loop.activeDurationSec).toBeGreaterThanOrEqual(43200);
    expect(loop.activeDurationSec).toBeLessThanOrEqual(172800);

    // Tier 3: Long-lived quiescent prominences (3..14 days) — even slots = Polar Crown (±45°..±67°)
    const polarCrown = evaluateSolarFlareLifecycle(t0, 12, 'quiescent_prominence');
    expect(polarCrown.activeDurationSec).toBeGreaterThanOrEqual(259200);
    expect(polarCrown.activeDurationSec).toBeLessThanOrEqual(1209600);
    expect(polarCrown.isPolarCrown).toBe(true);
    expect(Math.abs(polarCrown.latDeg)).toBeGreaterThanOrEqual(45);
    expect(Math.abs(polarCrown.latDeg)).toBeLessThanOrEqual(67);

    // Odd quiescent slots = mid-latitude filaments (±18°..±40°)
    const midFil = evaluateSolarFlareLifecycle(t0, 13, 'quiescent_prominence');
    expect(midFil.isPolarCrown).toBe(false);
    expect(Math.abs(midFil.latDeg)).toBeGreaterThanOrEqual(18);
    expect(Math.abs(midFil.latDeg)).toBeLessThanOrEqual(40);

    // Joy's Law: eruptive flares align predominantly East–West (|azimuth| < 45°)
    expect(Math.abs(THREE.MathUtils.radToDeg(flare.azimuthRad))).toBeLessThan(45);
  });

  it('computes exact planetary geodesic distances, spherical polygon areas, and 1-2-5 scale bars', () => {
    const marsR = getBodyRealRadiusKm('Mars');
    expect(marsR).toBeCloseTo(3389.5, 1);
    expect(getBodyRealRadiusKm('Earth')).toBeCloseTo(6371.0, 1);
    expect(getBodyRealRadiusKm('Moon')).toBeCloseTo(1737.4, 1);

    // Quarter-circumference (90° arc) on Mars = (π/2) * 3389.5 km
    const uX = new THREE.Vector3(1, 0, 0);
    const uY = new THREE.Vector3(0, 1, 0);
    const uZ = new THREE.Vector3(0, 0, 1);
    const quarterMars = geodesicDistanceKm(uX, uY, marsR);
    expect(quarterMars).toBeCloseTo((Math.PI / 2) * marsR, 2);

    // Due North bearing from equator to North Pole = 0°
    expect(initialBearingDeg(uX, uY)).toBeCloseTo(0, 1);

    // Spherical octant triangle (uX, uY, uZ) has exact solid angle π/2 -> area = (π/2) * R²
    const octantArea = sphericalPolygonAreaKm2([uX, uY, uZ], marsR);
    expect(octantArea).toBeCloseTo((Math.PI / 2) * marsR * marsR, 0);

    // Cartographic 1-2-5 scale bar step fits cleanly inside [74, 176] px
    const scale = chooseNiceScaleStep(0.85, 74, 176);
    expect(scale.stepKm).toBe(100);
    expect(scale.barPx).toBeGreaterThanOrEqual(74);
    expect(scale.barPx).toBeLessThanOrEqual(176);
  });

  it('activates Jupiter Galilean moon-shadow transit overlay when Io crosses between Sun and Jupiter', () => {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(4.65, 8, 8));
    sun.position.set(0, 0, 0);

    const jupData = planetData.find((b) => b.name === 'Jupiter')!;
    const ioData = jupData.moons!.find((m) => m.name === 'Io')!;
    const jupMesh = new THREE.Mesh(new THREE.SphereGeometry(jupData.radius!, 12, 8));
    jupMesh.position.set(500, 0, 0);
    const ioMesh = new THREE.Mesh(new THREE.SphereGeometry(ioData.radius, 8, 8));
    // Place Io directly between Sun (0,0,0) and Jupiter (500,0,0) -> transit shadow must activate!
    ioMesh.position.set(470, 0, 0);

    const jupGroup = new THREE.Group();
    jupGroup.add(jupMesh);
    jupGroup.add(ioMesh);

    const ctrl = new SolarSystemRealismController(sun, [
      {
        group: jupGroup,
        mesh: jupMesh,
        data: jupData,
        moons: [{ mesh: ioMesh, data: ioData }],
      },
    ]);
    const cam = new THREE.PerspectiveCamera(45, 1.6, 0.1, 1e6);
    cam.position.set(460, 5, 35);
    cam.updateMatrixWorld();
    sun.updateMatrixWorld();
    jupMesh.updateMatrixWorld();
    ioMesh.updateMatrixWorld();

    ctrl.update({
      delta: 0.016,
      date: new Date(),
      camera: cam,
      sun,
      ambientLight: null,
      virtualCamPos: null,
      universeRotation: null,
    });
    expect(ctrl.getTelemetry().activeJupiterTransits).toContain('Io');

    // Move Io behind Jupiter (eclipse, NOT transit) -> shadow overlay must deactivate cleanly!
    ioMesh.position.set(530, 0, 0);
    ioMesh.updateMatrixWorld();
    ctrl.update({
      delta: 0.016,
      date: new Date(),
      camera: cam,
      sun,
      ambientLight: null,
      virtualCamPos: null,
      universeRotation: null,
    });
    expect(ctrl.getTelemetry().activeJupiterTransits).toEqual([]);

    // Verify Mars atmosphere preset includes chromatic blue Mie forward twilight scattering
    const marsAtmo = getS2AtmospherePreset('mars');
    expect(marsAtmo?.betaMieForward).toBeDefined();
    expect(marsAtmo!.betaMieForward![2]).toBeGreaterThan(marsAtmo!.betaMieForward![0]);

    ctrl.dispose();
    jupMesh.geometry.dispose();
    ioMesh.geometry.dispose();
    sun.geometry.dispose();
  });
});
