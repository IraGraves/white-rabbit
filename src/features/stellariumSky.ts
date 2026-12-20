/**
 * @file stellariumSky.ts
 * @description Stellarium-Inspired Ground-Observer Planetarium ("Sky View") Mode.
 *
 * Activates automatically whenever the camera is in Surface Mode on Earth, Mars, Moon, Titan,
 * or any planet/moon:
 *  1) Physical Atmospheric Sky Dome Shader (worldScene, renderOrder -100, behind planets/Sun
 *     and over background stars):
 *       - Earth: Rayleigh blue sky, Mie horizon glow, golden-hour & civil/nautical/astronomical
 *         twilight, crystal-clear night sky, AND real-time Total Solar Eclipse darkening +
 *         360 deg twilight horizon + pearlescent radial Solar Corona & Diamond Ring!
 *       - Mars:  Dusty butterscotch daytime sky with authentic blue Mie Martian sunset!
 *       - Titan: Thick golden-orange atmospheric haze.
 *       - Airless worlds (Moon, Mercury, Europa, ...): Pitch-black starry sky at all hours.
 *  2) 3D Horizon-Locked Alt/Az Coordinate Dome Grid (30 deg azimuth meridians, 0/30/60 deg rings, zenith).
 *  3) Stellarium Cardinal Compass Markers (N, NE, E, SE, S, SW, W, NW) pinned to the local 0 deg horizon.
 *  4) Live Sky Object Labels (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Earth) with
 *     real-time altitude above horizon and click-to-look.
 *  5) Compact Bottom Observer Bar with famous observatories & 2026/2027 Total Solar Eclipse
 *     ground-view presets, instant Night/Sunset/Noon solar time jumps, and Stellarium quick toggles.
 */
import * as THREE from 'three';
import { config } from '../config';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { applyScalePreset } from './autoScale';
import {
  CAMERA_MODE_CHANGE_EVENT,
  getCameraMode,
  landOnBodyLatLon,
  pointSurfaceCameraToward,
  setCameraMode,
} from './cameraNavigation';
import { getFocusedObject, getFocusedSurfaceMetrics, showFocusNotification } from './focusMode';

