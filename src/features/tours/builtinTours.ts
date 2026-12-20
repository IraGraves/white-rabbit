/**
 * @file tours/builtinTours.ts
 * @description Declarative Planetarium Tour schema, 8 built-in guided journeys & JSON validator.
 */
import type { EarthAtlasState } from '../earthAtlasState';
import type { TourHighlightSpec } from '../tourHighlights';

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

