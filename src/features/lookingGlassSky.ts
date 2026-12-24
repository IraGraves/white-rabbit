/**
 * @file lookingGlassSky.ts
 * @description Looking Glass Ground-Observer Sky Mode ("Through the glass, into the cosmos.").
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
 *  3) Looking Glass Cardinal Compass Markers (N, NE, E, SE, S, SW, W, NW) pinned to the local 0 deg horizon.
 *  4) Live Sky Object Labels (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Earth) with
 *     real-time altitude above horizon and click-to-look.
 *  5) Compact Bottom Observer Bar with famous observatories & 2026/2027 Total Solar Eclipse
 *     ground-view presets, instant Night/Sunset/Noon solar time jumps, and Looking Glass quick toggles.
 */
import { earthPressureScale, planetaryHorizonMag } from '../core/earthAtmosphereMath';
import { youngAirmassNode } from '../core/earthAtmosphereShaders';
import { getLocale } from '../i18n';
import {
  getSavedOrDefaultStarVisualProfile,
  saveStarVisualProfile,
  starVisualProfileToMode,
  type LookingGlassUserProfile,
  type StarManager,
} from '../core/stars';
import * as THREE from 'three';
import { isQaTimeFixed, qaSeconds } from '../core/qaClock';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  acos,
  atan,
  clamp,
  cos,
  cross,
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  length,
  log,
  max,
  mix,
  normalize,
  positionLocal,
  pow,
  sin,
  smoothstep,
  uniform,
  uv,
  vec3,
  vec4,
} from 'three/tsl';
import { config } from '../config';
import { t } from '../i18n';
import type { TslNode } from '../materials/tsl/commonNodes';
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
import {
  registerLookingGlassNavigationBridge,
  type AlternativeSiteSuggestion,
  type ObserverContext,
  type ObserverSkyTarget,
  type SavedObserverState,
} from './lookingGlass/observerNavigation';
import { getFocusedObject, getFocusedSurfaceMetrics, showFocusNotification } from './focusMode';
import { AU_TO_SCENE } from '../config';
import {
  computeAstroCalc,
  CONSTELLATION_LABELS,
  getActiveMeteorShowers,
  MeteorShowerSystem,
  WORLD_CITIES,
} from './skyViewExtras';

import {
  BRIGHT_NAV_STARS,
  CARDINALS,
  formatDecDms,
  formatRaHms,
  LOOKING_GLASS_PRESETS,
  type NavStarEntry,
  type SkyPreset,
} from './lookingGlass/presets';
export { LOOKING_GLASS_PRESETS, type SkyPreset };

interface SkyDomeUniforms {
  uZenithDir: TslNode & { value: THREE.Vector3 };
  uSunDir: TslNode & { value: THREE.Vector3 };
  uMoonDir: TslNode & { value: THREE.Vector3 };
  uMoonIllum: TslNode & { value: number };
  uLunarEclipse: TslNode & { value: number };
  uBortle: TslNode & { value: number };
  uSunElev: TslNode & { value: number };
  uAtmoType: TslNode & { value: number };
  uTotality: TslNode & { value: number };
  uDiamondRing: TslNode & { value: number };
  uEnabled: TslNode & { value: number };
  uTime: TslNode & { value: number };
  uFovDeg: TslNode & { value: number };
}

interface EclipseBillboardUniforms {
  uTotality: TslNode & { value: number };
  uDiamondRing: TslNode & { value: number };
  uTime: TslNode & { value: number };
}

type SkyDomeNodeMaterial = MeshBasicNodeMaterial & { uniforms: SkyDomeUniforms };
type EclipseBillboardNodeMaterial = MeshBasicNodeMaterial & { uniforms: EclipseBillboardUniforms };

