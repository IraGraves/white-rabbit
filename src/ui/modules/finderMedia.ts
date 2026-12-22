/**
 * @file finderMedia.ts
 * @description Fetches & caches real astronomical photographs + concise summaries from
 * Wikipedia's public CORS-enabled REST API (`/api/rest_v1/page/summary/`), paired with
 * instant zero-latency local visual fallbacks (shaded local planet textures & Planck spectral star plates).
 */

import { getLocale, type LocaleCode } from '../../i18n';

export interface WikiMediaResult {
  imageUrl: string | null;
  extract: string | null;
  pageUrl: string | null;
  title: string | null;
}

const mediaCache = new Map<string, WikiMediaResult>();
const inFlight = new Map<string, Promise<WikiMediaResult>>();

const WIKI_OVERRIDES: Record<string, string> = {
  Sun: 'Sun',
  Mercury: 'Mercury (planet)',
  Venus: 'Venus',
  Earth: 'Earth',
  Mars: 'Mars',
  Jupiter: 'Jupiter',
  Saturn: 'Saturn',
  Uranus: 'Uranus',
  Neptune: 'Neptune',
  Pluto: 'Pluto',
  Ceres: 'Ceres (dwarf planet)',
  Eris: 'Eris (dwarf planet)',
  Haumea: 'Haumea',
  Makemake: 'Makemake',
  Sedna: '90377 Sedna',
  Quaoar: '50000 Quaoar',
  Gonggong: '225088 Gonggong',
  Orcus: '90482 Orcus',
  Chariklo: '10199 Chariklo',
  Arrokoth: '486958 Arrokoth',
  'Planet Nine': 'Planet Nine',
  Styx: 'Styx (moon)',
  Nix: 'Nix (moon)',
  Kerberos: 'Kerberos (moon)',
  Hydra: 'Hydra (moon)',
  'Hiʻiaka': 'Hiʻiaka (moon)',
  Namaka: 'Namaka (moon)',
  Dysnomia: 'Dysnomia (moon)',
  'MK 2': 'S/2015 (136472) 1',
  Weywot: 'Weywot',
  Vanth: 'Vanth (moon)',
  Xiangliu: 'Xiangliu (moon)',
  Moon: 'Moon',
  'Tesla Roadster': "Elon Musk's Tesla Roadster",
  '67P/Churyumov–Gerasimenko': '67P/Churyumov–Gerasimenko',
  '67P/Churyumov-Gerasimenko': '67P/Churyumov–Gerasimenko',
  "Halley's Comet": "Halley's Comet",
  '1P/Halley': "Halley's Comet",
  'Comet Hale–Bopp': 'Comet Hale–Bopp',
  'C/1995 O1 (Hale-Bopp)': 'Comet Hale–Bopp',
  'Comet NEOWISE': 'Comet NEOWISE',
  'C/2020 F3 (NEOWISE)': 'Comet NEOWISE',
  'C/2023 A3 (Tsuchinshan–ATLAS)': 'C/2023 A3 (Tsuchinshan–ATLAS)',
  'C/2023 A3 (Tsuchinshan-ATLAS)': 'C/2023 A3 (Tsuchinshan–ATLAS)',
  'Comet Shoemaker–Levy 9': 'Comet Shoemaker–Levy 9',
  'D/1993 F2 (Shoemaker-Levy 9)': 'Comet Shoemaker–Levy 9',
  '101955 Bennu': '101955 Bennu',
  '162173 Ryugu': '162173 Ryugu',
  '16 Psyche': '16 Psyche',
  '65803 Didymos': '65803 Didymos',
  '65803 Didymos & Dimorphos': '65803 Didymos',
  '243 Ida': '243 Ida',
  '243 Ida & Dactyl': '243 Ida',
  '25143 Itokawa': '25143 Itokawa',
  '433 Eros': '433 Eros',
  '99942 Apophis': '99942 Apophis',
  'ʻOumuamua': 'ʻOumuamua',
  '1I/ʻOumuamua': 'ʻOumuamua',
  '2I/Borisov': '2I/Borisov',
  'Sgr A*': 'Sagittarius A*',
  'Sagittarius A* (Galactic Center)': 'Sagittarius A*',
  'Cygnus X-1 (Black Hole Binary)': 'Cygnus X-1',
  'Gaia BH1 (Nearest Black Hole)': 'Gaia BH1',
  'Gaia BH3 (33 M☉ Black Hole)': 'Gaia BH3',
  'V404 Cygni (Microquasar)': 'V404 Cygni',
  'Crab Pulsar (PSR B0531+21)': 'Crab Pulsar',
  'Vela Pulsar (PSR B0833-45)': 'Vela Pulsar',
  'SGR 1806-20 (Magnetar)': 'SGR 1806-20',
  'Alpha Centauri A/B + Proxima': 'Alpha Centauri',
  'Sirius A + Sirius B (White Dwarf)': 'Sirius',
  'Eta Carinae (Homunculus Nebula)': 'Eta Carinae',
  'WR 104 (Wolf-Rayet Pinwheel)': 'WR 104',
  'Stephenson 2-18 (Red Hypergiant)': 'Stephenson 2-18',
  'UY Scuti (Red Supergiant)': 'UY Scuti',
  'Barnard 33 — Horsehead Nebula': 'Horsehead Nebula',
  'NGC 2237 — Rosette Nebula': 'Rosette Nebula',
  'NGC 6992 — Veil Nebula (Cygnus Loop)': 'Veil Nebula',
  "NGC 6543 — Cat's Eye Nebula": "Cat's Eye Nebula",
  '30 Doradus — Tarantula Nebula (LMC)': 'Tarantula Nebula',
  'Laniakea Supercluster': 'Laniakea Supercluster',
  '3C 273 (Nearest Bright Quasar)': '3C 273',
  'TON 618 (Hyperluminous Quasar)': 'TON 618',
  LMC: 'Large Magellanic Cloud',
  SMC: 'Small Magellanic Cloud',
  'NGC 5139': 'Omega Centauri',
  'ω Centauri (NGC 5139)': 'Omega Centauri',
  'M13 Hercules Cluster': 'Messier 13',
  'M13 — Great Hercules Cluster': 'Messier 13',
  'Andromeda Galaxy (M31)': 'Andromeda Galaxy',
  'Triangulum Galaxy (M33)': 'Triangulum Galaxy',
  "Bode's Galaxy (M81)": 'Messier 81',
  'Cigar Galaxy (M82)': 'Messier 82',
  'Centaurus A (NGC 5128)': 'Centaurus A',
  'Sculptor Galaxy (NGC 253)': 'Sculptor Galaxy',
  'Pinwheel Galaxy (M101)': 'Pinwheel Galaxy',
  'Whirlpool Galaxy (M51)': 'Whirlpool Galaxy',
  'Sombrero Galaxy (M104)': 'Sombrero Galaxy',
  'Virgo A (M87)': 'Messier 87',
  'Coma Cluster (Abell 1656)': 'Coma Cluster',
  'Great Attractor / Norma Cluster': 'Great Attractor',
  'Michael Collins': 'Michael Collins (astronaut)',
  'John Young': 'John Young (astronaut)',
  'Ronald Evans': 'Ronald Evans (astronaut)',
  'Bill Anders': 'William Anders',
  'Kathryn Sullivan': 'Kathryn D. Sullivan',
  'Victor Glover': 'Victor J. Glover',
  'Eugene Cernan': 'Gene Cernan',
  'NGC 7293 — Helix Nebula': 'Helix Nebula',
  'NGC 3372 — Carina Nebula': 'Carina Nebula',
  'Double Cluster (h & χ Persei)': 'Double Cluster',
  'Starbase (Boca Chica)': 'SpaceX Starbase',
  'Guiana Space Centre (Kourou)': 'Guiana Space Centre',
  'Goldstone (DSN)': 'Goldstone Deep Space Communications Complex',
  'Madrid (DSN)': 'Madrid Deep Space Communications Complex',
  'Canberra (DSN)': 'Canberra Deep Space Communication Complex',
  'Apollo 11 (Tranquility Base)': 'Apollo 11',
  'Apollo 17 (Taurus-Littrow)': 'Apollo 17',
  'Perseverance Rover (Jezero Crater)': 'Perseverance (rover)',
  'Ingenuity Helicopter (Jezero Crater)': 'Ingenuity (helicopter)',
  'Viking 1 Lander (Chryse Planitia)': 'Viking 1',
  'International Space Station (ISS)': 'International Space Station',
  'James Webb Space Telescope (JWST)': 'James Webb Space Telescope',
  'Tiangong Space Station (CSS)': 'Tiangong space station',
  'DSCOVR (Deep Space Climate Observatory)': 'Deep Space Climate Observatory',
  'MESSENGER (Mercury Orbiter)': 'MESSENGER',
  'Magellan (Venus Radar Mapper)': 'Magellan (spacecraft)',
  'Lunar Reconnaissance Orbiter (LRO)': 'Lunar Reconnaissance Orbiter',
  'Mars Reconnaissance Orbiter (MRO)': 'Mars Reconnaissance Orbiter',
  Pollux: 'Pollux (star)',
  Castor: 'Castor (star)',
  Atlas: 'Atlas (star)',
  Electra: 'Electra (star)',
  Maia: 'Maia (star)',
  Merope: 'Merope (star)',
  Taygeta: 'Taygeta (star)',
  Mimosa: 'Beta Crucis',
  Hadar: 'Beta Centauri',
  Polaris: 'Polaris',
  Rigel: 'Rigel',
  Sirius: 'Sirius',
  Vega: 'Vega',
  Betelgeuse: 'Betelgeuse',
  Antares: 'Antares',
  Arcturus: 'Arcturus',
  Capella: 'Capella',
  Aldebaran: 'Aldebaran',
  Spica: 'Spica',
  Altair: 'Altair',
  Deneb: 'Deneb',
  Fomalhaut: 'Fomalhaut',
  Procyon: 'Procyon',
  Regulus: 'Regulus',
  'Alpha Centauri': 'Alpha Centauri',
  'Proxima Centauri': 'Proxima Centauri',
  "Barnard's Star": "Barnard's Star",
};

