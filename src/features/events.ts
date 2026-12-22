import * as THREE from 'three';
import { config } from '../config';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { Logger } from '../utils/logger';
import { ensureAutoRealScale } from './autoScale';
import { focusOnObject, showFocusNotification } from './focusMode';
import { focusIconicSmallBody } from './smallBodies';

// Window extension interface for UI state
interface WindowWithUIState {
  uiState?: {
    updateSpeedometer?: () => void;
  };
}

export type CelestialEventCategory = 'solar' | 'lunar' | 'conjunction' | 'transit' | 'comet';

export interface EventTimelapseConfig {
  /** Minutes before peak to start timelapse replay. */
  leadMinutes: number;
  /** Simulation speed multiplier (sim seconds per real second). */
  speed: number;
  /** Concise display summary of the timelapse pacing. */
  summary: string;
}

export interface CelestialEvent {
  id: string;
  category: CelestialEventCategory;
  /** Display title (e.g. "Total Lunar Eclipse (Blood Moon)", "1P/Halley Perihelion 2061"). */
  title: string;
  /** Short badge subtype ("Total", "Annular", "Blood Moon", "Venus", "Mercury", "Conjunction", "Perihelion"). */
  type: string;
  date: Date;
  /** Visibility region or orbital zone. */
  region: string;
  /** Duration (eclipses/transits), angular separation (conjunctions), or perihelion distance (comets). */
  metricLabel: 'Max Duration' | 'Totality' | 'Min Separation' | 'Transit Duration' | 'Perihelion Distance';
  duration: string;
  /** Saros cycle (eclipses) or secondary identifier. */
  saros?: number;
  /** Involved solar system body names for framing & telemetry. */
  bodies: string[];
  /** Iconic small-body ID in `smallBodies.ts` when `category === 'comet'`. */
  cometId?: string;
  highlight: string;
  timelapse: EventTimelapseConfig;
}

/** Legacy shape kept exported for backward compatibility with existing callers/tests. */
export interface SolarEclipseEvent extends CelestialEvent {
  category: 'solar';
  type: 'Total' | 'Annular';
  saros: number;
}

/**
 * Solar Eclipse Events (2020–2030) with real NASA/Espenak eclipse metadata.
 */
