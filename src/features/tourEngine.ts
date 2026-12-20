/**
 * @file tourEngine.ts
 * @description Declarative Planetarium TourEngine v2 (.tour.json & #tour=<id> compatible) +
 * 8 built-in guided space journeys with full visualization choreography, cutaway framing,
 * spacecraft/mission targeting, speech-synced pacing, shareable R2 tour links, and automatic
 * pre-tour state restoration:
 *   1. Powers of Ten — Cosmic Zoom (Earth -> Laniakea)
 *   2. Pale Blue Dot (14 Feb 1990)
 *   3. The Voyager Grand Tour (1977-Today)
 *   4. Changing Worldviews (Heliocentric -> Geocentric -> Tychonic)
 *   5. Back to the Moon — Apollo to Artemis
 *   6. Century Eclipses 2026 & 2027
 *   7. Ocean Worlds & Alien Suns (Earth -> Europa -> Enceladus -> TRAPPIST-1)
 *   8. Inside the Worlds — Planetary Cutaways (Earth -> Moon -> Mars -> Jupiter -> Sun)
 */
import * as THREE from 'three';
import { config } from '../config';
import { getLocale, t } from '../i18n';
import { updateCoordinateSystem } from '../systems/coordinates';
import { updateRelativeOrbits } from '../systems/relativeOrbits';
import type { CelestialBodyData, CustomWindow, OriginAwareControls, PlanetWrapper } from '../types';
import { updateEarthDisplay } from '../ui/modules/visual/sceneUpdates';
import { windowManager } from '../ui/WindowManager';
import { setTourHeadlamp, getTourHeadlamp } from '../systems/lod/S2BodyGlobe';
import {
  earthAtlasState,
  updateEarthAtlasState,
  type EarthAtlasState,
} from './earthAtlasState';
import { applyScalePreset, getScalePreset } from './autoScale';
import {
  enterSurfaceModeForObject,
  isFlightHudVisible,
  setCameraMode,
  setFlightHudVisible,
  toggleCinemaMode,
} from './cameraNavigation';
import { TourHighlightController, type TourHighlightSpec } from './tourHighlights';
import { focusExoplanetSystem, loadExoplanetSystems } from './exoplanets';
import { flyToExtragalacticLandmark } from './extragalacticUniverse';
import {
  exitFocusMode,
  focusOnObject,
  isStationaryFocusActive,
  setStationaryFocus,
  showFocusNotification,
} from './focusMode';
import {
  clearAllCutaways,
  getActiveCutawayBodies,
  getActiveInteriorLabelBodies,
  setCutawayActiveForBody,
  setInteriorLabelsVisibleForBody,
} from './planetaryCutaways';
import {
  clearSurfaceLabelOverrides,
  flyToSurfaceLatLon,
  getActiveSurfaceLabelBodies,
  setSurfaceLabelsVisibleForBody,
} from './planetaryNomenclature';
import {
  focusSpacecraftFleetEntry,
  getActiveSpacecraftBodies,
  getSpacecraftFleetEntries,
  setSpacecraftVisibleForBody,
} from './spacecraftFleets';

const TOUR_API_BASE = 'https://whiterabbit-share-links.live-clouds-mirror.workers.dev';
const TOUR_CDN_BASE = 'https://tiles.whiterabbit.vision/tours';
const SPACECRAFT_BODIES = ['earth', 'moon', 'mars', 'mercury', 'venus', 'ceres'] as const;

export interface TourVisuals {
  // Scale & reference plane
  scalePreset?: 'Realistic' | 'Artistic';
  planetScale?: number;
  sunScale?: number;
  referencePlane?: 'Ecliptic' | 'Equatorial';

  // Planetary Cutaway & Interior Layer Labels (17 supported worlds)
  /** true = active targetBody, string / string[] = explicit body name(s), false = clear all */
  cutaway?: boolean | string | string[];
  /** true = active cutaway/target body, string / string[] = explicit body name(s), false = off */
  interiorLabels?: boolean | string | string[];

  // Orbits & Guides
  showOrbits?: boolean;
  showPlanetOrbits?: boolean;
  showDwarfPlanetOrbits?: boolean;
  showMoonOrbits?: boolean;
  showPlanetColors?: boolean;
  showAxes?: boolean;
  showHabitableZone?: boolean;
  showMagneticFields?: boolean;
  showSunMagneticField?: boolean;
  showSmallBodies?: boolean;
  showDwarfPlanets?: boolean;

  // Sky & Deep Space
  showMilkyWay?: boolean;
  showDeepSky?: boolean;
  showZodiacs?: boolean;
  showConstellations?: boolean;
  showAsterisms?: boolean;
  showZodiacSigns?: boolean;
  showExoplanets?: boolean;
  showExtragalactic?: boolean;
  showExtragalacticLabels?: boolean;
  magnitudeLimit?: number;

  // Surface Labels & Earth Layers
  /** true = targetBody, string / string[] = explicit body name(s), false = clear all */
  surfaceLabels?: boolean | string | string[];
  earthClouds?: boolean;
  earthCloudShadows?: boolean;
  earthNightLights?: boolean;
  earthAtmosphere?: boolean;
  earthBorders?: boolean;
  earthSubNations?: boolean;
  earthDistricts?: boolean;
  earthCapitalFlags?: boolean;
  showEarthConstellations?: boolean;

  // Orbital Satellites & Historic Missions
  /** true = targetBody, string / string[] = body fleets, false = hide all */
  satellites?: boolean | string | string[];
  showSpacecraftTrails?: boolean;
  /** Mission IDs to enable, e.g. ['voyager1', 'voyager2', 'cassini'] */
  missions?: string[];
  /** Earth Atlas overlays (PC Globe metrics, Tectonic Plates, Volcanoes, Earthquakes, Submarine Cables, Street/NASA Maps) */
  earthAtlas?: Partial<EarthAtlasState>;
}

export interface TourUiControl {
  /** Hide all UI chrome (same as cinemaMode: true; tour subtitle bar stays visible) */
  hideAll?: boolean;
  /** Fine-grained chrome toggles */
  hideDock?: boolean;
  hideOrrery?: boolean;
  hideTopControls?: boolean;
  hideFlightHud?: boolean;
  /** Floating windows to open (IDs or aliases: 'finder', 'visual', 'time', 'info', 'nav', 'music') */
  showWindows?: string[];
  /** Floating windows to hide */
  hideWindows?: string[];
  /** Close all floating windows not listed in showWindows */
  closeOtherWindows?: boolean;
}

export interface TourLighting {
  /** Ambient light intensity (default ~0.12..0.15; e.g. 1.5..4.0 reveals dark worlds & night sides) */
  ambientIntensity?: number;
  /** Renderer exposure / gamma (default 1.0; e.g. 1.3..1.8 for dim deep-space targets) */
  gamma?: number;
  /** Camera-aligned Planetarium Headlamp (true = 0.75, number = 0..3.0, or { intensity, color }) */
  headlamp?: boolean | number | { intensity?: number; color?: string };
}

export interface TourStep {
  title: string;
  narration: string;
  durationSec: number;
  // Targets (choose one)
  targetBody?: string; // Sun, Earth, Moon, Mars, Europa, ...
  targetMission?: string; // voyager1, voyager2, cassini, newHorizons, parkerSolarProbe, juno, rosetta, ...
  targetSpacecraft?: string; // ISS, JWST, Hubble, Tiangong, LRO, MRO, Gateway, ...
  surfaceLatLon?: { lat: number; lon: number; altMult?: number };
  enterSurfaceMode?: boolean;
  extragalacticId?: string;
  exoplanetHost?: string;
  // Camera & Show Direction
  distanceMult?: number; // ~1.5 (close) .. 3.0 (default) .. 10 (wide)
  stationaryLock?: boolean;
  cinemaMode?: boolean;
  waitForSpeech?: boolean;
  // Time & Reference Frame
  jumpToDate?: string; // ISO date
  simSpeed?: number;
  paused?: boolean;
  coordinateSystem?: 'Heliocentric' | 'Geocentric' | 'Tychonic' | 'Barycentric';
  eclipseShadowMode?: 'realistic' | 'highlight' | 'off';
  // Legacy top-level shortcuts (backward compatible)
  showExoplanets?: boolean;
  showSmallBodies?: boolean;
  // Full visualization, GUI, highlight & lighting choreography for this step
  visuals?: TourVisuals;
  ui?: TourUiControl;
  highlights?: TourHighlightSpec[];
  lighting?: TourLighting;
}

