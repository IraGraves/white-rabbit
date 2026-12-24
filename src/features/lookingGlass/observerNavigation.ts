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
  fovDeg: number;
  wasStopped: boolean;
  lookDir: [number, number, number] | null;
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
  /** Optional time-dependent RA/Dec ephemeris for moving objects (Moon, Sun, Planets) */
  getRaDecAtDate?: (date: Date) => { raDeg: number; decDeg: number } | null;
  /** Returns unit direction vector in current Three.js world space from observer camera */
  getWorldDir: () => THREE.Vector3 | null;
}

export interface ObserverVisibilityInfo {
  state: ObserverVisibilityState;
  altitudeDeg: number;
  azimuthDeg: number;
  compassLabel: string;
  sunAltitudeDeg: number;
  sunSeparationDeg: number | null;
  seasonalReason: 'near_sun' | 'bright_summer_night' | 'no_dark_overlap' | null;
  isAboveHorizon: boolean;
  isDaylight: boolean;
  isCircumpolar: boolean;
  neverRises: boolean;
  maxAltitudeDeg: number;
  minAltitudeDeg: number;
  nextRiseDate: Date | null;
  nextSetDate: Date | null;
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

export function azimuthToCompass(azDeg: number, locale: 'de' | 'en' = 'de'): string {
  const dirs = locale === 'en'
    ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    : ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((azDeg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function raDecToAltAzDeg(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lonDeg: number,
  date: Date
): { altDeg: number; azDeg: number } {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  const gmstDeg = ((280.46061837 + 360.98564736629 * d) % 360 + 360) % 360;
  const lstDeg = ((gmstDeg + lonDeg) % 360 + 360) % 360;
  const haRad = THREE.MathUtils.degToRad(((lstDeg - raDeg) % 360 + 360) % 360);
  const decRad = THREE.MathUtils.degToRad(decDeg);
  const latRad = THREE.MathUtils.degToRad(latDeg);
  const sinAlt = Math.sin(decRad) * Math.sin(latRad) + Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const cosAlt = Math.max(1e-7, Math.cos(altRad));
  const sinAz = (-Math.cos(decRad) * Math.sin(haRad)) / cosAlt;
  const cosAz = (Math.sin(decRad) - Math.sin(latRad) * Math.sin(altRad)) / (Math.max(1e-7, Math.cos(latRad)) * cosAlt);
  const azDeg = ((THREE.MathUtils.radToDeg(Math.atan2(sinAz, cosAz)) % 360) + 360) % 360;
  return { altDeg: THREE.MathUtils.radToDeg(altRad), azDeg };
}

/** Angular separation (degrees) between two equatorial points (RA, Dec in degrees). */
export function angularSepRaDecDeg(ra1: number, dec1: number, ra2: number, dec2: number): number {
  const r1 = THREE.MathUtils.degToRad(ra1);
  const d1 = THREE.MathUtils.degToRad(dec1);
  const r2 = THREE.MathUtils.degToRad(ra2);
  const d2 = THREE.MathUtils.degToRad(dec2);
  const cosSep = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(r1 - r2);
  return THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, cosSep))));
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

const CANDIDATE_OBSERVATORIES: Array<{
  presetId: string;
  labelDe: string;
  labelEn: string;
  latDeg: number;
  lonDeg: number;
}> = [
  { presetId: 'atacama', labelDe: 'Atacama / Paranal, Chile (24,6°S)', labelEn: 'Atacama / Paranal, Chile (24.6°S)', latDeg: -24.627, lonDeg: -70.404 },
  { presetId: 'mauna_kea', labelDe: 'Mauna Kea, Hawaii (19,8°N)', labelEn: 'Mauna Kea, Hawaii (19.8°N)', latDeg: 19.8207, lonDeg: -155.4681 },
  { presetId: 'la_palma', labelDe: 'La Palma, Kanaren (28,8°N)', labelEn: 'La Palma, Canary Islands (28.8°N)', latDeg: 28.7636, lonDeg: -17.8947 },
  { presetId: 'berlin', labelDe: 'Berlin, Deutschland (52,5°N)', labelEn: 'Berlin, Germany (52.5°N)', latDeg: 52.52, lonDeg: 13.405 },
  { presetId: 'tromso', labelDe: 'Tromsø, Norwegen (69,6°N)', labelEn: 'Tromsø, Norway (69.6°N)', latDeg: 69.6492, lonDeg: 18.9553 },
];

export function recommendAlternativeSite(
  decDeg: number,
  currentLatDeg: number,
  locale: 'de' | 'en' = 'de'
): AlternativeSiteSuggestion {
  let best = CANDIDATE_OBSERVATORIES[0];
  let bestScore = -999;
  for (const site of CANDIDATE_OBSERVATORIES) {
    const maxAlt = 90 - Math.abs(site.latDeg - decDeg);
    const diffBonus = Math.abs(site.latDeg - currentLatDeg) > 25 ? 8 : 0;
    const score = maxAlt + diffBonus;
    if (score > bestScore) {
      bestScore = score;
      best = site;
    }
  }
  return {
    presetId: best.presetId,
    label: locale === 'en' ? best.labelEn : best.labelDe,
    latDeg: best.latDeg,
    lonDeg: best.lonDeg,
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
  getRaDecAtDate?: (date: Date) => { raDeg: number; decDeg: number } | null;
  kind?: ObserverSkyTarget['kind'];
  isSun?: boolean;
  locale?: 'de' | 'en';
}): ObserverVisibilityInfo {
  const {
    latDeg,
    lonDeg,
    date,
    worldDir,
    zenithWorld,
    northWorld,
    eastWorld,
    sunWorld,
    raDeg: raIn,
    decDeg: decIn,
    getRaDecAtDate,
    kind,
    isSun: isSunFlag,
    locale = 'de',
  } = params;

  const isSun = Boolean(isSunFlag || kind === 'sun');
  const isMoon = kind === 'moon';
  const isMoving = kind === 'moon' || kind === 'planet' || kind === 'dwarf';
  const isDso = kind === 'dso';
  const resolveRaDec = (d: Date): { raDeg: number; decDeg: number } | null => {
    if (getRaDecAtDate) {
      const p = getRaDecAtDate(d);
      if (p) return p;
    }
    if (typeof raIn === 'number' && typeof decIn === 'number') {
      return { raDeg: raIn, decDeg: decIn };
    }
    return null;
  };
  const nowEqu = resolveRaDec(date);
  const raDeg = nowEqu?.raDeg;
  const decDeg = nowEqu?.decDeg;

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
    const aa = raDecToAltAzDeg(raDeg, decDeg, latDeg, lonDeg, date);
    altitudeDeg = aa.altDeg;
    azimuthDeg = aa.azDeg;
  }