export const events: SolarEclipseEvent[] = [
  // Total Solar Eclipses
  {
    id: 'solar-2020-12-14',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2020-12-14T16:13:00Z'),
    region: 'Chile · Argentina · South Atlantic',
    metricLabel: 'Max Duration',
    duration: '2m 10s',
    saros: 142,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Swept across northern Patagonia under clear Andean skies.',
    timelapse: { leadMinutes: 85, speed: 1200, summary: '20 min/s · 3h umbra sweep' },
  },
  {
    id: 'solar-2021-12-04',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2021-12-04T07:33:00Z'),
    region: 'Antarctica · Southern Ocean',
    metricLabel: 'Max Duration',
    duration: '1m 54s',
    saros: 152,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Rare west-to-east totality path across West Antarctica.',
    timelapse: { leadMinutes: 80, speed: 1200, summary: '20 min/s · 3h polar sweep' },
  },
  {
    id: 'solar-2023-04-20',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2023-04-20T04:17:00Z'),
    region: 'Western Australia · Timor-Leste · Papua',
    metricLabel: 'Max Duration',
    duration: '1m 16s',
    saros: 129,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Rare hybrid solar eclipse peaking as total over Exmouth, Australia.',
    timelapse: { leadMinutes: 85, speed: 1200, summary: '20 min/s · 3h hybrid sweep' },
  },
  {
    id: 'solar-2024-04-08',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2024-04-08T18:17:00Z'),
    region: 'Mexico · United States · Eastern Canada',
    metricLabel: 'Max Duration',
    duration: '4m 28s',
    saros: 139,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Great North American Eclipse viewed by tens of millions along totality.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h continent sweep' },
  },
  {
    id: 'solar-2026-08-12',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2026-08-12T17:46:00Z'),
    region: 'Greenland · Iceland · Spain · Balearics',
    metricLabel: 'Max Duration',
    duration: '2m 18s',
    saros: 126,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'First total solar eclipse visible from mainland Europe since 1999.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Atlantic-Spain sweep' },
  },
  {
    id: 'solar-2027-08-02',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2027-08-02T10:07:00Z'),
    region: 'Spain · Morocco · Egypt (Luxor) · Saudi Arabia',
    metricLabel: 'Max Duration',
    duration: '6m 23s',
    saros: 136,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Longest totality on land of the 21st century, peaking over Luxor, Egypt.',
    timelapse: { leadMinutes: 95, speed: 1200, summary: '20 min/s · 3h Luxor totality' },
  },
  {
    id: 'solar-2028-07-22',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2028-07-22T02:56:00Z'),
    region: 'Australia (Sydney) · New Zealand',
    metricLabel: 'Max Duration',
    duration: '5m 10s',
    saros: 146,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Totality crosses central Australia directly over downtown Sydney.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Sydney sweep' },
  },
  {
    id: 'solar-2030-11-25',
    category: 'solar',
    title: 'Total Solar Eclipse',
    type: 'Total',
    date: new Date('2030-11-25T06:51:00Z'),
    region: 'Namibia · Botswana · South Africa · Australia',
    metricLabel: 'Max Duration',
    duration: '3m 44s',
    saros: 133,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Spans southern Africa, the Indian Ocean, and southern Australia.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Indian Ocean sweep' },
  },
  // Annular Solar Eclipses
  {
    id: 'solar-2020-06-21',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2020-06-21T06:40:00Z'),
    region: 'Central Africa · Arabian Peninsula · India · China',
    metricLabel: 'Max Duration',
    duration: '0m 38s',
    saros: 137,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Ultra-thin summer solstice Ring of Fire covering 99.4% of the solar disc.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Ring of Fire' },
  },
  {
    id: 'solar-2021-06-10',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2021-06-10T10:42:00Z'),
    region: 'Canada · Greenland · North Pole · Siberia',
    metricLabel: 'Max Duration',
    duration: '3m 51s',
    saros: 147,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Arctic Ring of Fire crossing directly over the geographic North Pole.',
    timelapse: { leadMinutes: 85, speed: 1200, summary: '20 min/s · 3h Arctic sweep' },
  },
  {
    id: 'solar-2023-10-14',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2023-10-14T18:00:00Z'),
    region: 'United States · Central America · Colombia · Brazil',
    metricLabel: 'Max Duration',
    duration: '5m 17s',
    saros: 134,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Crossed the US Southwest, Yucatan Peninsula, and Amazon Basin.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Americas sweep' },
  },
  {
    id: 'solar-2024-10-02',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2024-10-02T18:45:00Z'),
    region: 'Easter Island · Southern Chile · Argentina',
    metricLabel: 'Max Duration',
    duration: '7m 25s',
    saros: 144,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Long Pacific Ring of Fire passing directly over Rapa Nui (Easter Island).',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Pacific sweep' },
  },
  {
    id: 'solar-2026-02-17',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2026-02-17T12:12:00Z'),
    region: 'Antarctica · Southern Ocean',
    metricLabel: 'Max Duration',
    duration: '2m 20s',
    saros: 121,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Remote polar annular eclipse visible over Concordia Research Station.',
    timelapse: { leadMinutes: 85, speed: 1200, summary: '20 min/s · 3h polar sweep' },
  },
  {
    id: 'solar-2027-02-06',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2027-02-06T16:00:00Z'),
    region: 'Chile · Argentina · South Atlantic · West Africa',
    metricLabel: 'Max Duration',
    duration: '7m 51s',
    saros: 131,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Exceptionally long nearly-8-minute annularity across Patagonia and the Atlantic.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Atlantic sweep' },
  },
  {
    id: 'solar-2028-01-26',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2028-01-26T15:08:00Z'),
    region: 'Galapagos · Ecuador · Brazil · Spain (Sunset)',
    metricLabel: 'Max Duration',
    duration: '10m 27s',
    saros: 141,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'One of the longest annular solar eclipses of the century (over 10 minutes).',
    timelapse: { leadMinutes: 95, speed: 1200, summary: '20 min/s · 3h Ring of Fire' },
  },
  {
    id: 'solar-2030-06-01',
    category: 'solar',
    title: 'Annular Solar Eclipse',
    type: 'Annular',
    date: new Date('2030-06-01T06:28:00Z'),
    region: 'North Africa · Greece · Turkey · Russia · Japan',
    metricLabel: 'Max Duration',
    duration: '5m 21s',
    saros: 128,
    bodies: ['Earth', 'Moon', 'Sun'],
    highlight: 'Wide Eurasian Ring of Fire path from the Mediterranean to Hokkaido.',
    timelapse: { leadMinutes: 90, speed: 1200, summary: '20 min/s · 3h Eurasia sweep' },
  },
];