// Local lowres WebP textures available in public/assets/textures/lowres/
const LOCAL_TEXTURE_MAP: Record<string, string> = {
  sun: 'sun.webp',
  mercury: 'mercury.webp',
  venus: 'venus.webp',
  earth: 'earth.webp',
  mars: 'mars.webp',
  jupiter: 'jupiter.webp',
  saturn: 'saturn.webp',
  uranus: 'uranus.webp',
  neptune: 'neptune.webp',
  pluto: 'pluto.webp',
  charon: 'charon.webp',
  ceres: 'ceres.webp',
  vesta: 'vesta.webp',
  eris: 'eris.webp',
  haumea: 'haumea.webp',
  makemake: 'makemake.webp',
  moon: 'moon.webp',
  io: 'io.webp',
  europa: 'europa.webp',
  ganymede: 'ganymede.webp',
  callisto: 'callisto.webp',
  titan: 'titan.webp',
  enceladus: 'enceladus.webp',
  rhea: 'rhea.webp',
  dione: 'dione.webp',
  tethys: 'tethys.webp',
  mimas: 'mimas.webp',
  iapetus: 'iapetus.webp',
  phoebe: 'phoebe.webp',
  ariel: 'ariel.webp',
  umbriel: 'umbriel.webp',
  titania: 'titania.webp',
  oberon: 'oberon.webp',
  puck: 'puck.webp',
  triton: 'triton.webp',
  proteus: 'proteus.webp',
  larissa: 'larissa.webp',
  phobos: 'phobos.webp',
  amalthea: 'amalthea.webp',
};