export interface TourDefinition {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  author?: string;
  voiceByDefault?: boolean;
  cinemaMode?: boolean;
  restoreOnEnd?: boolean;
  steps: TourStep[];
}

export const BUILTIN_TOURS: readonly TourDefinition[] = [
  {
    id: 'powers_of_ten',
    title: 'Powers of Ten — Cosmic Zoom',
    subtitle: "From Earth's blue horizon across the Solar System to Andromeda and Laniakea.",
    icon: '🌌',
    steps: [
      {
        title: 'Chapter 1 · Pale Blue Home',
        narration:
          'Our journey begins above Earth — 12,742 km wide, wrapped in living clouds and liquid oceans.',
        durationSec: 7,
        targetBody: 'Earth',
        simSpeed: 120,
      },
      {
        title: "Chapter 2 · Earth's Companion",
        narration:
          '384,400 kilometers outward orbits the Moon, preserving four billion years of impact history.',
        durationSec: 7,
        targetBody: 'Moon',
        simSpeed: 600,
      },
      {
        title: 'Chapter 3 · The Outer Giants',
        narration:
          "At 1.4 billion kilometers from the Sun, Saturn's icy rings span 280,000 kilometers across space.",
        durationSec: 7,
        targetBody: 'Saturn',
        simSpeed: 1200,
      },
      {
        title: 'Chapter 4 · Andromeda Galaxy (M31)',
        narration:
          '2.54 million light-years beyond our Milky Way lies Andromeda — a trillion stars bound to merge with us.',
        durationSec: 8,
        extragalacticId: 'm31',
      },
      {
        title: 'Chapter 5 · Virgo & Laniakea',
        narration:
          'At 54 to 220 million light-years, thousands of galaxies trace the cosmic filaments toward the Great Attractor.',
        durationSec: 8,
        extragalacticId: 'virgo_cluster',
      },
    ],
  },
  {
    id: 'planetary_interiors',
    title: 'Inside the Worlds — Planetary Cutaways',
    subtitle:
      'Slice open Earth, the Moon, Mars, Jupiter, and the Sun to inspect their glowing internal layers.',
    icon: '🌋',
    steps: [
      {
        title: 'Earth · Iron Dynamo & Silicate Mantle',
        narration:
          'Beneath a paper-thin crust, Earth hides a churning silicate mantle and a liquid iron outer core generating our magnetic shield.',
        durationSec: 9,
        targetBody: 'Earth',
        simSpeed: 120,
        visuals: {
          cutaway: true,
          interiorLabels: true,
          surfaceLabels: true,
          earthClouds: false,
        },
      },
      {
        title: 'Moon · Ancient Frozen Core',
        narration:
          'Inside the Moon lies a thick anorthosite crust, a cooled rocky mantle, and a tiny iron-rich core just 350 kilometers wide.',
        durationSec: 8,
        targetBody: 'Moon',
        simSpeed: 120,
        visuals: {
          cutaway: true,
          interiorLabels: true,
          surfaceLabels: true,
        },
      },
      {
        title: 'Mars · Liquid Iron-Sulfur Heart',
        narration:
          'NASA InSight seismic data revealed that Mars harbors a surprisingly large liquid iron-alloy core beneath a stagnant mantle.',
        durationSec: 9,
        targetBody: 'Mars',
        simSpeed: 120,
        visuals: {
          cutaway: true,
          interiorLabels: true,
          surfaceLabels: true,
        },
      },
      {
        title: 'Jupiter · Liquid Metallic Hydrogen',
        narration:
          'Deep inside Jupiter, crushing pressures squeeze hydrogen into a glowing electrical conductor surrounding a fuzzy heavy-element core.',
        durationSec: 9,
        targetBody: 'Jupiter',
        simSpeed: 300,
        visuals: {
          cutaway: true,
          interiorLabels: true,
          surfaceLabels: true,
        },
      },
      {
        title: 'The Sun · 15-Million-Kelvin Fusion Core',
        narration:
          'At the center of our star, hydrogen fuses into helium at 15 million Kelvin — photons take over 100,000 years to fight their way out.',
        durationSec: 9,
        targetBody: 'Sun',
        simSpeed: 1000,
        visuals: {
          cutaway: true,
          interiorLabels: true,
          surfaceLabels: true,
        },
      },
    ],
  },
  {
    id: 'pale_blue_dot',
    title: 'Pale Blue Dot (14 Feb 1990)',
    subtitle: "Carl Sagan's iconic Valentine's Day 1990 portrait from 6 billion km away.",
    icon: '🔵',
    steps: [
      {
        title: '14 February 1990 · Voyager 1 Turns Back',
        narration:
          "On Valentine's Day 1990, Voyager 1 turned its camera one final time toward the inner Solar System.",
        durationSec: 7,
        targetBody: 'Earth',
        jumpToDate: '1990-02-14T04:48:00Z',
        simSpeed: 1,
        visuals: { missions: ['voyager1'] },
      },
      {
        title: 'Out Beyond Neptune',
        narration:
          'From 40 astronomical units out, all of human history fits on a single mote of dust suspended in a sunbeam.',
        durationSec: 8,
        targetBody: 'Neptune',
        simSpeed: 100,
      },
      {
        title: 'Return to the Sun',
        narration:
          'A reminder of our responsibility to cherish and preserve the only home we have ever known.',
        durationSec: 7,
        targetBody: 'Sun',
        simSpeed: 1000,
      },
    ],
  },
  {
    id: 'voyager_grand_tour',
    title: 'The Voyager Grand Tour',
    subtitle: 'Relive the once-in-176-years alignment of Jupiter, Saturn, Uranus, and Neptune.',
    icon: '🛰️',
    steps: [
      {
        title: '1979 · Jupiter Encounter',
        narration:
          'Voyager 1 & 2 revealed active sulfur volcanoes on Io and cracked ice shells across Europa.',
        durationSec: 7,
        targetBody: 'Jupiter',
        jumpToDate: '1979-03-05T12:00:00Z',
        simSpeed: 500,
        visuals: { missions: ['voyager1', 'voyager2'] },
      },
      {
        title: '1980 · Saturn & Titan',
        narration:
          "Intricate ring spokes, shepherd moons, and Titan's thick golden nitrogen haze came into sharp view.",
        durationSec: 7,
        targetBody: 'Saturn',
        jumpToDate: '1980-11-12T23:46:00Z',
        simSpeed: 500,
      },
      {
        title: '1986 · Tilted Ice Giant Uranus',
        narration:
          'Voyager 2 remains the only spacecraft ever to visit Uranus, rolling sideways at 98 degrees.',
        durationSec: 7,
        targetBody: 'Uranus',
        jumpToDate: '1986-01-24T17:59:00Z',
        simSpeed: 500,
      },
      {
        title: '1989 · Neptune & Triton',
        narration:
          'Supersonic 2,100 km/h winds and nitrogen geysers on captured Kuiper Belt moon Triton.',
        durationSec: 7,
        targetBody: 'Neptune',
        jumpToDate: '1989-08-25T03:56:00Z',
        simSpeed: 500,
      },
    ],
  },
  {
    id: 'worldviews',
    title: 'Changing Worldviews',
    subtitle: 'Copernicus vs. Ptolemy vs. Tycho Brahe — watch Mars trace retrograde loops live.',
    icon: '🧭',
    steps: [
      {
        title: 'Copernicus · Heliocentric System',
        narration:
          'With the Sun at the center, every planetary orbit resolves into a clean Keplerian ellipse.',
        durationSec: 8,
        targetBody: 'Sun',
        coordinateSystem: 'Heliocentric',
        simSpeed: 1_000_000,
        visuals: { showPlanetOrbits: true, showPlanetColors: true },
      },
      {
        title: 'Ptolemy · Geocentric Epicycles',
        narration:
          'Locking the reference frame to Earth turns the outer planets into sweeping retrograde loops across the sky.',
        durationSec: 9,
        targetBody: 'Earth',
        coordinateSystem: 'Geocentric',
        simSpeed: 1_000_000,
      },
      {
        title: 'Tycho Brahe · Geo-Heliocentric Hybrid',
        narration:
          "In Tycho's 1588 model, the Sun orbits Earth while all other planets orbit the moving Sun.",
        durationSec: 8,
        targetBody: 'Mars',
        coordinateSystem: 'Tychonic',
        simSpeed: 1_000_000,
      },
      {
        title: 'Back to Heliocentric Frame',
        narration:
          'Same physical universe — completely transformed geometry depending on your observer frame.',
        durationSec: 6,
        targetBody: 'Earth',
        coordinateSystem: 'Heliocentric',
        simSpeed: 1,
      },
    ],
  },
  {
    id: 'apollo_to_artemis',
    title: 'Back to the Moon — Apollo to Artemis',
    subtitle: "Fly over Tranquility Base, Tycho's central peak, and the sunlit Artemis South Pole.",
    icon: '🌕',
    steps: [
      {
        title: 'Mare Tranquillitatis · Apollo 11',
        narration:
          "0.67° N, 23.47° E — Where Eagle touched down on July 20, 1969, opening humanity's first footsteps beyond Earth.",
        durationSec: 8,
        targetBody: 'Moon',
        surfaceLatLon: { lat: 0.674, lon: 23.473, altMult: 1.5 },
        simSpeed: 1,
        highlights: [
          {
            kind: 'surface',
            target: 'Moon',
            lat: 0.674,
            lon: 23.473,
            style: 'beacon',
            label: 'Tranquility Base',
            sublabel: 'Apollo 11 · 20 Jul 1969',
            color: '#ffd166',
          },
        ],
      },
      {
        title: 'Tycho Crater · 85 km Impact',
        narration:
          "Only 108 million years old, Tycho's bright ejecta rays stretch more than 1,500 kilometers across the highlands.",
        durationSec: 8,
        targetBody: 'Moon',
        surfaceLatLon: { lat: -43.31, lon: -11.36, altMult: 1.45 },
        highlights: [
          {
            kind: 'surface',
            target: 'Moon',
            lat: -43.31,
            lon: -11.36,
            style: 'beacon',
            label: 'Tycho Crater',
            sublabel: '85 km diameter · 4.8 km deep',
            color: '#00e5ff',
          },
        ],
      },
      {
        title: 'South Pole · Shackleton & Artemis',
        narration:
          'Near the Lunar South Pole, crater rims catch near-eternal sunlight right next to permanently shadowed water ice.',
        durationSec: 8,
        targetBody: 'Moon',
        surfaceLatLon: { lat: -89.6, lon: 129.8, altMult: 1.55 },
        lighting: { headlamp: 0.45 },
        highlights: [
          {
            kind: 'surface',
            target: 'Moon',
            lat: -89.6,
            lon: 129.8,
            style: 'beacon',
            label: 'Shackleton Crater',
            sublabel: 'Artemis South Pole Target',
            color: '#7df9ff',
          },
        ],
      },
    ],
  },
  {
    id: 'eclipses_2026_2027',
    title: 'Century Eclipses 2026 & 2027',
    subtitle: "Watch the Moon's shadow race across Europe, Spain, and Egypt in real 3D.",
    icon: '🌑',
    steps: [
      {
        title: '12 August 2026 · Total Solar Eclipse (Europe)',
        narration:
          "The Moon's umbra sweeps from the Arctic across Iceland and Northern Spain — Europe's first totality since 1999.",
        durationSec: 9,
        targetBody: 'Earth',
        jumpToDate: '2026-08-12T17:47:00Z',
        eclipseShadowMode: 'highlight',
        simSpeed: 300,
      },
      {
        title: '2 August 2027 · Great Luxor Eclipse (6m 23s)',
        narration:
          'One of the longest total solar eclipses of the 21st century crosses Gibraltar, North Africa, and Luxor, Egypt.',
        durationSec: 9,
        targetBody: 'Earth',
        jumpToDate: '2027-08-02T10:07:00Z',
        eclipseShadowMode: 'highlight',
        simSpeed: 300,
      },
    ],
  },
  {
    id: 'ocean_worlds_exoplanets',
    title: 'Ocean Worlds & Alien Suns',
    subtitle: 'Follow liquid water from Earth to Europa, Enceladus, Proxima b, and TRAPPIST-1.',
    icon: '🌊',
    steps: [
      {
        title: 'Earth · Surface Ocean Biosphere',
        narration:
          'Liquid water covers 71% of our world — powered by sunlight and a protective magnetic shield.',
        durationSec: 7,
        targetBody: 'Earth',
        simSpeed: 100,
      },
      {
        title: 'Europa · Subsurface Global Ocean',
        narration:
          "Beneath Jupiter's moon Europa lies a salty ocean holding twice the liquid water of all Earth's seas combined.",
        durationSec: 7,
        targetBody: 'Europa',
        simSpeed: 100,
      },
      {
        title: 'Enceladus · Cryovolcanic Plumes',
        narration:
          "Saturn's tiny icy moon vents hydrothermal water plumes directly from a warm seafloor into space.",
        durationSec: 7,
        targetBody: 'Enceladus',
        simSpeed: 100,
      },
      {
        title: 'TRAPPIST-1 · Seven Earth-Sized Worlds',
        narration:
          '40 light-years away, seven temperate rocky planets orbit an ultra-cool red dwarf star in resonant harmony.',
        durationSec: 9,
        exoplanetHost: 'TRAPPIST-1',
        showExoplanets: true,
        simSpeed: 50000,
      },
    ],
  },
];

