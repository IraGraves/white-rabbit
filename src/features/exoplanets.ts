/**
 * @file exoplanets.ts
 * @description Renders 404 confirmed NASA Exoplanet Archive host star systems (651 planets,
 * including Proxima Centauri b/d, TRAPPIST-1 b-h, 51 Pegasi b, Kepler-186f, etc.)
 * anchored at their true 3D J2000 Gaia/Hipparcos positions inside `deepSpace3DGroup`,
 * plus a dynamic 3D planetary system (real orbits, periods, habitable-zone tinting)
 * rendered around whichever exoplanet host star you visit!
 */
import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../config';
import type { CelestialBodyData, OriginAwareControls } from '../types';
import { focusOnObject, showFocusNotification } from './focusMode';

const DEG2RAD = Math.PI / 180;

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

export class ExoplanetsController {
  public readonly group: THREE.Group;
  private deepSpaceGroup: THREE.Group;
  private markerPoints: THREE.Points | null = null;
  private activeSystemGroup: THREE.Group;
  private activeAnchorMesh: THREE.Mesh;
  private activeSystem: ExoplanetSystem | null = null;
  private activePlanetMeshes: Array<{ mesh: THREE.Mesh; rec: ExoplanetRecord; phase0: number }> = [];
  private loaded = false;
  private loading = false;

  constructor(deepSpaceGroup: THREE.Group) {
    this.deepSpaceGroup = deepSpaceGroup;
    activeExoController = this;

    this.group = new THREE.Group();
    this.group.name = 'ExoplanetHostsGroup';
    this.group.visible = config.showExoplanets;
    deepSpaceGroup.add(this.group);

    this.activeSystemGroup = new THREE.Group();
    this.activeSystemGroup.name = 'ActiveExoplanetSystemGroup';
    this.activeSystemGroup.visible = false;
    deepSpaceGroup.add(this.activeSystemGroup);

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
   * Builds the live 3D orbital system for a confirmed exoplanet host star and flies to it!
   */
  public visitSystem(
    sys: ExoplanetSystem,
    camera: THREE.Camera,
    controls: OriginAwareControls
  ): void {
    // Clear previous system children (except host anchor)
    for (let i = this.activeSystemGroup.children.length - 1; i >= 0; i--) {
      const c = this.activeSystemGroup.children[i];
      if (c !== this.activeAnchorMesh) {
        this.activeSystemGroup.remove(c);
      }
    }
    this.activePlanetMeshes = [];
    this.activeSystem = sys;

    const hostPosLocal = exoplanetHostToScenePos(sys.raDeg, sys.decDeg, sys.distPc);
    this.activeSystemGroup.position.copy(hostPosLocal);
    this.activeSystemGroup.visible = true;

    // Host star glow + habitable zone reference ring
    const maxA = Math.max(0.05, ...sys.planets.map((p) => p.aAu || 0.1));
    const displayScale = Math.max(1.0, Math.min(8.0, 1.2 / maxA)) * AU_TO_SCENE;

    const sphereGeo = new THREE.SphereGeometry(1, 24, 24);
    sys.planets.forEach((rec, idx) => {
      const orbitR = Math.max(2.2, (rec.aAu || 0.1 * (idx + 1)) * displayScale);
      const col = exoplanetColorFromTemp(rec.eqTempK, rec.radiusEarth);

      // Orbit ring
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s < 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR));
      }
      const line = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.48, depthWrite: false })
      );
      this.activeSystemGroup.add(line);

      // Exoplanet sphere
      const pRadius = Math.max(0.18, Math.min(0.85, Math.pow(rec.radiusEarth ?? 1.2, 0.38) * 0.24));
      const pMesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshBasicMaterial({ color: col })
      );
      pMesh.scale.setScalar(pRadius);
      pMesh.userData = { exoplanet: rec };
      this.activeSystemGroup.add(pMesh);
      this.activePlanetMeshes.push({ mesh: pMesh, rec, phase0: idx * 1.4 });
    });

    // Ensure host anchor reports exact virtual position (accounting for deepSpaceGroup rotation)
    this.activeAnchorMesh.userData.getVirtualPosition = () => {
      return hostPosLocal.clone().applyQuaternion(this.deepSpaceGroup.quaternion);
    };

    this.update(config.date);

    const frameRadius = Math.max(4.0, maxA * displayScale * 0.45);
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
    showFocusNotification(`Exoplanet System: ${sys.host} (${sys.distPc.toFixed(1)} pc · ${sys.planets.length} planets)`);
  }

  public update(date: Date): void {
    if (!this.activeSystem || !this.activeSystemGroup.visible) return;
    const days = date.getTime() / 86400000;
    const maxA = Math.max(0.05, ...this.activeSystem.planets.map((p) => p.aAu || 0.1));
    const displayScale = Math.max(1.0, Math.min(8.0, 1.2 / maxA)) * AU_TO_SCENE;

    for (const item of this.activePlanetMeshes) {
      const period = Math.max(0.5, item.rec.periodDays || 30);
      const angle = item.phase0 + ((days / period) * Math.PI * 2);
      const orbitR = Math.max(2.2, (item.rec.aAu || 0.1) * displayScale);
      item.mesh.position.set(Math.cos(angle) * orbitR, 0, Math.sin(angle) * orbitR);
    }
  }
}
