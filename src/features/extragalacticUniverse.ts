/**
 * @file extragalacticUniverse.ts
 * @description Real-scale 3D Galactic Halo, Local Group, Nearby Galaxies, and Cosmic Superclusters
 * (Stufe A: 10k-250k ly Milky Way globulars & dwarfs; Stufe B: 0.5-60 Mly Andromeda M31, M33,
 * M51, M81/M82, M104, Centaurus A, M87; Stufe C: 50-650 Mly Virgo, Great Attractor, Perseus-Pisces,
 * Coma, Laniakea, Shapley Supercluster).
 *
 * Uses Float64 camera-relative Mpc positioning in a dedicated world-space group that stays hidden
 * (0 GPU/CPU cost) while inside the Solar System (< 8,000 ly) and fades in smoothly on deep zoom-out.
 */
import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import type { OriginAwareControls } from '../types';
import { exitFocusMode, isFocusModeActive, showFocusNotification } from './focusMode';

const LY_TO_PC = 1 / 3.261563777;
const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
const SCENE_PER_MPC = PARSEC_TO_SCENE * 1_000_000;
const DEG2RAD = Math.PI / 180;

export interface ExtragalacticLandmark {
  id: string;
  name: string;
  tier: 'halo' | 'local' | 'supercluster';
  kind: 'globular' | 'dwarf' | 'spiral' | 'elliptical' | 'cluster' | 'supercluster';
  raDeg: number;
  decDeg: number;
  distMly: number; // Distance from Sun in Million Light-Years
  diameterMly: number; // Visual diameter in Mly
  color: number;
  summary: string;
}

