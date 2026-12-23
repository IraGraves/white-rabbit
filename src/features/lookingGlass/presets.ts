/**
 * @file lookingGlass/presets.ts
 * @description Observatory & eclipse presets, bright navigation stars, cardinals, and RA/Dec formatters.
 */
import * as THREE from 'three';

export interface SkyPreset {
  id: string;
  label: string;
  body: string;
  lat: number;
  lon: number;
  azDeg: number;
  pitchDeg: number;
  altMeters?: number;
  jumpDate?: string;
  simSpeed?: number;
  pointAtSun?: boolean;
  pointAtBody?: string; // Auto-land on the side facing this body (e.g. Jupiter from Io, Saturn from Enceladus, Earth from Moon!)
  snapToUmbra?: boolean;
  localSolarHour?: number;
}

export const LOOKING_GLASS_PRESETS: readonly SkyPreset[] = [
  {
    id: 'berlin',
    label: '🇩🇪 Earth · Berlin (Night Sky)',
    body: 'Earth',
    lat: 52.52,
    lon: 13.4,
    azDeg: 180,
    pitchDeg: 26,
    localSolarHour: 23.0,
  },
  {
    id: 'atacama',
    label: '🇨🇱 Earth · Atacama / ALMA (Milky Way)',
    body: 'Earth',
    altMeters: 5058,
    lat: -23.02,
    lon: -67.75,
    azDeg: 195,
    pitchDeg: 32,
    localSolarHour: 23.5,
  },
  {
    id: 'maunakea',
    label: '🇺🇸 Earth · Mauna Kea Observatory',
    body: 'Earth',
    altMeters: 4207,
    lat: 19.82,
    lon: -155.47,
    azDeg: 180,
    pitchDeg: 28,
    localSolarHour: 23.0,
  },
  {
    id: 'tromso',
    label: '🇳🇴 Earth · Tromsø (Arctic Sky)',
    body: 'Earth',
    lat: 69.65,
    lon: 18.96,
    azDeg: 10,
    pitchDeg: 28,
    localSolarHour: 23.0,
  },
  {
    id: 'eclipse_2026_spain',
    label: '🌑 Earth · 2026 Total Eclipse (Spain)',
    body: 'Earth',
    lat: 42.34,
    lon: -3.7,
    azDeg: 284,
    pitchDeg: 12,
    jumpDate: '2026-08-12T18:29:00Z',
    simSpeed: 2,
    pointAtSun: true,
    snapToUmbra: true,
  },
  {
    id: 'eclipse_2027_luxor',
    label: '🌑 Earth · 2027 Great Eclipse (Luxor)',
    body: 'Earth',
    lat: 25.69,
    lon: 32.64,
    azDeg: 145,
    pitchDeg: 78,
    jumpDate: '2027-08-02T10:07:30Z',
    simSpeed: 2,
    pointAtSun: true,
    snapToUmbra: true,
  },
  {
    id: 'mercury_caloris',
    label: '☿ Mercury · Caloris Basin (Giant Sun)',
    body: 'Mercury',
    lat: 30.5,
    lon: -170.2,
    azDeg: 180,
    pitchDeg: 18,
    altMeters: 120,
    pointAtSun: true,
  },
  {
    id: 'venus_maxwell',
    label: '♀ Venus · Maxwell Montes (Sulfur Sky)',
    body: 'Venus',
    lat: 65.2,
    lon: 3.3,
    azDeg: 180,
    pitchDeg: 18,
    altMeters: 250,
  },
  {
    id: 'moon_apollo11',
    label: '🌙 Moon · Tranquility Base (Earthrise)',
    body: 'Moon',
    lat: 0.674,
    lon: 23.473,
    azDeg: 245,
    pitchDeg: 36,
    altMeters: 50,
    pointAtBody: 'Earth',
  },
  {
    id: 'mars_jezero',
    label: '🔴 Mars · Jezero Crater (Blue Sunset)',
    body: 'Mars',
    lat: 19.1,
    lon: 76.2,
    azDeg: 272,
    pitchDeg: 14,
    altMeters: 120,
    localSolarHour: 18.15,
  },
  {
    id: 'mars_olympus',
    label: '🌋 Mars · Olympus Mons Summit',
    body: 'Mars',
    lat: 18.65,
    lon: -133.8,
    azDeg: 250,
    pitchDeg: 18,
    altMeters: 300,
    localSolarHour: 18.4,
  },
  {
    id: 'ceres_occator',
    label: '☄️ Ceres · Occator Crater (Belt Sky)',
    body: 'Ceres',
    lat: 19.8,
    lon: 239.3,
    azDeg: 180,
    pitchDeg: 26,
    altMeters: 80,
  },
  {
    id: 'io_jupiter',
    label: '🌋 Io · Loki Patera (Giant Jupiter)',
    body: 'Io',
    lat: 13.0,
    lon: 309.0,
    azDeg: 180,
    pitchDeg: 28,
    altMeters: 90,
    pointAtBody: 'Jupiter',
  },
  {
    id: 'europa_jupiter',
    label: '🧊 Europa · Conamara Chaos (Jupiter Sky)',
    body: 'Europa',
    lat: 9.7,
    lon: -87.3,
    azDeg: 180,
    pitchDeg: 26,
    altMeters: 80,
    pointAtBody: 'Jupiter',
  },
  {
    id: 'ganymede_jupiter',
    label: '🟤 Ganymede · Galileo Regio (Jupiter)',
    body: 'Ganymede',
    lat: 47.0,
    lon: -129.0,
    azDeg: 180,
    pitchDeg: 26,
    altMeters: 100,
    pointAtBody: 'Jupiter',
  },
  {
    id: 'enceladus_saturn',
    label: '🪐 Enceladus · Tiger Stripes (Saturn Rings!)',
    body: 'Enceladus',
    lat: -72.0,
    lon: 0.0,
    azDeg: 0,
    pitchDeg: 26,
    altMeters: 45,
    pointAtBody: 'Saturn',
  },
  {
    id: 'titan_huygens',
    label: '🟠 Titan · Huygens Site (Golden Haze)',
    body: 'Titan',
    lat: -10.2,
    lon: -167.6,
    azDeg: 180,
    pitchDeg: 24,
    altMeters: 150,
    pointAtBody: 'Saturn',
  },
  {
    id: 'mimas_saturn',
    label: '🪐 Mimas · Herschel Crater (Saturn Rings!)',
    body: 'Mimas',
    lat: -1.4,
    lon: -111.8,
    azDeg: 180,
    pitchDeg: 26,
    altMeters: 40,
    pointAtBody: 'Saturn',
  },
  {
    id: 'triton_neptune',
    label: '❄️ Triton · South Polar Cap (Neptune Sky)',
    body: 'Triton',
    lat: -45.0,
    lon: 20.0,
    azDeg: 0,
    pitchDeg: 26,
    altMeters: 70,
    pointAtBody: 'Neptune',
  },
  {
    id: 'pluto_sputnik',
    label: '🤍 Pluto · Sputnik Planitia (Blue Haze & Charon)',
    body: 'Pluto',
    lat: 25.0,
    lon: 175.0,
    azDeg: 180,
    pitchDeg: 24,
    altMeters: 70,
    pointAtBody: 'Charon',
  },
];


