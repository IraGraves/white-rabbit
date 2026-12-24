/**
 * @file deepSky.ts
 * @description Deep-Sky Objects (Messier 110 + Galactic Center Sgr A*, LMC, SMC, Omega Centauri).
 *
 * Places subtle, astronomically color-coded reticle sprites in `backgroundScene` at exact J2000
 * equatorial coordinates, exposing `dsoData` for Find search and interactive hover tooltips.
 */

import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  clamp,
  cos,
  dot,
  exp,
  float,
  Fn,
  If,
  length,
  max,
  mix,
  normalize,
  pow,
  sin,
  smoothstep,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { config, PARSEC_TO_SCENE } from '../config';
import type { DeepSkyObjectData } from '../types';
import { Logger } from '../utils/logger';
import { youngAirmassNode } from './earthAtmosphereShaders';

// Place DSO markers on the celestial background shell (inside backgroundCamera far = 1e12)
export const DSO_SHELL_RADIUS = PARSEC_TO_SCENE * 500;

/**
 * Convert J2000 (RA deg, Dec deg) to White Rabbit scene unit direction (X=x_eq, Y=z_eq, Z=-y_eq).
 */
export function raDecToSceneDir(raDeg: number, decDeg: number): [number, number, number] {
  const raRad = THREE.MathUtils.degToRad(raDeg);
  const decRad = THREE.MathUtils.degToRad(decDeg);
  const cosDec = Math.cos(decRad);
  const xEq = cosDec * Math.cos(raRad);
  const yEq = cosDec * Math.sin(raRad);
  const zEq = Math.sin(decRad);
  return [xEq, zEq, -yEq];
}

