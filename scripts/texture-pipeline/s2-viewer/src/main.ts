import { Viewer } from './Viewer';
import { getS2TilesetUrl, type S2PlanetId } from '../../../../src/config/tilesetUrls';

// Bootstrap the viewer
const container = document.getElementById('container') as HTMLElement;
// Parse URL (?url=... takes precedence; ?planet=moon|mars uses VITE_TILESET_BASE_URL or local output)
const params = new URLSearchParams(window.location.search);
const planetParam = params.get('planet')?.toLowerCase();
const url =
  params.get('url') ||
  (planetParam === 'moon' || planetParam === 'mars'
    ? getS2TilesetUrl(planetParam as S2PlanetId)
    : undefined);

const viewer = new Viewer(container, url);

// Start the loop
viewer.start();
