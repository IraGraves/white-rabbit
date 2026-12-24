/**
 * @file observerNavigation.ts
 * @description LG-5A: Intelligent observer-centric astronomical navigation:
 * - 6 explicit visibility states (VISIBLE, LOW_VISIBILITY, DAYLIGHT, BELOW_HORIZON,
 *   SEASONALLY_UNFAVORABLE, NEVER_RISES_AT_LOCATION)
 * - 5 context-dependent user actions (Show/Telescope, Jump to Best Time, Time-Lapse to Rise,
 *   Alternative Observatory Site, Temporary Free Sky View without changing time/location)
 * - Automatic saved observer state for 1-click return
 * - Bilingual German/English search aliases (Messier, NGC, common names)
 */
import * as THREE from 'three';

export type ObserverVisibilityState =
  | 'VISIBLE'
  | 'LOW_VISIBILITY'
  | 'DAYLIGHT'
  | 'BELOW_HORIZON'
  | 'SEASONALLY_UNFAVORABLE'
  | 'NEVER_RISES_AT_LOCATION';

export interface SavedObserverState {
  bodyName: string;
  latDeg: number;
  lonDeg: number;
  dateMs: number;
  label: string;
}

export interface AlternativeSiteSuggestion {
  presetId: string;
  label: string;
  latDeg: number;
  lonDeg: number;
  maxAltDeg: number;
}

export interface ObserverContext {
  active: boolean;
  bodyName: string;
  latDeg: number;
  lonDeg: number;
  zenithWorld: THREE.Vector3;
  northWorld: THREE.Vector3;
  eastWorld: THREE.Vector3;
  sunWorld: THREE.Vector3;
  fovDeg: number;
  date: Date;
  freeSkyView: boolean;
  hasSavedState: boolean;
  savedStateLabel: string | null;
}

export interface ObserverSkyTarget {
  id: string;
  name: string;
  subtitle?: string;
  kind: 'sun' | 'planet' | 'dwarf' | 'moon' | 'star' | 'dso';
  catalogId?: string;
  raDeg?: number;
  decDeg?: number;
  /** Returns unit direction vector in current Three.js world space from observer camera */
  getWorldDir: () => THREE.Vector3 | null;
}

export interface ObserverVisibilityInfo {
  state: ObserverVisibilityState;
  altitudeDeg: number;
  azimuthDeg: number;
  compassLabel: string;
  sunAltitudeDeg: number;
  isAboveHorizon: boolean;
  isDaylight: boolean;
  isCircumpolar: boolean;
  neverRises: boolean;
  maxAltitudeDeg: number;
  minAltitudeDeg: number;
  nextRiseDate: Date | null;
  nextBestNightDate: Date | null;
  recommendedSite: AlternativeSiteSuggestion | null;
}

export interface LookingGlassNavigationBridge {
  getObserverContext: () => ObserverContext | null;
  slewToSkyTarget: (
    target: ObserverSkyTarget,
    options?: { targetFovDeg?: number; track?: boolean; showReticle?: boolean; allowBelowHorizon?: boolean }
  ) => boolean;
  stopTracking: () => void;
  getTrackedTargetId: () => string | null;
  jumpToObservationTime: (date: Date, target: ObserverSkyTarget, targetFovDeg?: number) => boolean;
  startTimeLapseToTarget: (target: ObserverSkyTarget, targetFovDeg?: number) => boolean;
  stopTimeLapse: () => void;
  isTimeLapseActive: () => boolean;
  jumpToAlternativeSite: (site: AlternativeSiteSuggestion, target: ObserverSkyTarget, targetFovDeg?: number) => boolean;
  setFreeSkyView: (enabled: boolean) => void;
  isFreeSkyViewActive: () => boolean;
  restoreSavedObserverState: () => boolean;
}

let activeBridge: LookingGlassNavigationBridge | null = null;

export function registerLookingGlassNavigationBridge(bridge: LookingGlassNavigationBridge | null): void {
  activeBridge = bridge;
}