interface SkyPreset {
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

export const STELLARIUM_PRESETS: readonly SkyPreset[] = [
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
    lat: 18.38,
    lon: 77.58,
    azDeg: 270,
    pitchDeg: 14,
    altMeters: 120,
    localSolarHour: 18.1,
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

const SKY_DOME_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_DOME_FRAG = /* glsl */ `
  uniform vec3 uZenithDir;
  uniform vec3 uSunDir;
  uniform float uSunElev;      // sin(sunAltitude) in [-1, +1]
  uniform float uAtmoType;     // 0 = airless, 1 = Earth, 2 = Mars, 3 = Titan, 4 = Venus, 5 = Pluto/Triton tenuous blue haze
  uniform float uTotality;     // 0..1 Total Solar Eclipse darkness & corona factor
  uniform float uDiamondRing;  // 0..1 crisp 2nd/3rd contact diamond flash
  uniform float uEnabled;      // 0..1 atmosphere toggle
  uniform float uTime;

  varying vec3 vWorldDir;

  void main() {
    if (uEnabled < 0.01 || uAtmoType < 0.5) discard;

    vec3 dir = normalize(vWorldDir);
    float cosZen = dot(dir, normalize(uZenithDir));
    // Below local horizon: let solid S2 terrain draw over it; fade gently below -3 deg
    float aboveHorizon = smoothstep(-0.06, 0.02, cosZen);
    if (aboveHorizon < 0.005) discard;

    float h = clamp(cosZen, 0.0, 1.0);
    float cosSun = dot(dir, normalize(uSunDir));
    float sunAngle = acos(clamp(cosSun, -1.0, 1.0));

    // Effective solar illumination depressed dramatically during Total Solar Eclipse!
    float effSunElev = mix(uSunElev, -0.11, uTotality * 0.94);

    float dayFactor = smoothstep(-0.04, 0.24, effSunElev);
    float twilight = smoothstep(-0.30, -0.02, effSunElev) * (1.0 - smoothstep(0.05, 0.26, effSunElev));
    float sunAzAlign = smoothstep(-0.1, 0.95, cosSun);

    vec3 skyCol = vec3(0.0);
    float skyAlpha = 0.0;

    if (uAtmoType < 1.5) {
      // === EARTH: Rayleigh Blue + Mie Horizon + Twilight + Total Solar Eclipse ===
      vec3 dayZenith  = vec3(0.055, 0.23, 0.62);
      vec3 dayHorizon = vec3(0.42, 0.68, 0.94);
      vec3 daySky = mix(dayHorizon, dayZenith, pow(h, 0.52));
      // Mie forward solar aureole
      float mie = pow(max(0.0, cosSun), 12.0) * 0.45 + pow(max(0.0, cosSun), 120.0) * 0.85;
      daySky += vec3(1.0, 0.94, 0.82) * mie * dayFactor;

      // Golden hour & twilight colors
      vec3 twiZenith  = vec3(0.025, 0.055, 0.19);
      vec3 twiHorizon = mix(vec3(0.16, 0.22, 0.42), vec3(0.95, 0.36, 0.14), sunAzAlign);
      vec3 twiSky = mix(twiHorizon, twiZenith, pow(h, 0.38));

      // Night subtle airglow right near horizon
      vec3 nightAirglow = vec3(0.02, 0.05, 0.09) * pow(1.0 - h, 4.5);

      skyCol = daySky * dayFactor + twiSky * twilight + nightAirglow * (1.0 - dayFactor);

      // 360-degree amber sunset horizon ring during Total Solar Eclipse!
      if (uTotality > 0.02) {
        vec3 eclipseHorizon = vec3(0.92, 0.42, 0.16) * pow(1.0 - h, 4.2) * uTotality * 0.72;
        vec3 eclipseZenith  = vec3(0.015, 0.035, 0.11) * uTotality * 0.35;
        skyCol += eclipseHorizon + eclipseZenith;
      }

      // Alpha hides faint stars during daytime, turns crystal-transparent at night & during totality!
      skyAlpha = clamp(
        dayFactor * mix(0.94, 0.78, h) +
        twilight * mix(0.76, 0.28, h) +
        (1.0 - dayFactor) * pow(1.0 - h, 5.0) * 0.14 +
        uTotality * (pow(1.0 - h, 4.0) * 0.38),
        0.0,
        0.96
      );

      // === PEARLESCENT SOLAR CORONA + RADIAL STREAMERS + DIAMOND RING DURING TOTALITY ===
      if (uTotality > 0.05) {
        // Solar angular radius ~ 0.00465 rad (0.266 deg). Streamers stretch to ~3 deg (~0.052 rad).
        float rSun = sunAngle / 0.00465; // in solar radii
        if (rSun < 16.0) {
          // Local polar angle around the Sun for radial helmet streamers & polar plumes
          vec3 refUp = abs(uSunDir.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 tX = normalize(cross(refUp, uSunDir));
          vec3 tY = cross(uSunDir, tX);
          vec3 delta = dir - uSunDir * cosSun;
          float phi = atan(dot(delta, tY), dot(delta, tX));

          float streamer = 0.65 + 0.35 * pow(0.5 + 0.5 * cos(phi * 2.0 + 0.35), 2.0);
          float fineRays = 0.80 + 0.20 * sin(phi * 14.0 + uTime * 0.25) * cos(phi * 9.0 - 0.5);
          float innerCrown = smoothstep(0.92, 1.08, rSun) * exp(-(rSun - 1.0) * 1.45);
          float outerCrown = smoothstep(0.95, 1.25, rSun) * exp(-(rSun - 1.0) * 0.34) * streamer * fineRays;
          float corona = (innerCrown * 1.45 + outerCrown * 0.72) * uTotality;

          // Subtle ruby-rose chromosphere rim right at rSun ~ 1.0
          float chromo = exp(-pow((rSun - 1.02) / 0.09, 2.0)) * uTotality * 0.85;
          vec3 coronaCol = vec3(0.86, 0.94, 1.0) * corona + vec3(1.0, 0.24, 0.48) * chromo;

          // Diamond Ring flash right at 2nd/3rd contact!
          if (uDiamondRing > 0.02) {
            float dAngle = abs(phi - 0.8);
            float dSpot = exp(-pow((rSun - 1.02) / 0.16, 2.0)) * exp(-pow(dAngle / 0.22, 2.0));
            float flare = exp(-abs(rSun - 1.02) * 0.6) * exp(-abs(dAngle) * 2.5) * 0.35;
            coronaCol += vec3(1.0, 0.98, 0.92) * (dSpot * 3.2 + flare) * uDiamondRing;
          }

          skyCol += coronaCol;
          skyAlpha = max(skyAlpha, clamp((corona + chromo) * 1.25, 0.0, 0.98));
        }
      }
    } else if (uAtmoType < 2.5) {
      // === MARS: Dusty Butterscotch Daytime + Authentic Blue Mie Martian Sunset! ===
      vec3 marsDayZen = vec3(0.46, 0.25, 0.14);
      vec3 marsDayHor = vec3(0.76, 0.48, 0.28);
      vec3 marsDay = mix(marsDayHor, marsDayZen, pow(h, 0.55));
      // Real Martian dust Mie scattering shifts sunset glow near the Sun toward cool ice-blue!
      vec3 blueSunset = vec3(0.28, 0.56, 0.92) * pow(max(0.0, cosSun), 6.0) * (twilight + 0.35 * dayFactor);
      vec3 marsTwi = mix(vec3(0.42, 0.24, 0.16), vec3(0.06, 0.07, 0.12), pow(h, 0.45)) + blueSunset;
      skyCol = marsDay * dayFactor + marsTwi * twilight;
      skyAlpha = clamp(dayFactor * 0.78 + twilight * 0.55, 0.0, 0.84);
    } else if (uAtmoType < 3.5) {
      // === TITAN: Thick Golden-Amber Methane/Nitrogen Haze ===
      vec3 titZen = vec3(0.48, 0.30, 0.08);
      vec3 titHor = vec3(0.78, 0.52, 0.16);
      skyCol = mix(titHor, titZen, pow(h, 0.5)) * (0.25 + 0.75 * dayFactor);
      skyAlpha = clamp(0.42 + 0.40 * dayFactor, 0.0, 0.88);
    } else if (uAtmoType < 4.5) {
      // === VENUS: Dense Sulfuric Golden-Cream High-Pressure Cloud Sky ===
      vec3 venZen = vec3(0.68, 0.50, 0.18);
      vec3 venHor = vec3(0.92, 0.72, 0.32);
      skyCol = mix(venHor, venZen, pow(h, 0.48)) * (0.22 + 0.78 * dayFactor);
      skyAlpha = clamp(0.55 + 0.38 * dayFactor, 0.0, 0.94);
    } else {
      // === PLUTO & TRITON: Delicate Ice-Blue Tenuous Nitrogen Horizon Haze (New Horizons style!) ===
      float rim = pow(1.0 - h, 5.2);
      vec3 iceBlue = vec3(0.26, 0.62, 0.96);
      skyCol = iceBlue * rim * (0.45 + 0.55 * max(0.0, dayFactor + twilight));
      skyAlpha = clamp(rim * 0.62, 0.0, 0.65);
    }

    gl_FragColor = vec4(skyCol, skyAlpha * aboveHorizon);
  }
`;

const CARDINALS: Array<{ label: string; azDeg: number; major: boolean }> = [
  { label: 'N', azDeg: 0, major: true },
  { label: 'NE', azDeg: 45, major: false },
  { label: 'E', azDeg: 90, major: true },
  { label: 'SE', azDeg: 135, major: false },
  { label: 'S', azDeg: 180, major: true },
  { label: 'SW', azDeg: 225, major: false },
  { label: 'W', azDeg: 270, major: true },
  { label: 'NW', azDeg: 315, major: false },
];

export interface StellariumSkyDeps {
  worldScene: THREE.Scene;
  camera: THREE.Camera;
  controls: OriginAwareControls;
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
  onSceneSync?: () => void;
}

let activeStellariumController: StellariumSkyController | null = null;

/** Enters Stellarium Sky View on a chosen preset (or Earth Berlin night sky by default). */
export function launchStellariumSkyView(presetId: string = 'berlin'): void {
  activeStellariumController?.applyPreset(presetId);
}

/** Enters Stellarium Sky View on any solid planet, dwarf planet, or moon (auto-framing parent planet if moon!). */
export function enterSkyViewOnBody(bodyName: string): void {
  activeStellariumController?.enterForBody(bodyName);
}

const ECLIPSE_CORONA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ECLIPSE_CORONA_FRAG = /* glsl */ `
  uniform float uTotality;
  uniform float uDiamondRing;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    if (uTotality < 0.04) discard;
    float r = length(vUv);
    if (r > 1.0) discard;

    // Normalized so lunar disc occupies r = 0.0 .. 0.14 of the billboard (~0.27 deg angular radius!)
    float moonR = 0.135;
    float phi = atan(vUv.y, vUv.x);

    // Pitch-black Moon disc cleanly occluding the bright Sun behind it
    if (r < moonR * 0.98) {
      gl_FragColor = vec4(0.01, 0.015, 0.03, clamp(uTotality * 1.15, 0.0, 0.99));
      return;
    }

    float rOut = (r - moonR) / (1.0 - moonR);
    // Equatorial helmet streamers + fine polar magnetic plumes
    float helmet = 0.55 + 0.45 * pow(0.5 + 0.5 * cos(phi * 2.0 + 0.25), 2.2);
    float plumes = 0.78 + 0.22 * sin(phi * 18.0 + uTime * 0.35) * cos(phi * 11.0 - 0.6);
    float innerCrown = exp(-rOut * 8.5) * 1.6;
    float outerCrown = exp(-rOut * 2.6) * helmet * plumes * 0.92;
    float corona = (innerCrown + outerCrown) * uTotality;

    // Ruby-pink chromosphere rim right along the lunar limb
    float chromo = exp(-pow((r - moonR * 1.03) / 0.014, 2.0)) * uTotality * 0.95;
    vec3 col = vec3(0.84, 0.93, 1.0) * corona + vec3(1.0, 0.22, 0.48) * chromo;

    // Blazing Diamond Ring right at 2nd/3rd contact
    if (uDiamondRing > 0.02) {
      float dAng = abs(atan(sin(phi - 0.75), cos(phi - 0.75)));
      float dSpot = exp(-pow((r - moonR * 1.04) / 0.032, 2.0)) * exp(-pow(dAng / 0.26, 2.0));
      float ray = exp(-rOut * 3.0) * exp(-pow(dAng / 0.12, 2.0)) * 0.65;
      col += vec3(1.0, 0.98, 0.92) * (dSpot * 3.4 + ray) * uDiamondRing;
    }

    float edgeFade = 1.0 - smoothstep(0.72, 1.0, r);
    float alpha = clamp((corona + chromo + uDiamondRing * 0.4) * edgeFade, 0.0, 0.98);
    gl_FragColor = vec4(col, alpha);
  }
`;

export class StellariumSkyController {
  private deps: StellariumSkyDeps;

  // 3D Atmospheric Sky Dome (centered on camera at origin in worldScene)
  private skyDomeMesh: THREE.Mesh;
  private skyDomeMat: THREE.ShaderMaterial;

  // Foreground Total Solar Eclipse Corona + Black Moon Occulter billboard (visible only during totality)
  private eclipseBillboard: THREE.Mesh;
  private eclipseBillboardMat: THREE.ShaderMaterial;

  // 3D Horizon-aligned Alt/Az Coordinate Grid
  private altAzGrid: THREE.LineSegments;
  private altAzGridMat: THREE.LineBasicMaterial;

  // DOM Overlays: Cardinal Compass + Sky Planet Markers + Compact Observer Bar
  private overlayRoot: HTMLDivElement;
  private cardinalEls: HTMLDivElement[] = [];
  private planetLabelPool: HTMLButtonElement[] = [];
  private barEl: HTMLDivElement;

  private showAtmosphere = true;
  private showAltAzGrid = false;
  private showCompass = true;
  private showSkyLabels = true;

  private elapsed = 0;
  private lastHudUpdate = 0;
  private lastBodyName = '';
  private lastLatDeg = 0;
  private lastLonDeg = 0;

  private tmpNormal = new THREE.Vector3();
  private tmpNorth = new THREE.Vector3();
  private tmpEast = new THREE.Vector3();
  private tmpSunDir = new THREE.Vector3();
  private tmpMoonDir = new THREE.Vector3();
  private tmpVec = new THREE.Vector3();
  private tmpQuat = new THREE.Quaternion();
  private tmpMat = new THREE.Matrix4();

  constructor(deps: StellariumSkyDeps) {
    this.deps = deps;
    activeStellariumController = this;

    // 1) Atmospheric Sky Dome (worldScene origin, rendered before planets/Sun, after background stars)
    const domeGeo = new THREE.SphereGeometry(250, 64, 32);
    this.skyDomeMat = new THREE.ShaderMaterial({
      vertexShader: SKY_DOME_VERT,
      fragmentShader: SKY_DOME_FRAG,
      uniforms: {
        uZenithDir: { value: new THREE.Vector3(0, 1, 0) },
        uSunDir: { value: new THREE.Vector3(1, 0, 0) },
        uSunElev: { value: -0.5 },
        uAtmoType: { value: 1.0 },
        uTotality: { value: 0.0 },
        uDiamondRing: { value: 0.0 },
        uEnabled: { value: 1.0 },
        uTime: { value: 0.0 },
      },
      side: THREE.BackSide,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.skyDomeMesh = new THREE.Mesh(domeGeo, this.skyDomeMat);
    this.skyDomeMesh.name = 'StellariumSkyDome';
    this.skyDomeMesh.frustumCulled = false;
    this.skyDomeMesh.renderOrder = -100;
    this.skyDomeMesh.visible = false;
    deps.worldScene.add(this.skyDomeMesh);

    // 1b) Foreground Total Solar Eclipse Corona + Black Lunar Disc billboard (rendered over Sun during totality)
    const corGeo = new THREE.PlaneGeometry(1, 1);
    this.eclipseBillboardMat = new THREE.ShaderMaterial({
      vertexShader: ECLIPSE_CORONA_VERT,
      fragmentShader: ECLIPSE_CORONA_FRAG,
      uniforms: {
        uTotality: { value: 0 },
        uDiamondRing: { value: 0 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.eclipseBillboard = new THREE.Mesh(corGeo, this.eclipseBillboardMat);
    this.eclipseBillboard.name = 'StellariumEclipseCorona';
    this.eclipseBillboard.frustumCulled = false;
    this.eclipseBillboard.renderOrder = 60;
    this.eclipseBillboard.visible = false;
    deps.worldScene.add(this.eclipseBillboard);

    // 2) Horizon-locked Alt/Az Coordinate Dome Grid (in local ENU space: +X=East, +Y=Zenith, -Z=North)
    this.altAzGridMat = new THREE.LineBasicMaterial({
      color: 0x3ec8ff,
      transparent: true,
      opacity: 0.24,
      depthTest: false,
      depthWrite: false,
    });
    this.altAzGrid = this.buildAltAzGrid(240);
    this.altAzGrid.renderOrder = -95;
    this.altAzGrid.visible = false;
    deps.worldScene.add(this.altAzGrid);

    // 3) DOM Overlay layer for Cardinal Compass & Sky Object Labels
    this.overlayRoot = document.createElement('div');
    this.overlayRoot.className = 'stellarium-overlay-layer';
    this.overlayRoot.style.display = 'none';
    document.body.appendChild(this.overlayRoot);

    for (const c of CARDINALS) {
      const el = document.createElement('div');
      el.className = `stellarium-cardinal${c.major ? ' major' : ''}`;
      el.textContent = c.label;
      this.overlayRoot.appendChild(el);
      this.cardinalEls.push(el);
    }

    for (let i = 0; i < 12; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stellarium-sky-label';
      btn.style.display = 'none';
      this.overlayRoot.appendChild(btn);
      this.planetLabelPool.push(btn);
    }

    // 4) Compact Stellarium Bottom Observer Bar (only shown in Surface mode)
    this.barEl = document.createElement('div');
    this.barEl.className = 'stellarium-bar';
    const presetOpts = STELLARIUM_PRESETS.map(
      (p) => `<option value="${p.id}">${p.label}</option>`
    ).join('');
    this.barEl.innerHTML = `
      <div class="st-bar-top">
        <div class="st-telemetry" id="st-telemetry">🔭 Sky View</div>
        <select id="st-preset" class="st-select" title="Teleport to Observatory or Eclipse site">
          <option value="">📍 Jump to Sky Location…</option>
          ${presetOpts}
        </select>
      </div>
      <div class="st-bar-controls">
        <button type="button" class="st-pill active" id="st-btn-atmo" title="Toggle daytime atmosphere (A)">🌫️ Sky</button>
        <button type="button" class="st-pill" id="st-btn-const" title="Toggle constellation lines">✨ Constellations</button>
        <button type="button" class="st-pill" id="st-btn-grid" title="Toggle Alt/Az dome grid (Z)">🌐 Grid</button>
        <button type="button" class="st-pill active" id="st-btn-compass" title="Toggle N/E/S/W horizon compass">🧭 Compass</button>
        <button type="button" class="st-pill active" id="st-btn-labels" title="Toggle planet & Moon sky labels">🏷️ Planets</button>
        <span class="st-sep"></span>
        <button type="button" class="st-pill" id="st-btn-night" title="Jump to local midnight for starry night sky">🌙 Night</button>
        <button type="button" class="st-pill" id="st-btn-sunset" title="Jump to local sunset / golden hour">🌅 Sunset</button>
        <button type="button" class="st-pill st-pill-exit" id="st-btn-orbit" title="Leave Surface Mode back to Orbit">🚀 Orbit</button>
      </div>
    `;
    document.body.appendChild(this.barEl);
    this.wireBarEvents();

    window.addEventListener(CAMERA_MODE_CHANGE_EVENT, () => this.syncVisibility());
    this.syncVisibility();
  }

  private buildAltAzGrid(radius: number): THREE.LineSegments {
    const pts: number[] = [];
    const pushSeg = (az0: number, alt0: number, az1: number, alt1: number) => {
      const a0 = THREE.MathUtils.degToRad(az0);
      const e0 = THREE.MathUtils.degToRad(alt0);
      const a1 = THREE.MathUtils.degToRad(az1);
      const e1 = THREE.MathUtils.degToRad(alt1);
      // Local ENU basis: +X = East, +Y = Zenith, -Z = North
      pts.push(
        radius * Math.cos(e0) * Math.sin(a0),
        radius * Math.sin(e0),
        -radius * Math.cos(e0) * Math.cos(a0),
        radius * Math.cos(e1) * Math.sin(a1),
        radius * Math.sin(e1),
        -radius * Math.cos(e1) * Math.cos(a1)
      );
    };
    // Altitude rings every 15° (0°, 15°, 30°, 45°, 60°, 75°) — matching Stellarium's clean Alt/Az dome grid
    for (const alt of [0, 15, 30, 45, 60, 75]) {
      for (let az = 0; az < 360; az += 5) {
        pushSeg(az, alt, az + 5, alt);
      }
    }
    // Azimuth meridians every 15° from horizon (0°) to 75° (and every 30° up to zenith 90° to avoid pole clutter)
    for (let az = 0; az < 360; az += 15) {
      const topAlt = az % 30 === 0 ? 90 : 75;
      for (let alt = 0; alt < topAlt; alt += 5) {
        pushSeg(az, alt, az, alt + 5);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(geo, this.altAzGridMat);
    lines.frustumCulled = false;
    return lines;
  }

  private wireBarEvents(): void {
    const presetSel = this.barEl.querySelector('#st-preset') as HTMLSelectElement;
    presetSel.addEventListener('change', () => {
      const id = presetSel.value;
      if (id) {
        this.applyPreset(id);
        presetSel.value = '';
      }
    });

    const btnAtmo = this.barEl.querySelector('#st-btn-atmo') as HTMLButtonElement;
    const btnConst = this.barEl.querySelector('#st-btn-const') as HTMLButtonElement;
    const btnGrid = this.barEl.querySelector('#st-btn-grid') as HTMLButtonElement;
    const btnCompass = this.barEl.querySelector('#st-btn-compass') as HTMLButtonElement;
    const btnLabels = this.barEl.querySelector('#st-btn-labels') as HTMLButtonElement;

    btnAtmo.addEventListener('click', () => {
      this.showAtmosphere = !this.showAtmosphere;
      btnAtmo.classList.toggle('active', this.showAtmosphere);
    });
    btnConst.addEventListener('click', () => {
      config.showZodiacs = !config.showZodiacs;
      config.showAsterisms = config.showZodiacs;
      btnConst.classList.toggle('active', config.showZodiacs);
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    });
    btnGrid.addEventListener('click', () => {
      this.showAltAzGrid = !this.showAltAzGrid;
      btnGrid.classList.toggle('active', this.showAltAzGrid);
    });
    btnCompass.addEventListener('click', () => {
      this.showCompass = !this.showCompass;
      btnCompass.classList.toggle('active', this.showCompass);
    });
    btnLabels.addEventListener('click', () => {
      this.showSkyLabels = !this.showSkyLabels;
      btnLabels.classList.toggle('active', this.showSkyLabels);
    });

    this.barEl.querySelector('#st-btn-night')?.addEventListener('click', () => {
      this.jumpToLocalSolarHour(23.2);
      showFocusNotification('🌙 Local Night Sky');
    });
    this.barEl.querySelector('#st-btn-sunset')?.addEventListener('click', () => {
      this.jumpToLocalSolarHour(18.6);
      showFocusNotification('🌅 Local Golden Hour / Sunset');
    });
    this.barEl.querySelector('#st-btn-orbit')?.addEventListener('click', () => {
      setCameraMode('orbit');
    });
  }

  /** Shifts `config.date` cleanly to the chosen approximate local solar hour at the observer's current longitude. */
  private jumpToLocalSolarHour(targetLocalHour: number): void {
    const d = new Date(config.date.getTime());
    const utcHours = ((targetLocalHour - this.lastLonDeg / 15) % 24 + 24) % 24;
    const h = Math.floor(utcHours);
    const m = Math.floor((utcHours - h) * 60);
    d.setUTCHours(h, m, 0, 0);
    config.date.setTime(d.getTime());
  }

  /** Finds any planet or moon wrapper by case-insensitive name, along with its parent planet name if it is a moon. */
  private findBodyWithParent(bodyName: string): {
    mesh: THREE.Object3D;
    name: string;
    parentName: string | null;
  } | null {
    const low = bodyName.trim().toLowerCase();
    for (const p of this.deps.planets) {
      if (p.data.name.toLowerCase() === low) {
        return { mesh: p.mesh, name: p.data.name, parentName: null };
      }
      for (const m of p.moons ?? []) {
        if (m.data.name.toLowerCase() === low) {
          return { mesh: m.mesh, name: m.data.name, parentName: p.data.name };
        }
      }
    }
    return null;
  }

  /**
   * Lands on the side of `bodyName` facing `lookTargetName` (offset slightly in latitude/longitude so the
   * target hangs majestically ~26-34 deg above the terrain horizon!) and points the Sky View camera right at it.
   */
  private landFacingBody(
    bodyName: string,
    lookTargetName: string,
    altMeters: number,
    label: string
  ): void {
    const selfInfo = this.findBodyWithParent(bodyName);
    const targetInfo =
      lookTargetName.toLowerCase() === 'sun'
        ? { mesh: this.deps.sun, name: 'Sun', parentName: null }
        : this.findBodyWithParent(lookTargetName);
    if (!selfInfo || !targetInfo) {
      landOnBodyLatLon(bodyName, 18, 0, { azimuthDeg: 180, pitchDeg: 26, altMeters, skyView: true, label });
      return;
    }

    selfInfo.mesh.updateWorldMatrix(true, false);
    targetInfo.mesh.updateWorldMatrix(true, false);
    const selfPos = new THREE.Vector3();
    const tgtPos = new THREE.Vector3();
    selfInfo.mesh.getWorldPosition(selfPos);
    targetInfo.mesh.getWorldPosition(tgtPos);

    // Sub-target direction in self's local coordinates
    const toTgtWorld = tgtPos.clone().sub(selfPos).normalize();
    const selfQuat = new THREE.Quaternion();
    selfInfo.mesh.getWorldQuaternion(selfQuat);
    const subTgtLocal = toTgtWorld.clone().applyQuaternion(selfQuat.clone().invert()).normalize();

    const subLat = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, subTgtLocal.y))));
    const subLon = THREE.MathUtils.radToDeg(Math.atan2(-subTgtLocal.z, subTgtLocal.x));

    // Offset observer ~56 deg away from sub-target point so target hovers majestically ~34 deg above the horizon!
    const obsLat = Math.max(-72, Math.min(72, subLat + (subLat > 20 ? -38 : 38)));
    const obsLon = (((subLon + 36 + 180) % 360) + 360) % 360 - 180;

    landOnBodyLatLon(bodyName, obsLat, obsLon, {
      altMeters,
      pitchDeg: 28,
      skyView: true,
      label,
    });

    window.setTimeout(() => {
      targetInfo.mesh.updateWorldMatrix(true, false);
      const tPos2 = new THREE.Vector3();
      targetInfo.mesh.getWorldPosition(tPos2);
      const dir = tPos2.sub(this.deps.camera.position).normalize();
      pointSurfaceCameraToward(dir);
    }, 80);
  }

  /** Ensures the target solid world (dwarf planet, major moon, small moon, etc.) is visible before landing on it. */
  private ensureBodyVisible(bodyName: string): void {
    const low = bodyName.trim().toLowerCase();
    let changed = false;
    for (const p of this.deps.planets) {
      if (p.data.name.toLowerCase() === low) {
        if (p.data.type === 'dwarf' && !config.showDwarfPlanets) {
          config.showDwarfPlanets = true;
          changed = true;
        }
        p.mesh.visible = true;
        if (p.group) p.group.visible = true;
        break;
      }
      for (const m of p.moons ?? []) {
        if (m.data.name.toLowerCase() === low) {
          if (!config.showMajorMoons) {
            config.showMajorMoons = true;
            changed = true;
          }
          if (!config.showSmallMoons) {
            config.showSmallMoons = true;
            changed = true;
          }
          if (p.data.type === 'dwarf' && !config.showDwarfPlanets) {
            config.showDwarfPlanets = true;
            changed = true;
          }
          m.mesh.visible = true;
          if (m.group) (m.group as THREE.Object3D).visible = true;
          p.mesh.visible = true;
          if (p.group) p.group.visible = true;
          break;
        }
      }
    }
    if (changed) {
      this.deps.onSceneSync?.();
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    }
  }

  public enterForBody(bodyName: string): void {
    this.ensureBodyVisible(bodyName);
    const low = bodyName.trim().toLowerCase();
    // Match curated preset first if one exists for this world
    const presetMatch = STELLARIUM_PRESETS.find(
      (p) => p.body.toLowerCase() === low && !p.snapToUmbra
    );
    if (presetMatch) {
      this.applyPreset(presetMatch.id);
      return;
    }

    // Always use 1:1 Realistic Scale in Sky View so apparent planet/ring/Sun sizes are 100% authentic!
    applyScalePreset('Realistic');
    const info = this.findBodyWithParent(bodyName);
    if (info?.parentName) {
      window.setTimeout(() => {
        this.landFacingBody(info.name, info.parentName!, 65, `${info.name} · ${info.parentName} in Sky`);
      }, 120);
      return;
    }
    landOnBodyLatLon(bodyName, 20, 0, {
      azimuthDeg: 180,
      pitchDeg: 26,
      skyView: true,
      label: `${bodyName} · Sky View`,
    });
  }

  public applyPreset(presetId: string): void {
    const preset = STELLARIUM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    // Ensure the target moon / dwarf planet is visible even if Major/Small Moons or Dwarf Planets were OFF!
    this.ensureBodyVisible(preset.body);
    if (preset.pointAtBody) this.ensureBodyVisible(preset.pointAtBody);

    // Always use 1:1 Realistic Scale in Sky View so Sun (0.53°), Moon, Saturn rings, Jupiter & eclipses have exact real angular size!
    applyScalePreset('Realistic');

    if (preset.jumpDate) {
      const dt = new Date(preset.jumpDate);
      if (!Number.isNaN(dt.getTime())) config.date.setTime(dt.getTime());
    } else if (typeof preset.localSolarHour === 'number') {
      this.lastLonDeg = preset.lon;
      this.jumpToLocalSolarHour(preset.localSolarHour);
    }
    if (typeof preset.simSpeed === 'number') {
      config.simulationSpeed = preset.simSpeed;
    }

    if (preset.pointAtBody) {
      // Wait 2 frames for 1:1 Realistic Scale to settle, then land on the dramatic hemisphere facing the parent planet!
      window.setTimeout(() => {
        this.landFacingBody(preset.body, preset.pointAtBody!, preset.altMeters ?? 70, preset.label);
      }, 140);
      return;
    }

    landOnBodyLatLon(preset.body, preset.lat, preset.lon, {
      azimuthDeg: preset.azDeg,
      pitchDeg: preset.pitchDeg,
      altMeters: preset.altMeters,
      label: preset.label,
      skyView: true,
    });

    if (preset.snapToUmbra) {
      // Wait 2 frames for updatePlanets(date) + 1:1 Realistic Scale to settle, then land on the EXACT 3D Sun->Moon umbra centerline!
      window.setTimeout(() => {
        const earthW = this.deps.planets.find((p) => p.data.name === 'Earth');
        const moonW = earthW?.moons?.find((m) => m.data.name === 'Moon');
        if (!earthW || !moonW) return;
        this.deps.sun.updateWorldMatrix(true, false);
        earthW.mesh.updateWorldMatrix(true, false);
        moonW.mesh.updateWorldMatrix(true, false);

        const sPos = new THREE.Vector3();
        const ePos = new THREE.Vector3();
        const mPos = new THREE.Vector3();
        const eScale = new THREE.Vector3();
        this.deps.sun.getWorldPosition(sPos);
        earthW.mesh.getWorldPosition(ePos);
        moonW.mesh.getWorldPosition(mPos);
        earthW.mesh.getWorldScale(eScale);
        const eRad = (earthW.data.radius || 1) * Math.max(eScale.x, eScale.y, eScale.z);

        const dir = mPos.clone().sub(sPos).normalize();
        const oc = sPos.clone().sub(ePos);
        const b = oc.dot(dir);
        const c = oc.lengthSq() - eRad * eRad;
        const disc = b * b - c;
        if (disc >= 0) {
          const tHit = -b - Math.sqrt(disc);
          const hitWorld = sPos.clone().addScaledVector(dir, tHit);
          const hitLocal = earthW.mesh.worldToLocal(hitWorld.clone()).normalize();
          const umbraLat = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, hitLocal.y))));
          const umbraLon = THREE.MathUtils.radToDeg(Math.atan2(-hitLocal.z, hitLocal.x));
          landOnBodyLatLon('Earth', umbraLat, umbraLon, {
            altMeters: 90,
            pitchDeg: 20,
            skyView: true,
            label: preset.label,
          });
          window.setTimeout(() => {
            this.deps.sun.updateWorldMatrix(true, false);
            const sp2 = new THREE.Vector3();
            this.deps.sun.getWorldPosition(sp2);
            pointSurfaceCameraToward(sp2.sub(this.deps.camera.position).normalize());
          }, 60);
          return;
        }
        pointSurfaceCameraToward(sPos.sub(this.deps.camera.position).normalize());
      }, 200);
    } else if (preset.pointAtSun) {
      window.setTimeout(() => {
        this.landFacingBody(preset.body, 'Sun', preset.altMeters ?? 120, preset.label);
      }, 140);
    }
  }

  private syncVisibility(): void {
    const active = getCameraMode() === 'surface';
    this.skyDomeMesh.visible = active && this.showAtmosphere;
    if (!active) this.eclipseBillboard.visible = false;
    this.altAzGrid.visible = active && this.showAltAzGrid;
    this.overlayRoot.style.display = active ? 'block' : 'none';
    this.barEl.classList.toggle('visible', active);
    const btnConst = this.barEl.querySelector('#st-btn-const');
    btnConst?.classList.toggle('active', config.showZodiacs);
  }

  private getAtmoType(bodyName: string): number {
    const low = bodyName.toLowerCase();
    if (low === 'earth') return 1.0;
    if (low === 'mars') return 2.0;
    if (low === 'titan') return 3.0;
    if (low === 'venus') return 4.0;
    if (low === 'pluto' || low === 'triton') return 5.0;
    return 0.0;
  }

  public update(deltaSec: number): void {
    const isSurface = getCameraMode() === 'surface';
    if (!isSurface) {
      if (this.skyDomeMesh.visible) this.syncVisibility();
      return;
    }

    const focused = getFocusedObject();
    const metrics = getFocusedSurfaceMetrics(this.deps.camera, this.deps.controls);
    if (!focused || !metrics) return;

    this.elapsed += Math.min(0.1, Math.max(0.001, deltaSec));
    const bodyName = String(focused.data.name ?? '');
    this.lastBodyName = bodyName;
    const atmoType = this.getAtmoType(bodyName);

    // Compute exact local ENU frame (East, Zenith, North) in world space
    focused.mesh.updateWorldMatrix(true, false);
    focused.mesh.getWorldQuaternion(this.tmpQuat);
    this.tmpNormal.copy(metrics.surfaceNormal).normalize();

    const bodyNorth = new THREE.Vector3(0, 1, 0).applyQuaternion(this.tmpQuat).normalize();
    this.tmpNorth.copy(bodyNorth).addScaledVector(this.tmpNormal, -bodyNorth.dot(this.tmpNormal));
    if (this.tmpNorth.lengthSq() < 1e-6) {
      this.tmpNorth.set(1, 0, 0).applyQuaternion(this.tmpQuat);
      this.tmpNorth.addScaledVector(this.tmpNormal, -this.tmpNorth.dot(this.tmpNormal));
    }
    this.tmpNorth.normalize();
    this.tmpEast.crossVectors(this.tmpNorth, this.tmpNormal).normalize();

    // Observer planetographic lat/lon
    const invBodyQuat = this.tmpQuat.clone().invert();
    const localNormal = this.tmpNormal.clone().applyQuaternion(invBodyQuat).normalize();
    this.lastLatDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, localNormal.y))));
    this.lastLonDeg = THREE.MathUtils.radToDeg(Math.atan2(-localNormal.z, localNormal.x));

    // Exact Sun direction from camera (camera is at worldScene origin!)
    this.deps.sun.updateWorldMatrix(true, false);
    this.deps.sun.getWorldPosition(this.tmpSunDir);
    this.tmpSunDir.sub(this.deps.camera.position).normalize();
    const sunElevSin = this.tmpSunDir.dot(this.tmpNormal);

    // Check real-time Total Solar Eclipse geometry when standing on Earth!
    let totality = 0;
    let diamondRing = 0;
    if (atmoType === 1.0 && sunElevSin > -0.05) {
      const earthW = this.deps.planets.find((p) => p.data.name === 'Earth');
      const moonW = earthW?.moons?.find((m) => m.data.name === 'Moon');
      if (moonW) {
        moonW.mesh.updateWorldMatrix(true, false);
        moonW.mesh.getWorldPosition(this.tmpMoonDir);
        this.tmpMoonDir.sub(this.deps.camera.position).normalize();
        const angSepDeg = THREE.MathUtils.radToDeg(
          Math.acos(Math.max(-1, Math.min(1, this.tmpSunDir.dot(this.tmpMoonDir))))
        );
        // Solar angular radius ~0.266 deg, Moon ~0.26..0.28 deg -> Totality when centers within ~0.18 deg!
        if (angSepDeg < 0.85) {
          totality = Math.max(0, Math.min(1, (0.55 - angSepDeg) / 0.42));
          // Diamond ring peaks sharply right at the edge of totality (~0.10..0.26 deg)
          diamondRing = Math.exp(-Math.pow((angSepDeg - 0.18) / 0.08, 2));
        }
      }
    }

    // 1) Update Sky Dome uniforms
    this.skyDomeMesh.position.copy(this.deps.camera.position);
    this.skyDomeMesh.visible = this.showAtmosphere && atmoType > 0.5;
    if (this.skyDomeMesh.visible) {
      this.skyDomeMat.uniforms.uZenithDir.value.copy(this.tmpNormal);
      this.skyDomeMat.uniforms.uSunDir.value.copy(this.tmpSunDir);
      this.skyDomeMat.uniforms.uSunElev.value = sunElevSin;
      this.skyDomeMat.uniforms.uAtmoType.value = atmoType;
      this.skyDomeMat.uniforms.uTotality.value = totality;
      this.skyDomeMat.uniforms.uDiamondRing.value = diamondRing;
      this.skyDomeMat.uniforms.uEnabled.value = 1.0;
      this.skyDomeMat.uniforms.uTime.value = this.elapsed;
    }

    // 1b) Foreground Total Solar Eclipse Corona + Black Lunar Silhouette right over the Sun
    if (totality > 0.05 && atmoType === 1.0) {
      const distCor = 180;
      // Full billboard spans ~4.2 deg (~15x solar radius) so coronal streamers sweep gracefully across the sky
      const quadSize = 2 * distCor * Math.tan(THREE.MathUtils.degToRad(2.2));
      this.eclipseBillboard.visible = true;
      this.eclipseBillboard.position
        .copy(this.deps.camera.position)
        .addScaledVector(this.tmpSunDir, distCor);
      this.eclipseBillboard.scale.set(quadSize, quadSize, 1);
      this.eclipseBillboard.lookAt(this.deps.camera.position);
      this.eclipseBillboardMat.uniforms.uTotality.value = totality;
      this.eclipseBillboardMat.uniforms.uDiamondRing.value = diamondRing;
      this.eclipseBillboardMat.uniforms.uTime.value = this.elapsed;
    } else {
      this.eclipseBillboard.visible = false;
    }

    // 2) Align 3D Alt/Az Grid to local ENU basis (+X = East, +Y = Zenith, +Z = South = -North)
    this.altAzGrid.visible = this.showAltAzGrid;
    if (this.showAltAzGrid) {
      const south = this.tmpNorth.clone().negate();
      this.tmpMat.makeBasis(this.tmpEast, this.tmpNormal, south);
      this.altAzGrid.position.copy(this.deps.camera.position);
      this.altAzGrid.quaternion.setFromRotationMatrix(this.tmpMat);
    }

    // 3) Project Cardinal Compass Labels along true local 0° horizon
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < CARDINALS.length; i++) {
      const el = this.cardinalEls[i];
      if (!this.showCompass) {
        el.style.display = 'none';
        continue;
      }
      const azRad = THREE.MathUtils.degToRad(CARDINALS[i].azDeg);
      this.tmpVec
        .copy(this.tmpNorth)
        .multiplyScalar(Math.cos(azRad))
        .addScaledVector(this.tmpEast, Math.sin(azRad))
        .addScaledVector(this.tmpNormal, 0.015) // sit just cleanly above the horizon line
        .normalize()
        .multiplyScalar(200)
        .add(this.deps.camera.position);
      this.tmpVec.project(this.deps.camera);
      if (this.tmpVec.z > -1 && this.tmpVec.z < 1 && Math.abs(this.tmpVec.x) <= 1.04 && Math.abs(this.tmpVec.y) <= 1.04) {
        const sx = (this.tmpVec.x * 0.5 + 0.5) * w;
        const sy = (-this.tmpVec.y * 0.5 + 0.5) * h;
        el.style.display = 'block';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      } else {
        el.style.display = 'none';
      }
    }

    // 4) Project Live Sky Object Labels (Sun, Moon & bright planets above local horizon)
    let poolIdx = 0;
    if (this.showSkyLabels) {
      const skyTargets: Array<{ name: string; mesh: THREE.Object3D; icon: string }> = [
        { name: 'Sun', mesh: this.deps.sun, icon: '☀️' },
      ];
      for (const p of this.deps.planets) {
        const standingOnItsMoon = (p.moons ?? []).some((m) => m.mesh === focused.mesh);
        if (p.mesh === focused.mesh || standingOnItsMoon) {
          // Show parent planet (when standing on one of its moons!) + major sibling moons in the sky
          if (standingOnItsMoon) {
            skyTargets.push({ name: p.data.name, mesh: p.mesh, icon: '🪐' });
          }
          for (const m of p.moons ?? []) {
            if (m.mesh === focused.mesh) continue;
            if (
              ['Moon', 'Phobos', 'Deimos', 'Io', 'Europa', 'Ganymede', 'Callisto', 'Titan', 'Enceladus', 'Rhea', 'Dione', 'Tethys', 'Mimas', 'Iapetus', 'Triton', 'Charon'].includes(
                m.data.name
              )
            ) {
              skyTargets.push({ name: m.data.name, mesh: m.mesh, icon: '🌙' });
            }
          }
          continue;
        }
        if (['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'].includes(p.data.name)) {
          skyTargets.push({ name: p.data.name, mesh: p.mesh, icon: '🪐' });
        }
      }

      for (const item of skyTargets) {
        if (poolIdx >= this.planetLabelPool.length) break;
        item.mesh.updateWorldMatrix(true, false);
        item.mesh.getWorldPosition(this.tmpVec);
        const toObj = this.tmpVec.clone().sub(this.deps.camera.position);
        const dist = toObj.length();
        if (dist < 1e-6) continue;
        toObj.divideScalar(dist);
        const geomAltDeg = THREE.MathUtils.radToDeg(
          Math.asin(Math.max(-1, Math.min(1, toObj.dot(this.tmpNormal))))
        );
        // Apply Saemundsson standard atmospheric refraction on Earth when Sky Atmosphere is active
        // (matching Stellarium's apparent refracted altitude near the horizon: ~+0.57° at 0°, +0.33° at 1.3°)
        let altDeg = geomAltDeg;
        if (atmoType === 1.0 && this.showAtmosphere && geomAltDeg > -1.0 && geomAltDeg < 89.5) {
          const rArcMin =
            1.02 / Math.tan(THREE.MathUtils.degToRad(geomAltDeg + 10.3 / (geomAltDeg + 5.11)));
          altDeg = geomAltDeg + Math.max(0, rArcMin / 60);
        }
        if (altDeg < -1.5) continue; // Below local horizon

        const horizObj = toObj.clone().addScaledVector(this.tmpNormal, -toObj.dot(this.tmpNormal));
        let objAzDeg = 0;
        if (horizObj.lengthSq() > 1e-8) {
          horizObj.normalize();
          objAzDeg =
            (THREE.MathUtils.radToDeg(
              Math.atan2(horizObj.dot(this.tmpEast), horizObj.dot(this.tmpNorth))
            ) +
              360) %
            360;
        }

        const proj = this.deps.camera.position.clone().addScaledVector(toObj, 200).project(this.deps.camera);
        if (proj.z <= -1 || proj.z >= 1 || Math.abs(proj.x) > 0.96 || Math.abs(proj.y) > 0.92) continue;

        const btn = this.planetLabelPool[poolIdx++];
        const sx = (proj.x * 0.5 + 0.5) * w;
        const sy = (-proj.y * 0.5 + 0.5) * h;
        btn.style.display = 'inline-flex';
        btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${(sy - 18).toFixed(1)}px, 0) translate(-50%, -100%)`;
        btn.textContent = `${item.icon} ${item.name} · ${altDeg >= 0 ? '+' : ''}${altDeg.toFixed(1)}°`;
        btn.title = `${item.name} — Az ${objAzDeg.toFixed(1)}° · Alt ${altDeg >= 0 ? '+' : ''}${altDeg.toFixed(2)}°`;
        const dirSnap = toObj.clone();
        btn.onclick = () => pointSurfaceCameraToward(dirSnap);
      }
    }
    for (let i = poolIdx; i < this.planetLabelPool.length; i++) {
      this.planetLabelPool[i].style.display = 'none';
    }

    // 5) Throttled HUD Telemetry (4 Hz)
    const now = performance.now();
    if (now - this.lastHudUpdate > 240) {
      this.lastHudUpdate = now;
      const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.deps.camera.quaternion).normalize();
      const lookAlt = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, camFwd.dot(this.tmpNormal)))));
      const horiz = camFwd.clone().addScaledVector(this.tmpNormal, -camFwd.dot(this.tmpNormal));
      let lookAz = 0;
      if (horiz.lengthSq() > 1e-6) {
        horiz.normalize();
        lookAz = (THREE.MathUtils.radToDeg(Math.atan2(horiz.dot(this.tmpEast), horiz.dot(this.tmpNorth))) + 360) % 360;
      }
      const sunAltDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, sunElevSin))));
      let phaseTag = '🌙 Night';
      if (totality > 0.45) phaseTag = '🌑 TOTALITY!';
      else if (sunAltDeg > 6) phaseTag = '☀️ Day';
      else if (sunAltDeg > -6) phaseTag = '🌅 Twilight';
      else if (sunAltDeg > -18) phaseTag = '🌌 Astro Twilight';

      const latStr = `${Math.abs(this.lastLatDeg).toFixed(1)}°${this.lastLatDeg >= 0 ? 'N' : 'S'}`;
      const lonStr = `${Math.abs(this.lastLonDeg).toFixed(1)}°${this.lastLonDeg >= 0 ? 'E' : 'W'}`;
      const telEl = this.barEl.querySelector('#st-telemetry');
      if (telEl) {
        telEl.textContent = `🔭 ${this.lastBodyName} (${latStr}, ${lonStr}) · Az ${Math.round(lookAz)}° · Alt ${lookAlt >= 0 ? '+' : ''}${Math.round(lookAlt)}° · ${phaseTag}`;
      }
    }
  }

  public dispose(): void {
    this.deps.worldScene.remove(this.skyDomeMesh);
    this.deps.worldScene.remove(this.eclipseBillboard);
    this.deps.worldScene.remove(this.altAzGrid);
    this.skyDomeMesh.geometry.dispose();
    this.skyDomeMat.dispose();
    this.eclipseBillboard.geometry.dispose();
    this.eclipseBillboardMat.dispose();
    this.altAzGrid.geometry.dispose();
    this.altAzGridMat.dispose();
    this.overlayRoot.remove();
    this.barEl.remove();
  }
}
