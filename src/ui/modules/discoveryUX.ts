/**
 * @file discoveryUX.ts
 * @description Unified Discovery UX & Contextual Ergonomics Layer for White Rabbit:
 *
 *  1. Floating Top-Center Quick Bar (#wr-quickbar):
 *     - Instant Global Command Palette (Ctrl/Cmd+K or '/') across planets, moons,
 *       Gaia DR4 binaries/black holes, 3D nebulae, 6,500+ galaxies, landmarks, and tours
 *     - "Surprise Me" curated cosmic jump with concise 1-sentence wonder banner
 *     - Cosmic Discovery Passport (24 curated milestones, persisted in localStorage)
 *  2. Focused-Object Context Action Bar (#wr-context-bar):
 *     - Contextual 1-click actions right above the Dock when any celestial body is focused
 *       (Cutaway, Land on Surface, Earth Atlas, Surface Labels, Object Info, Exit Focus)
 *  3. Self-Dismissing Welcome Discovery Strip (#wr-welcome-strip):
 *     - 4 curated 1-click highlights on first load that auto-dismiss on first interaction
 */
import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../../config';
import { resolveS2PlanetId } from '../../config/tilesetUrls';
import {
  getActiveBinaryStarOrbits,
  loadGaiaDr4Binaries,
} from '../../features/binaryStarOrbits';
import {
  CAMERA_MODE_CHANGE_EVENT,
  getCameraMode,
  setCameraMode,
} from '../../features/cameraNavigation';
import {
  clearActiveDeepSpaceTarget,
  DEEP_SPACE_FOCUS_EVENT,
  EXTRAGALACTIC_LANDMARKS,
  flyToExtragalacticLandmark,
  getActiveDeepSpaceTarget,
} from '../../features/extragalacticUniverse';
import {
  exitFocusMode,
  FOCUS_CHANGE_EVENT,
  focusOnObject,
  getFocusedObject,
} from '../../features/focusMode';
import { GALACTIC_DSO_3D_CATALOG } from '../../features/galactic/catalog';
import { flyToGalacticDso3D } from '../../features/galacticDeepSky3D';
import {
  getActiveGalaxyCloseup3D,
  loadNamedGalaxiesCatalog,
} from '../../features/galaxyCloseup3D';
import {
  hasCutawayForBody,
  isCutawayActiveForBody,
  setCutawayActiveForBody,
} from '../../features/planetaryCutaways';
import {
  isPlanetaryMeasureActive,
  MEASURE_STATE_EVENT,
  togglePlanetaryMeasureMode,
} from '../../features/planetaryMeasure';
import {
  hasSurfaceLabelsForBody,
  isSurfaceLabelsVisibleForBody,
  setSurfaceLabelsVisibleForBody,
} from '../../features/planetaryNomenclature';
import { getActiveTourState, startBuiltinTour } from '../../features/tourEngine';
import { BUILTIN_TOURS } from '../../features/tours/builtinTours';
import { getLocale, t } from '../../i18n';
import type { FocusableObject, OriginAwareControls, PlanetWrapper } from '../../types';
import { UX_ICONS } from '../dockIcons';
import { WINDOW_VISIBILITY_EVENT, windowManager } from '../WindowManager';
import { openEarthAtlasWindow } from './earthAtlasWindow';
import { getUIPreferences, UI_PREFS_CHANGE_EVENT } from './uiPreferences';

const PASSPORT_STORAGE_KEY = 'whiterabbit_passport_v1';

export type DiscoveryCategory = 'solar' | 'moons' | 'milkyWay' | 'universe';

export interface CosmicMilestone {
  id: string;
  label: string;
  category: DiscoveryCategory;
  wonder: string;
  action:
    | { kind: 'sun' }
    | { kind: 'body'; name: string }
    | { kind: 'dso'; id: string }
    | { kind: 'binary'; id: string }
    | { kind: 'extragalactic'; id: string }
    | { kind: 'namedGalaxy'; name: string }
    | { kind: 'cmb' };
}