  let sunAltitudeDeg = -20;
  const sunNow = approxSunRaDecDeg(date);
  if (sunWorld && zenithWorld) {
    sunAltitudeDeg = THREE.MathUtils.radToDeg(
      Math.asin(Math.max(-1, Math.min(1, sunWorld.clone().normalize().dot(zenithWorld.clone().normalize()))))
    );
  } else {
    sunAltitudeDeg = raDecToAltitudeDeg(sunNow.raDeg, sunNow.decDeg, latDeg, lonDeg, date);
  }

  const sunSeparationDeg =
    typeof raDeg === 'number' && typeof decDeg === 'number'
      ? Number(angularSepRaDecDeg(raDeg, decDeg, sunNow.raDeg, sunNow.decDeg).toFixed(1))
      : null;

  // P1-06: Object-dependent twilight thresholds (DSOs require nautical/astronomical twilight <= -12°,
  // stars/planets <= -6° civil twilight, Moon/Sun remain observable in daylight).
  const twilightLimitDeg = isSun || isMoon ? 90.0 : isDso ? -12.0 : -6.0;
  const isAboveHorizon = altitudeDeg >= 0.0;
  const isDaylight = !isSun && !isMoon && sunAltitudeDeg > twilightLimitDeg;

  let maxAltitudeDeg = 90;
  let minAltitudeDeg = -90;
  let isCircumpolar = false;
  let neverRises = false;
  let nextRiseDate: Date | null = null;
  let nextSetDate: Date | null = null;
  let nextBestNightDate: Date | null = null;
  let foundWithin24h = false;
  let recommendedSite: AlternativeSiteSuggestion | null = null;
  let minSunAlt24h = sunAltitudeDeg;

