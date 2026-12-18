import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { config } from '../../config';
import { updateCoordinateSystem } from '../../systems/coordinates';
import type { PlanetWrapper } from '../../types';
import { updatePlanets } from '../planets';

function makeMockPlanet(name: string, body: string): PlanetWrapper {
  return {
    mesh: new THREE.Mesh(),
    data: {
      name,
      body,
      radius: 1,
      distance: 1,
      period: 365.25,
      texture: '',
      axialTilt: 0,
      rotationPeriod: 24,
      color: 0xffffff,
    },
    moons: [],
  } as PlanetWrapper;
}

describe('updatePlanets ephemeris cache & coordinate system transforms', () => {
  const origDate = new Date(config.date.getTime());
  const origCoord = config.coordinateSystem;
  const origScale = config.planetScale;

  afterEach(() => {
    config.date = new Date(origDate.getTime());
    config.coordinateSystem = origCoord;
    config.planetScale = origScale;
  });

  it('skips redundant updates when paused with unchanged parameters and invalidates on date or system change', () => {
    const sun = new THREE.Mesh();
    const earth = makeMockPlanet('Earth', 'Earth');
    const mars = makeMockPlanet('Mars', 'Mars');
    const planets = [earth, mars];

    config.date = new Date('2026-06-15T12:00:00Z');
    config.coordinateSystem = 'Heliocentric';
    updatePlanets(planets, sun);

    const earthPosJune = earth.mesh.position.clone();
    expect(earthPosJune.length()).toBeGreaterThan(10);

    // Mutate position artificially to verify cached call skips recomputation when inputs are identical
    earth.mesh.position.set(123, 456, 789);
    updatePlanets(planets, sun);
    expect(earth.mesh.position.x).toBe(123);

    // Advance date -> cache must invalidate immediately and recompute real ephemeris
    config.date = new Date('2026-12-15T12:00:00Z');
    updatePlanets(planets, sun);
    expect(earth.mesh.position.x).not.toBe(123);
    expect(earth.mesh.position.distanceTo(earthPosJune)).toBeGreaterThan(50);

    // Switch to Geocentric -> Sun shifts away from origin and Earth moves to origin
    config.coordinateSystem = 'Geocentric';
    updatePlanets(planets, sun);
    expect(earth.mesh.position.length()).toBeLessThan(1e-6);
    expect(sun.position.length()).toBeGreaterThan(10);
  });

  it('shifts universeGroup accurately across Heliocentric, Geocentric, and Barycentric modes', () => {
    const universe = new THREE.Group();
    const sun = new THREE.Mesh();
    const earth = makeMockPlanet('Earth', 'Earth');
    earth.mesh.position.set(50, 0, 0);
    sun.position.set(0, 0, 0);

    config.coordinateSystem = 'Heliocentric';
    updateCoordinateSystem(universe, [earth], sun);
    expect(universe.position.length()).toBe(0);

    config.coordinateSystem = 'Geocentric';
    updateCoordinateSystem(universe, [earth], sun);
    expect(universe.position.x).toBeCloseTo(-50, 5);

    config.coordinateSystem = 'Barycentric';
    updateCoordinateSystem(universe, [earth], sun);
    expect(Number.isFinite(universe.position.x)).toBe(true);
    expect(Number.isFinite(universe.position.y)).toBe(true);
    expect(Number.isFinite(universe.position.z)).toBe(true);
  });
});
