/**
 * @file binaryStarOrbits.ts
 * @description Säule 1 — Real 3D ESA Gaia DR4 Binary Star Systems & Dormant Black Hole Binaries
 * (Sirius A/B, Alpha Centauri A/B, Procyon A/B, 61 Cygni, Albireo, Castor, Gaia-BH1, Gaia-BH2,
 * Gaia-BH3, and 290+ real Gaia DR4 orbits from `bh_two_body_orbit` & `resolved_pair_orbit`).
 *
 * Renders both components in true time-dependent 3D Keplerian motion around their shared barycenter
 * in Float64 camera-relative coordinates (zero jitter even at 15,000 ly):
 * - Luminous stars: animated spectral photospheres + volumetric coronas
 * - White dwarfs (Sirius B, Procyon B): blazing ultra-compact blue-white photospheres
 * - Dormant Black Holes (Gaia BH1..BHn): dark event horizon + relativistic Einstein gravitational-lens
 *   photon ring + subtle warped accretion shimmer
 * - Delicate 3D Keplerian orbital ellipse trajectories for both components around the barycenter
 * - 0 GPU/CPU cost (`group.visible = false`) when no binary system is active!
 */

import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import { getSpectralProfile, type SpectralProfile } from '../core/starCloseup';
import { J2000_UNIX_MS, MS_PER_JULIAN_YEAR } from '../core/starPhysics';
import type { FrameUpdateContext, ISimulationSubsystem } from '../core/subsystem';
import { Logger } from '../utils/logger';

export interface BinaryComponentSpec {
  name: string;
  mass: number; // M_sun
  radius: number; // R_sun
  spec: string;
  tempK: number;
  mag: number;
  isWhiteDwarf?: boolean;
  isBlackHole?: boolean;
}

export interface BinaryStarSystemRecord {
  id: string;
  name: string;
  matchStarName?: string;
  hip?: number;
  candidateId?: string;
  sourceId?: string;
  kind: 'binary' | 'black_hole';
  confidenceLevel?: number;
  catalog: string;
  ra: number;
  dec: number;
  distPc: number;
  x: number; // J2000 Equatorial parsecs
  y: number;
  z: number;
  periodDays: number;
  ecc: number;
  incDeg: number;
  omegaDeg: number;
  OmegaDeg: number;
  tPeriYear: number;
  semiMajorAxisAU: number;
  primary: BinaryComponentSpec;
  secondary: BinaryComponentSpec;
  summary: string;
}

interface BinaryCatalogFile {
  version: number;
  catalog: string;
  counts: { total: number; iconic: number; blackHoles: number; resolvedPairs: number };
  systems: BinaryStarSystemRecord[];
}

export interface BinaryStarTelemetry {
  catalogLoaded: boolean;
  catalogCount: number;
  activeSystemId: string | null;
  activeSystemName: string | null;
  activeKind: 'binary' | 'black_hole' | null;
  visible: boolean;
}

// Lazy singleton catalog cache
let catalogCache: BinaryStarSystemRecord[] | null = null;
let catalogLoadPromise: Promise<BinaryStarSystemRecord[]> | null = null;