function createSkyDomeNodeMaterial(): SkyDomeNodeMaterial {
  const uZenithDir = uniform(new THREE.Vector3(0, 1, 0));
  const uSunDir = uniform(new THREE.Vector3(1, 0, 0));
  const uMoonDir = uniform(new THREE.Vector3(0, 1, 0));
  const uMoonIllum = uniform(0.0);
  const uLunarEclipse = uniform(0.0);
  const uBortle = uniform(2.0);
  const uSunElev = uniform(-0.5);
  const uAtmoType = uniform(1.0);
  const uTotality = uniform(0.0);
  const uDiamondRing = uniform(0.0);
  const uEnabled = uniform(1.0);
  const uTime = uniform(0.0);
  const uFovDeg = uniform(60.0);

  const mat = new MeshBasicNodeMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    fog: false,
  }) as SkyDomeNodeMaterial;

  mat.colorNode = Fn(() => {
    If(uEnabled.lessThan(0.01).or(uAtmoType.lessThan(0.5)), () => {
      Discard();
    });

    const dir = normalize(positionLocal);
    const zen = normalize(uZenithDir);
    const sunD = normalize(uSunDir);
    const cosZen = dot(dir, zen);

    // Below local horizon: draw an opaque dark horizon-ground blocker behind S2 terrain
    const aboveHorizon = smoothstep(-0.025, 0.018, cosZen);
    const belowGroundMask = float(1.0).sub(smoothstep(-0.035, 0.005, cosZen));

    const h = clamp(cosZen, 0.0, 1.0);
    const cosSun = dot(dir, sunD);
    const sunAngle = acos(clamp(cosSun, -1.0, 1.0));

    // Effective solar illumination depressed dramatically during Total Solar Eclipse!
    const effSunElev = mix(uSunElev, float(-0.11), uTotality.mul(0.94));

    const dayFactor = smoothstep(-0.035, 0.24, effSunElev);
    const twilight = smoothstep(-0.3, -0.015, effSunElev).mul(
      float(1.0).sub(smoothstep(0.06, 0.26, effSunElev))
    );
    const goldenBand = smoothstep(-0.14, 0.01, effSunElev).mul(
      float(1.0).sub(smoothstep(0.05, 0.22, effSunElev))
    );
    const sunAzAlign = smoothstep(-0.15, 0.95, cosSun);
    const antiSunAlign = smoothstep(0.1, 0.95, cosSun.negate());

    const skyCol = vec3(0.0).toVar();
    const skyAlpha = float(0.0).toVar();

    If(uAtmoType.lessThan(1.5), () => {
      const earthAirmass = youngAirmassNode(h);
      const horizonDepth = clamp(log(earthAirmass.div(1.00000036365)).div(Math.LN10), 0, 1);
      // === EARTH (ShowMySky-inspired): Rayleigh + Chappuis Ozone + Belt of Venus + Lunar Halo ===
      const dayZenith = vec3(0.042, 0.195, 0.58);
      const dayMid = vec3(0.16, 0.44, 0.82);
      const dayHorizon = vec3(0.56, 0.76, 0.95);
      const daySky = mix(dayZenith, dayMid, smoothstep(0.0, 0.45, horizonDepth)).toVar();
      daySky.assign(mix(daySky, dayHorizon, smoothstep(0.32, 1.0, horizonDepth)));

      // Mie forward solar aureole + subtle warm horizon glow near Sun
      const posCosSun = max(float(0.0), cosSun);
      const mie = pow(posCosSun, 10.0).mul(0.38).add(pow(posCosSun, 96.0).mul(0.92));
      daySky.addAssign(vec3(1.0, 0.94, 0.8).mul(mie).mul(dayFactor));

      // Chappuis ozone deep cobalt-sapphire twilight zenith + rich sunset amber
      const twiZenith = vec3(0.018, 0.052, 0.22);
      const twiHorizon = mix(
        vec3(0.14, 0.2, 0.38),
        vec3(0.98, 0.39, 0.13),
        pow(sunAzAlign, 1.15)
      );
      const twiSky = mix(twiHorizon, twiZenith, pow(h, 0.34)).toVar();

      // Belt of Venus (pinkish-rose antitwilight arch) above Earth's rising shadow wedge
      const beltDelta = h.sub(0.16).div(0.11);
      const beltArch = exp(beltDelta.mul(beltDelta).negate()).mul(antiSunAlign).mul(goldenBand);
      const earthShadow = float(1.0).sub(smoothstep(0.01, 0.11, h)).mul(antiSunAlign).mul(goldenBand);
      twiSky.addAssign(vec3(0.76, 0.34, 0.48).mul(beltArch).mul(0.48));
      twiSky.assign(mix(twiSky, vec3(0.04, 0.07, 0.18), earthShadow.mul(0.62)));

      // LG-4C: Subtle physically-restrained night airglow + faint horizon mist (never a flat blue wash)
      const oneMinusH = float(1.0).sub(h);
      const bortleNorm = clamp(uBortle.sub(1.5).div(7.5), 0.0, 1.0);
      const nightWeight = clamp(float(1.0).sub(dayFactor.mul(1.35)), 0.0, 1.0);
      const zenithAirglow = vec3(0.0022, 0.0036, 0.0068).mul(
        mix(float(0.65), float(1.85), bortleNorm)
      );
      const nightAirglow = vec3(0.016, 0.042, 0.085)
        .mul(pow(oneMinusH, 4.8))
        .add(zenithAirglow.mul(nightWeight));

      // Bortle Light Pollution Sky-Glow Dome
      const cityGlow = vec3(0.72, 0.44, 0.22)
        .mul(pow(oneMinusH, mix(float(4.2), float(1.65), bortleNorm)))
        .mul(bortleNorm)
        .mul(0.44)
        .mul(nightWeight);
      const cityGlowAlpha = pow(oneMinusH, mix(float(3.6), float(1.4), bortleNorm))
        .mul(bortleNorm)
        .mul(0.42)
        .mul(nightWeight);

      // Zodiacal Light & Gegenschein along true J2000 Ecliptic
      const zodiGlow = vec3(0.0).toVar();
      const zodiAlpha = float(0.0).toVar();
      const darkSite = clamp(float(1.0).sub(uBortle.sub(1.0).div(4.2)), 0.0, 1.0)
        .mul(nightWeight)
        .mul(float(1.0).sub(twilight.mul(0.7)));
      If(darkSite.greaterThan(0.05), () => {
        const eclPole = normalize(vec3(0.0, 0.917482, 0.397777));
        const eclLat = abs(dot(dir, eclPole));
        const eclArg = eclLat.div(0.16);
        const eclBand = exp(eclArg.mul(eclArg).negate());
        const sunCone = pow(max(float(0.0), cosSun), 2.2).mul(
          float(1.0).sub(smoothstep(0.0, 0.75, h))
        );
        const gegenschein = pow(max(float(0.0), cosSun.negate()), 16.0).mul(0.42);
        const zodiStrength = eclBand.mul(sunCone.mul(0.11).add(gegenschein.mul(0.07))).mul(darkSite);
        zodiGlow.assign(vec3(0.76, 0.8, 0.92).mul(zodiStrength));
        zodiAlpha.assign(zodiStrength.mul(0.75));
      });

      // LG-5C: Physically grounded Lunar atmospheric Mie forward-scattering + subtle sky-glow
      // Uses Krisciunas & Schaefer (1991) opposition-surge phase flux in uMoonIllum, excludes the Moon's
      // own 0.26° disc so craters stay razor-sharp, and attenuates smoothly at narrow telescope FOV.
      const moonGlow = vec3(0.0).toVar();
      const moonGlowAlpha = float(0.0).toVar();
      If(uMoonIllum.greaterThan(0.015), () => {
        const moonD = normalize(uMoonDir);
        const cosMoon = clamp(dot(dir, moonD), -1.0, 1.0);
        const moonAngle = acos(cosMoon);
        // Keep the 0.265° lunar disc (0.00465 rad) 100% free of milky sky-dome veil (P1-R03)
        const outsideDisc = smoothstep(0.0047, 0.0068, moonAngle);
        const limbAngle = max(float(0.0), moonAngle.sub(0.0047));
        const limbAureole = exp(pow(limbAngle.div(0.024), 1.3).negate()).mul(0.16);
        const outerMie = exp(moonAngle.div(0.13).negate()).mul(0.024);
        const fovVeilAtten = smoothstep(1.5, 14.0, uFovDeg);
        const aureole = limbAureole.add(outerMie).mul(outsideDisc).mul(mix(float(0.35), float(1.0), fovVeilAtten));
        const skyScatter = float(0.0028).add(horizonDepth.mul(0.0075)).mul(outsideDisc);
        const haloTint = mix(vec3(0.76, 0.84, 0.96), vec3(0.92, 0.24, 0.08), uLunarEclipse);
        const lumScale = mix(float(1.0), float(0.42), uLunarEclipse);
        moonGlow.assign(
          haloTint
            .mul(aureole.add(skyScatter.mul(fovVeilAtten)))
            .mul(uMoonIllum)
            .mul(nightWeight)
            .mul(lumScale)
        );
        moonGlowAlpha.assign(
          clamp(
            aureole.mul(0.32).add(skyScatter.mul(0.85)).mul(uMoonIllum).mul(nightWeight).mul(lumScale).mul(fovVeilAtten),
            0.0,
            0.14
          )
        );
      });

      skyCol.assign(
        daySky
          .mul(dayFactor)
          .add(twiSky.mul(twilight))
          .add(nightAirglow.mul(float(1.0).sub(dayFactor)))
          .add(cityGlow)
          .add(zodiGlow)
          .add(moonGlow)
      );

      // 360-degree amber-coral-to-violet sunset horizon ring during Total Solar Eclipse!
      If(uTotality.greaterThan(0.02), () => {
        const eclipseHorizon = vec3(0.95, 0.43, 0.16).mul(pow(oneMinusH, 4.0)).mul(uTotality).mul(0.78);
        const ecMidArg = h.sub(0.18).div(0.16);
        const eclipseMid = vec3(0.24, 0.14, 0.3)
          .mul(exp(ecMidArg.mul(ecMidArg).negate()))
          .mul(uTotality)
          .mul(0.35);
        const eclipseZenith = vec3(0.014, 0.034, 0.115).mul(uTotality).mul(0.36);
        skyCol.addAssign(eclipseHorizon.add(eclipseMid).add(eclipseZenith));
      });

      skyAlpha.assign(
        clamp(
          dayFactor
            .mul(mix(float(0.95), float(0.8), h))
            .add(twilight.mul(mix(float(0.78), float(0.28), h)))
            .add(float(1.0).sub(dayFactor).mul(pow(oneMinusH, 5.2)).mul(0.15))
            .add(uTotality.mul(pow(oneMinusH, 4.0).mul(0.4)))
            .add(cityGlowAlpha)
            .add(zodiAlpha)
            .add(moonGlowAlpha),
          0.0,
          0.97
        )
      );

      // === PEARLESCENT SOLAR CORONA + RADIAL STREAMERS + DIAMOND RING DURING TOTALITY ===
      If(uTotality.greaterThan(0.05), () => {
        const rSun = sunAngle.div(0.00465);
        If(rSun.lessThan(16.0), () => {
          const refUp = abs(sunD.y).lessThan(0.9).select(vec3(0.0, 1.0, 0.0), vec3(1.0, 0.0, 0.0));
          const tX = normalize(cross(refUp, sunD));
          const tY = cross(sunD, tX);
          const delta = dir.sub(sunD.mul(cosSun));
          const phi = atan(dot(delta, tY), dot(delta, tX));

          const streamer = float(0.65).add(
            pow(cos(phi.mul(2.0).add(0.35)).mul(0.5).add(0.5), 2.0).mul(0.35)
          );
          const fineRays = float(0.8).add(
            sin(phi.mul(14.0).add(uTime.mul(0.25)))
              .mul(cos(phi.mul(9.0).sub(0.5)))
              .mul(0.2)
          );
          const innerCrown = smoothstep(0.92, 1.08, rSun).mul(exp(rSun.sub(1.0).mul(-1.45)));
          const outerCrown = smoothstep(0.95, 1.25, rSun)
            .mul(exp(rSun.sub(1.0).mul(-0.34)))
            .mul(streamer)
            .mul(fineRays);
          const corona = innerCrown.mul(1.45).add(outerCrown.mul(0.72)).mul(uTotality);

          const chromoArg = rSun.sub(1.02).div(0.09);
          const chromo = exp(chromoArg.mul(chromoArg).negate()).mul(uTotality).mul(0.85);
          const coronaCol = vec3(0.86, 0.94, 1.0)
            .mul(corona)
            .add(vec3(1.0, 0.24, 0.48).mul(chromo))
            .toVar();

          If(uDiamondRing.greaterThan(0.02), () => {
            const dAngle = abs(phi.sub(0.8));
            const rArg = rSun.sub(1.02).div(0.16);
            const aArg = dAngle.div(0.22);
            const dSpot = exp(rArg.mul(rArg).negate()).mul(exp(aArg.mul(aArg).negate()));
            const flare = exp(abs(rSun.sub(1.02)).mul(-0.6))
              .mul(exp(abs(dAngle).mul(-2.5)))
              .mul(0.35);
            coronaCol.addAssign(
              vec3(1.0, 0.98, 0.92).mul(dSpot.mul(3.2).add(flare)).mul(uDiamondRing)
            );
          });

          skyCol.addAssign(coronaCol);
          skyAlpha.assign(max(skyAlpha, clamp(corona.add(chromo).mul(1.25), 0.0, 0.98)));
        });
      });
    })
      .ElseIf(uAtmoType.lessThan(2.5), () => {
        // === MARS: Dusty Butterscotch Optical-Depth Sky + Curiosity Blue Mie Sunset! ===
        const marsDayZen = vec3(0.42, 0.22, 0.12);
        const marsDayHor = vec3(0.79, 0.5, 0.3);
        const horizonDepth = float(1).sub(pow(h, 0.45));
        const marsDay = mix(marsDayZen, marsDayHor, smoothstep(0.0, 1.0, horizonDepth));
        const blueSunset = vec3(0.32, 0.62, 0.96)
          .mul(pow(max(float(0.0), cosSun), 7.0))
          .mul(twilight.mul(1.15).add(dayFactor.mul(0.3)));
        const marsTwi = mix(vec3(0.46, 0.25, 0.16), vec3(0.05, 0.06, 0.11), pow(h, 0.42)).add(
          blueSunset
        );
        skyCol.assign(marsDay.mul(dayFactor).add(marsTwi.mul(twilight)));
        skyAlpha.assign(clamp(dayFactor.mul(0.8).add(twilight.mul(0.58)), 0.0, 0.86));
      })
      .ElseIf(uAtmoType.lessThan(3.5), () => {
        // === TITAN: Thick Golden-Amber Methane/Nitrogen Haze ===
        const titZen = vec3(0.48, 0.3, 0.08);
        const titHor = vec3(0.78, 0.52, 0.16);
        skyCol.assign(mix(titHor, titZen, pow(h, 0.5)).mul(dayFactor.mul(0.75).add(0.25)));
        skyAlpha.assign(clamp(dayFactor.mul(0.4).add(0.42), 0.0, 0.88));
      })
      .ElseIf(uAtmoType.lessThan(4.5), () => {
        // === VENUS: Dense Sulfuric Golden-Cream High-Pressure Cloud Sky ===
        const venZen = vec3(0.68, 0.5, 0.18);
        const venHor = vec3(0.92, 0.72, 0.32);
        skyCol.assign(mix(venHor, venZen, pow(h, 0.48)).mul(dayFactor.mul(0.78).add(0.22)));
        skyAlpha.assign(clamp(dayFactor.mul(0.38).add(0.55), 0.0, 0.94));
      })
      .Else(() => {
        // === PLUTO & TRITON: Delicate Ice-Blue Tenuous Nitrogen Horizon Haze ===
        const rim = pow(float(1.0).sub(h), 5.2);
        const iceBlue = vec3(0.26, 0.62, 0.96);
        skyCol.assign(
          iceBlue.mul(rim).mul(max(float(0.0), dayFactor.add(twilight)).mul(0.55).add(0.45))
        );
        skyAlpha.assign(clamp(rim.mul(0.62), 0.0, 0.65));
      });

    const groundFallback = mix(
      vec3(0.008, 0.011, 0.018),
      vec3(0.045, 0.042, 0.038),
      clamp(dayFactor.add(twilight.mul(0.4)), 0.0, 1.0)
    );
    const outCol = mix(skyCol, groundFallback, belowGroundMask);
    const outAlpha = max(skyAlpha.mul(aboveHorizon), belowGroundMask);
    If(outAlpha.lessThan(0.004), () => {
      Discard();
    });
    return vec4(outCol, outAlpha);
  })();

  mat.uniforms = {
    uZenithDir,
    uSunDir,
    uMoonDir,
    uMoonIllum,
    uLunarEclipse,
    uBortle,
    uSunElev,
    uAtmoType,
    uTotality,
    uDiamondRing,
    uEnabled,
    uTime,
    uFovDeg,
  };
  return mat;
}

