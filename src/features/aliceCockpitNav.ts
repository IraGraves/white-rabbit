import type { Mesh, Object3D } from 'three';
import type { PlanetWrapper } from '../types';
import { getActiveCutawayBodies, restoreActiveCutawayBodies } from './planetaryCutaways';
import { snapshotSurfaceLabelOverrides, restoreSurfaceLabelOverrides } from './planetaryNomenclature';
import { config } from '../config';
import { restoreGraticuleOverrides, snapshotGraticuleOverrides } from './planetaryGraticule';

const storageKey = 'whiterabbit.aliceCockpit.navPrefs.v1';
const orbitKeys = ['showSunOrbits', 'showPlanetOrbits', 'showDwarfPlanetOrbits', 'showMoonOrbits'] as const;
const keys = [
  'showOrbits', ...orbitKeys, 'showLatLonGrid', 'showAxes', 'showHabitableZone',
  'showNomenclature', 'showZodiacs', 'showZodiacSigns', 'showMilkyWay', 'showMagneticFields',
] as const;
type Flags = Record<(typeof keys)[number], boolean>;

export function cockpitOrbitsActive(): boolean {
  return orbitKeys.some(key => config[key]);
}

export function setCockpitOrbits(enabled: boolean): void {
  config.showOrbits = enabled;
  for (const key of orbitKeys) config[key] = enabled;
}

export function cockpitNavSnapshot() {
  const flags = {} as Flags;
  for (const key of keys) flags[key] = config[key];
  return {
    flags, grids: snapshotGraticuleOverrides(), labels: snapshotSurfaceLabelOverrides(),
    cutaways: getActiveCutawayBodies(),
  };
}

export class CockpitNavigation {
  private previous: ReturnType<typeof cockpitNavSnapshot> | null = null;

  private readonly visibility = new Map<Object3D, boolean>();
  private readonly orbits = new Map<PlanetWrapper, boolean | undefined>();
  private photometry?: { gamma: number; starBrightness: number };

  enter(planets: PlanetWrapper[] = [], sun?: Mesh | null): void {
    if (this.previous) return;
    this.previous = cockpitNavSnapshot();
    this.photometry = { gamma: config.gamma, starBrightness: config.starBrightness };
    // Full scene sync resets Finder overrides. Restore both the data and the rendered lines.
    const remember = (obj?: Object3D | null) => {
      if (obj) this.visibility.set(obj, obj.visible);
    };
    remember((sun as (Mesh & { axisLine?: Object3D }) | null)?.axisLine);
    for (const planet of planets) {
      this.orbits.set(planet, planet.data.orbitVisibleOverride);
      planet.data.orbitVisibleOverride = undefined;
      remember(planet.orbitLine);
      for (const body of [planet, ...(planet.moons ?? [])]) {
        remember(body.data.axisLine);
        remember(body.mesh.getObjectByName('MagneticField'));
      }
      for (const moon of planet.moons ?? []) remember(moon.data.orbitLine);
    }
    setCockpitOrbits(false);
    try {
      const prefs = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      for (const key of keys) {
        if (typeof prefs?.flags?.[key] === 'boolean') config[key] = prefs.flags[key];
      }
      config.showOrbits = cockpitOrbitsActive();
      if (prefs?.grids && typeof prefs.grids === 'object' && !Array.isArray(prefs.grids)) {
        restoreGraticuleOverrides(prefs.grids);
      }
      if (prefs?.labels && typeof prefs.labels === 'object' && !Array.isArray(prefs.labels)) {
        restoreSurfaceLabelOverrides(prefs.labels);
      }
      if (Array.isArray(prefs?.cutaways)) restoreActiveCutawayBodies(prefs.cutaways);
    } catch { /* Missing storage or invalid JSON leaves first-entry defaults intact. */ }
  }

  save(): void {
    if (!this.previous) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(cockpitNavSnapshot()));
    } catch { /* Session-only when storage is disabled. */ }
  }

  leave(sync?: () => void): void {
    if (!this.previous) return;
    this.save();
    Object.assign(config, this.previous.flags, this.photometry);
    restoreGraticuleOverrides(this.previous.grids);
    restoreSurfaceLabelOverrides(this.previous.labels);
    restoreActiveCutawayBodies(this.previous.cutaways);
    this.previous = null;
    const restoreOrbits = () => {
      for (const [planet, override] of this.orbits) planet.data.orbitVisibleOverride = override;
    };
    restoreOrbits();
    try {
      sync?.();
    } finally {
      restoreOrbits();
      for (const [obj, visible] of this.visibility) obj.visible = visible;
      this.visibility.clear();
      this.orbits.clear();
    }
  }
}