export const COSMIC_MILESTONES: readonly CosmicMilestone[] = [
  // Solar System
  {
    id: 'sun',
    label: 'Sun & Solar Flares',
    category: 'solar',
    wonder: '5,500 °C boiling photosphere framed by magnetic plasma prominences and the K-corona.',
    action: { kind: 'sun' },
  },
  {
    id: 'mercury',
    label: 'Mercury',
    category: 'solar',
    wonder: 'Cratered innermost world with a colossal iron core spanning 85% of its radius.',
    action: { kind: 'body', name: 'Mercury' },
  },
  {
    id: 'venus',
    label: 'Venus',
    category: 'solar',
    wonder: 'Super-rotating sulfuric-acid cloud decks hiding a 462 °C volcanic greenhouse world.',
    action: { kind: 'body', name: 'Venus' },
  },
  {
    id: 'earth',
    label: 'Earth',
    category: 'solar',
    wonder: 'Our pale blue oasis with live weather clouds, oceans, and an interactive Earth Atlas.',
    action: { kind: 'body', name: 'Earth' },
  },
  {
    id: 'moon',
    label: 'The Moon',
    category: 'solar',
    wonder: 'High-resolution lunar highlands and maria — try landing on the surface!',
    action: { kind: 'body', name: 'Moon' },
  },
  {
    id: 'mars',
    label: 'Mars',
    category: 'solar',
    wonder: 'Red desert canyons of Valles Marineris and Olympus Mons beneath a dusty twilight limb.',
    action: { kind: 'body', name: 'Mars' },
  },
  {
    id: 'jupiter',
    label: 'Jupiter & Auroras',
    category: 'solar',
    wonder: 'Giant swirling cloud bands crowned by electric cyan-violet magnetic polar auroras.',
    action: { kind: 'body', name: 'Jupiter' },
  },
  {
    id: 'saturn',
    label: "Saturn's Rings",
    category: 'solar',
    wonder: 'Cassini-grade ringlets, sharp planet shadows, and glittering 3D orbiting ice boulders.',
    action: { kind: 'body', name: 'Saturn' },
  },
  {
    id: 'uranus',
    label: 'Uranus (98° Tilt)',
    category: 'solar',
    wonder: 'Ice giant rolling on its side with 13 razor-thin dark rings and a bright Epsilon ring.',
    action: { kind: 'body', name: 'Uranus' },
  },
  {
    id: 'pluto',
    label: "Pluto's Blue Haze",
    category: 'solar',
    wonder: 'Nitrogen-ice heart Tombaugh Regio wrapped in a backlit New Horizons electric-blue haze.',
    action: { kind: 'body', name: 'Pluto' },
  },

  // Active Moons
  {
    id: 'io',
    label: 'Io Volcanoes',
    category: 'moons',
    wonder: 'Most volcanically active world in the Solar System — glowing lava calderas on the nightside.',
    action: { kind: 'body', name: 'Io' },
  },
  {
    id: 'europa',
    label: 'Europa',
    category: 'moons',
    wonder: 'Fractured water-ice crust hiding a deep global saltwater ocean warmed by Jupiter.',
    action: { kind: 'body', name: 'Europa' },
  },
  {
    id: 'enceladus',
    label: 'Enceladus Geysers',
    category: 'moons',
    wonder: 'Cryovolcanic water-ice plumes erupting from Saturn moon south-polar Tiger Stripes.',
    action: { kind: 'body', name: 'Enceladus' },
  },
  {
    id: 'titan',
    label: "Titan's Haze",
    category: 'moons',
    wonder: 'Thick golden nitrogen-tholin atmosphere over liquid methane lakes and rivers.',
    action: { kind: 'body', name: 'Titan' },
  },
  {
    id: 'triton',
    label: 'Triton',
    category: 'moons',
    wonder: 'Captured Kuiper Belt world orbiting Neptune backwards beneath a thin nitrogen frost veil.',
    action: { kind: 'body', name: 'Triton' },
  },

  // Milky Way & Deep Sky
  {
    id: 'm42',
    label: 'Orion Nebula (M42)',
    category: 'milkyWay',
    wonder: 'Nearest massive star-forming nursery (1,344 ly) sculpted by young Trapezium stars.',
    action: { kind: 'dso', id: 'm42' },
  },
  {
    id: 'm1',
    label: 'Crab Nebula (M1)',
    category: 'milkyWay',
    wonder: 'Expanding supernova remnant from AD 1054 powered by a rapidly spinning neutron pulsar.',
    action: { kind: 'dso', id: 'm1' },
  },
  {
    id: 'sirius',
    label: 'Sirius A & B Binary',
    category: 'milkyWay',
    wonder: 'Brightest star in Earth sky locked in a 50-year dance with dense white dwarf Sirius B.',
    action: { kind: 'binary', id: 'sirius' },
  },
  {
    id: 'gaia_bh1',
    label: 'Gaia-BH1 Black Hole',
    category: 'milkyWay',
    wonder: 'Nearest known dormant stellar-mass black hole (1,560 ly), discovered by ESA Gaia.',
    action: { kind: 'binary', id: 'gaia_bh1' },
  },
  {
    id: 'sgr_a',
    label: 'Sagittarius A*',
    category: 'milkyWay',
    wonder: '4-million-solar-mass supermassive black hole at the heart of our Milky Way.',
    action: { kind: 'dso', id: 'sgr_a' },
  },

  // Extragalactic Universe
  {
    id: 'm31',
    label: 'Andromeda (M31)',
    category: 'universe',
    wonder: 'One trillion stars 2.54 million light-years away — our grand neighbor spiral galaxy.',
    action: { kind: 'extragalactic', id: 'm31' },
  },
  {
    id: 'ngc1300',
    label: 'NGC 1300 Barred Spiral',
    category: 'universe',
    wonder: 'Archetypal barred spiral galaxy (61 Mly) — zoom in close to fly through 14,000 3D stars!',
    action: { kind: 'namedGalaxy', name: 'NGC 1300' },
  },
  {
    id: 'shapley',
    label: 'Shapley Supercluster',
    category: 'universe',
    wonder: 'Colossal supercluster knot at 650 Mly anchored inside the 3D Cosmic Web.',
    action: { kind: 'extragalactic', id: 'shapley' },
  },
  {
    id: 'cmb_horizon',
    label: 'Planck CMB Horizon',
    category: 'universe',
    wonder: '46.3-billion-light-year observable edge — ancient microwave echo 380,000 yr after Big Bang.',
    action: { kind: 'cmb' },
  },
];

interface SearchEntry {
  id: string;
  name: string;
  sub: string;
  tag: string;
  searchKey: string;
  run: () => void;
}

export interface DiscoveryUXOptions {
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
  camera: THREE.Camera;
  controls: OriginAwareControls;
  syncTopLeftWindows: () => void;
}

const SOLID_LANDABLE_BODIES = new Set([
  'mercury',
  'venus',
  'earth',
  'moon',
  'mars',
  'phobos',
  'deimos',
  'ceres',
  'vesta',
  'io',
  'europa',
  'ganymede',
  'callisto',
  'titan',
  'enceladus',
  'mimas',
  'tethys',
  'dione',
  'rhea',
  'iapetus',
  'miranda',
  'ariel',
  'umbriel',
  'titania',
  'oberon',
  'triton',
  'pluto',
  'charon',
]);

