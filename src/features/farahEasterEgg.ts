/**
 * @file farahEasterEgg.ts
 * @description Secret 3D Cosmic Nebula Heart Easter Egg.
 *
 * Triggers silently (no text, no HUD clutter):
 *  - Typing `farah` on the keyboard (when no input/textarea is focused)
 *  - Opening the secret link `#farah` (e.g. https://whiterabbit.vision/#farah)
 *
 * Uses the exact 3D implicit Taubin heart surface:
 *   F(x, y, z) = (x^2 + 9/4 * z^2 + y^2 - 1)^3 - x^2 * y^3 - 9/80 * z^2 * y^3 <= 0
 * to assemble ~3,000 twinkling rose, ruby, gold & starlight particles + a soft volumetric
 * nebula haze directly in 3D space in front of the camera, pulsing gently and dissolving
 * back into stardust after ~18 seconds. Zero GPU memory when inactive.
 */
import * as THREE from 'three';

const SECRET_WORD = 'farah';
const TOTAL_DURATION_SEC = 19.0;
const FORM_DURATION_SEC = 2.4;
const FADE_START_SEC = 15.2;

const HEART_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aStartPos;
  attribute vec3 aScatterDir;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aKind; // 0 = surface star, 1 = inner nebula glow, 2 = orbiting stardust

  uniform float uTime;
  uniform float uForm;      // 0 -> 1 assemble progress
  uniform float uDissolve;  // 0 -> 1 dissolve progress
  uniform float uBeat;      // 0 -> 1 gentle heartbeat pulse
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;

  void main() {
    // Smooth staggered arrival per particle
    float stagger = fract(aPhase * 0.37) * 0.28;
    float localForm = clamp((uForm - stagger) / (1.0 - stagger), 0.0, 1.0);
    float easeForm = 1.0 - pow(1.0 - localForm, 3.0);

    // Subtle spiral swirl while assembling
    float swirlAngle = (1.0 - easeForm) * (2.6 + aPhase * 0.4);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    vec3 startSwirled = vec3(
      aStartPos.x * cs - aStartPos.z * sn,
      aStartPos.y,
      aStartPos.x * sn + aStartPos.z * cs
    );

    // Target position with gentle heartbeat scale & delicate stardust drift
    float beatScale = 1.0 + uBeat * (aKind < 1.5 ? 0.052 : 0.025);
    vec3 targetPos = position * beatScale;
    if (aKind > 1.5) {
      float drift = uTime * 0.35 + aPhase * 6.2831;
      targetPos += vec3(cos(drift), sin(drift * 0.7), sin(drift)) * 0.06;
    }

    vec3 pos = mix(startSwirled, targetPos, easeForm);

    // Gentle outward drift during dissolve
    float easeDissolve = uDissolve * uDissolve;
    pos += aScatterDir * (easeDissolve * 3.8);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.78 + 0.22 * sin(uTime * (2.2 + fract(aPhase) * 2.8) + aPhase * 17.0);
    float beatGlow = 1.0 + uBeat * 0.42;
    float distScale = 275.0 / max(0.8, -mvPosition.z);

    gl_PointSize = clamp(aSize * distScale * uPixelRatio * (0.95 + 0.16 * uBeat), 2.0, 84.0);

    float fadeIn = smoothstep(0.0, 0.20, localForm);
    float fadeOut = 1.0 - smoothstep(0.0, 1.0, uDissolve);
    float baseAlpha = aKind < 0.5 ? 0.92 : (aKind < 1.5 ? 0.26 : 0.65);

    vColor = aColor * (0.95 + 0.25 * twinkle) * beatGlow;
    vAlpha = baseAlpha * twinkle * fadeIn * fadeOut;
    vKind = aKind;
  }
`;

const HEART_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;

  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(uv, uv);
    if (r2 > 1.0) discard;

    float r = sqrt(r2);
    float shape;
    vec3 col = vColor;

    if (vKind > 0.5 && vKind < 1.5) {
      // Soft volumetric rose-gold nebula puff
      shape = pow(1.0 - r, 2.0);
    } else {
      // Crisp radiant Airy-disk star core + glowing halo
      float core = exp(-r2 * 11.0);
      float halo = pow(1.0 - r, 2.2) * 0.62;
      shape = clamp(core + halo, 0.0, 1.0);
      col = mix(col, vec3(1.0, 0.97, 0.99), core * 0.72);
    }

    gl_FragColor = vec4(col, vAlpha * shape);
  }
`;