export function getLookingGlassNavigationBridge(): LookingGlassNavigationBridge | null {
  return activeBridge;
}

/**
 * Bilingual German + English astronomical aliases (Messier, NGC, constellations, common names).
 */
export const OBSERVER_SEARCH_ALIASES: Record<string, string[]> = {
  M45: ['Plejaden', 'Pleiades', 'Siebengestirn', 'Seven Sisters', 'M45', 'Messier 45', 'NGC 1432', 'NGC 1435'],
  M42: ['Orionnebel', 'Großer Orionnebel', 'Orion Nebula', 'Great Orion Nebula', 'M42', 'Messier 42', 'NGC 1976'],
  M43: ['De Mairans Nebel', 'M43', 'Messier 43', 'NGC 1982'],
  M31: ['Andromedagalaxie', 'Andromedanebel', 'Andromeda Galaxy', 'M31', 'Messier 31', 'NGC 224'],
  M33: ['Dreiecksnebel', 'Triangulum Galaxy', 'M33', 'Messier 33', 'NGC 598'],
  M1: ['Krebsnebel', 'Krabbennebel', 'Crab Nebula', 'M1', 'Messier 1', 'NGC 1952'],
  M8: ['Lagunennebel', 'Lagoon Nebula', 'M8', 'Messier 8', 'NGC 6523'],
  M13: ['Herkuleshaufen', 'Hercules Cluster', 'M13', 'Messier 13', 'NGC 6205'],
  M16: ['Adlernebel', 'Eagle Nebula', 'M16', 'Messier 16', 'NGC 6611'],
  M20: ['Trifidnebel', 'Trifid Nebula', 'M20', 'Messier 20', 'NGC 6514'],
  M27: ['Hantelnebel', 'Dumbbell Nebula', 'M27', 'Messier 27', 'NGC 6853'],
  M51: ['Whirlpool-Galaxie', 'Strudelgalaxie', 'Whirlpool Galaxy', 'M51', 'Messier 51', 'NGC 5194'],
  M57: ['Ringnebel', 'Ring Nebula', 'M57', 'Messier 57', 'NGC 6720'],
  M81: ['Bodes Galaxie', 'Bode Galaxy', 'M81', 'Messier 81', 'NGC 3031'],
  M82: ['Zigarrengalaxie', 'Cigar Galaxy', 'M82', 'Messier 82', 'NGC 3034'],
  M104: ['Sombrerogalaxie', 'Sombrero Galaxy', 'M104', 'Messier 104', 'NGC 4594'],
  ACRUX: ['Acrux', 'Kreuz des Südens', 'Southern Cross', 'Alpha Crucis', 'Crux', 'HIP 60718'],
  MIMOSA: ['Mimosa', 'Becrux', 'Kreuz des Südens', 'Beta Crucis', 'HIP 62434'],
  POLARIS: ['Polaris', 'Polarstern', 'Nordstern', 'North Star', 'Alpha Ursae Minoris', 'HIP 11767'],
  SIRIUS: ['Sirius', 'Hundsstern', 'Dog Star', 'Alpha Canis Majoris', 'HIP 32349'],
  BETELGEUSE: ['Beteigeuze', 'Betelgeuse', 'Alpha Orionis', 'HIP 27989'],
  RIGEL: ['Rigel', 'Beta Orionis', 'HIP 24436'],
  VEGA: ['Wega', 'Vega', 'Alpha Lyrae', 'HIP 91262'],
  ARCTURUS: ['Arktur', 'Arkturus', 'Arcturus', 'Alpha Bootis', 'HIP 69673'],
  ALTAIR: ['Atair', 'Altair', 'Alpha Aquilae', 'HIP 97649'],
  DENEB: ['Deneb', 'Alpha Cygni', 'HIP 102098'],
  CAPELLA: ['Capella', 'Kapella', 'Alpha Aurigae', 'HIP 24608'],
  ALDEBARAN: ['Aldebaran', 'Alpha Tauri', 'HIP 21421'],
  ANTARES: ['Antares', 'Alpha Scorpii', 'HIP 80763'],
  PROCYON: ['Prokyon', 'Procyon', 'Alpha Canis Minoris', 'HIP 37279'],
  SPICA: ['Spica', 'Spika', 'Alpha Virginis', 'HIP 65474'],
  ALCYONE: ['Alkyone', 'Alcyone', 'Eta Tauri', '25 Tauri', 'HIP 17702'],
  MEROPE: ['Merope', '23 Tauri', 'HIP 17608'],
  MOON: ['Mond', 'Moon', 'Luna'],
  SUN: ['Sonne', 'Sun', 'Sol'],
  VENUS: ['Venus', 'Morgenstern', 'Abendstern'],
};

