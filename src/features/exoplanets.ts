/**
 * @file exoplanets.ts
 * @description Renders 404 confirmed NASA Exoplanet Archive host star systems (651 planets,
 * including Proxima Centauri b/d, TRAPPIST-1 b-h, 51 Pegasi b, Kepler-186f, etc.)
 * anchored at their true 3D J2000 Gaia/Hipparcos positions inside `deepSpace3DGroup`,
 * plus a dynamic 3D planetary system (real orbits, periods, habitable-zone tinting)
 * rendered around whichever exoplanet host star you visit!
 */
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import type { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import { createOrbitLineMaterial } from '../materials/OrbitLineMaterial';
import type { CelestialBodyData, FocusableObject, OriginAwareControls } from '../types';
import { focusOnObject, registerExtraClickTargets, showFocusNotification } from './focusMode';

const DEG2RAD = Math.PI / 180;
const TWO_PI = Math.PI * 2;
const ORBIT_STEPS = 360;

// Shared screen-space resolution for exoplanet Line2 orbit materials (matches systems/orbits.ts)
const exoOrbitResolution = new THREE.Vector2(
  typeof window !== 'undefined' ? window.innerWidth : 1280,
  typeof window !== 'undefined' ? window.innerHeight : 720
);

export function resizeExoplanetOrbits(width: number, height: number): void {
  exoOrbitResolution.set(width, height);
}

export interface ExoplanetRecord {
  name: string;
  periodDays: number;
  aAu: number;
  radiusEarth?: number | null;
  massEarth?: number | null;
  eqTempK?: number | null;
  discYear?: number | null;
}

export interface ExoplanetSystem {
  host: string;
  hip?: string | null;
  hd?: string | null;
  raDeg: number;
  decDeg: number;
  distPc: number;
  vmag?: number | null;
  planets: ExoplanetRecord[];
}

interface ExoplanetsJson {
  hostCount: number;
  planetCount: number;
  systems: ExoplanetSystem[];
}

export function exoplanetHostToScenePos(
  raDeg: number,
  decDeg: number,
  distPc: number,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosD = Math.cos(dec);
  const xEq = distPc * cosD * Math.cos(ra);
  const yEq = distPc * cosD * Math.sin(ra);
  const zEq = distPc * Math.sin(dec);
  // Match stars.ts J2000 equatorial swizzle: (x, z, -y) * PARSEC_TO_SCENE
  return out.set(xEq * PARSEC_TO_SCENE, zEq * PARSEC_TO_SCENE, -yEq * PARSEC_TO_SCENE);
}

function exoplanetColorFromTemp(eqTempK?: number | null, radiusEarth?: number | null): number {
  const t = eqTempK ?? 300;
  if (t > 1200) return 0xff6230; // Molten Lava / Ultra-Hot Jupiter
  if (t > 650) return 0xffa64d; // Warm Gas Giant / Hot Neptune
  if (t >= 200 && t <= 330) {
    return (radiusEarth ?? 1.2) <= 2.2 ? 0x4de0a8 : 0x5ab8ff; // Temperate Rocky / Ocean World
  }
  if (t > 330) return 0xe8c47a; // Warm Desert / Venusian
  return 0x7cb8ff; // Cold Ice / Cryogenic world
}

function createExoplanetMaterial(
  baseColorHex: number,
  eqTempK?: number | null,
  radiusEarth?: number | null,
  seed: number = 0
): THREE.ShaderMaterial {
  const baseColor = new THREE.Color(baseColorHex);
  const isGasGiant = (radiusEarth ?? 1.2) > 2.4;
  const isLava = (eqTempK ?? 300) > 1100;
  const isTemperate = (eqTempK ?? 300) >= 200 && (eqTempK ?? 300) <= 340 && !isGasGiant;
  const atmoColor = isLava
    ? new THREE.Color(0xff5522)
    : isTemperate
      ? new THREE.Color(0x55b8ff)
      : isGasGiant
        ? baseColor.clone().lerp(new THREE.Color(0xffffff), 0.35)
        : baseColor.clone().lerp(new THREE.Color(0x88ccff), 0.45);

  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: baseColor },
      uAtmoColor: { value: atmoColor },
      uLightDirLocal: { value: new THREE.Vector3(-1, 0, 0) },
      uSeed: { value: seed },
      uIsGas: { value: isGasGiant ? 1.0 : 0.0 },
      uIsLava: { value: isLava ? 1.0 : 0.0 },
      uIsTemperate: { value: isTemperate ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vObjNormal;
      varying vec3 vViewNormal;
      varying vec3 vViewPos;
      void main() {
        vObjNormal = normalize(position);
        vViewNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uBaseColor;
      uniform vec3 uAtmoColor;
      uniform vec3 uLightDirLocal;
      uniform float uSeed;
      uniform float uIsGas;
      uniform float uIsLava;
      uniform float uIsTemperate;
      varying vec3 vObjNormal;
      varying vec3 vViewNormal;
      varying vec3 vViewPos;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float vnoise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }
      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = p * 2.05 + vec3(7.1, 3.7, 5.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        #include <logdepthbuf_fragment>
        vec3 n = normalize(vObjNormal);
        vec3 lDir = normalize(uLightDirLocal);
        float ndotl = dot(n, lDir);
        float diff = smoothstep(-0.12, 0.85, ndotl);

        // Procedural planetary surface (gas bands, temperate continents/clouds, or rocky/lava terrain)
        vec3 p = n * (uIsGas > 0.5 ? vec3(2.0, 9.5, 2.0) : vec3(3.4)) + vec3(uSeed * 13.7);
        float f = fbm(p);
        float f2 = fbm(p * 2.3 + vec3(4.2));
        vec3 albedo = uBaseColor;
        if (uIsGas > 0.5) {
          float bands = sin(n.y * 18.0 + f * 3.8) * 0.5 + 0.5;
          albedo = mix(uBaseColor * 0.62, uBaseColor * 1.25 + vec3(0.08), bands * 0.7 + f2 * 0.3);
        } else if (uIsTemperate > 0.5) {
          float land = smoothstep(0.46, 0.58, f);
          vec3 ocean = vec3(0.06, 0.24, 0.48);
          vec3 continent = mix(uBaseColor * 0.85, vec3(0.55, 0.52, 0.36), f2);
          float clouds = smoothstep(0.56, 0.78, fbm(n * 4.8 + vec3(uSeed * 5.1, 1.4, 2.9)));
          float ice = smoothstep(0.76, 0.92, abs(n.y) + (f - 0.5) * 0.14);
          albedo = mix(ocean, continent, land);
          albedo = mix(albedo, vec3(0.92, 0.95, 0.98), max(clouds * 0.65, ice));
        } else {
          albedo = mix(uBaseColor * 0.55, uBaseColor * 1.18, f * 0.75 + f2 * 0.25);
        }

        // Day/night host-star illumination + night-side lava cracks for molten worlds
        vec3 col = albedo * (0.045 + diff * 1.12);
        if (uIsLava > 0.5) {
          float magma = smoothstep(0.62, 0.78, f2) * (1.0 - diff * 0.55);
          col += vec3(1.0, 0.34, 0.06) * magma * 1.1;
        }

        // Subtle Rayleigh/atmospheric Fresnel limb glow on the sunlit crescent
        vec3 vn = normalize(vViewNormal);
        vec3 vd = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(vn, vd), 0.0), 3.2);
        float sunRim = smoothstep(-0.25, 0.35, ndotl);
        col += uAtmoColor * fresnel * (0.12 + 0.55 * sunRim);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    transparent: false,
    depthWrite: true,
    depthTest: true,
  });
}