/**
 * Total Lunar Eclipses (Blood Moons) 2022–2032 with real NASA/Espenak peak UTC times.
 */
export const lunarEclipseEvents: CelestialEvent[] = [
  {
    id: 'lunar-2022-05-16',
    category: 'lunar',
    title: 'Super Blood Moon',
    type: 'Blood Moon',
    date: new Date('2022-05-16T04:11:30Z'),
    region: 'Americas · Europe · Africa',
    metricLabel: 'Totality',
    duration: '1h 25m',
    saros: 131,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'Deep total lunar eclipse near perigee casting a rich copper-crimson Earth umbra across the Moon.',
    timelapse: { leadMinutes: 125, speed: 1500, summary: '25 min/s · 4h Blood Moon passage' },
  },
  {
    id: 'lunar-2025-03-14',
    category: 'lunar',
    title: 'Total Lunar Eclipse (Blood Moon)',
    type: 'Blood Moon',
    date: new Date('2025-03-14T06:58:40Z'),
    region: 'North & South America · Pacific · Western Europe',
    metricLabel: 'Totality',
    duration: '1h 05m',
    saros: 123,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'First total lunar eclipse since 2022, plunging the Moon into Earth’s Rayleigh-refracted red shadow.',
    timelapse: { leadMinutes: 120, speed: 1500, summary: '25 min/s · 4h Blood Moon passage' },
  },
  {
    id: 'lunar-2025-09-07',
    category: 'lunar',
    title: 'Total Lunar Eclipse (Blood Moon)',
    type: 'Blood Moon',
    date: new Date('2025-09-07T18:11:45Z'),
    region: 'Europe · Africa · Asia · Australia',
    metricLabel: 'Totality',
    duration: '1h 22m',
    saros: 128,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'Long 82-minute totality visible across the entire Eastern Hemisphere at moonrise over Central Europe.',
    timelapse: { leadMinutes: 125, speed: 1500, summary: '25 min/s · 4h Blood Moon passage' },
  },
  {
    id: 'lunar-2026-03-03',
    category: 'lunar',
    title: 'Total Lunar Eclipse (Blood Moon)',
    type: 'Blood Moon',
    date: new Date('2026-03-03T11:33:45Z'),
    region: 'East Asia · Australia · Pacific · Western Americas',
    metricLabel: 'Totality',
    duration: '0h 58m',
    saros: 133,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'Final Blood Moon of the 2025–2026 eclipse tetrad series across the Pacific Rim.',
    timelapse: { leadMinutes: 115, speed: 1500, summary: '25 min/s · 4h Blood Moon passage' },
  },
  {
    id: 'lunar-2028-12-31',
    category: 'lunar',
    title: 'New Year’s Eve Blood Moon',
    type: 'Blood Moon',
    date: new Date('2028-12-31T16:52:00Z'),
    region: 'Europe · Africa · Asia · Australia',
    metricLabel: 'Totality',
    duration: '1h 11m',
    saros: 125,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'Rare New Year’s Eve total lunar eclipse & Blue Moon glowing crimson over Europe and Asia.',
    timelapse: { leadMinutes: 120, speed: 1500, summary: '25 min/s · 4h Blood Moon passage' },
  },
  {
    id: 'lunar-2029-06-26',
    category: 'lunar',
    title: 'Deep Central Blood Moon',
    type: 'Blood Moon',
    date: new Date('2029-06-26T03:22:15Z'),
    region: 'Americas · Europe · Africa',
    metricLabel: 'Totality',
    duration: '1h 42m',
    saros: 130,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'Deepest and longest total lunar eclipse of the decade — 102 minutes passing dead-center through Earth’s umbra.',
    timelapse: { leadMinutes: 135, speed: 1500, summary: '25 min/s · 4.5h central umbra' },
  },
  {
    id: 'lunar-2029-12-20',
    category: 'lunar',
    title: 'Solstice-Eve Blood Moon',
    type: 'Blood Moon',
    date: new Date('2029-12-20T22:42:10Z'),
    region: 'Europe · Africa · Americas · Western Asia',
    metricLabel: 'Totality',
    duration: '0h 54m',
    saros: 135,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'High winter full Moon turning copper-red on the eve of the December solstice across Europe and the Atlantic.',
    timelapse: { leadMinutes: 115, speed: 1500, summary: '25 min/s · 4h Blood Moon passage' },
  },
  {
    id: 'lunar-2032-04-25',
    category: 'lunar',
    title: 'Total Lunar Eclipse (Blood Moon)',
    type: 'Blood Moon',
    date: new Date('2032-04-25T15:13:20Z'),
    region: 'Asia · Australia · Indian Ocean · Eastern Europe',
    metricLabel: 'Totality',
    duration: '1h 06m',
    saros: 122,
    bodies: ['Moon', 'Earth', 'Sun'],
    highlight: 'First total lunar eclipse of the 2032–2033 tetrad crossing Asia and the Indian Ocean.',
    timelapse: { leadMinutes: 120, speed: 1500, summary: '25 min/s · 4h Blood Moon passage' },
  },
];