function createCategoryTexture(category: DeepSkyObjectData['category']): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  if (category === 'galaxy') {
    // Soft cyan-teal glow + tilted astronomical galaxy ellipse
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
    grad.addColorStop(0, 'rgba(130, 225, 255, 0.55)');
    grad.addColorStop(0.5, 'rgba(90, 185, 255, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.45);
    ctx.strokeStyle = 'rgba(155, 232, 255, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (category === 'nebula') {
    // Soft rose-magenta glow + diamond/square nebula symbol
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26);
    grad.addColorStop(0, 'rgba(255, 130, 195, 0.55)');
    grad.addColorStop(0.5, 'rgba(220, 90, 170, 0.18)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 160, 210, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx + 14, cy);
    ctx.lineTo(cx, cy + 14);
    ctx.lineTo(cx - 14, cy);
    ctx.closePath();
    ctx.stroke();
  } else if (category === 'core') {
    // Warm golden galactic center crosshair
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
    grad.addColorStop(0, 'rgba(255, 220, 130, 0.75)');
    grad.addColorStop(0.45, 'rgba(255, 170, 75, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 225, 145, 0.95)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.moveTo(cx - 20, cy);
    ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx + 8, cy);
    ctx.lineTo(cx + 20, cy);
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 8);
    ctx.lineTo(cx, cy + 20);
    ctx.stroke();
  } else {
    // Cluster: amber-gold dashed circle
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
    grad.addColorStop(0, 'rgba(255, 215, 125, 0.5)');
    grad.addColorStop(0.55, 'rgba(240, 185, 90, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 220, 135, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export interface OpticalDeepSkyPlate {
  id: string;
  mesh: THREE.Mesh;
  setSkyOpticalParams: (
    zenithWorld: THREE.Vector3 | null,
    atmoStrength: number,
    bortle: number,
    isEarth: boolean,
    pressureScale: number,
    fovDeg: number
  ) => void;
  setVisualProfile?: (profileMode: number) => void;
}

/**
 * LG-6A / LG-6B: Real Astronomically-Registered Starless Nebula Plate Renderer
 * - Loads real J2000 ICRS TAN starless nebula textures (2-stage progressive LOD:
 *   256px wide-field proxy -> 1024px high-res detail texture on zoom < 14°).
 * - Zero baked-in stars (real Gaia/Hipparcos catalogs render sharp stars on top).
 * - Smooth radial edge feathering guarantees zero rectangular borders.
 * - Full Young (1994) atmospheric extinction + Bortle attenuation.
 * - 3 visual display profiles:
 *     3 = Natural Vision (restrained, dark-adapted visual perception)
 *     4 = Planetarium (default: rich, vivid detail against dark sky)
 *     5 = Astrophotography (photographic HDR visualization with highlight rolloff)
 */
function createAstronomicalNebulaPlate(params: {
  id: string;
  meshName: string;
  raDeg: number;
  decDeg: number;
  angularSpanDeg: number;
  proxyPath: string;
  hiResPath: string;
  visibleBelowFovDeg: number;
  fullOpacityBelowFovDeg: number;
  naturalGain: number;
  planetariumGain: number;
  astroGain: number;
  backgroundScene: THREE.Object3D;
}): OpticalDeepSkyPlate {
  const {
    id,
    meshName,
    raDeg,
    decDeg,
    angularSpanDeg,
    proxyPath,
    hiResPath,
    visibleBelowFovDeg,
    fullOpacityBelowFovDeg,
    naturalGain,
    planetariumGain,
    astroGain,
    backgroundScene,
  } = params;

  const uFovDeg = uniform(60.0);
  const uSkyAtmoStrength = uniform(0.0);
  const uSkyBortle = uniform(1.0);
  const uSkyIsEarth = uniform(1.0);
  const uAtmoPressureScale = uniform(1.0);
  const uSkyZenith = uniform(new THREE.Vector3(0, 1, 0));
  const uVisualProfile = uniform(4.0); // Default: Planetarium (4)
  const uHiResMix = uniform(0.0);

  const [dx, dy, dz] = raDecToSceneDir(raDeg, decDeg);
  const dirVec = new THREE.Vector3(dx, dy, dz).normalize();
  const uObjDir = uniform(dirVec.clone());

  // P1-04: Two DISTINCT 1x1 DataTexture instances so Three.js TextureNode NEVER merges
  // proxyTexNode and hiResTexNode into a single shared GPU uniform binding!
  const fallbackProxyTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  fallbackProxyTex.needsUpdate = true;
  const fallbackHiResTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  fallbackHiResTex.needsUpdate = true;

  const proxyTexNode = texture(fallbackProxyTex);
  const hiResTexNode = texture(fallbackHiResTex);

  const loader = new THREE.TextureLoader();
  let proxyLoaded = false;
  let hiResLoading = false;
  let hiResLoaded = false;
  let hiResLoadedAtMs = 0;

  const configureTex = (t: THREE.Texture) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
  };

  const ensureProxyLoaded = () => {
    if (proxyLoaded) return;
    proxyLoaded = true;
    loader.load(
      `${import.meta.env.BASE_URL}${proxyPath}`,
      (tex) => {
        configureTex(tex);
        proxyTexNode.value = tex;
      },
      undefined,
      (err) => {
        proxyLoaded = false;
        Logger.warn(`[LG-6A] Failed to load DSO proxy texture ${proxyPath}`, err);
      }
    );
  };

  const ensureHiResLoaded = () => {
    if (hiResLoading || hiResLoaded) return;
    hiResLoading = true;
    loader.load(
      `${import.meta.env.BASE_URL}${hiResPath}`,
      (tex) => {
        configureTex(tex);
        hiResTexNode.value = tex;
        hiResLoaded = true;
        hiResLoading = false;
        hiResLoadedAtMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      },
      undefined,
      (err) => {
        hiResLoading = false;
        Logger.warn(`[LG-6A] Failed to load DSO hi-res texture ${hiResPath}`, err);
      }
    );
  };

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });

  mat.colorNode = Fn(() => {
    // Astrometric ICRS/J2000 TAN orientation lock:
    // On inward-facing PlaneGeometry with basis (+X=+East, +Y=+North), uv().x = 1 lies at +East (screen left),
    // while standard astronomical PNGs (North up, East left) place East at texU = 0 -> flip U cleanly!
    const rawUv = uv();
    const texUv = vec2(float(1.0).sub(rawUv.x), rawUv.y);
    const p = rawUv.sub(vec2(0.5)).mul(2.0);
    const r = length(p);
    // Double-guaranteed organic radial edge feathering (0 well before quad boundary, no circular step)
    const edgeMask = pow(float(1.0).sub(smoothstep(0.36, 0.94, r)), 1.35);

    const loSample = proxyTexNode.sample(texUv);
    const hiSample = hiResTexNode.sample(texUv);
    const blended = mix(loSample, hiSample, clamp(uHiResMix, 0.0, 1.0));
    const baseRgb = max(blended.rgb, vec3(0.0));
    const lum = dot(baseRgb, vec3(0.2126, 0.7152, 0.0722));

    // LG-6B: 3-Profile Display Mapping (strictly decoupled from physical sky extinction!)
    const isNatural = uVisualProfile.lessThan(3.5);
    const isAstro = uVisualProfile.greaterThan(4.5);

    // Natural Vision: restrained intensity + slightly scotopic-desaturated eye-adapted palette
    const natRgb = mix(vec3(lum), baseRgb, 0.58).mul(naturalGain);
    // Planetarium (default): rich, vivid, high-contrast detail against dark sky
    const planRgb = mix(vec3(lum), baseRgb, 1.12).mul(planetariumGain);
    // Astrophotography: deep HDR stretch + vibrant nebula color + filmic highlight shoulder
    const astroRaw = mix(vec3(lum), baseRgb, 1.28).mul(astroGain);
    const astroRgb = astroRaw.div(astroRaw.mul(0.32).add(1.0));

    const profiledRgb = isNatural.select(natRgb, isAstro.select(astroRgb, planRgb));

    // Smooth FOV emergence (no abrupt pop-in)
    const zoomIn = float(1.0).sub(smoothstep(fullOpacityBelowFovDeg, visibleBelowFovDeg, uFovDeg));

    // Physical Young (1994) atmospheric extinction + Bortle light-pollution attenuation
    const extFactor = float(1.0).toVar();
    const bortleVis = float(1.0).toVar();
    If(uSkyAtmoStrength.greaterThan(0.005), () => {
      const sinAlt = dot(uObjDir, normalize(uSkyZenith));
      const h = clamp(sinAlt, 0.0, 1.0);
      const horizonMask = smoothstep(-0.02, 0.05, sinAlt);
      const airmass = youngAirmassNode(h);
      const extMag = uSkyIsEarth
        .greaterThan(0.5)
        .select(
          airmass.sub(1.0).mul(uAtmoPressureScale).mul(uSkyAtmoStrength).mul(0.22),
          float(1.0).sub(pow(h, 0.45)).mul(1.8).mul(uSkyAtmoStrength)
        );
      extFactor.assign(exp(extMag.mul(-0.9210340372)).mul(horizonMask));
      const bortleNorm = clamp(uSkyBortle.sub(1.0).div(8.0), 0.0, 1.0);
      // In Astrophotography mode, slightly less Bortle suppression (simulating narrowband/stacking)
      const bortleFloor = isAstro.select(float(0.38), isNatural.select(float(0.08), float(0.18)));
      bortleVis.assign(mix(float(1.0), bortleFloor, pow(bortleNorm, 0.78).mul(uSkyAtmoStrength)));
    });

    const finalRgb = profiledRgb.mul(edgeMask).mul(zoomIn).mul(extFactor).mul(bortleVis);
    return vec4(max(finalRgb, vec3(0.0)), clamp(blended.a.mul(edgeMask), 0.0, 1.0));
  })();

  const { mesh } = buildOrientedDsoPlateMesh(meshName, raDeg, decDeg, angularSpanDeg, mat, backgroundScene);

  return {
    id,
    mesh,
    setVisualProfile(profileMode: number) {
      uVisualProfile.value = profileMode;
    },
    setSkyOpticalParams(zenithWorld, atmoStrength, bortle, isEarth, pressureScale, fovDeg) {
      const safeFov = Number.isFinite(fovDeg) ? Math.max(0.08, Math.min(120, fovDeg)) : 60.0;
      uFovDeg.value = safeFov;
      uSkyAtmoStrength.value = Math.max(0, Math.min(1, atmoStrength));
      uSkyBortle.value = Math.max(1, Math.min(9, bortle));
      uSkyIsEarth.value = isEarth ? 1.0 : 0.0;
      uAtmoPressureScale.value = Math.max(0.05, Math.min(2.0, pressureScale));
      if (zenithWorld) {
        const localZ = zenithWorld.clone();
        if (mesh.parent) {
          const invQ = mesh.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
          localZ.applyQuaternion(invQ);
        }
        if (localZ.lengthSq() > 1e-8) uSkyZenith.value.copy(localZ.normalize());
      }
      const visible = safeFov < visibleBelowFovDeg;
      mesh.visible = visible;
      if (visible) {
        ensureProxyLoaded();
        if (safeFov < 14.0) ensureHiResLoaded();
      }
      // P1-03: Smooth time-blended + FOV-driven LOD crossfade (450ms fade-in prevents pop on direct zoom!)
      if (hiResLoaded) {
        const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const timeFade = THREE.MathUtils.clamp((nowMs - hiResLoadedAtMs) / 450.0, 0, 1);
        const fovMix = THREE.MathUtils.clamp((12.0 - safeFov) / 6.0, 0, 1);
        uHiResMix.value = fovMix * timeFade;
      } else {
        uHiResMix.value = 0.0;
      }
    },
  };
}

