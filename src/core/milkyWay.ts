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
import { config } from '../config';
import { Logger } from '../utils/logger';

export interface MilkyWayController {
  mesh: THREE.Mesh;
  setVisible: (visible: boolean) => void;
  setBrightness: (val: number) => void;
  setDistanceFade: (fade: number) => void;
}

const MILKY_WAY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MILKY_WAY_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uBrightness;
  uniform float uDistanceFade;
  varying vec3 vDir;

  const float PI = 3.141592653589793;
  const float TWO_PI = 6.283185307179586;

  void main() {
    vec3 d = normalize(vDir);

    // Un-swizzle White Rabbit scene coordinates (Y=North, X=Vernal, Z=-RA6h) -> Equatorial J2000 (x, y, z)
    vec3 eq = vec3(d.x, -d.z, d.y);

    // Exact IAU J2000 Equatorial -> Galactic orthonormal 3x3 matrix (Hipparcos / IAU standard):
    // Row 0 -> Galactic Center (l=0, b=0)
    // Row 1 -> Galactic l=90, b=0
    // Row 2 -> North Galactic Pole (b=+90)
    vec3 gal = vec3(
      dot(eq, vec3(-0.0548755604, -0.8734370902, -0.4838350155)),
      dot(eq, vec3( 0.4941094279, -0.4448296300,  0.7469822445)),
      dot(eq, vec3(-0.8676661490, -0.1980763734,  0.4559837762))
    );

    float l = atan(gal.y, gal.x); // [-PI, PI]
    float b = asin(clamp(gal.z, -1.0, 1.0)); // [-PI/2, PI/2]

    // ESO 0932a equirectangular convention:
    // Center u=0.5 is Galactic Center (l=0), increasing l goes left (East on sky), v=1.0 is North Galactic Pole
    float u = fract(0.5 - l / TWO_PI);
    float v = clamp(0.5 + b / PI, 0.001, 0.999);

    // Wrap-safe derivatives prevent 1px mipmap seam at Galactic anticenter (u=0/1 boundary)
    float uAlt = fract(u + 0.5);
    vec2 ddxA = dFdx(vec2(u, v));
    vec2 ddyA = dFdy(vec2(u, v));
    vec2 ddxB = dFdx(vec2(uAlt, v));
    vec2 ddyB = dFdy(vec2(uAlt, v));
    vec2 ddx = abs(ddxA.x) < abs(ddxB.x) ? ddxA : ddxB;
    vec2 ddy = abs(ddyA.x) < abs(ddyB.x) ? ddyA : ddyB;

    vec3 tex = textureGrad(uMap, vec2(u, v), ddx, ddy).rgb;

    // Gentle contrast lift keeps deep inter-arm sky velvet black while revealing dust lanes & Magellanic Clouds
    vec3 shaped = pow(max(tex - vec3(0.015), vec3(0.0)), vec3(1.25));
    vec3 col = shaped * uBrightness * uDistanceFade * 0.95;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createMilkyWayBackdrop(backgroundScene: THREE.Object3D): MilkyWayController {
  const geometry = new THREE.SphereGeometry(1e9, 48, 32);

  const uniforms = {
    uMap: { value: null as THREE.Texture | null },
    uBrightness: { value: config.milkyWayBrightness },
    uDistanceFade: { value: 1.0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: MILKY_WAY_VERTEX_SHADER,
    fragmentShader: MILKY_WAY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });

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
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      uniforms.uMap.value = tex;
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
      uniforms.uBrightness.value = val;
      syncVisibility();
    },
    setDistanceFade(fade: number) {
      distanceFade = Math.max(0, Math.min(1, fade));
      uniforms.uDistanceFade.value = distanceFade;
      syncVisibility();
    },
  };
}
