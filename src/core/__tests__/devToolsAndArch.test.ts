import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { config } from '../../config';
import { appEvents } from '../eventBus';
import type { AppRenderer } from '../rendererTypes';
import { syncFullSceneFromConfig } from '../sceneSync';

describe('Architecture & Dev/Control Tooling Contracts', () => {
  it('syncFullSceneFromConfig propagates scales, exposure, and guide visibilities cleanly', () => {
    const sun = new THREE.Mesh();
    const planetMesh = new THREE.Mesh();
    const moonMesh = new THREE.Mesh();
    const deepSkyGroup = new THREE.Group();
    const fakeRenderer = { toneMappingExposure: 1 } as unknown as AppRenderer;

    const visLog: Record<string, boolean> = {};
    const prevSunScale = config.sunScale;
    const prevPlanetScale = config.planetScale;
    const prevGamma = config.gamma;
    const prevSmall = config.showSmallBodies;
    const prevDebris = config.showEarthDebris;

    try {
      config.sunScale = 1.5;
      config.planetScale = 0.25;
      config.gamma = 1.35;
      config.showSmallBodies = true;
      config.showEarthDebris = true;

      syncFullSceneFromConfig({
        sun,
        planets: [
          {
            mesh: planetMesh,
            data: { name: 'Earth', radius: 1, color: 0x0088ff, period: 365, texture: '', rotationPeriod: 24, axialTilt: 23.4 },
            moons: [
              {
                mesh: moonMesh,
                data: { name: 'Moon', category: 'largest', radius: 0.27, color: 0xaaaaaa, type: 'real', period: 27.3 },
              },
            ],
          },
        ],
        orbitGroup: null,
        relativeOrbitGroup: null,
        universeGroup: null,
        magneticFieldsGroup: null,
        habitableZone: null,
        zodiacGroup: new THREE.Group(),
        asterismsGroup: new THREE.Group(),
        constellationsGroup: new THREE.Group(),
        zodiacSignsGroup: new THREE.Group(),
        starsRef: { value: null },
        renderer: fakeRenderer,
        getMilkyWay: () => null,
        getMilkyWay3D: () => null,
        getDeepSkyGroup: () => deepSkyGroup,
        getSmallBodies: () => ({ setVisible: (v) => { visLog.smallBodies = v; } }),
        getEarthConstellations: () => ({
          setVisible: (v) => { visLog.sats = v; },
          setDebrisVisible: (v) => { visLog.debris = v; },
        }),
        getSolarBoundaries: () => ({
          setHeliosphereVisible: (v) => { visLog.helio = v; },
          setOortCloudVisible: (v) => { visLog.oort = v; },
        }),
        getSpacecraftFleets: () => ({ setVisible: (v) => { visLog.fleets = v; } }),
        getExoplanets: () => ({ setVisible: (v) => { visLog.exo = v; } }),
      });

      expect(sun.scale.x).toBeCloseTo(1.5);
      expect(planetMesh.scale.x).toBeCloseTo(0.25);
      expect(moonMesh.scale.x).toBeCloseTo(0.25);
      expect(fakeRenderer.toneMappingExposure).toBeCloseTo(1.35);
      expect(visLog.smallBodies).toBe(true);
      expect(visLog.debris).toBe(true);
    } finally {
      config.sunScale = prevSunScale;
      config.planetScale = prevPlanetScale;
      config.gamma = prevGamma;
      config.showSmallBodies = prevSmall;
      config.showEarthDebris = prevDebris;
    }
  });

  it('appEvents supports new strongly-typed Sky View and Cockpit control channels', () => {
    const received: string[] = [];
    const offSky = appEvents.on('whiterabbit:enter-sky-view', (d) => received.push(`sky:${d.bodyName}`));
    const offCockpit = appEvents.on('whiterabbit:toggle-cockpit', () => received.push('cockpit'));

    appEvents.emit('whiterabbit:enter-sky-view', { bodyName: 'Mars' });
    appEvents.emit('whiterabbit:toggle-cockpit');

    expect(received).toEqual(['sky:Mars', 'cockpit']);
    offSky();
    offCockpit();
  });
});
