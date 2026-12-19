import { Viewer } from './Viewer';
import {
  getS2TilesetUrl,
  isS2PlanetId,
  type S2PlanetId,
} from '../../../../src/config/tilesetUrls';

// Bootstrap the viewer
const container = document.getElementById('container') as HTMLElement;
// Parse URL (?url=... takes precedence; ?planet=<id> selects any of the 20 S2 bodies)
const params = new URLSearchParams(window.location.search);
const customUrl = params.get('url');
const planetParam = params.get('planet')?.toLowerCase();
const initialPlanet: S2PlanetId = isS2PlanetId(planetParam) ? planetParam : 'moon';
const url = customUrl || getS2TilesetUrl(initialPlanet);

const viewer = new Viewer(container, url, customUrl ? 'custom' : initialPlanet);

// Start the loop
viewer.start();
