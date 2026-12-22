/**
 * @file smallBodies.ts
 * @description Renders 9,000+ real NASA/JPL Small Bodies (6,000 Main-Belt Asteroids,
 * 2,000 Jupiter Trojans, 1,000 Near-Earth Objects) plus 16 iconic 3D-sculpted asteroids,
 * binary asteroid systems (Didymos+Dimorphos, Ida+Dactyl), dynamic dual-tail comets
 * (1P/Halley, 67P, Hale-Bopp, NEOWISE, C/2023 A3, Shoemaker-Levy 9), and interstellar
 * visitors (1I/'Oumuamua, 2I/Borisov) with live Keplerian propagation.
 */
import * as THREE from 'three';
import {
  MeshBasicNodeMaterial,
  PointsNodeMaterial,
  StorageInstancedBufferAttribute,
} from 'three/webgpu';
import {
  abs,
  clamp,
  cos,
  dot,
  float,
  Fn,
  If,
  instancedBufferAttribute,
  instanceIndex,
  Loop,
  max,
  mix,
  mod,
  normalView,
  normalize,
  positionViewDirection,
  pow,
  sin,
  smoothstep,
  storage,
  uniform,
  uv,
  vec3,
  vec4,
  Discard,
} from 'three/tsl';
import { AU_TO_SCENE, config } from '../config';
import { isWebGPUBackendActive, type AppRenderer } from '../core/rendererTypes';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';
import type { FocusableObject, OriginAwareControls } from '../types';
import { focusOnObject } from './focusMode';

// Obliquity of the J2000 ecliptic (matches astronomy-engine / planets.ts Ecliptic frame)
const GM_SUN_AU3_DAY2 = 0.0002959122082855911; // k^2 (Gaussian gravitational constant squared)
const DEG2RAD = Math.PI / 180;

export type SmallBodyTuple = [number, number, number, number, number, number, number, number];

export interface IconicSmallBody {
  id: string;
  fullname: string;
  kind: string;
  orbitClass: string;
  epochJd: number;
  elements: {
    a: number;
    q: number;
    e: number;
    i: number;
    om: number;
    w: number;
    ma: number;
    tp?: number;
    per?: number;
  };
}

interface SmallBodiesJson {
  mainBelt: SmallBodyTuple[];
  jupiterTrojans: SmallBodyTuple[];
  neos: SmallBodyTuple[];
  iconic: Record<string, Omit<IconicSmallBody, 'id'>>;
}

// Additional iconic asteroids, binaries & historic comets (real NASA/JPL J2000 elements)
const EXTRA_ICONIC_BODIES: Record<string, Omit<IconicSmallBody, 'id'>> = {
  itokawa: {
    fullname: '25143 Itokawa',
    kind: 'an',
    orbitClass: 'Apollo NEO (Rubble-Pile Peanut)',
    epochJd: 2460600.5,
    elements: { a: 1.3241, q: 0.953, e: 0.2802, i: 1.621, om: 69.08, w: 162.82, ma: 215.4, per: 556.38 },
  },
  eros: {
    fullname: '433 Eros',
    kind: 'an',
    orbitClass: 'Amor NEO (NEAR Shoemaker)',
    epochJd: 2460600.5,
    elements: { a: 1.4581, q: 1.133, e: 0.2229, i: 10.828, om: 304.29, w: 178.89, ma: 124.7, per: 643.22 },
  },
  didymos: {
    fullname: '65803 Didymos & Dimorphos',
    kind: 'an',
    orbitClass: 'Apollo Binary NEO (DART / Hera)',
    epochJd: 2460600.5,
    elements: { a: 1.6442, q: 1.013, e: 0.3838, i: 3.408, om: 73.19, w: 319.32, ma: 310.2, per: 770.1 },
  },
  ida: {
    fullname: '243 Ida & Dactyl',
    kind: 'a',
    orbitClass: 'Main-Belt Binary Asteroid (Galileo)',
    epochJd: 2460600.5,
    elements: { a: 2.8615, q: 2.741, e: 0.0422, i: 1.132, om: 324.02, w: 110.48, ma: 48.2, per: 1768.2 },
  },
  hale_bopp: {
    fullname: 'C/1995 O1 (Hale-Bopp)',
    kind: 'c',
    orbitClass: 'Long-Period Great Comet',
    epochJd: 2450539.5, // Perihelion April 1, 1997
    elements: { a: 186.0, q: 0.914, e: 0.995086, i: 89.43, om: 282.47, w: 130.59, ma: 0.0, per: 926000 },
  },
  neowise: {
    fullname: 'C/2020 F3 (NEOWISE)',
    kind: 'c',
    orbitClass: 'Long-Period Comet',
    epochJd: 2459033.6, // Perihelion July 3, 2020
    elements: { a: 358.0, q: 0.2947, e: 0.99918, i: 128.94, om: 61.01, w: 37.28, ma: 0.0, per: 2470000 },
  },
  sl9: {
    fullname: 'D/1993 F2 (Shoemaker-Levy 9)',
    kind: 'c',
    orbitClass: 'Historic Jupiter-Impacting Comet (1994)',
    epochJd: 2449550.5, // July 1994 impact epoch (historic Jupiter co-orbital fragment train)
    elements: { a: 5.38, q: 4.91, e: 0.087, i: 6.0, om: 220.6, w: 354.9, ma: 12.0, per: 4558 },
  },
};

interface CometTailMat extends MeshBasicNodeMaterial {
  uniforms: {
    uColorHead: { value: THREE.Color };
    uColorTail: { value: THREE.Color };
    uOpacity: { value: number };
  };
}

function createCometTailNodeMaterial(
  colorHeadHex: number,
  colorTailHex: number,
  opacity: number
): CometTailMat {
  const uColorHead = uniform(new THREE.Color(colorHeadHex));
  const uColorTail = uniform(new THREE.Color(colorTailHex));
  const uOpacity = uniform(opacity);

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  }) as CometTailMat;

  mat.colorNode = Fn(() => {
    const vY = uv().y;
    const vEdge = pow(abs(dot(normalize(normalView), normalize(positionViewDirection))), 1.35);
    const along = pow(clamp(vY, 0.0, 1.0), 1.65);
    const headSoft = smoothstep(1.0, 0.92, vY);
    const col = mix(uColorTail, uColorHead, clamp(vY.mul(1.15), 0.0, 1.0));
    const a = along.mul(headSoft).mul(vEdge).mul(uOpacity);
    If(a.lessThan(0.005), () => {
      Discard();
    });
    return vec4(col, a);
  })();

  mat.uniforms = {
    uColorHead: uColorHead as unknown as { value: THREE.Color },
    uColorTail: uColorTail as unknown as { value: THREE.Color },
    uOpacity: uOpacity as unknown as { value: number },
  };
  return mat;
}

export function dateToJulianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Propagates a Keplerian orbit (both elliptical e < 1 and hyperbolic e > 1)
 * to White Rabbit heliocentric scene coordinates (Y-up ecliptic: x = xEcl, y = zEcl, z = -yEcl).
 */