export interface TourEngineDeps {
  camera: THREE.Camera;
  controls: OriginAwareControls;
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
  universeGroup: THREE.Group;
  orbitGroup: THREE.Group;
  relativeOrbitGroup: THREE.Group;
  ambientLight?: THREE.AmbientLight | null;
  onSceneSync?: () => void;
}

interface TourPreSnapshot {
  dateMs: number;
  simulationSpeed: number;
  stop: boolean;
  planetScale: number;
  sunScale: number;
  scalePreset: string;
  coordinateSystem: string;
  referencePlane: string;
  eclipseShadowMode: 'realistic' | 'highlight' | 'off';
  showOrbits: boolean;
  showPlanetOrbits: boolean;
  showDwarfPlanetOrbits: boolean;
  showMoonOrbits: boolean;
  showPlanetColors: boolean;
  showAxes: boolean;
  showHabitableZone: boolean;
  showMagneticFields: boolean;
  showSunMagneticField: boolean;
  showSmallBodies: boolean;
  showDwarfPlanets: boolean;
  showMilkyWay: boolean;
  showDeepSky: boolean;
  showZodiacs: boolean;
  showConstellations: boolean;
  showAsterisms: boolean;
  showZodiacSigns: boolean;
  showExoplanets: boolean;
  showExtragalactic: boolean;
  showExtragalacticLabels: boolean;
  magnitudeLimit: number;
  showNomenclature: boolean;
  earthClouds: boolean;
  earthCloudShadows: boolean;
  earthNightLights: boolean;
  earthAtmosphere: boolean;
  earthBorders: boolean;
  earthSubNations: boolean;
  earthDistricts: boolean;
  earthCapitalFlags: boolean;
  showEarthConstellations: boolean;
  showSpacecraftTrails: boolean;
  showMissions: Record<string, boolean>;
  cutawayBodies: string[];
  interiorLabelBodies: string[];
  surfaceLabelBodies: string[];
  spacecraftBodies: string[];
  stationaryLock: boolean;
  cinemaMode: boolean;
  gamma: number;
  ambientIntensity: number;
  headlampIntensity: number;
  headlampColorHex: string;
  flightHudVisible: boolean;
  openWindowIds: string[];
  earthAtlas: EarthAtlasState;
}

let activeTourEngine: TourEngine | null = null;

