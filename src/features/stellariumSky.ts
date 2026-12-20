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
import { html, rawHtml } from '../utils/safeHtml';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { applyScalePreset } from './autoScale';
import {
  CAMERA_MODE_CHANGE_EVENT,
  getCameraMode,
  getSurfaceFovDeg,
  landOnBodyLatLon,
  pointSurfaceCameraToward,
  resetSurfaceFov,
  setCameraMode,
  setSurfaceFovDeg,
} from './cameraNavigation';
import { getFocusedObject, getFocusedSurfaceMetrics, showFocusNotification } from './focusMode';
import { AU_TO_SCENE } from '../config';
import {
  computeAstroCalc,
  CONSTELLATION_LABELS,
  getActiveMeteorShowers,
  MeteorShowerSystem,
  WORLD_CITIES,
} from './skyViewExtras';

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
  uniform vec3 uMoonDir;
  uniform float uMoonIllum;    // 0..1 illuminated Moon fraction (above horizon on Earth)
  uniform float uLunarEclipse; // 0..1 Total Lunar Eclipse (Blood Moon copper umbra)
  uniform float uBortle;       // 1..9 light pollution Bortle scale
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
    vec3 zen = normalize(uZenithDir);
    vec3 sunD = normalize(uSunDir);
    float cosZen = dot(dir, zen);
    // Below local horizon: let solid S2 terrain draw over it; fade gently below -3 deg
    float aboveHorizon = smoothstep(-0.06, 0.018, cosZen);
    if (aboveHorizon < 0.005) discard;

    float h = clamp(cosZen, 0.0, 1.0);
    float cosSun = dot(dir, sunD);
    float sunAngle = acos(clamp(cosSun, -1.0, 1.0));

    // Effective solar illumination depressed dramatically during Total Solar Eclipse!
    float effSunElev = mix(uSunElev, -0.11, uTotality * 0.94);

    float dayFactor = smoothstep(-0.035, 0.24, effSunElev);
    float twilight = smoothstep(-0.30, -0.015, effSunElev) * (1.0 - smoothstep(0.06, 0.26, effSunElev));
    float goldenBand = smoothstep(-0.14, 0.01, effSunElev) * (1.0 - smoothstep(0.05, 0.22, effSunElev));
    float sunAzAlign = smoothstep(-0.15, 0.95, cosSun);
    float antiSunAlign = smoothstep(0.10, 0.95, -cosSun);

    // Kasten-Young optical airmass approximation (1 at zenith, ~10 near horizon)
    float airmass = clamp(1.0 / (h + 0.11 * pow(h + 0.09, -0.35)), 1.0, 9.5);
    float horizonDepth = clamp((airmass - 1.0) / 8.5, 0.0, 1.0);

    vec3 skyCol = vec3(0.0);
    float skyAlpha = 0.0;

    if (uAtmoType < 1.5) {
      // === EARTH (ShowMySky-inspired): Rayleigh + Chappuis Ozone + Belt of Venus + Lunar Halo ===
      vec3 dayZenith  = vec3(0.042, 0.195, 0.58);
      vec3 dayMid     = vec3(0.16, 0.44, 0.82);
      vec3 dayHorizon = vec3(0.56, 0.76, 0.95);
      vec3 daySky = mix(dayZenith, dayMid, smoothstep(0.0, 0.45, horizonDepth));
      daySky = mix(daySky, dayHorizon, smoothstep(0.32, 1.0, horizonDepth));

      // Mie forward solar aureole + subtle warm horizon glow near Sun
      float mie = pow(max(0.0, cosSun), 10.0) * 0.38 + pow(max(0.0, cosSun), 96.0) * 0.92;
      daySky += vec3(1.0, 0.94, 0.80) * mie * dayFactor;

      // Chappuis ozone deep cobalt-sapphire twilight zenith + rich sunset amber
      vec3 twiZenith  = vec3(0.018, 0.052, 0.22);
      vec3 twiHorizon = mix(vec3(0.14, 0.20, 0.38), vec3(0.98, 0.39, 0.13), pow(sunAzAlign, 1.15));
      vec3 twiSky = mix(twiHorizon, twiZenith, pow(h, 0.34));

      // ShowMySky signature: Belt of Venus (pinkish-rose antitwilight arch ~5-18 deg opposite Sun)
      // above Earth's rising dark slate-blue shadow wedge (0-6 deg opposite Sun)!
      float beltArch = exp(-pow((h - 0.16) / 0.11, 2.0)) * antiSunAlign * goldenBand;
      float earthShadow = (1.0 - smoothstep(0.01, 0.11, h)) * antiSunAlign * goldenBand;
      twiSky += vec3(0.76, 0.34, 0.48) * beltArch * 0.48;
      twiSky = mix(twiSky, vec3(0.04, 0.07, 0.18), earthShadow * 0.62);

      // Subtle night airglow + faint horizon atmospheric mist
      vec3 nightAirglow = vec3(0.016, 0.042, 0.085) * pow(1.0 - h, 4.8);

      // Bortle Light Pollution Sky-Glow Dome (Bortle 1 dark sky -> Bortle 9 bright orange city horizon)
      float bortleNorm = clamp((uBortle - 1.5) / 7.5, 0.0, 1.0);
      float nightWeight = clamp(1.0 - dayFactor * 1.35, 0.0, 1.0);
      vec3 cityGlow = vec3(0.72, 0.44, 0.22) * pow(1.0 - h, mix(4.2, 1.65, bortleNorm)) * bortleNorm * 0.44 * nightWeight;
      float cityGlowAlpha = pow(1.0 - h, mix(3.6, 1.4, bortleNorm)) * bortleNorm * 0.42 * nightWeight;

      // Zodiacal Light & Gegenschein along true J2000 Ecliptic (visible on dark Bortle <= 4.5 nights!)
      vec3 zodiGlow = vec3(0.0);
      float zodiAlpha = 0.0;
      float darkSite = clamp(1.0 - (uBortle - 1.0) / 4.2, 0.0, 1.0) * nightWeight * (1.0 - twilight * 0.7);
      if (darkSite > 0.05) {
        // J2000 Ecliptic North Pole in White Rabbit scene coords (X=0, Y=cos 23.44°, Z=sin 23.44° -> wait: y_eq=-sinE, z_eq=cosE => Z=-y_eq=+sinE)
        vec3 eclPole = normalize(vec3(0.0, 0.917482, 0.397777));
        float eclLat = abs(dot(dir, eclPole));
        float eclBand = exp(-pow(eclLat / 0.16, 2.0));
        float sunCone = pow(max(0.0, cosSun), 2.2) * (1.0 - smoothstep(0.0, 0.75, h));
        float gegenschein = pow(max(0.0, -cosSun), 16.0) * 0.42;
        float zodiStrength = eclBand * (sunCone * 0.11 + gegenschein * 0.07) * darkSite;
        zodiGlow = vec3(0.76, 0.80, 0.92) * zodiStrength;
        zodiAlpha = zodiStrength * 0.75;
      }

      // Atmospheric Lunar Halo & subtle moonlight sky-glow (turns copper-red during Blood Moon Lunar Eclipse!)
      vec3 moonGlow = vec3(0.0);
      float moonGlowAlpha = 0.0;
      if (uMoonIllum > 0.03) {
        vec3 moonD = normalize(uMoonDir);
        float cosMoon = max(0.0, dot(dir, moonD));
        float aureole = pow(cosMoon, 32.0) * 0.14 + pow(cosMoon, 340.0) * 0.55;
        float skyScatter = (0.012 + 0.028 * horizonDepth) * uMoonIllum;
        vec3 haloTint = mix(vec3(0.68, 0.80, 0.98), vec3(0.92, 0.24, 0.08), uLunarEclipse);
        float lumScale = mix(1.0, 0.42, uLunarEclipse);
        moonGlow = haloTint * (aureole * uMoonIllum + skyScatter) * nightWeight * lumScale;
        moonGlowAlpha = clamp((aureole * 0.65 + skyScatter * 1.5) * uMoonIllum * nightWeight * lumScale, 0.0, 0.48);
      }

      skyCol = daySky * dayFactor + twiSky * twilight + nightAirglow * (1.0 - dayFactor) + cityGlow + zodiGlow + moonGlow;

      // 360-degree amber-coral-to-violet sunset horizon ring during Total Solar Eclipse!
      if (uTotality > 0.02) {
        vec3 eclipseHorizon = vec3(0.95, 0.43, 0.16) * pow(1.0 - h, 4.0) * uTotality * 0.78;
        vec3 eclipseMid     = vec3(0.24, 0.14, 0.30) * exp(-pow((h - 0.18) / 0.16, 2.0)) * uTotality * 0.35;
        vec3 eclipseZenith  = vec3(0.014, 0.034, 0.115) * uTotality * 0.36;
        skyCol += eclipseHorizon + eclipseMid + eclipseZenith;
      }

      // Alpha hides faint stars during daytime, turns crystal-transparent at night & during totality!
      skyAlpha = clamp(
        dayFactor * mix(0.95, 0.80, h) +
        twilight * mix(0.78, 0.28, h) +
        (1.0 - dayFactor) * pow(1.0 - h, 5.2) * 0.15 +
        uTotality * (pow(1.0 - h, 4.0) * 0.40) +
        cityGlowAlpha +
        zodiAlpha +
        moonGlowAlpha,
        0.0,
        0.97
      );

      // === PEARLESCENT SOLAR CORONA + RADIAL STREAMERS + DIAMOND RING DURING TOTALITY ===
      if (uTotality > 0.05) {
        float rSun = sunAngle / 0.00465;
        if (rSun < 16.0) {
          vec3 refUp = abs(sunD.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 tX = normalize(cross(refUp, sunD));
          vec3 tY = cross(sunD, tX);
          vec3 delta = dir - sunD * cosSun;
          float phi = atan(dot(delta, tY), dot(delta, tX));

          float streamer = 0.65 + 0.35 * pow(0.5 + 0.5 * cos(phi * 2.0 + 0.35), 2.0);
          float fineRays = 0.80 + 0.20 * sin(phi * 14.0 + uTime * 0.25) * cos(phi * 9.0 - 0.5);
          float innerCrown = smoothstep(0.92, 1.08, rSun) * exp(-(rSun - 1.0) * 1.45);
          float outerCrown = smoothstep(0.95, 1.25, rSun) * exp(-(rSun - 1.0) * 0.34) * streamer * fineRays;
          float corona = (innerCrown * 1.45 + outerCrown * 0.72) * uTotality;

          float chromo = exp(-pow((rSun - 1.02) / 0.09, 2.0)) * uTotality * 0.85;
          vec3 coronaCol = vec3(0.86, 0.94, 1.0) * corona + vec3(1.0, 0.24, 0.48) * chromo;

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
      // === MARS: Dusty Butterscotch Optical-Depth Sky + Authentic Curiosity Blue Mie Sunset! ===
      vec3 marsDayZen = vec3(0.42, 0.22, 0.12);
      vec3 marsDayHor = vec3(0.79, 0.50, 0.30);
      vec3 marsDay = mix(marsDayZen, marsDayHor, smoothstep(0.0, 1.0, horizonDepth));
      // Real Martian dust forward Mie scattering shifts glow around the low Sun to cool steel-blue!
      vec3 blueSunset = vec3(0.32, 0.62, 0.96) * pow(max(0.0, cosSun), 7.0) * (twilight * 1.15 + 0.30 * dayFactor);
      vec3 marsTwi = mix(vec3(0.46, 0.25, 0.16), vec3(0.05, 0.06, 0.11), pow(h, 0.42)) + blueSunset;
      skyCol = marsDay * dayFactor + marsTwi * twilight;
      skyAlpha = clamp(dayFactor * 0.80 + twilight * 0.58, 0.0, 0.86);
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

interface NavStarEntry {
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

/** 36 brightest J2000 navigation stars & iconic naked-eye DSOs for optional Stellarium Sky Labels. */
const BRIGHT_NAV_STARS: readonly NavStarEntry[] = [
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

interface InspectedSkyTarget {
  kind: 'body' | 'star';
  name: string;
  subtitle: string;
  icon: string;
  mesh?: THREE.Object3D;
  radiusKm?: number;
  star?: NavStarEntry;
}

function formatRaHms(raDegRaw: number): string {
  const raDeg = ((raDegRaw % 360) + 360) % 360;
  const totalSec = (raDeg / 15) * 3600;
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${s.toFixed(1).padStart(4, '0')}s`;
}

function formatDecDms(decDeg: number): string {
  const sign = decDeg >= 0 ? '+' : '−';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  const s = Math.floor(((abs - d) * 60 - m) * 60);
  return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}′ ${String(s).padStart(2, '0')}″`;
}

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
  starsRef?: { value: THREE.Group | null };
  getHideableSkyGroups?: () => Array<THREE.Object3D | null | undefined>;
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

  // 3D J2000 Equatorial (RA/Dec) Grid & Golden Ecliptic Line
  private eqGrid: THREE.LineSegments;
  private eqGridMat: THREE.LineBasicMaterial;
  private eclipticLine: THREE.LineLoop;
  private eclipticLineMat: THREE.LineBasicMaterial;

  // 3D Meteor Showers & Angular Distance Ruler great-circle arc
  private meteorSystem: MeteorShowerSystem;
  private rulerLine: THREE.Line;
  private rulerLineMat: THREE.LineBasicMaterial;
  private rulerPointA: THREE.Vector3 | null = null;
  private rulerPointB: THREE.Vector3 | null = null;
  private rulerBadgeEl: HTMLDivElement;

  // DOM Overlays: Cardinal Compass + Alt/Az Degree Ticks + Optional Labels + Info Card + Tools Drawer + Bar
  private overlayRoot: HTMLDivElement;
  private cardinalEls: HTMLDivElement[] = [];
  private gridTickPool: HTMLDivElement[] = [];
  private planetLabelPool: HTMLButtonElement[] = [];
  private starLabelPool: HTMLButtonElement[] = [];
  private constLabelPool: HTMLDivElement[] = [];
  private infoCardEl: HTMLDivElement;
  private toolsDrawerEl: HTMLDivElement;
  private barEl: HTMLDivElement;

  private showAtmosphere = true;
  private showAltAzGrid = false;
  private showEqEclGrid = false;
  private showCompass = true;
  // All object labels OFF by default (pure discovery sky; toggleable with 1 click!)
  private showSkyLabels = false;
  private showStarLabels = false;
  private showConstellationNames = false;
  private showMeteors = true;
  private bortleScale = 2; // 1 = Pristine Dark Sky .. 9 = Inner City
  private rulerMode = false;
  private toolsOpen = false;
  private activeToolsTab: 'sky' | 'loc' | 'calc' = 'sky';
  private nightVision = false;

  // Auto-hide 3D orbital lines while standing on a planet/moon surface & restore on exit
  private wasSurfaceActive = false;
  private savedOrbitFlags: {
    showOrbits: boolean;
    showPlanetOrbits: boolean;
    showMoonOrbits: boolean;
    showDwarfPlanetOrbits: boolean;
  } | null = null;
  private savedHiddenGroups = new Map<THREE.Object3D, boolean>();
  private inspectedTarget: InspectedSkyTarget | null = null;
  private onCanvasPointerDownBound: (e: PointerEvent) => void;
  private rulerDownPos = new THREE.Vector2();
  private onCanvasPointerUpBound: (e: PointerEvent) => void;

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
        uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
        uMoonIllum: { value: 0.0 },
        uLunarEclipse: { value: 0.0 },
        uBortle: { value: 2.0 },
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

    // 2b) 3D Equatorial J2000 Grid (RA/Dec) & Golden Ecliptic Line
    this.eqGridMat = new THREE.LineBasicMaterial({
      color: 0x6f8cff,
      transparent: true,
      opacity: 0.22,
      depthTest: false,
      depthWrite: false,
    });
    this.eqGrid = this.buildEquatorialGrid(238);
    this.eqGrid.renderOrder = -96;
    this.eqGrid.visible = false;
    deps.worldScene.add(this.eqGrid);

    this.eclipticLineMat = new THREE.LineBasicMaterial({
      color: 0xffb84d,
      transparent: true,
      opacity: 0.42,
      depthTest: false,
      depthWrite: false,
    });
    this.eclipticLine = this.buildEclipticLine(237);
    this.eclipticLine.renderOrder = -94;
    this.eclipticLine.visible = false;
    deps.worldScene.add(this.eclipticLine);

    // 2c) 3D Meteor Showers & Angular Distance Ruler Geodesic Arc
    this.meteorSystem = new MeteorShowerSystem();
    this.meteorSystem.group.visible = false;
    deps.worldScene.add(this.meteorSystem.group);

    this.rulerLineMat = new THREE.LineBasicMaterial({
      color: 0x3ef0ff,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
      depthWrite: false,
    });
    const rulerGeo = new THREE.BufferGeometry();
    rulerGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(33 * 3), 3));
    this.rulerLine = new THREE.Line(rulerGeo, this.rulerLineMat);
    this.rulerLine.frustumCulled = false;
    this.rulerLine.renderOrder = 55;
    this.rulerLine.visible = false;
    deps.worldScene.add(this.rulerLine);

    // 3) DOM Overlay layer for Cardinal Compass, Grid Ticks, Optional Labels, Ruler Badge & Info Card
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

    for (let i = 0; i < 20; i++) {
      const tick = document.createElement('div');
      tick.className = 'stellarium-grid-tick';
      tick.style.display = 'none';
      this.overlayRoot.appendChild(tick);
      this.gridTickPool.push(tick);
    }

    for (let i = 0; i < 16; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stellarium-sky-label';
      btn.style.display = 'none';
      this.overlayRoot.appendChild(btn);
      this.planetLabelPool.push(btn);
    }

    for (let i = 0; i < BRIGHT_NAV_STARS.length; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stellarium-star-label';
      btn.style.display = 'none';
      this.overlayRoot.appendChild(btn);
      this.starLabelPool.push(btn);
    }

    for (let i = 0; i < CONSTELLATION_LABELS.length; i++) {
      const el = document.createElement('div');
      el.className = 'stellarium-const-label';
      el.textContent = CONSTELLATION_LABELS[i].name;
      el.style.display = 'none';
      this.overlayRoot.appendChild(el);
      this.constLabelPool.push(el);
    }

    this.rulerBadgeEl = document.createElement('div');
    this.rulerBadgeEl.className = 'stellarium-ruler-badge';
    this.rulerBadgeEl.style.display = 'none';
    this.overlayRoot.appendChild(this.rulerBadgeEl);

    // Stellarium-style translucent top-left Astronomical Info Card (hidden until an object is clicked)
    this.infoCardEl = document.createElement('div');
    this.infoCardEl.className = 'stellarium-info-card';
    this.infoCardEl.style.display = 'none';
    this.overlayRoot.appendChild(this.infoCardEl);

    // 3b) Collapsible Sky Tools Drawer (only visible when user clicks 🧰 Tools in Sky View!)
    this.toolsDrawerEl = document.createElement('div');
    this.toolsDrawerEl.className = 'stellarium-tools-drawer';
    const cityOpts = WORLD_CITIES.map(
      (c, idx) => `<option value="${idx}">${c.name}</option>`
    ).join('');
    this.toolsDrawerEl.innerHTML = `
      <div class="st-drawer-tabs">
        <button type="button" class="st-dtab active" data-tab="sky">🌌 Sky &amp; Optics</button>
        <button type="button" class="st-dtab" data-tab="loc">📍 Location</button>
        <button type="button" class="st-dtab" data-tab="calc">📈 AstroCalc</button>
        <button type="button" class="st-info-close" id="st-drawer-close" title="Close">×</button>
      </div>
      <div class="st-dpanel active" data-panel="sky">
        <div class="st-drow">
          <span class="st-dlabel">Bortle Light Pollution</span>
          <span class="st-dval" id="st-bortle-val">Bortle 2 · Dark Sky</span>
        </div>
        <input type="range" id="st-bortle-slider" class="st-slider" min="1" max="9" step="1" value="2" />
        <div class="st-drow" style="margin-top:6px;">
          <span class="st-dlabel">Optical FOV</span>
          <div class="st-dgroup">
            <button type="button" class="st-pill" data-fov="110">110° Wide</button>
            <button type="button" class="st-pill" data-fov="60">60° Eye</button>
            <button type="button" class="st-pill" data-fov="10">10° Binoc</button>
            <button type="button" class="st-pill" data-fov="1.5">1.5° Scope</button>
          </div>
        </div>
        <div class="st-dgroup" style="margin-top:6px;">
          <button type="button" class="st-pill" id="st-btn-const-names" title="Toggle 55 IAU Constellation names (optional)">🏛️ Const. Names</button>
          <button type="button" class="st-pill" id="st-btn-zodiac-art" title="Toggle Zodiac mythological artwork">🎨 Zodiac Art</button>
          <button type="button" class="st-pill active" id="st-btn-meteors" title="Toggle animated seasonal meteor showers">☄️ Meteors</button>
          <button type="button" class="st-pill" id="st-btn-ruler" title="Click any 2 points in the sky to measure exact angular distance">📐 Measure</button>
          <button type="button" class="st-pill" id="st-btn-red" title="Red-light Night Vision mode for telescope use">🔴 Night Vision</button>
        </div>
        <div class="st-dnote" id="st-shower-note">☄️ Seasonal Meteor Showers active on dark nights</div>
      </div>
      <div class="st-dpanel" data-panel="loc">
        <div class="st-dgroup">
          <button type="button" class="st-pill" id="st-btn-gps">📍 Use My GPS</button>
          <select id="st-city-select" class="st-select" style="flex:1;">
            <option value="">🌍 Jump to City…</option>
            ${cityOpts}
          </select>
        </div>
        <div class="st-dgroup" style="margin-top:6px;">
          <label class="st-coord-lbl">Lat <input type="number" id="st-in-lat" class="st-coord-in" step="0.01" min="-89.9" max="89.9" value="52.52" /></label>
          <label class="st-coord-lbl">Lon <input type="number" id="st-in-lon" class="st-coord-in" step="0.01" min="-180" max="180" value="13.40" /></label>
          <button type="button" class="st-pill active" id="st-btn-go-coords">Go</button>
        </div>
      </div>
      <div class="st-dpanel" data-panel="calc">
        <div class="st-drow">
          <span class="st-dlabel" id="st-calc-header">Tonight's Rise / Transit / Set (UTC)</span>
          <button type="button" class="st-pill" id="st-btn-calc-refresh">↻ Refresh</button>
        </div>
        <div class="st-calc-table" id="st-calc-table"></div>
        <div class="st-dlabel" style="margin-top:6px;">Upcoming Celestial Events</div>
        <div class="st-calc-events" id="st-calc-events"></div>
      </div>
    `;
    document.body.appendChild(this.toolsDrawerEl);

    // 4) Compact Stellarium Bottom Observer Bar (only shown in Surface mode)
    this.barEl = document.createElement('div');
    this.barEl.className = 'stellarium-bar';
    const presetOpts = STELLARIUM_PRESETS.map(
      (p) => `<option value="${p.id}">${p.label}</option>`
    ).join('');
    this.barEl.innerHTML = `
      <div class="st-bar-top">
        <div class="st-telemetry-wrap">
          <div class="st-telemetry" id="st-telemetry">🔭 Sky View</div>
          <button type="button" class="st-fov-badge" id="st-fov-badge" title="Optical Eyepiece FOV (Wheel = Zoom · Alt+Wheel = Altitude · Click to reset 1×)">FOV 60°</button>
        </div>
        <select id="st-preset" class="st-select" title="Teleport to Observatory or Eclipse site">
          <option value="">📍 Jump to Sky Location…</option>
          ${presetOpts}
        </select>
      </div>
      <div class="st-bar-controls">
        <button type="button" class="st-pill active" id="st-btn-atmo" title="Toggle daytime atmosphere">🌫️ Sky</button>
        <button type="button" class="st-pill" id="st-btn-const" title="Toggle all 88 IAU constellation lines">✨ Constellations</button>
        <button type="button" class="st-pill" id="st-btn-grid" title="Toggle Alt/Az dome grid with degree ticks">🌐 Alt/Az</button>
        <button type="button" class="st-pill" id="st-btn-eq" title="Toggle Equatorial RA/Dec grid & Ecliptic line">🌀 Eq/Ecl</button>
        <button type="button" class="st-pill active" id="st-btn-compass" title="Toggle N/E/S/W horizon compass">🧭 Compass</button>
        <button type="button" class="st-pill" id="st-btn-labels" title="Toggle Planet & Moon sky labels (optional)">🏷️ Planets</button>
        <button type="button" class="st-pill" id="st-btn-stars" title="Toggle bright navigation star labels (optional)">⭐ Stars</button>
        <span class="st-sep"></span>
        <button type="button" class="st-pill" id="st-btn-night" title="Jump to local midnight for starry night sky">🌙 Night</button>
        <button type="button" class="st-pill" id="st-btn-sunset" title="Jump to local sunset / golden hour">🌅 Sunset</button>
        <button type="button" class="st-pill" id="st-btn-tools" title="Open Sky Tools (Bortle, Meteors, GPS, AstroCalc, Angle Ruler, Night Vision)">🧰 Tools</button>
        <button type="button" class="st-pill st-pill-exit" id="st-btn-orbit" title="Leave Surface Mode back to Orbit">🚀 Orbit</button>
      </div>
    `;
    document.body.appendChild(this.barEl);

    this.onCanvasPointerDownBound = (e: PointerEvent) => {
      if (!this.rulerMode || getCameraMode() !== 'surface') return;
      if ((e.target as HTMLElement | null)?.tagName !== 'CANVAS') return;
      this.rulerDownPos.set(e.clientX, e.clientY);
    };
    this.onCanvasPointerUpBound = (e: PointerEvent) => {
      if (!this.rulerMode || getCameraMode() !== 'surface') return;
      if ((e.target as HTMLElement | null)?.tagName !== 'CANVAS') return;
      if (Math.hypot(e.clientX - this.rulerDownPos.x, e.clientY - this.rulerDownPos.y) > 6) return;
      this.handleRulerClick(e.clientX, e.clientY);
    };
    window.addEventListener('pointerdown', this.onCanvasPointerDownBound);
    window.addEventListener('pointerup', this.onCanvasPointerUpBound);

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

  private buildEquatorialGrid(radius: number): THREE.LineSegments {
    const pts: number[] = [];
    const pushEqSeg = (ra0: number, dec0: number, ra1: number, dec1: number) => {
      const r0 = THREE.MathUtils.degToRad(ra0);
      const d0 = THREE.MathUtils.degToRad(dec0);
      const r1 = THREE.MathUtils.degToRad(ra1);
      const d1 = THREE.MathUtils.degToRad(dec1);
      // White Rabbit J2000 scene coords: X = cos(dec)cos(ra), Y = sin(dec), Z = -cos(dec)sin(ra)
      pts.push(
        radius * Math.cos(d0) * Math.cos(r0),
        radius * Math.sin(d0),
        -radius * Math.cos(d0) * Math.sin(r0),
        radius * Math.cos(d1) * Math.cos(r1),
        radius * Math.sin(d1),
        -radius * Math.cos(d1) * Math.sin(r1)
      );
    };
    // Declination circles (-60°, -30°, 0° Celestial Equator, +30°, +60°)
    for (const dec of [-60, -30, 0, 30, 60]) {
      for (let ra = 0; ra < 360; ra += 6) {
        pushEqSeg(ra, dec, ra + 6, dec);
      }
    }
    // Right Ascension hour circles every 2h (30°)
    for (let ra = 0; ra < 360; ra += 30) {
      for (let dec = -75; dec < 75; dec += 6) {
        pushEqSeg(ra, dec, ra, dec + 6);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(geo, this.eqGridMat);
    lines.frustumCulled = false;
    return lines;
  }

  private buildEclipticLine(radius: number): THREE.LineLoop {
    const eps = THREE.MathUtils.degToRad(23.4392911);
    const cosE = Math.cos(eps);
    const sinE = Math.sin(eps);
    const pts: number[] = [];
    for (let lon = 0; lon < 360; lon += 3) {
      const l = THREE.MathUtils.degToRad(lon);
      const xEq = Math.cos(l);
      const yEq = Math.sin(l) * cosE;
      const zEq = Math.sin(l) * sinE;
      pts.push(radius * xEq, radius * zEq, -radius * yEq);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const loop = new THREE.LineLoop(geo, this.eclipticLineMat);
    loop.frustumCulled = false;
    return loop;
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

    const fovBadge = this.barEl.querySelector('#st-fov-badge') as HTMLButtonElement | null;
    fovBadge?.addEventListener('click', () => {
      resetSurfaceFov();
      showFocusNotification('🔭 Optical FOV reset (1×)');
    });

    const btnAtmo = this.barEl.querySelector('#st-btn-atmo') as HTMLButtonElement;
    const btnConst = this.barEl.querySelector('#st-btn-const') as HTMLButtonElement;
    const btnGrid = this.barEl.querySelector('#st-btn-grid') as HTMLButtonElement;
    const btnEq = this.barEl.querySelector('#st-btn-eq') as HTMLButtonElement;
    const btnCompass = this.barEl.querySelector('#st-btn-compass') as HTMLButtonElement;
    const btnLabels = this.barEl.querySelector('#st-btn-labels') as HTMLButtonElement;
    const btnStars = this.barEl.querySelector('#st-btn-stars') as HTMLButtonElement;

    btnAtmo.addEventListener('click', () => {
      this.showAtmosphere = !this.showAtmosphere;
      btnAtmo.classList.toggle('active', this.showAtmosphere);
    });
    btnConst.addEventListener('click', () => {
      const next = !(config.showConstellations || config.showZodiacs);
      config.showConstellations = next;
      config.showZodiacs = next;
      config.showAsterisms = next;
      btnConst.classList.toggle('active', next);
      this.deps.onSceneSync?.();
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    });
    btnGrid.addEventListener('click', () => {
      this.showAltAzGrid = !this.showAltAzGrid;
      btnGrid.classList.toggle('active', this.showAltAzGrid);
    });
    btnEq.addEventListener('click', () => {
      this.showEqEclGrid = !this.showEqEclGrid;
      btnEq.classList.toggle('active', this.showEqEclGrid);
    });
    btnCompass.addEventListener('click', () => {
      this.showCompass = !this.showCompass;
      btnCompass.classList.toggle('active', this.showCompass);
    });
    btnLabels.addEventListener('click', () => {
      this.showSkyLabels = !this.showSkyLabels;
      btnLabels.classList.toggle('active', this.showSkyLabels);
    });
    btnStars.addEventListener('click', () => {
      this.showStarLabels = !this.showStarLabels;
      btnStars.classList.toggle('active', this.showStarLabels);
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

    const btnTools = this.barEl.querySelector('#st-btn-tools') as HTMLButtonElement | null;
    const setToolsOpen = (open: boolean) => {
      this.toolsOpen = open;
      this.toolsDrawerEl.classList.toggle('visible', open && getCameraMode() === 'surface');
      btnTools?.classList.toggle('active', open);
      if (open && this.activeToolsTab === 'calc') {
        this.refreshAstroCalcPanel();
      }
      if (open) {
        const latIn = this.toolsDrawerEl.querySelector('#st-in-lat') as HTMLInputElement | null;
        const lonIn = this.toolsDrawerEl.querySelector('#st-in-lon') as HTMLInputElement | null;
        if (latIn && Number.isFinite(this.lastLatDeg)) latIn.value = this.lastLatDeg.toFixed(2);
        if (lonIn && Number.isFinite(this.lastLonDeg)) lonIn.value = this.lastLonDeg.toFixed(2);
      }
    };
    btnTools?.addEventListener('click', () => setToolsOpen(!this.toolsOpen));
    this.toolsDrawerEl.querySelector('#st-drawer-close')?.addEventListener('click', () => setToolsOpen(false));

    // Drawer tab switching
    this.toolsDrawerEl.querySelectorAll<HTMLButtonElement>('.st-dtab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const name = tab.dataset.tab as 'sky' | 'loc' | 'calc';
        this.activeToolsTab = name;
        this.toolsDrawerEl.querySelectorAll('.st-dtab').forEach((b) => b.classList.toggle('active', b === tab));
        this.toolsDrawerEl
          .querySelectorAll<HTMLElement>('.st-dpanel')
          .forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
        if (name === 'calc') this.refreshAstroCalcPanel();
      });
    });

    // Bortle slider
    const bortleNames = [
      '',
      'Pristine Dark',
      'Dark Sky',
      'Rural Sky',
      'Rural/Suburban',
      'Suburban',
      'Bright Suburban',
      'Urban Edge',
      'City Sky',
      'Inner City',
    ];
    const bortleSlider = this.toolsDrawerEl.querySelector('#st-bortle-slider') as HTMLInputElement | null;
    const bortleVal = this.toolsDrawerEl.querySelector('#st-bortle-val');
    bortleSlider?.addEventListener('input', () => {
      this.bortleScale = Math.max(1, Math.min(9, parseInt(bortleSlider.value, 10) || 2));
      if (bortleVal) bortleVal.textContent = `Bortle ${this.bortleScale} · ${bortleNames[this.bortleScale]}`;
    });

    // FOV quick presets
    this.toolsDrawerEl.querySelectorAll<HTMLButtonElement>('[data-fov]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fov = parseFloat(btn.dataset.fov || '60');
        if (Number.isFinite(fov)) setSurfaceFovDeg(fov);
      });
    });

    // Optional Constellation Names, Zodiac Art, Meteors, Angle Ruler, Red Night Vision
    const btnConstNames = this.toolsDrawerEl.querySelector('#st-btn-const-names') as HTMLButtonElement | null;
    btnConstNames?.addEventListener('click', () => {
      this.showConstellationNames = !this.showConstellationNames;
      btnConstNames.classList.toggle('active', this.showConstellationNames);
    });

    const btnZodiacArt = this.toolsDrawerEl.querySelector('#st-btn-zodiac-art') as HTMLButtonElement | null;
    btnZodiacArt?.addEventListener('click', () => {
      config.showZodiacSigns = !config.showZodiacSigns;
      btnZodiacArt.classList.toggle('active', config.showZodiacSigns);
      this.deps.onSceneSync?.();
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    });

    const btnMeteors = this.toolsDrawerEl.querySelector('#st-btn-meteors') as HTMLButtonElement | null;
    btnMeteors?.addEventListener('click', () => {
      this.showMeteors = !this.showMeteors;
      btnMeteors.classList.toggle('active', this.showMeteors);
    });

    const btnRuler = this.toolsDrawerEl.querySelector('#st-btn-ruler') as HTMLButtonElement | null;
    btnRuler?.addEventListener('click', () => {
      this.rulerMode = !this.rulerMode;
      btnRuler.classList.toggle('active', this.rulerMode);
      if (!this.rulerMode) {
        this.rulerPointA = null;
        this.rulerPointB = null;
        this.rulerLine.visible = false;
        this.rulerBadgeEl.style.display = 'none';
      } else {
        showFocusNotification('📐 Angle Ruler ON — Click any 2 points in the sky');
      }
    });

    const btnRed = this.toolsDrawerEl.querySelector('#st-btn-red') as HTMLButtonElement | null;
    btnRed?.addEventListener('click', () => {
      this.nightVision = !this.nightVision;
      btnRed.classList.toggle('active', this.nightVision);
      document.body.classList.toggle('night-vision-mode', this.nightVision);
    });

    // Location tab: GPS, World Cities, manual Lat/Lon
    this.toolsDrawerEl.querySelector('#st-btn-gps')?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        showFocusNotification('GPS Geolocation not supported in this browser');
        return;
      }
      showFocusNotification('📍 Locating via GPS…');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          applyScalePreset('Realistic');
          landOnBodyLatLon('Earth', lat, lon, {
            azimuthDeg: 180,
            pitchDeg: 24,
            skyView: true,
            label: `My Location (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
          });
        },
        () => showFocusNotification('GPS permission denied — enter Lat/Lon manually'),
        { enableHighAccuracy: false, timeout: 8000 }
      );
    });

    const citySel = this.toolsDrawerEl.querySelector('#st-city-select') as HTMLSelectElement | null;
    citySel?.addEventListener('change', () => {
      const idx = parseInt(citySel.value, 10);
      const city = WORLD_CITIES[idx];
      if (!city) return;
      applyScalePreset('Realistic');
      landOnBodyLatLon('Earth', city.lat, city.lon, {
        azimuthDeg: 180,
        pitchDeg: 25,
        skyView: true,
        label: `${city.name} · Sky View`,
      });
      citySel.value = '';
    });

    this.toolsDrawerEl.querySelector('#st-btn-go-coords')?.addEventListener('click', () => {
      const latIn = this.toolsDrawerEl.querySelector('#st-in-lat') as HTMLInputElement | null;
      const lonIn = this.toolsDrawerEl.querySelector('#st-in-lon') as HTMLInputElement | null;
      const lat = THREE.MathUtils.clamp(parseFloat(latIn?.value || '0') || 0, -89.9, 89.9);
      const lon = THREE.MathUtils.clamp(parseFloat(lonIn?.value || '0') || 0, -180, 180);
      applyScalePreset('Realistic');
      landOnBodyLatLon(this.lastBodyName || 'Earth', lat, lon, {
        azimuthDeg: 180,
        pitchDeg: 24,
        skyView: true,
        label: `${this.lastBodyName || 'Earth'} (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
      });
    });

    // AstroCalc refresh
    this.toolsDrawerEl.querySelector('#st-btn-calc-refresh')?.addEventListener('click', () => {
      this.refreshAstroCalcPanel();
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

    // Automatically suppress 3D planetary/moon orbit tubes in Sky View for a clean photographic sky,
    // and restore the user's exact pre-Surface orbit settings upon returning to Orbit/Free-Fly!
    if (active && !this.wasSurfaceActive) {
      this.wasSurfaceActive = true;
      this.savedOrbitFlags = {
        showOrbits: config.showOrbits,
        showPlanetOrbits: config.showPlanetOrbits,
        showMoonOrbits: config.showMoonOrbits,
        showDwarfPlanetOrbits: config.showDwarfPlanetOrbits,
      };
      config.showOrbits = false;
      config.showPlanetOrbits = false;
      config.showMoonOrbits = false;
      config.showDwarfPlanetOrbits = false;
      this.savedHiddenGroups.clear();
      const extraGroups = this.deps.getHideableSkyGroups?.() ?? [];
      for (const grp of extraGroups) {
        if (!grp) continue;
        this.savedHiddenGroups.set(grp, grp.visible);
        grp.visible = false;
      }
      this.deps.onSceneSync?.();
      window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    } else if (!active && this.wasSurfaceActive) {
      this.wasSurfaceActive = false;
      this.inspectedTarget = null;
      this.infoCardEl.style.display = 'none';
      this.toolsOpen = false;
      this.toolsDrawerEl.classList.remove('visible');
      this.barEl.querySelector('#st-btn-tools')?.classList.remove('active');
      this.rulerLine.visible = false;
      this.rulerBadgeEl.style.display = 'none';
      this.meteorSystem.group.visible = false;
      const starMgr = this.deps.starsRef?.value?.userData?.manager as
        | { setSkyAtmosphereParams?: (z: THREE.Vector3 | null, s: number, b: number, t: number) => void }
        | undefined;
      starMgr?.setSkyAtmosphereParams?.(null, 0, this.bortleScale, 0);
      if (this.savedHiddenGroups.size > 0) {
        for (const [grp, prevVis] of this.savedHiddenGroups.entries()) {
          grp.visible = prevVis;
        }
        this.savedHiddenGroups.clear();
      }
      if (this.savedOrbitFlags) {
        config.showOrbits = this.savedOrbitFlags.showOrbits;
        config.showPlanetOrbits = this.savedOrbitFlags.showPlanetOrbits;
        config.showMoonOrbits = this.savedOrbitFlags.showMoonOrbits;
        config.showDwarfPlanetOrbits = this.savedOrbitFlags.showDwarfPlanetOrbits;
        this.savedOrbitFlags = null;
        this.deps.onSceneSync?.();
        window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
      }
    }

    this.skyDomeMesh.visible = active && this.showAtmosphere;
    if (!active) this.eclipseBillboard.visible = false;
    this.altAzGrid.visible = active && this.showAltAzGrid;
    this.eqGrid.visible = active && this.showEqEclGrid;
    this.eclipticLine.visible = active && this.showEqEclGrid;
    this.overlayRoot.style.display = active ? 'block' : 'none';
    this.barEl.classList.toggle('visible', active);
    this.toolsDrawerEl.classList.toggle('visible', active && this.toolsOpen);
    const btnConst = this.barEl.querySelector('#st-btn-const');
    btnConst?.classList.toggle('active', config.showConstellations || config.showZodiacs);
    const btnZArt = this.toolsDrawerEl.querySelector('#st-btn-zodiac-art');
    btnZArt?.classList.toggle('active', config.showZodiacSigns);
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
      if (this.skyDomeMesh.visible || this.wasSurfaceActive) this.syncVisibility();
      return;
    }
    if (!this.wasSurfaceActive) {
      this.syncVisibility();
    } else if (this.savedHiddenGroups.size > 0) {
      // Keep artificial vector overlays (mission splines, fleet trails, orbits) suppressed in Sky View
      for (const grp of this.savedHiddenGroups.keys()) {
        if (grp.visible) grp.visible = false;
      }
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

    // Check real-time Solar Eclipse, Lunar Eclipse (Blood Moon!) & Lunar Halo phase when standing on Earth!
    let totality = 0;
    let diamondRing = 0;
    let moonIllum = 0;
    let lunarEclipse = 0;
    if (atmoType === 1.0) {
      const earthW = this.deps.planets.find((p) => p.data.name === 'Earth');
      const moonW = earthW?.moons?.find((m) => m.data.name === 'Moon');
      if (moonW) {
        moonW.mesh.updateWorldMatrix(true, false);
        moonW.mesh.getWorldPosition(this.tmpMoonDir);
        this.tmpMoonDir.sub(this.deps.camera.position).normalize();
        const moonElevSin = this.tmpMoonDir.dot(this.tmpNormal);
        const sunMoonCos = THREE.MathUtils.clamp(this.tmpSunDir.dot(this.tmpMoonDir), -1, 1);
        if (moonElevSin > -0.02) {
          moonIllum = ((1 - sunMoonCos) * 0.5) * THREE.MathUtils.smoothstep(moonElevSin, -0.02, 0.08);
          // Earth's umbral shadow cone sits opposite the Sun (anti-solar radius ~0.72 deg + Moon 0.27 deg)
          const antiSunSepDeg = THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(-sunMoonCos, -1, 1)));
          if (antiSunSepDeg < 1.35) {
            lunarEclipse = THREE.MathUtils.clamp((1.25 - antiSunSepDeg) / 0.72, 0, 1);
          }
        }
        if (sunElevSin > -0.05) {
          const angSepDeg = THREE.MathUtils.radToDeg(Math.acos(sunMoonCos));
          if (angSepDeg < 0.85) {
            totality = Math.max(0, Math.min(1, (0.55 - angSepDeg) / 0.42));
            diamondRing = Math.exp(-Math.pow((angSepDeg - 0.18) / 0.08, 2));
          }
        }
      }
    }

    // 1) Update Sky Dome uniforms + GPU Starfield Atmospheric Extinction / Bortle / Scintillation
    this.skyDomeMesh.position.copy(this.deps.camera.position);
    this.skyDomeMesh.visible = this.showAtmosphere && atmoType > 0.5;
    if (this.skyDomeMesh.visible) {
      this.skyDomeMat.uniforms.uZenithDir.value.copy(this.tmpNormal);
      this.skyDomeMat.uniforms.uSunDir.value.copy(this.tmpSunDir);
      this.skyDomeMat.uniforms.uMoonDir.value.copy(this.tmpMoonDir);
      this.skyDomeMat.uniforms.uMoonIllum.value = moonIllum;
      this.skyDomeMat.uniforms.uLunarEclipse.value = lunarEclipse;
      this.skyDomeMat.uniforms.uBortle.value = this.bortleScale;
      this.skyDomeMat.uniforms.uSunElev.value = sunElevSin;
      this.skyDomeMat.uniforms.uAtmoType.value = atmoType;
      this.skyDomeMat.uniforms.uTotality.value = totality;
      this.skyDomeMat.uniforms.uDiamondRing.value = diamondRing;
      this.skyDomeMat.uniforms.uEnabled.value = 1.0;
      this.skyDomeMat.uniforms.uTime.value = this.elapsed;
    }

    const starMgr = this.deps.starsRef?.value?.userData?.manager as
      | { setSkyAtmosphereParams?: (z: THREE.Vector3 | null, s: number, b: number, t: number) => void }
      | undefined;
    const starAtmoStrength = this.showAtmosphere && atmoType > 0.5 ? (atmoType === 1.0 ? 1.0 : 0.65) : 0.0;
    const effectiveBortle = atmoType === 1.0 ? this.bortleScale : 1.0;
    starMgr?.setSkyAtmosphereParams?.(this.tmpNormal, starAtmoStrength, effectiveBortle, this.elapsed);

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

    // 2b) Keep Equatorial RA/Dec Grid & Ecliptic centered on observer
    this.eqGrid.visible = this.showEqEclGrid;
    this.eclipticLine.visible = this.showEqEclGrid;
    if (this.showEqEclGrid) {
      this.eqGrid.position.copy(this.deps.camera.position);
      this.eclipticLine.position.copy(this.deps.camera.position);
    }

    // 3) Project Cardinal Compass Labels along true local 0° horizon
    const w = window.innerWidth;
    const h = window.innerHeight;
    const camFwdNow = new THREE.Vector3(0, 0, -1).applyQuaternion(this.deps.camera.quaternion).normalize();
    const horizFwdNow = camFwdNow.clone().addScaledVector(this.tmpNormal, -camFwdNow.dot(this.tmpNormal));
    let centerAzDeg = 180;
    if (horizFwdNow.lengthSq() > 1e-6) {
      horizFwdNow.normalize();
      centerAzDeg =
        (THREE.MathUtils.radToDeg(Math.atan2(horizFwdNow.dot(this.tmpEast), horizFwdNow.dot(this.tmpNorth))) +
          360) %
        360;
    }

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
        .addScaledVector(this.tmpNormal, 0.015)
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

    // 3b) Project Stellarium-style Degree Tick Labels onto the Alt/Az Grid (when Grid is ON)
    let tickIdx = 0;
    if (this.showAltAzGrid) {
      const snapMeridian = Math.round(centerAzDeg / 15) * 15;
      const merRad = THREE.MathUtils.degToRad(snapMeridian);
      for (const altDeg of [15, 30, 45, 60, 75]) {
        if (tickIdx >= this.gridTickPool.length) break;
        const eRad = THREE.MathUtils.degToRad(altDeg);
        this.tmpVec
          .copy(this.tmpNorth)
          .multiplyScalar(Math.cos(eRad) * Math.cos(merRad))
          .addScaledVector(this.tmpEast, Math.cos(eRad) * Math.sin(merRad))
          .addScaledVector(this.tmpNormal, Math.sin(eRad))
          .normalize()
          .multiplyScalar(200)
          .add(this.deps.camera.position);
        this.tmpVec.project(this.deps.camera);
        if (this.tmpVec.z > -1 && this.tmpVec.z < 1 && Math.abs(this.tmpVec.x) <= 0.96 && Math.abs(this.tmpVec.y) <= 0.94) {
          const el = this.gridTickPool[tickIdx++];
          el.textContent = `+${altDeg}°`;
          el.style.display = 'block';
          el.style.transform = `translate3d(${((this.tmpVec.x * 0.5 + 0.5) * w + 6).toFixed(1)}px, ${((-this.tmpVec.y * 0.5 + 0.5) * h - 4).toFixed(1)}px, 0)`;
        }
      }
      for (let azDeg = 0; azDeg < 360; azDeg += 30) {
        if (tickIdx >= this.gridTickPool.length) break;
        const aRad = THREE.MathUtils.degToRad(azDeg);
        const eRad = THREE.MathUtils.degToRad(4.5);
        this.tmpVec
          .copy(this.tmpNorth)
          .multiplyScalar(Math.cos(eRad) * Math.cos(aRad))
          .addScaledVector(this.tmpEast, Math.cos(eRad) * Math.sin(aRad))
          .addScaledVector(this.tmpNormal, Math.sin(eRad))
          .normalize()
          .multiplyScalar(200)
          .add(this.deps.camera.position);
        this.tmpVec.project(this.deps.camera);
        if (this.tmpVec.z > -1 && this.tmpVec.z < 1 && Math.abs(this.tmpVec.x) <= 0.96 && Math.abs(this.tmpVec.y) <= 0.94) {
          const el = this.gridTickPool[tickIdx++];
          el.textContent = `${azDeg}°`;
          el.style.display = 'block';
          el.style.transform = `translate3d(${((this.tmpVec.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-this.tmpVec.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    }
    for (let i = tickIdx; i < this.gridTickPool.length; i++) {
      this.gridTickPool[i].style.display = 'none';
    }

    // 4) Optional Planet & Moon Sky Labels (OFF by default — click centers & opens Stellarium Info Card)
    let poolIdx = 0;
    if (this.showSkyLabels) {
      const skyTargets: Array<{ name: string; mesh: THREE.Object3D; icon: string; subtitle: string; radiusKm?: number }> = [
        { name: 'Sun', mesh: this.deps.sun, icon: '☀️', subtitle: 'G2V Main-Sequence Star', radiusKm: 696340 },
      ];
      for (const p of this.deps.planets) {
        const standingOnItsMoon = (p.moons ?? []).some((m) => m.mesh === focused.mesh);
        if (p.mesh === focused.mesh || standingOnItsMoon) {
          if (standingOnItsMoon) {
            skyTargets.push({
              name: p.data.name,
              mesh: p.mesh,
              icon: '🪐',
              subtitle: 'Parent Planet',
              radiusKm: (p.data.radius || 1) * 6371,
            });
          }
          for (const m of p.moons ?? []) {
            if (m.mesh === focused.mesh) continue;
            if (
              ['Moon', 'Phobos', 'Deimos', 'Io', 'Europa', 'Ganymede', 'Callisto', 'Titan', 'Enceladus', 'Rhea', 'Dione', 'Tethys', 'Mimas', 'Iapetus', 'Triton', 'Charon'].includes(
                m.data.name
              )
            ) {
              skyTargets.push({
                name: m.data.name,
                mesh: m.mesh,
                icon: '🌙',
                subtitle: `Moon of ${p.data.name}`,
                radiusKm: (m.data.radius || 0.2) * 6371,
              });
            }
          }
          continue;
        }
        if (['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'].includes(p.data.name)) {
          skyTargets.push({
            name: p.data.name,
            mesh: p.mesh,
            icon: '🪐',
            subtitle: 'Solar System Planet',
            radiusKm: (p.data.radius || 1) * 6371,
          });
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
        let altDeg = geomAltDeg;
        if (atmoType === 1.0 && this.showAtmosphere && geomAltDeg > -1.0 && geomAltDeg < 89.5) {
          const rArcMin =
            1.02 / Math.tan(THREE.MathUtils.degToRad(geomAltDeg + 10.3 / (geomAltDeg + 5.11)));
          altDeg = geomAltDeg + Math.max(0, rArcMin / 60);
        }
        if (altDeg < -1.5) continue;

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
        btn.onclick = () => {
          pointSurfaceCameraToward(dirSnap);
          this.inspectedTarget = {
            kind: 'body',
            name: item.name,
            subtitle: item.subtitle,
            icon: item.icon,
            mesh: item.mesh,
            radiusKm: item.radiusKm,
          };
          this.renderInfoCard(atmoType);
        };
      }
    }
    for (let i = poolIdx; i < this.planetLabelPool.length; i++) {
      this.planetLabelPool[i].style.display = 'none';
    }

    // 4b) Optional Bright Navigation Star & DSO Labels (OFF by default — fades in daylight & near horizon!)
    const effSunElevForStars = THREE.MathUtils.lerp(sunElevSin, -0.14, totality * 0.95);
    const skyDarkness =
      atmoType > 0.5 && this.showAtmosphere
        ? 1.0 - THREE.MathUtils.smoothstep(effSunElevForStars, -0.12, 0.08)
        : 1.0;

    for (let i = 0; i < BRIGHT_NAV_STARS.length; i++) {
      const btn = this.starLabelPool[i];
      if (!this.showStarLabels || skyDarkness < 0.08) {
        btn.style.display = 'none';
        continue;
      }
      const st = BRIGHT_NAV_STARS[i];
      const sinAlt = st.dir.dot(this.tmpNormal);
      if (sinAlt < 0.015) {
        btn.style.display = 'none';
        continue;
      }
      const proj = this.deps.camera.position.clone().addScaledVector(st.dir, 200).project(this.deps.camera);
      if (proj.z <= -1 || proj.z >= 1 || Math.abs(proj.x) > 0.96 || Math.abs(proj.y) > 0.92) {
        btn.style.display = 'none';
        continue;
      }
      // Atmospheric extinction near horizon when standing inside an atmosphere
      const horizonFade =
        atmoType > 0.5 && this.showAtmosphere ? THREE.MathUtils.smoothstep(sinAlt, 0.015, 0.22) : 1.0;
      const alpha = THREE.MathUtils.clamp(skyDarkness * (0.35 + 0.65 * horizonFade), 0.15, 0.96);
      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;
      btn.style.display = 'inline-flex';
      btn.style.opacity = alpha.toFixed(2);
      btn.style.color = st.color;
      btn.style.transform = `translate3d(${(sx + 8).toFixed(1)}px, ${(sy - 6).toFixed(1)}px, 0)`;
      btn.textContent = st.name;
      btn.title = `${st.name} (${st.bayer}) · Vmag ${st.vmag.toFixed(2)}`;
      btn.onclick = () => {
        pointSurfaceCameraToward(st.dir);
        this.inspectedTarget = {
          kind: 'star',
          name: st.name,
          subtitle: `${st.bayer} · ${st.kind} · Vmag ${st.vmag.toFixed(2)}`,
          icon: st.kind === 'Star' ? '⭐' : '🌌',
          star: st,
        };
        this.renderInfoCard(atmoType);
      };
    }

    // 4c) Optional IAU Constellation Name Labels (OFF by default!)
    for (let i = 0; i < CONSTELLATION_LABELS.length; i++) {
      const el = this.constLabelPool[i];
      if (!this.showConstellationNames || skyDarkness < 0.1) {
        el.style.display = 'none';
        continue;
      }
      const c = CONSTELLATION_LABELS[i];
      if (c.dir.dot(this.tmpNormal) < 0.04) {
        el.style.display = 'none';
        continue;
      }
      const proj = this.deps.camera.position.clone().addScaledVector(c.dir, 200).project(this.deps.camera);
      if (proj.z <= -1 || proj.z >= 1 || Math.abs(proj.x) > 0.94 || Math.abs(proj.y) > 0.9) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = 'block';
      el.style.opacity = (skyDarkness * 0.8).toFixed(2);
      el.style.transform = `translate3d(${((proj.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-proj.y * 0.5 + 0.5) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
    }

    // 4d) Seasonal 3D Meteor Showers (on Earth at dark night / twilight)
    this.meteorSystem.update(
      deltaSec,
      this.showMeteors && atmoType === 1.0,
      this.deps.camera.position,
      this.tmpNormal,
      config.date,
      skyDarkness
    );

    // 4e) Angular Distance Ruler geodesic arc & badge
    if (this.rulerMode && this.rulerPointA && this.rulerPointB) {
      this.rulerLine.visible = true;
      this.rulerLine.position.copy(this.deps.camera.position);
      const midDir = this.rulerPointA.clone().add(this.rulerPointB).normalize();
      const projMid = this.deps.camera.position.clone().addScaledVector(midDir, 200).project(this.deps.camera);
      if (projMid.z > -1 && projMid.z < 1 && Math.abs(projMid.x) < 0.98 && Math.abs(projMid.y) < 0.96) {
        const angDeg = THREE.MathUtils.radToDeg(
          Math.acos(THREE.MathUtils.clamp(this.rulerPointA.dot(this.rulerPointB), -1, 1))
        );
        const deg = Math.floor(angDeg);
        const min = Math.floor((angDeg - deg) * 60);
        const sec = Math.round(((angDeg - deg) * 60 - min) * 60);
        this.rulerBadgeEl.textContent = `📐 ${deg}° ${String(min).padStart(2, '0')}′ ${String(sec).padStart(2, '0')}″ (${angDeg.toFixed(2)}°)`;
        this.rulerBadgeEl.style.display = 'block';
        this.rulerBadgeEl.style.transform = `translate3d(${((projMid.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-projMid.y * 0.5 + 0.5) * h - 14).toFixed(1)}px, 0) translate(-50%, -100%)`;
      } else {
        this.rulerBadgeEl.style.display = 'none';
      }
    } else {
      this.rulerLine.visible = false;
      this.rulerBadgeEl.style.display = 'none';
    }

    // 5) Throttled HUD Telemetry + Eyepiece FOV Badge + Live Inspected Info Card (4 Hz)
    const now = performance.now();
    if (now - this.lastHudUpdate > 240) {
      this.lastHudUpdate = now;
      const lookAlt = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, camFwdNow.dot(this.tmpNormal)))));
      const sunAltDeg = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, sunElevSin))));
      let phaseTag = '🌙 Night';
      if (totality > 0.45) phaseTag = '🌑 TOTALITY!';
      else if (lunarEclipse > 0.4) phaseTag = '🩸 BLOOD MOON!';
      else if (sunAltDeg > 6) phaseTag = '☀️ Day';
      else if (sunAltDeg > -6) phaseTag = '🌅 Twilight';
      else if (sunAltDeg > -18) phaseTag = '🌌 Astro Twilight';

      const latStr = `${Math.abs(this.lastLatDeg).toFixed(1)}°${this.lastLatDeg >= 0 ? 'N' : 'S'}`;
      const lonStr = `${Math.abs(this.lastLonDeg).toFixed(1)}°${this.lastLonDeg >= 0 ? 'E' : 'W'}`;
      const telEl = this.barEl.querySelector('#st-telemetry');
      if (telEl) {
        telEl.textContent = `🔭 ${this.lastBodyName} (${latStr}, ${lonStr}) · Az ${Math.round(centerAzDeg)}° · Alt ${lookAlt >= 0 ? '+' : ''}${Math.round(lookAlt)}° · ${phaseTag}`;
      }
      const showerNote = this.toolsDrawerEl.querySelector('#st-shower-note');
      if (showerNote && this.toolsOpen && this.activeToolsTab === 'sky') {
        const activeShowers = getActiveMeteorShowers(config.date);
        showerNote.textContent =
          activeShowers.length > 0
            ? `☄️ Active now: ${activeShowers.slice(0, 2).map((s) => `${s.shower.name} (ZHR ${Math.round(s.shower.zhr * s.activity)})`).join(' · ')}`
            : '☄️ Sporadic meteors active (~10/hr) — see AstroCalc to jump to Perseids/Geminids';
      }
      const fovBadge = this.barEl.querySelector('#st-fov-badge');
      if (fovBadge) {
        const curFov = getSurfaceFovDeg();
        const mag = 60 / Math.max(0.35, curFov);
        const isZoomed = Math.abs(curFov - 60) > 2.5;
        fovBadge.classList.toggle('zoomed', isZoomed);
        fovBadge.textContent =
          curFov < 10 ? `FOV ${curFov.toFixed(1)}° (${Math.round(mag)}×)` : `FOV ${Math.round(curFov)}°`;
      }
      if (this.inspectedTarget) {
        this.renderInfoCard(atmoType);
      }
    }
  }

  private renderInfoCard(atmoType: number): void {
    const t = this.inspectedTarget;
    if (!t) {
      this.infoCardEl.style.display = 'none';
      return;
    }

    let dir = new THREE.Vector3();
    let distText = '—';
    let sizeText = '';
    let raDeg = 0;
    let decDeg = 0;

    if (t.kind === 'body' && t.mesh) {
      t.mesh.updateWorldMatrix(true, false);
      t.mesh.getWorldPosition(this.tmpVec);
      const rel = this.tmpVec.clone().sub(this.deps.camera.position);
      const distScene = rel.length();
      if (distScene < 1e-9) return;
      dir.copy(rel).divideScalar(distScene);

      const distAu = distScene / AU_TO_SCENE;
      const distKm = distAu * 149597870.7;
      distText =
        distAu >= 0.05
          ? `${distAu.toFixed(4)} AU`
          : `${Math.round(distKm).toLocaleString('en-US')} km`;

      if (t.radiusKm && distKm > t.radiusKm) {
        const angDeg = THREE.MathUtils.radToDeg(2 * Math.asin(Math.min(1, t.radiusKm / distKm)));
        if (angDeg >= 0.5) sizeText = `${angDeg.toFixed(2)}°`;
        else if (angDeg >= 1 / 60) sizeText = `${(angDeg * 60).toFixed(1)}′`;
        else sizeText = `${(angDeg * 3600).toFixed(1)}″`;
      }

      // J2000 scene dir (X = cos(d)cos(ra), Y = sin(d), Z = -cos(d)sin(ra))
      decDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1)));
      raDeg = (THREE.MathUtils.radToDeg(Math.atan2(-dir.z, dir.x)) + 360) % 360;
    } else if (t.kind === 'star' && t.star) {
      dir.copy(t.star.dir);
      raDeg = t.star.raDeg;
      decDeg = t.star.decDeg;
      distText =
        t.star.distLy >= 10000
          ? `${(t.star.distLy / 1e6).toFixed(2)} Mly`
          : `${t.star.distLy.toLocaleString('en-US')} ly`;
    } else {
      return;
    }

    const geomAlt = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(dir.dot(this.tmpNormal), -1, 1)));
    let appAlt = geomAlt;
    if (atmoType === 1.0 && this.showAtmosphere && geomAlt > -1.0 && geomAlt < 89.5) {
      const rArcMin = 1.02 / Math.tan(THREE.MathUtils.degToRad(geomAlt + 10.3 / (geomAlt + 5.11)));
      appAlt = geomAlt + Math.max(0, rArcMin / 60);
    }
    const horiz = dir.clone().addScaledVector(this.tmpNormal, -dir.dot(this.tmpNormal));
    let azDeg = 0;
    if (horiz.lengthSq() > 1e-8) {
      horiz.normalize();
      azDeg = (THREE.MathUtils.radToDeg(Math.atan2(horiz.dot(this.tmpEast), horiz.dot(this.tmpNorth))) + 360) % 360;
    }

    this.infoCardEl.style.display = 'block';
    this.infoCardEl.innerHTML = html`
      <div class="st-info-head">
        <div>
          <div class="st-info-title">${t.icon} ${t.name}</div>
          <div class="st-info-sub">${t.subtitle}</div>
        </div>
        <button type="button" class="st-info-close" id="st-info-close" title="Close">×</button>
      </div>
      <div class="st-info-rows">
        <div><span>Az / Alt</span><b>${azDeg.toFixed(2)}° / ${appAlt >= 0 ? '+' : ''}${appAlt.toFixed(2)}°</b></div>
        ${rawHtml(Math.abs(appAlt - geomAlt) > 0.01 ? html`<div><span>Alt (geom.)</span><b>${geomAlt >= 0 ? '+' : ''}${geomAlt.toFixed(2)}°</b></div>` : '')}
        <div><span>RA / Dec (J2000)</span><b>${formatRaHms(raDeg)} · ${formatDecDms(decDeg)}</b></div>
        <div><span>Distance</span><b>${distText}</b></div>
        ${rawHtml(sizeText ? html`<div><span>Apparent Ø</span><b>${sizeText}</b></div>` : '')}
      </div>
      <div class="st-info-actions">
        <button type="button" class="st-pill" id="st-info-center">🎯 Center</button>
        <button type="button" class="st-pill" id="st-info-zoom10">🔭 Zoom 10×</button>
        <button type="button" class="st-pill" id="st-info-zoom1">1×</button>
      </div>
    `;

    this.infoCardEl.querySelector('#st-info-close')?.addEventListener('click', () => {
      this.inspectedTarget = null;
      this.infoCardEl.style.display = 'none';
    });
    const dirCopy = dir.clone();
    this.infoCardEl.querySelector('#st-info-center')?.addEventListener('click', () => {
      pointSurfaceCameraToward(dirCopy);
    });
    this.infoCardEl.querySelector('#st-info-zoom10')?.addEventListener('click', () => {
      pointSurfaceCameraToward(dirCopy);
      setSurfaceFovDeg(6);
    });
    this.infoCardEl.querySelector('#st-info-zoom1')?.addEventListener('click', () => {
      resetSurfaceFov();
    });
  }

  private handleRulerClick(clientX: number, clientY: number): void {
    const ndcX = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ndcY = -(clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    this.deps.camera.updateMatrixWorld();
    const dir = new THREE.Vector3(ndcX, ndcY, 0.5)
      .unproject(this.deps.camera)
      .sub(this.deps.camera.position)
      .normalize();

    if (!this.rulerPointA || this.rulerPointB) {
      this.rulerPointA = dir;
      this.rulerPointB = null;
      this.rulerLine.visible = false;
      this.rulerBadgeEl.style.display = 'none';
      showFocusNotification('📐 Start point set — click a 2nd point to measure angle');
      return;
    }

    this.rulerPointB = dir;
    const posAttr = this.rulerLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    const radius = 225;
    const omega = Math.acos(THREE.MathUtils.clamp(this.rulerPointA.dot(this.rulerPointB), -1, 1));
    const sinO = Math.sin(omega);
    const p = new THREE.Vector3();
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      if (sinO < 1e-4) {
        p.copy(this.rulerPointA).lerp(this.rulerPointB, t).normalize();
      } else {
        const wA = Math.sin((1 - t) * omega) / sinO;
        const wB = Math.sin(t * omega) / sinO;
        p.copy(this.rulerPointA).multiplyScalar(wA).addScaledVector(this.rulerPointB, wB).normalize();
      }
      posAttr.setXYZ(i, p.x * radius, p.y * radius, p.z * radius);
    }
    posAttr.needsUpdate = true;
  }

  private refreshAstroCalcPanel(): void {
    const tableEl = this.toolsDrawerEl.querySelector('#st-calc-table');
    const evEl = this.toolsDrawerEl.querySelector('#st-calc-events');
    if (!tableEl || !evEl) return;

    const lat = Number.isFinite(this.lastLatDeg) ? this.lastLatDeg : 52.52;
    const lon = Number.isFinite(this.lastLonDeg) ? this.lastLonDeg : 13.405;
    const report = computeAstroCalc(lat, lon, config.date);

    tableEl.innerHTML =
      `<div class="st-calc-hdr">Body</div><div class="st-calc-hdr">Rise</div><div class="st-calc-hdr">Max</div><div class="st-calc-hdr">Alt</div><div class="st-calc-hdr">Set</div>` +
      report.rows
        .map(
          (r) =>
            html`<div>${r.name}${rawHtml(r.extra ? html` <span style="opacity:.7">(${r.extra})</span>` : '')}</div>` +
            html`<div>${r.riseUtc}</div><div>${r.transitUtc}</div><div>${r.maxAltDeg.toFixed(0)}°</div><div>${r.setUtc}</div>`
        )
        .join('');

    evEl.innerHTML = '';
    for (const ev of report.events) {
      const row = document.createElement('div');
      row.className = 'st-calc-ev';
      row.innerHTML = html`
        <div class="st-calc-ev-info">
          <span>${ev.icon} ${ev.title}</span>
          <span class="st-calc-ev-date">${ev.dateLabel}</span>
        </div>
        <button type="button" class="st-pill">⏩ Jump</button>
      `;
      row.querySelector('button')?.addEventListener('click', () => {
        applyScalePreset('Realistic');
        config.date.setTime(new Date(ev.jumpDateIso).getTime());
        config.simulationSpeed = 2;
        if (typeof ev.lat === 'number' && typeof ev.lon === 'number') {
          landOnBodyLatLon('Earth', ev.lat, ev.lon, {
            azimuthDeg: 180,
            pitchDeg: 26,
            skyView: true,
            label: `${ev.icon} ${ev.title}`,
          });
          if (ev.pointAt) {
            window.setTimeout(() => {
              const targetMesh =
                ev.pointAt === 'Sun'
                  ? this.deps.sun
                  : this.deps.planets.find((p) => p.data.name === 'Earth')?.moons?.find((m) => m.data.name === 'Moon')?.mesh;
              if (targetMesh) {
                targetMesh.updateWorldMatrix(true, false);
                const wp = new THREE.Vector3();
                targetMesh.getWorldPosition(wp);
                pointSurfaceCameraToward(wp.sub(this.deps.camera.position).normalize());
              }
            }, 180);
          }
        } else {
          showFocusNotification(`${ev.icon} Jumped to ${ev.title}`);
        }
        this.refreshAstroCalcPanel();
      });
      evEl.appendChild(row);
    }
  }

  public dispose(): void {
    window.removeEventListener('pointerdown', this.onCanvasPointerDownBound);
    window.removeEventListener('pointerup', this.onCanvasPointerUpBound);
    document.body.classList.remove('night-vision-mode');
    this.deps.worldScene.remove(this.skyDomeMesh);
    this.deps.worldScene.remove(this.eclipseBillboard);
    this.deps.worldScene.remove(this.altAzGrid);
    this.deps.worldScene.remove(this.eqGrid);
    this.deps.worldScene.remove(this.eclipticLine);
    this.deps.worldScene.remove(this.meteorSystem.group);
    this.deps.worldScene.remove(this.rulerLine);
    this.skyDomeMesh.geometry.dispose();
    this.skyDomeMat.dispose();
    this.eclipseBillboard.geometry.dispose();
    this.eclipseBillboardMat.dispose();
    this.altAzGrid.geometry.dispose();
    this.altAzGridMat.dispose();
    this.eqGrid.geometry.dispose();
    this.eqGridMat.dispose();
    this.eclipticLine.geometry.dispose();
    this.eclipticLineMat.dispose();
    this.meteorSystem.dispose();
    this.rulerLine.geometry.dispose();
    this.rulerLineMat.dispose();
    this.overlayRoot.remove();
    this.toolsDrawerEl.remove();
    this.barEl.remove();
  }
}