/**
 * Iconic Planetary Conjunctions & Grand Alignments (2020–2040).
 */
export const conjunctionEvents: CelestialEvent[] = [
  {
    id: 'conj-2020-12-21',
    category: 'conjunction',
    title: 'Great Conjunction: Jupiter & Saturn',
    type: 'Conjunction',
    date: new Date('2020-12-21T18:22:00Z'),
    region: 'Capricornus · Worldwide Evening Sky',
    metricLabel: 'Min Separation',
    duration: '0.10° (6.1′)',
    bodies: ['Jupiter', 'Saturn'],
    highlight: 'Closest Jupiter–Saturn conjunction since 1623 — both gas giants and their moons fit inside a single telescope field.',
    timelapse: { leadMinutes: 14 * 1440, speed: 172800, summary: '2 days/s · 28d approach' },
  },
  {
    id: 'conj-2022-04-30',
    category: 'conjunction',
    title: 'Venus & Jupiter Ultra-Close Conjunction',
    type: 'Conjunction',
    date: new Date('2022-04-30T19:00:00Z'),
    region: 'Pisces · Dawn Sky Worldwide',
    metricLabel: 'Min Separation',
    duration: '0.23° (14′)',
    bodies: ['Venus', 'Jupiter'],
    highlight: 'The two brightest planets in Earth’s sky appeared to nearly merge into a single brilliant double beacon.',
    timelapse: { leadMinutes: 10 * 1440, speed: 129600, summary: '1.5 days/s · 20d convergence' },
  },
  {
    id: 'conj-2023-03-02',
    category: 'conjunction',
    title: 'Venus & Jupiter Evening Conjunction',
    type: 'Conjunction',
    date: new Date('2023-03-02T05:00:00Z'),
    region: 'Pisces · Western Twilight Sky',
    metricLabel: 'Min Separation',
    duration: '0.52° (31′)',
    bodies: ['Venus', 'Jupiter'],
    highlight: 'Dazzling evening pairing separated by roughly one full-Moon width above the western horizon.',
    timelapse: { leadMinutes: 10 * 1440, speed: 129600, summary: '1.5 days/s · 20d convergence' },
  },
  {
    id: 'conj-2026-06-09',
    category: 'conjunction',
    title: 'Venus & Jupiter Summer Conjunction',
    type: 'Conjunction',
    date: new Date('2026-06-09T17:30:00Z'),
    region: 'Gemini · Evening Sky Worldwide',
    metricLabel: 'Min Separation',
    duration: '1.2°',
    bodies: ['Venus', 'Jupiter'],
    highlight: 'High northern-summer pairing of Venus and Jupiter framed beside Castor and Pollux in Gemini.',
    timelapse: { leadMinutes: 10 * 1440, speed: 129600, summary: '1.5 days/s · 20d convergence' },
  },
  {
    id: 'conj-2030-09-01',
    category: 'conjunction',
    title: 'Mars & Jupiter Close Encounter',
    type: 'Conjunction',
    date: new Date('2030-09-01T14:00:00Z'),
    region: 'Libra · Inner & Outer Solar System',
    metricLabel: 'Min Separation',
    duration: '0.8°',
    bodies: ['Mars', 'Jupiter'],
    highlight: 'Rust-red Mars sweeps tightly past giant Jupiter in a dramatic evening-sky pairing.',
    timelapse: { leadMinutes: 12 * 1440, speed: 172800, summary: '2 days/s · 24d sweep' },
  },
  {
    id: 'conj-2040-09-08',
    category: 'conjunction',
    title: 'Grand 5-Planet Alignment (2040)',
    type: 'Grand Alignment',
    date: new Date('2040-09-08T19:30:00Z'),
    region: 'Virgo · All 5 Naked-Eye Planets + Crescent Moon',
    metricLabel: 'Min Separation',
    duration: '~9.3° cluster',
    bodies: ['Jupiter', 'Saturn', 'Mars', 'Venus', 'Mercury'],
    highlight: 'Once-in-a-lifetime tight clustering of Mercury, Venus, Mars, Jupiter, Saturn, and the crescent Moon inside a 9° patch of sky.',
    timelapse: { leadMinutes: 16 * 1440, speed: 172800, summary: '2 days/s · 32d alignment' },
  },
];