/** Validate & normalize an arbitrary JSON payload (from R2, URL, or AI agent) into a safe TourDefinition. */
export function validateTourDefinition(raw: unknown): TourDefinition | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 120) : '';
  if (!title) return null;
  if (!Array.isArray(obj.steps) || obj.steps.length === 0 || obj.steps.length > 30) return null;

  const steps: TourStep[] = [];
  for (const sRaw of obj.steps) {
    if (!sRaw || typeof sRaw !== 'object' || Array.isArray(sRaw)) continue;
    const s = sRaw as Record<string, unknown>;
    const sTitle = typeof s.title === 'string' ? s.title.trim().slice(0, 120) : `Chapter ${steps.length + 1}`;
    const narration = typeof s.narration === 'string' ? s.narration.trim().slice(0, 800) : '';
    const dur =
      typeof s.durationSec === 'number' && Number.isFinite(s.durationSec)
        ? Math.max(2, Math.min(120, s.durationSec))
        : 8;
    const step: TourStep = {
      ...(s as unknown as TourStep),
      title: sTitle,
      narration,
      durationSec: dur,
    };
    steps.push(step);
  }
  if (steps.length === 0) return null;

  return {
    id:
      typeof obj.id === 'string' && obj.id.trim().length > 0
        ? obj.id.trim().slice(0, 64)
        : `custom_${Date.now().toString(36)}`,
    title,
    subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.trim().slice(0, 220) : 'Custom Planetarium Tour',
    icon: typeof obj.icon === 'string' && obj.icon.trim().length > 0 ? obj.icon.trim().slice(0, 6) : '✨',
    author: typeof obj.author === 'string' ? obj.author.trim().slice(0, 80) : undefined,
    voiceByDefault: typeof obj.voiceByDefault === 'boolean' ? obj.voiceByDefault : undefined,
    cinemaMode: typeof obj.cinemaMode === 'boolean' ? obj.cinemaMode : undefined,
    restoreOnEnd: typeof obj.restoreOnEnd === 'boolean' ? obj.restoreOnEnd : true,
    steps,
  };
}

export function startBuiltinTour(tourId: string): boolean {
  const tour = BUILTIN_TOURS.find((tr) => tr.id === tourId);
  if (!tour || !activeTourEngine) return false;
  activeTourEngine.start(tour);
  return true;
}

export function startCustomTour(tour: TourDefinition): boolean {
  if (!activeTourEngine) return false;
  const validated = validateTourDefinition(tour);
  if (!validated) return false;
  activeTourEngine.start(validated);
  return true;
}

export async function loadAndStartTourById(tourId: string): Promise<boolean> {
  if (!activeTourEngine) return false;
  const cleanId = tourId.trim();
  if (!cleanId) return false;

  // 1) Check built-in tour IDs first (e.g. #tour=planetary_interiors)
  const builtin = BUILTIN_TOURS.find((tr) => tr.id.toLowerCase() === cleanId.toLowerCase());
  if (builtin) {
    activeTourEngine.start(builtin);
    return true;
  }

  // 2) Fetch custom shareable tour from R2 CDN -> Cloudflare Worker fallback
  const safeId = cleanId.toLowerCase();
  if (!/^[a-z0-9]{6,16}$/.test(safeId)) return false;
  const urls = [`${TOUR_CDN_BASE}/${safeId}.json`, `${TOUR_API_BASE}/tour/${safeId}`];
  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'default' });
      if (!res.ok) continue;
      const json = await res.json();
      const valid = validateTourDefinition(json);
      if (valid) {
        activeTourEngine.start(valid);
        return true;
      }
    } catch {
      // try next URL
    }
  }
  showFocusNotification(`Tour not found: ${cleanId}`);
  return false;
}

export async function shareActiveTour(): Promise<string | null> {
  if (!activeTourEngine) return null;
  return activeTourEngine.shareCurrentTour();
}

export function getActiveTourDefinition(): TourDefinition | null {
  return activeTourEngine?.getActiveTour() ?? null;
}

export function stepActiveTour(stepIndex: number): boolean {
  if (!activeTourEngine || !activeTourEngine.getState().active) return false;
  activeTourEngine.goToStep(stepIndex);
  return true;
}

export function togglePauseActiveTour(): boolean {
  if (!activeTourEngine || !activeTourEngine.getState().active) return false;
  activeTourEngine.togglePause();
  return true;
}

export function getActiveTourState(): {
  active: boolean;
  tourId: string | null;
  title: string | null;
  stepIndex: number;
  totalSteps: number;
  paused: boolean;
} {
  return (
    activeTourEngine?.getState() ?? {
      active: false,
      tourId: null,
      title: null,
      stepIndex: 0,
      totalSteps: 0,
      paused: false,
    }
  );
}

export function stopActiveTour(): void {
  activeTourEngine?.stop();
}

export function setActiveTourHighlights(specs: TourHighlightSpec[] | undefined, fallbackBody?: string): void {
  activeTourEngine?.setHighlights(specs, fallbackBody);
}

function resolveBodyList(
  val: boolean | string | string[] | undefined,
  fallbackBody?: string
): { action: 'clear' | 'set'; bodies: string[] } | null {
  if (val === undefined) return null;
  if (val === false) return { action: 'clear', bodies: [] };
  if (val === true) {
    return fallbackBody ? { action: 'set', bodies: [fallbackBody] } : { action: 'clear', bodies: [] };
  }
  if (typeof val === 'string') return { action: 'set', bodies: [val] };
  if (Array.isArray(val)) {
    const clean = val.filter((b): b is string => typeof b === 'string' && b.trim().length > 0);
    return clean.length > 0 ? { action: 'set', bodies: clean } : { action: 'clear', bodies: [] };
  }
  return null;
}

const WINDOW_ID_ALIASES: Record<string, string> = {
  finder: 'finder-window',
  explorer: 'finder-window',
  visual: 'visual-tools',
  visuals: 'visual-tools',
  time: 'time-window',
  info: 'object-info-window',
  'object-info': 'object-info-window',
  nav: 'navigation-window',
  navigation: 'navigation-window',
  music: 'music-window',
  credits: 'credits-window',
  atlas: 'earth-atlas-window',
  'earth-atlas': 'earth-atlas-window',
};

function resolveWindowId(raw: string): string {
  const clean = raw.trim().toLowerCase();
  return WINDOW_ID_ALIASES[clean] ?? raw.trim();
}

export class TourEngine {
  private deps: TourEngineDeps;
  private highlights: TourHighlightController;
  private activeTour: TourDefinition | null = null;
  private preSnapshot: TourPreSnapshot | null = null;
  private stepIdx = 0;
  private paused = false;
  private voiceEnabled = false;
  private stepTimer: number | null = null;

  // Subtitle + playback bar UI
  private barEl: HTMLDivElement;
  private titleEl: HTMLDivElement;
  private textEl: HTMLDivElement;
  private counterEl: HTMLSpanElement;
  private pauseBtn: HTMLButtonElement;
  private voiceBtn: HTMLButtonElement;

  constructor(deps: TourEngineDeps) {
    this.deps = deps;
    activeTourEngine = this;
    this.highlights = new TourHighlightController(deps.planets, deps.sun);

    this.barEl = document.createElement('div');
    this.barEl.className = 'tour-player-bar';
    this.barEl.innerHTML = `
      <div class="tour-player-top">
        <div class="tour-player-title"></div>
        <div class="tour-player-controls">
          <span class="tour-player-counter"></span>
          <button type="button" class="tour-btn" data-act="prev" title="Previous Chapter">⏮</button>
          <button type="button" class="tour-btn" data-act="pause" title="Pause / Resume">⏸</button>
          <button type="button" class="tour-btn" data-act="next" title="Next Chapter">⏭</button>
          <button type="button" class="tour-btn" data-act="voice" title="Toggle Voice Narration">🔊</button>
          <button type="button" class="tour-btn" data-act="share" title="Copy Shareable Tour Link">🔗</button>
          <button type="button" class="tour-btn tour-btn-close" data-act="stop" title="Exit Tour">×</button>
        </div>
      </div>
      <div class="tour-player-narration"></div>
    `;
    document.body.appendChild(this.barEl);

    this.titleEl = this.barEl.querySelector('.tour-player-title') as HTMLDivElement;
    this.textEl = this.barEl.querySelector('.tour-player-narration') as HTMLDivElement;
    this.counterEl = this.barEl.querySelector('.tour-player-counter') as HTMLSpanElement;
    this.pauseBtn = this.barEl.querySelector('[data-act="pause"]') as HTMLButtonElement;
    this.voiceBtn = this.barEl.querySelector('[data-act="voice"]') as HTMLButtonElement;

    this.barEl.querySelector('[data-act="prev"]')?.addEventListener('click', () => this.goToStep(this.stepIdx - 1));
    this.barEl.querySelector('[data-act="next"]')?.addEventListener('click', () => this.goToStep(this.stepIdx + 1));
    this.pauseBtn.addEventListener('click', () => this.togglePause());
    this.voiceBtn.addEventListener('click', () => {
      this.voiceEnabled = !this.voiceEnabled;
      this.voiceBtn.classList.toggle('active', this.voiceEnabled);
      if (!this.voiceEnabled) window.speechSynthesis?.cancel();
      else if (this.activeTour) {
        const curStep = this.activeTour.steps[this.stepIdx];
        this.speak(curStep?.narration ?? '', Boolean(curStep?.waitForSpeech));
      }
    });
    this.barEl.querySelector('[data-act="share"]')?.addEventListener('click', () => {
      void this.shareCurrentTour();
    });
    this.barEl.querySelector('[data-act="stop"]')?.addEventListener('click', () => this.stop());

    // Boot & hashchange support for #tour=<id> (built-in or R2 shareable AI tour)
    if (typeof window !== 'undefined') {
      const checkHash = () => {
        if (window.location.hash.startsWith('#tour=')) {
          const id = window.location.hash.slice('#tour='.length).split('&')[0].trim();
          if (id) void loadAndStartTourById(id);
        }
      };
      if (window.location.hash.startsWith('#tour=')) {
        window.setTimeout(checkHash, 900);
      }
      window.addEventListener('hashchange', checkHash);
    }
  }

