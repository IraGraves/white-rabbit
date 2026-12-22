/**
 * Centralized URL resolution for planetary S2 3D Tilesets across all 28 solid Solar System bodies.
 *
 * - In local development (when `VITE_TILESET_BASE_URL` is unset), tilesets resolve
 *   against Vite's local pipeline output junctions (`/scripts/texture-pipeline/output/<folder>`).
 * - In production (e.g. GitHub Pages backed by Cloudflare R2), set `VITE_TILESET_BASE_URL`
 *   to your public R2 domain (e.g. `https://tiles.example.com`) so all planets stream directly
 *   from R2 with zero egress cost.
 */

export type S2PlanetId =
  | 'moon'
  | 'mars'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'ceres'
  | 'vesta'
  | 'pluto'
  | 'charon'
  | 'phobos'
  | 'deimos'
  | 'io'
  | 'europa'
  | 'ganymede'
  | 'callisto'
  | 'mimas'
  | 'enceladus'
  | 'tethys'
  | 'dione'
  | 'rhea'
  | 'titan'
  | 'iapetus'
  | 'miranda'
  | 'ariel'
  | 'umbriel'
  | 'titania'
  | 'oberon'
  | 'triton';

export interface S2PlanetMeta {
  id: S2PlanetId;
  label: string;
  folder: string;
}

export const S2_PLANETS: readonly S2PlanetMeta[] = [
  { id: 'mercury', label: 'Mercury', folder: 'mercury_z6' },
  { id: 'venus', label: 'Venus', folder: 'venus_z6' },
  { id: 'earth', label: 'Earth', folder: 'earth_z6' },
  { id: 'moon', label: 'Moon (Earth)', folder: 'moon_z6' },
  { id: 'mars', label: 'Mars', folder: 'mars_z7' },
  { id: 'phobos', label: 'Phobos (Mars)', folder: 'phobos_z3' },
  { id: 'deimos', label: 'Deimos (Mars)', folder: 'deimos_z4' },
  { id: 'vesta', label: 'Vesta', folder: 'vesta_z5' },
  { id: 'ceres', label: 'Ceres', folder: 'ceres_z5' },
  { id: 'io', label: 'Io (Jupiter)', folder: 'io_z4' },
  { id: 'europa', label: 'Europa (Jupiter)', folder: 'europa_z4' },
  { id: 'ganymede', label: 'Ganymede (Jupiter)', folder: 'ganymede_z4' },
  { id: 'callisto', label: 'Callisto (Jupiter)', folder: 'callisto_z4' },
  { id: 'mimas', label: 'Mimas (Saturn)', folder: 'mimas_z3' },
  { id: 'enceladus', label: 'Enceladus (Saturn)', folder: 'enceladus_z5' },
  { id: 'tethys', label: 'Tethys (Saturn)', folder: 'tethys_z3' },
  { id: 'dione', label: 'Dione (Saturn)', folder: 'dione_z4' },
  { id: 'rhea', label: 'Rhea (Saturn)', folder: 'rhea_z4' },
  { id: 'titan', label: 'Titan (Saturn)', folder: 'titan_z4' },
  { id: 'iapetus', label: 'Iapetus (Saturn)', folder: 'iapetus_z3' },
  { id: 'miranda', label: 'Miranda (Uranus)', folder: 'miranda_z4' },
  { id: 'ariel', label: 'Ariel (Uranus)', folder: 'ariel_z4' },
  { id: 'umbriel', label: 'Umbriel (Uranus)', folder: 'umbriel_z3' },
  { id: 'titania', label: 'Titania (Uranus)', folder: 'titania_z3' },
  { id: 'oberon', label: 'Oberon (Uranus)', folder: 'oberon_z3' },
  { id: 'triton', label: 'Triton (Neptune)', folder: 'triton_z4' },
  { id: 'pluto', label: 'Pluto', folder: 'pluto_z4' },
  { id: 'charon', label: 'Charon (Pluto)', folder: 'charon_z4' },
];

const TILESET_FOLDERS: Record<S2PlanetId, string> = {
  moon: 'moon_z6',
  mars: 'mars_z7',
  mercury: 'mercury_z6',
  venus: 'venus_z6',
  earth: 'earth_z6',
  ceres: 'ceres_z5',
  vesta: 'vesta_z5',
  pluto: 'pluto_z4',
  charon: 'charon_z4',
  phobos: 'phobos_z3',
  deimos: 'deimos_z4',
  io: 'io_z4',
  europa: 'europa_z4',
  ganymede: 'ganymede_z4',
  callisto: 'callisto_z4',
  mimas: 'mimas_z3',
  enceladus: 'enceladus_z5',
  tethys: 'tethys_z3',
  dione: 'dione_z4',
  rhea: 'rhea_z4',
  titan: 'titan_z4',
  iapetus: 'iapetus_z3',
  miranda: 'miranda_z4',
  ariel: 'ariel_z4',
  umbriel: 'umbriel_z3',
  titania: 'titania_z3',
  oberon: 'oberon_z3',
  triton: 'triton_z4',
};

export function isS2PlanetId(value: string | null | undefined): value is S2PlanetId {
  return typeof value === 'string' && value in TILESET_FOLDERS;
}