let cachedSystems: ExoplanetSystem[] | null = null;
let systemsPromise: Promise<ExoplanetSystem[]> | null = null;
let activeExoController: ExoplanetsController | null = null;

export async function loadExoplanetSystems(): Promise<ExoplanetSystem[]> {
  if (cachedSystems) return cachedSystems;
  if (systemsPromise) return systemsPromise;

  systemsPromise = fetch(`${import.meta.env.BASE_URL}assets/data/exoplanets.json`)
    .then((r) => (r.ok ? (r.json() as Promise<ExoplanetsJson>) : null))
    .then((json) => {
      cachedSystems = json?.systems ?? [];
      return cachedSystems;
    })
    .catch(() => []);

  return systemsPromise;
}

export function focusExoplanetSystem(
  sys: ExoplanetSystem,
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  activeExoController?.visitSystem(sys, camera, controls);
}

export function focusExoplanet(
  sys: ExoplanetSystem,
  planetName: string,
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  activeExoController?.visitPlanet(sys, planetName, camera, controls);
}

export function getActiveExoplanetClickTargets(): FocusableObject[] {
  return activeExoController?.getClickTargets() ?? [];
}

export interface ActiveExoplanetPickerState {
  system: ExoplanetSystem;
  hostMesh: THREE.Mesh;
  planets: Array<{ mesh: THREE.Mesh; rec: ExoplanetRecord }>;
}