  public update(camera: THREE.Camera, deltaSec: number): void {
    this.highlights.update(camera, deltaSec);
  }

  public setHighlights(specs: TourHighlightSpec[] | undefined, fallbackBody?: string): void {
    this.highlights.setHighlights(specs, fallbackBody);
  }

  public getActiveTour(): TourDefinition | null {
    return this.activeTour;
  }

  public getState(): {
    active: boolean;
    tourId: string | null;
    title: string | null;
    stepIndex: number;
    totalSteps: number;
    paused: boolean;
  } {
    return {
      active: this.activeTour !== null,
      tourId: this.activeTour?.id ?? null,
      title: this.activeTour?.title ?? null,
      stepIndex: this.stepIdx,
      totalSteps: this.activeTour?.steps.length ?? 0,
      paused: this.paused,
    };
  }

  private captureSnapshot(): TourPreSnapshot {
    return {
      dateMs: config.date.getTime(),
      simulationSpeed: config.simulationSpeed,
      stop: config.stop,
      planetScale: config.planetScale,
      sunScale: config.sunScale,
      scalePreset: getScalePreset(),
      coordinateSystem: config.coordinateSystem,
      referencePlane: config.referencePlane,
      eclipseShadowMode: config.eclipseShadowMode,
      showOrbits: config.showOrbits,
      showPlanetOrbits: config.showPlanetOrbits,
      showDwarfPlanetOrbits: config.showDwarfPlanetOrbits,
      showMoonOrbits: config.showMoonOrbits,
      showPlanetColors: config.showPlanetColors,
      showAxes: config.showAxes,
      showHabitableZone: config.showHabitableZone,
      showMagneticFields: config.showMagneticFields,
      showSunMagneticField: config.showSunMagneticField,
      showSmallBodies: config.showSmallBodies,
      showDwarfPlanets: config.showDwarfPlanets,
      showMilkyWay: config.showMilkyWay,
      showDeepSky: config.showDeepSky,
      showZodiacs: config.showZodiacs,
      showConstellations: config.showConstellations,
      showAsterisms: config.showAsterisms,
      showZodiacSigns: config.showZodiacSigns,
      showExoplanets: config.showExoplanets,
      showExtragalactic: config.showExtragalactic,
      showExtragalacticLabels: config.showExtragalacticLabels,
      magnitudeLimit: config.magnitudeLimit,
      showNomenclature: config.showNomenclature,
      earthClouds: config.earthClouds,
      earthCloudShadows: config.earthCloudShadows,
      earthNightLights: config.earthNightLights,
      earthAtmosphere: config.earthAtmosphere,
      earthBorders: config.earthBorders,
      earthSubNations: config.earthSubNations,
      earthDistricts: config.earthDistricts,
      earthCapitalFlags: config.earthCapitalFlags,
      showEarthConstellations: config.showEarthConstellations,
      showSpacecraftTrails: config.showSpacecraftTrails,
      showMissions: { ...(config.showMissions as unknown as Record<string, boolean>) },
      cutawayBodies: getActiveCutawayBodies(),
      interiorLabelBodies: getActiveInteriorLabelBodies(),
      surfaceLabelBodies: getActiveSurfaceLabelBodies(),
      spacecraftBodies: getActiveSpacecraftBodies(),
      stationaryLock: isStationaryFocusActive(),
      cinemaMode: document.body.classList.contains('cinema-mode'),
      gamma: config.gamma,
      ambientIntensity: this.deps.ambientLight?.intensity ?? 0.15,
      headlampIntensity: getTourHeadlamp().intensity,
      headlampColorHex: `#${getTourHeadlamp().color.getHexString()}`,
      flightHudVisible: isFlightHudVisible(),
      openWindowIds: Array.from(windowManager.windows.entries())
        .filter(([, w]) => w.element.style.display !== 'none')
        .map(([id]) => id),
      earthAtlas: { ...earthAtlasState },
    };
  }

  private restoreSnapshot(): void {
    const snap = this.preSnapshot;
    this.preSnapshot = null;
    if (!snap) return;

    const { planets, sun, universeGroup, orbitGroup, relativeOrbitGroup } = this.deps;
    config.date.setTime(snap.dateMs);
    config.simulationSpeed = snap.simulationSpeed;
    config.stop = snap.stop;
    config.planetScale = snap.planetScale;
    config.sunScale = snap.sunScale;
    config.coordinateSystem = snap.coordinateSystem as typeof config.coordinateSystem;
    config.referencePlane = snap.referencePlane as typeof config.referencePlane;
    config.eclipseShadowMode = snap.eclipseShadowMode;
    config.showOrbits = snap.showOrbits;
    config.showPlanetOrbits = snap.showPlanetOrbits;
    config.showDwarfPlanetOrbits = snap.showDwarfPlanetOrbits;
    config.showMoonOrbits = snap.showMoonOrbits;
    config.showPlanetColors = snap.showPlanetColors;
    config.showAxes = snap.showAxes;
    config.showHabitableZone = snap.showHabitableZone;
    config.showMagneticFields = snap.showMagneticFields;
    config.showSunMagneticField = snap.showSunMagneticField;
    config.showSmallBodies = snap.showSmallBodies;
    config.showDwarfPlanets = snap.showDwarfPlanets;
    config.showMilkyWay = snap.showMilkyWay;
    config.showDeepSky = snap.showDeepSky;
    config.showZodiacs = snap.showZodiacs;
    config.showConstellations = snap.showConstellations;
    config.showAsterisms = snap.showAsterisms;
    config.showZodiacSigns = snap.showZodiacSigns;
    config.showExoplanets = snap.showExoplanets;
    config.showExtragalactic = snap.showExtragalactic;
    config.showExtragalacticLabels = snap.showExtragalacticLabels;
    config.magnitudeLimit = snap.magnitudeLimit;
    config.showNomenclature = snap.showNomenclature;
    config.earthClouds = snap.earthClouds;
    config.earthCloudShadows = snap.earthCloudShadows;
    config.earthNightLights = snap.earthNightLights;
    config.earthAtmosphere = snap.earthAtmosphere;
    config.earthBorders = snap.earthBorders;
    config.earthSubNations = snap.earthSubNations;
    config.earthDistricts = snap.earthDistricts;
    config.earthCapitalFlags = snap.earthCapitalFlags;
    config.showEarthConstellations = snap.showEarthConstellations;
    config.showSpacecraftTrails = snap.showSpacecraftTrails;
    for (const k of Object.keys(config.showMissions)) {
      (config.showMissions as unknown as Record<string, boolean>)[k] = Boolean(snap.showMissions[k]);
    }

    clearAllCutaways();
    for (const b of snap.cutawayBodies) setCutawayActiveForBody(b, true);
    for (const b of snap.interiorLabelBodies) setInteriorLabelsVisibleForBody(b, true);

    clearSurfaceLabelOverrides();
    for (const b of snap.surfaceLabelBodies) setSurfaceLabelsVisibleForBody(b, true);

    const scSet = new Set(snap.spacecraftBodies.map((b) => b.toLowerCase()));
    for (const b of SPACECRAFT_BODIES) setSpacecraftVisibleForBody(b, scSet.has(b));

    setStationaryFocus(snap.stationaryLock, true);
    if (document.body.classList.contains('cinema-mode') !== snap.cinemaMode) {
      toggleCinemaMode();
    }
    this.clearTourUiClasses();
    setFlightHudVisible(snap.flightHudVisible);
    const openSet = new Set(snap.openWindowIds);
    for (const id of windowManager.windows.keys()) {
      if (openSet.has(id)) windowManager.showWindow(id);
      else windowManager.hideWindow(id);
    }

    config.gamma = snap.gamma;
    if (this.deps.ambientLight) this.deps.ambientLight.intensity = snap.ambientIntensity;
    setTourHeadlamp(snap.headlampIntensity, snap.headlampColorHex);
    updateEarthAtlasState(snap.earthAtlas);

    updateCoordinateSystem(universeGroup, planets, sun);
    updateRelativeOrbits(orbitGroup, relativeOrbitGroup, planets, sun);
    this.deps.onSceneSync?.();
    updateEarthDisplay(planets);
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
  }