function taubinHeartF(x: number, y: number, z: number): number {
  const a = x * x + 2.25 * z * z + y * y - 1.0;
  return a * a * a - x * x * y * y * y - 0.1125 * z * z * y * y * y;
}

function buildHeartPoints(): {
  points: THREE.Points;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
} {
  const RIM_COUNT = 720;
  const SURFACE_COUNT = 2100;
  const NEBULA_COUNT = 560;
  const AURA_COUNT = 480;
  const total = RIM_COUNT + SURFACE_COUNT + NEBULA_COUNT + AURA_COUNT;

  const positions = new Float32Array(total * 3);
  const startPositions = new Float32Array(total * 3);
  const scatterDirs = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const sizes = new Float32Array(total);
  const phases = new Float32Array(total);
  const kinds = new Float32Array(total);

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
  const SCALE = 1.38;

  const pushParticle = (
    tx: number,
    ty: number,
    tz: number,
    col: THREE.Color,
    size: number,
    kind: number
  ) => {
    const i3 = idx * 3;
    positions[i3] = tx * SCALE;
    positions[i3 + 1] = ty * SCALE;
    positions[i3 + 2] = tz * SCALE;

    // Start scattered on a wider celestial shell
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const rStart = 4.2 + rand() * 5.2;
    startPositions[i3] = rStart * Math.sin(phi) * Math.cos(theta);
    startPositions[i3 + 1] = rStart * Math.cos(phi);
    startPositions[i3 + 2] = rStart * Math.sin(phi) * Math.sin(theta);

    const out = new THREE.Vector3(tx, ty, tz);
    if (out.lengthSq() < 1e-4) out.set(rand() - 0.5, rand() - 0.5, rand() - 0.5);
    out.normalize();
    scatterDirs[i3] = out.x * (0.6 + rand() * 0.8);
    scatterDirs[i3 + 1] = out.y * (0.6 + rand() * 0.8) + 0.18;
    scatterDirs[i3 + 2] = out.z * (0.6 + rand() * 0.8);

    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;
    sizes[idx] = size;
    phases[idx] = rand();
    kinds[idx] = kind;
    idx++;
  };

  // 0) Luminous rim ribbon solved directly onto the exact z=0 Taubin silhouette (zero double-contour!)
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
    pushParticle(rx, ry, rz, col, size, 0);
  }

  // 1) Crisp 3D Taubin Heart shell stars (refined via binary bisection onto F=0 surface)
  let surfaceAdded = 0;
  let guard = 0;
  while (surfaceAdded < SURFACE_COUNT && guard < 120000) {
    guard++;
    const x = (rand() * 2 - 1) * 1.35;
    const y = (rand() * 2 - 1) * 1.35 + 0.1;
    const z = (rand() * 2 - 1) * 0.92;
    const f = taubinHeartF(x, y, z);
    if (f <= 0) {
      // Project radially outward toward F=0 surface via bisection for a razor-sharp 3D silhouette
      let lo = 1.0;
      let hi = 1.55;
      if (taubinHeartF(x * hi, y * hi, z * hi) > 0) {
        for (let b = 0; b < 7; b++) {
          const mid = 0.5 * (lo + hi);
          if (taubinHeartF(x * mid, y * mid, z * mid) <= 0) lo = mid;
          else hi = mid;
        }
      }
      // Mostly on the crisp surface, small fraction slightly inside for rich star-cluster depth
      const radialJitter = rand() < 0.84 ? 0.97 + rand() * 0.045 : 0.72 + rand() * 0.26;
      const sx = x * lo * radialJitter;
      const sy = y * lo * radialJitter;
      const sz = z * lo * radialJitter;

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
      pushParticle(sx, sy, sz, col, size, 0);
      surfaceAdded++;
    }
  }

  // 2) Soft inner volumetric nebula clouds (warm rose/magenta haze inside the heart)
  let nebAdded = 0;
  guard = 0;
  while (nebAdded < NEBULA_COUNT && guard < 40000) {
    guard++;
    const x = (rand() * 2 - 1) * 1.25;
    const y = (rand() * 2 - 1) * 1.25 + 0.1;
    const z = (rand() * 2 - 1) * 0.85;
    if (taubinHeartF(x, y, z) <= -0.02) {
      const col = nebulaPalette[Math.floor(rand() * nebulaPalette.length)];
      pushParticle(x * 0.92, y * 0.92, z * 0.92, col, 0.42 + rand() * 0.45, 1);
      nebAdded++;
    }
  }

  // 3) Delicate golden-rose orbiting stardust halo around the heart
  let auraAdded = 0;
  while (auraAdded < AURA_COUNT && idx < total) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = 1.32 + rand() * 0.95;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi) * 0.92 + 0.08;
    const z = r * Math.sin(phi) * Math.sin(theta) * 0.85;
    const col = rand() < 0.55 ? palette[3] : palette[2];
    pushParticle(x, y, z, col, 0.07 + rand() * 0.1, 2);
    auraAdded++;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, idx * 3), 3));
  geometry.setAttribute('aStartPos', new THREE.BufferAttribute(startPositions.subarray(0, idx * 3), 3));
  geometry.setAttribute('aScatterDir', new THREE.BufferAttribute(scatterDirs.subarray(0, idx * 3), 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors.subarray(0, idx * 3), 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes.subarray(0, idx), 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases.subarray(0, idx), 1));
  geometry.setAttribute('aKind', new THREE.BufferAttribute(kinds.subarray(0, idx), 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: HEART_VERTEX_SHADER,
    fragmentShader: HEART_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uForm: { value: 0 },
      uDissolve: { value: 0 },
      uBeat: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 40;
  return { points, geometry, material };
}

export class FarahEasterEggController {
  private hostScene: THREE.Scene;
  private camera: THREE.Camera;
  private keyBuffer = '';
  private lastKeyAt = 0;

  private activeGroup: THREE.Group | null = null;
  private activePoints: THREE.Points | null = null;
  private activeGeometry: THREE.BufferGeometry | null = null;
  private activeMaterial: THREE.ShaderMaterial | null = null;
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
        window.setTimeout(() => this.trigger(), 2800);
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

    const { points, geometry, material } = buildHeartPoints();
    const group = new THREE.Group();
    group.name = 'FarahCosmicHeart';
    group.add(points);

    // Place floating freely in 3D space right in front of the current camera view
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    group.position.copy(this.camera.position).addScaledVector(forward, 6.4);
    group.lookAt(this.camera.position);

    this.hostScene.add(group);
    this.activeGroup = group;
    this.activePoints = points;
    this.activeGeometry = geometry;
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
    const dissolve =
      this.elapsed <= FADE_START_SEC
        ? 0
        : Math.min(1, (this.elapsed - FADE_START_SEC) / (TOTAL_DURATION_SEC - FADE_START_SEC));

    // Gentle organic lub-dub heartbeat (~64 bpm)
    const beatCycle = (this.elapsed * 1.07) % 1.0;
    const lub = Math.exp(-Math.pow((beatCycle - 0.14) / 0.065, 2));
    const dub = 0.62 * Math.exp(-Math.pow((beatCycle - 0.31) / 0.075, 2));
    const beat = (lub + dub) * form * (1 - dissolve);

    this.activeMaterial.uniforms.uTime.value = this.elapsed;
    this.activeMaterial.uniforms.uForm.value = form;
    this.activeMaterial.uniforms.uDissolve.value = dissolve;
    this.activeMaterial.uniforms.uBeat.value = beat;

    // Graceful 3D gentle sway (±30 deg) so the heart always reads clearly as a lush 3D ♥ while showing full depth
    const swayPhase = Math.max(0, this.elapsed - 0.4);
    this.activePoints.rotation.y = Math.sin(swayPhase * 0.62) * 0.54;
    this.activePoints.rotation.x = Math.sin(swayPhase * 0.38) * 0.11;
    this.activePoints.rotation.z = Math.sin(this.elapsed * 0.52) * 0.045;
  }

  private clearActive(): void {
    if (this.activeGroup) {
      this.hostScene.remove(this.activeGroup);
    }
    this.activeGeometry?.dispose();
    this.activeMaterial?.dispose();
    this.activeGroup = null;
    this.activePoints = null;
    this.activeGeometry = null;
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
