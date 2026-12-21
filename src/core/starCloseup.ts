/**
 * @file starCloseup.ts
 * @description Renders any catalog star (O, B, A, F, G, K, M + Supergiants) as a full,
 * animated 3D boiling photosphere + volumetric corona + radial glow halo when approached
 * (e.g. via Finder "Go To" or free interstellar flight).
 *
 * Uses Float64 camera-relative positioning (`starWorldPos - virtualCamPos`) directly in the
 * root scene so there is ZERO Float32 jitter even 5,000+ light-years from the Solar System.
 * Zero GPU cost (`group.visible = false`) when far from the active star.
 */

import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import { getActiveBinaryStarOrbits } from '../features/binaryStarOrbits';
import type { StarData } from '../types';
import { getActiveProceduralGalaxyStars } from './proceduralGalaxyStars';

export interface SpectralProfile {
  coreColor: THREE.Color;
  midColor: THREE.Color;
  limbColor: THREE.Color;
  spotColor: THREE.Color;
  coronaColor: THREE.Color;
  cellFreq: number; // Higher = finer solar granules; lower = huge supergiant convection cells
  spotStrength: number; // Starspot / convective dark patch contrast
  boilSpeed: number;
  limbPower: number;
  defaultSolarRadii: number;
}

/**
 * Scientifically calibrated visual profiles for all 7 Harvard spectral classes (O..M),
 * modulated further for Giants (III) and Supergiants (Ia / Ib / II) like Betelgeuse & Antares.
 */
export function getSpectralProfile(spectralType?: string, temperatureK?: number): SpectralProfile {
  const raw = (spectralType || '').trim().toUpperCase();
  let cls = raw[0] || '';

  // Fall back to effective temperature if spectral class string is missing
  if (!'OBAFGKM'.includes(cls)) {
    const T = temperatureK || 5800;
    if (T >= 30000) cls = 'O';
    else if (T >= 10000) cls = 'B';
    else if (T >= 7500) cls = 'A';
    else if (T >= 6000) cls = 'F';
    else if (T >= 5200) cls = 'G';
    else if (T >= 3700) cls = 'K';
    else cls = 'M';
  }

  const isSupergiant = /IA|IB|II(?!I)/.test(raw);
  const isGiant = !isSupergiant && /III/.test(raw);

  let base: SpectralProfile;
  switch (cls) {
    case 'O':
      base = {
        coreColor: new THREE.Color(0xf4f9ff),
        midColor: new THREE.Color(0x9ec4ff),
        limbColor: new THREE.Color(0x3b7bff),
        spotColor: new THREE.Color(0x2856c8),
        coronaColor: new THREE.Color(0x5da0ff),
        cellFreq: 14.0,
        spotStrength: 0.12,
        boilSpeed: 0.42,
        limbPower: 1.5,
        defaultSolarRadii: 12.0,
      };
      break;
    case 'B':
      base = {
        coreColor: new THREE.Color(0xf7fbff),
        midColor: new THREE.Color(0xbcd8ff),
        limbColor: new THREE.Color(0x5596ff),
        spotColor: new THREE.Color(0x3a6ed6),
        coronaColor: new THREE.Color(0x7ab8ff),
        cellFreq: 13.0,
        spotStrength: 0.14,
        boilSpeed: 0.36,
        limbPower: 1.6,
        defaultSolarRadii: 5.5,
      };
      break;
    case 'A':
      base = {
        coreColor: new THREE.Color(0xffffff),
        midColor: new THREE.Color(0xe2eeff),
        limbColor: new THREE.Color(0x8dbdff),
        spotColor: new THREE.Color(0x6c96cc),
        coronaColor: new THREE.Color(0xaed4ff),
        cellFreq: 12.5,
        spotStrength: 0.16,
        boilSpeed: 0.3,
        limbPower: 1.75,
        defaultSolarRadii: 2.0,
      };
      break;
    case 'F':
      base = {
        coreColor: new THREE.Color(0xfffdf6),
        midColor: new THREE.Color(0xfff0d4),
        limbColor: new THREE.Color(0xffca7a),
        spotColor: new THREE.Color(0xc28a42),
        coronaColor: new THREE.Color(0xffe0a8),
        cellFreq: 11.5,
        spotStrength: 0.24,
        boilSpeed: 0.26,
        limbPower: 1.9,
        defaultSolarRadii: 1.4,
      };
      break;
    case 'G':
      base = {
        coreColor: new THREE.Color(0xfffbe0),
        midColor: new THREE.Color(0xffd268),
        limbColor: new THREE.Color(0xf27b18),
        spotColor: new THREE.Color(0x6e2708),
        coronaColor: new THREE.Color(0xffaa38),
        cellFreq: 10.5,
        spotStrength: 0.36,
        boilSpeed: 0.22,
        limbPower: 2.1,
        defaultSolarRadii: 1.0,
      };
      break;
    case 'K':
      base = {
        coreColor: new THREE.Color(0xffe8b8),
        midColor: new THREE.Color(0xff9b38),
        limbColor: new THREE.Color(0xc93c08),
        spotColor: new THREE.Color(0x471104),
        coronaColor: new THREE.Color(0xff7722),
        cellFreq: 8.5,
        spotStrength: 0.48,
        boilSpeed: 0.19,
        limbPower: 2.25,
        defaultSolarRadii: 0.82,
      };
      break;
    case 'M':
    default:
      base = {
        coreColor: new THREE.Color(0xffd296),
        midColor: new THREE.Color(0xf05a1a),
        limbColor: new THREE.Color(0x8c1404),
        spotColor: new THREE.Color(0x280502),
        coronaColor: new THREE.Color(0xe84818),
        cellFreq: 6.2,
        spotStrength: 0.62,
        boilSpeed: 0.16,
        limbPower: 2.4,
        defaultSolarRadii: 0.42,
      };
      break;
  }

  // Giants & Supergiants (e.g. Betelgeuse, Antares, Rigel, Deneb) exhibit huge churning convection cells
  if (isSupergiant) {
    base.cellFreq *= 0.42;
    base.spotStrength = Math.min(0.82, base.spotStrength + 0.18);
    base.boilSpeed *= 0.75;
    base.defaultSolarRadii = Math.max(base.defaultSolarRadii, cls === 'M' ? 600 : 75);
  } else if (isGiant) {
    base.cellFreq *= 0.68;
    base.spotStrength = Math.min(0.75, base.spotStrength + 0.1);
    base.defaultSolarRadii = Math.max(base.defaultSolarRadii, 18);
  }

  return base;
}