/**
 * Returns local texture URL for a solar system body if available.
 */
export function getLocalTextureUrl(bodyName: string): string | null {
  const file = LOCAL_TEXTURE_MAP[bodyName.toLowerCase()];
  if (!file) return null;
  return `${import.meta.env.BASE_URL}assets/textures/lowres/${file}`;
}

/**
 * Maps a spectral class string (e.g. "B8Ia", "G2V", "M1-2Ia") to a realistic Planck star color.
 */
export function getSpectralColor(spectralType?: string): string {
  const ch = (spectralType || '').trim().toUpperCase()[0];
  switch (ch) {
    case 'O':
      return '#8bb4ff';
    case 'B':
      return '#a9c8ff';
    case 'A':
      return '#dceaff';
    case 'F':
      return '#fff5e4';
    case 'G':
      return '#ffe29a';
    case 'K':
      return '#ffb469';
    case 'M':
      return '#ff7948';
    case 'C':
    case 'S':
      return '#ff6438';
    default:
      return '#d6e6ff';
  }
}

/**
 * Maps a Deep-Sky Object type string to a subtle accent color.
 */
export function getDsoAccentColor(dsoType?: string): string {
  const t = (dsoType || '').toLowerCase();
  if (t.includes('galaxy')) return '#8fc4ff';
  if (t.includes('planetary')) return '#4ef2d8';
  if (t.includes('nebula') || t.includes('supernova') || t.includes('h ii')) return '#ff79b0';
  if (t.includes('globular')) return '#ffd68a';
  if (t.includes('cluster')) return '#9cd4ff';
  if (t.includes('black hole')) return '#ffbb55';
  return '#79c6ff';
}