export const EXTRAGALACTIC_LANDMARKS: readonly ExtragalacticLandmark[] = [
  // --- Stufe A: Milky Way Halo (Globulars & Satellite Dwarfs) ---
  { id: 'omega_cen', name: 'ω Centauri (NGC 5139)', tier: 'halo', kind: 'globular', raDeg: 201.697, decDeg: -47.48, distMly: 0.017, diameterMly: 0.0002, color: 0xffe4aa, summary: 'Largest globular cluster in the Milky Way (~10 million stars, 17,000 ly).' },
  { id: 'm13', name: 'M13 Hercules Cluster', tier: 'halo', kind: 'globular', raDeg: 250.423, decDeg: 36.46, distMly: 0.025, diameterMly: 0.00015, color: 0xffdf9e, summary: 'Iconic northern globular cluster (~300,000 stars, 25,000 ly).' },
  { id: 'lmc', name: 'Large Magellanic Cloud', tier: 'halo', kind: 'dwarf', raDeg: 80.894, decDeg: -69.756, distMly: 0.163, diameterMly: 0.032, color: 0x99ccff, summary: 'Largest satellite galaxy of the Milky Way (163,000 ly).' },
  { id: 'smc', name: 'Small Magellanic Cloud', tier: 'halo', kind: 'dwarf', raDeg: 13.187, decDeg: -72.829, distMly: 0.203, diameterMly: 0.019, color: 0xaad4ff, summary: 'Dwarf irregular companion galaxy (203,000 ly).' },
  { id: 'sgr_dsph', name: 'Sagittarius Dwarf Spheroidal', tier: 'halo', kind: 'dwarf', raDeg: 283.76, decDeg: -30.48, distMly: 0.065, diameterMly: 0.01, color: 0xffc88a, summary: 'Satellite galaxy actively merging with the Milky Way, forming the Sagittarius Stream.' },
  { id: 'fornax_dsph', name: 'Fornax Dwarf Galaxy', tier: 'halo', kind: 'dwarf', raDeg: 39.997, decDeg: -34.449, distMly: 0.46, diameterMly: 0.008, color: 0xffd5a5, summary: 'Milky Way dwarf spheroidal galaxy hosting 6 globular clusters (460,000 ly).' },

  // --- Stufe B: Local Group & Nearby Galaxies (0.5 - 65 Mly) ---
  { id: 'm31', name: 'Andromeda Galaxy (M31)', tier: 'local', kind: 'spiral', raDeg: 10.685, decDeg: 41.269, distMly: 2.537, diameterMly: 0.22, color: 0xffe4b8, summary: 'Nearest major spiral galaxy (~1 trillion stars, 2.54 Mly).' },
  { id: 'm33', name: 'Triangulum Galaxy (M33)', tier: 'local', kind: 'spiral', raDeg: 23.462, decDeg: 30.66, distMly: 2.73, diameterMly: 0.06, color: 0x9ed4ff, summary: 'Third-largest member of the Local Group (2.73 Mly).' },
  { id: 'm81', name: 'Bode\'s Galaxy (M81)', tier: 'local', kind: 'spiral', raDeg: 148.888, decDeg: 69.065, distMly: 11.8, diameterMly: 0.095, color: 0xffdfa8, summary: 'Grand-design spiral galaxy in the M81 Group (11.8 Mly).' },
  { id: 'm82', name: 'Cigar Galaxy (M82)', tier: 'local', kind: 'spiral', raDeg: 148.968, decDeg: 69.68, distMly: 11.9, diameterMly: 0.04, color: 0xff8c6e, summary: 'Starburst galaxy interacting strongly with M81 (11.9 Mly).' },
  { id: 'cen_a', name: 'Centaurus A (NGC 5128)', tier: 'local', kind: 'elliptical', raDeg: 201.365, decDeg: -43.019, distMly: 12.4, diameterMly: 0.065, color: 0xffbe88, summary: 'Nearest active radio galaxy with relativistic supermassive black hole jets (12.4 Mly).' },
  { id: 'ngc253', name: 'Sculptor Galaxy (NGC 253)', tier: 'local', kind: 'spiral', raDeg: 11.888, decDeg: -25.288, distMly: 11.4, diameterMly: 0.09, color: 0xffd9a0, summary: 'Bright starburst spiral anchoring the Sculptor Filament (11.4 Mly).' },
  { id: 'm101', name: 'Pinwheel Galaxy (M101)', tier: 'local', kind: 'spiral', raDeg: 210.802, decDeg: 54.349, distMly: 21.0, diameterMly: 0.17, color: 0xb0d8ff, summary: 'Giant face-on spiral galaxy in Ursa Major (21 Mly).' },
  { id: 'm51', name: 'Whirlpool Galaxy (M51)', tier: 'local', kind: 'spiral', raDeg: 202.47, decDeg: 47.195, distMly: 27.9, diameterMly: 0.077, color: 0xbadbff, summary: 'Classic interacting grand-design spiral galaxy (28 Mly).' },
  { id: 'm104', name: 'Sombrero Galaxy (M104)', tier: 'local', kind: 'spiral', raDeg: 189.998, decDeg: -11.623, distMly: 31.1, diameterMly: 0.05, color: 0xffe2b5, summary: 'Edge-on luminous bulge spiral with prominent dust lane (31 Mly).' },
  { id: 'm87', name: 'Virgo A (M87)', tier: 'local', kind: 'elliptical', raDeg: 187.706, decDeg: 12.391, distMly: 53.5, diameterMly: 0.24, color: 0xffcf88, summary: 'Supergiant elliptical at the heart of the Virgo Cluster hosting the 6.5B M☉ M87* black hole (53.5 Mly).' },

  // --- Stufe C: Superclusters & Cosmic Web (50 - 650 Mly) ---
  { id: 'virgo_cluster', name: 'Virgo Cluster', tier: 'supercluster', kind: 'cluster', raDeg: 186.63, decDeg: 12.72, distMly: 53.8, diameterMly: 15.0, color: 0xffd584, summary: 'Core galaxy cluster of the Local Supercluster (~1,500 galaxies, 54 Mly).' },
  { id: 'fornax_cluster', name: 'Fornax Cluster', tier: 'supercluster', kind: 'cluster', raDeg: 54.62, decDeg: -35.45, distMly: 62.0, diameterMly: 10.0, color: 0xffc87a, summary: 'Second-richest galaxy cluster within 100 Mly (62 Mly).' },
  { id: 'hydra_centaurus', name: 'Hydra-Centaurus Supercluster', tier: 'supercluster', kind: 'supercluster', raDeg: 192.0, decDeg: -41.0, distMly: 155.0, diameterMly: 45.0, color: 0xffa870, summary: 'Massive supercluster wing of Laniakea toward the Great Attractor (155 Mly).' },
  { id: 'great_attractor', name: 'Great Attractor / Norma Cluster', tier: 'supercluster', kind: 'supercluster', raDeg: 243.8, decDeg: -60.9, distMly: 220.0, diameterMly: 50.0, color: 0xff7e60, summary: 'Gravitational focal basin of the Laniakea Supercluster (220 Mly).' },
  { id: 'perseus_pisces', name: 'Perseus-Pisces Supercluster', tier: 'supercluster', kind: 'supercluster', raDeg: 49.9, decDeg: 41.5, distMly: 240.0, diameterMly: 80.0, color: 0x8cc8ff, summary: '300-Mly-long galactic wall opposite the Great Attractor (240 Mly).' },
  { id: 'coma_cluster', name: 'Coma Cluster (Abell 1656)', tier: 'supercluster', kind: 'cluster', raDeg: 194.95, decDeg: 27.98, distMly: 321.0, diameterMly: 25.0, color: 0xffdc96, summary: 'Dense rich cluster of >1,000 galaxies in the Great Wall (321 Mly).' },
  { id: 'shapley', name: 'Shapley Supercluster', tier: 'supercluster', kind: 'supercluster', raDeg: 202.0, decDeg: -31.5, distMly: 650.0, diameterMly: 110.0, color: 0xff92c2, summary: 'Largest concentration of galaxies in our nearby cosmic neighborhood (650 Mly).' },
];