const PHOTOSPHERE_VERT = /* glsl */ `
  varying vec3 vLocalDir;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PHOTOSPHERE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uCellFreq;
  uniform float uSpotStrength;
  uniform float uLimbPower;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uLimbColor;
  uniform vec3 uSpotColor;

  varying vec3 vLocalDir;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  // Seamless 3D Simplex Noise (Ashima) — zero UV pole seams!
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * snoise(p);
      p = p * 2.06 + vec3(13.7, -7.3, 5.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vLocalDir);

    // Domain-warped boiling granulation & convection cells
    vec3 warp = vec3(
      snoise(dir * (uCellFreq * 0.45) + vec3(uTime * 0.35, 0.0, -uTime * 0.22)),
      snoise(dir * (uCellFreq * 0.45) + vec3(-uTime * 0.28, uTime * 0.31, 4.2)),
      snoise(dir * (uCellFreq * 0.45) + vec3(2.1, -uTime * 0.25, uTime * 0.29))
    ) * 0.26;

    // Sharp cellular convection ridges (1 - abs(noise) creates realistic glowing granules + dark intergranular lanes)
    float gran1 = 1.0 - abs(snoise((dir + warp) * uCellFreq + vec3(0.0, uTime * 0.18, 0.0)));
    float gran2 = 1.0 - abs(snoise((dir + warp * 0.6) * (uCellFreq * 2.35) - vec3(uTime * 0.24, 0.0, 0.0)));
    float granules = pow(clamp(gran1 * 0.68 + gran2 * 0.32, 0.0, 1.0), 1.45);

    // Large-scale supergranulation & cool starspots / dark convective blotches
    float macro = fbm(dir * (uCellFreq * 0.28) + vec3(uTime * 0.06, -uTime * 0.04, 0.0));
    float spots = smoothstep(-0.18, -0.58, macro) * uSpotStrength;
    float faculae = smoothstep(0.18, 0.55, macro) * 0.42;

    float tempVal = clamp(granules * 0.78 + 0.22 + faculae - spots * 0.92, 0.0, 1.25);

    // Color ramp: cool starspot -> limb/orange -> mid photosphere -> incandescent core
    vec3 col = mix(uSpotColor, uLimbColor, smoothstep(0.0, 0.35, tempVal));
    col = mix(col, uMidColor, smoothstep(0.28, 0.74, tempVal));
    col = mix(col, uCoreColor, smoothstep(0.66, 1.12, tempVal));

    // Astrophysical Eddington limb darkening + subtle hot chromospheric rim flare
    float mu = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
    float limbDark = mix(0.32, 1.0, pow(mu, 0.48));
    float chromoRim = pow(1.0 - mu, uLimbPower + 1.8) * 0.45;
    col = col * limbDark + uLimbColor * chromoRim;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const CORONA_VERT = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORONA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCoronaColor;
  uniform vec3 uCoreColor;
  uniform float uOpacity;

  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  void main() {
    // BackSide shell: ndotv is highest near center and 0 at outer edge of corona shell
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    // Soft radial streamers using low-freq trigonometric harmonics
    float angle1 = atan(vLocalDir.y, vLocalDir.x);
    float angle2 = atan(vLocalDir.z, vLocalDir.y);
    float streamers = 0.84 + 0.16 * sin(angle1 * 6.0 + uTime * 0.35) * cos(angle2 * 5.0 - uTime * 0.25);

    float glow = pow(ndotv, 3.2) * streamers;
    vec3 col = mix(uCoronaColor, uCoreColor, pow(ndotv, 5.0) * 0.55);
    gl_FragColor = vec4(col * glow * 1.15, glow * uOpacity);
  }
`;