export function getActiveExoplanetPickerState(): ActiveExoplanetPickerState | null {
  return activeExoController?.getPickerState() ?? null;
}

export class ExoplanetsController {
  public readonly group: THREE.Group;
  private deepSpaceGroup: THREE.Group;
  private markerPoints: THREE.Points | null = null;
  private activeSystemGroup: THREE.Group;
  private activeAnchorMesh: THREE.Mesh;
  private activeSystem: ExoplanetSystem | null = null;
  private activePlanetMeshes: Array<{
    mesh: THREE.Mesh;
    rec: ExoplanetRecord;
    phase0: number;
    orbitR: number;
    pRadius: number;
    planetColor: number;
    planetMaterial: THREE.ShaderMaterial;
    orbitLine: Line2;
    orbitMaterial: LineMaterial;
    totalLength: number;
  }> = [];
  private activeHostPosLocal: THREE.Vector3 = new THREE.Vector3();
  private lastVirtualCamPos: THREE.Vector3 = new THREE.Vector3();
  private lastShowPlanetColors: boolean = config.showPlanetColors;
  private loaded = false;
  private loading = false;

  constructor(deepSpaceGroup: THREE.Group, scene?: THREE.Scene) {
    this.deepSpaceGroup = deepSpaceGroup;
    activeExoController = this;
    registerExtraClickTargets(() => this.getClickTargets());

    this.group = new THREE.Group();
    this.group.name = 'ExoplanetHostsGroup';
    this.group.visible = config.showExoplanets;
    deepSpaceGroup.add(this.group);

    // Mount active 3D exoplanet system directly on Scene (Float64 camera-relative positioning)
    // so planets, orbits & 3D raycasting have zero Float32 precision loss even at 1,000+ light-years!
    this.activeSystemGroup = new THREE.Group();
    this.activeSystemGroup.name = 'ActiveExoplanetSystemGroup';
    this.activeSystemGroup.visible = false;
    (scene ?? deepSpaceGroup).add(this.activeSystemGroup);

    this.activeAnchorMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xffe4b8 })
    );
    this.activeAnchorMesh.name = 'ExoplanetHostAnchor';
    this.activeSystemGroup.add(this.activeAnchorMesh);
  }

  public setVisible(visible: boolean): void {
    config.showExoplanets = visible;
    this.group.visible = visible;
    if (visible && !this.loaded && !this.loading) {
      void this.loadMarkers();
    }
  }

  public async loadMarkers(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const systems = await loadExoplanetSystems();
      const n = systems.length;
      if (n === 0) return;

      const positions = new Float32Array(n * 3);
      const colors = new Float32Array(n * 3);
      const tmp = new THREE.Vector3();

      for (let i = 0; i < n; i++) {
        const s = systems[i];
        exoplanetHostToScenePos(s.raDeg, s.decDeg, s.distPc, tmp);
        positions[i * 3] = tmp.x;
        positions[i * 3 + 1] = tmp.y;
        positions[i * 3 + 2] = tmp.z;

        const hasTemperate = s.planets.some(
          (p) => p.eqTempK != null && p.eqTempK >= 200 && p.eqTempK <= 330
        );
        // Emerald-cyan for habitable-zone systems, soft teal-violet for others
        colors[i * 3] = hasTemperate ? 0.3 : 0.45;
        colors[i * 3 + 1] = hasTemperate ? 0.98 : 0.78;
        colors[i * 3 + 2] = hasTemperate ? 0.75 : 1.0;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      // Crisp ring-sprite shader so exoplanet host stars stand out unmistakably on the sky!
      const mat = new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          attribute vec3 color;
          varying vec3 vColor;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = 11.0;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vColor;
          void main() {
            vec2 p = gl_PointCoord - vec2(0.5);
            float r = length(p);
            float ring = smoothstep(0.46, 0.38, r) * smoothstep(0.24, 0.32, r);
            if (ring < 0.02) discard;
            gl_FragColor = vec4(vColor, ring * 0.88);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      this.markerPoints = new THREE.Points(geo, mat);
      this.markerPoints.frustumCulled = false;
      this.group.add(this.markerPoints);
      this.loaded = true;
    } finally {
      this.loading = false;
    }
  }

  /**
   * Builds the live 3D orbital system around a confirmed exoplanet host star without moving the camera.
   */
  private ensureSystemBuilt(sys: ExoplanetSystem): number {
    if (this.activeSystem === sys && this.activeSystemGroup.visible && this.activePlanetMeshes.length > 0) {
      const maxA = Math.max(0.05, ...sys.planets.map((p) => p.aAu || 0.1));
      const displayScale = Math.max(1.0, Math.min(8.0, 1.2 / maxA)) * AU_TO_SCENE;
      return Math.max(4.0, maxA * displayScale * 0.45);
    }

    // Clear and dispose previous system children (except host anchor)
    for (let i = this.activeSystemGroup.children.length - 1; i >= 0; i--) {
      const c = this.activeSystemGroup.children[i];
      if (c !== this.activeAnchorMesh) {
        this.activeSystemGroup.remove(c);
        const disposable = c as THREE.Object3D & {
          geometry?: THREE.BufferGeometry;
          material?: THREE.Material | THREE.Material[];
        };
        disposable.geometry?.dispose();
        if (Array.isArray(disposable.material)) {
          disposable.material.forEach((m) => {
            m.dispose();
          });
        } else {
          disposable.material?.dispose();
        }
      }
    }
    this.activePlanetMeshes = [];
    this.activeSystem = sys;

    const hostPosLocal = exoplanetHostToScenePos(sys.raDeg, sys.decDeg, sys.distPc);
    this.activeHostPosLocal.copy(hostPosLocal);
    this.activeSystemGroup.visible = true;
    this.syncCameraRelativeTransform();

    // Host star glow + habitable zone reference ring
    const maxA = Math.max(0.05, ...sys.planets.map((p) => p.aAu || 0.1));
    const displayScale = Math.max(1.0, Math.min(8.0, 1.2 / maxA)) * AU_TO_SCENE;

    const useColor = config.showPlanetColors;
    this.lastShowPlanetColors = useColor;

    sys.planets.forEach((rec, idx) => {
      const orbitR = Math.max(2.2, (rec.aAu || 0.1 * (idx + 1)) * displayScale);
      const col = exoplanetColorFromTemp(rec.eqTempK, rec.radiusEarth);

      // Identical Line2 + OrbitLineMaterial shader trail as Solar System orbits (systems/orbits.ts)
      const positions: number[] = [];
      let totalLen = 0;
      let prevX = orbitR;
      let prevZ = 0;
      for (let s = 0; s <= ORBIT_STEPS; s++) {
        const a = (s / ORBIT_STEPS) * TWO_PI;
        const x = Math.cos(a) * orbitR;
        const z = Math.sin(a) * orbitR;
        positions.push(x, 0, z);
        if (s > 0) {
          totalLen += Math.hypot(x - prevX, z - prevZ);
        }
        prevX = x;
        prevZ = z;
      }

      const geometry = new LineGeometry();
      geometry.setPositions(positions);

      const orbitMaterial = createOrbitLineMaterial({
        color: useColor ? col : 0x4488ff,
        opacity: useColor ? 0.9 : 0.6,
        linewidth: 2.5,
        resolution: exoOrbitResolution,
      });
      orbitMaterial.uniforms.uTotalLength.value = totalLen || 1.0;
      orbitMaterial.uniforms.uMode.value = 0.0;

      const orbitLine = new Line2(geometry, orbitMaterial);
      orbitLine.name = `${rec.name}_Orbit`;
      orbitLine.computeLineDistances();
      orbitLine.frustumCulled = false;
      this.activeSystemGroup.add(orbitLine);

      // Exoplanet sphere (clickable in 3D, host-star lit with day/night terminator & atmosphere rim)
      const pRadius = Math.max(0.18, Math.min(0.85, Math.pow(rec.radiusEarth ?? 1.2, 0.38) * 0.24));
      const planetMaterial = createExoplanetMaterial(col, rec.eqTempK, rec.radiusEarth, idx + 1.37);
      const pMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), planetMaterial);
      pMesh.name = rec.name;
      pMesh.scale.setScalar(pRadius);
      pMesh.userData = {
        exoplanet: rec,
        getVirtualPosition: () =>
          this.activeHostPosLocal
            .clone()
            .add(pMesh.position)
            .applyQuaternion(this.deepSpaceGroup.quaternion),
      };
      this.activeSystemGroup.add(pMesh);
      this.activePlanetMeshes.push({
        mesh: pMesh,
        rec,
        phase0: idx * 1.4,
        orbitR,
        pRadius,
        planetColor: col,
        planetMaterial,
        orbitLine,
        orbitMaterial,
        totalLength: totalLen || 1.0,
      });
    });

    // Ensure host anchor reports exact virtual position (accounting for deepSpaceGroup rotation)
    this.activeAnchorMesh.userData.getVirtualPosition = () => {
      return this.activeHostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion);
    };

    this.update(config.date);
    return Math.max(4.0, maxA * displayScale * 0.45);
  }

  /**
   * Builds the live 3D orbital system for a confirmed exoplanet host star and flies to it!
   */
  public visitSystem(
    sys: ExoplanetSystem,
    camera: THREE.Camera,
    controls: OriginAwareControls
  ): void {
    const frameRadius = this.ensureSystemBuilt(sys);
    focusOnObject(
      {
        mesh: this.activeAnchorMesh,
        data: {
          name: `${sys.host} (${sys.planets.length} exoplanet${sys.planets.length === 1 ? '' : 's'})`,
          radius: frameRadius,
        } as CelestialBodyData,
        type: 'star',
      },
      camera,
      controls
    );
    showFocusNotification(
      `Exoplanet System: ${sys.host} (${sys.distPc.toFixed(1)} pc · ${sys.planets.length} planets)`
    );
  }

  /**
   * Ensures the host system is loaded in 3D and flies directly to an individual orbiting exoplanet!
   */
  public visitPlanet(
    sys: ExoplanetSystem,
    planetName: string,
    camera: THREE.Camera,
    controls: OriginAwareControls
  ): void {
    this.ensureSystemBuilt(sys);
    const target = this.activePlanetMeshes.find((item) => item.rec.name === planetName);
    if (!target) {
      this.visitSystem(sys, camera, controls);
      return;
    }

    focusOnObject(
      {
        mesh: target.mesh,
        data: {
          name: target.rec.name,
          radius: target.pRadius,
          isExoplanet: true,
        } as CelestialBodyData & { isExoplanet: boolean },
        type: 'planet',
      },
      camera,
      controls
    );
    const tempStr = target.rec.eqTempK ? ` · ${Math.round(target.rec.eqTempK)} K` : '';
    const radStr = target.rec.radiusEarth ? ` · ${target.rec.radiusEarth.toFixed(2)} R⊕` : '';
    showFocusNotification(`Exoplanet: ${target.rec.name}${radStr}${tempStr}`);
  }

  /**
   * Exposes the currently visible exoplanet system's host star & planets for 3D click picking.
   */
  public getClickTargets(): FocusableObject[] {
    if (!this.activeSystem || !this.activeSystemGroup.visible) return [];
    const maxA = Math.max(0.05, ...this.activeSystem.planets.map((p) => p.aAu || 0.1));
    const displayScale = Math.max(1.0, Math.min(8.0, 1.2 / maxA)) * AU_TO_SCENE;
    const frameRadius = Math.max(4.0, maxA * displayScale * 0.45);

    const targets: FocusableObject[] = [
      {
        mesh: this.activeAnchorMesh,
        data: {
          name: `${this.activeSystem.host} (${this.activeSystem.planets.length} exoplanet${this.activeSystem.planets.length === 1 ? '' : 's'})`,
          radius: frameRadius,
        } as CelestialBodyData,
        type: 'star',
      },
    ];

    for (const item of this.activePlanetMeshes) {
      targets.push({
        mesh: item.mesh,
        data: {
          name: item.rec.name,
          radius: item.pRadius,
          isExoplanet: true,
        } as CelestialBodyData & { isExoplanet: boolean },
        type: 'planet',
      });
    }

    return targets;
  }

  public getPickerState(): ActiveExoplanetPickerState | null {
    if (!this.activeSystem || !this.activeSystemGroup.visible) return null;
    return {
      system: this.activeSystem,
      hostMesh: this.activeAnchorMesh,
      planets: this.activePlanetMeshes.map((item) => ({ mesh: item.mesh, rec: item.rec })),
    };
  }

  private syncCameraRelativeTransform(): void {
    // If mounted directly on Scene, compute exact Float64 camera-relative position (zero Float32 jitter!)
    if (this.activeSystemGroup.parent !== this.deepSpaceGroup) {
      this.activeSystemGroup.quaternion.copy(this.deepSpaceGroup.quaternion);
      const hostWorld = this.activeHostPosLocal
        .clone()
        .applyQuaternion(this.deepSpaceGroup.quaternion);
      this.activeSystemGroup.position.copy(hostWorld).sub(this.lastVirtualCamPos);
    } else {
      this.activeSystemGroup.position.copy(this.activeHostPosLocal);
    }
  }

  public update(date: Date, virtualCamPos?: THREE.Vector3): void {
    if (virtualCamPos) {
      this.lastVirtualCamPos.copy(virtualCamPos);
    }
    if (!this.activeSystem || !this.activeSystemGroup.visible) return;
    this.syncCameraRelativeTransform();
    const days = date.getTime() / 86400000;
    const useColor = config.showPlanetColors;
    const colorChanged = useColor !== this.lastShowPlanetColors;
    if (colorChanged) {
      this.lastShowPlanetColors = useColor;
    }

    for (const item of this.activePlanetMeshes) {
      const period = Math.max(0.5, item.rec.periodDays || 30);
      const angle = item.phase0 + (days / period) * TWO_PI;
      const px = Math.cos(angle) * item.orbitR;
      const pz = Math.sin(angle) * item.orbitR;
      item.mesh.position.set(px, 0, pz);
      // Host star sits at (0,0,0) in activeSystemGroup -> light points from planet toward (-px, 0, -pz)
      item.planetMaterial.uniforms.uLightDirLocal.value.set(-Math.cos(angle), 0, -Math.sin(angle));

      // Sync OrbitLineMaterial glowing head & fading comet tail to live exoplanet position
      const normAngle = (((angle % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
      item.orbitMaterial.uniforms.uCenterDistance.value = normAngle * item.totalLength;
      item.orbitLine.visible = config.showOrbits;

      if (colorChanged) {
        item.orbitMaterial.color.setHex(useColor ? item.planetColor : 0x4488ff);
        item.orbitMaterial.opacity = useColor ? 0.9 : 0.6;
      }
    }
  }
}
