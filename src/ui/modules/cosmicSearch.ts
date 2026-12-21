/**
 * @file cosmicSearch.ts
 * @description Single authoritative Cosmic Search contract shared between:
 *  - The Dock Explorer / Catalog window (`find.ts` — provider, rich cards, photos & browsing)
 *  - The Top Spotlight Command Palette (`discoveryUX.ts` — instant Ctrl+K / '/' teleport)
 *
 * Ensures 100% catalog parity across all 14 astronomical datasets (Sun, Planets, Moons,
 * Gaia/HYG Stars, Gaia DR4 Binaries & Black Holes, 3D Nebulae, 6,500+ Galaxies, Extragalactic
 * Landmarks, Spacecraft & Missions, Sculpted Small Bodies & Comets, 651 Exoplanets, 1,495 USGS/IAU
 * Craters & Mountains, Planck CMB Horizon, and Guided Tours) with unified 10-language scoring.
 */

export interface UnifiedSearchResult {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  color: string;
  kind: string;
  /** Optional milestone key to unlock in Cosmic Passport when navigated to */
  milestoneKey?: string;
  /** Execute instant 3D teleport / focus / tour launch */
  run: () => void;
  /** Open this exact object inside the Explorer window with full photo & facts card */
  openInExplorer: () => void;
}

export interface CosmicSearchProvider {
  /** Unified 10-language search across all catalogs; empty query returns curated featured picks */
  search: (query: string, limit?: number) => UnifiedSearchResult[];
  /** Eagerly warms lazy catalogs (DR4 binaries, named galaxies, exoplanets, surface nomenclature) */
  warmCatalogs: () => void;
  /** Opens the Explorer window pre-filtered with `query` for rich browsing */
  openExplorerWithQuery: (query: string) => void;
  /** Opens the Explorer Finder directly on the named object's detail card (or falls back to search) */
  openObjectInExplorer: (name: string) => boolean;
  /** Total searchable destination count across all registered catalogs */
  getDestinationCount: () => number;
}

export const COSMIC_SEARCH_INDEX_UPDATED_EVENT = 'whiterabbit:cosmic-search-updated';

let activeProvider: CosmicSearchProvider | null = null;

export function registerCosmicSearchProvider(provider: CosmicSearchProvider): void {
  activeProvider = provider;
}

export function getCosmicSearchProvider(): CosmicSearchProvider | null {
  return activeProvider;
}

export function emitCosmicSearchIndexUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COSMIC_SEARCH_INDEX_UPDATED_EVENT));
  }
}

function scoreSingleString(text: string, lowerQuery: string): number {
  const lower = text.toLowerCase();
  if (lower === lowerQuery) return 100;
  if (lower.startsWith(lowerQuery)) return 70;
  if (lower.includes(lowerQuery)) return 40;
  return 0;
}

/**
 * Bilingual relevance scorer matching both canonical English and the active UI locale.
 * Exact match = 100, prefix match = 70, substring match = 40, empty query = 10, miss = 0.
 */
export function scoreLocalizedText(
  text: string,
  lowerQuery: string,
  translateFn: (s: string) => string,
  useI18n: boolean
): number {
  if (!lowerQuery) return 10;
  if (!text) return 0;
  const base = scoreSingleString(text, lowerQuery);
  if (!useI18n || base === 100) return base;
  const translated = translateFn(text);
  if (!translated || translated === text) return base;
  return Math.max(base, scoreSingleString(translated, lowerQuery));
}
