import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { planetData } from '../../data/bodies';
import { SolarSystemRealismController } from '../../features/solarSystemRealism';
import { createSunMaterial } from '../../materials/SunMaterial';
import { createRing, type PlanetaryRingUniforms } from '../../systems/rings';
import type { PlanetWrapper } from '../../types';

describe('Solar System Celestial Realism (Sun, Rings, Atmospheres, Moons)', () => {
  it('initializes upgraded Sun photosphere shader uniforms cleanly', () => {
    const uniforms: { uTime: { value: number }; uRealTime?: { value: number }; uCloseup?: { value: number } } = {
      uTime: { value: 12.5 },
    };
    const mat = createSunMaterial(uniforms);
    expect(mat).toBeInstanceOf(THREE.MeshBasicMaterial);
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
      expect(ring?.material).toBeInstanceOf(THREE.ShaderMaterial);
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
});