export function loadGaiaDr4Binaries(): Promise<BinaryStarSystemRecord[]> {
  if (catalogCache) return Promise.resolve(catalogCache);
  if (catalogLoadPromise) return catalogLoadPromise;

  catalogLoadPromise = fetch(`${import.meta.env.BASE_URL}assets/data/gaia_dr4_binaries.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<BinaryCatalogFile>;
    })
    .then((data) => {
      catalogCache = data.systems || [];
      return catalogCache;
    })
    .catch((err) => {
      Logger.warn('[BinaryStarOrbits] Failed to load gaia_dr4_binaries.json:', err);
      catalogLoadPromise = null;
      return [];
    });
  return catalogLoadPromise;
}

export function getLoadedGaiaDr4Binaries(): BinaryStarSystemRecord[] {
  return catalogCache || [];
}

/**
 * Solves Kepler's equation M = E - e*sin(E) via Newton-Raphson and returns the 3D relative
 * orbital vector (in AU) in the system's orbital reference frame.
 */
export function solveKepler3D(
  meanAnomalyRad: number,
  aAU: number,
  ecc: number,
  incDeg: number,
  omegaDeg: number,
  OmegaDeg: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const e = Math.max(0, Math.min(0.96, ecc));
  // Normalize M to [-pi, pi]
  let M = meanAnomalyRad % (Math.PI * 2);
  if (M > Math.PI) M -= Math.PI * 2;
  if (M < -Math.PI) M += Math.PI * 2;

  let E = M + e * Math.sin(M);
  for (let iter = 0; iter < 6; iter++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    const dE = f / Math.max(1e-6, fp);
    E -= dE;
    if (Math.abs(dE) < 1e-7) break;
  }

  const xOrb = aAU * (Math.cos(E) - e);
  const yOrb = aAU * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);

  const inc = THREE.MathUtils.degToRad(incDeg);
  const om = THREE.MathUtils.degToRad(omegaDeg);
  const Om = THREE.MathUtils.degToRad(OmegaDeg);

  const cosO = Math.cos(Om);
  const sinO = Math.sin(Om);
  const cosw = Math.cos(om);
  const sinw = Math.sin(om);
  const cosi = Math.cos(inc);
  const sini = Math.sin(inc);

  const px = cosO * cosw - sinO * sinw * cosi;
  const py = sinO * cosw + cosO * sinw * cosi;
  const pz = sinw * sini;

  const qx = -cosO * sinw - sinO * cosw * cosi;
  const qy = -sinO * sinw + cosO * cosw * cosi;
  const qz = cosw * sini;

  // Map orbital (x, y, z) -> Three.js Y-up frame
  return out.set(xOrb * px + yOrb * qx, xOrb * pz + yOrb * qz, -(xOrb * py + yOrb * qy));
}

// ============================================================================
// Shaders: Spectral Photosphere + Relativistic Black Hole Einstein Ring
// ============================================================================

const BINARY_STAR_VERT = /* glsl */ `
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

const BINARY_STAR_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uLimbColor;
  uniform float uCellFreq;

  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalDir;

  float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash3(i);
    float n100 = hash3(i + vec3(1,0,0));
    float n010 = hash3(i + vec3(0,1,0));
    float n110 = hash3(i + vec3(1,1,0));
    float n001 = hash3(i + vec3(0,0,1));
    float n101 = hash3(i + vec3(1,0,1));
    float n011 = hash3(i + vec3(0,1,1));
    float n111 = hash3(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 d = normalize(vLocalDir) * uCellFreq;
    float g = noise3(d + vec3(uTime * 0.25, -uTime * 0.18, 0.0)) * 0.65
            + noise3(d * 2.3 - vec3(0.0, uTime * 0.35, uTime * 0.2)) * 0.35;
    float mu = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
    vec3 col = mix(uLimbColor, uMidColor, smoothstep(0.22, 0.68, g));
    col = mix(col, uCoreColor, smoothstep(0.62, 0.95, g));
    float limb = mix(0.35, 1.05, pow(mu, 0.52));
    float rim = pow(1.0 - mu, 3.2) * 0.55;
    gl_FragColor = vec4(col * limb + uLimbColor * rim, 1.0);
  }
`;

const BH_LENS_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(modelMatrix[0].xyz);
    mvCenter.xy += position.xy * scaleX;
    gl_Position = projectionMatrix * mvCenter;
  }
`;

const BH_LENS_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - vec2(0.5)) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    // Razor-sharp relativistic photon ring just outside the Schwarzschild shadow (r = 0.30)
    float shadow = smoothstep(0.285, 0.315, r);
    float photonRing = exp(-pow((r - 0.325) / 0.035, 2.0)) * 1.45;
    // Warped subtle gravitational lensing Einstein halo + faint dormant accretion shimmer
    float swirl = 0.82 + 0.18 * sin(ang * 3.0 - uTime * 1.4 + r * 8.0);
    float einsteinHalo = exp(-pow((r - 0.42) / 0.16, 2.0)) * 0.52 * swirl;
    float outerWarp = exp(-r * 3.8) * (1.0 - smoothstep(0.75, 1.0, r)) * 0.25;

    // Deep pitch-black interior event horizon inside r < 0.295
    if (r < 0.295) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec3 ringCol = mix(vec3(0.45, 0.72, 1.0), vec3(1.0, 0.88, 0.65), clamp(photonRing, 0.0, 1.0));
    float intensity = (photonRing + einsteinHalo + outerWarp) * shadow;
    float alpha = clamp(intensity, 0.0, 0.96);
    gl_FragColor = vec4(ringCol * intensity * 1.25, alpha);
  }
