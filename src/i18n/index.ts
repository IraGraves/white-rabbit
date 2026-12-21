/**
 * @file i18n/index.ts
 * @description 10-language internationalization engine for White Rabbit:
 *   English (en), Deutsch (de), Nederlands (nl), Français (fr), Español (es),
 *   Português (pt), Русский (ru), العربية (ar, RTL), 中文 (zh), 日本語 (ja).
 *
 * Features:
 * - Lazy code-split locale loading via dynamic import() (0 KB overhead for unused languages)
 * - Automatic browser language detection + localStorage persistence
 * - Reversible WeakMap-backed live DOM translator + lightweight MutationObserver so every
 *   UI window, Dock item, Finder card, Visual Tools tab, Flight-HUD, Help overlay & Cutaway
 *   label translates instantaneously without page reload
 * - Clean RTL (dir="rtl") support for Arabic
 * - Compact glassmorphic language switcher in the top-right corner
 */

export type LocaleCode = 'en' | 'de' | 'nl' | 'fr' | 'es' | 'pt' | 'ru' | 'ar' | 'zh' | 'ja';

export interface LocaleMeta {
  code: LocaleCode;
  native: string;
  english: string;
  short: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LOCALES: readonly LocaleMeta[] = [
  { code: 'en', native: 'English', english: 'English', short: 'EN', dir: 'ltr' },
  { code: 'de', native: 'Deutsch', english: 'German', short: 'DE', dir: 'ltr' },
  { code: 'nl', native: 'Nederlands', english: 'Dutch', short: 'NL', dir: 'ltr' },
  { code: 'fr', native: 'Français', english: 'French', short: 'FR', dir: 'ltr' },
  { code: 'es', native: 'Español', english: 'Spanish', short: 'ES', dir: 'ltr' },
  { code: 'pt', native: 'Português', english: 'Portuguese', short: 'PT', dir: 'ltr' },
  { code: 'ru', native: 'Русский', english: 'Russian', short: 'RU', dir: 'ltr' },
  { code: 'ar', native: 'العربية', english: 'Arabic', short: 'AR', dir: 'rtl' },
  { code: 'zh', native: '中文', english: 'Chinese', short: 'ZH', dir: 'ltr' },
  { code: 'ja', native: '日本語', english: 'Japanese', short: 'JA', dir: 'ltr' },
] as const;

export const LOCALE_CHANGE_EVENT = 'whiterabbit:locale-changed';
const STORAGE_KEY = 'whiterabbit_locale';

type Dict = Record<string, string>;

const loadedDicts = new Map<LocaleCode, Dict>([['en', {}]]);
let currentLocale: LocaleCode = 'en';
let currentDict: Dict = {};
let observerStarted = false;
let domObserver: MutationObserver | null = null;
let isApplyingDom = false;
let pendingFlush = false;

// Canonical original English values stored per DOM node/element so switching between any two
// languages is always lossless and reversible (never double-translates!)
const origTextMap = new WeakMap<Text, string>();
const origAttrMap = new WeakMap<Element, Record<string, string>>();

const TRANSLATABLE_ATTRS = ['title', 'data-wr-tooltip', 'placeholder', 'aria-label'] as const;

const LOCALE_LOADERS: Record<Exclude<LocaleCode, 'en'>, () => Promise<{ default: Dict }>> = {
  de: () => import('./locales/de'),
  nl: () => import('./locales/nl'),
  fr: () => import('./locales/fr'),
  es: () => import('./locales/es'),
  pt: () => import('./locales/pt'),
  ru: () => import('./locales/ru'),
  ar: () => import('./locales/ar'),
  zh: () => import('./locales/zh'),
  ja: () => import('./locales/ja'),
};

export function getLocale(): LocaleCode {
  return currentLocale;
}

export function getLocaleMeta(code: LocaleCode = currentLocale): LocaleMeta {
  return SUPPORTED_LOCALES.find((l) => l.code === code) ?? SUPPORTED_LOCALES[0];
}

const GEO_API_URL = 'https://whiterabbit-share-links.live-clouds-mirror.workers.dev/geo';

function detectSavedLocale(): LocaleCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as LocaleCode | null;
    if (saved && SUPPORTED_LOCALES.some((l) => l.code === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function detectBrowserLocale(): LocaleCode | null {
  if (typeof navigator === 'undefined') return null;
  const navLangs = [...(navigator.languages ?? []), navigator.language].filter(Boolean);
  for (const raw of navLangs) {
    const prefix = raw.toLowerCase().split('-')[0] as LocaleCode;
    if (SUPPORTED_LOCALES.some((l) => l.code === prefix)) {
      return prefix;
    }
  }
  return null;
}

async function detectGeoIpLocale(): Promise<LocaleCode> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    const res = await fetch(GEO_API_URL, { signal: controller.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as { locale?: string };
      if (data.locale && SUPPORTED_LOCALES.some((l) => l.code === data.locale)) {
        return data.locale as LocaleCode;
      }
    }
  } catch {
    // Offline or blocked -> default cleanly to English
  }
  return 'en';
}

async function ensureDictLoaded(code: LocaleCode): Promise<Dict> {
  const cached = loadedDicts.get(code);
  if (cached) return cached;
  if (code === 'en') return {};
  const mod = await LOCALE_LOADERS[code]();
  const dict = mod.default ?? {};
  loadedDicts.set(code, dict);
  return dict;
}

/**
 * Translates an exact UI string or structured dynamic string (emoji prefixes,
 * "Moon of X", "X · 840 km", "Restored View: X", "Short Share Link copied! (#s=...)").
 */
export function t(input: string): string {
  if (!input || currentLocale === 'en') return input;

  // Preserve leading/trailing whitespace cleanly
  const lead = input.match(/^\s*/)?.[0] ?? '';
  const trail = input.match(/\s*$/)?.[0] ?? '';
  const trimmed = input.trim();
  if (!trimmed) return input;

  // 1. Exact dictionary match
  const exact = currentDict[trimmed];
  if (exact) return `${lead}${exact}${trail}`;

  // 2. Leading icon/symbol/arrow prefix (e.g. "🚀 Go To", "← Browse", "🌑 Shadow: Realistic")
  const prefixMatch = trimmed.match(/^([^\w\u00C0-\u024F]+\s+)(.+)$/);
  if (prefixMatch) {
    const [, sym, rest] = prefixMatch;
    const trRest = currentDict[rest];
    if (trRest) return `${lead}${sym}${trRest}${trail}`;
  }

  // 3. "Moon of <Planet>"
  const moonOf = trimmed.match(/^Moon of (.+)$/);
  if (moonOf) {
    const tmpl = currentDict['Moon of {body}'];
    const parent = currentDict[moonOf[1]] ?? moonOf[1];
    if (tmpl) return `${lead}${tmpl.replace('{body}', parent)}${trail}`;
  }

  // 3b. "All (16)" / "All (12)" filter pills
  const allCount = trimmed.match(/^All \((\d+)\)$/);
  if (allCount && currentDict['All']) {
    return `${lead}${currentDict['All']} (${allCount[1]})${trail}`;
  }

  // 3c. "5 chapters" in Planetarium Tours cards
  const chaptersCount = trimmed.match(/^(\d+) chapters$/);
  if (chaptersCount && currentDict['chapters']) {
    return `${lead}${chaptersCount[1]} ${currentDict['chapters']}${trail}`;
  }

  // 3d. "<Region> · 2m 18s" in Solar Eclipse Events list
  const eclipseRow = trimmed.match(/^(.+?)\s*·\s*(\d+m\s*\d+s)$/);
  if (eclipseRow) {
    const trRegion = currentDict[eclipseRow[1]];
    if (trRegion) return `${lead}${trRegion} · ${eclipseRow[2]}${trail}`;
  }

  // 3e. "<Agency> · Launched 1977" / "Launched 1977" in Missions details
  const missionMeta = trimmed.match(/^(.+?)\s*·\s*Launched (\d{4})$/);
  if (missionMeta && currentDict['Launched']) {
    return `${lead}${missionMeta[1]} · ${currentDict['Launched']} ${missionMeta[2]}${trail}`;
  }
  const launchedOnly = trimmed.match(/^Launched (\d{4})$/);
  if (launchedOnly && currentDict['Launched']) {
    return `${lead}${currentDict['Launched']} ${launchedOnly[1]}${trail}`;
  }

  // 4. "<Body> · <Altitude>" (Flight HUD telemetry) or " · "-joined mission milestones
  const hudTele = trimmed.match(/^([A-Za-z][A-Za-z0-9\s'-]+?)\s*·\s*(.+)$/);
  if (hudTele) {
    if (trimmed.includes(' · ')) {
      const parts = trimmed.split(' · ');
      let anyTranslated = false;
      const mapped = parts.map((p) => {
        const tr = currentDict[p];
        if (tr) {
          anyTranslated = true;
          return tr;
        }
        return p;
      });
      if (anyTranslated) return `${lead}${mapped.join(' · ')}${trail}`;
    }
    const trBody = currentDict[hudTele[1]];
    if (trBody) return `${lead}${trBody} · ${hudTele[2]}${trail}`;
  }

  // 5. "Restored View: <Body>" / "Focused on <Body>" / "Looking at <Body>"
  const colonPrefix = trimmed.match(/^(Restored View|Focused on|Looking at|Orbiting):\s*(.+)$/);
  if (colonPrefix) {
    const trLabel = currentDict[colonPrefix[1]];
    const trTarget = currentDict[colonPrefix[2]] ?? colonPrefix[2];
    if (trLabel) return `${lead}${trLabel}: ${trTarget}${trail}`;
  }

  // 6. "Short Share Link copied! (#s=...)"
  const shortCopied = trimmed.match(/^Short Share Link copied!\s*(\(#s=[a-z0-9]+\))$/i);
  if (shortCopied) {
    const trMsg = currentDict['Short Share Link copied!'];
    if (trMsg) return `${lead}${trMsg} ${shortCopied[1]}${trail}`;
  }

  // 7. "Toggle ... on <Body>" / "Toggle <Body> ..."
  const toggleOrbit = trimmed.match(/^Toggle (.+) orbital path$/);
  if (toggleOrbit) {
    const trBody = currentDict[toggleOrbit[1]] ?? toggleOrbit[1];
    const tmpl = currentDict['Toggle {body} orbital path'];
    if (tmpl) return `${lead}${tmpl.replace('{body}', trBody)}${trail}`;
  }
  const toggleCut = trimmed.match(/^Toggle 1\/8 interior cutaway of (.+) \(time-synced internal structure\)$/);
  if (toggleCut) {
    const trBody = currentDict[toggleCut[1]] ?? toggleCut[1];
    const tmpl = currentDict['Toggle 1/8 interior cutaway of {body}'];
    if (tmpl) return `${lead}${tmpl.replace('{body}', trBody)}${trail}`;
  }

  return input;
}

/**
 * Returns the localized name of a celestial body (falls back to English name).
 */
export function tBody(name: string): string {
  if (!name || currentLocale === 'en') return name;
  return currentDict[name] ?? name;
}

function shouldSkipElement(el: Element): boolean {
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CANVAS' || tag === 'SVG' || tag === 'NOSCRIPT') {
    return true;
  }
  // Never rewrite language switcher native language names (Deutsch, العربية, 中文, 日本語...)
  if (el.hasAttribute('data-i18n-skip')) return true;
  return false;
}

function translateNodeSubtree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    const txt = root as Text;
    const parent = txt.parentElement;
    if (!parent || shouldSkipElement(parent)) return;
    const cur = txt.nodeValue ?? '';
    if (!cur.trim()) return;
    let orig = origTextMap.get(txt);
    if (orig === undefined) {
      orig = cur;
      origTextMap.set(txt, orig);
    }
    const next = currentLocale === 'en' ? orig : t(orig);
    if (next !== cur) {
      txt.nodeValue = next;
    }
    return;
  }

  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (shouldSkipElement(el)) return;

  // Translate title, placeholder, aria-label
  for (const attr of TRANSLATABLE_ATTRS) {
    const val = el.getAttribute(attr);
    if (!val) continue;
    let map = origAttrMap.get(el);
    if (!map) {
      map = {};
      origAttrMap.set(el, map);
    }
    if (map[attr] === undefined) {
      map[attr] = val;
    }
    const next = currentLocale === 'en' ? map[attr] : t(map[attr]);
    if (next !== val) {
      el.setAttribute(attr, next);
    }
  }

  // Recurse into child nodes
  for (let child = el.firstChild; child; child = child.nextSibling) {
    translateNodeSubtree(child);
  }
}

/**
 * Atomically promotes a native HTML `title` attribute to `data-wr-tooltip` so the browser
 * never pops up a bright white OS tooltip, while preserving the canonical English original
 * inside `origAttrMap` so live language switches keep translating the tooltip accurately.
 */
export function promoteNativeTitleToTooltip(el: Element): string {
  const nativeTitle = el.getAttribute('title');
  if (nativeTitle) {
    const prevMap = origAttrMap.get(el);
    const origEnglish = prevMap?.title ?? nativeTitle;
    isApplyingDom = true;
    try {
      el.setAttribute('data-wr-tooltip', nativeTitle);
      el.removeAttribute('title');
      const map = prevMap ?? {};
      map['data-wr-tooltip'] = origEnglish;
      delete map.title;
      origAttrMap.set(el, map);
    } finally {
      domObserver?.takeRecords();
      isApplyingDom = false;
    }
    return nativeTitle;
  }
  return el.getAttribute('data-wr-tooltip') ?? '';
}

export function applyLocaleToDom(root: Node = document.body): void {
  if (typeof document === 'undefined' || !root) return;
  isApplyingDom = true;
  try {
    translateNodeSubtree(root);
  } finally {
    // Synchronously drain & discard mutations caused by our own DOM translation pass
    // so canonical English originals in origTextMap / origAttrMap are never overwritten!
    domObserver?.takeRecords();
    isApplyingDom = false;
  }
}

function scheduleDomTranslate(): void {
  if (pendingFlush || typeof document === 'undefined') return;
  pendingFlush = true;
  queueMicrotask(() => {
    pendingFlush = false;
    if (currentLocale !== 'en' && document.body) {
      applyLocaleToDom(document.body);
    }
  });
}

function startDomObserver(): void {
  if (observerStarted || typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
    return;
  }
  observerStarted = true;
  const obs = new MutationObserver((mutations) => {
    if (isApplyingDom) return;
    let dirty = false;
    for (const m of mutations) {
      if (m.type === 'childList') {
        for (const n of m.addedNodes) {
          if (n.nodeType === Node.ELEMENT_NODE && shouldSkipElement(n as Element)) continue;
          dirty = true;
          break;
        }
      } else if (m.type === 'characterData') {
        const txt = m.target as Text;
        const parent = txt.parentElement;
        if (parent && !shouldSkipElement(parent)) {
          // App code updated a text node dynamically -> capture fresh canonical English original
          const val = txt.nodeValue ?? '';
          if (val.trim()) {
            origTextMap.set(txt, val);
            dirty = true;
          }
        }
      } else if (m.type === 'attributes' && m.attributeName) {
        const el = m.target as Element;
        if (!shouldSkipElement(el)) {
          const val = el.getAttribute(m.attributeName);
          if (val) {
            let map = origAttrMap.get(el);
            if (!map) {
              map = {};
              origAttrMap.set(el, map);
            }
            map[m.attributeName] = val;
            dirty = true;
          }
        }
      }
      if (dirty) break;
    }
    if (dirty && currentLocale !== 'en') {
      scheduleDomTranslate();
    }
  });

  domObserver = obs;
  obs.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['title', 'data-wr-tooltip', 'placeholder', 'aria-label'],
  });
}

export async function setLocale(code: LocaleCode, persist = true): Promise<void> {
  const meta = getLocaleMeta(code);
  const dict = await ensureDictLoaded(meta.code);
  currentLocale = meta.code;
  currentDict = dict;

  if (typeof document !== 'undefined') {
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    applyLocaleToDom(document.body);
  }

  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, meta.code);
    } catch {
      // ignore storage errors
    }
  }