export interface NavStarEntry {
  name: string;
  bayer: string;
  raDeg: number;
  decDeg: number;
  vmag: number;
  distLy: number;
  kind: 'Star' | 'Galaxy' | 'Nebula' | 'Cluster';
  color: string;
  dir: THREE.Vector3;
}

function makeNavStar(
  name: string,
  bayer: string,
  raDeg: number,
  decDeg: number,
  vmag: number,
  distLy: number,
  color: string,
  kind: NavStarEntry['kind'] = 'Star'
): NavStarEntry {
  const ra = THREE.MathUtils.degToRad(raDeg);
  const dec = THREE.MathUtils.degToRad(decDeg);
  const dir = new THREE.Vector3(
    Math.cos(dec) * Math.cos(ra),
    Math.sin(dec),
    -Math.cos(dec) * Math.sin(ra)
  ).normalize();
  return { name, bayer, raDeg, decDeg, vmag, distLy, kind, color, dir };
}

/** 36 brightest J2000 navigation stars & iconic naked-eye DSOs for optional Looking Glass Sky Labels. */
export const BRIGHT_NAV_STARS: readonly NavStarEntry[] = [
  makeNavStar('Sirius', 'α CMa', 101.287, -16.716, -1.46, 8.6, '#cfe4ff'),
  makeNavStar('Canopus', 'α Car', 95.988, -52.696, -0.74, 310, '#fff5e4'),
  makeNavStar('Rigil Kentaurus', 'α Cen', 219.902, -60.834, -0.27, 4.37, '#fff2d2'),
  makeNavStar('Arcturus', 'α Boo', 213.915, 19.182, -0.05, 36.7, '#ffd2a1'),
  makeNavStar('Vega', 'α Lyr', 279.235, 38.784, 0.03, 25.0, '#d8eaff'),
  makeNavStar('Capella', 'α Aur', 79.172, 45.998, 0.08, 42.9, '#fff0c8'),
  makeNavStar('Rigel', 'β Ori', 78.634, -8.202, 0.13, 860, '#c8e0ff'),
  makeNavStar('Procyon', 'α CMi', 114.825, 5.225, 0.34, 11.5, '#fff6e4'),
  makeNavStar('Achernar', 'α Eri', 24.429, -57.237, 0.46, 139, '#c6deff'),
  makeNavStar('Betelgeuse', 'α Ori', 88.793, 7.407, 0.5, 548, '#ffbe8a'),
  makeNavStar('Hadar', 'β Cen', 210.956, -60.373, 0.61, 390, '#c2dcff'),
  makeNavStar('Altair', 'α Aql', 297.696, 8.868, 0.76, 16.7, '#e6f0ff'),
  makeNavStar('Acrux', 'α Cru', 186.65, -63.099, 0.77, 320, '#c0daff'),
  makeNavStar('Aldebaran', 'α Tau', 68.98, 16.509, 0.86, 65.3, '#ffc892'),
  makeNavStar('Antares', 'α Sco', 247.352, -26.432, 0.96, 550, '#ffb480'),
  makeNavStar('Spica', 'α Vir', 201.298, -11.161, 0.97, 250, '#c2dcff'),
  makeNavStar('Pollux', 'β Gem', 116.329, 28.026, 1.14, 33.8, '#ffdeb0'),
  makeNavStar('Fomalhaut', 'α PsA', 344.413, -29.622, 1.16, 25.1, '#e2eeff'),
  makeNavStar('Deneb', 'α Cyg', 310.358, 45.28, 1.25, 2615, '#e0eeff'),
  makeNavStar('Mimosa', 'β Cru', 191.93, -59.689, 1.25, 280, '#c2dcff'),
  makeNavStar('Regulus', 'α Leo', 152.093, 11.967, 1.35, 79.3, '#cae2ff'),
  makeNavStar('Adhara', 'ε CMa', 104.656, -28.972, 1.5, 430, '#c4dcff'),
  makeNavStar('Castor', 'α Gem', 113.65, 31.888, 1.58, 51, '#dceaff'),
  makeNavStar('Shaula', 'λ Sco', 263.402, -37.104, 1.62, 570, '#c4dcff'),
  makeNavStar('Bellatrix', 'γ Ori', 81.283, 6.35, 1.64, 250, '#c4dcff'),
  makeNavStar('Elnath', 'β Tau', 81.573, 28.608, 1.65, 134, '#cce2ff'),
  makeNavStar('Alnilam', 'ε Ori', 84.053, -1.202, 1.69, 2000, '#c2dcff'),
  makeNavStar('Alnair', 'α Gru', 332.058, -46.961, 1.74, 101, '#cae2ff'),
  makeNavStar('Alnitak', 'ζ Ori', 85.19, -1.943, 1.77, 1260, '#c2dcff'),
  makeNavStar('Alioth', 'ε UMa', 193.507, 55.96, 1.77, 82.6, '#e2eeff'),
  makeNavStar('Dubhe', 'α UMa', 165.932, 61.751, 1.79, 123, '#ffdfb0'),
  makeNavStar('Mirfak', 'α Per', 51.081, 49.861, 1.8, 510, '#fff2d8'),
  makeNavStar('Polaris', 'α UMi', 37.955, 89.264, 1.98, 433, '#fff4da'),
  makeNavStar('M45 Pleiades', 'Cluster', 56.75, 24.117, 1.6, 444, '#b8dcff', 'Cluster'),
  makeNavStar('M31 Andromeda', 'Galaxy', 10.685, 41.269, 3.44, 2537000, '#e8d8ff', 'Galaxy'),
  makeNavStar('M42 Orion Nebula', 'Nebula', 83.822, -5.391, 4.0, 1344, '#ffb8dc', 'Nebula'),
];

export function formatRaHms(raDegRaw: number): string {
  const raDeg = ((raDegRaw % 360) + 360) % 360;
  const totalSec = (raDeg / 15) * 3600;
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${s.toFixed(1).padStart(4, '0')}s`;
}

export function formatDecDms(decDeg: number): string {
  const sign = decDeg >= 0 ? '+' : '−';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  const s = Math.floor(((abs - d) * 60 - m) * 60);
  return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}′ ${String(s).padStart(2, '0')}″`;
}

export const CARDINALS: Array<{ label: string; azDeg: number; major: boolean }> = [
  { label: 'N', azDeg: 0, major: true },
  { label: 'NE', azDeg: 45, major: false },
  { label: 'E', azDeg: 90, major: true },
  { label: 'SE', azDeg: 135, major: false },
  { label: 'S', azDeg: 180, major: true },
  { label: 'SW', azDeg: 225, major: false },
  { label: 'W', azDeg: 270, major: true },
  { label: 'NW', azDeg: 315, major: false },
];

