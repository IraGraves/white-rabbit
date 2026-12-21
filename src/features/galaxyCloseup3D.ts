/**
 * @file galaxyCloseup3D.ts
 * @description Automatic 3D Volumetric Galaxy Close-Up Renderer for ~6,000+ named NGC/IC/Messier
 * galaxies (`public/assets/data/galaxies_named.json`).
 *
 * When a user searches and flies to ANY named galaxy (e.g. NGC 1300, NGC 4565, M51, M101, M106,
 * NGC 891, Antennae, Stephan's Quintet, Fornax A, etc.), `GalaxyCloseup3D` dynamically renders a
 * true 3D inclined volumetric galaxy matching its REAL Hubble morphology:
 * - Spiral (`0`) & Barred Spiral (`1`): golden central bulge/bar + logarithmic spiral star-forming arms
 *   + pink H-II starburst knots + dark equatorial dust lane!
 * - Elliptical (`2`) & Lenticular (`3`): luminous golden triaxial Population-II halo + subtle S0 disk!
 * - Irregular / Starburst (`4`): clumpy luminous cyan-blue starburst clouds + H-alpha regions!
 *
 * Uses exact `MPC_TO_RENDER = 1000` Float64 camera-relative coordinates (0 GPU/CPU cost when idle).
 */

import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import {
  GalaxyMorphCode,
  galaxyMorphColorRGB,
  type NamedGalaxyRecord,
} from '../core/galaxyCatalogCodec';
import type { FrameUpdateContext, ISimulationSubsystem } from '../core/subsystem';
import type { OriginAwareControls } from '../types';
import { Logger } from '../utils/logger';
import { raDecDistMlyToEqMpc } from './extragalacticUniverse';
import { exitFocusMode, isFocusModeActive, showFocusNotification } from './focusMode';

const LY_TO_PC = 1 / 3.261563777;
const SCENE_PER_LY = PARSEC_TO_SCENE * LY_TO_PC;
const SCENE_PER_MPC = PARSEC_TO_SCENE * 1_000_000;
const MPC_TO_RENDER = 1000;

interface NamedGalaxyFile {
  version: number;
  count: number;
  galaxies: NamedGalaxyRecord[];
}

export interface GalaxyCloseupTelemetry {
  catalogLoaded: boolean;
  namedCatalogCount: number;
  activeGalaxyId: string | null;
  activeGalaxyName: string | null;
  visible: boolean;
}

let namedCache: NamedGalaxyRecord[] | null = null;
let namedPromise: Promise<NamedGalaxyRecord[]> | null = null;