export function loadUnlockedMilestones(): Set<string> {
  const out = new Set<string>();
  try {
    const raw = window.localStorage.getItem(PASSPORT_STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        for (const id of arr) {
          if (typeof id === 'string') out.add(id);
        }
      }
    }
  } catch {
    // ignore storage failures in private browsing / node tests
  }
  return out;
}

export function saveUnlockedMilestones(set: Set<string>): void {
  try {
    window.localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // ignore storage failures
  }
}

export function setupDiscoveryUX(opts: DiscoveryUXOptions): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (document.getElementById('wr-quickbar')) return;

  const { planets, sun, camera, controls, syncTopLeftWindows } = opts;
  const unlocked = loadUnlockedMilestones();
  let toastTimer: number | null = null;
  let surpriseQueue: CosmicMilestone[] = [];

  // --- Helper: focus Sun or any Planet/Moon cleanly ---
  const focusSun = () => {
    if (getCameraMode() === 'surface') setCameraMode('orbit');
    focusOnObject(
      { type: 'sun', mesh: sun, data: { name: 'Sun', radius: 4.65 } } as unknown as FocusableObject,
      camera,
      controls
    );
  };

  const focusBodyByName = (name: string): boolean => {
    if (getCameraMode() === 'surface') setCameraMode('orbit');
    const lower = name.toLowerCase();
    if (lower === 'sun') {
      focusSun();
      return true;
    }
    for (const p of planets) {
      if (p.data.name.toLowerCase() === lower) {
        focusOnObject({ type: 'planet', mesh: p.mesh, data: p.data }, camera, controls);
        return true;
      }
      if (p.moons) {
        for (const m of p.moons) {
          if (m.data.name.toLowerCase() === lower) {
            focusOnObject({ type: 'moon', mesh: m.mesh, data: m.data }, camera, controls);
            return true;
          }
        }
      }
    }
    return false;
  };

  const flyToCmbHorizon = () => {
    if (getCameraMode() === 'surface') setCameraMode('orbit');
    exitFocusMode(controls, true);
    config.showExtragalactic = true;
    config.showCmbHorizon = true;
    const distScene = ((28000 * 1_000_000) / 3.261563777) * PARSEC_TO_SCENE;
    const dir = new THREE.Vector3(0.18, 0.48, 0.86).normalize();
    const origin = new THREE.Vector3(0, 0, 0);
    controls.resetMomentum?.();
    controls.setVirtualTarget?.(origin);
    controls.syncGalacticPivot?.(origin);
    controls.setVirtualPosition?.(dir.multiplyScalar(distScene));
  };

  const flyToBinaryById = (id: string) => {
    if (getCameraMode() === 'surface') setCameraMode('orbit');
    void loadGaiaDr4Binaries().then((list) => {
      const lower = id.toLowerCase();
      const match = list.find(
        (b) =>
          b.id.toLowerCase() === lower ||
          b.name.toLowerCase().includes(lower) ||
          b.candidateId?.toLowerCase() === lower
      );
      const ctrl = getActiveBinaryStarOrbits();
      if (match && ctrl) {
        const target = ctrl.activateSystem(match);
        focusOnObject(target as FocusableObject, camera, controls);
      }
    });
  };

  const flyToNamedGalaxy = (name: string) => {
    if (getCameraMode() === 'surface') setCameraMode('orbit');
    exitFocusMode(controls, true);
    config.showExtragalactic = true;
    void loadNamedGalaxiesCatalog().then((list) => {
      const lower = name.toLowerCase();
      const match = list.find(
        (g) => g.name.toLowerCase() === lower || g.id.toLowerCase() === lower
      );
      if (match) {
        getActiveGalaxyCloseup3D()?.flyToNamedGalaxy(match, controls);
      }
    });
  };

  // --- Subtle Toast Banner ---
  const toastEl = document.createElement('div');
  toastEl.id = 'wr-discovery-toast';
  toastEl.className = 'wr-discovery-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);

  const showToast = (accent: string, text: string, durationMs = 4600) => {
    toastEl.innerHTML = `<span class="wr-toast-accent">${accent}</span><span class="wr-toast-text">${text}</span>`;
    toastEl.classList.add('visible');
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('visible');
      toastTimer = null;
    }, durationMs);
  };

  // --- Cosmic Discovery Passport State & Rendering ---
  const passportCountEl = document.createElement('span');
  passportCountEl.className = 'wr-qb-count';

  const passportPopover = document.createElement('div');
  passportPopover.id = 'wr-passport-popover';
  passportPopover.className = 'wr-passport-popover';
  passportPopover.setAttribute('role', 'dialog');
  passportPopover.setAttribute('aria-label', 'Cosmic Discovery Passport');
  document.body.appendChild(passportPopover);

  const syncPassportUI = () => {
    const total = COSMIC_MILESTONES.length;
    const count = unlocked.size;
    passportCountEl.textContent = `${count}/${total}`;
    const pct = Math.round((count / total) * 100);

    const groups: Array<{ cat: DiscoveryCategory; title: string }> = [
      { cat: 'solar', title: 'Solar System' },
      { cat: 'moons', title: 'Active Moons' },
      { cat: 'milkyWay', title: 'Milky Way & Deep Sky' },
      { cat: 'universe', title: 'Extragalactic Universe' },
    ];

    const sectionsHtml = groups
      .map((g) => {
        const items = COSMIC_MILESTONES.filter((m) => m.category === g.cat);
        const cards = items
          .map((m) => {
            const isUnlocked = unlocked.has(m.id);
            return `<button type="button" class="wr-passport-card${isUnlocked ? ' unlocked' : ''}" data-milestone-id="${m.id}" title="${m.wonder}"><span class="wr-passport-dot"></span><span class="wr-passport-name">${m.label}</span></button>`;
          })
          .join('');
        return `<div><div class="wr-passport-group-title">${g.title}</div><div class="wr-passport-grid">${cards}</div></div>`;
      })
      .join('');

    passportPopover.innerHTML = `
      <div class="wr-passport-header">
        <div class="wr-passport-title">${UX_ICONS.passport}<span>Cosmic Passport</span></div>
        <span class="wr-passport-progress">${count} / ${total} (${pct}%)</span>
      </div>
      <div class="wr-passport-bar-track"><div class="wr-passport-bar-fill" style="width:${pct}%"></div></div>
      <div class="wr-passport-list">${sectionsHtml}</div>
    `;

    passportPopover.querySelectorAll<HTMLButtonElement>('.wr-passport-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.milestoneId;
        const m = COSMIC_MILESTONES.find((x) => x.id === id);
        if (m) {
          closePassport();
          dismissWelcome();
          triggerMilestone(m, true);
        }
      });
    });
  };

  const unlockMilestone = (id: string, showUnlockToast = true) => {
    const m = COSMIC_MILESTONES.find((x) => x.id === id);
    if (!m) return;
    if (!unlocked.has(id)) {
      unlocked.add(id);
      saveUnlockedMilestones(unlocked);
      syncPassportUI();
      if (showUnlockToast) {
        showToast(`✦ Discovered (${unlocked.size}/${COSMIC_MILESTONES.length})`, `${m.label} — ${m.wonder}`, 5200);
      }
    }
  };

  const triggerMilestone = (m: CosmicMilestone, showWonderIfAlreadyUnlocked = false) => {
    const wasUnlocked = unlocked.has(m.id);
    switch (m.action.kind) {
      case 'sun':
        focusSun();
        break;
      case 'body':
        focusBodyByName(m.action.name);
        break;
      case 'dso':
        exitFocusMode(controls, true);
        flyToGalacticDso3D(m.action.id, controls);
        break;
      case 'binary':
        flyToBinaryById(m.action.id);
        break;
      case 'extragalactic':
        exitFocusMode(controls, true);
        flyToExtragalacticLandmark(m.action.id, controls);
        break;
      case 'namedGalaxy':
        flyToNamedGalaxy(m.action.name);
        break;
      case 'cmb':
        flyToCmbHorizon();
        break;
    }
    unlockMilestone(m.id, true);
    if (wasUnlocked && showWonderIfAlreadyUnlocked) {
      showToast(`✦ ${m.label}`, m.wonder, 4600);
    }
  };

  // --- 1. Floating Top-Center Quick Bar (#wr-quickbar) ---
  const quickbar = document.createElement('div');
  quickbar.id = 'wr-quickbar';
  quickbar.className = 'wr-quickbar';

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');
  const kbdHint = isMac ? '⌘K' : 'Ctrl K';

  const searchBtn = document.createElement('button');
  searchBtn.type = 'button';
  searchBtn.className = 'wr-qb-btn wr-qb-search';
  searchBtn.setAttribute('aria-label', 'Quick Search Cosmos');
  searchBtn.innerHTML = `${UX_ICONS.search}<span class="wr-qb-search-label">Search cosmos…</span><kbd class="wr-qb-kbd">${kbdHint}</kbd>`;

  const sep1 = document.createElement('div');
  sep1.className = 'wr-qb-sep';

  const surpriseBtn = document.createElement('button');
  surpriseBtn.type = 'button';
  surpriseBtn.className = 'wr-qb-btn wr-qb-surprise';
  surpriseBtn.title = 'Fly to a random cosmic wonder';
  surpriseBtn.innerHTML = `${UX_ICONS.sparkle}<span>Surprise Me</span>`;

  const sep2 = document.createElement('div');
  sep2.className = 'wr-qb-sep';

  const passportBtn = document.createElement('button');
  passportBtn.type = 'button';
  passportBtn.className = 'wr-qb-btn wr-qb-passport';
  passportBtn.title = 'Cosmic Discovery Passport';
  passportBtn.innerHTML = UX_ICONS.passport;
  passportBtn.appendChild(passportCountEl);

  quickbar.append(searchBtn, sep1, surpriseBtn, sep2, passportBtn);
  document.body.appendChild(quickbar);

  const closePassport = () => {
    passportPopover.classList.remove('open');
    passportBtn.classList.remove('active');
  };

  passportBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dismissWelcome();
    const open = passportPopover.classList.toggle('open');
    passportBtn.classList.toggle('active', open);
    if (open) syncPassportUI();
  });

  surpriseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closePassport();
    dismissWelcome();
    if (surpriseQueue.length === 0) {
      // Prefer undiscovered milestones first, then shuffle all
      const locked = COSMIC_MILESTONES.filter((m) => !unlocked.has(m.id));
      const pool = locked.length > 0 ? [...locked] : [...COSMIC_MILESTONES];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      surpriseQueue = pool;
    }
    const next = surpriseQueue.pop();
    if (next) triggerMilestone(next, true);
  });

  // --- 2. Instant Global Command Palette (Ctrl/Cmd+K or '/') ---
  const cmdBackdrop = document.createElement('div');
  cmdBackdrop.id = 'wr-cmd-palette';
  cmdBackdrop.className = 'wr-cmd-backdrop';
  cmdBackdrop.innerHTML = `
    <div class="wr-cmd-dialog" role="dialog" aria-label="Quick Search Cosmos">
      <div class="wr-cmd-input-row">
        ${UX_ICONS.search}
        <input type="text" class="wr-cmd-input" placeholder="Search planets, moons, stars, black holes, galaxies, tours…" autocomplete="off" spellcheck="false" />
        <kbd class="wr-qb-kbd">Esc</kbd>
      </div>
      <div class="wr-cmd-results"></div>
      <div class="wr-cmd-footer">
        <span>↑↓ Navigate · Enter Fly</span>
        <span class="wr-cmd-count"></span>
      </div>
    </div>
  `;
  document.body.appendChild(cmdBackdrop);

  const cmdInput = cmdBackdrop.querySelector<HTMLInputElement>('.wr-cmd-input')!;
  const cmdResults = cmdBackdrop.querySelector<HTMLDivElement>('.wr-cmd-results')!;
  const cmdCount = cmdBackdrop.querySelector<HTMLSpanElement>('.wr-cmd-count')!;

  let baseSearchEntries: SearchEntry[] = [];
  let lazyExtraEntries: SearchEntry[] = [];
  let lazyCatalogsLoaded = false;
  let currentMatches: SearchEntry[] = [];
  let selectedIdx = 0;

  const buildBaseSearchIndex = (): SearchEntry[] => {
    const list: SearchEntry[] = [];

    // Sun
    list.push({
      id: 'sun',
      name: 'Sun',
      sub: 'G2V Main Sequence Star · Photosphere, Corona & Flares',
      tag: 'Star',
      searchKey: 'sun sonne star corona flares sol',
      run: () => {
        focusSun();
        unlockMilestone('sun', true);
      },
    });

    // Planets, Dwarf Planets & Moons
    for (const p of planets) {
      const pName = p.data.name;
      const tag = p.data.type === 'dwarf' ? 'Dwarf Planet' : 'Planet';
      list.push({
        id: `body:${pName}`,
        name: pName,
        sub: p.data.category || tag,
        tag,
        searchKey: `${pName} ${p.data.category ?? ''}`.toLowerCase(),
        run: () => {
          focusBodyByName(pName);
          unlockMilestone(pName.toLowerCase(), true);
        },
      });
      if (p.moons) {
        for (const m of p.moons) {
          list.push({
            id: `moon:${m.data.name}`,
            name: m.data.name,
            sub: `Moon of ${pName}`,
            tag: 'Moon',
            searchKey: `${m.data.name} ${pName} moon`.toLowerCase(),
            run: () => {
              focusBodyByName(m.data.name);
              unlockMilestone(m.data.name.toLowerCase(), true);
            },
          });
        }
      }
    }

    // Galactic 3D DSOs (Nebulae, Clusters, Sgr A*)
    for (const dso of GALACTIC_DSO_3D_CATALOG) {
      const catTag = dso.catalogAliases[0] ?? dso.kind;
      list.push({
        id: `dso:${dso.id}`,
        name: dso.name,
        sub: `${catTag} · ${Math.round(dso.distLy).toLocaleString()} ly`,
        tag: 'Nebula / DSO',
        searchKey: `${dso.name} ${dso.catalogAliases.join(' ')} ${dso.id} nebula`.toLowerCase(),
        run: () => {
          exitFocusMode(controls, true);
          flyToGalacticDso3D(dso.id, controls);
          unlockMilestone(dso.id, true);
        },
      });
    }

    // Extragalactic Hero Landmarks & Planck CMB
    for (const lm of EXTRAGALACTIC_LANDMARKS) {
      const distStr =
        lm.distMly >= 1000
          ? `${(lm.distMly / 1000).toFixed(2)} Gly`
          : lm.distMly >= 1
            ? `${lm.distMly.toFixed(1)} Mly`
            : `${Math.round(lm.distMly * 1000)} kly`;
      list.push({
        id: `extra:${lm.id}`,
        name: lm.name,
        sub: `${distStr} · ${lm.summary.slice(0, 72)}`,
        tag: lm.kind === 'quasar' ? 'Quasar' : 'Galaxy',
        searchKey: `${lm.name} ${lm.id} ${lm.kind}`.toLowerCase(),
        run: () => {
          exitFocusMode(controls, true);
          flyToExtragalacticLandmark(lm.id, controls);
          unlockMilestone(lm.id, true);
        },
      });
    }

    list.push({
      id: 'cmb',
      name: 'Planck CMB Horizon',
      sub: '46.3 Gly Observable Universe Edge · Cosmic Microwave Background',
      tag: 'Cosmology',
      searchKey: 'planck cmb horizon cosmic microwave background observable universe urknall',
      run: () => {
        flyToCmbHorizon();
        unlockMilestone('cmb_horizon', true);
      },
    });

    // Built-in Tours
    for (const tour of BUILTIN_TOURS) {
      list.push({
        id: `tour:${tour.id}`,
        name: tour.title,
        sub: tour.subtitle,
        tag: 'Tour',
        searchKey: `${tour.title} ${tour.subtitle} tour`.toLowerCase(),
        run: () => {
          startBuiltinTour(tour.id);
        },
      });
    }

    return list;
  };

  const ensureLazyCatalogs = () => {
    if (lazyCatalogsLoaded) return;
    lazyCatalogsLoaded = true;
    void Promise.all([
      loadGaiaDr4Binaries().catch(() => [] as Awaited<ReturnType<typeof loadGaiaDr4Binaries>>),
      loadNamedGalaxiesCatalog().catch(
        () => [] as Awaited<ReturnType<typeof loadNamedGalaxiesCatalog>>
      ),
    ]).then(([binaries, namedGals]) => {
      const extras: SearchEntry[] = [];
      for (const b of binaries) {
        extras.push({
          id: `bin:${b.id}`,
          name: b.name,
          sub: `${b.kind === 'black_hole' ? 'Black Hole Binary' : 'Binary Star'} · ${Math.round(b.distPc * 3.26156).toLocaleString()} ly`,
          tag: b.kind === 'black_hole' ? 'Black Hole' : 'Binary',
          searchKey: `${b.name} ${b.id} ${b.candidateId ?? ''} ${b.kind}`.toLowerCase(),
          run: () => {
            const ctrl = getActiveBinaryStarOrbits();
            if (ctrl) {
              const target = ctrl.activateSystem(b);
              focusOnObject(target as FocusableObject, camera, controls);
              if (b.id === 'sirius' || b.id === 'gaia_bh1') unlockMilestone(b.id, true);
            }
          },
        });
      }
      for (const g of namedGals) {
        extras.push({
          id: `ngal:${g.id}`,
          name: g.name,
          sub: `${g.hubble} Galaxy · ${g.distMly.toFixed(1)} Mly`,
          tag: '3D Galaxy',
          searchKey: `${g.name} ${g.id} ${g.hubble}`.toLowerCase(),
          run: () => {
            exitFocusMode(controls, true);
            config.showExtragalactic = true;
            getActiveGalaxyCloseup3D()?.flyToNamedGalaxy(g, controls);
            if (g.id === 'ngc1300') unlockMilestone('ngc1300', true);
          },
        });
      }
      lazyExtraEntries = extras;
      if (cmdBackdrop.classList.contains('open')) {
        renderCmdResults(cmdInput.value);
      }
    });
  };

  const renderCmdResults = (query: string) => {
    if (baseSearchEntries.length === 0) {
      baseSearchEntries = buildBaseSearchIndex();
    }
    const q = query.trim().toLowerCase();
    const all = [...baseSearchEntries, ...lazyExtraEntries];

    let matches: SearchEntry[];
    if (!q) {
      // Curated showcase when search input is empty
      const featuredIds = [
        'sun',
        'body:Earth',
        'body:Saturn',
        'body:Jupiter',
        'moon:Enceladus',
        'body:Pluto',
        'dso:m42',
        'extra:m31',
        'cmb',
        'tour:powers_of_ten',
      ];
      matches = featuredIds
        .map((id) => baseSearchEntries.find((e) => e.id === id))
        .filter((e): e is SearchEntry => Boolean(e));
    } else {
      const useI18n = getLocale() !== 'en';
      const exact: SearchEntry[] = [];
      const starts: SearchEntry[] = [];
      const contains: SearchEntry[] = [];
      for (const e of all) {
        const nameLow = e.name.toLowerCase();
        const locNameLow = useI18n ? t(e.name).toLowerCase() : nameLow;
        if (nameLow === q || locNameLow === q) {
          exact.push(e);
          if (exact.length >= 18) break;
        } else if (nameLow.startsWith(q) || locNameLow.startsWith(q)) {
          if (starts.length < 18) starts.push(e);
        } else if (
          contains.length < 18 &&
          (e.searchKey.includes(q) ||
            (useI18n &&
              (locNameLow.includes(q) ||
                t(e.sub).toLowerCase().includes(q) ||
                t(e.tag).toLowerCase().includes(q))))
        ) {
          contains.push(e);
        }
      }
      matches = [...exact, ...starts, ...contains].slice(0, 18);
    }

    currentMatches = matches;
    selectedIdx = Math.min(selectedIdx, Math.max(0, matches.length - 1));
    cmdCount.textContent = `${all.length.toLocaleString()} destinations`;

    if (matches.length === 0) {
      cmdResults.innerHTML = `<div class="wr-cmd-empty">No matching celestial object found.</div>`;
      return;
    }

    cmdResults.innerHTML = matches
      .map(
        (m, idx) =>
          `<button type="button" class="wr-cmd-item${idx === selectedIdx ? ' selected' : ''}" data-idx="${idx}">
            <span class="wr-cmd-item-main">
              <span class="wr-cmd-item-name">${m.name}</span>
              <span class="wr-cmd-item-sub">${m.sub}</span>
            </span>
            <span class="wr-cmd-item-tag">${m.tag}</span>
          </button>`
      )
      .join('');

    cmdResults.querySelectorAll<HTMLButtonElement>('.wr-cmd-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const item = currentMatches[idx];
        if (item) {
          closeCmdPalette();
          dismissWelcome();
          item.run();
        }
      });
    });
  };

  const openCmdPalette = () => {
    closePassport();
    dismissWelcome();
    ensureLazyCatalogs();
    cmdBackdrop.classList.add('open');
    cmdInput.value = '';
    selectedIdx = 0;
    renderCmdResults('');
    requestAnimationFrame(() => cmdInput.focus());
  };

  const closeCmdPalette = () => {
    cmdBackdrop.classList.remove('open');
  };

  searchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openCmdPalette();
  });

  cmdBackdrop.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) closeCmdPalette();
  });

  cmdInput.addEventListener('input', () => {
    selectedIdx = 0;
    renderCmdResults(cmdInput.value);
  });

  cmdInput.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeCmdPalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (currentMatches.length > 0) {
        selectedIdx = (selectedIdx + 1) % currentMatches.length;
        renderCmdResults(cmdInput.value);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (currentMatches.length > 0) {
        selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length;
        renderCmdResults(cmdInput.value);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = currentMatches[selectedIdx];
      if (chosen) {
        closeCmdPalette();
        chosen.run();
      }
    }
  });

  // Global Ctrl/Cmd+K & '/' shortcuts
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop.classList.contains('open')) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      openCmdPalette();
    }
  });

  // Close passport when clicking outside
  document.addEventListener('click', (e) => {
    if (
      passportPopover.classList.contains('open') &&
      !passportPopover.contains(e.target as Node) &&
      !passportBtn.contains(e.target as Node)
    ) {
      closePassport();
    }
  });

  // --- 3. Self-Dismissing Welcome Discovery Chips (#wr-welcome-strip) ---
  const welcomeStrip = document.createElement('div');
  welcomeStrip.id = 'wr-welcome-strip';
  welcomeStrip.className = 'wr-welcome-strip';
  welcomeStrip.innerHTML = `
    <span class="wr-welcome-label">Explore</span>
    <button type="button" class="wr-welcome-chip" data-w="sun">${UX_ICONS.sun}<span>Sun Flares</span></button>
    <button type="button" class="wr-welcome-chip" data-w="saturn">${UX_ICONS.saturn}<span>Saturn's Rings</span></button>
    <button type="button" class="wr-welcome-chip" data-w="earth_land">${UX_ICONS.surface}<span>Land on Earth</span></button>
    <button type="button" class="wr-welcome-chip" data-w="tour">${UX_ICONS.tour}<span>Powers of Ten</span></button>
    <button type="button" class="wr-welcome-close" aria-label="Dismiss">${UX_ICONS.exit}</button>
  `;
  document.body.appendChild(welcomeStrip);

  let welcomeDismissed = false;
  const dismissWelcome = () => {
    if (welcomeDismissed) return;
    welcomeDismissed = true;
    welcomeStrip.classList.add('hidden');
  };

  welcomeStrip.querySelector('.wr-welcome-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    dismissWelcome();
  });

  welcomeStrip.querySelectorAll<HTMLButtonElement>('.wr-welcome-chip').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissWelcome();
      const action = btn.dataset.w;
      if (action === 'sun') {
        const m = COSMIC_MILESTONES.find((x) => x.id === 'sun');
        if (m) triggerMilestone(m, true);
      } else if (action === 'saturn') {
        const m = COSMIC_MILESTONES.find((x) => x.id === 'saturn');
        if (m) triggerMilestone(m, true);
      } else if (action === 'earth_land') {
        focusBodyByName('Earth');
        unlockMilestone('earth', false);
        window.setTimeout(() => setCameraMode('surface'), 450);
      } else if (action === 'tour') {
        startBuiltinTour('powers_of_ten');
      }
    });
  });

  // Auto-dismiss welcome chips as soon as user opens any Dock window or interacts with the canvas
  window.addEventListener(WINDOW_VISIBILITY_EVENT, (ev: Event) => {
    const d = (ev as CustomEvent<{ visible?: boolean }>).detail;
    if (d?.visible) dismissWelcome();
  });

  let pointerDownOnCanvas = false;
  window.addEventListener(
    'pointerdown',
    (e) => {
      pointerDownOnCanvas = (e.target as HTMLElement | null)?.tagName === 'CANVAS';
    },
    { passive: true }
  );
  window.addEventListener(
    'pointermove',
    (e) => {
      if (pointerDownOnCanvas && e.buttons > 0) dismissWelcome();
    },
    { passive: true }
  );
  window.addEventListener(
    'wheel',
    (e) => {
      if ((e.target as HTMLElement | null)?.tagName === 'CANVAS') dismissWelcome();
    },
    { passive: true }
  );

  // --- 4. Focused-Object Context Action Bar (#wr-context-bar) ---
  const contextBar = document.createElement('div');
  contextBar.id = 'wr-context-bar';
  contextBar.className = 'wr-context-bar';
  contextBar.setAttribute('role', 'toolbar');
  contextBar.setAttribute('aria-label', 'Focused Body Actions');
  document.body.appendChild(contextBar);

  const syncContextBar = () => {
    const focused = getFocusedObject();
    const deepTarget = focused ? null : getActiveDeepSpaceTarget();
    const camMode = getCameraMode();
    const tourActive = getActiveTourState().active;

    if (!getUIPreferences().showContextBar || (!focused && !deepTarget) || camMode === 'surface' || tourActive) {
      contextBar.classList.remove('visible');
      return;
    }

    dismissWelcome();

    // Deep-Space / Extragalactic Galaxy Context Action Bar
    if (deepTarget) {
      const safeName = deepTarget.name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const distLabel =
        deepTarget.distMly >= 1000
          ? `${(deepTarget.distMly / 1000).toFixed(1)} Gly`
          : deepTarget.distMly >= 1
            ? `${deepTarget.distMly.toFixed(1)} Mly`
            : deepTarget.distMly >= 0.01
              ? `${Math.round(deepTarget.distMly * 1000)}k ly`
              : `${Math.round(deepTarget.distMly * 1_000_000).toLocaleString('en-US')} ly`;
      const btns: string[] = [];
      if (deepTarget.refocus) {
        btns.push(
          `<button type="button" class="wr-ctx-btn" data-ctx="refocus">${UX_ICONS.sparkle}<span>Fly To</span></button>`
        );
      }
      btns.push(
        `<button type="button" class="wr-ctx-btn" data-ctx="info">${UX_ICONS.info}<span>Info</span></button>`
      );
      btns.push(
        `<button type="button" class="wr-ctx-btn" data-ctx="home">${UX_ICONS.sun}<span>Home</span></button>`
      );
      btns.push(
        `<button type="button" class="wr-ctx-btn wr-ctx-exit" data-ctx="exit" title="Clear Target (Esc)" aria-label="Clear Target">${UX_ICONS.exit}</button>`
      );
      contextBar.innerHTML = `<span class="wr-ctx-title">${safeName} · ${distLabel}</span><span class="wr-ctx-sep"></span>${btns.join('')}`;
      contextBar.classList.add('visible');

      contextBar.querySelectorAll<HTMLButtonElement>('.wr-ctx-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const act = btn.dataset.ctx;
          if (act === 'refocus') {
            deepTarget.refocus?.();
          } else if (act === 'info') {
            windowManager.toggleWindow('object-info');
            syncTopLeftWindows();
          } else if (act === 'home') {
            clearActiveDeepSpaceTarget();
            focusSun();
          } else if (act === 'exit') {
            clearActiveDeepSpaceTarget();
          }
        });
      });
      return;
    }

    if (!focused) {
      contextBar.classList.remove('visible');
      return;
    }

    const bodyName =
      focused.data && 'name' in focused.data && typeof focused.data.name === 'string'
        ? focused.data.name
        : '';
    if (!bodyName) {
      contextBar.classList.remove('visible');
      return;
    }

    // Automatically record Passport discovery when user focuses any milestone body!
    unlockMilestone(bodyName.toLowerCase(), true);

    const lower = bodyName.toLowerCase();
    const canCutaway = hasCutawayForBody(bodyName);
    const cutawayActive = canCutaway && isCutawayActiveForBody(bodyName);
    const canLand = SOLID_LANDABLE_BODIES.has(lower) || Boolean(resolveS2PlanetId(bodyName));
    const isEarth = lower === 'earth';
    const hasLabels = hasSurfaceLabelsForBody(bodyName);
    const labelsActive = hasLabels && isSurfaceLabelsVisibleForBody(bodyName);

    const buttons: string[] = [];
    if (canCutaway) {
      buttons.push(
        `<button type="button" class="wr-ctx-btn${cutawayActive ? ' active' : ''}" data-ctx="cutaway">${UX_ICONS.cutaway}<span>Cutaway</span></button>`
      );
    }
    if (canLand) {
      buttons.push(
        `<button type="button" class="wr-ctx-btn" data-ctx="land">${UX_ICONS.surface}<span>Surface</span></button>`
      );
    }
    if (isEarth) {
      buttons.push(
        `<button type="button" class="wr-ctx-btn" data-ctx="atlas">${UX_ICONS.atlas}<span>Earth Atlas</span></button>`
      );
    }
    if (hasLabels) {
      buttons.push(
        `<button type="button" class="wr-ctx-btn${labelsActive ? ' active' : ''}" data-ctx="labels">${UX_ICONS.labels}<span>Labels</span></button>`
      );
    }
    const measureActive = isPlanetaryMeasureActive();
    buttons.push(
      `<button type="button" class="wr-ctx-btn${measureActive ? ' active' : ''}" data-ctx="measure">${UX_ICONS.measure}<span>Measure</span></button>`
    );
    buttons.push(
      `<button type="button" class="wr-ctx-btn" data-ctx="info">${UX_ICONS.info}<span>Info</span></button>`
    );
    buttons.push(
      `<button type="button" class="wr-ctx-btn wr-ctx-exit" data-ctx="exit" title="Exit Focus (Esc)" aria-label="Exit Focus">${UX_ICONS.exit}</button>`
    );

    contextBar.innerHTML = `<span class="wr-ctx-title">${bodyName}</span><span class="wr-ctx-sep"></span>${buttons.join('')}`;
    contextBar.classList.add('visible');

    contextBar.querySelectorAll<HTMLButtonElement>('.wr-ctx-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = btn.dataset.ctx;
        if (act === 'cutaway') {
          setCutawayActiveForBody(bodyName, !isCutawayActiveForBody(bodyName));
          syncContextBar();
        } else if (act === 'land') {
          setCameraMode('surface');
        } else if (act === 'atlas') {
          openEarthAtlasWindow();
        } else if (act === 'labels') {
          setSurfaceLabelsVisibleForBody(bodyName, !isSurfaceLabelsVisibleForBody(bodyName));
          syncContextBar();
        } else if (act === 'measure') {
          togglePlanetaryMeasureMode();
          syncContextBar();
        } else if (act === 'info') {
          windowManager.toggleWindow('object-info');
          syncTopLeftWindows();
        } else if (act === 'exit') {
          exitFocusMode(controls, false);
        }
      });
    });
  };

  const syncDiscoveryPrefs = () => {
    const prefs = getUIPreferences();
    quickbar.style.display = prefs.showQuickbar ? '' : 'none';
    document.body.classList.toggle('quickbar-open', prefs.showQuickbar);
    if (!prefs.showQuickbar) {
      closePassport();
    }
    if (!prefs.showWelcomeChips) {
      welcomeStrip.classList.add('hidden');
    } else if (!welcomeDismissed && !getFocusedObject()) {
      welcomeStrip.classList.remove('hidden');
    }
    syncContextBar();
  };

  window.addEventListener(UI_PREFS_CHANGE_EVENT, syncDiscoveryPrefs);
  window.addEventListener(FOCUS_CHANGE_EVENT, syncContextBar);
  window.addEventListener(DEEP_SPACE_FOCUS_EVENT, syncContextBar);
  window.addEventListener(CAMERA_MODE_CHANGE_EVENT, syncContextBar);
  window.addEventListener(MEASURE_STATE_EVENT, syncContextBar);
  window.addEventListener('whiterabbit:display-sync', syncContextBar);

  syncPassportUI();
  syncDiscoveryPrefs();
}