function createEclipseCoronaNodeMaterial(): EclipseBillboardNodeMaterial {
  const uTotality = uniform(0);
  const uDiamondRing = uniform(0);
  const uTime = uniform(0);

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    fog: false,
  }) as EclipseBillboardNodeMaterial;

  mat.colorNode = Fn(() => {
    If(uTotality.lessThan(0.04), () => {
      Discard();
    });
    const vUv = uv().mul(2.0).sub(1.0);
    const r = length(vUv);
    If(r.greaterThan(1.0), () => {
      Discard();
    });

    const moonR = float(0.135);
    const outRgba = vec4(0.0).toVar();

    If(r.lessThan(moonR.mul(0.98)), () => {
      // Pitch-black Moon disc cleanly occluding the bright Sun behind it
      outRgba.assign(vec4(0.01, 0.015, 0.03, clamp(uTotality.mul(1.15), 0.0, 0.99)));
    }).Else(() => {
      const phi = atan(vUv.y, vUv.x);
      const rOut = r.sub(moonR).div(float(1.0).sub(moonR));
      const helmet = float(0.55).add(
        pow(cos(phi.mul(2.0).add(0.25)).mul(0.5).add(0.5), 2.2).mul(0.45)
      );
      const plumes = float(0.78).add(
        sin(phi.mul(18.0).add(uTime.mul(0.35)))
          .mul(cos(phi.mul(11.0).sub(0.6)))
          .mul(0.22)
      );
      const innerCrown = exp(rOut.mul(-8.5)).mul(1.6);
      const outerCrown = exp(rOut.mul(-2.6)).mul(helmet).mul(plumes).mul(0.92);
      const corona = innerCrown.add(outerCrown).mul(uTotality);

      const chromoArg = r.sub(moonR.mul(1.03)).div(0.014);
      const chromo = exp(chromoArg.mul(chromoArg).negate()).mul(uTotality).mul(0.95);
      const col = vec3(0.84, 0.93, 1.0)
        .mul(corona)
        .add(vec3(1.0, 0.22, 0.48).mul(chromo))
        .toVar();

      If(uDiamondRing.greaterThan(0.02), () => {
        const dAng = abs(atan(sin(phi.sub(0.75)), cos(phi.sub(0.75))));
        const rArg = r.sub(moonR.mul(1.04)).div(0.032);
        const aArg = dAng.div(0.26);
        const dSpot = exp(rArg.mul(rArg).negate()).mul(exp(aArg.mul(aArg).negate()));
        const rayArg = dAng.div(0.12);
        const ray = exp(rOut.mul(-3.0)).mul(exp(rayArg.mul(rayArg).negate())).mul(0.65);
        col.addAssign(vec3(1.0, 0.98, 0.92).mul(dSpot.mul(3.4).add(ray)).mul(uDiamondRing));
      });

      const edgeFade = float(1.0).sub(smoothstep(0.72, 1.0, r));
      const alpha = clamp(
        corona.add(chromo).add(uDiamondRing.mul(0.4)).mul(edgeFade),
        0.0,
        0.98
      );
      outRgba.assign(vec4(col, alpha));
    });

    return outRgba;
  })();

  mat.uniforms = {
    uTotality,
    uDiamondRing,
    uTime,
  };
  return mat;
}

interface InspectedSkyTarget {
  kind: 'body' | 'star';
  name: string;
  subtitle: string;
  icon: string;
  mesh?: THREE.Object3D;
  radiusKm?: number;
  star?: NavStarEntry;
}


export interface LookingGlassSkyDeps {
  worldScene: THREE.Scene;
  camera: THREE.Camera;
  controls: OriginAwareControls;
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
  starsRef?: { value: THREE.Group | null };
  getHideableSkyGroups?: () => Array<THREE.Object3D | null | undefined>;
  onSceneSync?: () => void;
}

let activeLookingGlassController: LookingGlassSkyController | null = null;