`;

const GLOW_HALO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard;
    float g = exp(-r * r * 10.0) * 0.65 + exp(-r * 3.6) * (1.0 - smoothstep(0.65, 1.0, r)) * 0.35;
    gl_FragColor = vec4(uColor * g * uOpacity, g * uOpacity);
  }
`;

function createStarMeshPair(name: string): {
  group: THREE.Group;
  sphere: THREE.Mesh;
  halo: THREE.Mesh;
  starUniforms: {
    uTime: { value: number };
    uCoreColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uLimbColor: { value: THREE.Color };
    uCellFreq: { value: number };
  };
  haloUniforms: { uColor: { value: THREE.Color }; uOpacity: { value: number } };
} {
  const group = new THREE.Group();
  group.name = name;

  const starUniforms = {
    uTime: { value: 0 },
    uCoreColor: { value: new THREE.Color(0xffffff) },
    uMidColor: { value: new THREE.Color(0xffd268) },
    uLimbColor: { value: new THREE.Color(0xf27b18) },
    uCellFreq: { value: 10.0 },
  };
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 48),
    new THREE.ShaderMaterial({
      uniforms: starUniforms,
      vertexShader: BINARY_STAR_VERT,
      fragmentShader: BINARY_STAR_FRAG,
    })
  );
  sphere.frustumCulled = false;
  group.add(sphere);

  const haloUniforms = {
    uColor: { value: new THREE.Color(0xffaa38) },
    uOpacity: { value: 0.85 },
  };
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 6.8),
    new THREE.ShaderMaterial({
      uniforms: haloUniforms,
      vertexShader: BH_LENS_VERT,
      fragmentShader: GLOW_HALO_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.frustumCulled = false;
  halo.raycast = () => {};
  group.add(halo);

  return { group, sphere, halo, starUniforms, haloUniforms };
}

function applyProfileToStarPair(
  pair: ReturnType<typeof createStarMeshPair>,
  comp: BinaryComponentSpec
): SpectralProfile {
  const profile = comp.isWhiteDwarf
    ? {
        coreColor: new THREE.Color(0xffffff),
        midColor: new THREE.Color(0xd2e8ff),
        limbColor: new THREE.Color(0x6db4ff),
        spotColor: new THREE.Color(0x4a8be0),
        coronaColor: new THREE.Color(0x95ccff),
        cellFreq: 16.0,
        spotStrength: 0.05,
        boilSpeed: 0.45,
        limbPower: 1.4,
        defaultSolarRadii: 0.35,
      }
    : getSpectralProfile(comp.spec, comp.tempK);

  pair.starUniforms.uCoreColor.value.copy(profile.coreColor);
  pair.starUniforms.uMidColor.value.copy(profile.midColor);
  pair.starUniforms.uLimbColor.value.copy(profile.limbColor);
  pair.starUniforms.uCellFreq.value = profile.cellFreq;
  pair.haloUniforms.uColor.value.copy(profile.coronaColor);
  return profile;
}

export class BinaryStarOrbitsController implements ISimulationSubsystem {
  readonly name = 'binaryStarOrbits';

  private readonly group: THREE.Group;
  private readonly barycenterAnchor: THREE.Mesh;
  private readonly primaryPair: ReturnType<typeof createStarMeshPair>;
  private readonly secondaryPair: ReturnType<typeof createStarMeshPair>;
  private readonly bhBillboard: THREE.Mesh;
  private readonly bhUniforms = { uTime: { value: 0 } };
  private readonly orbitLine1: THREE.LineLoop;
  private readonly orbitLine2: THREE.LineLoop;

  private activeSystem: BinaryStarSystemRecord | null = null;
  private hasBeenApproached = false;
  private readonly baryLocalEq = new THREE.Vector3();
  private readonly baryWorldPos = new THREE.Vector3();
  private readonly lastUniverseRot = new THREE.Euler();
  private readonly tempRelAu = new THREE.Vector3();
  private orbitVisualScale = AU_TO_SCENE;
  private primarySceneRadius = 6;
  private secondarySceneRadius = 4;

  constructor(rootScene: THREE.Scene) {
    this.group = new THREE.Group();
    this.group.name = 'BinaryStarOrbitsGroup';
    this.group.visible = false;
    rootScene.add(this.group);

    // Invisible barycenter focus anchor (for Float64 focusMode tracking)
    this.barycenterAnchor = new THREE.Mesh(
      new THREE.SphereGeometry(1, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.barycenterAnchor.name = 'BinaryBarycenterAnchor';
    this.barycenterAnchor.userData.getVirtualPosition = () => {
      return this.baryLocalEq.clone().applyEuler(this.lastUniverseRot);
    };
    this.group.add(this.barycenterAnchor);

    this.primaryPair = createStarMeshPair('BinaryPrimary');
    this.secondaryPair = createStarMeshPair('BinarySecondary');
    this.group.add(this.primaryPair.group);
    this.group.add(this.secondaryPair.group);

    // Black Hole gravitational-lens billboard (shown instead of secondaryPair for Gaia BH1..BHn)
    this.bhBillboard = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 5.5),
      new THREE.ShaderMaterial({
        uniforms: this.bhUniforms,
        vertexShader: BH_LENS_VERT,
        fragmentShader: BH_LENS_FRAG,
        transparent: true,
        depthWrite: false,
      })
    );
    this.bhBillboard.name = 'GaiaBlackHoleLens';
    this.bhBillboard.frustumCulled = false;
    this.bhBillboard.visible = false;
    this.group.add(this.bhBillboard);

    const makeOrbitLine = (color: number) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(128 * 3), 3));
      const mat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const line = new THREE.LineLoop(geo, mat);
      line.frustumCulled = false;
      return line;
    };

    this.orbitLine1 = makeOrbitLine(0x7cc8ff);
    this.orbitLine2 = makeOrbitLine(0xffb86c);
    this.group.add(this.orbitLine1);
    this.group.add(this.orbitLine2);
  }

  /**
   * Activates a binary star or Gaia Black Hole system at its exact 3D J2000 coordinates
   * and returns a focusable object descriptor for `focusOnObject`.
   */
  activateSystem(sys: BinaryStarSystemRecord): {
    mesh: THREE.Mesh;
    data: { name: string; radius: number };
    type: 'star';
  } {
    this.activeSystem = sys;
    this.hasBeenApproached = false;
    this.baryLocalEq.set(
      sys.x * PARSEC_TO_SCENE,
      sys.z * PARSEC_TO_SCENE,
      -sys.y * PARSEC_TO_SCENE
    );

    const pProf = applyProfileToStarPair(this.primaryPair, sys.primary);
    const isBh = Boolean(sys.secondary.isBlackHole || sys.kind === 'black_hole');

    // Compute balanced visual orbit scale (compressing ultra-wide >60 AU binaries gently while keeping real eccentricity/orientation)
    const aAu = Math.max(0.25, sys.semiMajorAxisAU || 2.0);
    const visualSemiMajorScene =
      aAu <= 30 ? Math.max(85, aAu * AU_TO_SCENE) : (30 + (aAu - 30) ** 0.65 * 6.5) * AU_TO_SCENE;
    this.orbitVisualScale = visualSemiMajorScene / aAu;

    // Component visual radii proportional to real stellar radii AND scaled cleanly to the orbital frame
    // so both stars and relativistic Black Hole photon rings read crisply at default focus distance
    const periScene = visualSemiMajorScene * Math.max(0.14, 1 - sys.ecc);
    const maxSafeRadius = Math.max(12, periScene * 0.28);
    const orbitRefR = visualSemiMajorScene * 0.068;
    const baseR = Math.max(orbitRefR, 6.0 * Math.max(config.sunScale, 0.5));
    const r1Scale = Math.max(
      0.65,
      Math.min(2.4, Math.max(0.1, sys.primary.radius || pProf.defaultSolarRadii) ** 0.32)
    );
    this.primarySceneRadius = Math.min(maxSafeRadius, baseR * r1Scale);
    this.primaryPair.group.scale.setScalar(this.primarySceneRadius);

    if (isBh) {
      this.secondaryPair.group.visible = false;
      this.bhBillboard.visible = true;
      // Relativistic Black Hole Einstein-ring billboard clearly visible beside its orbiting companion star
      this.secondarySceneRadius = Math.min(
        Math.max(maxSafeRadius * 1.45, visualSemiMajorScene * 0.14),
        visualSemiMajorScene * 0.22
      );
      this.bhBillboard.scale.setScalar(this.secondarySceneRadius);
      (this.orbitLine1.material as THREE.LineBasicMaterial).color.setHex(0x8cd0ff);
      (this.orbitLine2.material as THREE.LineBasicMaterial).color.setHex(0xb48cff);
    } else {
      this.bhBillboard.visible = false;
      this.secondaryPair.group.visible = true;
      const sProf = applyProfileToStarPair(this.secondaryPair, sys.secondary);
      const r2Raw = sys.secondary.isWhiteDwarf
        ? this.primarySceneRadius * 0.42 // Crisp compact blazing blue-white dwarf next to primary
        : baseR *
          Math.max(
            0.55,
            Math.min(2.2, Math.max(0.1, sys.secondary.radius || sProf.defaultSolarRadii) ** 0.32)
          );
      this.secondarySceneRadius = Math.min(
        maxSafeRadius,
        Math.max(visualSemiMajorScene * 0.032, r2Raw)
      );
      this.secondaryPair.group.scale.setScalar(this.secondarySceneRadius);
      (this.orbitLine1.material as THREE.LineBasicMaterial).color.setHex(0x7cc8ff);
      (this.orbitLine2.material as THREE.LineBasicMaterial).color.setHex(0xffb86c);
    }

    this.rebuildOrbitEllipses(sys);
    this.group.visible = config.enableBinaryStarOrbits !== false;

    const focusRadius = Math.max(visualSemiMajorScene * 0.52, this.primarySceneRadius * 3.5);
    return {
      mesh: this.barycenterAnchor,
      data: { name: sys.name, radius: focusRadius },
      type: 'star',
    };
  }

  /** Attempts to activate a curated/DR4 binary matching a star's name or HIP ID (returns true if matched). */
  tryActivateForStar(starName?: string, hip?: number): boolean {
    if (config.enableBinaryStarOrbits === false) return false;
    const systems = getLoadedGaiaDr4Binaries();
    if (systems.length === 0) return false;
    const norm = (starName || '').trim().toLowerCase();
    const match = systems.find(
      (s) =>
        (hip && s.hip === hip) ||
        (norm &&
          (s.matchStarName?.toLowerCase() === norm ||
            s.name.toLowerCase() === norm ||
            s.id === norm))
    );
    if (!match) return false;
    this.activateSystem(match);
    return true;
  }

  clear(): void {
    this.activeSystem = null;
    this.hasBeenApproached = false;
    this.group.visible = false;
  }

  private rebuildOrbitEllipses(sys: BinaryStarSystemRecord): void {
    const m1 = Math.max(0.08, sys.primary.mass);
    const m2 = Math.max(0.08, sys.secondary.mass);
    const mTot = m1 + m2;
    const f1 = m2 / mTot; // Primary distance fraction from barycenter
    const f2 = m1 / mTot; // Secondary distance fraction from barycenter

    const pos1 = this.orbitLine1.geometry.getAttribute('position') as THREE.BufferAttribute;
    const pos2 = this.orbitLine2.geometry.getAttribute('position') as THREE.BufferAttribute;
    const n = pos1.count;
    const tmp = new THREE.Vector3();

    for (let i = 0; i < n; i++) {
      const M = (i / n) * Math.PI * 2;
      solveKepler3D(M, sys.semiMajorAxisAU, sys.ecc, sys.incDeg, sys.omegaDeg, sys.OmegaDeg, tmp);
      const sx = tmp.x * this.orbitVisualScale;
      const sy = tmp.y * this.orbitVisualScale;
      const sz = tmp.z * this.orbitVisualScale;
      pos1.setXYZ(i, -sx * f1, -sy * f1, -sz * f1);
      pos2.setXYZ(i, sx * f2, sy * f2, sz * f2);
    }
    pos1.needsUpdate = true;
    pos2.needsUpdate = true;
  }

  update(ctx: FrameUpdateContext): void {
    if (ctx.universeRotation) {
      this.lastUniverseRot.copy(ctx.universeRotation);
    }

    if (!this.activeSystem || config.enableBinaryStarOrbits === false || !ctx.virtualCamPos) {
      this.group.visible = false;
      return;
    }

    // Float64 camera-relative barycenter placement (zero jitter at 15,000+ ly)
    this.baryWorldPos.copy(this.baryLocalEq);
    if (ctx.universeRotation) {
      this.baryWorldPos.applyEuler(ctx.universeRotation);
      this.group.rotation.copy(ctx.universeRotation);
    }
    this.group.position.subVectors(this.baryWorldPos, ctx.virtualCamPos);

    const dist = this.group.position.length();
    const maxVisibleDist = Math.max(
      this.activeSystem.semiMajorAxisAU * this.orbitVisualScale * 45,
      AU_TO_SCENE * 350
    );
    if (dist > maxVisibleDist) {
      this.group.visible = false;
      // Only auto-release after the camera has actually arrived and later flown far away
      if (this.hasBeenApproached && dist > maxVisibleDist * 6) {
        this.activeSystem = null;
        this.hasBeenApproached = false;
      }
      return;
    }

    this.hasBeenApproached = true;
    this.group.visible = true;

    // Advance true 3D Keplerian orbital anomaly from simulation date
    const sys = this.activeSystem;
    const simYear = 2000.0 + (ctx.date.getTime() - J2000_UNIX_MS) / MS_PER_JULIAN_YEAR;
    const periodYears = Math.max(0.01, sys.periodDays / 365.25);
    const meanAnomaly = ((simYear - sys.tPeriYear) / periodYears) * Math.PI * 2;

    solveKepler3D(
      meanAnomaly,
      sys.semiMajorAxisAU,
      sys.ecc,
      sys.incDeg,
      sys.omegaDeg,
      sys.OmegaDeg,
      this.tempRelAu
    );

    const m1 = Math.max(0.08, sys.primary.mass);
    const m2 = Math.max(0.08, sys.secondary.mass);
    const mTot = m1 + m2;
    const f1 = m2 / mTot;
    const f2 = m1 / mTot;

    const sx = this.tempRelAu.x * this.orbitVisualScale;
    const sy = this.tempRelAu.y * this.orbitVisualScale;
    const sz = this.tempRelAu.z * this.orbitVisualScale;

    this.primaryPair.group.position.set(-sx * f1, -sy * f1, -sz * f1);
    if (sys.secondary.isBlackHole || sys.kind === 'black_hole') {
      this.bhBillboard.position.set(sx * f2, sy * f2, sz * f2);
    } else {
      this.secondaryPair.group.position.set(sx * f2, sy * f2, sz * f2);
    }

    // Animate boiling photospheres & relativistic photon ring
    if (!config.stop && config.simulationSpeed !== 0) {
      const dt = Math.min(ctx.delta, 0.1);
      const step = dt * (0.35 + 0.25 * Math.log10(1 + Math.abs(config.simulationSpeed)));
      this.primaryPair.starUniforms.uTime.value += step;
      this.secondaryPair.starUniforms.uTime.value += step;
      this.bhUniforms.uTime.value += dt * 1.1;
    }
  }

  getTelemetry(): BinaryStarTelemetry {
    return {
      catalogLoaded: catalogCache !== null,
      catalogCount: catalogCache?.length ?? 0,
      activeSystemId: this.activeSystem?.id ?? null,
      activeSystemName: this.activeSystem?.name ?? null,
      activeKind: this.activeSystem?.kind ?? null,
      visible: this.group.visible,
    };
  }

  dispose(): void {
    this.primaryPair.sphere.geometry.dispose();
    (this.primaryPair.sphere.material as THREE.Material).dispose();
    this.primaryPair.halo.geometry.dispose();
    (this.primaryPair.halo.material as THREE.Material).dispose();
    this.secondaryPair.sphere.geometry.dispose();
    (this.secondaryPair.sphere.material as THREE.Material).dispose();
    this.secondaryPair.halo.geometry.dispose();
    (this.secondaryPair.halo.material as THREE.Material).dispose();
    this.bhBillboard.geometry.dispose();
    (this.bhBillboard.material as THREE.Material).dispose();
    this.orbitLine1.geometry.dispose();
    (this.orbitLine1.material as THREE.Material).dispose();
    this.orbitLine2.geometry.dispose();
    (this.orbitLine2.material as THREE.Material).dispose();
    this.barycenterAnchor.geometry.dispose();
    (this.barycenterAnchor.material as THREE.Material).dispose();
    this.group.parent?.remove(this.group);
  }
}

let activeBinaryOrbitsInstance: BinaryStarOrbitsController | null = null;

export function setActiveBinaryStarOrbits(ctrl: BinaryStarOrbitsController | null): void {
  activeBinaryOrbitsInstance = ctrl;
}

export function getActiveBinaryStarOrbits(): BinaryStarOrbitsController | null {
  return activeBinaryOrbitsInstance;
}