const BODY_NAME_TO_S2_ID: Record<string, S2PlanetId> = {
  Moon: 'moon',
  Mars: 'mars',
  Mercury: 'mercury',
  Venus: 'venus',
  Earth: 'earth',
  Ceres: 'ceres',
  Vesta: 'vesta',
  Pluto: 'pluto',
  Charon: 'charon',
  Phobos: 'phobos',
  Deimos: 'deimos',
  Io: 'io',
  Europa: 'europa',
  Ganymede: 'ganymede',
  Callisto: 'callisto',
  Mimas: 'mimas',
  Enceladus: 'enceladus',
  Tethys: 'tethys',
  Dione: 'dione',
  Rhea: 'rhea',
  Titan: 'titan',
  Iapetus: 'iapetus',
  Miranda: 'miranda',
  Ariel: 'ariel',
  Umbriel: 'umbriel',
  Titania: 'titania',
  Oberon: 'oberon',
  Triton: 'triton',
};

export function resolveS2PlanetId(bodyName: string): S2PlanetId | null {
  if (BODY_NAME_TO_S2_ID[bodyName]) return BODY_NAME_TO_S2_ID[bodyName];
  const lower = bodyName.trim().toLowerCase();
  return isS2PlanetId(lower) ? lower : null;
}

const DEFAULT_R2_BASE_URL = 'https://tiles.whiterabbit.vision';

const TILESET_CACHE_VERSIONS: Partial<Record<S2PlanetId, string>> = {
  venus: '2',
};

export function getS2TilesetCacheVersion(planet: S2PlanetId): string {
  return TILESET_CACHE_VERSIONS[planet] ?? '';
}

export function getS2TilesetUrl(planet: S2PlanetId): string {
  const folder = TILESET_FOLDERS[planet];
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  if (envBase) {
    return `${envBase.replace(/\/+$/, '')}/${folder}`;
  }
  return `/scripts/texture-pipeline/output/${folder}`;
}

/**
 * Resolves remote Deep Gaia binary star chunks hosted on Cloudflare R2 (`tiles.whiterabbit.vision/stars/`).
 * Works identically in local dev and production without bloating the GitHub Pages bundle.
 */
export function getDeepStarChunkUrl(filename: string): string {
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  const base = (envBase || DEFAULT_R2_BASE_URL).replace(/\/+$/, '');
  return `${base}/stars/${filename}`;
}

/** Resolves the Gaia DR4 S2 pre-packed sky tile index on Cloudflare R2 (`stars/dr4/sky/`). */
export function getDr4SkyIndexUrl(): string {
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  const base = (envBase || DEFAULT_R2_BASE_URL).replace(/\/+$/, '');
  return `${base}/stars/dr4/sky/sky_index.json`;
}

/** Resolves a pre-packed Gaia DR4 `WRST-SKY-v1` S2 sky tile binary on Cloudflare R2. */
export function getDr4SkyTileUrl(filename: string): string {
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  const base = (envBase || DEFAULT_R2_BASE_URL).replace(/\/+$/, '');
  return `${base}/stars/dr4/sky/${filename}`;
}

/** Resolves the Gaia DR4 3D interstellar octree & star cluster index on Cloudflare R2 (`stars/dr4/octree/`). */
export function getDr4OctreeIndexUrl(): string {
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  const base = (envBase || DEFAULT_R2_BASE_URL).replace(/\/+$/, '');
  return `${base}/stars/dr4/octree/octree_index.json`;
}

/** Resolves a Gaia DR4 3D octree / star-cluster cell binary (`WRST-v2-rel`) on Cloudflare R2. */
export function getDr4OctreeCellUrl(filename: string): string {
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  const base = (envBase || DEFAULT_R2_BASE_URL).replace(/\/+$/, '');
  return `${base}/stars/dr4/octree/${filename}`;
}

const DEFAULT_GAIA_CONE_WORKER =
  'https://whiterabbit-share-links.live-clouds-mirror.workers.dev/gaia-cone';

/** Resolves the real 3D Galaxy Survey manifest on Cloudflare R2 (`galaxies/galaxies_manifest.json`). */
export function getGalaxyManifestUrl(): string {
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  const base = (envBase || DEFAULT_R2_BASE_URL).replace(/\/+$/, '');
  return `${base}/galaxies/galaxies_manifest.json`;
}

/** Resolves a real 3D Galaxy Survey `WRGX-v1` binary chunk on Cloudflare R2 (`galaxies/<file>`). */
export function getGalaxyChunkUrl(filename: string): string {
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  const base = (envBase || DEFAULT_R2_BASE_URL).replace(/\/+$/, '');
  return `${base}/galaxies/${filename}`;
}

/** Resolves the CORS-enabled, R2-cached live ESA Gaia DR4 ultra-deep cone proxy (Mag 15.2 - 20.0). */
export function getGaiaConeTileUrl(
  face: number,
  z: number,
  x: number,
  y: number,
  minMag: number,
  maxMag: number
): string {
  const envUrl = (import.meta.env.VITE_GAIA_CONE_URL as string | undefined)?.trim();
  const base = (envUrl || DEFAULT_GAIA_CONE_WORKER).replace(/\/+$/, '');
  return `${base}?face=${face}&z=${z}&x=${x}&y=${y}&minMag=${minMag.toFixed(1)}&maxMag=${maxMag.toFixed(1)}`;
}
