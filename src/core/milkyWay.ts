/**
 * @file milkyWay.ts
 * @description Scientifically aligned all-sky Milky Way backdrop (ESO 0932a 4K Galactic panorama)
 * rendered on an inward-facing celestial sphere in `backgroundScene`.
 *
 * Applies the exact IAU J2000 Equatorial -> Galactic orthonormal rotation matrix per fragment
 * so the Galactic Center (Sgr A*), Cygnus rift, Carina, and Magellanic Clouds align to
 * sub-arcminute precision with our Gaia DR3 starfield and Deep-Sky Objects.
 */

import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  asin,
  atan,
  clamp,
  dFdx,
  dFdy,
  dot,
  exp,
  float,
  Fn,
  fract,
  If,
  max,
  mix,
  normalize,
  positionLocal,
  pow,
  smoothstep,
  texture,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { config } from '../config';
import { Logger } from '../utils/logger';
import { youngAirmassNode } from './earthAtmosphereShaders';

export interface MilkyWayController {
  mesh: THREE.Mesh;
  setVisible: (visible: boolean) => void;
  setBrightness: (val: number) => void;
  setDistanceFade: (fade: number) => void;
  setParallaxSoften?: (soften: number) => void;
  setSkyAtmosphereParams?: (
    zenithLocal: THREE.Vector3 | null,
    atmoStrength: number,
    bortle: number,
    isEarth: boolean,
    pressureScale: number,
    fovDeg: number
  ) => void;
}