/**
 * Shared oriented billboard + physical Young (1994) extinction & Bortle skyglow controller
 * for optical Deep-Sky Objects (procedural TSL plates or future astronomically-referenced textures).
 */
function buildOrientedDsoPlateMesh(
  name: string,
  raDeg: number,
  decDeg: number,
  angularSpanDeg: number,
  mat: MeshBasicNodeMaterial,
  backgroundScene: THREE.Object3D
): { mesh: THREE.Mesh; dirVec: THREE.Vector3 } {
  const angularSpanRad = THREE.MathUtils.degToRad(angularSpanDeg);
  const planeSize = 2.0 * DSO_SHELL_RADIUS * Math.tan(angularSpanRad * 0.5);
  const geo = new THREE.PlaneGeometry(planeSize, planeSize, 1, 1);
  const [dx, dy, dz] = raDecToSceneDir(raDeg, decDeg);
  const dirVec = new THREE.Vector3(dx, dy, dz).normalize();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.renderOrder = -8;
  mesh.frustumCulled = false;
  mesh.position.copy(dirVec).multiplyScalar(DSO_SHELL_RADIUS);
  // Orient plane facing inward toward origin with Celestial North aligned to +Y, +U = East
  const north = new THREE.Vector3(0, 1, 0);
  const east = new THREE.Vector3().crossVectors(north, dirVec).normalize();
  const up = new THREE.Vector3().crossVectors(dirVec, east).normalize();
  const basis = new THREE.Matrix4().makeBasis(east, up, dirVec);
  mesh.quaternion.setFromRotationMatrix(basis);
  mesh.visible = false;
  backgroundScene.add(mesh);
  return { mesh, dirVec };
}