  public start(tour: TourDefinition): void {
    this.stop(true);
    this.preSnapshot = tour.restoreOnEnd === false ? null : this.captureSnapshot();
    this.activeTour = tour;
    this.paused = false;
    this.pauseBtn.textContent = '⏸';
    if (typeof tour.voiceByDefault === 'boolean') {
      this.voiceEnabled = tour.voiceByDefault;
      this.voiceBtn.classList.toggle('active', this.voiceEnabled);
    }
    if (tour.cinemaMode && !document.body.classList.contains('cinema-mode')) {
      toggleCinemaMode();
    }
    this.barEl.classList.add('visible');
    window.dispatchEvent(new CustomEvent('whiterabbit:tour-started', { detail: { id: tour.id } }));
    this.goToStep(0);
  }

  public stop(silent: boolean = false): void {
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
    window.speechSynthesis?.cancel();
    this.highlights.clear();
    const wasActive = this.activeTour !== null;
    const shouldRestore = this.activeTour?.restoreOnEnd !== false;
    this.activeTour = null;
    this.barEl.classList.remove('visible');
    if (wasActive && shouldRestore) {
      this.restoreSnapshot();
    } else {
      this.clearTourUiClasses();
      setTourHeadlamp(0);
      this.preSnapshot = null;
    }
    if (wasActive && !silent) {
      window.dispatchEvent(new CustomEvent('whiterabbit:tour-ended'));
      showFocusNotification('Tour ended');
    }
  }

  public togglePause(): void {
    if (!this.activeTour) return;
    this.paused = !this.paused;
    this.pauseBtn.textContent = this.paused ? '▶' : '⏸';
    if (this.paused) {
      if (this.stepTimer !== null) {
        window.clearTimeout(this.stepTimer);
        this.stepTimer = null;
      }
      window.speechSynthesis?.pause();
    } else {
      window.speechSynthesis?.resume();
      this.scheduleNext(4500);
    }
  }

  public async shareCurrentTour(): Promise<string | null> {
    const tour = this.activeTour;
    if (!tour) return null;
    const baseHref = window.location.href.split('#')[0];

    // Built-in tours get a clean semantic #tour=<id> link immediately
    if (BUILTIN_TOURS.some((b) => b.id === tour.id)) {
      const url = `${baseHref}#tour=${tour.id}`;
      try {
        window.history.replaceState(null, '', `#tour=${tour.id}`);
      } catch {
        // ignore
      }
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url).catch(() => {});
      showFocusNotification(`Tour Link copied! (#tour=${tour.id})`);
      return url;
    }