  if (typeof raDeg === 'number' && typeof decDeg === 'number') {
    maxAltitudeDeg = Math.max(-90, Math.min(90, 90 - Math.abs(latDeg - decDeg)));
    // P2-01: Exact spherical minimum altitude: abs(lat + dec) - 90 clamped to [-90, 90]
    minAltitudeDeg = Math.max(-90, Math.min(90, Math.abs(latDeg + decDeg) - 90));
    isCircumpolar = !isMoving && minAltitudeDeg > 0.0;
    neverRises = !isMoving && maxAltitudeDeg <= 0.0;

    if (!isMoving && (neverRises || maxAltitudeDeg < 15)) {
      recommendedSite = recommendAlternativeSite(decDeg, latDeg, locale);
    }

    if (!neverRises) {
      const startMs = date.getTime();
      const stepMs = 5 * 60 * 1000; // 5-minute sampling + linear interpolation at 0° (P1-01)
      let prevAlt = raDecToAltitudeDeg(raDeg, decDeg, latDeg, lonDeg, date);
      let prevMs = startMs;
      let bestScore = -999;
      let bestDate: Date | null = null;

      for (let i = 1; i <= 288; i++) {
        const curMs = startMs + i * stepMs;
        const d = new Date(curMs);
        const equ = resolveRaDec(d);
        if (!equ) continue;
        const alt = raDecToAltitudeDeg(equ.raDeg, equ.decDeg, latDeg, lonDeg, d);
        if (!nextRiseDate && prevAlt < 0.0 && alt >= 0.0) {
          const frac = (0.0 - prevAlt) / Math.max(1e-6, alt - prevAlt);
          nextRiseDate = new Date(prevMs + frac * stepMs);
        }
        if (!nextSetDate && prevAlt >= 0.0 && alt < 0.0) {
          const frac = (prevAlt - 0.0) / Math.max(1e-6, prevAlt - alt);
          nextSetDate = new Date(prevMs + frac * stepMs);
        }
        const sun = approxSunRaDecDeg(d);
        const sunAlt = raDecToAltitudeDeg(sun.raDeg, sun.decDeg, latDeg, lonDeg, d);
        if (sunAlt < minSunAlt24h) minSunAlt24h = sunAlt;
        if (isSun || isMoon) {
          if (alt >= 10 && alt > bestScore) {
            bestScore = alt;
            bestDate = d;
          }
        } else if (alt >= Math.min(12, Math.max(4, maxAltitudeDeg * 0.6)) && sunAlt <= twilightLimitDeg) {
          const score = alt + (sunAlt <= -12 ? 25 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestDate = d;
          }
        }
        prevAlt = alt;
        prevMs = curMs;
      }

      if (bestDate) {
        foundWithin24h = true;
      } else if (!isSun && !isMoon && !isMoving) {
        for (let dayOffset = 5; dayOffset <= 180; dayOffset += 5) {
          for (let h = 0; h < 24; h += 2) {
            const d = new Date(startMs + dayOffset * 86400000 + h * 3600000);
            const equ = resolveRaDec(d);
            if (!equ) continue;
            const alt = raDecToAltitudeDeg(equ.raDeg, equ.decDeg, latDeg, lonDeg, d);
            const sun = approxSunRaDecDeg(d);
            const sunAlt = raDecToAltitudeDeg(sun.raDeg, sun.decDeg, latDeg, lonDeg, d);
            if (alt >= Math.min(15, Math.max(5, maxAltitudeDeg * 0.65)) && sunAlt <= twilightLimitDeg) {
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
  let seasonalReason: 'near_sun' | 'bright_summer_night' | 'no_dark_overlap' | null = null;
  if (neverRises) {
    state = 'NEVER_RISES_AT_LOCATION';
  } else if (!isAboveHorizon) {
    if (!foundWithin24h && nextBestNightDate) {
      state = 'SEASONALLY_UNFAVORABLE';
      seasonalReason =
        sunSeparationDeg !== null && sunSeparationDeg < 35
          ? 'near_sun'
          : minSunAlt24h > twilightLimitDeg
            ? 'bright_summer_night'
            : 'no_dark_overlap';
    } else {
      state = 'BELOW_HORIZON';
    }
  } else if (isDaylight) {
    if (!foundWithin24h && nextBestNightDate) {
      state = 'SEASONALLY_UNFAVORABLE';
      seasonalReason =
        sunSeparationDeg !== null && sunSeparationDeg < 35
          ? 'near_sun'
          : minSunAlt24h > twilightLimitDeg
            ? 'bright_summer_night'
            : 'no_dark_overlap';
    } else {
      state = 'DAYLIGHT';
    }
  } else if (altitudeDeg < 5.0) {
    state = 'LOW_VISIBILITY';
  } else {
    state = 'VISIBLE';
  }

  return {
    state,
    altitudeDeg: Number(altitudeDeg.toFixed(1)),
    azimuthDeg: Number(azimuthDeg.toFixed(1)),
    compassLabel: azimuthToCompass(azimuthDeg, locale),
    sunAltitudeDeg: Number(sunAltitudeDeg.toFixed(1)),
    sunSeparationDeg,
    seasonalReason,
    isAboveHorizon,
    isDaylight,
    isCircumpolar,
    neverRises,
    maxAltitudeDeg: Number(maxAltitudeDeg.toFixed(1)),
    minAltitudeDeg: Number(minAltitudeDeg.toFixed(1)),
    nextRiseDate,
    nextSetDate,
    nextBestNightDate,
    recommendedSite,
  };
}