export function raDecDistMlyToEqMpc(raDeg: number, decDeg: number, distMly: number): [number, number, number] {
  const distMpc = distMly / 3.261563777;
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosD = Math.cos(dec);
  // White Rabbit equatorial swizzle: (x, z, -y)
  return [
    distMpc * cosD * Math.cos(ra),
    distMpc * Math.sin(dec),
    -distMpc * cosD * Math.sin(ra),
  ];
}

let activeExtragalactic: ExtragalacticUniverseController | null = null;

export function flyToExtragalacticLandmark(
  landmarkId: string,
  controls: OriginAwareControls
): boolean {
  return activeExtragalactic?.flyToLandmark(landmarkId, controls) ?? false;
}

export class ExtragalacticUniverseController {
  public readonly group: THREE.Group;
  private labelOverlay: HTMLDivElement;
  private labelPool: HTMLDivElement[] = [];
  private landmarkPositionsMpc: Array<{ lm: ExtragalacticLandmark; mpc: [number, number, number] }> = [];
  private cosmicWebPoints: THREE.Points | null = null;
  private galaxyDiscs: THREE.Group;
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpWorld = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    activeExtragalactic = this;

    // Rendered in root scene space (camera sits at origin) with 1 unit = 1 Mpc scaled to scene
    // using Float64 camera-relative subtraction -> ZERO jitter up to 1,000+ Mly!
    this.group = new THREE.Group();
    this.group.name = 'ExtragalacticUniverseGroup';
    this.group.visible = false;
    scene.add(this.group);

    this.galaxyDiscs = new THREE.Group();
    this.group.add(this.galaxyDiscs);

    this.labelOverlay = document.createElement('div');
    this.labelOverlay.className = 'nomenclature-overlay extragalactic-overlay';
    document.body.appendChild(this.labelOverlay);

    for (let i = 0; i < EXTRAGALACTIC_LANDMARKS.length + 1; i++) {
      const el = document.createElement('div');
      el.className = 'nomenclature-label extragalactic-label';
      el.style.display = 'none';
      this.labelOverlay.appendChild(el);
      this.labelPool.push(el);
    }

