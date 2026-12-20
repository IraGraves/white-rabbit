/**
 * @file tourEngine.ts
 * @description Declarative Planetarium TourEngine (.tour.json compatible) + 7 built-in
 * guided space journeys:
 *   1. Powers of Ten — Cosmic Zoom (Earth -> Laniakea)
 *   2. Pale Blue Dot (14 Feb 1990)
 *   3. The Voyager Grand Tour (1977-Today)
 *   4. Worldviews in Motion (Heliocentric -> Geocentric -> Tychonic)
 *   5. Back to the Moon — Apollo to Artemis
 *   6. Eclipses of the Century (2026 & 2027)
 *   7. Ocean Worlds & Alien Suns (Earth -> Europa -> Enceladus -> TRAPPIST-1)
 */
import * as THREE from 'three';
import { config } from '../config';
import { getLocale, t } from '../i18n';
import { updateCoordinateSystem } from '../systems/coordinates';
import { updateRelativeOrbits } from '../systems/relativeOrbits';
import type { CelestialBodyData, OriginAwareControls, PlanetWrapper } from '../types';
import { enterSurfaceModeForObject, setCameraMode } from './cameraNavigation';
import { focusExoplanetSystem, loadExoplanetSystems } from './exoplanets';
import { flyToExtragalacticLandmark } from './extragalacticUniverse';
import { exitFocusMode, focusOnObject, showFocusNotification } from './focusMode';
import { flyToSurfaceLatLon } from './planetaryNomenclature';

export interface TourStep {
  title: string;
  narration: string;
  durationSec: number;
  targetBody?: string; // Sun, Earth, Moon, Mars, Europa, ...
  surfaceLatLon?: { lat: number; lon: number; altMult?: number };
  enterSurfaceMode?: boolean;
  extragalacticId?: string;
  exoplanetHost?: string;
  jumpToDate?: string; // ISO date
  simSpeed?: number;
  coordinateSystem?: 'Heliocentric' | 'Geocentric' | 'Tychonic' | 'Barycentric';
  eclipseShadowMode?: 'realistic' | 'highlight' | 'off';
  showExoplanets?: boolean;
  showSmallBodies?: boolean;
}

export interface TourDefinition {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  steps: TourStep[];
}