/** Enters Looking Glass Sky View on a chosen preset (or Earth Berlin night sky by default). */
export function launchLookingGlassSkyView(presetId: string = 'berlin'): void {
  activeLookingGlassController?.applyPreset(presetId);
}

/** Enters Looking Glass Sky View on any solid planet, dwarf planet, or moon (auto-framing parent planet if moon!). */
export function enterSkyViewOnBody(bodyName: string): void {
  activeLookingGlassController?.enterForBody(bodyName);
}


export class LookingGlassSkyController {
  private deps: LookingGlassSkyDeps;

  // 3D Atmospheric Sky Dome (centered on camera at origin in worldScene)
  private skyDomeMesh: THREE.Mesh;
  private skyDomeMat: SkyDomeNodeMaterial;

  // Foreground Total Solar Eclipse Corona + Black Moon Occulter billboard (visible only during totality)
  private eclipseBillboard: THREE.Mesh;
  private eclipseBillboardMat: EclipseBillboardNodeMaterial;

  // 3D Horizon-aligned Alt/Az Coordinate Grid
  private altAzGrid: THREE.LineSegments;
  private altAzGridMat: THREE.LineBasicMaterial;

  // 3D J2000 Equatorial (RA/Dec) Grid & Golden Ecliptic Line
  private eqGrid: THREE.LineSegments;
  private eqGridMat: THREE.LineBasicMaterial;
  private eclipticLine: THREE.Line;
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
  private lastSiteAltMeters = 0;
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
  private activeStarProfile: LookingGlassUserProfile = getSavedOrDefaultStarVisualProfile();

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
  private onCanvasPointerMoveBound: (e: PointerEvent) => void;
  private rulerDownPos = new THREE.Vector2();
  private onCanvasPointerUpBound: (e: PointerEvent) => void;
  private pointerDownOnCanvas = false;
  private navSeq = 0;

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

  // LG-5A: Observer-centric Finder navigation state (smooth slew, reticle, sidereal tracking, time-lapse, Free Sky View, saved return)
  private activeSlew: {
    startDir: THREE.Vector3;
    target: ObserverSkyTarget;
    startFov: number;
    targetFov: number | null;
    elapsed: number;
    duration: number;
    trackAfter: boolean;
  } | null = null;
  private trackedSkyTarget: ObserverSkyTarget | null = null;
  private reticleTarget: ObserverSkyTarget | null = null;
  private reticleExpiresAt = 0;
  private reticleEl: HTMLDivElement;
  private navBannerEl: HTMLDivElement;
  private timeLapseTarget: { target: ObserverSkyTarget; targetFovDeg?: number; elapsed: number } | null = null;
  private freeSkyView = false;
  private savedGroundMesh: THREE.Object3D | null = null;
  private savedObserverState: SavedObserverState | null = null;
  private dragStartPos = new THREE.Vector2();

