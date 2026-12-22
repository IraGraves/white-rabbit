/**
 * @file farahEasterEgg.ts
 * @description Secret 3D Cosmic Nebula Heart -> 3D Stardust Cat Morph Easter Egg.
 *
 * Triggers silently (no text, no HUD clutter):
 *  - Typing `farah` on the keyboard (when no input/textarea is focused)
 *  - Opening the secret link `#farah` (e.g. https://whiterabbit.vision/#farah)
 *
 * Sequence (~23.5 seconds total):
 *  1. 0.0 - 2.4s:  ~3,860 stars swirl in from space into a volumetric 3D Taubin Heart
 *  2. 2.4 - 8.2s:  3D Heart glows & beats gently (lub-dub) with a subtle 3D sway
 *  3. 8.2 - 11.4s: Every single star seamlessly morphs in 3D into a sitting Cosmic Cat
 *                  (pointed ears, luminous eyes, delicate whiskers, cute paws, curving tail)
 *  4. 11.4 - 19.6s: 3D Cat shimmers in space with a gently swaying tail tip & 3D sway
 *  5. 19.6 - 23.5s: Particles drift gently back into stardust and dispose cleanly (0 VRAM)
 */
import * as THREE from 'three';
import { PointsNodeMaterial } from 'three/webgpu';
import {
  clamp,
  cos,
  dot,
  exp,
  float,
  Fn,
  fract,
  If,
  instancedBufferAttribute,
  max,
  mix,
  modelViewMatrix,
  pow,
  sin,
  smoothstep,
  sqrt,
  uniform,
  uv,
  varying,
  vec3,
  vec4,
  Discard,
} from 'three/tsl';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';

const SECRET_WORD = 'farah';
const FORM_DURATION_SEC = 2.4;
const MORPH_START_SEC = 8.0;
const MORPH_DURATION_SEC = 3.1;
const FADE_START_SEC = 19.6;
const TOTAL_DURATION_SEC = 23.5;

interface FarahNodeMat extends PointsNodeMaterial {
  uniforms: {
    uTime: { value: number };
    uForm: { value: number };
    uMorph: { value: number };
    uDissolve: { value: number };
    uBeat: { value: number };
    uPixelRatio: { value: number };
  };
}

function taubinHeartF(x: number, y: number, z: number): number {
  const a = x * x + 2.25 * z * z + y * y - 1.0;
  return a * a * a - x * x * y * y * y - 0.1125 * z * z * y * y * y;
}

interface CatParticleTarget {
  x: number;
  y: number;
  z: number;
  col: THREE.Color;
  size: number;
  part: number; // 0 = body/head/ears, 1 = face/eyes/nose/whiskers, 2 = tail, 3 = aura
}

/**
 * Generates an iconic, unmistakable 3D sitting Cosmic Cat composed of glowing stars:
 *  - Sculpted sitting pear-shaped body + two cute front paws
 *  - Rounded feline head with crisp triangular pointed ears + inner ear blush
 *  - Luminous emerald-gold almond eyes, tiny rose heart nose, gentle ':3' smile & 6 delicate whiskers
 *  - Long graceful S-curved raised tail extending to the right (animated sway in shader)
 *  - Soft golden-lilac stardust aura
 */