export const BUILTIN_TOURS: readonly TourDefinition[] = [
  {
    id: 'powers_of_ten',
    title: 'Powers of Ten — Cosmic Zoom',
    subtitle: 'From Earth\'s blue horizon across the Solar System to Andromeda and Laniakea.',
    icon: '🌌',
    steps: [
      {
        title: 'Chapter 1 · Pale Blue Home',
        narration: 'Our journey begins above Earth — 12,742 km wide, wrapped in living clouds and liquid oceans.',
        durationSec: 7,
        targetBody: 'Earth',
        simSpeed: 120,
      },
      {
        title: 'Chapter 2 · Earth\'s Companion',
        narration: '384,400 kilometers outward orbits the Moon, preserving four billion years of impact history.',
        durationSec: 7,
        targetBody: 'Moon',
        simSpeed: 600,
      },
      {
        title: 'Chapter 3 · The Outer Giants',
        narration: 'At 1.4 billion kilometers from the Sun, Saturn\'s icy rings span 280,000 kilometers across space.',
        durationSec: 7,
        targetBody: 'Saturn',
        simSpeed: 1200,
      },
      {
        title: 'Chapter 4 · Andromeda Galaxy (M31)',
        narration: '2.54 million light-years beyond our Milky Way lies Andromeda — a trillion stars bound to merge with us.',
        durationSec: 8,
        extragalacticId: 'm31',
      },
      {
        title: 'Chapter 5 · Virgo & Laniakea',
        narration: 'At 54 to 220 million light-years, thousands of galaxies trace the cosmic filaments toward the Great Attractor.',
        durationSec: 8,
        extragalacticId: 'virgo_cluster',
      },
    ],
  },
  {
    id: 'pale_blue_dot',
    title: 'Pale Blue Dot (14 Feb 1990)',
    subtitle: 'Carl Sagan\'s iconic Valentine\'s Day 1990 portrait from 6 billion km away.',
    icon: '🔵',
    steps: [
      {
        title: '14 February 1990 · Voyager 1 Turns Back',
        narration: 'On Valentine\'s Day 1990, Voyager 1 turned its camera one final time toward the inner Solar System.',
        durationSec: 7,
        targetBody: 'Earth',
        jumpToDate: '1990-02-14T04:48:00Z',
        simSpeed: 1,
      },
      {
        title: 'Out Beyond Neptune',
        narration: 'From 40 astronomical units out, all of human history fits on a single mote of dust suspended in a sunbeam.',
        durationSec: 8,
        targetBody: 'Neptune',
        simSpeed: 100,
      },
      {
        title: 'Return to the Sun',
        narration: 'A reminder of our responsibility to cherish and preserve the only home we have ever known.',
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
        narration: 'Voyager 1 & 2 revealed active sulfur volcanoes on Io and cracked ice shells across Europa.',
        durationSec: 7,
        targetBody: 'Jupiter',
        jumpToDate: '1979-03-05T12:00:00Z',
        simSpeed: 500,
      },
      {
        title: '1980 · Saturn & Titan',
        narration: 'Intricate ring spokes, shepherd moons, and Titan\'s thick golden nitrogen haze came into sharp view.',
        durationSec: 7,
        targetBody: 'Saturn',
        jumpToDate: '1980-11-12T23:46:00Z',
        simSpeed: 500,
      },
      {
        title: '1986 · Tilted Ice Giant Uranus',
        narration: 'Voyager 2 remains the only spacecraft ever to visit Uranus, rolling sideways at 98 degrees.',
        durationSec: 7,
        targetBody: 'Uranus',
        jumpToDate: '1986-01-24T17:59:00Z',
        simSpeed: 500,
      },
      {
        title: '1989 · Neptune & Triton',
        narration: 'Supersonic 2,100 km/h winds and nitrogen geysers on captured Kuiper Belt moon Triton.',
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
        narration: 'With the Sun at the center, every planetary orbit resolves into a clean Keplerian ellipse.',
        durationSec: 8,
        targetBody: 'Sun',
        coordinateSystem: 'Heliocentric',
        simSpeed: 1_000_000,
      },
      {
        title: 'Ptolemy · Geocentric Epicycles',
        narration: 'Locking the reference frame to Earth turns the outer planets into sweeping retrograde loops across the sky.',
        durationSec: 9,
        targetBody: 'Earth',
        coordinateSystem: 'Geocentric',
        simSpeed: 1_000_000,
      },
      {
        title: 'Tycho Brahe · Geo-Heliocentric Hybrid',
        narration: 'In Tycho\'s 1588 model, the Sun orbits Earth while all other planets orbit the moving Sun.',
        durationSec: 8,
        targetBody: 'Mars',
        coordinateSystem: 'Tychonic',
        simSpeed: 1_000_000,
      },
      {
        title: 'Back to Heliocentric Frame',
        narration: 'Same physical universe — completely transformed geometry depending on your observer frame.',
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
    subtitle: 'Fly over Tranquility Base, Tycho\'s central peak, and the sunlit Artemis South Pole.',
    icon: '🌕',
    steps: [
      {
        title: 'Mare Tranquillitatis · Apollo 11',
        narration: '0.67° N, 23.47° E — Where Eagle touched down on July 20, 1969, opening humanity\'s first footsteps beyond Earth.',
        durationSec: 8,
        targetBody: 'Moon',
        surfaceLatLon: { lat: 0.674, lon: 23.473, altMult: 1.5 },
        simSpeed: 1,
      },
      {
        title: 'Tycho Crater · 85 km Impact',
        narration: 'Only 108 million years old, Tycho\'s bright ejecta rays stretch more than 1,500 kilometers across the highlands.',
        durationSec: 8,
        targetBody: 'Moon',
        surfaceLatLon: { lat: -43.31, lon: -11.36, altMult: 1.45 },
      },
      {
        title: 'South Pole · Shackleton & Artemis',
        narration: 'Near the Lunar South Pole, crater rims catch near-eternal sunlight right next to permanently shadowed water ice.',
        durationSec: 8,
        targetBody: 'Moon',
        surfaceLatLon: { lat: -89.6, lon: 129.8, altMult: 1.55 },
      },
    ],
  },
  {
    id: 'eclipses_2026_2027',
    title: 'Century Eclipses 2026 & 2027',
    subtitle: 'Watch the Moon\'s shadow race across Europe, Spain, and Egypt in real 3D.',
    icon: '🌑',
    steps: [
      {
        title: '12 August 2026 · Total Solar Eclipse (Europe)',
        narration: 'The Moon\'s umbra sweeps from the Arctic across Iceland and Northern Spain — Europe\'s first totality since 1999.',
        durationSec: 9,
        targetBody: 'Earth',
        jumpToDate: '2026-08-12T17:47:00Z',
        eclipseShadowMode: 'highlight',
        simSpeed: 300,
      },
      {
        title: '2 August 2027 · Great Luxor Eclipse (6m 23s)',
        narration: 'One of the longest total solar eclipses of the 21st century crosses Gibraltar, North Africa, and Luxor, Egypt.',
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
        narration: 'Liquid water covers 71% of our world — powered by sunlight and a protective magnetic shield.',
        durationSec: 7,
        targetBody: 'Earth',
        simSpeed: 100,
      },
      {
        title: 'Europa · Subsurface Global Ocean',
        narration: 'Beneath Jupiter\'s moon Europa lies a salty ocean holding twice the liquid water of all Earth\'s seas combined.',
        durationSec: 7,
        targetBody: 'Europa',
        simSpeed: 100,
      },
      {
        title: 'Enceladus · Cryovolcanic Plumes',
        narration: 'Saturn\'s tiny icy moon vents hydrothermal water plumes directly from a warm seafloor into space.',
        durationSec: 7,
        targetBody: 'Enceladus',
        simSpeed: 100,
      },
      {
        title: 'TRAPPIST-1 · Seven Earth-Sized Worlds',
        narration: '40 light-years away, seven temperate rocky planets orbit an ultra-cool red dwarf star in resonant harmony.',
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
}

let activeTourEngine: TourEngine | null = null;

export function startBuiltinTour(tourId: string): boolean {
  const tour = BUILTIN_TOURS.find((t) => t.id === tourId);
  if (!tour || !activeTourEngine) return false;
  activeTourEngine.start(tour);
  return true;
}

export function startCustomTour(tour: TourDefinition): boolean {
  if (!activeTourEngine || !tour || !Array.isArray(tour.steps) || tour.steps.length === 0) {
    return false;
  }
  activeTourEngine.start(tour);
  return true;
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

export class TourEngine {
  private deps: TourEngineDeps;
  private activeTour: TourDefinition | null = null;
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
      else if (this.activeTour) this.speak(this.activeTour.steps[this.stepIdx]?.narration ?? '');
    });
    this.barEl.querySelector('[data-act="stop"]')?.addEventListener('click', () => this.stop());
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

  public start(tour: TourDefinition): void {
    this.stop(true);
    this.activeTour = tour;
    this.paused = false;
    this.pauseBtn.textContent = '⏸';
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
    const wasActive = this.activeTour !== null;
    this.activeTour = null;
    this.barEl.classList.remove('visible');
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

  private scheduleNext(ms: number): void {
    if (this.stepTimer !== null) window.clearTimeout(this.stepTimer);
    this.stepTimer = window.setTimeout(() => {
      if (!this.activeTour || this.paused) return;
      if (this.stepIdx + 1 < this.activeTour.steps.length) {
        this.goToStep(this.stepIdx + 1);
      } else {
        this.stop();
      }
    }, ms);
  }

  private speak(text: string): void {
    if (!this.voiceEnabled || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t(text));
      u.lang = getLocale();
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore speech synthesis restrictions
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
    this.speak(step.narration);

    void this.applyStep(step);
    if (!this.paused) {
      this.scheduleNext(step.durationSec * 1000);
    }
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
    if (step.eclipseShadowMode !== undefined) {
      config.eclipseShadowMode = step.eclipseShadowMode;
    }
    if (step.showExoplanets !== undefined) {
      config.showExoplanets = step.showExoplanets;
    }
    if (step.showSmallBodies !== undefined) {
      config.showSmallBodies = step.showSmallBodies;
    }
    if (step.coordinateSystem) {
      config.coordinateSystem = step.coordinateSystem;
      updateCoordinateSystem(universeGroup, planets, sun);
      updateRelativeOrbits(orbitGroup, relativeOrbitGroup, planets, sun);
    }

    setCameraMode('orbit');

    if (step.extragalacticId) {
      exitFocusMode(controls, true);
      flyToExtragalacticLandmark(step.extragalacticId, controls);
      return;
    }

    if (step.exoplanetHost) {
      const systems = await loadExoplanetSystems();
      const match = systems.find(
        (s) => s.host.toLowerCase() === step.exoplanetHost!.toLowerCase()
      );
      if (match) {
        focusExoplanetSystem(match, camera, controls);
        return;
      }
    }

    if (step.targetBody) {
      const low = step.targetBody.toLowerCase();
      if (low === 'sun') {
        focusOnObject(
          { mesh: sun, data: { name: 'Sun', radius: 4.65 } as CelestialBodyData, type: 'sun' },
          camera,
          controls
        );
        return;
      }
      for (const p of planets) {
        if (p.data.name.toLowerCase() === low) {
          if (step.enterSurfaceMode) {
            enterSurfaceModeForObject({ mesh: p.mesh, data: p.data, type: 'planet' });
          } else {
            focusOnObject({ mesh: p.mesh, data: p.data, type: 'planet' }, camera, controls);
            if (step.surfaceLatLon) {
              const { lat, lon, altMult } = step.surfaceLatLon;
              window.setTimeout(() => {
                flyToSurfaceLatLon(p.mesh, p.data.radius || 1, lat, lon, step.title, camera, controls, altMult ?? 1.5);
              }, 80);
            }
          }
          return;
        }
        for (const m of p.moons ?? []) {
          if (m.data.name.toLowerCase() === low) {
            if (step.enterSurfaceMode) {
              enterSurfaceModeForObject({ mesh: m.mesh, data: m.data, type: 'moon' });
            } else {
              focusOnObject({ mesh: m.mesh, data: m.data, type: 'moon' }, camera, controls);
              if (step.surfaceLatLon) {
                const { lat, lon, altMult } = step.surfaceLatLon;
                window.setTimeout(() => {
                  flyToSurfaceLatLon(m.mesh, m.data.radius || 0.27, lat, lon, step.title, camera, controls, altMult ?? 1.5);
                }, 80);
              }
            }
            return;
          }
        }
      }
    }
  }
}