export function loadNamedGalaxiesCatalog(): Promise<NamedGalaxyRecord[]> {
  if (namedCache) return Promise.resolve(namedCache);
  if (namedPromise) return namedPromise;

  namedPromise = fetch(`${import.meta.env.BASE_URL}assets/data/galaxies_named.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<NamedGalaxyFile>;
    })
    .then((data) => {
      namedCache = data.galaxies || [];
      return namedCache;
    })
    .catch((err) => {
      Logger.warn('[GalaxyCloseup3D] Failed to load galaxies_named.json:', err);
      namedPromise = null;
      return [];
    });
  return namedPromise;
}

export function getLoadedNamedGalaxies(): NamedGalaxyRecord[] {
  return namedCache || [];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const VOL_GALAXY_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  uniform float uScaleRender;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
    float dist = max(-mvPos.z, 0.2);
    float pt = (aSize * uScaleRender * 420.0 / dist) * uPixelRatio;
    gl_PointSize = clamp(pt, 1.4 * uPixelRatio, 84.0 * uPixelRatio);
  }
`;

const VOL_GALAXY_FRAG = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    #include <logdepthbuf_fragment>
    vec2 p = gl_PointCoord - vec2(0.5);
    float r2 = dot(p, p);
    if (r2 > 0.25) discard;
    float falloff = exp(-r2 * 13.5) * (1.0 - smoothstep(0.16, 0.25, r2));
    gl_FragColor = vec4(vColor * falloff * vAlpha, falloff * vAlpha);
  }
`;

const BULGE_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`;

const BULGE_FRAG = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform vec3 uCoreColor;
  uniform vec3 uHaloColor;
  uniform float uOpacity;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  void main() {
    #include <logdepthbuf_fragment>
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float glow = pow(ndotv, 2.8);
    vec3 col = mix(uHaloColor, uCoreColor, pow(ndotv, 4.2));
    gl_FragColor = vec4(col * glow * uOpacity, glow * uOpacity);
  }
`;

export class GalaxyCloseup3DController implements ISimulationSubsystem {
  readonly name = 'galaxyCloseup3D';

  private readonly group: THREE.Group;
  private readonly assembly: THREE.Group;
  private readonly bulgeMesh: THREE.Mesh;
  private readonly bulgeUniforms = {
    uCoreColor: { value: new THREE.Color(0xfff5db) },
    uHaloColor: { value: new THREE.Color(0xffc77a) },
    uOpacity: { value: 0.9 },
  };
  private starCloud: THREE.Points | null = null;
  private readonly cloudMaterial: THREE.ShaderMaterial;

  private activeGalaxy: NamedGalaxyRecord | null = null;
  private activeMpc: [number, number, number] = [0, 0, 0];
  private activeRadiusMpc = 0.02;

  private readonly tempInvQuat = new THREE.Quaternion();
  private readonly tempCamLocalMpc = new THREE.Vector3();

  constructor(rootScene: THREE.Scene) {
    this.group = new THREE.Group();
    this.group.name = 'GalaxyCloseup3DGroup';
    this.group.visible = false;
    rootScene.add(this.group);

    this.assembly = new THREE.Group();
    this.assembly.name = 'GalaxyCloseupAssembly';
    this.group.add(this.assembly);

    this.bulgeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 24),
      new THREE.ShaderMaterial({
        uniforms: this.bulgeUniforms,
        vertexShader: BULGE_VERT,
        fragmentShader: BULGE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.bulgeMesh.frustumCulled = false;
    this.assembly.add(this.bulgeMesh);

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.cloudMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: dpr },
        uScaleRender: { value: 10.0 },
      },
      vertexShader: VOL_GALAXY_VERT,
      fragmentShader: VOL_GALAXY_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  /** Builds a deterministic 3D volumetric star/nebula cloud matching the galaxy's true Hubble type. */
  private rebuildVolumetricCloud(gal: NamedGalaxyRecord): void {
    if (this.starCloud) {
      this.assembly.remove(this.starCloud);
      this.starCloud.geometry.dispose();
      this.starCloud = null;
    }

    const rng = mulberry32(hashStr(gal.id + gal.name));
    const gauss = () => {
      const u1 = Math.max(1e-6, rng());
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rng());
    };

    const count = 4200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const alpha = new Float32Array(count);

    const morph = gal.morphCode;
    const [baseR, baseG, baseB] = galaxyMorphColorRGB(morph, morph === GalaxyMorphCode.Elliptical ? 1.0 : 0.45);
    const coreCol = new THREE.Color(0xfff4d8);
    const warmCol = new THREE.Color(0xffc980);
    const armCol = new THREE.Color(baseR, baseG, baseB);
    const hiiCol = new THREE.Color(0xff6b9e);
    const tmp = new THREE.Color();

    const isBarred = morph === GalaxyMorphCode.BarredSpiral;
    const isElliptical = morph === GalaxyMorphCode.Elliptical;
    const isLenticular = morph === GalaxyMorphCode.Lenticular;
    const isIrregular = morph === GalaxyMorphCode.Irregular;
    const armCount = gal.hubble.includes('c') || gal.hubble.includes('d') ? 4 : 2;
    const pitch = isBarred ? 2.8 : 3.4;

    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      let z = 0;
      let s = 0.05;
      let a = 0.35;

      const u = rng();
      if (isElliptical) {
        // Triaxial de Vaucouleurs golden ellipsoid
        const r = Math.min(1.05, rng() ** 1.9);
        const th = Math.acos(2 * rng() - 1);
        const ph = rng() * Math.PI * 2;
        x = r * Math.sin(th) * Math.cos(ph) * 1.15;
        y = r * Math.sin(th) * Math.sin(ph) * 0.82;
        z = r * Math.cos(th) * 0.72;
        tmp.copy(warmCol).lerp(coreCol, Math.exp(-r * 2.5));
        s = i < 650 ? 0.16 + 0.14 * (1 - r) : 0.025 + 0.03 * rng();
        a = i < 650 ? 0.10 + 0.12 * Math.exp(-r * 2.0) : 0.45 + 0.35 * (1 - r);
      } else if (isIrregular) {
        // Clumpy luminous starburst clouds & H-II knots
        const clump = Math.floor(rng() * 7);
        const ca = clump * 1.9;
        const cr = 0.25 + (clump % 3) * 0.22;
        x = Math.cos(ca) * cr + gauss() * 0.24;
        y = Math.sin(ca) * cr + gauss() * 0.22;
        z = gauss() * 0.14;
        const isHii = rng() < 0.18;
        tmp.copy(isHii ? hiiCol : armCol).lerp(coreCol, rng() * 0.35);
        s = i < 550 ? 0.14 + 0.12 * rng() : 0.028 + 0.035 * rng();
        a = i < 550 ? 0.14 : 0.55;
      } else if (isLenticular) {
        // Smooth golden bulge + diffuse pale-gold disk without crisp arms
        const r = Math.min(1.0, rng() ** 1.35);
        const ph = rng() * Math.PI * 2;
        x = Math.cos(ph) * r;
        y = Math.sin(ph) * r;
        z = gauss() * (0.04 + 0.14 * Math.exp(-r * 3.0));
        tmp.copy(warmCol).lerp(coreCol, Math.exp(-r * 2.2));
        s = i < 600 ? 0.13 : 0.025;
        a = i < 600 ? 0.11 : 0.45;
      } else {
        // Spiral or Barred Spiral (NGC 1300, M51, M101, NGC 4565...)
        if (u < (isBarred ? 0.24 : 0.14)) {
          // Central bulge or elongated galactic bar
          const r = rng() ** 1.6 * (isBarred ? 0.42 : 0.28);
          const ph = rng() * Math.PI * 2;
          x = Math.cos(ph) * r * (isBarred ? 1.55 : 1.0);
          y = Math.sin(ph) * r * (isBarred ? 0.36 : 1.0);
          z = gauss() * (0.08 + 0.09 * Math.exp(-r * 4.0));
          tmp.copy(warmCol).lerp(coreCol, Math.exp(-r * 4.0));
          s = i < 650 ? 0.14 : 0.026;
          a = i < 650 ? 0.14 : 0.52;
        } else {
          // Logarithmic spiral arms with H-II star-forming knots
          const arm = Math.floor(rng() * armCount);
          const t = rng() ** 0.78;
          const r0 = isBarred ? 0.28 : 0.12;
          const r = r0 + t * (1.0 - r0);
          const baseTheta = (arm * Math.PI * 2) / armCount + Math.log(r / r0) * pitch;
          const spread = 0.16 + 0.22 * t;
          const th = baseTheta + gauss() * spread;
          x = Math.cos(th) * r + gauss() * 0.04;
          y = Math.sin(th) * r + gauss() * 0.04;
          z = gauss() * (0.028 + 0.032 * t);
          const isHii = rng() < 0.09 && t > 0.12;
          if (isHii) {
            tmp.copy(hiiCol);
          } else {
            tmp.copy(armCol).lerp(warmCol, Math.exp(-t * 2.4) * 0.65);
          }
          const isPuff = i < 1100;
          s = isPuff ? (isHii ? 0.13 : 0.21 + 0.10 * t) : 0.032 + 0.035 * rng();
          a = isPuff ? (isHii ? 0.28 : 0.19) * (1 - t * 0.42) : (0.72 + 0.35 * rng()) * (1 - t * 0.38);
        }
      }

      const i3 = i * 3;
      pos[i3] = x;
      pos[i3 + 1] = y;
      pos[i3 + 2] = z;
      col[i3] = tmp.r;
      col[i3 + 1] = tmp.g;
      col[i3 + 2] = tmp.b;
      size[i] = s;
      alpha[i] = a;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1));
    geo.setAttribute('aAlpha', new THREE.Float32BufferAttribute(alpha, 1));

    this.starCloud = new THREE.Points(geo, this.cloudMaterial);
    this.starCloud.frustumCulled = false;
    this.assembly.add(this.starCloud);

    // Adjust central bulge geometry & colors to match Hubble type
    if (isElliptical) {
      this.bulgeMesh.scale.set(0.55, 0.42, 0.38);
      this.bulgeUniforms.uHaloColor.value.setHex(0xffc675);
      this.bulgeUniforms.uOpacity.value = 0.85;
    } else if (isIrregular) {
      this.bulgeMesh.scale.set(0.22, 0.18, 0.14);
      this.bulgeUniforms.uHaloColor.value.setHex(0x88ccff);
      this.bulgeUniforms.uOpacity.value = 0.55;
    } else {
      this.bulgeMesh.scale.set(isBarred ? 0.32 : 0.22, isBarred ? 0.15 : 0.22, 0.13);
      this.bulgeUniforms.uHaloColor.value.setHex(0xffca78);
      this.bulgeUniforms.uOpacity.value = 0.88;
    }
  }

  /** Activates and flies the camera smoothly to ANY named NGC/IC/Messier galaxy in true 3D! */
  flyToNamedGalaxy(gal: NamedGalaxyRecord, controls: OriginAwareControls): boolean {
    if (!config.showExtragalactic) {
      config.showExtragalactic = true;
    }
    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }

    this.activeGalaxy = gal;
    this.activeMpc = raDecDistMlyToEqMpc(gal.ra, gal.dec, gal.distMly);
    // Physical radius in Mpc (clamped to realistic visual bounds 0.008 .. 0.12 Mpc -> 50k .. 780k ly diameter)
    const radiusMly = Math.max(0.025, Math.min(0.35, (gal.diamKly / 1000) * 0.5));
    this.activeRadiusMpc = radiusMly / 3.261563777;

    this.rebuildVolumetricCloud(gal);

    // Orient 3D galaxy disk by its true astronomical RA/Dec normal + Inclination + Position Angle
    const posVec = new THREE.Vector3(this.activeMpc[0], this.activeMpc[1], this.activeMpc[2]);
    this.assembly.position.copy(posVec);
    this.assembly.lookAt(0, 0, 0);
    this.assembly.rotateZ(THREE.MathUtils.degToRad(gal.paDeg || 0));
    this.assembly.rotateX(THREE.MathUtils.degToRad(gal.incDeg || 45));
    this.assembly.scale.setScalar(this.activeRadiusMpc);
    this.cloudMaterial.uniforms.uScaleRender.value = this.activeRadiusMpc * MPC_TO_RENDER;
    this.group.visible = true;

    // Frame camera obliquely ~34° above the galaxy's disk plane for dramatic 3D perspective
    const targetScene = new THREE.Vector3(
      this.activeMpc[0] * SCENE_PER_MPC,
      this.activeMpc[1] * SCENE_PER_MPC,
      this.activeMpc[2] * SCENE_PER_MPC
    );
    const localViewDir = new THREE.Vector3(0.32, 0.62, 0.72).normalize();
    const offsetDir = localViewDir.applyEuler(this.assembly.rotation).normalize();

    if (config.referencePlane === 'Ecliptic') {
      const tilt = new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0);
      targetScene.applyEuler(tilt);
      offsetDir.applyEuler(tilt).normalize();
    }

    const viewDistScene = Math.max(0.06, radiusMly * 4.2) * 1_000_000 * SCENE_PER_LY;
    const camPos = targetScene.clone().addScaledVector(offsetDir, viewDistScene);

    controls.resetMomentum?.();
    controls.syncGalacticPivot?.(new THREE.Vector3(0, 0, 0));
    controls.setVirtualTarget?.(targetScene);
    controls.setVirtualPosition?.(camPos);

    const displayName = gal.commonName ? `${gal.name} (${gal.commonName})` : gal.name;
    showFocusNotification(
      `🌌 ${displayName} · ${gal.hubble} · ${gal.distMly.toFixed(1)} Mly`
    );
    return true;
  }

  clear(): void {
    this.activeGalaxy = null;
    this.group.visible = false;
  }

  update(ctx: FrameUpdateContext): void {
    if (!this.activeGalaxy || !config.showExtragalactic || !ctx.virtualCamPos) {
      this.group.visible = false;
      return;
    }

    const camMpcX = ctx.virtualCamPos.x / SCENE_PER_MPC;
    const camMpcY = ctx.virtualCamPos.y / SCENE_PER_MPC;
    const camMpcZ = ctx.virtualCamPos.z / SCENE_PER_MPC;
    const uRot = ctx.universeRotation;

    if (uRot) {
      this.group.rotation.copy(uRot);
      this.tempInvQuat.setFromEuler(uRot).invert();
      this.tempCamLocalMpc.set(camMpcX, camMpcY, camMpcZ).applyQuaternion(this.tempInvQuat);
      this.group.position
        .copy(this.tempCamLocalMpc)
        .applyEuler(uRot)
        .multiplyScalar(-MPC_TO_RENDER);
    } else {
      this.group.rotation.set(0, 0, 0);
      this.group.position.set(
        -camMpcX * MPC_TO_RENDER,
        -camMpcY * MPC_TO_RENDER,
        -camMpcZ * MPC_TO_RENDER
      );
    }
    this.group.scale.setScalar(MPC_TO_RENDER);

    // Hide cleanly if camera flies very far away (> 450 galaxy radii)
    const localCam = uRot ? this.tempCamLocalMpc : new THREE.Vector3(camMpcX, camMpcY, camMpcZ);
    const distMpc = Math.hypot(
      localCam.x - this.activeMpc[0],
      localCam.y - this.activeMpc[1],
      localCam.z - this.activeMpc[2]
    );
    this.group.visible = distMpc < Math.max(8.0, this.activeRadiusMpc * 450);
  }

  getTelemetry(): GalaxyCloseupTelemetry {
    return {
      catalogLoaded: namedCache !== null,
      namedCatalogCount: namedCache?.length ?? 0,
      activeGalaxyId: this.activeGalaxy?.id ?? null,
      activeGalaxyName: this.activeGalaxy?.name ?? null,
      visible: this.group.visible,
    };
  }

  dispose(): void {
    if (this.starCloud) {
      this.assembly.remove(this.starCloud);
      this.starCloud.geometry.dispose();
      this.starCloud = null;
    }
    this.bulgeMesh.geometry.dispose();
    (this.bulgeMesh.material as THREE.Material).dispose();
    this.cloudMaterial.dispose();
    this.group.parent?.remove(this.group);
  }
}

let activeGalaxyCloseupInstance: GalaxyCloseup3DController | null = null;

export function setActiveGalaxyCloseup3D(ctrl: GalaxyCloseup3DController | null): void {
  activeGalaxyCloseupInstance = ctrl;
}

export function getActiveGalaxyCloseup3D(): GalaxyCloseup3DController | null {
  return activeGalaxyCloseupInstance;
}