function buildCatTargets(count: number, rand: () => number): CatParticleTarget[] {
  const targets: CatParticleTarget[] = [];

  const furBright = new THREE.Color('#fff4fb'); // moonlight starlight white
  const furBlush = new THREE.Color('#ffd0e8');  // soft rose-pearl
  const furChampagne = new THREE.Color('#ffe4b8'); // warm champagne gold
  const furLavender = new THREE.Color('#d8b8ff');  // cosmic lilac highlight
  const earInner = new THREE.Color('#ff82b8');     // cute rose inner ear
  const eyeGlow = new THREE.Color('#66ffcf');      // luminous emerald-aqua cat eye
  const eyeGold = new THREE.Color('#ffe87a');      // warm amber glint
  const noseRose = new THREE.Color('#ff6ea8');     // tiny pink nose
  const whiskerCol = new THREE.Color('#e8f6ff');   // delicate starlight whiskers

  const pickFurCol = (): THREE.Color => {
    const r = rand();
    if (r < 0.36) return furBright;
    if (r < 0.64) return furBlush;
    if (r < 0.86) return furChampagne;
    return furLavender;
  };

  const add = (x: number, y: number, z: number, col: THREE.Color, size: number, part: number) => {
    targets.push({ x, y, z, col, size, part });
  };

  // Sample points on an ellipsoid shell (with optional slight interior fill)
  const addEllipsoid = (
    n: number,
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    taperY: number = 0, // narrows top when > 0
    clipBottomY: number = -99
  ) => {
    for (let i = 0; i < n; i++) {
      const u = rand() * Math.PI * 2;
      const cosP = 2 * rand() - 1;
      const sinP = Math.sqrt(Math.max(0, 1 - cosP * cosP));
      const shell = rand() < 0.84 ? 0.96 + rand() * 0.05 : 0.55 + rand() * 0.4;
      const ny = cosP;
      const taper = 1.0 - taperY * Math.max(0, ny);
      const x = cx + sinP * Math.cos(u) * rx * taper * shell;
      let y = cy + ny * ry * shell;
      if (y < clipBottomY) y = clipBottomY + rand() * 0.04;
      const z = cz + sinP * Math.sin(u) * rz * taper * shell;
      // Emphasize front-facing silhouette rim slightly
      const isRim = Math.abs(Math.sin(u)) < 0.28;
      add(x, y, z, pickFurCol(), isRim ? 0.14 + rand() * 0.10 : 0.09 + rand() * 0.10, 0);
    }
  };

  // Sample a crisp 3D triangular cat ear (hollow triangular pyramid + bright edge outline)
  const addEar = (side: -1 | 1, n: number) => {
    const baseIn = new THREE.Vector3(side * 0.15, 0.84, 0.08);
    const baseOut = new THREE.Vector3(side * 0.50, 0.66, 0.04);
    const baseBack = new THREE.Vector3(side * 0.30, 0.72, -0.22);
    const tip = new THREE.Vector3(side * 0.45, 1.36, 0.10);

    // Bright edge outline along front two ridges for unmistakable pointed ears
    const edgeCount = Math.floor(n * 0.36);
    for (let i = 0; i < edgeCount; i++) {
      const t = i / Math.max(1, edgeCount - 1);
      const onOuter = i % 2 === 0;
      const p = new THREE.Vector3().lerpVectors(onOuter ? baseOut : baseIn, tip, t);
      p.x += (rand() - 0.5) * 0.025;
      p.z += (rand() - 0.5) * 0.03;
      add(p.x, p.y, p.z, furBright, 0.15 + rand() * 0.08, 0);
    }

    // Triangular front + back ear faces
    const faceCount = n - edgeCount;
    for (let i = 0; i < faceCount; i++) {
      let a = rand();
      let b = rand();
      if (a + b > 1) {
        a = 1 - a;
        b = 1 - b;
      }
      const c = 1 - a - b;
      const frontFace = rand() < 0.62;
      const p = new THREE.Vector3();
      if (frontFace) {
        p.addScaledVector(baseIn, a).addScaledVector(baseOut, b).addScaledVector(tip, c);
        p.z += 0.02;
        // Cute soft pink inner ear triangle
        const isInner = a > 0.16 && b > 0.16 && c > 0.14 && c < 0.76;
        add(p.x, p.y, p.z, isInner ? earInner : pickFurCol(), isInner ? 0.12 + rand() * 0.08 : 0.10 + rand() * 0.09, 0);
      } else {
        const v2 = rand() < 0.5 ? baseIn : baseOut;
        p.addScaledVector(baseBack, a).addScaledVector(v2, b).addScaledVector(tip, c);
        add(p.x, p.y, p.z, pickFurCol(), 0.09 + rand() * 0.08, 0);
      }
    }
  };

  // 1) Head (slightly wider than tall — classic cute feline proportions)
  addEllipsoid(820, 0.0, 0.46, 0.08, 0.56, 0.48, 0.45, 0.06);

  // Crisp glowing head silhouette rim (z ≈ 0.08 plane)
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    const rx = Math.cos(a) * 0.56;
    const ry = 0.46 + Math.sin(a) * 0.48;
    add(rx, ry, 0.08 + (rand() - 0.5) * 0.10, furBright, 0.14 + rand() * 0.07, 0);
  }

  // 2) Pointed Ears (left & right)
  addEar(-1, 220);
  addEar(1, 220);

  // 3) Sitting pear-shaped body (gracefully tapering up to the neck)
  addEllipsoid(980, 0.0, -0.58, -0.04, 0.64, 0.78, 0.48, 0.34, -1.28);

  // Crisp body contour rim
  for (let i = 0; i < 160; i++) {
    const t = i / 160;
    const ang = -Math.PI * 0.85 + t * Math.PI * 1.7;
    const ny = Math.sin(ang);
    const taper = 1.0 - 0.34 * Math.max(0, ny);
    const bx = Math.cos(ang) * 0.64 * taper;
    const by = Math.max(-1.28, -0.58 + ny * 0.78);
    add(bx, by, -0.02 + (rand() - 0.5) * 0.12, furBlush, 0.14 + rand() * 0.07, 0);
  }

  // 4) Two cute front paws resting together at bottom front
  addEllipsoid(95, -0.21, -1.22, 0.34, 0.17, 0.11, 0.21);
  addEllipsoid(95, 0.21, -1.22, 0.34, 0.17, 0.11, 0.21);

  // 5) Expressive Feline Face: glowing almond eyes, tiny rose nose, ':3' mouth & 6 whiskers
  for (const side of [-1, 1] as const) {
    // Almond eye outline + bright starlight glint
    const ex = side * 0.21;
    const ey = 0.50;
    const ez = 0.50;
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      const lx = Math.cos(a) * 0.11;
      const ly = Math.sin(a) * 0.068 * (0.85 + 0.15 * Math.cos(a));
      // Slight elegant upward outer tilt
      const tilt = side * 0.18;
      const rx = lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const ry = lx * Math.sin(tilt) + ly * Math.cos(tilt);
      const col = i % 3 === 0 ? eyeGold : eyeGlow;
      add(ex + rx, ey + ry, ez - Math.abs(lx) * 0.22, col, 0.15 + rand() * 0.06, 1);
    }
    // Starlight catchlight sparkle inside each eye
    for (let i = 0; i < 8; i++) {
      add(ex - side * 0.025 + (rand() - 0.5) * 0.02, ey + 0.018 + (rand() - 0.5) * 0.02, ez + 0.03, furBright, 0.20, 1);
    }

    // 3 delicate curved whiskers per cheek
    for (let w = 0; w < 3; w++) {
      const yOff = (w - 1) * 0.065;
      const slope = (w - 1) * 0.075 - 0.02;
      for (let s = 0; s < 14; s++) {
        const frac = (s + 1) / 14;
        const wx = side * (0.28 + frac * 0.56);
        const wy = 0.33 + yOff + slope * frac - 0.04 * frac * frac;
        const wz = 0.44 - frac * 0.16;
        add(wx, wy, wz, whiskerCol, 0.085 + (1 - frac) * 0.04, 1);
      }
    }
  }

  // Tiny pink triangle nose + gentle ':3' smile
  for (let i = 0; i < 22; i++) {
    const nx = (rand() - 0.5) * 0.09;
    const ny = 0.35 + (rand() - 0.5) * 0.055;
    add(nx, ny, 0.55, noseRose, 0.13, 1);
  }
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const ang = Math.PI + t * Math.PI;
      const mx = side * (0.055 + Math.cos(ang) * 0.055);
      const my = 0.275 + Math.sin(ang) * 0.042;
      add(mx, my, 0.535, furBlush, 0.10, 1);
    }
  }

  // 6) Graceful high-curling 3D S-curve tail (iconic cat silhouette!)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, -1.16, -0.20),
    new THREE.Vector3(0.86, -1.14, -0.14),
    new THREE.Vector3(1.18, -0.72, 0.02),
    new THREE.Vector3(1.14, -0.10, 0.10),
    new THREE.Vector3(1.30, 0.36, 0.06),
    new THREE.Vector3(1.06, 0.58, 0.04),
  ]);
  const TAIL_COUNT = 360;
  for (let i = 0; i < TAIL_COUNT; i++) {
    const t = i / (TAIL_COUNT - 1);
    const center = tailCurve.getPoint(t);
    const tubeR = 0.095 * (1.0 - t * 0.42);
    const ang = rand() * Math.PI * 2;
    const rad = tubeR * (0.65 + rand() * 0.4);
    const tx = center.x + Math.cos(ang) * rad;
    const ty = center.y + Math.sin(ang) * rad * 0.8;
    const tz = center.z + Math.sin(ang) * rad;
    const col = t > 0.78 ? furBright : pickFurCol();
    add(tx, ty, tz, col, 0.11 + rand() * 0.09, 2);
  }

  // 7) Fill any remaining particles as a dreamy golden-rose stardust halo around the cat
  while (targets.length < count) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = 1.48 + rand() * 0.95;
    add(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) * 0.95 - 0.1,
      r * Math.sin(phi) * Math.sin(theta) * 0.75,
      rand() < 0.55 ? furChampagne : furBlush,
      0.075 + rand() * 0.09,
      3
    );
  }

  // Trim if slightly over, and shuffle deterministically so heart->cat morph looks like an organic star swarm
  if (targets.length > count) targets.length = count;
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = targets[i];
    targets[i] = targets[j];
    targets[j] = tmp;
  }

  return targets;
}