/**
 * Resolves the best English Wikipedia article title for a celestial object.
 * Returns null for unnamed catalog-only stars (HIP/HD/HR) that rarely have Wikipedia articles.
 */
export function resolveWikiTitle(
  kind: 'sun' | 'planet' | 'dwarf' | 'moon' | 'star' | 'dso',
  name: string,
  catalogId?: string
): { primary: string; fallback?: string } | null {
  if (catalogId && WIKI_OVERRIDES[catalogId]) {
    return { primary: WIKI_OVERRIDES[catalogId] };
  }
  if (WIKI_OVERRIDES[name]) {
    return { primary: WIKI_OVERRIDES[name] };
  }

  if (kind === 'dso') {
    const id = catalogId || name;
    const mMatch = /^M(\d{1,3})$/i.exec(id.trim());
    if (mMatch) {
      return { primary: `Messier ${mMatch[1]}` };
    }
    // Preserve explicit Wikipedia disambiguation titles like "Galileo (satellite navigation)" or "Michael Collins (astronaut)"
    if (
      /\((?:astronaut|cosmonaut|satellite|satellite navigation|planet|dwarf planet|moon|star|spacecraft|rover|helicopter)\)$/i.test(
        name.trim()
      )
    ) {
      return { primary: name.trim() };
    }
    // Strip trailing catalog/location parenthetical like "Andromeda Galaxy (M31)" or "M42 — Orion Nebula"
    const dashParts = name.split(/\s+—\s+/);
    if (dashParts.length > 1) {
      return { primary: dashParts[1].trim(), fallback: dashParts[0].trim() };
    }
    const stripped = name.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (stripped && stripped !== name) {
      return { primary: stripped, fallback: name };
    }
    return { primary: name };
  }

  if (kind === 'moon') {
    return { primary: `${name} (moon)`, fallback: name };
  }

  if (kind === 'dwarf') {
    return { primary: `${name} (dwarf planet)`, fallback: name };
  }

  if (kind === 'planet') {
    return { primary: name, fallback: `${name} (planet)` };
  }

  if (kind === 'star') {
    // Skip Wikipedia fetch for raw catalog numbers like "HIP 12345" or "HD 45678"
    if (/^(HIP|HD|HR|TYC|GAIA)\s*\d+/i.test(name.trim())) {
      return null;
    }
    return { primary: name, fallback: `${name} (star)` };
  }

  return { primary: name };
}

async function fetchSummaryOnce(
  title: string,
  lang: LocaleCode = 'en'
): Promise<{
  result: WikiMediaResult | null;
  isDisambiguation: boolean;
}> {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return { result: null, isDisambiguation: false };
    const data = (await res.json()) as {
      type?: string;
      title?: string;
      extract?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
      content_urls?: { desktop?: { page?: string } };
    };
    if (data.type === 'disambiguation') {
      return { result: null, isDisambiguation: true };
    }
    // Use Wikimedia's exact pre-bucketed thumbnail URL verbatim (arbitrary px rewrites return 400/ORB)
    const imageUrl = data.thumbnail?.source ?? null;
    const extract = data.extract ? trimSummary(data.extract, lang === 'zh' || lang === 'ja' ? 180 : 420) : null;
    return {
      result: {
        imageUrl,
        extract,
        pageUrl: data.content_urls?.desktop?.page ?? null,
        title: data.title ?? title,
      },
      isDisambiguation: false,
    };
  } catch {
    return { result: null, isDisambiguation: false };
  }
}