export function propagateKeplerToScene(
  a: number,
  e: number,
  iDeg: number,
  omDeg: number,
  wDeg: number,
  maDeg: number,
  epochJd: number,
  targetJd: number,
  out: THREE.Vector3,
  tpJd?: number
): boolean {
  const dt = targetJd - epochJd;
  const inc = iDeg * DEG2RAD;
  const om = omDeg * DEG2RAD;
  const w = wDeg * DEG2RAD;

  let xOrb = 0;
  let yOrb = 0;

  if (e < 0.9999 && a > 0) {
    // Elliptical orbit
    const n = Math.sqrt(GM_SUN_AU3_DAY2 / (a * a * a)); // rad/day
    let M = maDeg * DEG2RAD + n * dt;
    M = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (M > Math.PI) M -= 2 * Math.PI;

    let E = M + e * Math.sin(M);
    for (let iter = 0; iter < 8; iter++) {
      const f = E - e * Math.sin(E) - M;
      const df = 1 - e * Math.cos(E);
      const step = f / Math.max(df, 1e-6);
      E -= step;
      if (Math.abs(step) < 1e-6) break;
    }
    xOrb = a * (Math.cos(E) - e);
    yOrb = a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);
  } else if (e > 1.0001 && a < 0) {
    // Hyperbolic interstellar trajectory (1I/'Oumuamua, 2I/Borisov)
    const absA = -a;
    const n = Math.sqrt(GM_SUN_AU3_DAY2 / (absA * absA * absA));
    const M = tpJd !== undefined ? n * (targetJd - tpJd) : maDeg * DEG2RAD + n * dt;
    if (Math.abs(M) > 1e5) return false;

    let H = Math.asinh(M / e);
    for (let iter = 0; iter < 8; iter++) {
      const sh = Math.sinh(H);
      const ch = Math.cosh(H);
      const f = e * sh - H - M;
      const df = e * ch - 1;
      const step = f / Math.max(Math.abs(df), 1e-6);
      H -= step;
      if (Math.abs(step) < 1e-6) break;
    }
    xOrb = absA * (e - Math.cosh(H));
    yOrb = absA * Math.sqrt(e * e - 1) * Math.sinh(H);
  } else {
    return false;
  }

  // Rotate orbital plane -> J2000 Ecliptic Cartesian (AU)
  const cosO = Math.cos(om);
  const sinO = Math.sin(om);
  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);

  const px = cosO * cosW - sinO * sinW * cosI;
  const py = sinO * cosW + cosO * sinW * cosI;
  const pz = sinW * sinI;

  const qx = -cosO * sinW - sinO * cosW * cosI;
  const qy = -sinO * sinW + cosO * cosW * cosI;
  const qz = cosW * sinI;

  const xEcl = px * xOrb + qx * yOrb;
  const yEcl = py * xOrb + qy * yOrb;
  const zEcl = pz * xOrb + qz * yOrb;

  // White Rabbit scene frame: X = X_ecl, Y = Z_ecl (North), Z = -Y_ecl
  out.set(xEcl * AU_TO_SCENE, zEcl * AU_TO_SCENE, -yEcl * AU_TO_SCENE);
  return Number.isFinite(out.x) && Number.isFinite(out.y) && Number.isFinite(out.z);
}

/**
 * Sculpts authentic procedural 3D shape models matching NASA/ESA spacecraft observations:
 * - 67P: Rosetta "rubber duck" bilobed contact-binary comet
 * - Bennu / Ryugu / Didymos: diamond-shaped oblate spinning-top rubble piles
 * - Itokawa / Eros / Ida: elongated peanut/potato asteroids
 * - Psyche: heavily cratered metallic M-type world
 * - 1I/'Oumuamua: extreme elongated tumbling cigar/pancake
 */
function buildIconicShapeGeometry(id: string, baseRadius = 0.16): THREE.BufferGeometry {
  const key = id.toLowerCase();
  const geo = new THREE.IcosahedronGeometry(baseRadius, 4);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) / baseRadius;
    const uy = pos.getY(i) / baseRadius;
    const uz = pos.getZ(i) / baseRadius;

    let sx = ux;
    let sy = uy;
    let sz = uz;

    if (key.includes('67p') || key.includes('churyumov')) {
      // Rosetta 67P "Rubber Duck": big body lobe + pinched neck + angled smaller head lobe
      const isHead = ux > 0.18;
      const waist = 1.0 - 0.68 * Math.exp(-Math.pow((ux - 0.18) / 0.22, 2));
      const lobe = isHead ? 0.72 : 1.05;
      const headLift = isHead ? 0.28 * Math.min(1, (ux - 0.18) / 0.4) : 0;
      const crag =
        1.0 +
        0.09 * Math.sin(ux * 7.5 + uy * 6.2) * Math.cos(uz * 5.8) +
        0.05 * Math.cos(ux * 13.0 - uy * 11.0);
      sx = ux * 1.48;
      sy = (uy * 0.82 * lobe * waist + headLift) * crag;
      sz = uz * 0.78 * lobe * waist * crag;
    } else if (key.includes('bennu') || key.includes('ryugu') || key.includes('didymos')) {
      // Diamond spinning-top rubble pile with prominent equatorial ridge
      const eqRidge = 1.0 + 0.22 * Math.exp(-Math.pow(uy / 0.26, 2));
      const polarFlat = 1.0 - 0.14 * uy * uy;
      const boulders =
        1.0 +
        0.06 * Math.sin(ux * 11.0 + uz * 9.0) * Math.cos(uy * 10.0) +
        0.035 * Math.sin(ux * 19.0 - uy * 17.0);
      sx = ux * eqRidge * boulders;
      sy = uy * 0.88 * polarFlat * boulders;
      sz = uz * eqRidge * boulders;
    } else if (key.includes('itokawa') || key.includes('eros') || key.includes('ida')) {
      // Elongated peanut / banana asteroid
      const bend = key.includes('eros') ? 0.22 * (ux * ux - 0.3) : 0.08 * ux * ux;
      const pinch = key.includes('itokawa')
        ? 1.0 - 0.34 * Math.exp(-Math.pow((ux - 0.25) / 0.24, 2))
        : 1.0 - 0.18 * Math.exp(-Math.pow(ux / 0.32, 2));
      const rough = 1.0 + 0.08 * Math.sin(ux * 8.0 + uy * 7.0) * Math.cos(uz * 6.0);
      sx = ux * 1.75;
      sy = (uy * 0.62 * pinch + bend) * rough;
      sz = uz * 0.56 * pinch * rough;
    } else if (key.includes('oumuamua') || key.includes('1i')) {
      // Extreme elongated interstellar tumbling cigar
      const rough = 1.0 + 0.05 * Math.sin(ux * 10.0 + uz * 6.0);
      sx = ux * 2.6;
      sy = uy * 0.38 * rough;
      sz = uz * 0.44 * rough;
    } else if (key.includes('psyche')) {
      // Metallic potato with two giant impact basins
      const d1 = Math.hypot(ux - 0.4, uy - 0.3, uz - 0.5);
      const d2 = Math.hypot(ux + 0.5, uy + 0.2, uz + 0.4);
      const basin = 1.0 - 0.18 * Math.exp(-d1 * d1 * 6.0) - 0.14 * Math.exp(-d2 * d2 * 7.0);
      const rough = 1.0 + 0.06 * Math.sin(ux * 7.0) * Math.cos(uy * 8.0 + uz * 6.0);
      sx = ux * 1.24 * basin * rough;
      sy = uy * 0.92 * basin * rough;
      sz = uz * 1.06 * basin * rough;
    } else {
      // Irregular rocky/icy small body
      const rough =
        1.0 +
        0.12 * Math.sin(ux * 5.2 + uy * 4.3) * Math.cos(uz * 4.8) +
        0.05 * Math.cos(ux * 11.4 - uz * 9.7);
      sx = ux * 1.18 * rough;
      sy = uy * 0.88 * rough;
      sz = uz * 0.96 * rough;
    }

    pos.setXYZ(i, sx * baseRadius, sy * baseRadius, sz * baseRadius);
  }
  geo.computeVertexNormals();
  return geo;
}