function buildHeartToCatPoints(): {
  points: THREE.Sprite;
  geometry: THREE.BufferGeometry;
  material: FarahNodeMat;
} {
  const RIM_COUNT = 720;
  const SURFACE_COUNT = 2100;
  const NEBULA_COUNT = 560;
  const AURA_COUNT = 480;
  const total = RIM_COUNT + SURFACE_COUNT + NEBULA_COUNT + AURA_COUNT;

  const positions = new Float32Array(total * 3);
  const startPositions = new Float32Array(total * 3);
  const catPositions = new Float32Array(total * 3);
  const scatterDirs = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const catColors = new Float32Array(total * 3);
  const sizes = new Float32Array(total);
  const catSizes = new Float32Array(total);
  const phases = new Float32Array(total);
  const kinds = new Float32Array(total);
  const catParts = new Float32Array(total);

  const palette = [
    new THREE.Color('#ff4588'), // vibrant rose ruby
    new THREE.Color('#ff7bb2'), // luminous blossom pink
    new THREE.Color('#ffb8d6'), // soft pearl pink
    new THREE.Color('#ffe0a3'), // warm starlight gold
    new THREE.Color('#ffffff'), // diamond starlight
  ];
  const nebulaPalette = [
    new THREE.Color('#e9266d'),
    new THREE.Color('#ff5c99'),
    new THREE.Color('#ff9d76'),
  ];

  // Deterministic PRNG for consistent balanced distribution
  let seed = 20260214;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  let idx = 0;
  const HEART_SCALE = 1.38;

  const pushHeartParticle = (
    tx: number,
    ty: number,
    tz: number,
    col: THREE.Color,
    size: number,
    kind: number
  ) => {
    const i3 = idx * 3;
    positions[i3] = tx * HEART_SCALE;
    positions[i3 + 1] = ty * HEART_SCALE;
    positions[i3 + 2] = tz * HEART_SCALE;

    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const rStart = 4.2 + rand() * 5.2;
    startPositions[i3] = rStart * Math.sin(phi) * Math.cos(theta);
    startPositions[i3 + 1] = rStart * Math.cos(phi);
    startPositions[i3 + 2] = rStart * Math.sin(phi) * Math.sin(theta);

    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;
    sizes[idx] = size;
    phases[idx] = rand();
    kinds[idx] = kind;
    idx++;
  };

  // 0) Luminous rim ribbon solved directly onto the exact z=0 Taubin silhouette
  for (let i = 0; i < RIM_COUNT; i++) {
    const theta = (i / RIM_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.015;
    const dx = Math.cos(theta);
    const dy = Math.sin(theta);
    let lo = 0.05;
    let hi = 1.65;
    for (let b = 0; b < 12; b++) {
      const mid = 0.5 * (lo + hi);
      if (taubinHeartF(dx * mid, dy * mid, 0) <= 0) lo = mid;
      else hi = mid;
    }
    const rx = dx * lo;
    const ry = dy * lo;
    const rz = (rand() - 0.5) * 0.16;
    const pick = rand();
    const col = pick < 0.42 ? palette[1] : pick < 0.72 ? palette[2] : pick < 0.88 ? palette[3] : palette[4];
    const size = pick > 0.85 ? 0.24 + rand() * 0.14 : 0.11 + rand() * 0.11;
    pushHeartParticle(rx, ry, rz, col, size, 0);
  }

  // 1) Crisp 3D Taubin Heart shell stars
  let surfaceAdded = 0;
  let guard = 0;
  while (surfaceAdded < SURFACE_COUNT && guard < 120000) {
    guard++;
    const x = (rand() * 2 - 1) * 1.35;
    const y = (rand() * 2 - 1) * 1.35 + 0.1;
    const z = (rand() * 2 - 1) * 0.92;
    if (taubinHeartF(x, y, z) <= 0) {
      let lo = 1.0;
      let hi = 1.55;
      if (taubinHeartF(x * hi, y * hi, z * hi) > 0) {
        for (let b = 0; b < 7; b++) {
          const mid = 0.5 * (lo + hi);
          if (taubinHeartF(x * mid, y * mid, z * mid) <= 0) lo = mid;
          else hi = mid;
        }
      }
      const radialJitter = rand() < 0.84 ? 0.97 + rand() * 0.045 : 0.72 + rand() * 0.26;
      const pick = rand();
      const col =
        pick < 0.34
          ? palette[0]
          : pick < 0.64
            ? palette[1]
            : pick < 0.82
              ? palette[2]
              : pick < 0.93
                ? palette[3]
                : palette[4];
      const size = pick > 0.92 ? 0.22 + rand() * 0.16 : 0.09 + rand() * 0.13;
      pushHeartParticle(x * lo * radialJitter, y * lo * radialJitter, z * lo * radialJitter, col, size, 0);
      surfaceAdded++;
    }
  }

  // 2) Soft inner volumetric nebula clouds
  let nebAdded = 0;
  guard = 0;
  while (nebAdded < NEBULA_COUNT && guard < 40000) {
    guard++;
    const x = (rand() * 2 - 1) * 1.25;
    const y = (rand() * 2 - 1) * 1.25 + 0.1;
    const z = (rand() * 2 - 1) * 0.85;
    if (taubinHeartF(x, y, z) <= -0.02) {
      const col = nebulaPalette[Math.floor(rand() * nebulaPalette.length)];
      pushHeartParticle(x * 0.92, y * 0.92, z * 0.92, col, 0.42 + rand() * 0.45, 1);
      nebAdded++;
    }
  }

  // 3) Delicate golden-rose orbiting stardust halo
  let auraAdded = 0;
  while (auraAdded < AURA_COUNT && idx < total) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = 1.32 + rand() * 0.95;
    const col = rand() < 0.55 ? palette[3] : palette[2];
    pushHeartParticle(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) * 0.92 + 0.08,
      r * Math.sin(phi) * Math.sin(theta) * 0.85,
      col,
      0.07 + rand() * 0.1,
      2
    );
    auraAdded++;
  }

  // 4) Build matching 3D Cosmic Cat targets for all `idx` particles
  const CAT_SCALE = 1.28;
  const catTargets = buildCatTargets(idx, rand);
  for (let i = 0; i < idx; i++) {
    const ct = catTargets[i];
    const i3 = i * 3;
    catPositions[i3] = ct.x * CAT_SCALE;
    catPositions[i3 + 1] = ct.y * CAT_SCALE;
    catPositions[i3 + 2] = ct.z * CAT_SCALE;
    catColors[i3] = ct.col.r;
    catColors[i3 + 1] = ct.col.g;
    catColors[i3 + 2] = ct.col.b;
    catSizes[i] = ct.size;
    catParts[i] = ct.part;

    const out = new THREE.Vector3(ct.x, ct.y, ct.z);
    if (out.lengthSq() < 1e-4) out.set(rand() - 0.5, rand() - 0.5, rand() - 0.5);
    out.normalize();
    scatterDirs[i3] = out.x * (0.6 + rand() * 0.8);
    scatterDirs[i3 + 1] = out.y * (0.6 + rand() * 0.8) + 0.18;
    scatterDirs[i3 + 2] = out.z * (0.6 + rand() * 0.8);
  }

  const aPos = instancedBufferAttribute<'vec3'>(makeInstancedAttr(positions.subarray(0, idx * 3), 3));
  const aStartPos = instancedBufferAttribute<'vec3'>(makeInstancedAttr(startPositions.subarray(0, idx * 3), 3));
  const aCatPos = instancedBufferAttribute<'vec3'>(makeInstancedAttr(catPositions.subarray(0, idx * 3), 3));
  const aScatterDir = instancedBufferAttribute<'vec3'>(makeInstancedAttr(scatterDirs.subarray(0, idx * 3), 3));
  const aColor = instancedBufferAttribute<'vec3'>(makeInstancedAttr(colors.subarray(0, idx * 3), 3));
  const aCatColor = instancedBufferAttribute<'vec3'>(makeInstancedAttr(catColors.subarray(0, idx * 3), 3));
  const aSize = instancedBufferAttribute<'float'>(makeInstancedAttr(sizes.subarray(0, idx), 1));
  const aCatSize = instancedBufferAttribute<'float'>(makeInstancedAttr(catSizes.subarray(0, idx), 1));
  const aPhase = instancedBufferAttribute<'float'>(makeInstancedAttr(phases.subarray(0, idx), 1));
  const aKind = instancedBufferAttribute<'float'>(makeInstancedAttr(kinds.subarray(0, idx), 1));
  const aCatPart = instancedBufferAttribute<'float'>(makeInstancedAttr(catParts.subarray(0, idx), 1));

  const uTime = uniform(0.0);
  const uForm = uniform(0.0);
  const uMorph = uniform(0.0);
  const uDissolve = uniform(0.0);
  const uBeat = uniform(0.0);
  const uPixelRatio = uniform(Math.min(window.devicePixelRatio || 1, 2));

  const stagger = fract(aPhase.mul(0.37)).mul(0.28);
  const localForm = clamp(uForm.sub(stagger).div(float(1.0).sub(stagger)), 0.0, 1.0);
  const easeForm = float(1.0).sub(pow(float(1.0).sub(localForm), 3.0));
  const mStagger = fract(aPhase.mul(0.61).add(0.17)).mul(0.3);
  const localMorph = clamp(uMorph.sub(mStagger).div(float(1.0).sub(mStagger)), 0.0, 1.0);
  const easeMorph = localMorph.mul(localMorph).mul(float(3.0).sub(localMorph.mul(2.0)));
  const midArch = sin(easeMorph.mul(3.14159265));

  const particlePos = Fn(() => {
    const swirlAngle = float(1.0).sub(easeForm).mul(float(2.6).add(aPhase.mul(0.4)));
    const cs = cos(swirlAngle);
    const sn = sin(swirlAngle);
    const startSwirled = vec3(
      aStartPos.x.mul(cs).sub(aStartPos.z.mul(sn)),
      aStartPos.y,
      aStartPos.x.mul(sn).add(aStartPos.z.mul(cs))
    );

    const beatScale = float(1.0).add(uBeat.mul(aKind.lessThan(1.5).select(float(0.052), float(0.025))));
    const heartPos = aPos.mul(beatScale).toVar();
    If(aKind.greaterThan(1.5), () => {
      const drift = uTime.mul(0.35).add(aPhase.mul(6.2831));
      heartPos.addAssign(vec3(cos(drift), sin(drift.mul(0.7)), sin(drift)).mul(0.06));
    });

    const catPos = aCatPos.toVar();
    If(aCatPart.greaterThan(1.5).and(aCatPart.lessThan(2.5)), () => {
      const tipFactor = clamp(catPos.x.sub(0.35).mul(0.85), 0.0, 1.0);
      const wag = sin(uTime.mul(1.9)).mul(0.14).mul(tipFactor).mul(tipFactor);
      catPos.x.addAssign(wag.mul(0.45));
      catPos.y.addAssign(cos(uTime.mul(1.9)).mul(0.05).mul(tipFactor));
      catPos.z.addAssign(wag);
    }).ElseIf(aCatPart.greaterThan(2.5), () => {
      const driftC = uTime.mul(0.32).add(aPhase.mul(6.2831));
      catPos.addAssign(vec3(cos(driftC), sin(driftC.mul(0.8)), sin(driftC)).mul(0.07));
    }).Else(() => {
      catPos.mulAssign(float(1.0).add(sin(uTime.mul(1.4)).mul(0.012)));
    });

    const morphedPos = mix(heartPos, catPos, easeMorph);
    const morphSpin = midArch.mul(float(0.85).add(aPhase.sub(0.5).mul(0.9)));
    const mcs = cos(morphSpin);
    const msn = sin(morphSpin);
    const spun = vec3(
      morphedPos.x.mul(mcs).sub(morphedPos.z.mul(msn)),
      morphedPos.y.add(midArch.mul(0.18).mul(sin(aPhase.mul(12.566)))),
      morphedPos.x.mul(msn).add(morphedPos.z.mul(mcs))
    );
    const shapedPos = mix(morphedPos, spun, midArch.mul(0.72));
    return mix(startSwirled, shapedPos, easeForm).add(aScatterDir.mul(uDissolve.mul(uDissolve).mul(3.9)));
  })();

  const mvPos = modelViewMatrix.mul(vec4(particlePos, 1.0));
  const distScale = float(275.0).div(max(0.8, mvPos.z.negate()));
  const blendedSize = mix(aSize, aCatSize, easeMorph);
  const twinkle = float(0.78).add(sin(uTime.mul(float(2.2).add(fract(aPhase).mul(2.8))).add(aPhase.mul(17.0))).mul(0.22));
  const morphShimmer = float(1.0).add(midArch.mul(0.35));
  const beatGlow = float(1.0).add(uBeat.mul(0.42));
  const fadeIn = smoothstep(0.0, 0.2, localForm);
  const fadeOut = float(1.0).sub(smoothstep(0.0, 1.0, uDissolve));
  const heartAlpha = aKind.lessThan(0.5).select(float(0.92), aKind.lessThan(1.5).select(float(0.26), float(0.65)));
  const catAlpha = aCatPart
    .greaterThan(0.5)
    .and(aCatPart.lessThan(1.5))
    .select(
      float(0.98),
      aCatPart.greaterThan(2.5).select(float(0.48), aKind.greaterThan(0.5).and(aKind.lessThan(1.5)).select(float(0.24), float(0.9)))
    );
  const vColor = varying(vec3(mix(aColor, aCatColor, easeMorph).mul(float(0.95).add(twinkle.mul(0.25))).mul(beatGlow).mul(morphShimmer)));
  const vAlpha = varying(float(mix(heartAlpha, catAlpha, easeMorph).mul(twinkle).mul(fadeIn).mul(fadeOut)));
  const vKind = varying(
    float(aCatPart.greaterThan(0.5).and(aCatPart.lessThan(1.5)).and(easeMorph.greaterThan(0.5)).select(float(0.0), aKind))
  );

  const material = new PointsNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: false,
  }) as FarahNodeMat;
  material.positionNode = particlePos;
  material.sizeNode = clamp(blendedSize.mul(distScale).mul(float(0.95).add(uBeat.mul(0.16)).add(midArch.mul(0.12))), 2.0, 84.0);
  material.colorNode = Fn(() => {
    const p = uv().mul(2.0).sub(1.0);
    const r2 = dot(p, p);
    If(r2.greaterThan(1.0), () => {
      Discard();
    });
    const r = sqrt(r2);
    const core = exp(r2.mul(-11.0));
    const halo = pow(float(1.0).sub(r), 2.2).mul(0.62);
    const starShape = clamp(core.add(halo), 0.0, 1.0);
    const nebShape = pow(float(1.0).sub(r), 2.0);
    const isNeb = vKind.greaterThan(0.5).and(vKind.lessThan(1.5));
    const shape = isNeb.select(nebShape, starShape);
    const col = isNeb.select(vColor, mix(vColor, vec3(1.0, 0.98, 0.99), core.mul(0.72)));
    return vec4(col, vAlpha.mul(shape));
  })();
  material.uniforms = {
    uTime: uTime as unknown as { value: number },
    uForm: uForm as unknown as { value: number },
    uMorph: uMorph as unknown as { value: number },
    uDissolve: uDissolve as unknown as { value: number },
    uBeat: uBeat as unknown as { value: number },
    uPixelRatio: uPixelRatio as unknown as { value: number },
  };

  const points = createInstancedPointsSprite(material, idx, 'FarahHeartCatCloud');
  points.renderOrder = 40;
  return { points, geometry: points.geometry, material };
}