    this.buildUniverseGeometry();
  }

  private buildUniverseGeometry(): void {
    // 1. Precompute exact Float64 Mpc coordinates for all landmarks
    for (const lm of EXTRAGALACTIC_LANDMARKS) {
      const mpc = raDecDistMlyToEqMpc(lm.raDeg, lm.decDeg, lm.distMly);
      this.landmarkPositionsMpc.push({ lm, mpc });
    }

    // 2. Build glowing volumetric disc/halo cards for major galaxies & clusters
    const discGeo = new THREE.PlaneGeometry(1, 1);
    const makeGlowMat = (colorHex: number, isSpiral: boolean) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(colorHex) },
          uSpiral: { value: isSpiral ? 1.0 : 0.0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uSpiral;
          varying vec2 vUv;
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            if (r > 1.0) discard;
            float core = exp(-r * r * 14.0);
            float halo = exp(-r * 3.4) * 0.55;
            float arms = 1.0;
            if (uSpiral > 0.5) {
              float ang = atan(p.y, p.x);
              float swirl = 0.5 + 0.5 * cos(ang * 2.0 - r * 7.5);
              arms = mix(0.55, 1.25, swirl) * smoothstep(1.0, 0.25, r);
            }
            float a = clamp(core + halo * arms, 0.0, 1.0);
            vec3 col = mix(uColor, vec3(1.0, 0.97, 0.92), core * 0.65);
            gl_FragColor = vec4(col * a, a * 0.85);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });

    for (let i = 0; i < this.landmarkPositionsMpc.length; i++) {
      const { lm, mpc } = this.landmarkPositionsMpc[i];
      const mesh = new THREE.Mesh(
        discGeo,
        makeGlowMat(lm.color, lm.kind === 'spiral')
      );
      mesh.position.set(mpc[0], mpc[1], mpc[2]);
      const visualScaleMpc = Math.max(0.015, (lm.diameterMly / 3.261563777) * (lm.tier === 'supercluster' ? 1.4 : 2.2));
      mesh.scale.setScalar(visualScaleMpc);
      // Deterministic realistic galaxy inclination per object
      mesh.rotation.set((i * 1.13) % Math.PI, (i * 0.77) % Math.PI, (i * 0.41) % Math.PI);
      mesh.frustumCulled = false;
      this.galaxyDiscs.add(mesh);
    }

    // 3. Build Cosmic Web filament field anchored strictly to real supercluster axes
    // (Local Supercluster, Virgo -> Hydra-Centaurus -> Great Attractor -> Shapley, Perseus-Pisces, Coma)
    const anchors = this.landmarkPositionsMpc.filter((x) => x.lm.tier !== 'halo');
    const webCount = 1600;
    const pos = new Float32Array(webCount * 3);
    const col = new Float32Array(webCount * 3);

    // Deterministic LCG PRNG so cosmic web is identical every run
    let seed = 421973;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const gauss = () => (rand() + rand() + rand() - 1.5) * 0.85;

    for (let i = 0; i < webCount; i++) {
      const a = anchors[i % anchors.length];
      const b = anchors[(i * 7 + 3) % anchors.length];
      const t = rand();
      const spread = a.lm.tier === 'supercluster' ? 7.5 : 1.4;

      const x = a.mpc[0] * (1 - t) + b.mpc[0] * t + gauss() * spread;
      const y = a.mpc[1] * (1 - t) + b.mpc[1] * t + gauss() * spread;
      const z = a.mpc[2] * (1 - t) + b.mpc[2] * t + gauss() * spread;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      const c = new THREE.Color(a.lm.color).lerp(new THREE.Color(b.lm.color), t);
      const dim = 0.35 + 0.5 * rand();
      col[i * 3] = c.r * dim;
      col[i * 3 + 1] = c.g * dim;
      col[i * 3 + 2] = c.b * dim;
    }

    const webGeo = new THREE.BufferGeometry();
    webGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    webGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const webMat = new THREE.PointsMaterial({
      size: 2.3,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.cosmicWebPoints = new THREE.Points(webGeo, webMat);
    this.cosmicWebPoints.frustumCulled = false;
    this.group.add(this.cosmicWebPoints);
  }

  public flyToLandmark(landmarkId: string, controls: OriginAwareControls): boolean {
    const found = this.landmarkPositionsMpc.find((x) => x.lm.id === landmarkId);
    if (!found) return false;

    if (!config.showExtragalactic) {
      config.showExtragalactic = true;
    }
    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }
    const { lm, mpc } = found;
    const targetScene = new THREE.Vector3(
      mpc[0] * SCENE_PER_MPC,
      mpc[1] * SCENE_PER_MPC,
      mpc[2] * SCENE_PER_MPC
    );
    // Match universeGroup's Ecliptic tilt (-23.44° around X) used in update()
    if (config.referencePlane === 'Ecliptic') {
      targetScene.applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0));
    }
    const viewOffsetDist = Math.max(0.05, lm.diameterMly * 2.2) * 1_000_000 * SCENE_PER_LY;
    const offsetDir = new THREE.Vector3(0.45, 0.38, 0.81).normalize();
    const camPos = targetScene.clone().addScaledVector(offsetDir, viewOffsetDist);

    controls.resetMomentum?.();
    controls.setVirtualTarget?.(targetScene);
    controls.setVirtualPosition?.(camPos);
    showFocusNotification(`${lm.name} (${lm.distMly < 1 ? `${Math.round(lm.distMly * 1000)}k ly` : `${lm.distMly.toFixed(1)} Mly`})`);
    return true;
  }

  private hideLabels(): void {
    for (let i = 0; i < this.labelPool.length; i++) {
      if (this.labelPool[i].style.display !== 'none') {
        this.labelPool[i].style.display = 'none';
      }
    }
  }

  public update(
    camera: THREE.Camera,
    virtualCamPos: THREE.Vector3,
    universeRotation: THREE.Euler
  ): void {
    if (!config.showExtragalactic) {
      this.group.visible = false;
      this.hideLabels();
      return;
    }

    const camDistLy = virtualCamPos.length() / SCENE_PER_LY;
    if (camDistLy < 8000) {
      this.group.visible = false;
      this.hideLabels();
      return;
    }

    this.group.visible = true;

    // Position the Mpc group cleanly relative to camera in Float64!
    // Scale 1 Mpc in group -> 1000 render-space units so everything sits safely inside camera near/far!
    const MPC_TO_RENDER = 1000;
    const camMpcX = virtualCamPos.x / SCENE_PER_MPC;
    const camMpcY = virtualCamPos.y / SCENE_PER_MPC;
    const camMpcZ = virtualCamPos.z / SCENE_PER_MPC;

    this.group.rotation.copy(universeRotation);
    this.group.scale.setScalar(MPC_TO_RENDER);

    // Apply inverse universeRotation to camera offset if Reference Plane is Equatorial vs Ecliptic
    const invQ = new THREE.Quaternion().setFromEuler(universeRotation).invert();
    const camLocalMpc = new THREE.Vector3(camMpcX, camMpcY, camMpcZ).applyQuaternion(invQ);
    this.group.position
      .copy(camLocalMpc)
      .applyEuler(universeRotation)
      .multiplyScalar(-MPC_TO_RENDER);
    this.group.updateMatrixWorld(true);

    if (!config.showExtragalacticLabels || document.body.classList.contains('cinema-mode')) {
      this.hideLabels();
      return;
    }

    // Project scale-appropriate labels (Halo -> Local Group -> Superclusters)
    const w = window.innerWidth;
    const h = window.innerHeight;
    let used = 0;

    // Also include "Milky Way (Sun)" origin marker once zoomed > 150k ly
    const items: Array<{ label: string; sub: string; mpc: [number, number, number]; tier: string }> = [];
    if (camDistLy > 120_000) {
      items.push({ label: 'Milky Way', sub: 'Home Galaxy', mpc: [0, 0, 0], tier: 'local' });
    }
    for (const { lm, mpc } of this.landmarkPositionsMpc) {
      if (lm.tier === 'halo' && (camDistLy < 12_000 || camDistLy > 3_500_000)) continue;
      if (lm.tier === 'local' && camDistLy < 180_000) continue;
      if (lm.tier === 'supercluster' && camDistLy < 6_000_000) continue;
      const distStr = lm.distMly < 1 ? `${Math.round(lm.distMly * 1000)}k ly` : `${lm.distMly.toFixed(1)} Mly`;
      items.push({ label: lm.name, sub: distStr, mpc, tier: lm.tier });
    }

    const placed: Array<{ x: number; y: number }> = [];
    for (const item of items) {
      if (used >= this.labelPool.length) break;
      this.tmpWorld.set(item.mpc[0], item.mpc[1], item.mpc[2]).applyMatrix4(this.group.matrixWorld);
      this.tmpProj.copy(this.tmpWorld).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;
      const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
      if (sx < 50 || sx > w - 50 || sy < 50 || sy > h - 80) continue;

      let overlap = false;
      for (const p of placed) {
        if ((sx - p.x) ** 2 + (sy - p.y) ** 2 < 78 * 78) {
          overlap = true;
          break;
        }
      }
      if (overlap) continue;
      placed.push({ x: sx, y: sy });

      const el = this.labelPool[used];
      el.style.display = 'flex';
      el.style.opacity = '0.9';
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      if (el.dataset.key !== item.label) {
        el.dataset.key = item.label;
        el.innerHTML = `<span class="nomenclature-dot" style="background:#ffb878;box-shadow:0 0 6px #ff9248;"></span><span class="nomenclature-text">${item.label}<span class="nomenclature-type"> · ${item.sub}</span></span>`;
      }
      used++;
    }

    for (let i = used; i < this.labelPool.length; i++) {
      if (this.labelPool[i].style.display !== 'none') {
        this.labelPool[i].style.display = 'none';
      }
    }
  }
}