export function getObserverSearchAliases(catalogId?: string, name?: string): string[] {
  const out = new Set<string>();
  const keys = [catalogId, name]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.trim().toUpperCase());
  for (const k of keys) {
    if (OBSERVER_SEARCH_ALIASES[k]) {
      for (const a of OBSERVER_SEARCH_ALIASES[k]) out.add(a);
    }
    const base = k.split('—')[0].split('-')[0].trim();
    if (OBSERVER_SEARCH_ALIASES[base]) {
      for (const a of OBSERVER_SEARCH_ALIASES[base]) out.add(a);
    }
  }
  return Array.from(out);
}

export function recommendedObserverFovDeg(
  kind: ObserverSkyTarget['kind'],
  catalogId?: string,
  name?: string
): number {
  const key = `${catalogId ?? ''} ${name ?? ''}`.toUpperCase();
  if (key.includes('M45') || key.includes('PLEIAD') || key.includes('PLEJAD')) return 3.5;
  if (key.includes('M42') || key.includes('ORION NEB') || key.includes('ORIONNEB')) return 2.8;
  if (key.includes('M31') || key.includes('ANDROMEDA')) return 4.2;
  if (kind === 'dso') return 3.0;
  if (kind === 'moon' || kind === 'sun') return 2.2;
  if (kind === 'planet' || kind === 'dwarf') return 1.5;
  return 5.0;
}

function azimuthToCompass(azDeg: number): string {
  const dirs = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((azDeg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function approxSunRaDecDeg(date: Date): { raDeg: number; decDeg: number } {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;
  const L = (280.460 + 0.9856474 * n) % 360;
  const g = THREE.MathUtils.degToRad((357.528 + 0.9856003 * n) % 360);
  const lambda = THREE.MathUtils.degToRad(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
  const eps = THREE.MathUtils.degToRad(23.439 - 0.0000004 * n);
  const raRad = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  const decRad = Math.asin(Math.max(-1, Math.min(1, Math.sin(eps) * Math.sin(lambda))));
  return {
    raDeg: ((THREE.MathUtils.radToDeg(raRad) % 360) + 360) % 360,
    decDeg: THREE.MathUtils.radToDeg(decRad),
  };
}

export function raDecToAltitudeDeg(raDeg: number, decDeg: number, latDeg: number, lonDeg: number, date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  const gmstDeg = ((280.46061837 + 360.98564736629 * d) % 360 + 360) % 360;
  const lstDeg = ((gmstDeg + lonDeg) % 360 + 360) % 360;
  const haRad = THREE.MathUtils.degToRad(((lstDeg - raDeg) % 360 + 360) % 360);
  const decRad = THREE.MathUtils.degToRad(decDeg);
  const latRad = THREE.MathUtils.degToRad(latDeg);
  const sinAlt = Math.sin(decRad) * Math.sin(latRad) + Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
  return THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, sinAlt))));
}