export class FarahEasterEggController {
  private hostScene: THREE.Scene;
  private camera: THREE.Camera;
  private keyBuffer = '';
  private lastKeyAt = 0;

  private activeGroup: THREE.Group | null = null;
  private activePoints: THREE.Sprite | null = null;
  private activeMaterial: FarahNodeMat | null = null;
  private elapsed = 0;
  private dissolvingEarly = false;

  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundHashChange: () => void;

  constructor(hostScene: THREE.Scene, camera: THREE.Camera) {
    this.hostScene = hostScene;
    this.camera = camera;

    this.boundKeyDown = this.onKeyDown.bind(this);
    this.boundHashChange = this.onHashChange.bind(this);

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.boundKeyDown);
      window.addEventListener('hashchange', this.boundHashChange);

      if (this.isFarahHash(window.location.hash)) {
        window.setTimeout(() => this.trigger(), 700);
      }
    }
  }

  private isFarahHash(hash: string): boolean {
    const clean = hash.trim().toLowerCase();
    return clean === '#farah' || clean.startsWith('#farah&') || clean.startsWith('#farah/');
  }

  private onHashChange(): void {
    if (this.isFarahHash(window.location.hash)) {
      this.trigger();
    }
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    if (e.key === 'Escape' && this.activeGroup) {
      this.dissolvingEarly = true;
      return;
    }

    if (e.key.length !== 1) return;
    const ch = e.key.toLowerCase();
    if (ch < 'a' || ch > 'z') {
      this.keyBuffer = '';
      return;
    }

    const now = performance.now();
    if (now - this.lastKeyAt > 3000) this.keyBuffer = '';
    this.lastKeyAt = now;
    this.keyBuffer = (this.keyBuffer + ch).slice(-SECRET_WORD.length);

    if (this.keyBuffer === SECRET_WORD) {
      this.keyBuffer = '';
      this.trigger();
    }
  }

  public trigger(): void {
    this.clearActive();

    const { points, material } = buildHeartToCatPoints();
    const group = new THREE.Group();
    group.name = 'FarahCosmicHeartCat';
    group.add(points);

    // Place floating freely in 3D space right in front of the current camera view
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    group.position.copy(this.camera.position).addScaledVector(forward, 6.4);
    group.lookAt(this.camera.position);

    this.hostScene.add(group);
    this.activeGroup = group;
    this.activePoints = points;
    this.activeMaterial = material;
    this.elapsed = 0;
    this.dissolvingEarly = false;
  }

  public update(deltaSec: number): void {
    if (!this.activeGroup || !this.activeMaterial || !this.activePoints) return;

    const dt = Math.min(0.1, Math.max(0.001, deltaSec));
    this.elapsed += this.dissolvingEarly ? dt * 4.2 : dt;
    if (this.dissolvingEarly && this.elapsed < FADE_START_SEC) {
      this.elapsed = FADE_START_SEC;
    }

    if (this.elapsed >= TOTAL_DURATION_SEC) {
      this.clearActive();
      return;
    }

    const form = Math.min(1, this.elapsed / FORM_DURATION_SEC);
    const morph =
      this.elapsed <= MORPH_START_SEC
        ? 0
        : Math.min(1, (this.elapsed - MORPH_START_SEC) / MORPH_DURATION_SEC);
    const dissolve =
      this.elapsed <= FADE_START_SEC
        ? 0
        : Math.min(1, (this.elapsed - FADE_START_SEC) / (TOTAL_DURATION_SEC - FADE_START_SEC));

    // Gentle organic lub-dub heartbeat (~64 bpm) fading out smoothly as the heart transforms into the cat
    const beatCycle = (this.elapsed * 1.07) % 1.0;
    const lub = Math.exp(-Math.pow((beatCycle - 0.14) / 0.065, 2));
    const dub = 0.62 * Math.exp(-Math.pow((beatCycle - 0.31) / 0.075, 2));
    const beat = (lub + dub) * form * (1 - morph) * (1 - dissolve);

    this.activeMaterial.uniforms.uTime.value = this.elapsed;
    this.activeMaterial.uniforms.uForm.value = form;
    this.activeMaterial.uniforms.uMorph.value = morph;
    this.activeMaterial.uniforms.uDissolve.value = dissolve;
    this.activeMaterial.uniforms.uBeat.value = beat;

    // Graceful 3D gentle sway (slightly narrower once morphed to cat so face, eyes & whiskers read clearly)
    const swayAmp = THREE.MathUtils.lerp(0.50, 0.34, morph);
    const swayPhase = Math.max(0, this.elapsed - 0.4);
    this.activePoints.rotation.y = Math.sin(swayPhase * 0.56) * swayAmp;
    this.activePoints.rotation.x = Math.sin(swayPhase * 0.36) * 0.09;
    this.activePoints.rotation.z = Math.sin(this.elapsed * 0.48) * 0.035;
  }

  private clearActive(): void {
    if (this.activeGroup) {
      this.hostScene.remove(this.activeGroup);
    }
    this.activeMaterial?.dispose();
    this.activeGroup = null;
    this.activePoints = null;
    this.activeMaterial = null;
    this.elapsed = 0;
    this.dissolvingEarly = false;
  }

  public dispose(): void {
    this.clearActive();
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.boundKeyDown);
      window.removeEventListener('hashchange', this.boundHashChange);
    }
  }
}