/**
 * LG-4D: Procedural optical reflection nebula plate for M45 (Pleiades: NGC 1435 Merope,
 * NGC 1432 Maia, Alcyone & Electra dust veils) built strictly from J2000 coordinates.
 * Zero baked-in stars (stars render exclusively from the real Gaia/Hipparcos catalogs).
 */
export function createProceduralM45NebulaPlate(
  raDeg: number,
  decDeg: number,
  backgroundScene: THREE.Object3D
): OpticalDeepSkyPlate {
  const uFovDeg = uniform(60.0);
  const uSkyAtmoStrength = uniform(0.0);
  const uSkyBortle = uniform(1.0);
  const uSkyIsEarth = uniform(1.0);
  const uAtmoPressureScale = uniform(1.0);
  const uSkyZenith = uniform(new THREE.Vector3(0, 1, 0));

  const [dx, dy, dz] = raDecToSceneDir(raDeg, decDeg);
  const dirVec = new THREE.Vector3(dx, dy, dz).normalize();
  const uObjDir = uniform(dirVec.clone());

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });

  mat.colorNode = Fn(() => {
    // Centered coordinates in [-1, 1] across a 2.20 deg plate (+x = East, +y = North)
    const p = uv().sub(vec2(0.5)).mul(2.0);
    const r = length(p);
    const edgeMask = float(1.0).sub(smoothstep(0.40, 0.85, r));

    // LG-4D Round 2: Fine irregular 3-octave domain-warped reflection tufts (no smooth curved ribbons, zero baked-in stars)
    const warpX = sin(p.y.mul(9.2).add(p.x.mul(4.7))).mul(0.062)
      .add(cos(p.x.mul(17.4).sub(p.y.mul(13.1))).mul(0.031));
    const warpY = cos(p.x.mul(8.6).sub(p.y.mul(5.9))).mul(0.062)
      .add(sin(p.y.mul(18.7).add(p.x.mul(11.3))).mul(0.031));
    const pw = p.add(vec2(warpX, warpY));
    const n1 = sin(pw.x.mul(11.5).add(pw.y.mul(6.8))).mul(cos(pw.y.mul(10.3).sub(pw.x.mul(5.9))));
    const n2 = sin(pw.x.mul(24.0).sub(pw.y.mul(19.0))).mul(cos(pw.y.mul(22.0).add(pw.x.mul(16.0))));
    const n3 = sin(pw.x.mul(41.0).add(pw.y.mul(33.0))).mul(cos(pw.y.mul(37.0).sub(pw.x.mul(29.0))));
    const organicWisp = clamp(n1.mul(0.42).add(n2.mul(0.26)).add(n3.mul(0.16)).add(0.56), 0.12, 1.42);

    // 1) NGC 1435 (Merope Nebula) — delicate asymmetric reflection tuft S-SE of Merope (-0.14, -0.17)
    const pMerope = pw.sub(vec2(-0.14, -0.17));
    const pMeropeFan = vec2(pMerope.x.mul(1.45).add(pMerope.y.mul(0.22)), pMerope.y.mul(1.05).add(0.03));
    const meropeNeb = exp(dot(pMeropeFan, pMeropeFan).mul(-28.0)).mul(organicWisp);

    // 2) NGC 1432 (Maia Nebula) — fine blue reflection pocket around Maia (-0.24, +0.23)
    const pMaia = pw.sub(vec2(-0.24, 0.23));
    const maiaNeb = exp(dot(pMaia, pMaia).mul(-34.0)).mul(organicWisp).mul(0.72);

    // 3) Alcyone (+0.10, -0.01) & Electra (-0.44, 0.00) tight local reflection wisps
    const pAlcyone = pw.sub(vec2(0.10, -0.01));
    const alcyoneNeb = exp(dot(pAlcyone, pAlcyone).mul(-30.0)).mul(organicWisp).mul(0.45);
    const pElectra = pw.sub(vec2(-0.44, 0.0));
    const electraNeb = exp(dot(pElectra, pElectra).mul(-38.0)).mul(organicWisp).mul(0.35);

    // 4) Ultra-faint broken dust bridge (strong dark inter-star lanes preserved!)
    const pBridge = pw.sub(vec2(-0.10, 0.02));
    const bridgeVeil = exp(dot(pBridge, pBridge).mul(-9.5)).mul(organicWisp).mul(0.06);

    const density = meropeNeb.add(maiaNeb).add(alcyoneNeb).add(electraNeb).add(bridgeVeil);

    // Restrained Rayleigh-scattered blue-white reflection palette so the 7 Pleiades main stars clearly dominate
    const innerBlue = vec3(0.40, 0.66, 1.0).mul(density.mul(0.030));
    const outerIndigo = vec3(0.18, 0.38, 0.84).mul(pow(max(density, 0.0), 1.5).mul(0.022));

    // Smooth emergence as telescope zooms in (< 18 deg), full subtle presence at <= 4.5 deg
    const zoomIn = float(1.0).sub(smoothstep(4.5, 18.0, uFovDeg));

    // Physical Young (1994) extinction + strong Bortle sensitivity (reflection dust fades under city skies)
    const extFactor = float(1.0).toVar();
    const bortleVis = float(1.0).toVar();
    If(uSkyAtmoStrength.greaterThan(0.005), () => {
      const sinAlt = dot(uObjDir, normalize(uSkyZenith));
      const h = clamp(sinAlt, 0.0, 1.0);
      const horizonMask = smoothstep(-0.02, 0.05, sinAlt);
      const airmass = youngAirmassNode(h);
      const extMag = uSkyIsEarth
        .greaterThan(0.5)
        .select(
          airmass.sub(1.0).mul(uAtmoPressureScale).mul(uSkyAtmoStrength).mul(0.24),
          float(1.0).sub(pow(h, 0.45)).mul(1.8).mul(uSkyAtmoStrength)
        );
      extFactor.assign(exp(extMag.mul(-0.9210340372)).mul(horizonMask));
      const bortleNorm = clamp(uSkyBortle.sub(1.0).div(8.0), 0.0, 1.0);
      bortleVis.assign(mix(float(1.0), float(0.10), pow(bortleNorm, 0.75).mul(uSkyAtmoStrength)));
    });

    const rgb = innerBlue
      .add(outerIndigo)
      .mul(edgeMask)
      .mul(zoomIn)
      .mul(extFactor)
      .mul(bortleVis);

    return vec4(max(rgb, vec3(0.0)), edgeMask);
  })();

  const { mesh } = buildOrientedDsoPlateMesh('DSO_Optical_M45', raDeg, decDeg, 2.2, mat, backgroundScene);

  return {
    id: 'M45',
    mesh,
    setSkyOpticalParams(zenithWorld, atmoStrength, bortle, isEarth, pressureScale, fovDeg) {
      const safeFov = Number.isFinite(fovDeg) ? Math.max(0.2, Math.min(120, fovDeg)) : 60.0;
      uFovDeg.value = safeFov;
      uSkyAtmoStrength.value = Math.max(0, Math.min(1, atmoStrength));
      uSkyBortle.value = Math.max(1, Math.min(9, bortle));
      uSkyIsEarth.value = isEarth ? 1.0 : 0.0;
      uAtmoPressureScale.value = Math.max(0.05, Math.min(2.0, pressureScale));
      if (zenithWorld) {
        const localZ = zenithWorld.clone();
        if (mesh.parent) {
          const invQ = mesh.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
          localZ.applyQuaternion(invQ);
        }
        if (localZ.lengthSq() > 1e-8) uSkyZenith.value.copy(localZ.normalize());
      }
      mesh.visible = safeFov < 18.0;
    },
  };
}