/**
 * Planetary Transits across the Solar Disk (Venus & Mercury, 2004–2117).
 */
export const transitEvents: CelestialEvent[] = [
  {
    id: 'transit-venus-2004',
    category: 'transit',
    title: 'Transit of Venus (2004)',
    type: 'Venus Transit',
    date: new Date('2004-06-08T08:20:00Z'),
    region: 'Europe · Africa · Asia · Indian Ocean',
    metricLabel: 'Transit Duration',
    duration: '6h 12m',
    bodies: ['Venus', 'Sun', 'Earth'],
    highlight: 'First Transit of Venus in 122 years (since 1882), showing Venus’s luminous atmospheric aureole against the Sun.',
    timelapse: { leadMinutes: 185, speed: 1800, summary: '30 min/s · 6h solar crossing' },
  },
  {
    id: 'transit-venus-2012',
    category: 'transit',
    title: 'Transit of Venus (2012)',
    type: 'Venus Transit',
    date: new Date('2012-06-06T01:29:00Z'),
    region: 'Pacific · East Asia · Australia · North America',
    metricLabel: 'Transit Duration',
    duration: '6h 40m',
    bodies: ['Venus', 'Sun', 'Earth'],
    highlight: 'Final Transit of Venus of the 21st century — humanity will not see another until December 2117.',
    timelapse: { leadMinutes: 200, speed: 1800, summary: '30 min/s · 6.5h solar crossing' },
  },
  {
    id: 'transit-mercury-2019',
    category: 'transit',
    title: 'Transit of Mercury (2019)',
    type: 'Mercury Transit',
    date: new Date('2019-11-11T15:20:00Z'),
    region: 'Americas · Atlantic · Western Europe · Africa',
    metricLabel: 'Transit Duration',
    duration: '5h 29m',
    bodies: ['Mercury', 'Sun', 'Earth'],
    highlight: 'Tiny jet-black silhouette of Mercury glided cleanly across the center of the solar photosphere.',
    timelapse: { leadMinutes: 165, speed: 1800, summary: '30 min/s · 5.5h solar crossing' },
  },
  {
    id: 'transit-mercury-2032',
    category: 'transit',
    title: 'Transit of Mercury (2032)',
    type: 'Mercury Transit',
    date: new Date('2032-11-13T08:54:00Z'),
    region: 'Europe · Africa · Asia · Australia',
    metricLabel: 'Transit Duration',
    duration: '4h 23m',
    bodies: ['Mercury', 'Sun', 'Earth'],
    highlight: 'Next Transit of Mercury — fully visible across Europe, Africa, and Asia in crisp morning sunlight.',
    timelapse: { leadMinutes: 135, speed: 1800, summary: '30 min/s · 4.5h solar crossing' },
  },
  {
    id: 'transit-venus-2117',
    category: 'transit',
    title: 'Next Transit of Venus (2117)',
    type: 'Venus Transit',
    date: new Date('2117-12-11T02:48:00Z'),
    region: 'East Asia · Australia · Pacific · Antarctica',
    metricLabel: 'Transit Duration',
    duration: '5h 18m',
    bodies: ['Venus', 'Sun', 'Earth'],
    highlight: 'First Transit of Venus of the 22nd century — a rare century-scale orbital alignment.',
    timelapse: { leadMinutes: 160, speed: 1800, summary: '30 min/s · 5.3h solar crossing' },
  },
];

/**
 * Iconic Comet Perihelia wired directly to the 3D dual-tail comets in `smallBodies.ts`.
 */