const CANDIDATE_OBSERVATORIES: Array<{ presetId: string; label: string; latDeg: number; lonDeg: number }> = [
  { presetId: 'atacama', label: 'Atacama / Paranal, Chile (24,6°S)', latDeg: -24.627, lonDeg: -70.404 },
  { presetId: 'mauna_kea', label: 'Mauna Kea, Hawaii (19,8°N)', latDeg: 19.8207, lonDeg: -155.4681 },
  { presetId: 'la_palma', label: 'La Palma, Kanaren (28,8°N)', latDeg: 28.7636, lonDeg: -17.8947 },
  { presetId: 'berlin', label: 'Berlin, Deutschland (52,5°N)', latDeg: 52.52, lonDeg: 13.405 },
  { presetId: 'tromso', label: 'Tromsø, Norwegen (69,6°N)', latDeg: 69.6492, lonDeg: 18.9553 },
];

export function recommendAlternativeSite(decDeg: number, currentLatDeg: number): AlternativeSiteSuggestion {
  let best = CANDIDATE_OBSERVATORIES[0];
  let bestScore = -999;
  for (const site of CANDIDATE_OBSERVATORIES) {
    const maxAlt = 90 - Math.abs(site.latDeg - decDeg);
    // Prefer opposite hemisphere when object never rises, and high culmination altitude
    const diffBonus = Math.abs(site.latDeg - currentLatDeg) > 25 ? 8 : 0;
    const score = maxAlt + diffBonus;
    if (score > bestScore) {
      bestScore = score;
      best = site;
    }
  }
  return {
    ...best,
    maxAltDeg: Number((90 - Math.abs(best.latDeg - decDeg)).toFixed(1)),
  };
}