  constructor(deps: LookingGlassSkyDeps) {
    this.deps = deps;
    activeLookingGlassController = this;

    // 1) Atmospheric Sky Dome (worldScene origin, rendered before planets/Sun, after background stars)
    const domeGeo = new THREE.SphereGeometry(250, 64, 32);
    this.skyDomeMat = createSkyDomeNodeMaterial();
    this.skyDomeMesh = new THREE.Mesh(domeGeo, this.skyDomeMat);
    this.skyDomeMesh.name = 'LookingGlassSkyDome';
    this.skyDomeMesh.frustumCulled = false;
    this.skyDomeMesh.renderOrder = -100;
    this.skyDomeMesh.visible = false;
    deps.worldScene.add(this.skyDomeMesh);

    // 1b) Foreground Total Solar Eclipse Corona + Black Lunar Disc billboard (rendered over Sun during totality)
    const corGeo = new THREE.PlaneGeometry(1, 1);
    this.eclipseBillboardMat = createEclipseCoronaNodeMaterial();
    this.eclipseBillboard = new THREE.Mesh(corGeo, this.eclipseBillboardMat);
    this.eclipseBillboard.name = 'LookingGlassEclipseCorona';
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
    this.overlayRoot.className = 'looking-glass-overlay-layer';
    this.overlayRoot.style.display = 'none';
    document.body.appendChild(this.overlayRoot);

    for (const c of CARDINALS) {
      const el = document.createElement('div');
      el.className = `looking-glass-cardinal${c.major ? ' major' : ''}`;
      el.textContent = c.label;
      this.overlayRoot.appendChild(el);
      this.cardinalEls.push(el);
    }

    for (let i = 0; i < 20; i++) {
      const tick = document.createElement('div');
      tick.className = 'looking-glass-grid-tick';
      tick.style.display = 'none';
      this.overlayRoot.appendChild(tick);
      this.gridTickPool.push(tick);
    }

    for (let i = 0; i < 16; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'looking-glass-sky-label';
      btn.style.display = 'none';
      this.overlayRoot.appendChild(btn);
      this.planetLabelPool.push(btn);
    }

    for (let i = 0; i < BRIGHT_NAV_STARS.length; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'looking-glass-star-label';
      btn.style.display = 'none';
      this.overlayRoot.appendChild(btn);
      this.starLabelPool.push(btn);
    }

    for (let i = 0; i < CONSTELLATION_LABELS.length; i++) {
      const el = document.createElement('div');
      el.className = 'looking-glass-const-label';
      el.textContent = CONSTELLATION_LABELS[i].name;
      el.style.display = 'none';
      this.overlayRoot.appendChild(el);
      this.constLabelPool.push(el);
    }

    this.rulerBadgeEl = document.createElement('div');
    this.rulerBadgeEl.className = 'looking-glass-ruler-badge';
    this.rulerBadgeEl.style.display = 'none';
    this.overlayRoot.appendChild(this.rulerBadgeEl);

    // Looking Glass translucent top-left Astronomical Info Card (hidden until an object is clicked)
    this.infoCardEl = document.createElement('div');
    this.infoCardEl.className = 'looking-glass-info-card';
    this.infoCardEl.style.display = 'none';
    this.overlayRoot.appendChild(this.infoCardEl);

    // 3b) Collapsible Sky Tools Drawer (only visible when user clicks 🧰 Tools in Sky View!)
    this.toolsDrawerEl = document.createElement('div');
    this.toolsDrawerEl.className = 'looking-glass-tools-drawer';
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
        <div class="st-drow" style="margin-top:6px;">
          <span class="st-dlabel">Star Profile</span>
          <div class="st-dgroup" id="st-star-profile-group">
            <button type="button" class="st-pill" data-star-profile="optical" title="Natural dark-adapted visual observation">✨ Natural Vision</button>
            <button type="button" class="st-pill active" data-star-profile="planetarium" title="Enhanced bright-star hierarchy & mid-bright star depth">🪐 Planetarium</button>
            <button type="button" class="st-pill" data-star-profile="astrophotography" title="Photographic HDR visualization of deep-sky nebulae & star colors">📷 Astro</button>
          </div>
        </div>
        <div class="st-dnote" id="st-astro-note" style="display:none;color:#93c5fd;">📷 Fotografische Visualisierung / Photographic HDR Visualization</div>
        <div class="st-dnote" style="font-size:10px;opacity:0.72;margin-top:4px;">Deep-Sky Credits: M42 NASA, ESA, M. Robberto (STScI/ESA, CC-BY 4.0) · M45 DSS2 (STScI/AURA/Caltech/ROE, educational/non-commercial)</div>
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

    // 4) Compact Looking Glass Bottom Observer Bar (only shown in Surface mode)
    this.barEl = document.createElement('div');
    this.barEl.className = 'looking-glass-bar';
    const presetOpts = LOOKING_GLASS_PRESETS.map(
      (p) => `<option value="${p.id}">${p.label}</option>`
    ).join('');
    this.barEl.innerHTML = `
      <div class="st-bar-top">
        <div class="st-telemetry-wrap">
          <div class="st-telemetry" id="st-telemetry" title="Through the glass, into the cosmos.">🔭 Looking Glass</div>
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
      if (getCameraMode() !== 'surface') return;
      if ((e.target as HTMLElement | null)?.tagName !== 'CANVAS') return;
      this.pointerDownOnCanvas = true;
      this.dragStartPos.set(e.clientX, e.clientY);
      if (!this.rulerMode) return;
      this.rulerDownPos.set(e.clientX, e.clientY);
    };
    this.onCanvasPointerMoveBound = (e: PointerEvent) => {
      if (!this.pointerDownOnCanvas || getCameraMode() !== 'surface') return;
      if (Math.hypot(e.clientX - this.dragStartPos.x, e.clientY - this.dragStartPos.y) > 8) {
        if (this.trackedSkyTarget || this.activeSlew) {
          this.trackedSkyTarget = null;
          this.activeSlew = null;
          this.syncNavBanner();
        }
      }
    };
    this.onCanvasPointerUpBound = (e: PointerEvent) => {
      this.pointerDownOnCanvas = false;
      if (getCameraMode() !== 'surface') return;
      if ((e.target as HTMLElement | null)?.tagName !== 'CANVAS') return;
      if (!this.rulerMode) return;
      if (Math.hypot(e.clientX - this.rulerDownPos.x, e.clientY - this.rulerDownPos.y) > 6) return;
      this.handleRulerClick(e.clientX, e.clientY);
    };
    window.addEventListener('pointerdown', this.onCanvasPointerDownBound);
    window.addEventListener('pointermove', this.onCanvasPointerMoveBound);
    window.addEventListener('pointerup', this.onCanvasPointerUpBound);
    window.addEventListener('pointercancel', this.onCanvasPointerUpBound);

    // LG-5A: Subtle temporary target reticle (ring strictly centered at target px, label anchored below) & responsive status/return banner
    this.reticleEl = document.createElement('div');
    this.reticleEl.id = 'lg-target-reticle';
    this.reticleEl.className = 'lg-sky-reticle';
    this.reticleEl.style.cssText =
      'position:fixed;display:none;pointer-events:none;z-index:18;width:0;height:0;';
    this.reticleEl.innerHTML =
      '<div style="position:absolute;left:-20px;top:-20px;width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(130,210,255,0.88);box-shadow:0 0 12px rgba(90,185,255,0.45);"></div>' +
      '<div class="lg-reticle-lbl" style="position:absolute;left:0;top:24px;transform:translateX(-50%);padding:2px 7px;border-radius:99px;background:rgba(10,16,28,0.82);border:1px solid rgba(120,190,255,0.35);color:#dff0ff;font-size:11px;white-space:nowrap;"></div>';
    this.overlayRoot.appendChild(this.reticleEl);

    this.navBannerEl = document.createElement('div');
    this.navBannerEl.id = 'lg-nav-banner';
    this.navBannerEl.className = 'lg-nav-banner';
    this.navBannerEl.style.cssText =
      'position:fixed;top:62px;left:50%;transform:translateX(-50%);max-width:calc(100vw - 24px);flex-wrap:wrap;justify-content:center;display:none;gap:6px 8px;align-items:center;padding:5px 12px;border-radius:16px;background:rgba(10,18,32,0.88);border:1px solid rgba(115,180,255,0.38);color:#e6f2ff;font-size:12px;z-index:26;pointer-events:auto;backdrop-filter:blur(8px);';
    this.overlayRoot.appendChild(this.navBannerEl);

    this.registerObserverBridge();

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
    // Altitude rings every 15° (0°, 15°, 30°, 45°, 60°, 75°) — Looking Glass Alt/Az dome grid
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

  private buildEclipticLine(radius: number): THREE.Line {
    const eps = THREE.MathUtils.degToRad(23.4392911);
    const cosE = Math.cos(eps);
    const sinE = Math.sin(eps);
    const pts: number[] = [];
    for (let lon = 0; lon <= 360; lon += 3) {
      const l = THREE.MathUtils.degToRad(lon);
      const xEq = Math.cos(l);
      const yEq = Math.sin(l) * cosE;
      const zEq = Math.sin(l) * sinE;
      pts.push(radius * xEq, radius * zEq, -radius * yEq);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const loop = new THREE.Line(geo, this.eclipticLineMat);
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
        this.toolsDrawerEl.querySelectorAll('.st-dtab').forEach((b) => {
          b.classList.toggle('active', b === tab);
        });
        this.toolsDrawerEl
          .querySelectorAll<HTMLElement>('.st-dpanel')
          .forEach((p) => {
            p.classList.toggle('active', p.dataset.panel === name);
          });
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

    // LG-4E / LG-5D / LG-6B: 3-Profile switcher (Natural Vision / Planetarium [default] / Astrophotography)
    const applyProfile = (prof: LookingGlassUserProfile, persist: boolean) => {
      this.activeStarProfile = prof;
      if (persist) saveStarVisualProfile(prof);
      const starMgr = this.deps.starsRef?.value?.userData?.manager as
        | Partial<Pick<StarManager, 'setVisualProfile'>>
        | undefined;
      starMgr?.setVisualProfile?.(prof);
      const dsoGrp = this.deps.starsRef?.value?.userData?.deepSkyGroup as THREE.Group | undefined;
      (dsoGrp?.userData?.setVisualProfile as ((m: number) => void) | undefined)?.(starVisualProfileToMode(prof));
      profileBtns.forEach((b) => b.classList.toggle('active', b.dataset.starProfile === prof));
      const astroNote = this.toolsDrawerEl.querySelector('#st-astro-note') as HTMLElement | null;
      if (astroNote) {
        const isDe = getLocale() === 'de';
        astroNote.textContent = isDe
          ? '📷 Fotografische Visualisierung (HDR-Nebeldarstellung)'
          : '📷 Photographic Visualization (HDR Deep-Sky Stretch)';
        astroNote.style.display = prof === 'astrophotography' ? 'block' : 'none';
      }
    };
    const initialProf = getSavedOrDefaultStarVisualProfile();
    const profileBtns = this.toolsDrawerEl.querySelectorAll<HTMLButtonElement>('[data-star-profile]');
    applyProfile(initialProf, false);
    profileBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const prof = btn.dataset.starProfile as LookingGlassUserProfile | undefined;
        if (prof !== 'optical' && prof !== 'planetarium' && prof !== 'astrophotography') return;
        applyProfile(prof, true);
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
    const presetMatch = LOOKING_GLASS_PRESETS.find(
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

  public setBortle(value: number): void {
    const slider = this.toolsDrawerEl.querySelector<HTMLInputElement>('#st-bortle-slider');
    if (!slider || !Number.isFinite(value)) return;
    slider.value = String(Math.round(THREE.MathUtils.clamp(value, 1, 9)));
    slider.dispatchEvent(new Event('input'));
  }

  public setAtmosphereEnabled(enabled: boolean): void {
    this.showAtmosphere = Boolean(enabled);
    const btnAtmo = this.barEl?.querySelector('#st-btn-atmo') as HTMLButtonElement | null;
    btnAtmo?.classList.toggle('active', this.showAtmosphere);
  }

  public getAtmosphereDiagnosticState(): {
    showAtmosphere: boolean;
    bortle: number;
    skyZenith: [number, number, number];
    elevationM: number;
  } {
    return {
      showAtmosphere: this.showAtmosphere,
      bortle: this.bortleScale,
      skyZenith: [this.tmpNormal.x, this.tmpNormal.y, this.tmpNormal.z],
      elevationM: this.lastSiteAltMeters,
    };
  }

  public pointSurfaceCameraToward(azDeg?: number, pitchDeg?: number): void {
    const forward = this.deps.camera.getWorldDirection(new THREE.Vector3());
    const az = azDeg === undefined
      ? Math.atan2(forward.dot(this.tmpEast), forward.dot(this.tmpNorth))
      : THREE.MathUtils.degToRad(azDeg);
    // Keep a horizontal component even at the navigation controller's pitch limits.
    const pitch = THREE.MathUtils.clamp(
      pitchDeg === undefined
        ? Math.asin(THREE.MathUtils.clamp(forward.dot(this.tmpNormal), -1, 1))
        : THREE.MathUtils.degToRad(pitchDeg),
      Math.asin(-0.96), Math.asin(0.995)
    );
    const dir = this.tmpNorth.clone().multiplyScalar(Math.cos(az))
      .addScaledVector(this.tmpEast, Math.sin(az))
      .multiplyScalar(Math.cos(pitch))
      .addScaledVector(this.tmpNormal, Math.sin(pitch));
    pointSurfaceCameraToward(dir);
  }

  public applyPreset(presetId: string): void {
    const preset = LOOKING_GLASS_PRESETS.find((p) => p.id === presetId);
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
      config.stop = preset.simSpeed === 0;
    } else if (config.stop || Math.abs(config.simulationSpeed) > 60) {
      // Reset runaway timelapse speeds (e.g. after watching an eclipse) back to calm real-time night sky
      config.simulationSpeed = 1;
      config.stop = false;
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
      this.activeSlew = null;
      this.trackedSkyTarget = null;
      this.reticleTarget = null;
      this.timeLapseTarget = null;
      this.setFreeSkyViewInternal(false);
      this.reticleEl.style.display = 'none';
      this.navBannerEl.style.display = 'none';
      this.infoCardEl.style.display = 'none';
      this.toolsOpen = false;
      this.toolsDrawerEl.classList.remove('visible');
      this.barEl.querySelector('#st-btn-tools')?.classList.remove('active');
      this.rulerLine.visible = false;
      this.rulerBadgeEl.style.display = 'none';
      this.meteorSystem.group.visible = false;
      const starMgr = this.deps.starsRef?.value?.userData?.manager as
        | Partial<Pick<StarManager, 'setSkyAtmosphereParams' | 'setTelescopeAperture' | 'setInLookingGlass'>>
        | undefined;
      starMgr?.setSkyAtmosphereParams?.(null, 0, this.bortleScale, 0);
      starMgr?.setTelescopeAperture?.(60);
      starMgr?.setInLookingGlass?.(false);
      const mwExit = this.deps.starsRef?.value?.userData?.milkyWay as
        | { setSkyAtmosphereParams?: (z: THREE.Vector3 | null, s: number, b: number, e: boolean, p: number, fov: number) => void }
        | undefined;
      mwExit?.setSkyAtmosphereParams?.(null, 0, 1, true, 1, 60);
      const dsoExit = this.deps.starsRef?.value?.userData?.deepSkyGroup as THREE.Group | undefined;
      (dsoExit?.userData?.setSkyOpticalParams as ((z: THREE.Vector3 | null, s: number, b: number, e: boolean, p: number, fov: number) => void) | undefined)?.(
        null, 0, 1, true, 1, 60
      );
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
    if (!active) {
      ++this.navSeq;
      this.activeSlew = null;
      this.trackedSkyTarget = null;
      this.timeLapseTarget = null;
      this.eclipseBillboard.visible = false;
    }
    this.altAzGrid.visible = active && this.showAltAzGrid;
    this.eqGrid.visible = active && this.showEqEclGrid;
    this.eclipticLine.visible = active && this.showEqEclGrid;
    this.overlayRoot.style.display = active ? 'block' : 'none';
    if (typeof document !== 'undefined') {
      document.body?.classList.toggle('looking-glass-open', active);
    }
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
          // LG-5C: Krisciunas & Schaefer (1991) lunar phase curve (opposition surge: Quarter Moon is ~10x dimmer than Full Moon)
          const phaseAngleDeg = THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(-sunMoonCos, -1, 1)));
          const deltaMag = 0.026 * phaseAngleDeg + 4e-9 * Math.pow(phaseAngleDeg, 4);
          const phaseFlux = Math.pow(10, -0.4 * deltaMag);
          moonIllum = phaseFlux * THREE.MathUtils.smoothstep(moonElevSin, -0.015, 0.06);
          // Earth's umbral shadow cone sits opposite the Sun (anti-solar radius ~0.72 deg + Moon 0.27 deg)
          const antiSunSepDeg = phaseAngleDeg;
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
    this.skyDomeMesh.visible = !this.freeSkyView && this.showAtmosphere && atmoType > 0.5;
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
      this.skyDomeMat.uniforms.uTime.value = qaSeconds(this.elapsed);
      this.skyDomeMat.uniforms.uFovDeg.value = (this.deps.camera as THREE.PerspectiveCamera).fov ?? 60;
    }

    const starMgr = this.deps.starsRef?.value?.userData?.manager as
      | Partial<Pick<StarManager, 'setSkyAtmosphereParams' | 'setTelescopeAperture' | 'setInLookingGlass'>>
      | undefined;
    const starAtmoStrength =
      !this.freeSkyView && this.showAtmosphere && atmoType > 0.5 ? (atmoType === 1.0 ? 1.0 : 0.65) : 0.0;
    const effectiveBortle = atmoType === 1.0 ? this.bortleScale : 1.0;
    // Match the current site so manual relocation cannot retain a previous preset's pressure.
    const site = atmoType === 1 ? LOOKING_GLASS_PRESETS.find(p =>
      p.body === 'Earth' && Math.abs(p.lat - this.lastLatDeg) < 0.01 &&
      Math.abs(p.lon - this.lastLonDeg) < 0.01
    ) : undefined;
    this.lastSiteAltMeters = site?.altMeters ?? 0;
    const pressureScale = earthPressureScale(site?.altMeters);
    starMgr?.setSkyAtmosphereParams?.(
      this.tmpNormal, starAtmoStrength, effectiveBortle, qaSeconds(this.elapsed),
      atmoType === 1, pressureScale, planetaryHorizonMag(atmoType)
    );
    const mwCtrl = this.deps.starsRef?.value?.userData?.milkyWay as
      | { setSkyAtmosphereParams?: (z: THREE.Vector3 | null, s: number, b: number, e: boolean, p: number, fov: number) => void }
      | undefined;
    const camFov = (this.deps.camera as THREE.PerspectiveCamera).fov ?? 60;
    starMgr?.setInLookingGlass?.(true);
    starMgr?.setTelescopeAperture?.(camFov);
    mwCtrl?.setSkyAtmosphereParams?.(
      this.tmpNormal, starAtmoStrength, effectiveBortle, atmoType === 1, pressureScale, camFov
    );
    const dsoGrp = this.deps.starsRef?.value?.userData?.deepSkyGroup as THREE.Group | undefined;
    (dsoGrp?.userData?.setVisualProfile as ((m: number) => void) | undefined)?.(
      starVisualProfileToMode(this.activeStarProfile)
    );
    (dsoGrp?.userData?.setSkyOpticalParams as ((z: THREE.Vector3 | null, s: number, b: number, e: boolean, p: number, fov: number) => void) | undefined)?.(
      this.tmpNormal, starAtmoStrength, effectiveBortle, atmoType === 1, pressureScale, camFov
    );

    // 1b) Foreground Total Solar Eclipse Corona + Black Lunar Silhouette right over the Sun
    this.updateObserverNavigation(deltaSec);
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
    const wantAltAz = this.showAltAzGrid || this.freeSkyView;
    this.altAzGrid.visible = wantAltAz;
    if (wantAltAz) {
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

    // 3b) Project Looking Glass Degree Tick Labels onto the Alt/Az Grid (when Grid is ON)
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

    // 4) Optional Planet & Moon Sky Labels (OFF by default — click centers & opens Looking Glass Info Card)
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

    // 4d) Seasonal 3D Meteor Showers (on Earth at dark night / twilight — paused cleanly when time is stopped!)
    const timePaused = config.stop || Math.abs(config.simulationSpeed) < 1e-6;
    const fixedTime = isQaTimeFixed();
    const meteorDt = timePaused || fixedTime ? 0 : deltaSec;
    const speedBoost = timePaused
      ? 1.0
      : Math.min(3.2, 1.0 + Math.log10(Math.max(1, Math.abs(config.simulationSpeed))) * 0.5);
    this.meteorSystem.update(
      meteorDt,
      !fixedTime && this.showMeteors && atmoType === 1.0,
      this.deps.camera.position,
      this.tmpNormal,
      config.date,
      skyDarkness,
      speedBoost
    );
    if (fixedTime) this.meteorSystem.group.visible = false;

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
        telEl.textContent = `🔭 ${t(this.lastBodyName)} (${latStr}, ${lonStr}) · Az ${Math.round(centerAzDeg)}° · Alt ${lookAlt >= 0 ? '+' : ''}${Math.round(lookAlt)}° · ${t(phaseTag)}`;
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
        const mag = 60 / Math.max(0.1, curFov);
        const isZoomed = Math.abs(curFov - 60) > 2.5;
        fovBadge.classList.toggle('zoomed', isZoomed);
        const skyTel = this.deps.starsRef?.value?.userData?.skyTileStreamer?.getTelemetry?.() as
          | { active?: boolean; starsVisible?: number; maxMagVisible?: number; loadingCount?: number }
          | undefined;
        const baseFovText =
          curFov < 10 ? `FOV ${curFov.toFixed(1)}° (${Math.round(mag)}×)` : `FOV ${Math.round(curFov)}°`;
        if (skyTel?.active && (skyTel.starsVisible ?? 0) > 0) {
          fovBadge.textContent = `${baseFovText} · DR4 +${(skyTel.starsVisible ?? 0).toLocaleString('en-US')} ★ (Mag ${(skyTel.maxMagVisible ?? 15).toFixed(1)})`;
        } else if (skyTel?.active && (skyTel.loadingCount ?? 0) > 0) {
          fovBadge.textContent = `${baseFovText} · DR4…`;
        } else {
          fovBadge.textContent = baseFovText;
        }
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
      this.activeSlew = null;
      this.trackedSkyTarget = null;
      this.reticleTarget = null;
      this.timeLapseTarget = null;
      this.setFreeSkyViewInternal(false);
      this.reticleEl.style.display = 'none';
      this.navBannerEl.style.display = 'none';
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

  private captureSavedObserverStateIfNeeded(): void {
    if (this.savedObserverState) return;
    const isDe = getLocale() === 'de';
    const latStr = `${Math.abs(this.lastLatDeg).toFixed(1)}°${this.lastLatDeg >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(this.lastLonDeg).toFixed(1)}°${this.lastLonDeg >= 0 ? (isDe ? 'O' : 'E') : 'W'}`;
    const d = config.date;
    const hm = `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;
    const curFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.deps.camera.quaternion).normalize();
    this.savedObserverState = {
      bodyName: this.lastBodyName || 'Earth',
      latDeg: this.lastLatDeg,
      lonDeg: this.lastLonDeg,
      dateMs: d.getTime(),
      fovDeg: getSurfaceFovDeg(),
      wasStopped: Boolean(config.stop),
      lookDir: [curFwd.x, curFwd.y, curFwd.z],
      label: `${latStr} ${lonStr} · ${hm}`,
    };
  }

  private setFreeSkyViewInternal(enabled: boolean): void {
    this.freeSkyView = enabled;
    const focused = getFocusedObject();
    if (enabled && focused?.mesh) {
      if (this.savedGroundMesh && this.savedGroundMesh !== focused.mesh) {
        this.savedGroundMesh.visible = true;
      }
      this.savedGroundMesh = focused.mesh;
      focused.mesh.visible = false;
      this.altAzGrid.visible = true;
    } else if (!enabled && this.savedGroundMesh) {
      this.savedGroundMesh.visible = true;
      this.savedGroundMesh = null;
      this.altAzGrid.visible = getCameraMode() === 'surface' && this.showAltAzGrid;
    }
    this.syncNavBanner();
  }

  private syncNavBanner(): void {
    const isDe = getLocale() === 'de';
    const pills: string[] = [];
    if (this.timeLapseTarget) {
      pills.push(
        `<span>⏩ ${isDe ? 'Zeitraffer zu' : 'Time-lapse to'} <b>${this.timeLapseTarget.target.name}</b>…</span>` +
          `<button type="button" id="lg-nav-stop-tl" class="st-pill" style="padding:3px 10px;">${isDe ? 'Stopp' : 'Stop'}</button>`
      );
    } else if (this.trackedSkyTarget) {
      pills.push(
        `<span>🎯 ${isDe ? 'Verfolge' : 'Tracking'} <b>${this.trackedSkyTarget.name}</b></span>` +
          `<button type="button" id="lg-nav-stop-track" class="st-pill" style="padding:3px 10px;">${isDe ? 'Stopp' : 'Stop'}</button>`
      );
    } else if (this.reticleTarget && performance.now() < this.reticleExpiresAt) {
      pills.push(
        `<span>✨ <b>${this.reticleTarget.name}</b></span>` +
          `<button type="button" id="lg-nav-dismiss-card" class="st-pill" style="padding:2px 8px;">✕</button>`
      );
    }
    if (this.freeSkyView) {
      pills.push(
        `<span>🌐 ${isDe ? 'Freie Himmelssicht' : 'Free Sky View'}</span>` +
          `<button type="button" id="lg-nav-exit-free" class="st-pill" style="padding:3px 10px;">${isDe ? 'Horizont an' : 'Restore Horizon'}</button>`
      );
    }
    if (this.savedObserverState) {
      pills.push(
        `<button type="button" id="lg-nav-restore" class="st-pill" style="padding:3px 10px;">↩ ${isDe ? 'Zurück' : 'Return'} (${this.savedObserverState.label})</button>`
      );
    }
    if (pills.length === 0) {
      this.navBannerEl.style.display = 'none';
      this.navBannerEl.innerHTML = '';
      return;
    }
    this.navBannerEl.innerHTML = pills.join('<span style="opacity:0.35;">|</span>');
    this.navBannerEl.style.display = 'flex';
    this.navBannerEl.querySelector('#lg-nav-stop-tl')?.addEventListener('click', () => {
      this.timeLapseTarget = null;
      config.stop = true;
      this.syncNavBanner();
    });
    this.navBannerEl.querySelector('#lg-nav-stop-track')?.addEventListener('click', () => {
      this.trackedSkyTarget = null;
      this.syncNavBanner();
    });
    this.navBannerEl.querySelector('#lg-nav-dismiss-card')?.addEventListener('click', () => {
      this.reticleTarget = null;
      this.reticleExpiresAt = 0;
      this.syncNavBanner();
    });
    this.navBannerEl.querySelector('#lg-nav-exit-free')?.addEventListener('click', () => {
      this.setFreeSkyViewInternal(false);
    });
    this.navBannerEl.querySelector('#lg-nav-restore')?.addEventListener('click', () => {
      this.restoreSavedObserverStateInternal();
    });
  }

  private restoreSavedObserverStateInternal(): boolean {
    if (!this.savedObserverState) return false;
    const isDe = getLocale() === 'de';
    const st = this.savedObserverState;
    const seq = ++this.navSeq;
    this.savedObserverState = null;
    this.timeLapseTarget = null;
    this.trackedSkyTarget = null;
    this.activeSlew = null;
    this.reticleTarget = null;
    this.setFreeSkyViewInternal(false);
    config.date = new Date(st.dateMs);
    config.stop = st.wasStopped;
    landOnBodyLatLon(st.bodyName, st.latDeg, st.lonDeg, { skyView: true });
    window.setTimeout(() => {
      if (seq !== this.navSeq) return;
      if (Number.isFinite(st.fovDeg)) setSurfaceFovDeg(st.fovDeg);
      if (st.lookDir) pointSurfaceCameraToward(new THREE.Vector3(st.lookDir[0], st.lookDir[1], st.lookDir[2]));
    }, 180);
    showFocusNotification(
      isDe ? `↩ Zurück am Ausgangspunkt (${st.label})` : `↩ Returned to original state (${st.label})`
    );
    this.syncNavBanner();
    return true;
  }

  private registerObserverBridge(): void {
    registerLookingGlassNavigationBridge({
      getObserverContext: (): ObserverContext | null => {
        if (getCameraMode() !== 'surface') return null;
        return {
          active: true,
          bodyName: this.lastBodyName || 'Earth',
          latDeg: this.lastLatDeg,
          lonDeg: this.lastLonDeg,
          zenithWorld: this.tmpNormal.clone(),
          northWorld: this.tmpNorth.clone(),
          eastWorld: this.tmpEast.clone(),
          sunWorld: this.tmpSunDir.clone(),
          fovDeg: getSurfaceFovDeg(),
          date: new Date(config.date.getTime()),
          freeSkyView: this.freeSkyView,
          hasSavedState: Boolean(this.savedObserverState),
          savedStateLabel: this.savedObserverState?.label ?? null,
        };
      },
      slewToSkyTarget: (target, options) => {
        if (getCameraMode() !== 'surface') return false;
        const dir = target.getWorldDir();
        if (!dir) return false;
        const altDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(dir.dot(this.tmpNormal), -1, 1)));
        if (altDeg < -0.5 && !this.freeSkyView && !options?.allowBelowHorizon) {
          return false;
        }
        // P1-04: Cancel any prior tracking/time-lapse so a previous target cannot hijack new navigation!
        ++this.navSeq;
        this.timeLapseTarget = null;
        this.trackedSkyTarget = options?.track ? target : null;
        const curFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.deps.camera.quaternion).normalize();
        this.activeSlew = {
          startDir: curFwd,
          target,
          startFov: getSurfaceFovDeg(),
          targetFov: typeof options?.targetFovDeg === 'number' ? options.targetFovDeg : null,
          elapsed: 0,
          duration: 0.65,
          trackAfter: Boolean(options?.track),
        };
        if (options?.showReticle !== false) {
          this.reticleTarget = target;
          this.reticleExpiresAt = performance.now() + 6000;
        }
        this.syncNavBanner();
        return true;
      },
      stopTracking: () => {
        this.trackedSkyTarget = null;
        this.syncNavBanner();
      },
      getTrackedTargetId: () => this.trackedSkyTarget?.id ?? null,
      jumpToObservationTime: (date, target, targetFovDeg) => {
        if (getCameraMode() !== 'surface') return false;
        const isDe = getLocale() === 'de';
        this.captureSavedObserverStateIfNeeded();
        const seq = ++this.navSeq;
        this.timeLapseTarget = null;
        this.trackedSkyTarget = null;
        this.activeSlew = null;
        config.date = new Date(date.getTime());
        config.stop = true;
        window.setTimeout(() => {
          if (seq !== this.navSeq) return;
          const dir = target.getWorldDir();
          if (dir) {
            pointSurfaceCameraToward(dir);
            if (typeof targetFovDeg === 'number') setSurfaceFovDeg(targetFovDeg);
            this.reticleTarget = target;
            this.reticleExpiresAt = performance.now() + 6000;
          }
          this.syncNavBanner();
        }, 120);
        showFocusNotification(
          isDe ? `🕒 Beobachtungszeit für ${target.name} eingestellt` : `🕒 Observation time set for ${target.name}`
        );
        this.syncNavBanner();
        return true;
      },
      startTimeLapseToTarget: (target, targetFovDeg) => {
        if (getCameraMode() !== 'surface') return false;
        this.captureSavedObserverStateIfNeeded();
        ++this.navSeq;
        this.trackedSkyTarget = null;
        this.activeSlew = null;
        this.timeLapseTarget = { target, targetFovDeg, elapsed: 0 };
        this.syncNavBanner();
        return true;
      },
      stopTimeLapse: () => {
        this.timeLapseTarget = null;
        config.stop = true;
        this.syncNavBanner();
      },
      isTimeLapseActive: () => Boolean(this.timeLapseTarget),
      jumpToAlternativeSite: (site: AlternativeSiteSuggestion, target, targetFovDeg) => {
        if (getCameraMode() !== 'surface') return false;
        const isDe = getLocale() === 'de';
        this.captureSavedObserverStateIfNeeded();
        const seq = ++this.navSeq;
        this.timeLapseTarget = null;
        this.trackedSkyTarget = null;
        this.activeSlew = null;
        landOnBodyLatLon('Earth', site.latDeg, site.lonDeg, { skyView: true });
        window.setTimeout(() => {
          if (seq !== this.navSeq) return;
          const dir = target.getWorldDir();
          if (dir) {
            pointSurfaceCameraToward(dir);
            if (typeof targetFovDeg === 'number') setSurfaceFovDeg(targetFovDeg);
            this.reticleTarget = target;
            this.reticleExpiresAt = performance.now() + 6000;
          }
          this.syncNavBanner();
        }, 240);
        showFocusNotification(
          isDe ? `🌍 Standort gewechselt: ${site.label}` : `🌍 Switched site: ${site.label}`
        );
        this.syncNavBanner();
        return true;
      },
      setFreeSkyView: (enabled: boolean) => {
        this.setFreeSkyViewInternal(enabled);
      },
      isFreeSkyViewActive: () => this.freeSkyView,
      restoreSavedObserverState: () => this.restoreSavedObserverStateInternal(),
    });
  }

  private updateObserverNavigation(deltaSec: number): void {
    const isDe = getLocale() === 'de';
    if (this.timeLapseTarget) {
      const tl = this.timeLapseTarget;
      tl.elapsed += deltaSec;
      config.date = new Date(config.date.getTime() + deltaSec * 45 * 60 * 1000);
      config.stop = true;
      const dir = tl.target.getWorldDir();
      if (dir) {
        const altDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(dir.dot(this.tmpNormal), -1, 1)));
        const sunAltDeg = THREE.MathUtils.radToDeg(
          Math.asin(THREE.MathUtils.clamp(this.tmpSunDir.dot(this.tmpNormal), -1, 1))
        );
        const ready =
          tl.target.kind === 'sun' || tl.target.kind === 'moon'
            ? altDeg >= 10
            : tl.target.kind === 'dso'
              ? altDeg >= 6 && sunAltDeg <= -12
              : altDeg >= 6 && sunAltDeg <= -6;
        if (ready) {
          this.timeLapseTarget = null;
          pointSurfaceCameraToward(dir);
          if (typeof tl.targetFovDeg === 'number') setSurfaceFovDeg(tl.targetFovDeg);
          this.reticleTarget = tl.target;
          this.reticleExpiresAt = performance.now() + 6000;
          showFocusNotification(
            isDe
              ? `✨ ${tl.target.name} ist jetzt sichtbar (${altDeg.toFixed(1)}°)`
              : `✨ ${tl.target.name} is now visible (${altDeg.toFixed(1)}°)`
          );
          this.syncNavBanner();
        }
      }
      // P1-03: Separate timeout check regardless of `dir` — never falsely claim visible on timeout!
      if (this.timeLapseTarget && tl.elapsed > 32) {
        this.timeLapseTarget = null;
        showFocusNotification(
          isDe
            ? `⏱ Zeitraffer beendet — ${tl.target.name} in den nächsten 24 h nicht dunkel sichtbar`
            : `⏱ Time-lapse ended — ${tl.target.name} not darkly visible within 24 h`
        );
        this.syncNavBanner();
      }
    }

    if (this.activeSlew) {
      const s = this.activeSlew;
      s.elapsed += deltaSec;
      const t = Math.min(1, s.elapsed / s.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const targetDir = s.target.getWorldDir();
      if (targetDir) {
        const cur = s.startDir.clone().lerp(targetDir, ease).normalize();
        pointSurfaceCameraToward(cur);
      }
      if (s.targetFov !== null) {
        setSurfaceFovDeg(THREE.MathUtils.lerp(s.startFov, s.targetFov, ease));
      }
      if (t >= 1) {
        this.activeSlew = null;
      }
    } else if (this.trackedSkyTarget) {
      const dir = this.trackedSkyTarget.getWorldDir();
      if (dir) pointSurfaceCameraToward(dir);
    }

    const now = performance.now();
    const showReticle =
      this.reticleTarget && (this.trackedSkyTarget?.id === this.reticleTarget.id || now < this.reticleExpiresAt);
    if (showReticle && this.reticleTarget) {
      const dir = this.reticleTarget.getWorldDir();
      if (dir) {
        const projPos = this.deps.camera.position.clone().addScaledVector(dir, 100);
        projPos.project(this.deps.camera);
        if (projPos.z < 1) {
          const sx = (projPos.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-projPos.y * 0.5 + 0.5) * window.innerHeight;
          this.reticleEl.style.left = `${sx.toFixed(1)}px`;
          this.reticleEl.style.top = `${sy.toFixed(1)}px`;
          this.reticleEl.style.display = 'block';
          const altDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(dir.dot(this.tmpNormal), -1, 1)));
          const lbl = this.reticleEl.querySelector('.lg-reticle-lbl');
          if (lbl) {
            lbl.textContent =
              altDeg < 0 && this.freeSkyView
                ? `${this.reticleTarget.name} · ⬇ ${isDe ? 'Unter Horizont' : 'Below horizon'} (${altDeg.toFixed(1)}°)`
                : `${this.reticleTarget.name} · ${altDeg.toFixed(1)}°`;
          }
        } else {
          this.reticleEl.style.display = 'none';
        }
      }
    } else {
      this.reticleEl.style.display = 'none';
      if (this.reticleTarget && !this.trackedSkyTarget) {
        this.reticleTarget = null;
        this.syncNavBanner();
      }
    }
  }

  public dispose(): void {
    registerLookingGlassNavigationBridge(null);
    this.setFreeSkyViewInternal(false);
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
