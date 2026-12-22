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
import { MeshBasicNodeMaterial, SpriteNodeMaterial } from 'three/webgpu';
import {
  abs,
  atan,
  clamp,
  cos,
  Discard,
  dot,
  exp,
  float,
  floor,
  Fn,
  If,
  length,
  max,
  min,
  mix,
  mod,
  normalView,
  normalize,
  positionLocal,
  positionViewDirection,
  pow,
  sin,
  smoothstep,
  step,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import { getActiveBinaryStarOrbits } from '../features/binaryStarOrbits';
import type { TslNode } from '../materials/tsl/commonNodes';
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

// Seamless 3D Simplex Noise (Ashima) in TSL — zero UV pole seams!
const tslPermute4 = Fn(([x_immutable]: [TslNode]) => {
  const x = vec4(x_immutable);
  return mod(x.mul(34.0).add(1.0).mul(x), 289.0);
});

const tslTaylorInvSqrt4 = Fn(([r_immutable]: [TslNode]) => {
  const r = vec4(r_immutable);
  return vec4(1.79284291400159).sub(r.mul(0.85373472095314));
});

const tslSnoise3D = Fn(([v_immutable]: [TslNode]) => {
  const v = vec3(v_immutable);
  const cX = float(1.0 / 6.0);
  const cY = float(1.0 / 3.0);

  const i = floor(v.add(dot(v, vec3(cY)))).toVar();
  const x0 = v.sub(i).add(dot(i, vec3(cX)));

  const g = step(x0.yzx, x0.xyz);
  const l = vec3(1.0).sub(g);
  const i1 = min(g.xyz, l.zxy);
  const i2 = max(g.xyz, l.zxy);

  const x1 = x0.sub(i1).add(vec3(cX));
  const x2 = x0.sub(i2).add(vec3(cY));
  const x3 = x0.sub(vec3(0.5));

  i.assign(mod(i, 289.0));
  const p = tslPermute4(
    tslPermute4(
      tslPermute4(vec4(0.0, i1.z, i2.z, 1.0).add(i.z)).add(
        vec4(0.0, i1.y, i2.y, 1.0).add(i.y)
      )
    ).add(vec4(0.0, i1.x, i2.x, 1.0).add(i.x))
  );

  const n_ = float(1.0 / 7.0);
  const ns = vec3(2.0, 0.5, 1.0).mul(n_).sub(vec3(0.0, 1.0, 0.0));

  const j = p.sub(floor(p.mul(ns.z).mul(ns.z)).mul(49.0));
  const x_ = floor(j.mul(ns.z));
  const y_ = floor(j.sub(x_.mul(7.0)));

  const x = x_.mul(ns.x).add(ns.y);
  const y = y_.mul(ns.x).add(ns.y);
  const h = vec4(1.0).sub(abs(x)).sub(abs(y));

  const b0 = vec4(x.xy, y.xy);
  const b1 = vec4(x.zw, y.zw);

  const s0 = floor(b0).mul(2.0).add(1.0);
  const s1 = floor(b1).mul(2.0).add(1.0);
  const sh = step(h, vec4(0.0)).negate();

  const a0 = b0.xzyw.add(s0.xzyw.mul(sh.xxyy));
  const a1 = b1.xzyw.add(s1.xzyw.mul(sh.zzww));

  const p0 = vec3(a0.xy, h.x).toVar();
  const p1 = vec3(a0.zw, h.y).toVar();
  const p2 = vec3(a1.xy, h.z).toVar();
  const p3 = vec3(a1.zw, h.w).toVar();

  const norm = tslTaylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0.mulAssign(norm.x);
  p1.mulAssign(norm.y);
  p2.mulAssign(norm.z);
  p3.mulAssign(norm.w);

  const m = max(
    vec4(0.6).sub(vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3))),
    vec4(0.0)
  ).toVar();
  m.assign(m.mul(m));
  return float(42.0).mul(dot(m.mul(m), vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3))));
});