const HALO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Camera-facing billboard in view space
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`;

const HALO_FRAG = /* glsl */ `
  uniform vec3 uCoronaColor;
  uniform vec3 uCoreColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard;
    float inner = exp(-r * r * 14.0);
    float outer = exp(-r * 3.8) * (1.0 - smoothstep(0.65, 1.0, r));
    vec3 col = mix(uCoronaColor, uCoreColor, inner * 0.7);
    float alpha = (inner * 0.55 + outer * 0.42) * uOpacity;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

export interface StarCloseupController {
  group: THREE.Group;
  photosphereMesh: THREE.Mesh;
  activateStar: (star: StarData, displayName: string) => {
    mesh: THREE.Mesh;
    data: { name: string; radius: number };
    type: 'star';
  };
  clear: () => void;
  update: (
    delta: number,
    virtualCamPos: THREE.Vector3,
    universeRotation: THREE.Euler,
    catalogStars?: StarData[]
  ) => void;
}

let activeStarCloseupInstance: StarCloseupController | null = null;

export function getActiveStarCloseup(): StarCloseupController | null {
  return activeStarCloseupInstance;
}

/**
 * Computes a visually balanced scene radius for any star based on its real solar radii (R☉),
 * compressed gently for colossal red supergiants so orbiting feels epic while staying within
 * comfortable zoom ranges.
 */
function computeStarSceneRadius(star: StarData, profile: SpectralProfile): number {
  const solarRadii = star.radius && star.radius > 0 ? star.radius : profile.defaultSolarRadii;
  // Base 1 R☉ matches our Sun's physical size at artistic/real scale (~4.65 * sunScale, clamped cleanly)
  const sunBase = 4.65 * Math.max(config.sunScale, 0.35);
  // Gentle sub-linear compression above 5 R☉ so Sirius (~1.7 R☉), Arcturus (~25 R☉),
  // Rigel (~79 R☉), and Betelgeuse (~764 R☉) have clearly distinct physical sizes
  const scaledR =
    solarRadii <= 5.0
      ? Math.max(0.25, solarRadii)
      : 5.0 + Math.pow(solarRadii - 5.0, 0.58) * 1.45;
  return Math.min(scaledR * sunBase, AU_TO_SCENE * 8.0);
}