export function computeObserverVisibility(params: {
  latDeg: number;
  lonDeg: number;
  date: Date;
  worldDir?: THREE.Vector3 | null;
  zenithWorld?: THREE.Vector3 | null;
  northWorld?: THREE.Vector3 | null;
  eastWorld?: THREE.Vector3 | null;
  sunWorld?: THREE.Vector3 | null;
  raDeg?: number;
  decDeg?: number;
  isSun?: boolean;
}): ObserverVisibilityInfo {
  const { latDeg, lonDeg, date, worldDir, zenithWorld, northWorld, eastWorld, sunWorld, raDeg, decDeg, isSun } =
    params;

  let altitudeDeg = 0;
  let azimuthDeg = 0;
  if (worldDir && zenithWorld && northWorld && eastWorld) {
    const dir = worldDir.clone().normalize();
    const z = zenithWorld.clone().normalize();
    const n = northWorld.clone().normalize();
    const e = eastWorld.clone().normalize();
    altitudeDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, dir.dot(z)))));
    const azRad = Math.atan2(dir.dot(e), dir.dot(n));
    azimuthDeg = ((THREE.MathUtils.radToDeg(azRad) % 360) + 360) % 360;
  } else if (typeof raDeg === 'number' && typeof decDeg === 'number') {
    altitudeDeg = raDecToAltitudeDeg(raDeg, decDeg, latDeg, lonDeg, date);
  }

  let sunAltitudeDeg = -20;
  if (sunWorld && zenithWorld) {
    sunAltitudeDeg = THREE.MathUtils.radToDeg(
      Math.asin(Math.max(-1, Math.min(1, sunWorld.clone().normalize().dot(zenithWorld.clone().normalize()))))
    );
  } else {
    const s = approxSunRaDecDeg(date);
    sunAltitudeDeg = raDecToAltitudeDeg(s.raDeg, s.decDeg, latDeg, lonDeg, date);
  }

  const isAboveHorizon = altitudeDeg >= 0.0;
  const isDaylight = !isSun && sunAltitudeDeg > -6.0;

  let maxAltitudeDeg = 90;
  let minAltitudeDeg = -90;
  let isCircumpolar = false;
  let neverRises = false;
  let nextRiseDate: Date | null = null;
  let nextBestNightDate: Date | null = null;
  let foundWithin24h = false;
  let recommendedSite: AlternativeSiteSuggestion | null = null;

  if (typeof raDeg === 'number' && typeof decDeg === 'number') {
    maxAltitudeDeg = 90 - Math.abs(latDeg - decDeg);
    minAltitudeDeg = latDeg >= 0 ? latDeg + decDeg - 90 : -latDeg - decDeg - 90;
    isCircumpolar = minAltitudeDeg > 0.5;
    neverRises = maxAltitudeDeg <= 0.5;

    if (neverRises || maxAltitudeDeg < 15) {
      recommendedSite = recommendAlternativeSite(decDeg, latDeg);
    }

    if (!neverRises) {
      const startMs = date.getTime();
      const stepMs = 10 * 60 * 1000;
      let prevAlt = raDecToAltitudeDeg(raDeg, decDeg, latDeg, lonDeg, date);
      let bestScore = -999;
      let bestDate: Date | null = null;

      for (let i = 1; i <= 144; i++) {
        const d = new Date(startMs + i * stepMs);
        const alt = raDecToAltitudeDeg(raDeg, decDeg, latDeg, lonDeg, d);
        if (!isAboveHorizon && !nextRiseDate && prevAlt < 1.5 && alt >= 1.5) {
          nextRiseDate = d;
        }
        const sun = approxSunRaDecDeg(d);
        const sunAlt = raDecToAltitudeDeg(sun.raDeg, sun.decDeg, latDeg, lonDeg, d);
        if (isSun) {
          if (alt >= 10 && alt > bestScore) {
            bestScore = alt;
            bestDate = d;
          }
        } else if (alt >= Math.min(12, Math.max(4, maxAltitudeDeg * 0.6)) && sunAlt <= -8) {
          const score = alt + (sunAlt <= -12 ? 25 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestDate = d;
          }
        }
        prevAlt = alt;
      }

      if (bestDate) {
        foundWithin24h = true;
      } else if (!isSun) {
        for (let dayOffset = 5; dayOffset <= 180; dayOffset += 5) {
          for (let h = 0; h < 24; h += 2) {
            const d = new Date(startMs + dayOffset * 86400000 + h * 3600000);
            const alt = raDecToAltitudeDeg(raDeg, decDeg, latDeg, lonDeg, d);
            const sun = approxSunRaDecDeg(d);
            const sunAlt = raDecToAltitudeDeg(sun.raDeg, sun.decDeg, latDeg, lonDeg, d);
            if (alt >= Math.min(15, Math.max(5, maxAltitudeDeg * 0.65)) && sunAlt <= -12) {
              bestDate = d;
              break;
            }
          }
          if (bestDate) break;
        }
      }
      nextBestNightDate = bestDate;
    }
  }

  let state: ObserverVisibilityState = 'VISIBLE';
  if (neverRises) {
    state = 'NEVER_RISES_AT_LOCATION';
  } else if (!isAboveHorizon) {
    state = !foundWithin24h && nextBestNightDate ? 'SEASONALLY_UNFAVORABLE' : 'BELOW_HORIZON';
  } else if (isDaylight) {
    state = !foundWithin24h && nextBestNightDate ? 'SEASONALLY_UNFAVORABLE' : 'DAYLIGHT';
  } else if (altitudeDeg < 5.0) {
    state = 'LOW_VISIBILITY';
  } else {
    state = 'VISIBLE';
  }

  return {
    state,
    altitudeDeg: Number(altitudeDeg.toFixed(1)),
    azimuthDeg: Number(azimuthDeg.toFixed(1)),
    compassLabel: azimuthToCompass(azimuthDeg),
    sunAltitudeDeg: Number(sunAltitudeDeg.toFixed(1)),
    isAboveHorizon,
    isDaylight,
    isCircumpolar,
    neverRises,
    maxAltitudeDeg: Number(maxAltitudeDeg.toFixed(1)),
    minAltitudeDeg: Number(minAltitudeDeg.toFixed(1)),
    nextRiseDate,
    nextBestNightDate,
    recommendedSite,
  };
}