const tslSnoiseFbm3D = Fn(([p_immutable]: [TslNode]) => {
  const p = vec3(p_immutable).toVar();
  const v = float(0.0).toVar();
  const a = float(0.52).toVar();
  const shift = vec3(13.7, -7.3, 5.1);

  v.addAssign(tslSnoise3D(p).mul(a));
  p.assign(p.mul(2.06).add(shift));
  a.mulAssign(0.5);

  v.addAssign(tslSnoise3D(p).mul(a));
  p.assign(p.mul(2.06).add(shift));
  a.mulAssign(0.5);

  v.addAssign(tslSnoise3D(p).mul(a));
  p.assign(p.mul(2.06).add(shift));
  a.mulAssign(0.5);

  v.addAssign(tslSnoise3D(p).mul(a));
  return v;
});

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
    uTime: uniform(0),
    uCellFreq: uniform(10.5),
    uSpotStrength: uniform(0.35),
    uLimbPower: uniform(2.0),
    uCoreColor: uniform(new THREE.Color(0xfffbe0)),
    uMidColor: uniform(new THREE.Color(0xffd268)),
    uLimbColor: uniform(new THREE.Color(0xf27b18)),
    uSpotColor: uniform(new THREE.Color(0x6e2708)),
  };

  const photosphereGeo = new THREE.SphereGeometry(1.0, 64, 64);
  const photosphereMat = new MeshBasicNodeMaterial({
    depthWrite: true,
    depthTest: true,
    fog: false,
  }) as MeshBasicNodeMaterial & { uniforms?: typeof photoUniforms };

  photosphereMat.colorNode = Fn(() => {
    const dir = normalize(positionLocal);
    const t = photoUniforms.uTime;
    const cellFreq = photoUniforms.uCellFreq;

    // Domain-warped boiling granulation & convection cells
    const warpFreq = cellFreq.mul(0.45);
    const warp = vec3(
      tslSnoise3D(dir.mul(warpFreq).add(vec3(t.mul(0.35), 0.0, t.mul(-0.22)))),
      tslSnoise3D(dir.mul(warpFreq).add(vec3(t.mul(-0.28), t.mul(0.31), 4.2))),
      tslSnoise3D(dir.mul(warpFreq).add(vec3(2.1, t.mul(-0.25), t.mul(0.29))))
    ).mul(0.26);

    // Sharp cellular convection ridges (1 - abs(noise) creates realistic glowing granules + dark intergranular lanes)
    const gran1 = float(1.0).sub(
      abs(tslSnoise3D(dir.add(warp).mul(cellFreq).add(vec3(0.0, t.mul(0.18), 0.0))))
    );
    const gran2 = float(1.0).sub(
      abs(
        tslSnoise3D(
          dir
            .add(warp.mul(0.6))
            .mul(cellFreq.mul(2.35))
            .sub(vec3(t.mul(0.24), 0.0, 0.0))
        )
      )
    );
    const granules = pow(clamp(gran1.mul(0.68).add(gran2.mul(0.32)), 0.0, 1.0), 1.45);

    // Large-scale supergranulation & cool starspots / dark convective blotches
    const macro = tslSnoiseFbm3D(
      dir.mul(cellFreq.mul(0.28)).add(vec3(t.mul(0.06), t.mul(-0.04), 0.0))
    );
    // WGSL-safe falling smoothstep (-0.58 < -0.18)
    const spots = float(1.0).sub(smoothstep(-0.58, -0.18, macro)).mul(photoUniforms.uSpotStrength);
    const faculae = smoothstep(0.18, 0.55, macro).mul(0.42);

    const tempVal = clamp(
      granules.mul(0.78).add(0.22).add(faculae).sub(spots.mul(0.92)),
      0.0,
      1.25
    );

    // Color ramp: cool starspot -> limb/orange -> mid photosphere -> incandescent core
    const col1 = mix(photoUniforms.uSpotColor, photoUniforms.uLimbColor, smoothstep(0.0, 0.35, tempVal));
    const col2 = mix(col1, photoUniforms.uMidColor, smoothstep(0.28, 0.74, tempVal));
    const col3 = mix(col2, photoUniforms.uCoreColor, smoothstep(0.66, 1.12, tempVal));

    // Astrophysical Eddington limb darkening + subtle hot chromospheric rim flare
    const mu = clamp(dot(normalize(normalView), normalize(positionViewDirection)), 0.0, 1.0);
    const limbDark = mix(float(0.32), float(1.0), pow(mu, 0.48));
    const chromoRim = pow(float(1.0).sub(mu), photoUniforms.uLimbPower.add(1.8)).mul(0.45);
    const finalCol = col3.mul(limbDark).add(photoUniforms.uLimbColor.mul(chromoRim));

    return vec4(finalCol, 1.0);
  })();
  photosphereMat.uniforms = photoUniforms;

  const photosphereMesh = new THREE.Mesh(photosphereGeo, photosphereMat);
  photosphereMesh.name = 'StarCloseupPhotosphere';
  photosphereMesh.frustumCulled = false;
  group.add(photosphereMesh);

  const coronaUniforms = {
    uTime: uniform(0),
    uCoronaColor: uniform(new THREE.Color(0xffaa38)),
    uCoreColor: uniform(new THREE.Color(0xfffbe0)),
    uOpacity: uniform(0.9),
  };
  const coronaGeo = new THREE.SphereGeometry(1.42, 48, 48);
  const coronaMat = new MeshBasicNodeMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  }) as MeshBasicNodeMaterial & { uniforms?: typeof coronaUniforms };

  coronaMat.colorNode = Fn(() => {
    const localDir = normalize(positionLocal);
    const ndotv = abs(dot(normalize(normalView), normalize(positionViewDirection)));
    const angle1 = atan(localDir.y, localDir.x);
    const angle2 = atan(localDir.z, localDir.y);
    const streamers = float(0.84).add(
      sin(angle1.mul(6.0).add(coronaUniforms.uTime.mul(0.35)))
        .mul(cos(angle2.mul(5.0).sub(coronaUniforms.uTime.mul(0.25))))
        .mul(0.16)
    );
    const glow = pow(ndotv, 4.0).mul(smoothstep(0.0, 0.35, ndotv)).mul(streamers);
    const col = mix(coronaUniforms.uCoronaColor, coronaUniforms.uCoreColor, pow(ndotv, 5.0).mul(0.55));
    return vec4(col.mul(glow).mul(0.95), glow.mul(coronaUniforms.uOpacity));
  })();
  coronaMat.uniforms = coronaUniforms;

  const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
  coronaMesh.frustumCulled = false;
  coronaMesh.raycast = () => {};
  group.add(coronaMesh);

  const haloUniforms = {
    uCoronaColor: uniform(new THREE.Color(0xffaa38)),
    uCoreColor: uniform(new THREE.Color(0xfffbe0)),
    uOpacity: uniform(0.85),
  };
  const haloMat = new SpriteNodeMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    fog: false,
  }) as SpriteNodeMaterial & { uniforms?: typeof haloUniforms };

  haloMat.colorNode = Fn(() => {
    const p = uv().sub(vec2(0.5));
    const r = length(p).mul(2.0);
    If(r.greaterThan(1.0), () => {
      Discard();
    });
    // Single seamless monotonic optical PSF falloff (eliminates inner/outer double-halo step)
    const edgeFade = float(1.0).sub(smoothstep(0.52, 1.0, r));
    const psf = exp(pow(r.max(0.0001), 1.42).mul(-3.65)).mul(edgeFade).mul(edgeFade);
    const coreMix = float(1.0).sub(smoothstep(0.0, 0.55, r)).mul(0.55);
    const col = mix(haloUniforms.uCoronaColor, haloUniforms.uCoreColor, coreMix);
    const alpha = psf.mul(haloUniforms.uOpacity);
    return vec4(col.mul(alpha), alpha);
  })();
  haloMat.uniforms = haloUniforms;

  const haloMesh = new THREE.Sprite(haloMat as unknown as THREE.SpriteMaterial);
  haloMesh.scale.set(7.5, 7.5, 1);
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
