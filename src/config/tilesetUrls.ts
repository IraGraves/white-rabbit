/**
 * Centralized URL resolution for planetary S2 3D Tilesets.
 *
 * - In local development (when `VITE_TILESET_BASE_URL` is unset), tilesets resolve
 *   against Vite's local pipeline output junctions (`/scripts/texture-pipeline/output/<id>`).
 * - In production (e.g. GitHub Pages backed by Cloudflare R2), set `VITE_TILESET_BASE_URL`
 *   to your public R2 domain (e.g. `https://tiles.example.com`) so all planets stream directly
 *   from R2 with zero egress cost.
 */

export type S2PlanetId = 'moon' | 'mars';

const TILESET_FOLDERS: Record<S2PlanetId, string> = {
  moon: 'moon_z6',
  mars: 'mars_z6',
};

export function getS2TilesetUrl(planet: S2PlanetId): string {
  const folder = TILESET_FOLDERS[planet];
  const envBase = (import.meta.env.VITE_TILESET_BASE_URL as string | undefined)?.trim();
  if (envBase) {
    return `${envBase.replace(/\/+$/, '')}/${folder}`;
  }
  return `/scripts/texture-pipeline/output/${folder}`;
}