export function createStarCloseup(rootScene: THREE.Scene): StarCloseupController {
  const group = new THREE.Group();
  group.name = 'StarCloseupGroup';
  group.visible = false;
  rootScene.add(group);

  const photoUniforms = {
    uTime: { value: 0 },
    uCellFreq: { value: 10.5 },
    uSpotStrength: { value: 0.35 },
    uLimbPower: { value: 2.0 },
    uCoreColor: { value: new THREE.Color(0xfffbe0) },
    uMidColor: { value: new THREE.Color(0xffd268) },
    uLimbColor: { value: new THREE.Color(0xf27b18) },
    uSpotColor: { value: new THREE.Color(0x6e2708) },
  };

  const photosphereGeo = new THREE.SphereGeometry(1.0, 64, 64);
  const photosphereMat = new THREE.ShaderMaterial({
    uniforms: photoUniforms,
    vertexShader: PHOTOSPHERE_VERT,
    fragmentShader: PHOTOSPHERE_FRAG,
    depthWrite: true,
    depthTest: true,
  });
  const photosphereMesh = new THREE.Mesh(photosphereGeo, photosphereMat);
  photosphereMesh.name = 'StarCloseupPhotosphere';
  photosphereMesh.frustumCulled = false;
  group.add(photosphereMesh);

  const coronaUniforms = {
    uTime: { value: 0 },
    uCoronaColor: { value: new THREE.Color(0xffaa38) },
    uCoreColor: { value: new THREE.Color(0xfffbe0) },
    uOpacity: { value: 0.9 },
  };
  const coronaGeo = new THREE.SphereGeometry(1.42, 48, 48);
  const coronaMat = new THREE.ShaderMaterial({
    uniforms: coronaUniforms,
    vertexShader: CORONA_VERT,
    fragmentShader: CORONA_FRAG,
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
  coronaMesh.frustumCulled = false;
  coronaMesh.raycast = () => {};
  group.add(coronaMesh);

  const haloUniforms = {
    uCoronaColor: { value: new THREE.Color(0xffaa38) },
    uCoreColor: { value: new THREE.Color(0xfffbe0) },
    uOpacity: { value: 0.85 },
  };
  const haloGeo = new THREE.PlaneGeometry(7.5, 7.5);
  const haloMat = new THREE.ShaderMaterial({
    uniforms: haloUniforms,
    vertexShader: HALO_VERT,
    fragmentShader: HALO_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.frustumCulled = false;
  haloMesh.raycast = () => {};
  group.add(haloMesh);

  let activeStar: StarData | null = null;
  let activeRadius = 4.65;
  let activeBoilSpeed = 0.25;
  let proximityFrameCounter = 0;
  const starLocalEq = new THREE.Vector3();
  const starWorldPos = new THREE.Vector3();
  const camLocalEq = new THREE.Vector3();
  const invRotEuler = new THREE.Euler();
  let lastUniverseRot = new THREE.Euler();

  // Expose Float64 virtual world position so focusMode.ts tracks this star with zero Float32 jitter!
  photosphereMesh.userData.getVirtualPosition = () => {
    return starLocalEq.clone().applyEuler(lastUniverseRot);
  };

  const controller: StarCloseupController = {
    group,
    photosphereMesh,

    activateStar(star: StarData, displayName: string) {
      activeStar = star;
      const profile = getSpectralProfile(star.spectralType, star.temperature);
      activeRadius = computeStarSceneRadius(star, profile);
      activeBoilSpeed = profile.boilSpeed;

      // Exact Equatorial J2000 scene coordinates (matching stars.ts: x->x, y->z, z->-y)
      starLocalEq.set(
        (star.x ?? 0) * PARSEC_TO_SCENE,
        (star.z ?? 0) * PARSEC_TO_SCENE,
        -(star.y ?? 0) * PARSEC_TO_SCENE
      );

      photoUniforms.uCellFreq.value = profile.cellFreq;
      photoUniforms.uSpotStrength.value = profile.spotStrength;
      photoUniforms.uLimbPower.value = profile.limbPower;
      photoUniforms.uCoreColor.value.copy(profile.coreColor);
      photoUniforms.uMidColor.value.copy(profile.midColor);
      photoUniforms.uLimbColor.value.copy(profile.limbColor);
      photoUniforms.uSpotColor.value.copy(profile.spotColor);

      coronaUniforms.uCoronaColor.value.copy(profile.coronaColor);
      coronaUniforms.uCoreColor.value.copy(profile.coreColor);
      haloUniforms.uCoronaColor.value.copy(profile.coronaColor);
      haloUniforms.uCoreColor.value.copy(profile.coreColor);

      group.scale.setScalar(activeRadius);
      group.visible = true;
      photosphereMesh.visible = true;

      return {
        mesh: photosphereMesh,
        data: { name: displayName, radius: activeRadius },
        type: 'star' as const,
      };
    },

    clear() {
      activeStar = null;
      group.visible = false;
    },

    update(
      delta: number,
      virtualCamPos: THREE.Vector3,
      universeRotation: THREE.Euler,
      catalogStars?: StarData[]
    ) {
      lastUniverseRot.copy(universeRotation);

      // Automatic proximity materialization when flying freely through interstellar space (> 0.2 ly from Sun)
      // Skip if a 3D Binary Star / Gaia Black Hole system is currently active!
      const binaryActive = Boolean(getActiveBinaryStarOrbits()?.getTelemetry().activeSystemId);
      if (binaryActive) {
        if (activeStar) {
          activeStar = null;
          group.visible = false;
        }
        return;
      }
      if (!activeStar && catalogStars && catalogStars.length > 0 && ++proximityFrameCounter % 20 === 0) {
        const camDistScene = virtualCamPos.length();
        const minInterstellarScene = PARSEC_TO_SCENE * 0.06; // ~0.2 ly (outside Oort Cloud)
        if (camDistScene > minInterstellarScene) {
          invRotEuler.set(-universeRotation.x, -universeRotation.y, -universeRotation.z);
          camLocalEq.copy(virtualCamPos).applyEuler(invRotEuler);
          const camPcX = camLocalEq.x / PARSEC_TO_SCENE;
          const camPcY = -camLocalEq.z / PARSEC_TO_SCENE;
          const camPcZ = camLocalEq.y / PARSEC_TO_SCENE;

          // Trigger within ~0.005 pc (~1,000 AU) of any catalog star
          const triggerPcSq = 0.005 * 0.005;
          let nearest: StarData | null = null;
          let nearestSq = triggerPcSq;
          for (let i = 0; i < catalogStars.length; i++) {
            const s = catalogStars[i];
            if (s.x === undefined || s.y === undefined || s.z === undefined) continue;
            const dx = s.x - camPcX;
            const dy = s.y - camPcY;
            const dz = s.z - camPcZ;
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < nearestSq) {
              nearestSq = d2;
              nearest = s;
            }
          }
          if (!nearest) {
            nearest =
              getActiveProceduralGalaxyStars()?.findNearestProceduralStar(
                camPcX,
                camPcY,
                camPcZ,
                0.008
              ) ?? null;
          }
          if (nearest) {
            controller.activateStar(nearest, nearest.name || `HIP ${nearest.hip}`);
          }
        }
      }

      if (!activeStar) {
        group.visible = false;
        return;
      }

      // Compute exact Float64 camera-relative position (zero GPU Float32 precision loss at 5,000+ ly!)
      starWorldPos.copy(starLocalEq).applyEuler(universeRotation);
      group.position.subVectors(starWorldPos, virtualCamPos);

      const dist = group.position.length();
      // Auto-hide once camera zooms far away (> 3,500 stellar radii) so distant Gaia point takes over cleanly
      const maxVisibleDist = Math.max(activeRadius * 3500, AU_TO_SCENE * 80);
      if (dist > maxVisibleDist) {
        group.visible = false;
        // Release active star once very far away so proximity detection can pick up other stars
        if (dist > maxVisibleDist * 4) {
          activeStar = null;
        }
        return;
      }

      group.visible = true;
      const fadeOut = 1.0 - THREE.MathUtils.smoothstep(dist, maxVisibleDist * 0.45, maxVisibleDist);
      coronaUniforms.uOpacity.value = 0.88 * fadeOut;
      haloUniforms.uOpacity.value = 0.82 * fadeOut;

      // Sync boiling plasma & stellar rotation with simulation time/speed (pauses cleanly when stopped,
      // reverses on negative speed, and scales logarithmically on extreme time-warp without strobing)
      if (!config.stop && config.simulationSpeed !== 0) {
        const dt = Math.min(delta, 0.1);
        const speed = config.simulationSpeed;
        const dir = Math.sign(speed);
        const boilFactor = 0.18 + 0.32 * Math.log10(1 + Math.abs(speed));
        const dBoil = dt * activeBoilSpeed * boilFactor * dir;
        photoUniforms.uTime.value += dBoil;
        coronaUniforms.uTime.value += dBoil;

        // Physical ~25-day sidereal rotation scaled by simulationSpeed, softly clamped against strobing
        const rawRotStep = dt * speed * ((Math.PI * 2) / (25 * 86400));
        photosphereMesh.rotation.y += THREE.MathUtils.clamp(rawRotStep, -dt * 3.5, dt * 3.5);
      }
    },
  };

  activeStarCloseupInstance = controller;
  return controller;
}