async function resolveLocalizedWikiTitle(enTitle: string, lang: LocaleCode): Promise<string | null> {
  if (lang === 'en') return enTitle;
  try {
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(enTitle)}` +
      `&prop=langlinks&lllang=${encodeURIComponent(lang)}&redirects=1&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: { pages?: Record<string, { langlinks?: Array<{ '*'?: string }> }> };
    };
    const pages = data.query?.pages;
    if (!pages) return null;
    for (const page of Object.values(pages)) {
      const target = page.langlinks?.[0]?.['*'];
      if (target) return target;
    }
  } catch {
    // ignore network errors
  }
  return null;
}

function trimSummary(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  // Prefer ending cleanly at the last complete sentence boundary within maxChars (Latin or CJK 。)
  const slice = clean.slice(0, maxChars);
  const lastPeriod = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('。'));
  if (lastPeriod >= Math.min(60, Math.floor(maxChars * 0.3))) {
    return slice.slice(0, lastPeriod + 1);
  }
  // If the first sentence extends slightly beyond maxChars, keep the full sentence instead of cutting mid-sentence
  const firstLatin = clean.indexOf('. ');
  const firstCjk = clean.indexOf('。');
  const firstPeriod =
    firstLatin > 0 && firstCjk > 0
      ? Math.min(firstLatin, firstCjk)
      : Math.max(firstLatin, firstCjk);
  if (firstPeriod > 0 && firstPeriod <= maxChars + 140) {
    return clean.slice(0, firstPeriod + 1);
  }
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).replace(/[.,;:\s]+$/, '')}…`;
}

/**
 * Fetches cached Wikipedia thumbnail + short extract for an astronomical object in the active UI language
 * (via Wikipedia langlinks -> localized REST summary, with automatic English fallback).
 * Never throws; returns empty fields on offline/miss so local fallbacks stay seamless.
 */
export function fetchObjectWikiMedia(
  kind: 'sun' | 'planet' | 'dwarf' | 'moon' | 'star' | 'dso',
  name: string,
  catalogId?: string
): Promise<WikiMediaResult> {
  const resolved = resolveWikiTitle(kind, name, catalogId);
  if (!resolved) {
    return Promise.resolve({ imageUrl: null, extract: null, pageUrl: null, title: null });
  }

  const lang = getLocale();
  const cacheKey = `${lang}:${kind}:${resolved.primary}`;
  const cached = mediaCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  const pending = inFlight.get(cacheKey);
  if (pending) return pending;

  const task = (async (): Promise<WikiMediaResult> => {
    if (lang !== 'en') {
      const localizedTitle =
        (await resolveLocalizedWikiTitle(resolved.primary, lang)) ??
        (resolved.fallback ? await resolveLocalizedWikiTitle(resolved.fallback, lang) : null);
      if (localizedTitle) {
        const loc = await fetchSummaryOnce(localizedTitle, lang);
        if (loc.result && loc.result.extract) {
          // If the localized article lacks a thumbnail, borrow the English thumbnail seamlessly
          if (!loc.result.imageUrl) {
            const enFallback = await fetchSummaryOnce(resolved.primary, 'en');
            if (enFallback.result?.imageUrl) {
              loc.result.imageUrl = enFallback.result.imageUrl;
            }
          }
          mediaCache.set(cacheKey, loc.result);
          return loc.result;
        }
      }
    }

    const first = await fetchSummaryOnce(resolved.primary, 'en');
    if (first.result && (first.result.imageUrl || first.result.extract)) {
      mediaCache.set(cacheKey, first.result);
      return first.result;
    }
    if (resolved.fallback) {
      const second = await fetchSummaryOnce(resolved.fallback, 'en');
      if (second.result) {
        mediaCache.set(cacheKey, second.result);
        return second.result;
      }
    }
    const empty: WikiMediaResult = { imageUrl: null, extract: null, pageUrl: null, title: null };
    mediaCache.set(cacheKey, empty);
    return empty;
  })().finally(() => {
    inFlight.delete(cacheKey);
  });

  inFlight.set(cacheKey, task);
  return task;
}