    // Custom / AI tours are stored in R2 via Cloudflare Worker POST /tour
    try {
      const res = await fetch(`${TOUR_API_BASE}/tour`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tour),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { id?: string };
      if (!data.id) throw new Error('Missing tour id');
      const hash = `#tour=${data.id}`;
      const url = `${baseHref}${hash}`;
      try {
        window.history.replaceState(null, '', hash);
      } catch {
        // ignore
      }
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url).catch(() => {});
      showFocusNotification(`Shareable Tour Link copied! (${hash})`);
      return url;
    } catch {
      showFocusNotification('Could not publish tour link (offline?)');
      return null;
    }
  }

  private advanceStep(): void {
    if (!this.activeTour || this.paused) return;
    if (this.stepIdx + 1 < this.activeTour.steps.length) {
      this.goToStep(this.stepIdx + 1);
    } else {
      this.stop();
    }
  }

  private scheduleNext(ms: number): void {
    if (this.stepTimer !== null) window.clearTimeout(this.stepTimer);
    this.stepTimer = window.setTimeout(() => this.advanceStep(), ms);
  }

  private speak(text: string, waitForSpeech: boolean): boolean {
    if (!this.voiceEnabled || !('speechSynthesis' in window) || !text) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t(text));
      u.lang = getLocale();
      u.rate = 0.98;
      if (waitForSpeech) {
        u.onend = () => {
          if (this.activeTour && !this.paused) {
            this.scheduleNext(1400);
          }
        };
      }
      window.speechSynthesis.speak(u);
      return true;
    } catch {
      return false;
    }
  }

  public goToStep(idx: number): void {
    if (!this.activeTour) return;
    const clamped = Math.max(0, Math.min(this.activeTour.steps.length - 1, idx));
    this.stepIdx = clamped;
    const step = this.activeTour.steps[clamped];

    this.titleEl.textContent = `${this.activeTour.icon} ${step.title}`;
    this.textEl.textContent = step.narration;
    this.counterEl.textContent = `${clamped + 1} / ${this.activeTour.steps.length}`;

    const speaking = this.speak(step.narration, Boolean(step.waitForSpeech));
    void this.applyStep(step);

    if (!this.paused) {
      // If waitForSpeech is active and TTS started, onend schedules advance; add safety max timeout
      const waitMs = speaking && step.waitForSpeech ? Math.max(step.durationSec, 28) * 1000 : step.durationSec * 1000;
      this.scheduleNext(waitMs);
    }
  }

  private applyVisuals(step: TourStep): boolean {
    const v = step.visuals;
    let needsSceneSync = false;
    let needsEarthDisplay = false;
    const fallbackBody = step.targetBody;

    if (step.showExoplanets !== undefined) {
      config.showExoplanets = step.showExoplanets;
      needsSceneSync = true;
    }
    if (step.showSmallBodies !== undefined) {
      config.showSmallBodies = step.showSmallBodies;
      needsSceneSync = true;
    }
    if (!v) return needsSceneSync;

    if (v.scalePreset === 'Realistic' || v.scalePreset === 'Artistic') {
      applyScalePreset(v.scalePreset);
      needsSceneSync = true;
    }
    if (typeof v.planetScale === 'number' && Number.isFinite(v.planetScale)) {
      config.planetScale = Math.max(0.001, Math.min(10, v.planetScale));
      needsSceneSync = true;
    }
    if (typeof v.sunScale === 'number' && Number.isFinite(v.sunScale)) {
      config.sunScale = Math.max(0.01, Math.min(10, v.sunScale));
      needsSceneSync = true;
    }
    if (v.referencePlane === 'Ecliptic' || v.referencePlane === 'Equatorial') {
      config.referencePlane = v.referencePlane;
      needsSceneSync = true;
    }

    // Cutaways & Interior Layer Labels
    const cutSpec = resolveBodyList(v.cutaway, fallbackBody);
    if (cutSpec) {
      clearAllCutaways();
      if (cutSpec.action === 'set') {
        for (const b of cutSpec.bodies) setCutawayActiveForBody(b, true);
      }
      needsSceneSync = true;
    }
    const ilblSpec = resolveBodyList(v.interiorLabels, cutSpec?.bodies[0] ?? fallbackBody);
    if (ilblSpec) {
      for (const b of getActiveInteriorLabelBodies()) setInteriorLabelsVisibleForBody(b, false);
      if (ilblSpec.action === 'set') {
        for (const b of ilblSpec.bodies) setInteriorLabelsVisibleForBody(b, true);
      }
      needsSceneSync = true;
    }

    // Surface Labels
    const slblSpec = resolveBodyList(v.surfaceLabels, fallbackBody);
    if (slblSpec) {
      config.showNomenclature = false;
      clearSurfaceLabelOverrides();
      if (slblSpec.action === 'set') {
        for (const b of slblSpec.bodies) setSurfaceLabelsVisibleForBody(b, true);
      }
      needsSceneSync = true;
    }

    // Orbits & Guides
    if (typeof v.showOrbits === 'boolean') {
      config.showOrbits = v.showOrbits;
      config.showPlanetOrbits = v.showOrbits;
      config.showMoonOrbits = v.showOrbits;
      needsSceneSync = true;
    }
    if (typeof v.showPlanetOrbits === 'boolean') {
      config.showPlanetOrbits = v.showPlanetOrbits;
      needsSceneSync = true;
    }
    if (typeof v.showDwarfPlanetOrbits === 'boolean') {
      config.showDwarfPlanetOrbits = v.showDwarfPlanetOrbits;
      needsSceneSync = true;
    }
    if (typeof v.showMoonOrbits === 'boolean') {
      config.showMoonOrbits = v.showMoonOrbits;
      needsSceneSync = true;
    }
    if (typeof v.showPlanetColors === 'boolean') {
      config.showPlanetColors = v.showPlanetColors;
      needsSceneSync = true;
    }
    if (typeof v.showAxes === 'boolean') {
      config.showAxes = v.showAxes;
      needsSceneSync = true;
    }
    if (typeof v.showHabitableZone === 'boolean') {
      config.showHabitableZone = v.showHabitableZone;
      needsSceneSync = true;
    }
    if (typeof v.showMagneticFields === 'boolean') {
      config.showMagneticFields = v.showMagneticFields;
      needsSceneSync = true;
    }
    if (typeof v.showSunMagneticField === 'boolean') {
      config.showSunMagneticField = v.showSunMagneticField;
      needsSceneSync = true;
    }
    if (typeof v.showSmallBodies === 'boolean') {
      config.showSmallBodies = v.showSmallBodies;
      needsSceneSync = true;
    }
    if (typeof v.showDwarfPlanets === 'boolean') {
      config.showDwarfPlanets = v.showDwarfPlanets;
      needsSceneSync = true;
    }

    // Sky & Deep Space
    if (typeof v.showMilkyWay === 'boolean') {
      config.showMilkyWay = v.showMilkyWay;
      needsSceneSync = true;
    }
    if (typeof v.showDeepSky === 'boolean') {
      config.showDeepSky = v.showDeepSky;
      needsSceneSync = true;
    }
    if (typeof v.showZodiacs === 'boolean') {
      config.showZodiacs = v.showZodiacs;
      needsSceneSync = true;
    }
    if (typeof v.showConstellations === 'boolean') {
      config.showConstellations = v.showConstellations;
      needsSceneSync = true;
    }
    if (typeof v.showAsterisms === 'boolean') {
      config.showAsterisms = v.showAsterisms;
      needsSceneSync = true;
    }
    if (typeof v.showZodiacSigns === 'boolean') {
      config.showZodiacSigns = v.showZodiacSigns;
      needsSceneSync = true;
    }
    if (typeof v.showExoplanets === 'boolean') {
      config.showExoplanets = v.showExoplanets;
      needsSceneSync = true;
    }
    if (typeof v.showExtragalactic === 'boolean') {
      config.showExtragalactic = v.showExtragalactic;
      needsSceneSync = true;
    }
    if (typeof v.showExtragalacticLabels === 'boolean') {
      config.showExtragalacticLabels = v.showExtragalacticLabels;
      needsSceneSync = true;
    }
    if (typeof v.magnitudeLimit === 'number' && Number.isFinite(v.magnitudeLimit)) {
      config.magnitudeLimit = Math.max(3, Math.min(14, v.magnitudeLimit));
      needsSceneSync = true;
    }

    // Earth Layers
    if (typeof v.earthClouds === 'boolean') {
      config.earthClouds = v.earthClouds;
      needsEarthDisplay = true;
    }
    if (typeof v.earthCloudShadows === 'boolean') {
      config.earthCloudShadows = v.earthCloudShadows;
      needsEarthDisplay = true;
    }
    if (typeof v.earthNightLights === 'boolean') {
      config.earthNightLights = v.earthNightLights;
      needsEarthDisplay = true;
    }
    if (typeof v.earthAtmosphere === 'boolean') {
      config.earthAtmosphere = v.earthAtmosphere;
      needsEarthDisplay = true;
    }
    if (typeof v.earthBorders === 'boolean') {
      config.earthBorders = v.earthBorders;
      needsEarthDisplay = true;
    }
    if (typeof v.earthSubNations === 'boolean') {
      config.earthSubNations = v.earthSubNations;
      needsEarthDisplay = true;
    }
    if (typeof v.earthDistricts === 'boolean') {
      config.earthDistricts = v.earthDistricts;
      needsEarthDisplay = true;
    }
    if (typeof v.earthCapitalFlags === 'boolean') {
      config.earthCapitalFlags = v.earthCapitalFlags;
      needsEarthDisplay = true;
    }
    if (typeof v.showEarthConstellations === 'boolean') {
      config.showEarthConstellations = v.showEarthConstellations;
      needsSceneSync = true;
    }

    // Satellites & Missions
    const satSpec = resolveBodyList(v.satellites, fallbackBody);
    if (satSpec) {
      const satSet = new Set(satSpec.bodies.map((b) => b.toLowerCase()));
      for (const b of SPACECRAFT_BODIES) {
        setSpacecraftVisibleForBody(b, satSpec.action === 'set' && satSet.has(b));
      }
      needsSceneSync = true;
    }
    if (typeof v.showSpacecraftTrails === 'boolean') {
      config.showSpacecraftTrails = v.showSpacecraftTrails;
      needsSceneSync = true;
    }
    if (Array.isArray(v.missions)) {
      const activeM = new Set(v.missions.map((m) => m.toLowerCase()));
      for (const mKey of Object.keys(config.showMissions)) {
        (config.showMissions as unknown as Record<string, boolean>)[mKey] = activeM.has(mKey.toLowerCase());
      }
      needsSceneSync = true;
    }
    if (v.earthAtlas && typeof v.earthAtlas === 'object') {
      updateEarthAtlasState(v.earthAtlas);
    }

    if (needsEarthDisplay) {
      updateEarthDisplay(this.deps.planets);
      needsSceneSync = true;
    }
    return needsSceneSync;
  }

  private computeScreenFraction(step: TourStep): number | undefined {
    if (typeof step.distanceMult !== 'number' || !Number.isFinite(step.distanceMult) || step.distanceMult <= 0) {
      return undefined;
    }
    // distanceMult = 3.0 matches default framing (~0.38); smaller = closer, larger = wider
    return Math.max(0.06, Math.min(0.84, (0.38 * 3.0) / step.distanceMult));
  }

  private computeCutawayViewDir(mesh: THREE.Object3D, step: TourStep): THREE.Vector3 | undefined {
    const cut = step.visuals?.cutaway;
    if (!cut) return undefined;
    const localOctantDir = new THREE.Vector3(1, 0.62, 1).normalize();
    const worldQuat = new THREE.Quaternion();
    mesh.getWorldQuaternion(worldQuat);
    return localOctantDir.applyQuaternion(worldQuat).normalize();
  }

  private clearTourUiClasses(): void {
    document.body.classList.remove(
      'tour-hide-dock',
      'tour-hide-orrery',
      'tour-hide-top',
      'tour-hide-hud'
    );
  }

  private applyUiControl(step: TourStep): void {
    const ui = step.ui;
    const desiredCinema =
      typeof ui?.hideAll === 'boolean'
        ? ui.hideAll
        : typeof step.cinemaMode === 'boolean'
          ? step.cinemaMode
          : undefined;
    if (desiredCinema !== undefined) {
      if (document.body.classList.contains('cinema-mode') !== desiredCinema) {
        toggleCinemaMode();
      }
    }
    if (!ui) return;

    if (typeof ui.hideDock === 'boolean') {
      document.body.classList.toggle('tour-hide-dock', ui.hideDock);
    }
    if (typeof ui.hideOrrery === 'boolean') {
      document.body.classList.toggle('tour-hide-orrery', ui.hideOrrery);
    }
    if (typeof ui.hideTopControls === 'boolean') {
      document.body.classList.toggle('tour-hide-top', ui.hideTopControls);
    }
    if (typeof ui.hideFlightHud === 'boolean') {
      document.body.classList.toggle('tour-hide-hud', ui.hideFlightHud);
      if (ui.hideFlightHud) setFlightHudVisible(false);
    }

    const showSet = new Set((ui.showWindows ?? []).map(resolveWindowId));
    const hideSet = new Set((ui.hideWindows ?? []).map(resolveWindowId));

    if (ui.closeOtherWindows) {
      for (const id of windowManager.windows.keys()) {
        if (!showSet.has(id)) windowManager.hideWindow(id);
      }
    }
    for (const id of hideSet) windowManager.hideWindow(id);
    for (const id of showSet) windowManager.showWindow(id);
  }

  private applyLighting(step: TourStep): boolean {
    const lt = step.lighting;
    let needsSync = false;
    if (!lt) {
      // Reset headlamp cleanly between chapters unless explicitly kept on
      if (getTourHeadlamp().intensity > 0) setTourHeadlamp(0);
      return false;
    }
    if (typeof lt.ambientIntensity === 'number' && Number.isFinite(lt.ambientIntensity) && this.deps.ambientLight) {
      this.deps.ambientLight.intensity = Math.max(0, Math.min(8, lt.ambientIntensity));
      needsSync = true;
    }
    if (typeof lt.gamma === 'number' && Number.isFinite(lt.gamma)) {
      config.gamma = Math.max(0.2, Math.min(3.5, lt.gamma));
      needsSync = true;
    }
    if (lt.headlamp !== undefined) {
      if (typeof lt.headlamp === 'boolean') {
        setTourHeadlamp(lt.headlamp ? 0.75 : 0);
      } else if (typeof lt.headlamp === 'number') {
        setTourHeadlamp(lt.headlamp);
      } else if (typeof lt.headlamp === 'object' && lt.headlamp !== null) {
        setTourHeadlamp(lt.headlamp.intensity ?? 0.75, lt.headlamp.color);
      }
    }
    return needsSync;
  }

  private async applyStep(step: TourStep): Promise<void> {
    const { camera, controls, planets, sun, universeGroup, orbitGroup, relativeOrbitGroup } = this.deps;

    if (step.jumpToDate) {
      const dt = new Date(step.jumpToDate);
      if (!Number.isNaN(dt.getTime())) config.date.setTime(dt.getTime());
    }
    if (step.simSpeed !== undefined) {
      config.simulationSpeed = step.simSpeed;
    }
    if (typeof step.paused === 'boolean') {
      config.stop = step.paused;
    }
    if (step.eclipseShadowMode !== undefined) {
      config.eclipseShadowMode = step.eclipseShadowMode;
    }
    if (step.coordinateSystem) {
      config.coordinateSystem = step.coordinateSystem;
      updateCoordinateSystem(universeGroup, planets, sun);
      updateRelativeOrbits(orbitGroup, relativeOrbitGroup, planets, sun);
    }

    this.applyUiControl(step);
    const lightingSynced = this.applyLighting(step);
    const synced = this.applyVisuals(step) || lightingSynced;
    if (synced) {
      this.deps.onSceneSync?.();
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    }

    this.highlights.setHighlights(step.highlights, step.targetBody ?? step.targetSpacecraft);

    setCameraMode('orbit');

    // 1) Historic Deep-Space Mission target (Voyager, Cassini, JWST/New Horizons, Parker, etc.)
    if (step.targetMission) {
      const simCtrl = (window as unknown as CustomWindow).SimulationControl;
      const mKey = Object.keys(config.showMissions).find(
        (k) => k.toLowerCase() === step.targetMission!.toLowerCase()
      );
      if (mKey) {
        (config.showMissions as unknown as Record<string, boolean>)[mKey] = true;
        this.deps.onSceneSync?.();
        window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
        if (simCtrl?.jumpToMissionLocation) {
          simCtrl.jumpToMissionLocation(mKey, step.jumpToDate ?? config.date, Boolean(step.paused), true);
          return;
        }
      }
    }

    // 2) Active Orbital Spacecraft target (ISS, JWST, Hubble, Tiangong, LRO, MRO, Gateway, ...)
    if (step.targetSpacecraft) {
      const q = step.targetSpacecraft.trim().toLowerCase();
      const entries = getSpacecraftFleetEntries();
      const match =
        entries.find((e) => e.id.toLowerCase() === q || e.name.toLowerCase() === q) ??
        entries.find((e) => e.name.toLowerCase().includes(q));
      if (match) {
        setSpacecraftVisibleForBody(match.parentBody, true);
        focusSpacecraftFleetEntry(match, camera, controls);
        return;
      }
    }

    // 3) Extragalactic Landmark (M31, Virgo, Laniakea, ...)
    if (step.extragalacticId) {
      exitFocusMode(controls, true);
      flyToExtragalacticLandmark(step.extragalacticId, controls);
      return;
    }

    // 4) Exoplanet Host Star System (TRAPPIST-1, Proxima Centauri, ...)
    if (step.exoplanetHost) {
      const systems = await loadExoplanetSystems();
      const match = systems.find((s) => s.host.toLowerCase() === step.exoplanetHost!.toLowerCase());
      if (match) {
        focusExoplanetSystem(match, camera, controls);
        return;
      }
    }

    // 5) Solar System Body (Sun, Planets, Dwarf Planets, Moons)
    if (step.targetBody) {
      const low = step.targetBody.toLowerCase();
      const screenFrac = this.computeScreenFraction(step);
      if (low === 'sun') {
        const viewDir = this.computeCutawayViewDir(sun, step);
        focusOnObject(
          { mesh: sun, data: { name: 'Sun', radius: 4.65 } as CelestialBodyData, type: 'sun' },
          camera,
          controls,
          screenFrac,
          viewDir
        );
        if (typeof step.stationaryLock === 'boolean') setStationaryFocus(step.stationaryLock, true);
        return;
      }
      for (const p of planets) {
        if (p.data.name.toLowerCase() === low) {
          if (step.enterSurfaceMode) {
            enterSurfaceModeForObject({ mesh: p.mesh, data: p.data, type: 'planet' });
          } else {
            const viewDir = this.computeCutawayViewDir(p.mesh, step);
            focusOnObject(
              { mesh: p.mesh, data: p.data, type: 'planet' },
              camera,
              controls,
              screenFrac,
              viewDir
            );
            if (step.surfaceLatLon) {
              const { lat, lon, altMult } = step.surfaceLatLon;
              window.setTimeout(() => {
                flyToSurfaceLatLon(
                  p.mesh,
                  p.data.radius || 1,
                  lat,
                  lon,
                  step.title,
                  camera,
                  controls,
                  altMult ?? 1.5
                );
                if (typeof step.stationaryLock === 'boolean') setStationaryFocus(step.stationaryLock, true);
              }, 80);
            } else if (typeof step.stationaryLock === 'boolean') {
              setStationaryFocus(step.stationaryLock, true);
            }
          }
          return;
        }
        for (const m of p.moons ?? []) {
          if (m.data.name.toLowerCase() === low) {
            if (step.enterSurfaceMode) {
              enterSurfaceModeForObject({ mesh: m.mesh, data: m.data, type: 'moon' });
            } else {
              const viewDir = this.computeCutawayViewDir(m.mesh, step);
              focusOnObject(
                { mesh: m.mesh, data: m.data, type: 'moon' },
                camera,
                controls,
                screenFrac,
                viewDir
              );
              if (step.surfaceLatLon) {
                const { lat, lon, altMult } = step.surfaceLatLon;
                window.setTimeout(() => {
                  flyToSurfaceLatLon(
                    m.mesh,
                    m.data.radius || 0.27,
                    lat,
                    lon,
                    step.title,
                    camera,
                    controls,
                    altMult ?? 1.5
                  );
                  if (typeof step.stationaryLock === 'boolean') setStationaryFocus(step.stationaryLock, true);
                }, 80);
              } else if (typeof step.stationaryLock === 'boolean') {
                setStationaryFocus(step.stationaryLock, true);
              }
            }
            return;
          }
        }
      }
    }
  }
}