let sharedComaTex: THREE.CanvasTexture | null = null;
function getComaSpriteTexture(): THREE.CanvasTexture {
  if (sharedComaTex) return sharedComaTex;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(220, 250, 255, 0.95)');
    g.addColorStop(0.35, 'rgba(130, 225, 255, 0.45)');
    g.addColorStop(1.0, 'rgba(60, 140, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  sharedComaTex = new THREE.CanvasTexture(canvas);
  return sharedComaTex;
}

function createCometTailVisuals(baseRadius: number): {
  group: THREE.Group;
  ionMat: CometTailMat;
  dustMat: CometTailMat;
  comaMat: THREE.SpriteMaterial;
} {
  const group = new THREE.Group();
  group.name = 'CometDualTail';

  // Straight electric-blue ion/plasma tail pointing directly along +Z (aligned anti-solar in update)
  const ionGeo = new THREE.ConeGeometry(baseRadius * 2.2, baseRadius * 28, 18, 1, true);
  ionGeo.translate(0, -baseRadius * 14, 0);
  ionGeo.rotateX(Math.PI / 2); // Tip at origin (vUv.y = 1), flares along +Z (vUv.y = 0)
  const ionMat = createCometTailNodeMaterial(0x9beeff, 0x2874ff, 0.65);
  const ionMesh = new THREE.Mesh(ionGeo, ionMat);
  ionMesh.frustumCulled = false;
  group.add(ionMesh);

  // Wider, gently angled warm golden dust tail
  const dustGeo = new THREE.ConeGeometry(baseRadius * 4.4, baseRadius * 20, 18, 1, true);
  dustGeo.translate(0, -baseRadius * 10, 0);
  dustGeo.rotateX(Math.PI / 2);
  const dustMat = createCometTailNodeMaterial(0xfff4d4, 0xffb85c, 0.48);
  const dustMesh = new THREE.Mesh(dustGeo, dustMat);
  dustMesh.rotation.y = 0.22; // Slight orbital lag angle relative to straight plasma tail
  dustMesh.frustumCulled = false;
  group.add(dustMesh);

  // Soft glowing coma halo around nucleus
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(220, 250, 255, 0.95)');
    g.addColorStop(0.35, 'rgba(130, 225, 255, 0.45)');
    g.addColorStop(1.0, 'rgba(60, 140, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const comaTex = new THREE.CanvasTexture(canvas);
  const comaMat = new THREE.SpriteMaterial({
    map: comaTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.85,
  });
  const comaSprite = new THREE.Sprite(comaMat);
  comaSprite.scale.setScalar(baseRadius * 7.5);
  group.add(comaSprite);

  return { group, ionMat, dustMat, comaMat };
}

interface CometTailEntry {
  group: THREE.Group;
  ionMat: CometTailMat;
  dustMat: CometTailMat;
  comaMat: THREE.SpriteMaterial;
}

interface BinaryMoonletEntry {
  mesh: THREE.Mesh;
  orbitRadius: number;
  periodDays: number;
}

export interface IconicSmallBodyCatalogEntry {
  id: string;
  fullname: string;
  wikiName: string;
  kind: 'asteroid' | 'binary' | 'comet' | 'interstellar';
  badge: string;
  orbitClass: string;
  aliases: string[];
  summary: string;
}

export const ICONIC_SMALL_BODY_CATALOG: readonly IconicSmallBodyCatalogEntry[] = [
  {
    id: 'churyumov_gerasimenko',
    fullname: '67P/Churyumov-Gerasimenko',
    wikiName: '67P/Churyumov–Gerasimenko',
    kind: 'comet',
    badge: 'Comet',
    orbitClass: 'Jupiter-family Comet (Rosetta / Philae)',
    aliases: ['67p', 'churyumov', 'gerasimenko', 'rosetta', 'philae', 'comet'],
    summary: 'Bilobed Jupiter-family comet explored in 2014–2016 by ESA Rosetta and lander Philae.',
  },
  {
    id: 'halley',
    fullname: '1P/Halley',
    wikiName: "Halley's Comet",
    kind: 'comet',
    badge: 'Comet',
    orbitClass: 'Halley-type Periodic Comet (75–76 yr)',
    aliases: ['1p', 'halley', 'halleys comet', 'comet'],
    summary: 'The most famous short-period comet, returning to the inner Solar System every ~76 years.',
  },
  {
    id: 'hale_bopp',
    fullname: 'C/1995 O1 (Hale-Bopp)',
    wikiName: 'Comet Hale–Bopp',
    kind: 'comet',
    badge: 'Great Comet',
    orbitClass: 'Long-Period Great Comet (1997)',
    aliases: ['hale-bopp', 'hale bopp', 'c/1995 o1', 'comet'],
    summary: 'One of the brightest and largest comets of the 20th century, visible to the naked eye for 18 months.',
  },
  {
    id: 'neowise',
    fullname: 'C/2020 F3 (NEOWISE)',
    wikiName: 'Comet NEOWISE',
    kind: 'comet',
    badge: 'Comet',
    orbitClass: 'Long-Period Comet (2020)',
    aliases: ['neowise', 'c/2020 f3', 'comet'],
    summary: 'Spectacular naked-eye comet of July 2020 with twin blue ion and golden dust tails.',
  },
  {
    id: 'tsuchinshan_atlas',
    fullname: 'C/2023 A3 (Tsuchinshan-ATLAS)',
    wikiName: 'C/2023 A3 (Tsuchinshan–ATLAS)',
    kind: 'comet',
    badge: 'Comet',
    orbitClass: 'Oort Cloud Comet (2024)',
    aliases: ['tsuchinshan', 'atlas', 'c/2023 a3', 'comet'],
    summary: 'Bright Oort Cloud comet that reached perihelion in September 2024 with a sweeping dust tail.',
  },
  {
    id: 'sl9',
    fullname: 'D/1993 F2 (Shoemaker-Levy 9)',
    wikiName: 'Comet Shoemaker–Levy 9',
    kind: 'comet',
    badge: 'Comet Train',
    orbitClass: 'Tidal Fragment Train (1994 Jupiter Impact)',
    aliases: ['shoemaker', 'levy', 'sl9', 'd/1993 f2', 'comet'],
    summary: 'Comet torn by Jupiter’s gravity into a pearl-necklace chain of fragments that impacted Jupiter in July 1994.',
  },
  {
    id: 'bennu',
    fullname: '101955 Bennu',
    wikiName: '101955 Bennu',
    kind: 'asteroid',
    badge: 'NEO Asteroid',
    orbitClass: 'Apollo Carbonaceous NEO (OSIRIS-REx)',
    aliases: ['bennu', '101955', 'osiris-rex', 'asteroid'],
    summary: 'Diamond-shaped carbonaceous rubble-pile asteroid sampled by NASA’s OSIRIS-REx mission.',
  },
  {
    id: 'ryugu',
    fullname: '162173 Ryugu',
    wikiName: '162173 Ryugu',
    kind: 'asteroid',
    badge: 'NEO Asteroid',
    orbitClass: 'Apollo Carbonaceous NEO (Hayabusa2)',
    aliases: ['ryugu', '162173', 'hayabusa2', 'asteroid'],
    summary: 'Spinning-top carbonaceous asteroid explored and sampled by JAXA’s Hayabusa2 mission.',
  },
  {
    id: 'psyche',
    fullname: '16 Psyche',
    wikiName: '16 Psyche',
    kind: 'asteroid',
    badge: 'Metallic Asteroid',
    orbitClass: 'M-Type Main-Belt Asteroid (NASA Psyche)',
    aliases: ['psyche', '16 psyche', 'asteroid'],
    summary: 'Massive nickel-iron M-type asteroid—possibly the exposed core of a protoplanet—targeted by NASA’s Psyche probe.',
  },
  {
    id: 'didymos',
    fullname: '65803 Didymos & Dimorphos',
    wikiName: '65803 Didymos',
    kind: 'binary',
    badge: 'Binary Asteroid',
    orbitClass: 'Apollo Binary NEO (NASA DART / ESA Hera)',
    aliases: ['didymos', 'dimorphos', '65803', 'dart', 'hera', 'asteroid'],
    summary: 'Binary near-Earth asteroid whose moonlet Dimorphos was deflected by NASA’s DART kinetic impactor in 2022.',
  },
  {
    id: 'ida',
    fullname: '243 Ida & Dactyl',
    wikiName: '243 Ida',
    kind: 'binary',
    badge: 'Binary Asteroid',
    orbitClass: 'Koronis Main-Belt Binary (Galileo)',
    aliases: ['ida', 'dactyl', '243 ida', 'asteroid'],
    summary: 'First asteroid discovered to have a natural moon (Dactyl), imaged during Galileo’s 1993 flyby.',
  },
  {
    id: 'itokawa',
    fullname: '25143 Itokawa',
    wikiName: '25143 Itokawa',
    kind: 'asteroid',
    badge: 'NEO Asteroid',
    orbitClass: 'Apollo Rubble-Pile NEO (Hayabusa)',
    aliases: ['itokawa', '25143', 'hayabusa', 'asteroid'],
    summary: 'Peanut-shaped rubble-pile asteroid and first asteroid ever sampled by JAXA’s Hayabusa spacecraft.',
  },
  {
    id: 'eros',
    fullname: '433 Eros',
    wikiName: '433 Eros',
    kind: 'asteroid',
    badge: 'NEO Asteroid',
    orbitClass: 'Amor S-Type NEO (NEAR Shoemaker)',
    aliases: ['eros', '433 eros', 'near', 'asteroid'],
    summary: 'Elongated 34-km near-Earth asteroid orbited and landed upon by NASA’s NEAR Shoemaker spacecraft.',
  },
  {
    id: 'apophis',
    fullname: '99942 Apophis',
    wikiName: '99942 Apophis',
    kind: 'asteroid',
    badge: 'NEO Asteroid',
    orbitClass: 'Aten Potentially Hazardous NEO (2029 Flyby)',
    aliases: ['apophis', '99942', 'osiris-apex', 'asteroid'],
    summary: '370-meter asteroid that will pass just 31,600 km from Earth on April 13, 2029, inside geosynchronous orbit.',
  },
  {
    id: 'oumuamua',
    fullname: '1I/ʻOumuamua',
    wikiName: 'ʻOumuamua',
    kind: 'interstellar',
    badge: 'Interstellar',
    orbitClass: 'Hyperbolic Interstellar Visitor (2017)',
    aliases: ['oumuamua', '1i', 'interstellar', 'a/2017 u1'],
    summary: 'The first known interstellar object detected passing through our Solar System in October 2017.',
  },
  {
    id: 'borisov',
    fullname: '2I/Borisov',
    wikiName: '2I/Borisov',
    kind: 'interstellar',
    badge: 'Interstellar Comet',
    orbitClass: 'Hyperbolic Interstellar Comet (2019)',
    aliases: ['borisov', '2i', 'c/2019 q4', 'interstellar', 'comet'],
    summary: 'The first observed rogue interstellar comet, originating from another star system.',
  },
];

let activeSmallBodiesController: SmallBodiesController | null = null;

export function getActiveSmallBodiesController(): SmallBodiesController | null {
  return activeSmallBodiesController;
}

/**
 * Ensures the Small Bodies & Comets layer is loaded & visible, propagates orbits to the
 * current simulation date, and focuses the camera smoothly on the chosen iconic 3D asteroid or comet.
 */
export async function focusIconicSmallBody(
  id: string,
  camera: THREE.Camera,
  controls: OriginAwareControls
): Promise<boolean> {
  const ctrl = activeSmallBodiesController;
  if (!ctrl) return false;
  return ctrl.focusIconicById(id, camera, controls);
}

export interface SmallBodiesComputeStats {
  active: boolean;
  asteroidCount: number;
  dispatches: number;
}

export function getSmallBodiesComputeStats(): SmallBodiesComputeStats {
  return (
    activeSmallBodiesController?.getComputeStats() ?? {
      active: false,
      asteroidCount: 0,
      dispatches: 0,
    }
  );
}

export class SmallBodiesController {
  public readonly group: THREE.Group;
  private loaded = false;
  private loading = false;
  private loadPromise: Promise<void> | null = null;
  private swarmMat:
    | (PointsNodeMaterial & {
        uniforms: {
          uDaysSinceJ2000: { value: number };
          uUseComputePos: { value: number };
        };
      })
    | null = null;
  private swarmPoints: THREE.Sprite | null = null;
  private keplerComputeNode: ReturnType<ReturnType<typeof Fn>> | null = null;
  private swarmCount = 0;
  private computeActive = false;
  private computeDispatches = 0;
  private lastComputedJd = Number.NaN;
  private iconicBodies: IconicSmallBody[] = [];
  private iconicMeshes = new Map<string, THREE.Mesh>();
  private iconicBatchedMesh: THREE.BatchedMesh | null = null;
  private iconicBatchIds = new Map<string, number>();
  private moonletBatchIds = new Map<string, number>();
  private sl9FragBatch: Array<{ instanceId: number; offset: THREE.Vector3; scale: number }> = [];
  private cometTails = new Map<string, CometTailEntry>();
  private binaryMoonlets = new Map<string, BinaryMoonletEntry>();
  private iconicGroup: THREE.Group;
  private lastPropagatedJd = Number.NaN;
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpAntiSun = new THREE.Vector3();
  private readonly tmpLookTarget = new THREE.Vector3();
  private readonly tmpMat4 = new THREE.Matrix4();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpScale = new THREE.Vector3(1, 1, 1);
  private readonly tmpEuler = new THREE.Euler();
  private readonly tmpColor = new THREE.Color();

  constructor(universeGroup: THREE.Group) {
    activeSmallBodiesController = this;
    this.group = new THREE.Group();
    this.group.name = 'SmallBodiesGroup';
    this.group.visible = config.showSmallBodies;
    universeGroup.add(this.group);

    this.iconicGroup = new THREE.Group();
    this.iconicGroup.name = 'IconicSmallBodiesGroup';
    this.group.add(this.iconicGroup);
  }

  public getComputeStats(): SmallBodiesComputeStats {
    return {
      active: this.computeActive,
      asteroidCount: this.swarmCount,
      dispatches: this.computeDispatches,
    };
  }

  public getIconicBodies(): Array<{ info: IconicSmallBody; mesh: THREE.Mesh }> {
    const out: Array<{ info: IconicSmallBody; mesh: THREE.Mesh }> = [];
    for (const info of this.iconicBodies) {
      const mesh = this.iconicMeshes.get(info.id);
      if (mesh) out.push({ info, mesh });
    }
    return out;
  }

  public async focusIconicById(
    id: string,
    camera: THREE.Camera,
    controls: OriginAwareControls
  ): Promise<boolean> {
    this.setVisible(true);
    window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
    if (!this.loaded) {
      await this.load();
    }
    this.lastPropagatedJd = Number.NaN;
    this.update(config.date);

    const mesh = this.iconicMeshes.get(id);
    const info = this.iconicBodies.find((b) => b.id === id);
    if (!mesh || !info) return false;

    const isComet = info.kind.startsWith('c') || info.orbitClass.toLowerCase().includes('comet');
    const isSl9 = id.toLowerCase() === 'sl9';
    const target: FocusableObject = {
      mesh,
      data: {
        name: info.fullname,
        radius: isSl9 ? 0.72 : isComet ? 0.42 : 0.24,
        isExoplanet: true, // Keeps scale = 1 (unaffected by global planetScale) and preserves custom 3D mesh
      } as unknown as FocusableObject['data'],
      type: 'planet',
    };
    focusOnObject(target, camera, controls, 0.34);
    return true;
  }

  public setVisible(visible: boolean): void {
    config.showSmallBodies = visible;
    this.group.visible = visible;
    if (visible && !this.loaded && !this.loading) {
      void this.load();
    }
  }

  public load(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    if (this.loadPromise) return this.loadPromise;
    this.loading = true;
    this.loadPromise = (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}assets/data/small_bodies.json`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as SmallBodiesJson;
        this.buildSwarm(json);
        this.buildIconic(json);
        this.loaded = true;
        this.lastPropagatedJd = Number.NaN;
        this.update(config.date);
      } catch (err) {
        console.warn('[SmallBodies] Failed to load small_bodies.json:', err);
      } finally {
        this.loading = false;
        this.loadPromise = null;
      }
    })();
    return this.loadPromise;
  }

  private buildSwarm(json: SmallBodiesJson): void {
    const groups: Array<{ list: SmallBodyTuple[]; color: [number, number, number] }> = [
      { list: json.mainBelt ?? [], color: [0.68, 0.64, 0.56] }, // Stony Main Belt
      { list: json.jupiterTrojans ?? [], color: [0.85, 0.68, 0.42] }, // Warm Amber Trojans
      { list: json.neos ?? [], color: [0.42, 0.86, 0.96] }, // Crisp Cyan NEOs
    ];

    const total = groups.reduce((acc, g) => acc + g.list.length, 0);
    this.swarmCount = total;
    const J2000_JD = 2451545.0;
    const TWO_PI = Math.PI * 2;

    // All compute storage arrays use 16-byte-aligned vec4 stride for strict WGSL layout safety.
    const aOrb1 = new Float32Array(total * 4);
    const aBasisP4 = new Float32Array(total * 4);
    const aBasisQ4 = new Float32Array(total * 4);
    const computedPosInit = new Float32Array(total * 4);
    const colors = new Float32Array(total * 3);

    let idx = 0;
    for (const g of groups) {
      for (let k = 0; k < g.list.length; k++) {
        const t = g.list[k];
        const aAu = Math.max(0.05, t[0]);
        const e = Math.max(0, Math.min(0.98, t[1]));
        const inc = t[2] * DEG2RAD;
        const om = t[3] * DEG2RAD;
        const w = t[4] * DEG2RAD;
        const maRad = t[5] * DEG2RAD;
        const epJd = t[6];

        const n = Math.sqrt(GM_SUN_AU3_DAY2 / (aAu * aAu * aAu));
        // Shift mean anomaly to J2000 so float32 GPU uniform `uDaysSinceJ2000` stays exact across millennia
        let mJ2000 = (maRad + n * (J2000_JD - epJd)) % TWO_PI;
        if (mJ2000 < 0) mJ2000 += TWO_PI;

        const cosO = Math.cos(om);
        const sinO = Math.sin(om);
        const cosW = Math.cos(w);
        const sinW = Math.sin(w);
        const cosI = Math.cos(inc);
        const sinI = Math.sin(inc);

        const px = cosO * cosW - sinO * sinW * cosI;
        const py = sinO * cosW + cosO * sinW * cosI;
        const pz = sinW * sinI;

        const bScale = Math.sqrt(Math.max(0, 1 - e * e));
        const qx = (-cosO * sinW - sinO * cosW * cosI) * bScale;
        const qy = (-sinO * sinW + cosO * cosW * cosI) * bScale;
        const qz = cosW * sinI * bScale;

        const o4 = idx * 4;
        aOrb1[o4] = aAu * AU_TO_SCENE;
        aOrb1[o4 + 1] = e;
        aOrb1[o4 + 2] = n;
        aOrb1[o4 + 3] = mJ2000;

        // White Rabbit scene frame: X = X_ecl, Y = Z_ecl (North), Z = -Y_ecl
        aBasisP4[o4] = px;
        aBasisP4[o4 + 1] = pz;
        aBasisP4[o4 + 2] = -py;
        aBasisP4[o4 + 3] = 0;

        aBasisQ4[o4] = qx;
        aBasisQ4[o4 + 1] = qz;
        aBasisQ4[o4 + 2] = -qy;
        aBasisQ4[o4 + 3] = 0;

        const o3 = idx * 3;
        // Subtle brightness modulation from absolute magnitude H
        const hMag = t[7] ?? 14;
        const bright = Math.max(0.45, Math.min(1.15, 1.35 - (hMag - 6) * 0.06));
        colors[o3] = g.color[0] * bright;
        colors[o3 + 1] = g.color[1] * bright;
        colors[o3 + 2] = g.color[2] * bright;
        idx++;
      }
    }

    const aOrb1Attr = new StorageInstancedBufferAttribute(aOrb1, 4);
    const aBasisPAttr = new StorageInstancedBufferAttribute(aBasisP4, 4);
    const aBasisQAttr = new StorageInstancedBufferAttribute(aBasisQ4, 4);
    const computedPosAttr = new StorageInstancedBufferAttribute(computedPosInit, 4);
    const aColorAttr = makeInstancedAttr(colors, 3);

    const uDaysSinceJ2000 = uniform(dateToJulianDate(config.date) - J2000_JD);
    const uUseComputePos = uniform(0.0);
    const uOpacity = uniform(0.78);

    // WebGPU Compute Shader: solves 5-step Newton-Raphson Kepler equation ONCE per asteroid when
    // Julian Date advances (0.00 ms when paused) and writes XYZ directly into GPU VRAM!
    const orb1Storage = storage(aOrb1Attr, 'vec4', total).toReadOnly();
    const basisPStorage = storage(aBasisPAttr, 'vec4', total).toReadOnly();
    const basisQStorage = storage(aBasisQAttr, 'vec4', total).toReadOnly();
    const computedPosStorage = storage(computedPosAttr, 'vec4', total);

    this.keplerComputeNode = Fn(() => {
      If(instanceIndex.lessThan(total), () => {
        const orb1 = orb1Storage.element(instanceIndex);
        const bP = basisPStorage.element(instanceIndex).xyz;
        const bQ = basisQStorage.element(instanceIndex).xyz;

        const aScene = orb1.x;
        const e = orb1.y;
        const n = orb1.z;
        const m0 = orb1.w;

        const Mraw = mod(m0.add(n.mul(uDaysSinceJ2000)), 6.28318530718);
        const M = Mraw.greaterThan(3.14159265359).select(Mraw.sub(6.28318530718), Mraw);

        const E = M.add(e.mul(sin(M))).toVar();
        Loop(5, () => {
          const f = E.sub(e.mul(sin(E))).sub(M);
          const df = max(float(1.0).sub(e.mul(cos(E))), 1e-4);
          E.subAssign(f.div(df));
        });

        const pos = bP.mul(cos(E).sub(e)).add(bQ.mul(sin(E))).mul(aScene);
        computedPosStorage.element(instanceIndex).assign(vec4(pos, 1.0));
      });
    })().compute(total);

    const computedPosNode = instancedBufferAttribute<'vec4'>(computedPosAttr);
    const orb1Node = instancedBufferAttribute<'vec4'>(aOrb1Attr);
    const basisPNode = instancedBufferAttribute<'vec4'>(aBasisPAttr).xyz;
    const basisQNode = instancedBufferAttribute<'vec4'>(aBasisQAttr).xyz;
    const colorNodeAttr = instancedBufferAttribute<'vec3'>(aColorAttr);

    // On WebGPU (uUseComputePos == 1), vertex shader performs a single O(1) VRAM fetch;
    // on WebGL2 fallback (uUseComputePos == 0), seamlessly evaluates Kepler in vertex stage.
    const swarmPositionNode = Fn(() => {
      const outPos = vec3(0.0, 0.0, 0.0).toVar();
      If(uUseComputePos.greaterThan(0.5), () => {
        outPos.assign(computedPosNode.xyz);
      }).Else(() => {
        const aScene = orb1Node.x;
        const e = orb1Node.y;
        const n = orb1Node.z;
        const m0 = orb1Node.w;

        const Mraw = mod(m0.add(n.mul(uDaysSinceJ2000)), 6.28318530718);
        const M = Mraw.greaterThan(3.14159265359).select(Mraw.sub(6.28318530718), Mraw);

        const E = M.add(e.mul(sin(M))).toVar();
        Loop(5, () => {
          const f = E.sub(e.mul(sin(E))).sub(M);
          const df = max(float(1.0).sub(e.mul(cos(E))), 1e-4);
          E.subAssign(f.div(df));
        });

        outPos.assign(basisPNode.mul(cos(E).sub(e)).add(basisQNode.mul(sin(E))).mul(aScene));
      });
      return outPos;
    })();

    const swarmMat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    }) as PointsNodeMaterial & {
      uniforms: {
        uDaysSinceJ2000: { value: number };
        uUseComputePos: { value: number };
      };
    };
    swarmMat.positionNode = swarmPositionNode;
    swarmMat.sizeNode = float(2.1);
    swarmMat.colorNode = Fn(() => {
      const p = uv().mul(2.0).sub(1.0);
      const r2 = dot(p, p);
      If(r2.greaterThan(1.0), () => {
        Discard();
      });
      const soft = float(1.0).sub(r2.mul(0.65));
      return vec4(colorNodeAttr, uOpacity.mul(soft));
    })();
    swarmMat.uniforms = {
      uDaysSinceJ2000: uDaysSinceJ2000 as unknown as { value: number },
      uUseComputePos: uUseComputePos as unknown as { value: number },
    };

    this.computeActive = false;
    this.computeDispatches = 0;
    this.lastComputedJd = Number.NaN;
    this.swarmMat = swarmMat;
    this.swarmPoints = createInstancedPointsSprite(swarmMat, total, 'SmallBodiesKeplerSwarm');
    this.group.add(this.swarmPoints);
  }

  private buildIconic(json: SmallBodiesJson): void {
    const merged: Record<string, Omit<IconicSmallBody, 'id'>> = {
      ...(json.iconic ?? {}),
      ...EXTRA_ICONIC_BODIES,
    };
    const entries = Object.entries(merged);

    // Stage 1: Build all unique procedural sculpted geometries and calculate exact BatchedMesh capacity
    // so ALL ~28 heterogeneous 3D asteroids, comets, binary moonlets & SL9 fragments render in 1 single draw call!
    interface StagedBody {
      id: string;
      lowerId: string;
      info: IconicSmallBody;
      isComet: boolean;
      isInterstellar: boolean;
      orbitColorHex: number;
      rockColorHex: number;
      baseRadius: number;
      geo: THREE.BufferGeometry;
      moonGeo?: THREE.BufferGeometry;
    }

    const staged: StagedBody[] = [];
    let totalVertices = 0;
    let totalInstances = 0;
    let hasSl9 = false;
    let sl9FragGeo: THREE.BufferGeometry | null = null;

    for (const [id, raw] of entries) {
      const info: IconicSmallBody = { id, ...raw };
      this.iconicBodies.push(info);

      const lowerId = id.toLowerCase();
      const isComet = info.kind.startsWith('c') || info.orbitClass.toLowerCase().includes('comet');
      const isInterstellar = info.elements.e > 1.0;
      const isMetallic = lowerId.includes('psyche');
      const isDarkCarbon =
        lowerId.includes('bennu') || lowerId.includes('ryugu') || lowerId.includes('67p');

      const orbitColorHex = isInterstellar ? 0xff70d9 : isComet ? 0x62e8ff : 0xffc65c;
      const rockColorHex = isMetallic
        ? 0xb8bcc4
        : isDarkCarbon
          ? 0x605d5a
          : lowerId.includes('oumuamua')
            ? 0xb85842
            : isComet
              ? 0xaad4e6
              : 0xb9a890;

      const baseRadius = isComet ? 0.16 : 0.17;
      const geo = buildIconicShapeGeometry(id, baseRadius);
      totalVertices += geo.attributes.position.count;
      totalInstances += 1;

      let moonGeo: THREE.BufferGeometry | undefined;
      if (lowerId === 'didymos' || lowerId === 'ida') {
        const moonRadius = lowerId === 'didymos' ? baseRadius * 0.28 : baseRadius * 0.18;
        moonGeo = buildIconicShapeGeometry(`${id}_moon`, moonRadius);
        totalVertices += moonGeo.attributes.position.count;
        totalInstances += 1;
      }

      if (lowerId === 'sl9') {
        hasSl9 = true;
        sl9FragGeo = new THREE.IcosahedronGeometry(baseRadius * 0.48, 2);
        totalVertices += sl9FragGeo.attributes.position.count;
        totalInstances += 10; // 10 luminous pearl-necklace fragments
      }

      staged.push({
        id,
        lowerId,
        info,
        isComet,
        isInterstellar,
        orbitColorHex,
        rockColorHex,
        baseRadius,
        geo,
        moonGeo,
      });
    }

    // Stage 2: Create ONE WebGL2 Multi-Draw THREE.BatchedMesh for all 28 heterogeneous 3D small bodies!
    const sharedBatchMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, // Tinted per-instance via BatchedMesh.setColorAt()
      roughness: 0.84,
      metalness: 0.14,
      emissive: 0x202630,
      emissiveIntensity: 0.36,
    });
    const batchedMesh = new THREE.BatchedMesh(
      Math.max(totalInstances, 1),
      Math.max(totalVertices, 3),
      0,
      sharedBatchMat
    );
    batchedMesh.name = 'IconicSmallBodiesBatchedMesh';
    batchedMesh.frustumCulled = false; // Individual instances are culled per-object by BatchedMesh
    batchedMesh.perObjectFrustumCulled = true;
    batchedMesh.sortObjects = false; // All opaque rocks -> skip per-frame JS sort
    this.iconicBatchedMesh = batchedMesh;
    this.iconicGroup.add(batchedMesh);

    const sl9FragGeoId = hasSl9 && sl9FragGeo ? batchedMesh.addGeometry(sl9FragGeo) : -1;
    sl9FragGeo?.dispose();

    // Stage 3: Register geometries/instances + lightweight anchor nodes for focus/tails/orbits
    for (const item of staged) {
      const { id, lowerId, info, isComet, isInterstellar, orbitColorHex, rockColorHex, baseRadius, geo, moonGeo } = item;

      const geoId = batchedMesh.addGeometry(geo);
      const instanceId = batchedMesh.addInstance(geoId);
      this.tmpColor.setHex(rockColorHex);
      batchedMesh.setColorAt(instanceId, this.tmpColor);
      this.iconicBatchIds.set(id, instanceId);
      geo.dispose();

      // Lightweight zero-draw anchor Mesh for focusOnObject(), camera tracking, and SL9 coma sprites
      const mesh = new THREE.Mesh();
      mesh.name = `SmallBody_${id}`;
      mesh.userData = { smallBody: info, preserveCustomShape: true, batchedInstanceId: instanceId };
      this.iconicGroup.add(mesh);
      this.iconicMeshes.set(id, mesh);

      // Attach orbiting binary moonlets for Didymos (Dimorphos) & Ida (Dactyl) inside the same BatchedMesh
      if (moonGeo && (lowerId === 'didymos' || lowerId === 'ida')) {
        const moonGeoId = batchedMesh.addGeometry(moonGeo);
        const moonInstId = batchedMesh.addInstance(moonGeoId);
        this.tmpColor.setHex(0xcfc2ae);
        batchedMesh.setColorAt(moonInstId, this.tmpColor);
        this.moonletBatchIds.set(id, moonInstId);
        moonGeo.dispose();

        const moonAnchor = new THREE.Mesh();
        moonAnchor.name = lowerId === 'didymos' ? 'Dimorphos' : 'Dactyl';
        this.iconicGroup.add(moonAnchor);
        this.binaryMoonlets.set(id, {
          mesh: moonAnchor,
          orbitRadius: lowerId === 'didymos' ? baseRadius * 3.4 : baseRadius * 4.8,
          periodDays: lowerId === 'didymos' ? 0.4967 : 1.54,
        });
      }

      // Pearl-necklace fragment train for historic Comet Shoemaker-Levy 9 (10 BatchedMesh pearls + coma halos)
      if (lowerId === 'sl9' && sl9FragGeoId >= 0) {
        const comaTex = getComaSpriteTexture();
        const comaMat = new THREE.SpriteMaterial({
          map: comaTex,
          color: 0x7be6ff,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        this.tmpColor.setHex(0xe6f8ff);
        for (let f = -5; f <= 5; f++) {
          if (f === 0) continue;
          const sz = 1.0 - Math.abs(f) * 0.08;
          const fx = f * baseRadius * 2.15;
          const fy = f * baseRadius * 0.22;
          const fz = f * baseRadius * 0.52 + f * f * baseRadius * 0.04;
          const fragInstId = batchedMesh.addInstance(sl9FragGeoId);
          batchedMesh.setColorAt(fragInstId, this.tmpColor);
          this.sl9FragBatch.push({
            instanceId: fragInstId,
            offset: new THREE.Vector3(fx, fy, fz),
            scale: sz,
          });
          const puff = new THREE.Sprite(comaMat);
          puff.scale.setScalar(baseRadius * 3.8 * sz);
          puff.position.set(fx, fy, fz);
          mesh.add(puff);
        }
      }

      // Attach dynamic sun-opposed dual comet tails (blue ion tail + curved warm dust tail + coma)
      if (isComet) {
        const tailEntry = createCometTailVisuals(baseRadius);
        this.iconicGroup.add(tailEntry.group);
        this.cometTails.set(id, tailEntry);
      }

      // Build crisp 3D orbit curve (elliptical loop or hyperbolic pass arc)
      const pts: THREE.Vector3[] = [];
      const el = info.elements;
      if (el.e < 0.9999 && el.a > 0) {
        const periodDays = el.per ?? 365.25 * Math.pow(el.a, 1.5);
        const steps = el.e > 0.9 ? 240 : 160;
        for (let s = 0; s <= steps; s++) {
          const jd = info.epochJd + (s / steps) * periodDays;
          const p = new THREE.Vector3();
          if (propagateKeplerToScene(el.a, el.e, el.i, el.om, el.w, el.ma, info.epochJd, jd, p)) {
            pts.push(p);
          }
        }
      } else if (el.e > 1.0001 && el.a < 0) {
        const tp = el.tp ?? info.epochJd;
        const steps = 140;
        for (let s = -steps / 2; s <= steps / 2; s++) {
          const jd = tp + s * 35; // +- ~6.7 years around perihelion
          const p = new THREE.Vector3();
          if (propagateKeplerToScene(el.a, el.e, el.i, el.om, el.w, el.ma, info.epochJd, jd, p, tp)) {
            pts.push(p);
          }
        }
      }

      if (pts.length > 2) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const lineMat = new THREE.LineBasicMaterial({
          color: orbitColorHex,
          transparent: true,
          opacity: isInterstellar ? 0.55 : 0.34,
          depthWrite: false,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        line.frustumCulled = false;
        this.iconicGroup.add(line);
      }
    }
  }

  public update(date: Date, renderer?: AppRenderer | null): void {
    if (!this.group.visible) return;
    if (!this.loaded) {
      if (!this.loading) void this.load();
      return;
    }

    const jd = dateToJulianDate(date);
    if (this.swarmMat) {
      this.swarmMat.uniforms.uDaysSinceJ2000.value = jd - 2451545.0;

      // WebGPU Compute Shader path: propagate all 9,000+ asteroids once per JD change (0.00 ms when paused)
      const canCompute = Boolean(
        renderer &&
          this.keplerComputeNode &&
          isWebGPUBackendActive(renderer) &&
          typeof (renderer as { compute?: unknown }).compute === 'function'
      );
      if (canCompute && renderer && this.keplerComputeNode) {
        const jdChanged =
          !Number.isFinite(this.lastComputedJd) || Math.abs(jd - this.lastComputedJd) > 1e-4;
        if (this.computeDispatches === 0 || jdChanged) {
          renderer.compute(this.keplerComputeNode as unknown as Parameters<AppRenderer['compute']>[0]);
          this.lastComputedJd = jd;
          this.computeDispatches++;
          this.computeActive = true;
          this.swarmMat.uniforms.uUseComputePos.value = 1.0;
        }
      } else if (!this.computeActive) {
        this.swarmMat.uniforms.uUseComputePos.value = 0.0;
      }
    }

    // Throttle iconic 3D mesh re-propagation to > 0.02 days (~29 min) so 1x real-time is near-zero CPU
    if (Number.isFinite(this.lastPropagatedJd) && Math.abs(jd - this.lastPropagatedJd) < 0.02) {
      return;
    }
    this.lastPropagatedJd = jd;

    for (const info of this.iconicBodies) {
      const mesh = this.iconicMeshes.get(info.id);
      if (!mesh) continue;
      const el = info.elements;
      if (
        propagateKeplerToScene(
          el.a,
          el.e,
          el.i,
          el.om,
          el.w,
          el.ma,
          info.epochJd,
          jd,
          this.tmpPos,
          el.tp
        )
      ) {
        mesh.position.copy(this.tmpPos);
        // Gentle physical spin of 3D sculpted small bodies
        mesh.rotation.y = (jd * 3.1) % (Math.PI * 2);
        mesh.rotation.x = (jd * 0.7) % (Math.PI * 2);
        mesh.updateMatrix();

        // Sync BatchedMesh multi-draw instance matrix (0 allocations)
        const batchId = this.iconicBatchIds.get(info.id);
        if (this.iconicBatchedMesh && batchId !== undefined) {
          this.iconicBatchedMesh.setMatrixAt(batchId, mesh.matrix);
        }

        // Sync Shoemaker-Levy 9 pearl-necklace fragments in the same BatchedMesh
        if (info.id.toLowerCase() === 'sl9' && this.iconicBatchedMesh && this.sl9FragBatch.length > 0) {
          for (let f = 0; f < this.sl9FragBatch.length; f++) {
            const frag = this.sl9FragBatch[f];
            this.tmpScale.setScalar(frag.scale);
            this.tmpMat4.compose(frag.offset, this.tmpQuat.identity(), this.tmpScale);
            this.tmpMat4.premultiply(mesh.matrix);
            this.iconicBatchedMesh.setMatrixAt(frag.instanceId, this.tmpMat4);
          }
        }

        // Update binary moonlet orbit (Dimorphos around Didymos, Dactyl around Ida)
        const moonlet = this.binaryMoonlets.get(info.id);
        if (moonlet) {
          const ang = ((jd - info.epochJd) / moonlet.periodDays) * Math.PI * 2;
          moonlet.mesh.position.set(
            this.tmpPos.x + Math.cos(ang) * moonlet.orbitRadius,
            this.tmpPos.y + Math.sin(ang * 0.5) * moonlet.orbitRadius * 0.12,
            this.tmpPos.z + Math.sin(ang) * moonlet.orbitRadius
          );
          moonlet.mesh.rotation.y = -ang;
          moonlet.mesh.updateMatrix();
          const moonBatchId = this.moonletBatchIds.get(info.id);
          if (this.iconicBatchedMesh && moonBatchId !== undefined) {
            this.tmpEuler.set(0, -ang, 0);
            this.tmpQuat.setFromEuler(this.tmpEuler);
            this.tmpScale.set(1, 1, 1);
            this.tmpMat4.compose(moonlet.mesh.position, this.tmpQuat, this.tmpScale);
            this.iconicBatchedMesh.setMatrixAt(moonBatchId, this.tmpMat4);
          }
        }

        // Orient & scale dynamic sun-opposed comet tails (always point directly away from Sun!)
        const tail = this.cometTails.get(info.id);
        if (tail) {
          const distScene = this.tmpPos.length();
          const distAu = Math.max(0.15, distScene / AU_TO_SCENE);
          // Outgassing activity rises dramatically inside ~5 AU
          const activity = Math.max(0.15, Math.min(2.8, 3.2 / Math.pow(distAu, 1.15)));
          tail.group.position.copy(this.tmpPos);
          if (distScene > 1e-4) {
            this.tmpAntiSun.copy(this.tmpPos).divideScalar(distScene);
            this.tmpLookTarget.copy(this.tmpPos).add(this.tmpAntiSun);
            tail.group.lookAt(this.tmpLookTarget);
          }
          tail.group.scale.set(
            Math.max(0.5, activity * 0.75),
            Math.max(0.5, activity * 0.75),
            Math.max(0.35, activity * 1.4)
          );
          tail.ionMat.uniforms.uOpacity.value = Math.min(0.85, 0.25 + activity * 0.35);
          tail.dustMat.uniforms.uOpacity.value = Math.min(0.75, 0.18 + activity * 0.28);
          tail.comaMat.opacity = Math.min(0.95, 0.35 + activity * 0.35);
        }
      }
    }
  }
}
