/**
 * @file lookingGlass/shaders.ts
 * @description Physical Rayleigh/Mie atmospheric sky dome & total solar eclipse corona GLSL shaders.
 */

import { YOUNG_AIRMASS_GLSL } from '../../core/earthAtmosphereShaders';

export const SKY_DOME_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SKY_DOME_FRAG = /* glsl */ `
  ${YOUNG_AIRMASS_GLSL}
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
    // Below local horizon: draw an opaque dark horizon-ground blocker behind S2 terrain so
    // background stars can never shine through the ground if near-plane/S2 tiles clip below foot level
    float aboveHorizon = smoothstep(-0.025, 0.018, cosZen);
    float belowGroundMask = 1.0 - smoothstep(-0.035, 0.005, cosZen);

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

    vec3 skyCol = vec3(0.0);
    float skyAlpha = 0.0;

    if (uAtmoType < 1.5) {
      float earthAirmass = youngAirmass(h);
      float horizonDepth = clamp(log(earthAirmass / 1.00000036365) / log(10.0), 0.0, 1.0);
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
      float horizonDepth = 1.0 - pow(h, 0.45);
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

    vec3 groundFallback = mix(vec3(0.008, 0.011, 0.018), vec3(0.045, 0.042, 0.038), clamp(dayFactor + twilight * 0.4, 0.0, 1.0));
    vec3 outCol = mix(skyCol, groundFallback, belowGroundMask);
    float outAlpha = max(skyAlpha * aboveHorizon, belowGroundMask);
    if (outAlpha < 0.004) discard;
    gl_FragColor = vec4(outCol, outAlpha);
  }
`;


export const ECLIPSE_CORONA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ECLIPSE_CORONA_FRAG = /* glsl */ `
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

