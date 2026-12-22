/**
 * @file sceneSync.ts
 * @description Single-source-of-truth config -> 3D scene synchronization helper.
 *
 * Used whenever bulk state is restored (Share Links `#s=`, Planetarium Tours,
 * `SimulationControl`, or automated MCP/QA snapshot restoration) so every visual
 * subsystem matches `config` 1:1 without duplicating 70+ lines across callers.
 */
import type * as THREE from 'three';
import { config } from '../config';
import { syncMissionProbes, updateMissions } from '../features/missions';
import { updateRelativeOrbits } from '../systems/relativeOrbits';
import type { PlanetWrapper } from '../types';
import {
  updateAsterismsVisibility,
  updateAxesVisibility,
  updateConstellationsBoundariesVisibility,
  updateDwarfVisibility,
  updateHabitableZoneVisibility,
  updateMagneticFieldScales,
  updateMagneticFieldsVisibility,
  updateMoonVisibility,
  updateOrbitColors,
  updateOrbitsVisibility,
  updatePlanetVisibility,
  updateReferencePlane,
  updateSunMagneticFieldScale,
  updateSunVisibility,
  updateZodiacSignsVisibility,
} from '../ui/modules/visual/sceneUpdates';
import type { AppRenderer } from './rendererTypes';
import type { MilkyWayController } from './milkyWay';
import type { MilkyWay3DController } from './milkyWay3D';

export interface SceneSyncDeps {
  sun: THREE.Mesh;
  planets: PlanetWrapper[];
  orbitGroup: THREE.Group | null;
  relativeOrbitGroup: THREE.Group | null;
  universeGroup: THREE.Group | null;
  magneticFieldsGroup: THREE.Group | null;
  habitableZone: THREE.Mesh | null;
  zodiacGroup: THREE.Group;
  asterismsGroup: THREE.Group;
  constellationsGroup: THREE.Group;
  zodiacSignsGroup: THREE.Group;
  starsRef: { value: THREE.Group | null };
  renderer: AppRenderer | null;
  getMilkyWay: () => MilkyWayController | null;
  getMilkyWay3D: () => MilkyWay3DController | null;
  getDeepSkyGroup: () => THREE.Group | null;
  getSmallBodies: () => { setVisible(v: boolean): void } | null;
  getEarthConstellations: () => { setVisible(v: boolean): void; setDebrisVisible(v: boolean): void } | null;
  getSolarBoundaries: () => {
    setHeliosphereVisible(v: boolean): void;
    setOortCloudVisible(v: boolean): void;
  } | null;
  getSpacecraftFleets: () => { setVisible(v: boolean): void } | null;
  getExoplanets: () => { setVisible(v: boolean): void } | null;
}

/** Synchronizes every Three.js scene group, scale, material exposure, and visibility flag from `config`. */
export function syncFullSceneFromConfig(deps: SceneSyncDeps): void {
  const { sun, planets } = deps;

  sun.scale.setScalar(config.sunScale);
  for (const p of planets) {
    p.mesh.scale.setScalar(config.planetScale);
    for (const m of p.moons ?? []) {
      m.mesh.scale.setScalar(config.planetScale);
    }
  }

  if (deps.orbitGroup && deps.relativeOrbitGroup) {
    updateRelativeOrbits(deps.orbitGroup, deps.relativeOrbitGroup, planets, sun);
    updateOrbitsVisibility(deps.orbitGroup, planets, null);
    updateOrbitColors(deps.orbitGroup, deps.relativeOrbitGroup, planets);
  }
  if (deps.universeGroup) {
    updateReferencePlane(config.referencePlane, deps.universeGroup);
    updateSunMagneticFieldScale(deps.universeGroup, config.sunScale);
  }

  updateMagneticFieldScales(planets);
  updateMagneticFieldsVisibility(
    config.showMagneticFields,
    deps.magneticFieldsGroup,
    planets,
    null
  );

  const sunParent = sun.parent;
  const sunFieldBasic = sunParent?.getObjectByName('SunMagneticFieldBasic');
  if (sunFieldBasic) sunFieldBasic.visible = config.showSunMagneticFieldBasic;
  const solarWind = sunParent?.getObjectByName('MagneticField');
  if (solarWind) solarWind.visible = config.showSunMagneticField;

  updateAxesVisibility(config.showAxes, sun as unknown as { axisLine?: THREE.Object3D }, planets);
  updateHabitableZoneVisibility(config.showHabitableZone, deps.habitableZone);
  updateSunVisibility(config.showSun, sun);
  updatePlanetVisibility(config.showPlanets, planets);
  updateDwarfVisibility(config.showDwarfPlanets, planets);
  updateMoonVisibility(config.showLargestMoons, planets, 'largest');
  updateMoonVisibility(config.showMajorMoons, planets, 'major');
  updateMoonVisibility(config.showSmallMoons, planets, 'small');
  updateAsterismsVisibility(deps.zodiacGroup, deps.asterismsGroup);
  updateConstellationsBoundariesVisibility(deps.constellationsGroup);
  updateZodiacSignsVisibility(config.showZodiacSigns, deps.zodiacSignsGroup);

  const stars = deps.starsRef.value;
  if (stars?.userData.manager) {
    stars.userData.manager.setBrightness(config.starBrightness);
    stars.userData.manager.setSaturation(config.starSaturation);
    stars.userData.manager.setMagnitudeLimit(config.magnitudeLimit);
  }

  const mw = deps.getMilkyWay();
  const mw3d = deps.getMilkyWay3D();
  mw?.setVisible(config.showMilkyWay);
  mw3d?.setVisible(config.showMilkyWay);
  mw?.setBrightness(config.milkyWayBrightness ?? 0.45);
  mw3d?.setBrightness(config.milkyWayBrightness ?? 0.45);

  const deepSkyGroup = deps.getDeepSkyGroup();
  if (deepSkyGroup) deepSkyGroup.visible = config.showDeepSky;
  if (deps.renderer) deps.renderer.toneMappingExposure = config.gamma;

  deps.getSmallBodies()?.setVisible(config.showSmallBodies);
  deps.getEarthConstellations()?.setVisible(config.showEarthConstellations);
  deps.getEarthConstellations()?.setDebrisVisible(config.showEarthDebris);
  deps.getSolarBoundaries()?.setHeliosphereVisible(config.showHeliosphere);
  deps.getSolarBoundaries()?.setOortCloudVisible(config.showOortCloud);
  deps.getSpacecraftFleets()?.setVisible(config.showSpacecraftFleets);
  deps.getExoplanets()?.setVisible(config.showExoplanets);

  updateMissions();
  syncMissionProbes();
  const roadster = planets.find((p) => p.data.name === 'Tesla Roadster');
  if (roadster) {
    const showR = config.showMissions.teslaRoadster;
    if (roadster.group) roadster.group.visible = showR;
    if (roadster.orbitLine) roadster.orbitLine.visible = showR;
  }
}