/**
 * LG-2C: Procedural optical emission/reflection nebula plate for M42 (Orion Nebula) + M43/NGC 1977
 * built strictly from existing `deep_sky_objects.json` J2000 coordinates (zero external assets,
 * zero baked-in stars to prevent double-star artifacts). Smoothly fades in as telescope FOV
 * narrows (< 22 deg) while the 4K Milky Way photo fades out, with physical Young (1994)
 * atmospheric extinction and realistic Bortle skyglow attenuation.
 */
export function createProceduralM42NebulaMesh(
  raDeg: number,
  decDeg: number,
  backgroundScene: THREE.Object3D
): OpticalDeepSkyPlate {
  // Physical angular extent: ~1.55 deg square billboard covers M42 (~65'x50'), M43, and NGC 1977
  const angularSpanRad = THREE.MathUtils.degToRad(1.55);
  const planeSize = 2.0 * DSO_SHELL_RADIUS * Math.tan(angularSpanRad * 0.5);
  const geo = new THREE.PlaneGeometry(planeSize, planeSize, 1, 1);

  const uFovDeg = uniform(60.0);
  const uSkyAtmoStrength = uniform(0.0);
  const uSkyBortle = uniform(1.0);
  const uSkyIsEarth = uniform(1.0);
  const uAtmoPressureScale = uniform(1.0);
  const uSkyZenith = uniform(new THREE.Vector3(0, 1, 0));

  const [dx, dy, dz] = raDecToSceneDir(raDeg, decDeg);
  const dirVec = new THREE.Vector3(dx, dy, dz).normalize();
  const uObjDir = uniform(dirVec.clone());

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });

  mat.colorNode = Fn(() => {
    // Centered coordinates in [-1, 1] across the 1.55 deg billboard
    const p = uv().sub(vec2(0.5)).mul(2.0);
    const r = length(p);
    // Soft feathered boundary well inside the quad so no circular disk edge ever appears
    const edgeMask = float(1.0).sub(smoothstep(0.45, 0.92, r));

    // Multi-frequency organic filamentary FBM approximation (zero baked-in stars)
    const n1 = sin(p.x.mul(5.8).add(p.y.mul(3.4))).mul(cos(p.y.mul(5.1).sub(p.x.mul(2.9))));
    const n2 = sin(p.x.mul(12.3).sub(p.y.mul(8.7))).mul(cos(p.y.mul(11.1).add(p.x.mul(7.6))));
    const n3 = sin(p.x.mul(23.0).add(p.y.mul(19.0))).mul(cos(p.y.mul(21.0).sub(p.x.mul(16.0))));
    const wisp = n1.mul(0.38).add(n2.mul(0.22)).add(n3.mul(0.10));
    const filament = clamp(wisp.mul(0.65).add(0.62), 0.12, 1.35);

    // 1) Compact ionized O-III / H-beta Huygens core around Trapezium
    const pCore = p.sub(vec2(0.01, -0.02));
    const core = exp(dot(pCore, pCore).mul(-48.0));
    const innerCloud = exp(dot(pCore, pCore).mul(-16.0).add(wisp.mul(0.95)));

    // 2) Asymmetric bat-wing H-alpha emission arcs (strongly sculpted, never a round ball)
    const pWing = vec2(p.x.mul(1.05).add(wisp.mul(0.14)), p.y.add(0.06).mul(1.25).sub(abs(p.x).mul(0.28)));
    const rWing = length(pWing);
    const wings = exp(rWing.mul(rWing).mul(-5.8)).mul(filament).mul(0.55);

    // 3) Dark Fish Mouth dust lane cutting cleanly across East-Northeast of Huygens core
    const pDust = vec2(p.x.add(0.14).mul(1.1), p.y.sub(0.11).mul(1.7));
    const dustCleft = float(1.0).sub(exp(dot(pDust, pDust).mul(-24.0)).mul(0.82));

    // 4) M43 (De Mairan's Nebula) compact knot slightly North of M42
    const pM43 = p.sub(vec2(-0.04, 0.22));
    const m43 = exp(dot(pM43, pM43).mul(-85.0)).mul(0.45);

    // 5) NGC 1977 (Running Man) faint blue reflection nebula ~0.5 deg North
    const pRun = p.sub(vec2(0.03, 0.48));
    const runningMan = exp(dot(pRun, pRun).mul(-26.0).add(wisp.mul(0.55))).mul(filament).mul(0.22);

    // Subtle, physically-restrained emission palette so Trapezium stars remain dominant
    const coreCol = vec3(0.62, 0.86, 0.96).mul(core.mul(0.18).add(innerCloud.mul(0.085)));
    const wingCol = vec3(0.88, 0.30, 0.44).mul(wings.add(m43).mul(0.11));
    const reflCol = vec3(0.38, 0.62, 0.98).mul(runningMan.mul(0.14));

    // Zoom-dependent emergence: invisible at wide FOV (>= 22 deg), full optical presence at <= 5 deg
    const zoomIn = float(1.0).sub(smoothstep(5.0, 22.0, uFovDeg));

    // Physical Young (1994) atmospheric extinction + Bortle skyglow:
    // Bright Huygens core survives Berlin Bortle 6, while outer H-alpha wings emerge under Bortle 1-3
    const extFactor = float(1.0).toVar();
    const coreBortle = float(1.0).toVar();
    const wingBortle = float(1.0).toVar();
    If(uSkyAtmoStrength.greaterThan(0.005), () => {
      const sinAlt = dot(uObjDir, normalize(uSkyZenith));
      const h = clamp(sinAlt, 0.0, 1.0);
      const horizonMask = smoothstep(-0.02, 0.05, sinAlt);
      const airmass = youngAirmassNode(h);
      const extMag = uSkyIsEarth
        .greaterThan(0.5)
        .select(
          airmass.sub(1.0).mul(uAtmoPressureScale).mul(uSkyAtmoStrength).mul(0.20),
          float(1.0).sub(pow(h, 0.45)).mul(1.8).mul(uSkyAtmoStrength)
        );
      extFactor.assign(exp(extMag.mul(-0.9210340372)).mul(horizonMask));
      const bortleNorm = clamp(uSkyBortle.sub(1.0).div(8.0), 0.0, 1.0);
      coreBortle.assign(mix(float(1.0), float(0.42), bortleNorm.mul(uSkyAtmoStrength)));
      wingBortle.assign(mix(float(1.0), float(0.14), pow(bortleNorm, 0.85).mul(uSkyAtmoStrength)));
    });

    const rgb = coreCol
      .mul(coreBortle)
      .add(wingCol.add(reflCol).mul(wingBortle))
      .mul(dustCleft)
      .mul(edgeMask)
      .mul(zoomIn)
      .mul(extFactor);

    return vec4(max(rgb, vec3(0.0)), 1.0);
  })();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'DSO_Optical_M42';
  mesh.renderOrder = -8;
  mesh.frustumCulled = false;
  mesh.position.copy(dirVec).multiplyScalar(DSO_SHELL_RADIUS);
  // Orient plane facing inward toward origin with Celestial North aligned to +Y
  const north = new THREE.Vector3(0, 1, 0);
  const east = new THREE.Vector3().crossVectors(north, dirVec).normalize();
  const up = new THREE.Vector3().crossVectors(dirVec, east).normalize();
  const basis = new THREE.Matrix4().makeBasis(east, up, dirVec);
  mesh.quaternion.setFromRotationMatrix(basis);
  mesh.visible = false;
  backgroundScene.add(mesh);

  return {
    id: 'M42',
    mesh,
    setSkyOpticalParams(
      zenithWorld: THREE.Vector3 | null,
      atmoStrength: number,
      bortle: number,
      isEarth: boolean,
      pressureScale: number,
      fovDeg: number
    ) {
      const safeFov = Number.isFinite(fovDeg) ? Math.max(0.2, Math.min(120, fovDeg)) : 60.0;
      uFovDeg.value = safeFov;
      uSkyAtmoStrength.value = Math.max(0, Math.min(1, atmoStrength));
      uSkyBortle.value = Math.max(1, Math.min(9, bortle));
      uSkyIsEarth.value = isEarth ? 1.0 : 0.0;
      uAtmoPressureScale.value = Math.max(0.05, Math.min(2.0, pressureScale));
      if (zenithWorld) {
        const localZ = zenithWorld.clone();
        if (mesh.parent) {
          const invQ = mesh.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
          localZ.applyQuaternion(invQ);
        }
        if (localZ.lengthSq() > 1e-8) uSkyZenith.value.copy(localZ.normalize());
      }
      mesh.visible = safeFov < 22.0;
    },
  };
}