export const cometEvents: CelestialEvent[] = [
  {
    id: 'comet-halley-1986',
    category: 'comet',
    title: '1P/Halley Perihelion (1986)',
    type: 'Perihelion',
    date: new Date('1986-02-09T11:00:00Z'),
    region: 'Inner Solar System (between Mercury & Venus)',
    metricLabel: 'Perihelion Distance',
    duration: '0.587 AU',
    bodies: ['1P/Halley', 'Sun'],
    cometId: 'halley',
    highlight: 'Historic 1986 return visited by the international Halley Armada (ESA Giotto, Vega 1 & 2, Sakigake, Suisei).',
    timelapse: { leadMinutes: 20 * 1440, speed: 259200, summary: '3 days/s · 40d perihelion' },
  },
  {
    id: 'comet-halebopp-1997',
    category: 'comet',
    title: 'C/1995 O1 (Hale-Bopp) Perihelion',
    type: 'Perihelion',
    date: new Date('1997-04-01T01:00:00Z'),
    region: 'Inner Solar System (Earth Orbit Crossing)',
    metricLabel: 'Perihelion Distance',
    duration: '0.914 AU',
    bodies: ['C/1995 O1 (Hale-Bopp)', 'Sun'],
    cometId: 'hale_bopp',
    highlight: 'One of the brightest comets of the 20th century, blazing with twin blue ion and golden dust tails for 18 months.',
    timelapse: { leadMinutes: 22 * 1440, speed: 259200, summary: '3 days/s · 44d perihelion' },
  },
  {
    id: 'comet-neowise-2020',
    category: 'comet',
    title: 'C/2020 F3 (NEOWISE) Perihelion',
    type: 'Perihelion',
    date: new Date('2020-07-03T16:20:00Z'),
    region: 'Inside Mercury’s Orbit (Northern Sky Highlight)',
    metricLabel: 'Perihelion Distance',
    duration: '0.295 AU',
    bodies: ['C/2020 F3 (NEOWISE)', 'Sun'],
    cometId: 'neowise',
    highlight: 'Survived a blistering 0.295 AU solar plunge inside Mercury’s orbit to unfold magnificent twin tails across July 2020 skies.',
    timelapse: { leadMinutes: 14 * 1440, speed: 172800, summary: '2 days/s · 28d sun-skimming pass' },
  },
  {
    id: 'comet-tsuchinshan-2024',
    category: 'comet',
    title: 'C/2023 A3 (Tsuchinshan-ATLAS)',
    type: 'Perihelion',
    date: new Date('2024-09-27T17:30:00Z'),
    region: 'Inner Solar System (0.39 AU Perihelion)',
    metricLabel: 'Perihelion Distance',
    duration: '0.391 AU',
    bodies: ['C/2023 A3 (Tsuchinshan-ATLAS)', 'Sun'],
    cometId: 'tsuchinshan_atlas',
    highlight: 'Bright Oort Cloud visitor reaching peak outgassing near Mercury’s orbit before sweeping past Earth with a long dust tail and anti-tail.',
    timelapse: { leadMinutes: 16 * 1440, speed: 172800, summary: '2 days/s · 32d perihelion' },
  },
  {
    id: 'comet-halley-2061',
    category: 'comet',
    title: '1P/Halley Grand Return (2061)',
    type: 'Perihelion',
    date: new Date('2061-07-28T17:00:00Z'),
    region: 'Inner Solar System (Earth-Side Favorable Return)',
    metricLabel: 'Perihelion Distance',
    duration: '0.593 AU',
    bodies: ['1P/Halley', 'Sun'],
    cometId: 'halley',
    highlight: 'Halley’s eagerly awaited 2061 return — positioned on the same side of the Sun as Earth for a far brighter display than 1986.',
    timelapse: { leadMinutes: 20 * 1440, speed: 259200, summary: '3 days/s · 40d perihelion' },
  },
];

/** Unified catalog of all 40 interactive celestial events across all 5 categories. */
export const celestialEvents: CelestialEvent[] = [
  ...events,
  ...lunarEclipseEvents,
  ...conjunctionEvents,
  ...transitEvents,
  ...cometEvents,
];

export interface NavigateEventOptions {
  /** If true, starts a curated animated Zeitraffer (timelapse) leading smoothly through the event peak. */
  timelapse?: boolean;
}

/**
 * Navigate to any CelestialEvent with category-specific physical camera framing and optional
 * 1-click Timelapse (Zeitraffer) replay.
 */