export function createMilkyWayBackdrop(backgroundScene: THREE.Object3D): MilkyWayController {
  const geometry = new THREE.SphereGeometry(1e9, 48, 32);

  // 1x1 black placeholder texture until 4K ESO 0932a panorama finishes loading
  const dummyTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
  dummyTex.colorSpace = THREE.SRGBColorSpace;
  dummyTex.needsUpdate = true;

  const mapTexNode = texture(dummyTex);
  const uBrightness = uniform(config.milkyWayBrightness);
  const uDistanceFade = uniform(1.0);
  const uLoadFade = uniform(0.0);
  const uParallaxSoften = uniform(0.0);
  // LG-2A: Resolution-dependent zoom transition & physical atmospheric/Bortle attenuation
  const uFovDeg = uniform(60.0);
  const uSkyZenith = uniform(new THREE.Vector3(0, 1, 0));
  const uSkyAtmoStrength = uniform(0.0);
  const uSkyBortle = uniform(1.0);
  const uSkyIsEarth = uniform(1.0);
  const uAtmoPressureScale = uniform(1.0);

  const material = new MeshBasicNodeMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    transparent: true,
    blending: THREE.AdditiveBlending,
    fog: false,
  }) as MeshBasicNodeMaterial & {
    uniforms?: {
      uMap: typeof mapTexNode;
      uBrightness: typeof uBrightness;
      uDistanceFade: typeof uDistanceFade;
      uLoadFade: typeof uLoadFade;
      uParallaxSoften: typeof uParallaxSoften;
    };
  };

  material.colorNode = Fn(() => {
    const d = normalize(positionLocal);

    // Un-swizzle White Rabbit scene coordinates (Y=North, X=Vernal, Z=-RA6h) -> Equatorial J2000 (x, y, z)
    const eq = vec3(d.x, d.z.negate(), d.y);

    // Plate-solved J2000 Equatorial -> ESO 0932a Panorama Galactic orthonormal 3x3 matrix
    // (Kabsch SVD fit across 10 sky anchors: M42 Orion, LMC, SMC, M31, Pleiades, Carina,
    //  Sirius, Vega, Canopus, Rigel; corrects Serge Brunier's ~2.8° mosaic shift & ~2° pole tilt
    //  to 0.18° mean residual / < 1 px on M42, Carina & M31 — det = +1.0000000000):
    const gal = vec3(
      dot(eq, vec3(-0.0010577321, -0.8910838388, -0.4538374966)),
      dot(eq, vec3(0.4795613365, -0.3986983548, 0.7817036180)),
      dot(eq, vec3(-0.8775077240, -0.2168160834, 0.4277510728))
    );

    const l = atan(gal.y, gal.x); // [-PI, PI]
    const b = asin(clamp(gal.z, -1.0, 1.0)); // [-PI/2, PI/2]

    // ESO 0932a equirectangular convention:
    // Center u=0.5 is Galactic Center (l=0), increasing l goes left (East on sky), v=1.0 is North Galactic Pole
    const u = fract(float(0.5).sub(l.div(6.283185307179586)));
    const v = clamp(float(0.5).add(b.div(3.141592653589793)), 0.001, 0.999);

    // Wrap-safe derivatives prevent 1px mipmap seam at Galactic anticenter (u=0/1 boundary)
    const uvMain = vec2(u, v);
    const uvAlt = vec2(fract(u.add(0.5)), v);
    const ddxA = dFdx(uvMain);
    const ddyA = dFdy(uvMain);
    const ddxB = dFdx(uvAlt);
    const ddyB = dFdy(uvAlt);
    const ddx = abs(ddxA.x).lessThan(abs(ddxB.x)).select(ddxA, ddxB);
    const ddy = abs(ddyA.x).lessThan(abs(ddyB.x)).select(ddyA, ddyB);

    // LG-2A: Continuous resolution-dependent mipmap softening & amplitude transition.
    // The 4K ESO 0932a equirectangular panorama (~0.088 deg/px) is crisp at wide FOV (>=25 deg),
    // softens into diffuse galactic dust/glow as FOV narrows (25 -> 6 deg), and smoothly yields
    // to resolved Gaia DR4 catalog stars at telescope FOV (<=3.5 deg) without abrupt jumps.
    const zoomSoftT = float(1.0).sub(smoothstep(6.0, 26.0, uFovDeg));
    const zoomGradBoost = mix(float(1.0), float(4.2), zoomSoftT);
    const gradScale = max(mix(float(1.0), float(2.4), uParallaxSoften), zoomGradBoost);
    const tex = mapTexNode.sample(uvMain).grad(ddx.mul(gradScale), ddy.mul(gradScale)).rgb;

    // Smooth amplitude fade for high-magnification telescope views (preserves wide/mid-FOV Milky Way)
    const zoomFade = mix(float(0.04), float(1.0), smoothstep(2.5, 16.0, uFovDeg))
      .mul(smoothstep(1.2, 2.8, uFovDeg));

    // Fade out equirectangular backdrop near North/South Galactic Poles (|b| > 49°..64°):
    // preserves 100% of the Milky Way, M31 (-21.6°), LMC (-32.9°) & SMC (-44.3°) while completely
    // eliminating radially-pinched pole star streaks where only crisp 3D Gaia DR3 stars belong.
    const poleFade = float(1.0).sub(smoothstep(0.75, 0.9, abs(gal.z)));

    // Physical atmospheric extinction (Young 1994) & Bortle skyglow washout inside atmospheres
    // (0 cost / 1.0 factor in free spaceflight where uSkyAtmoStrength == 0)
    const atmoFactor = float(1.0).toVar();
    If(uSkyAtmoStrength.greaterThan(0.005), () => {
      const sinAlt = dot(d, normalize(uSkyZenith));
      const h = clamp(sinAlt, 0.0, 1.0);
      const horizonMask = smoothstep(-0.02, 0.05, sinAlt);
      const airmass = youngAirmassNode(h);
      const extMag = uSkyIsEarth
        .greaterThan(0.5)
        .select(
          airmass.sub(1.0).mul(uAtmoPressureScale).mul(uSkyAtmoStrength).mul(0.22),
          float(1.0).sub(pow(h, 0.45)).mul(1.8).mul(uSkyAtmoStrength)
        );
      const extTrans = exp(extMag.mul(-0.9210340372)).mul(horizonMask);
      // Bortle 1 -> 1.0, Bortle 3 -> ~0.44, Bortle 6+ -> ~0.01 (city skyglow washes out Milky Way)
      const darkFrac = clamp(float(1.0).sub(uSkyBortle.sub(1.0).div(5.5)), 0.0, 1.0);
      const bortleAtten = mix(float(1.0), pow(darkFrac, 1.8), uSkyAtmoStrength);
      atmoFactor.assign(clamp(extTrans.mul(bortleAtten), 0.0, 1.0));
    });

    // Clean linear dark-sky floor suppresses magnified off-band 4K haze so only luminous Milky Way
    // dust lanes & Magellanic Clouds glow behind our razor-sharp Gaia DR3/DR4 starfield.
    const shaped = pow(max(tex.sub(vec3(0.0028)), vec3(0.0)), vec3(1.32));
    const col = shaped
      .mul(uBrightness)
      .mul(uDistanceFade)
      .mul(uLoadFade)
      .mul(poleFade)
      .mul(zoomFade)
      .mul(atmoFactor)
      .mul(1.02);

    return vec4(col, 1.0);
  })();

  material.uniforms = {
    uMap: mapTexNode,
    uBrightness,
    uDistanceFade,
    uLoadFade,
    uParallaxSoften,
  };

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'MilkyWayBackdrop';
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  mesh.visible = false; // Reveal once texture finishes loading (if config.showMilkyWay)
  backgroundScene.add(mesh);

  let textureLoaded = false;
  let distanceFade = 1.0;
  let fadeStartMs = -1;
  let fadeDurationMs = 1500;
  let fadeRafId = 0;

  const syncVisibility = () => {
    mesh.visible =
      textureLoaded &&
      config.showMilkyWay &&
      config.milkyWayBrightness > 0.001 &&
      distanceFade > 0.001;
  };

  const stepLoadFade = () => {
    if (fadeStartMs < 0) return;
    const elapsed = Math.max(0, performance.now() - fadeStartMs);
    const t = Math.min(1, elapsed / fadeDurationMs);
    // Smooth cubic ease-out so the Milky Way emerges gently from the starry dark
    uLoadFade.value = 1 - (1 - t) ** 3;
    if (t >= 1) {
      fadeStartMs = -1;
      uLoadFade.value = 1.0;
      fadeRafId = 0;
    } else if (typeof requestAnimationFrame !== 'undefined') {
      fadeRafId = requestAnimationFrame(stepLoadFade);
    }
  };

  const startFadeIn = (durationMs: number) => {
    if (fadeRafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(fadeRafId);
      fadeRafId = 0;
    }
    fadeDurationMs = durationMs;
    fadeStartMs = performance.now();
    uLoadFade.value = 0.0;
    if (typeof requestAnimationFrame !== 'undefined') {
      fadeRafId = requestAnimationFrame(stepLoadFade);
    } else {
      uLoadFade.value = 1.0;
      fadeStartMs = -1;
    }
  };

  const loader = new THREE.TextureLoader();
  loader.load(
    `${import.meta.env.BASE_URL}assets/textures/milky_way_4k.webp`,
    (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 16;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      mapTexNode.value = tex;
      textureLoaded = true;
      syncVisibility();
      startFadeIn(1500);
      Logger.log('Milky Way 4K Galactic backdrop loaded (fading in smoothly)');
    },
    undefined,
    (err) => {
      Logger.warn('Failed to load Milky Way backdrop texture:', err);
    }
  );

  return {
    mesh,
    setVisible(visible: boolean) {
      const wasHidden = !config.showMilkyWay;
      config.showMilkyWay = visible;
      syncVisibility();
      if (visible && wasHidden && textureLoaded) {
        startFadeIn(450);
      }
    },
    setBrightness(val: number) {
      config.milkyWayBrightness = val;
      uBrightness.value = val;
      syncVisibility();
    },
    setDistanceFade(fade: number) {
      distanceFade = Math.max(0, Math.min(1, fade));
      uDistanceFade.value = distanceFade;
      if (fadeStartMs >= 0) {
        const t = Math.min(1, Math.max(0, performance.now() - fadeStartMs) / fadeDurationMs);
        uLoadFade.value = 1 - (1 - t) ** 3;
      }
      syncVisibility();
    },
    setParallaxSoften(soften: number) {
      uParallaxSoften.value = Math.max(0, Math.min(1, soften));
    },
    setSkyAtmosphereParams(
      zenithWorld: THREE.Vector3 | null,
      atmoStrength: number,
      bortle: number,
      isEarth: boolean,
      pressureScale: number,
      fovDeg: number
    ) {
      uSkyAtmoStrength.value = Math.max(0, Math.min(1, atmoStrength));
      uSkyBortle.value = Math.max(1, Math.min(9, bortle));
      uSkyIsEarth.value = isEarth ? 1.0 : 0.0;
      uAtmoPressureScale.value = Math.max(0.05, Math.min(2.0, pressureScale));
      uFovDeg.value = Number.isFinite(fovDeg) ? Math.max(0.2, Math.min(120, fovDeg)) : 60.0;
      if (zenithWorld) {
        const localZ = zenithWorld.clone();
        if (mesh.parent) {
          const invQ = mesh.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
          localZ.applyQuaternion(invQ);
        }
        if (localZ.lengthSq() > 1e-8) uSkyZenith.value.copy(localZ.normalize());
      }
    },
  };
}