export async function createDeepSkyObjects(backgroundScene: THREE.Object3D): Promise<{
  group: THREE.Group;
  data: DeepSkyObjectData[];
}> {
  const group = new THREE.Group();
  group.name = 'DeepSkyObjectsGroup';
  group.renderOrder = -2;
  group.visible = config.showDeepSky;
  backgroundScene.add(group);

  const dsoList: DeepSkyObjectData[] = [];
  group.userData = { dsoData: dsoList };

  try {
    const res = await fetch(`${import.meta.env.BASE_URL}assets/deep_sky_objects.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = (await res.json()) as DeepSkyObjectData[];

    const byCat: Record<DeepSkyObjectData['category'], DeepSkyObjectData[]> = {
      galaxy: [],
      nebula: [],
      cluster: [],
      core: [],
    };

    for (const item of items) {
      const [dx, dy, dz] = raDecToSceneDir(item.ra, item.dec);
      item.dirX = dx;
      item.dirY = dy;
      item.dirZ = dz;
      dsoList.push(item);
      (byCat[item.category] || byCat.cluster).push(item);
    }

    // Create 1 lightweight THREE.Points draw call per category (only 4 draw calls for all 114 DSOs!)
    for (const [cat, list] of Object.entries(byCat) as [
      DeepSkyObjectData['category'],
      DeepSkyObjectData[],
    ][]) {
      if (list.length === 0) continue;
      const positions = new Float32Array(list.length * 3);
      for (let i = 0; i < list.length; i++) {
        const d = list[i];
        positions[i * 3] = (d.dirX ?? 0) * DSO_SHELL_RADIUS;
        positions[i * 3 + 1] = (d.dirY ?? 0) * DSO_SHELL_RADIUS;
        positions[i * 3 + 2] = (d.dirZ ?? 0) * DSO_SHELL_RADIUS;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

      const mat = new THREE.PointsMaterial({
        size: cat === 'core' ? 28 : 20,
        sizeAttenuation: false,
        map: createCategoryTexture(cat),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const pts = new THREE.Points(geo, mat);
      pts.name = `DSO_${cat}`;
      pts.frustumCulled = false;
      group.add(pts);
    }

    // LG-6A / LG-6B: Real Astronomically-Registered Starless Deep-Sky Pilot Plates (M42 Orion Nebula + M45 Pleiades)
    const opticalPlates: OpticalDeepSkyPlate[] = [];
    const m42Entry = dsoList.find((d) => d.id === 'M42' || d.name?.toLowerCase().includes('orion nebula'));
    if (m42Entry) {
      const m42Optical = createAstronomicalNebulaPlate({
        id: 'M42',
        meshName: 'DSO_Optical_M42',
        raDeg: 83.8221,
        decDeg: -5.3911,
        angularSpanDeg: 0.5005,
        proxyPath: 'assets/textures/dso/m42_starless_512.webp',
        hiResPath: 'assets/textures/dso/m42_starless_2048.webp',
        visibleBelowFovDeg: 26.0,
        fullOpacityBelowFovDeg: 5.0,
        naturalGain: 0.34,
        planetariumGain: 0.92,
        astroGain: 1.85,
        backgroundScene,
      });
      opticalPlates.push(m42Optical);
      group.userData.m42OpticalMesh = m42Optical.mesh;
    }
    const m45Entry = dsoList.find((d) => d.id === 'M45' || d.name?.toLowerCase().includes('pleiades'));
    if (m45Entry) {
      const m45Optical = createAstronomicalNebulaPlate({
        id: 'M45',
        meshName: 'DSO_Optical_M45',
        raDeg: 56.7500,
        decDeg: 24.1167,
        angularSpanDeg: 2.20,
        proxyPath: 'assets/textures/dso/m45_starless_512.webp',
        hiResPath: 'assets/textures/dso/m45_starless_2048.webp',
        visibleBelowFovDeg: 22.0,
        fullOpacityBelowFovDeg: 5.0,
        naturalGain: 0.28,
        planetariumGain: 0.85,
        astroGain: 1.75,
        backgroundScene,
      });
      opticalPlates.push(m45Optical);
      group.userData.m45OpticalMesh = m45Optical.mesh;
    }
    group.userData.opticalPlates = opticalPlates;
    group.userData.setVisualProfile = (profileMode: number) => {
      for (const plate of opticalPlates) {
        plate.setVisualProfile?.(profileMode);
      }
    };
    group.userData.setSkyOpticalParams = (
      zenithWorld: THREE.Vector3 | null,
      atmoStrength: number,
      bortle: number,
      isEarth: boolean,
      pressureScale: number,
      fovDeg: number
    ) => {
      for (const plate of opticalPlates) {
        plate.setSkyOpticalParams(zenithWorld, atmoStrength, bortle, isEarth, pressureScale, fovDeg);
      }
    };

    Logger.log(`Loaded ${dsoList.length} Deep-Sky Objects (Messier 110 + Galactic landmarks)`);
  } catch (err) {
    Logger.warn('Failed to load Deep-Sky Objects:', err);
  }

  return { group, data: dsoList };
}