export function navigateToEvent(
  event: Pick<CelestialEvent, 'type' | 'date'> & Partial<CelestialEvent>,
  camera: THREE.Camera,
  controls: OriginAwareControls,
  planets: PlanetWrapper[],
  options: NavigateEventOptions = {}
): void {
  const category: CelestialEventCategory = event.category ?? 'solar';
  const useTimelapse = Boolean(options.timelapse);
  const leadMs = useTimelapse && event.timelapse ? event.timelapse.leadMinutes * 60_000 : 0;

  // Set simulation date (at exact peak, or rewound by leadMinutes for Timelapse replay)
  config.date = new Date(event.date.getTime() - leadMs);
  if (useTimelapse && event.timelapse) {
    config.stop = false;
    config.simulationSpeed = event.timelapse.speed;
  } else {
    config.simulationSpeed = 1;
  }

  // Ensure realistic 1:1 physical scale for eclipses & transits so shadows and solar silhouettes are exact
  if (category === 'solar' || category === 'lunar' || category === 'transit') {
    ensureAutoRealScale(event.title || event.type);
    if ((category === 'solar' || category === 'lunar') && config.eclipseShadowMode === 'off') {
      config.eclipseShadowMode = 'realistic';
    }
  }

  // Auto-enable Small Bodies layer when jumping to a Comet Perihelion
  if (category === 'comet') {
    if (!config.showSmallBodies) {
      config.showSmallBodies = true;
      window.dispatchEvent(new CustomEvent('display-sync'));
    }
  }

  const uiState = (window as WindowWithUIState).uiState;
  if (uiState?.updateSpeedometer) {
    uiState.updateSpeedometer();
  }

  // Wait briefly for planetary & small-body Keplerian positions to update for the new date
  setTimeout(() => {
    const earth = planets.find((p) => p.data.name === 'Earth');
    const moon = earth?.moons?.find((m) => m.data.name === 'Moon');

    // --- 1. COMET PERIHELION ---
    if (category === 'comet' && event.cometId) {
      void focusIconicSmallBody(event.cometId, camera, controls);
      if (useTimelapse && event.timelapse) {
        showFocusNotification(`▶ ${event.title ?? event.type} (${event.timelapse.summary})`);
      }
      Logger.log(`Navigating to comet event: ${event.title ?? event.type} - ${event.date.toISOString()}`);
      return;
    }

    // --- 2. LUNAR ECLIPSE (BLOOD MOON) ---
    if (category === 'lunar' && earth && moon?.mesh) {
      earth.mesh.updateWorldMatrix(true, false);
      moon.mesh.updateWorldMatrix(true, false);
      const earthPos = new THREE.Vector3().setFromMatrixPosition(earth.mesh.matrixWorld);
      const moonPos = new THREE.Vector3().setFromMatrixPosition(moon.mesh.matrixWorld);
      // Look from Earth's direction toward the eclipsed Moon (slightly offset so copper umbra & bright rim shine)
      const toEarth = earthPos.clone().sub(moonPos);
      let viewDir: THREE.Vector3 | undefined;
      if (toEarth.lengthSq() > 1e-12) {
        toEarth.normalize();
        const up = new THREE.Vector3(0, 1, 0);
        const side = new THREE.Vector3().crossVectors(up, toEarth).normalize();
        viewDir = toEarth
          .clone()
          .addScaledVector(side, 0.24)
          .addScaledVector(up, 0.12)
          .normalize();
      }
      focusOnObject({ ...moon, type: 'moon' }, camera, controls, 0.66, viewDir);
      if (useTimelapse && event.timelapse) {
        showFocusNotification(`▶ ${event.title ?? 'Blood Moon'} (${event.timelapse.summary})`);
      }
      Logger.log(`Navigating to lunar eclipse: ${event.title ?? event.type} - ${event.date.toISOString()}`);
      return;
    }

    // --- 3. PLANETARY TRANSIT (VENUS / MERCURY SILHOUETTED AGAINST THE SUN) ---
    if (category === 'transit' && earth) {
      const targetName = event.bodies?.[0] || 'Venus';
      const targetPlanet = planets.find((p) => p.data.name === targetName) ?? earth;
      earth.mesh.updateWorldMatrix(true, false);
      targetPlanet.mesh.updateWorldMatrix(true, false);
      const earthPos = new THREE.Vector3().setFromMatrixPosition(earth.mesh.matrixWorld);
      const targetPos = new THREE.Vector3().setFromMatrixPosition(targetPlanet.mesh.matrixWorld);
      // Camera sits on the Earth side of Venus/Mercury looking past the planet directly onto the glowing Sun!
      const toEarth = earthPos.clone().sub(targetPos);
      let viewDir: THREE.Vector3 | undefined;
      if (toEarth.lengthSq() > 1e-12) {
        toEarth.normalize();
        const up = new THREE.Vector3(0, 1, 0);
        const side = new THREE.Vector3().crossVectors(up, toEarth).normalize();
        viewDir = toEarth
          .clone()
          .addScaledVector(side, 0.04)
          .addScaledVector(up, 0.02)
          .normalize();
      }
      // Pull back moderately (0.14 coverage) so the glowing Sun fills the backdrop behind the silhouetted planet
      focusOnObject({ ...targetPlanet, type: 'planet' }, camera, controls, 0.14, viewDir);
      if (useTimelapse && event.timelapse) {
        showFocusNotification(`▶ ${event.title ?? event.type} (${event.timelapse.summary})`);
      }
      Logger.log(`Navigating to transit: ${event.title ?? event.type} - ${event.date.toISOString()}`);
      return;
    }

    // --- 4. PLANETARY CONJUNCTION / GRAND ALIGNMENT ---
    if (category === 'conjunction' && earth) {
      const primaryName = event.bodies?.[0] || 'Jupiter';
      const primaryPlanet = planets.find((p) => p.data.name === primaryName) ?? earth;
      earth.mesh.updateWorldMatrix(true, false);
      primaryPlanet.mesh.updateWorldMatrix(true, false);
      const earthPos = new THREE.Vector3().setFromMatrixPosition(earth.mesh.matrixWorld);
      const primaryPos = new THREE.Vector3().setFromMatrixPosition(primaryPlanet.mesh.matrixWorld);
      // View from Earth's line of sight toward the aligned planets so the close sky pairing is immediately visible
      const fromTargetToEarth = earthPos.clone().sub(primaryPos);
      let viewDir: THREE.Vector3 | undefined;
      if (fromTargetToEarth.lengthSq() > 1e-12) {
        fromTargetToEarth.normalize();
        const up = new THREE.Vector3(0, 1, 0);
        const side = new THREE.Vector3().crossVectors(up, fromTargetToEarth).normalize();
        viewDir = fromTargetToEarth
          .clone()
          .addScaledVector(side, 0.14)
          .addScaledVector(up, 0.06)
          .normalize();
      }
      focusOnObject({ ...primaryPlanet, type: 'planet' }, camera, controls, 0.18, viewDir);
      if (useTimelapse && event.timelapse) {
        showFocusNotification(`▶ ${event.title ?? event.type} (${event.timelapse.summary})`);
      }
      Logger.log(`Navigating to conjunction: ${event.title ?? event.type} - ${event.date.toISOString()}`);
      return;
    }

    // --- 5. SOLAR ECLIPSE (DEFAULT) ---
    if (!earth) {
      Logger.error('Earth not found');
      return;
    }

    // Position camera on the sunlit eclipse side of Earth: during a solar eclipse, Earth -> Moon
    // points directly along the Sun-Earth eclipse axis in every coordinate system & Floating Origin!
    earth.mesh.updateWorldMatrix(true, false);
    const earthPos = new THREE.Vector3().setFromMatrixPosition(earth.mesh.matrixWorld);
    let toSun: THREE.Vector3;
    if (moon?.mesh) {
      moon.mesh.updateWorldMatrix(true, false);
      const moonPos = new THREE.Vector3().setFromMatrixPosition(moon.mesh.matrixWorld);
      toSun = moonPos.sub(earthPos);
    } else {
      toSun = earth.mesh.position.clone().negate();
    }
    let viewDir: THREE.Vector3 | undefined;
    if (toSun.lengthSq() > 1e-12) {
      toSun.normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3().crossVectors(up, toSun).normalize();
      viewDir = toSun
        .clone()
        .addScaledVector(side, 0.36)
        .addScaledVector(up, 0.18)
        .normalize();
    }

    focusOnObject({ ...earth, type: 'planet' }, camera, controls, 0.72, viewDir);
    if (useTimelapse && event.timelapse) {
      showFocusNotification(`▶ ${event.title ?? event.type} (${event.timelapse.summary})`);
    }
    Logger.log(`Navigating to event: ${event.type} - ${event.date.toISOString()}`);
  }, 110);
}

export function formatEventName(event: { type: string; date: Date; title?: string; category?: CelestialEventCategory }): string {
  const dateStr = event.date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  if (event.title && event.category && event.category !== 'solar') {
    return `${event.title} — ${dateStr}`;
  }
  return `${event.type} Solar Eclipse — ${dateStr}`;
}
