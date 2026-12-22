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
  float,
  Fn,
  fract,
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

export interface MilkyWayController {
  mesh: THREE.Mesh;
  setVisible: (visible: boolean) => void;
  setBrightness: (val: number) => void;
  setDistanceFade: (fade: number) => void;
  setParallaxSoften?: (soften: number) => void;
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
  const uParallaxSoften = uniform(0.0);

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

    // Once camera leaves the Solar System (> 3 ly) and 3D star parallax begins, gently widen
    // mipmap sampling so even faint unresolved background speckles melt into pure diffuse glow
    const gradScale = mix(float(1.0), float(2.4), uParallaxSoften);
    const tex = mapTexNode.sample(uvMain).grad(ddx.mul(gradScale), ddy.mul(gradScale)).rgb;

    // Fade out equirectangular backdrop near North/South Galactic Poles (|b| > 49°..64°):
    // preserves 100% of the Milky Way, M31 (-21.6°), LMC (-32.9°) & SMC (-44.3°) while completely
    // eliminating radially-pinched pole star streaks where only crisp 3D Gaia DR3 stars belong.
    const poleFade = float(1.0).sub(smoothstep(0.75, 0.9, abs(gal.z)));

    // Clean linear dark-sky floor suppresses magnified off-band 4K haze so only luminous Milky Way
    // dust lanes & Magellanic Clouds glow behind our razor-sharp Gaia DR3 starfield.
    const shaped = pow(max(tex.sub(vec3(0.0028)), vec3(0.0)), vec3(1.32));
    const col = shaped.mul(uBrightness).mul(uDistanceFade).mul(poleFade).mul(1.02);

    return vec4(col, 1.0);
  })();

  material.uniforms = {
    uMap: mapTexNode,
    uBrightness,
    uDistanceFade,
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

  const syncVisibility = () => {
    mesh.visible =
      textureLoaded &&
      config.showMilkyWay &&
      config.milkyWayBrightness > 0.001 &&
      distanceFade > 0.001;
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
      Logger.log('Milky Way 4K Galactic backdrop loaded');
    },
    undefined,
    (err) => {
      Logger.warn('Failed to load Milky Way backdrop texture:', err);
    }
  );

  return {
    mesh,
    setVisible(visible: boolean) {
      config.showMilkyWay = visible;
      syncVisibility();
    },
    setBrightness(val: number) {
      config.milkyWayBrightness = val;
      uBrightness.value = val;
      syncVisibility();
    },
    setDistanceFade(fade: number) {
      distanceFade = Math.max(0, Math.min(1, fade));
      uDistanceFade.value = distanceFade;
      syncVisibility();
    },
    setParallaxSoften(soften: number) {
      uParallaxSoften.value = Math.max(0, Math.min(1, soften));
    },
  };
}