  updateSwitcherButton();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LOCALE_CHANGE_EVENT, { detail: { locale: meta.code } }));
  }
}

let switcherBtnEl: HTMLButtonElement | null = null;
let switcherMenuEl: HTMLDivElement | null = null;

function updateSwitcherButton(): void {
  if (!switcherBtnEl) return;
  const meta = getLocaleMeta(currentLocale);
  switcherBtnEl.innerHTML = `<span class="lang-globe">🌐</span><span class="lang-code">${meta.short}</span>`;
  if (switcherMenuEl) {
    for (const item of switcherMenuEl.querySelectorAll<HTMLButtonElement>('.lang-option')) {
      item.classList.toggle('active', item.dataset.locale === currentLocale);
    }
  }
}

function mountLanguageSwitcher(): void {
  if (typeof document === 'undefined' || document.getElementById('lang-switcher')) return;

  const wrapper = document.createElement('div');
  wrapper.id = 'lang-switcher';
  wrapper.className = 'lang-switcher';
  wrapper.setAttribute('data-i18n-skip', 'true');

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lang-switcher-btn';
  btn.title = 'Language / Sprache';
  btn.setAttribute('aria-label', 'Language');
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-expanded', 'false');

  const menu = document.createElement('div');
  menu.className = 'lang-switcher-menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('data-i18n-skip', 'true');

  for (const loc of SUPPORTED_LOCALES) {
    const opt = document.createElement('button');
    opt.type = 'button';
    opt.className = 'lang-option';
    opt.dataset.locale = loc.code;
    opt.setAttribute('role', 'menuitem');
    opt.innerHTML = `<span class="lang-opt-native">${loc.native}</span><span class="lang-opt-code">${loc.short}</span>`;
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      void setLocale(loc.code, true);
    });
    menu.appendChild(opt);
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', () => {
    if (menu.classList.contains('open')) {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  wrapper.append(btn, menu);
  document.body.appendChild(wrapper);
  switcherBtnEl = btn;
  switcherMenuEl = menu;
  updateSwitcherButton();
}

/**
 * Initializes the i18n subsystem once UI is mounted.
 * Priority: 1. User's saved choice (localStorage) -> 2. Browser language preference (navigator.languages)
 * -> 3. Edge IP geolocation fallback (Cloudflare Worker /geo) -> 4. English ('en').
 */
export async function initI18n(): Promise<void> {
  if (typeof document === 'undefined') return;
  mountLanguageSwitcher();
  startDomObserver();
  const initial = detectSavedLocale() ?? detectBrowserLocale() ?? (await detectGeoIpLocale());
  if (initial !== 'en') {
    await setLocale(initial, false);
  } else {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    updateSwitcherButton();
  }
}
