/**
 * @file galacticDeepSky3D.ts
 * @description True 3D Volumetric Galactic Deep-Sky Objects (Nebulae, Open & Globular Star Clusters,
 * Supernova Remnants, and Sagittarius A* Relativistic Black Hole) at exact J2000 3D coordinates.
 *
 * Mounted directly on the root `THREE.Scene` using Float64 camera-relative positioning so objects
 * 440 ly to 26,670 ly away render with razor-sharp precision and ZERO Float32 jitter.
 * Completely inactive (0 GPU/CPU cost) while inside the Solar System; meshes & textures load lazily
 * on demand when approached or visited via Finder "Go To".
 */
import * as THREE from 'three';
import { config } from '../config';
import type { OriginAwareControls } from '../types';
import {
  isSmoothDeepSpaceFlightActive,
  setActiveDeepSpaceTarget,
  startSmoothDeepSpaceFlight,
} from './extragalacticUniverse';
import { exitFocusMode, isFocusModeActive, showFocusNotification } from './focusMode';

import {
  GALACTIC_DSO_3D_CATALOG,
  raDecDistLyToEqScene,
  resolveGalacticDso3DId,
  SCENE_PER_LY,
  type GalacticDsoKind,
  type GalacticDsoSpec,
} from './galactic/catalog';
import {
  buildStarCloudPoints,
  createBlackHoleMaterial,
  createDiffuseNebulaVolumeMaterial,
  createNebulaPhotoSliceMaterial,
  createPlanetaryNebulaMaterial,
  createRadialGlowTexture,
  createStarSparkTexture,
  seededRand,
} from './galactic/materials';
export { GALACTIC_DSO_3D_CATALOG, resolveGalacticDso3DId, type GalacticDsoKind, type GalacticDsoSpec };

interface BuiltDsoNode {
  spec: GalacticDsoSpec;
  group: THREE.Group;
  timeUniforms: Array<{ value: number }>;
  orbiters?: Array<{ mesh: THREE.Object3D; a: number; b: number; speed: number; phase: number; tiltX: number; tiltZ: number }>;
  rotators?: Array<{ obj: THREE.Object3D; speedX: number; speedY: number; speedZ: number }>;
  pulsarSprite?: THREE.Sprite;
}

let activeGalacticDsoController: GalacticDeepSky3DController | null = null;

export function flyToGalacticDso3D(
  dsoIdOrAlias: string,
  controls: OriginAwareControls
): boolean {
  const id = resolveGalacticDso3DId(dsoIdOrAlias);
  if (!id || !activeGalacticDsoController) return false;
  return activeGalacticDsoController.flyTo(id, controls);
}

export function selectGalacticDso3D(
  dsoIdOrAlias: string,
  controls: OriginAwareControls
): boolean {
  const id = resolveGalacticDso3DId(dsoIdOrAlias);
  if (!id || !activeGalacticDsoController) return false;
  return activeGalacticDsoController.selectDso(id, controls);
}

export function pickGalacticDsoAtScreen(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  maxPx = 28
): GalacticDsoSpec | null {
  return activeGalacticDsoController?.pickAtScreen(clientX, clientY, camera, maxPx) ?? null;
}

export function formatGalacticDsoKind(kind: GalacticDsoKind): string {
  switch (kind) {
    case 'emission_nebula':
      return 'Emission Nebula';
    case 'supernova':
      return 'Supernova Remnant';
    case 'planetary_ring':
    case 'planetary_helix':
    case 'planetary_dumbbell':
      return 'Planetary Nebula';
    case 'open_cluster':
      return 'Open Star Cluster';
    case 'double_cluster':
      return 'Double Open Cluster';
    case 'globular_cluster':
      return 'Globular Star Cluster';
    case 'blackhole':
      return 'Black Hole';
    case 'pulsar':
      return 'Pulsar';
    case 'binary_system':
      return 'Binary Star System';
    case 'hypergiant':
      return 'Hypergiant Star';
    case 'pinwheel_wr':
      return 'Wolf-Rayet Pinwheel';
    case 'homunculus':
      return 'Bipolar Nebula';
  }
}

const SKY_EXTENDED_NEBULA_IDS = new Set([
  'm42',
  'm45',
  'm8',
  'm16',
  'm17',
  'm20',
  'm78',
  'ngc3372',
  'rosette',
  'ngc7000',
  'ngc1499',
  'ic1805',
  'horsehead',
  'ngc2024',
  'ngc1977',
  'veil',
  'tarantula',
  'ngc104',
]);

export class GalacticDeepSky3DController {
  private readonly root: THREE.Group;
  private readonly texLoader = new THREE.TextureLoader();
  private readonly sparkTex: THREE.CanvasTexture | null;
  private readonly softGlowTex: THREE.CanvasTexture | null;
  private readonly eqPositions = new Map<string, THREE.Vector3>();
  private readonly builtCache = new Map<string, BuiltDsoNode>();
  private activeId: string | null = null;
  private pinnedId: string | null = null;
  private elapsedSec = 0;
  private readonly lastVirtualCam = new THREE.Vector3();
  private readonly tmpDir = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    activeGalacticDsoController = this;
    this.root = new THREE.Group();
    this.root.name = 'GalacticDeepSky3DGroup';
    this.root.visible = false;
    scene.add(this.root);

    this.sparkTex = createStarSparkTexture();
    this.softGlowTex = createRadialGlowTexture('rgba(255,255,255,0.95)', 'rgba(180,225,255,0.42)');

    for (const spec of GALACTIC_DSO_3D_CATALOG) {
      this.eqPositions.set(spec.id, raDecDistLyToEqScene(spec.raDeg, spec.decDeg, spec.distLy));
    }
  }

  private getVirtualPos(spec: GalacticDsoSpec): THREE.Vector3 {
    const eq = this.eqPositions.get(spec.id) ?? new THREE.Vector3();
    const out = eq.clone();
    if (config.referencePlane === 'Ecliptic') {
      out.applyEuler(new THREE.Euler(THREE.MathUtils.degToRad(-23.44), 0, 0));
    }
    return out;
  }

  public isActive(): boolean {
    return this.root.visible && this.activeId !== null;
  }

  private buildDeepSpaceTarget(spec: GalacticDsoSpec, controls: OriginAwareControls) {
    const targetVirtual = this.getVirtualPos(spec);
    return {
      id: `galacticdso:${spec.id}`,
      name: spec.name,
      kind: formatGalacticDsoKind(spec.kind),
      distMly: spec.distLy / 1_000_000,
      diameterMly: spec.diameterLy / 1_000_000,
      summary: spec.summary,
      getWorldPosition: (out: THREE.Vector3, cam?: THREE.Camera) => {
        if (this.root.visible && this.activeId === spec.id) {
          const node = this.builtCache.get(spec.id);
          if (node) {
            node.group.getWorldPosition(out);
            return true;
          }
        }
        // On the sky backdrop (e.g. from Solar System): project along exact J2000 sky direction
        const liveTarget = this.getVirtualPos(spec);
        out.copy(liveTarget).sub(this.lastVirtualCam);
        if (out.lengthSq() < 1e-9) return false;
        out.normalize().multiplyScalar(500);
        if (cam) out.add(cam.position);
        return true;
      },
      getWorldRadius: () => {
        if (this.root.visible && this.activeId === spec.id) {
          return 12.0;
        }
        return SKY_EXTENDED_NEBULA_IDS.has(spec.id) ? 14.0 : 9.0;
      },
      getDistanceScene: (vCam: THREE.Vector3) => vCam.distanceTo(targetVirtual),
      refocus: () => {
        this.flyTo(spec.id, controls);
      },
    };
  }

  /** Selects a Galactic 3D DSO on the sky backdrop without moving the camera (Reticle + Info + Fly To bar). */
  public selectDso(id: string, controls: OriginAwareControls): boolean {
    const spec = GALACTIC_DSO_3D_CATALOG.find((s) => s.id === id);
    if (!spec) return false;
    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }
    setActiveDeepSpaceTarget(this.buildDeepSpaceTarget(spec, controls));
    return true;
  }

  /** Picks a visible Galactic 3D DSO (e.g. M42 Orion Nebula on the ESO Milky Way sky panorama or in 3D space). */
  public pickAtScreen(
    clientX: number,
    clientY: number,
    camera: THREE.Camera,
    maxPx = 28
  ): GalacticDsoSpec | null {
    // Only pick galactic nebulae while inside the Milky Way (< 45,000 ly from Sun)
    const camDistLy = this.lastVirtualCam.length() / SCENE_PER_LY;
    if (camDistLy > 45_000) return null;
    if (config.showMilkyWay === false && !config.showDeepSky && !this.root.visible) return null;

    const w = window.innerWidth;
    const h = window.innerHeight;
    let best: GalacticDsoSpec | null = null;
    let bestDist = Infinity;

    for (let i = 0; i < GALACTIC_DSO_3D_CATALOG.length; i++) {
      const spec = GALACTIC_DSO_3D_CATALOG[i];
      if (this.root.visible && this.activeId === spec.id) {
        const node = this.builtCache.get(spec.id);
        if (node) {
          node.group.getWorldPosition(this.tmpDir);
        } else {
          continue;
        }
      } else {
        const vPos = this.getVirtualPos(spec);
        this.tmpDir.copy(vPos).sub(this.lastVirtualCam);
        if (this.tmpDir.lengthSq() < 1e-9) continue;
        this.tmpDir.normalize().multiplyScalar(500).add(camera.position);
      }

      this.tmpProj.copy(this.tmpDir).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) continue;
      const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
      const d = Math.hypot(clientX - sx, clientY - sy);
      let hitRadius = SKY_EXTENDED_NEBULA_IDS.has(spec.id) ? Math.max(maxPx, 36) : maxPx;
      if (!this.root.visible && SKY_EXTENDED_NEBULA_IDS.has(spec.id) && camera instanceof THREE.PerspectiveCamera) {
        const pxPerRad = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
        const apparentRad = Math.atan((spec.diameterLy * 0.65) / Math.max(spec.distLy, 1));
        hitRadius = Math.max(hitRadius, Math.min(75, apparentRad * pxPerRad * 1.45));
      }
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        best = spec;
      }
    }
    return best;
  }

  public flyTo(id: string, controls: OriginAwareControls): boolean {
    const spec = GALACTIC_DSO_3D_CATALOG.find((s) => s.id === id);
    if (!spec) return false;

    if (isFocusModeActive()) {
      exitFocusMode(controls, true);
    }

    this.pinnedId = spec.id;
    const targetVirtual = this.getVirtualPos(spec);
    const distMult =
      spec.kind === 'pulsar'
        ? 2.25
        : spec.kind === 'blackhole'
          ? 1.75
          : spec.kind === 'binary_system'
            ? 1.85
            : 1.45;
    const viewDist = spec.diameterLy * SCENE_PER_LY * distMult;
    const viewDir =
      spec.kind === 'blackhole'
        ? new THREE.Vector3(0.15, 0.24, 0.96).normalize()
        : spec.kind === 'pinwheel_wr'
          ? new THREE.Vector3(0.22, 0.88, 0.42).normalize()
          : spec.kind === 'planetary_ring' || spec.kind === 'planetary_helix'
            ? new THREE.Vector3(0.28, 0.22, 0.93).normalize()
            : new THREE.Vector3(0.32, 0.24, 0.91).normalize();

    const camPos = targetVirtual.clone().addScaledVector(viewDir, viewDist);
    setActiveDeepSpaceTarget(this.buildDeepSpaceTarget(spec, controls));
    startSmoothDeepSpaceFlight(controls, targetVirtual, camPos, 1350);

    showFocusNotification(
      `✨ ${spec.name} · ${formatGalacticDsoKind(spec.kind)} · ${spec.distLy.toLocaleString('en-US')} ly`
    );
    return true;
  }

  /**
   * Lazily loads a real NASA/ESA/Hubble/JWST/ESO WebP photograph and mounts 4 depth-angled
   * grazing-fade slices inside the 3D volume so orbiting 360° shows crisp photographic detail
   * blended seamlessly with the volumetric shader and 3D starfield.
   */
  private attachPhotoSlices(
    group: THREE.Group,
    textureFile: string | undefined,
    planeSize = 1.85,
    primaryOpacity = 0.88
  ): void {
    if (!textureFile) return;
    const url = `${import.meta.env.BASE_URL}assets/dso/${textureFile}`;
    this.texLoader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const planeGeo = new THREE.PlaneGeometry(planeSize, planeSize);
      const orientations: Array<[number, number, number, number, number]> = [
        // [rx, ry, rz, zOffset, opacity]
        [0, 0, 0, 0.0, primaryOpacity],
        [0.12, Math.PI * 0.34, 0.22, 0.08, primaryOpacity * 0.59],
        [-0.18, -Math.PI * 0.34, -0.15, -0.08, primaryOpacity * 0.59],
        [Math.PI * 0.44, 0.18, 0.3, 0.0, primaryOpacity * 0.43],
      ];
      for (const [rx, ry, rz, zOff, op] of orientations) {
        const slice = new THREE.Mesh(planeGeo, createNebulaPhotoSliceMaterial(tex, op));
        slice.rotation.set(rx, ry, rz);
        slice.position.z = zOff;
        slice.frustumCulled = false;
        group.add(slice);
      }
    });
  }

  private getOrBuildNode(spec: GalacticDsoSpec): BuiltDsoNode {
    const existing = this.builtCache.get(spec.id);
    if (existing) return existing;

    const group = new THREE.Group();
    group.name = `GalacticDSO_${spec.id}`;
    const timeUniforms: Array<{ value: number }> = [];
    const node: BuiltDsoNode = { spec, group, timeUniforms };

    // All internal geometry is normalized to radius ~1.0 (scaled dynamically to render-space diameter)
    const boxGeo = new THREE.BoxGeometry(2.0, 2.0, 2.0);
    const seed = Array.from(spec.id).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 1337);

    if (spec.kind === 'blackhole') {
      const bhMat = createBlackHoleMaterial();
      timeUniforms.push(bhMat.uniforms.uTime);
      const bhMesh = new THREE.Mesh(boxGeo, bhMat);
      bhMesh.frustumCulled = false;
      group.add(bhMesh);

      const rand = seededRand(seed);
      const orbiters: BuiltDsoNode['orbiters'] = [];

      // Relativistic bipolar jets with soft longitudinal & radial fade for active X-ray binary / microquasar black holes
      if (spec.id === 'cygnus_x1' || spec.id === 'v404_cyg') {
        const jetGeo = new THREE.ConeGeometry(0.14, 2.5, 24, 1, true);
        const jetMat = new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(spec.id === 'v404_cyg' ? 0x84e0ff : 0x56b8ff) },
          },
          vertexShader: /* glsl */ `
            #include <common>
            #include <logdepthbuf_pars_vertex>
            varying vec2 vUv;
            varying float vEdge;
            void main() {
              vUv = uv;
              vec3 vn = normalize(normalMatrix * normal);
              vec3 vv = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
              vEdge = pow(abs(dot(vn, vv)), 1.6);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              #include <logdepthbuf_vertex>
            }
          `,
          fragmentShader: /* glsl */ `
            #include <logdepthbuf_pars_fragment>
            uniform vec3 uColor;
            varying vec2 vUv;
            varying float vEdge;
            void main() {
              #include <logdepthbuf_fragment>
              float fadeTip = smoothstep(0.0, 0.82, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
              float a = fadeTip * vEdge * 0.52;
              if (a < 0.005) discard;
              gl_FragColor = vec4(uColor, a);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        });
        const jetTop = new THREE.Mesh(jetGeo, jetMat);
        jetTop.position.y = 1.54;
        jetTop.rotation.x = Math.PI;
        group.add(jetTop);
        const jetBot = new THREE.Mesh(jetGeo, jetMat);
        jetBot.position.y = -1.54;
        group.add(jetBot);
      }

      if (spec.id === 'sgr_a') {
        // Orbiting S-stars (S2, S1, S38, S55, etc.) around Sgr A*!
        for (let i = 0; i < 14; i++) {
          const a = 0.65 + rand() * 0.85;
          const b = a * (0.45 + rand() * 0.42);
          const tiltX = (rand() - 0.5) * 2.4;
          const tiltZ = (rand() - 0.5) * 2.4;
          const speed = 0.35 + rand() * 0.85;
          const phase = rand() * Math.PI * 2;

          const pts: THREE.Vector3[] = [];
          const qTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, 0, tiltZ));
          for (let s = 0; s <= 48; s++) {
            const th = (s / 48) * Math.PI * 2;
            pts.push(new THREE.Vector3(Math.cos(th) * a, 0, Math.sin(th) * b).applyQuaternion(qTilt));
          }
          const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
          const orbitLine = new THREE.Line(
            orbitGeo,
            new THREE.LineBasicMaterial({
              color: i === 0 ? 0x99d8ff : 0x5588bb,
              transparent: true,
              opacity: i === 0 ? 0.35 : 0.14,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          group.add(orbitLine);

          const starSpr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.sparkTex ?? undefined,
              color: i % 3 === 0 ? 0x9fd2ff : 0xfff2d6,
              transparent: true,
              opacity: 0.95,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          starSpr.scale.setScalar(i === 0 ? 0.095 : 0.055 + rand() * 0.03);
          group.add(starSpr);
          orbiters.push({ mesh: starSpr, a, b, speed, phase, tiltX, tiltZ });
        }
      } else {
        // Stellar binary companion star orbiting Cygnus X-1 / Gaia BH1 / Gaia BH3 / V404 Cygni
        const compColor =
          spec.id === 'cygnus_x1' ? 0x76c8ff : spec.id === 'gaia_bh1' ? 0xffe49c : 0xffb86c;
        const compR = spec.id === 'cygnus_x1' ? 0.14 : 0.11;
        const compMat = new THREE.ShaderMaterial({
          uniforms: {
            uCoreColor: { value: new THREE.Color(compColor).lerp(new THREE.Color(0xffffff), 0.45) },
            uLimbColor: { value: new THREE.Color(compColor) },
          },
          vertexShader: /* glsl */ `
            #include <common>
            #include <logdepthbuf_pars_vertex>
            varying vec3 vN;
            varying vec3 vV;
            void main() {
              vN = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vV = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
              #include <logdepthbuf_vertex>
            }
          `,
          fragmentShader: /* glsl */ `
            #include <common>
            #include <logdepthbuf_pars_fragment>
            uniform vec3 uCoreColor;
            uniform vec3 uLimbColor;
            varying vec3 vN;
            varying vec3 vV;
            void main() {
              #include <logdepthbuf_fragment>
              float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
              float limb = 0.42 + 0.58 * pow(mu, 0.55);
              vec3 col = mix(uLimbColor, uCoreColor, pow(mu, 0.7)) * limb * 1.15;
              gl_FragColor = vec4(col, 1.0);
            }
          `,
        });
        const compMesh = new THREE.Mesh(new THREE.SphereGeometry(compR, 28, 28), compMat);
        if (this.softGlowTex) {
          const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.softGlowTex,
              color: compColor,
              transparent: true,
              opacity: 0.78,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          halo.scale.setScalar(compR * 5.2);
          compMesh.add(halo);
        }
        group.add(compMesh);
        orbiters.push({ mesh: compMesh, a: 1.45, b: 1.2, speed: 0.55, phase: 0.4, tiltX: 0.18, tiltZ: 0.08 });
      }
      node.orbiters = orbiters;
    } else if (spec.kind === 'pulsar') {
      // Blazing limb-darkened neutron star / magnetar core with glowing magnetic polar caps + sweeping lighthouse beams
      const nsCoreMat = new THREE.ShaderMaterial({
        uniforms: {
          uCoreColor: { value: new THREE.Color(spec.coreColor) },
          uPrimaryColor: { value: new THREE.Color(spec.primaryColor) },
        },
        vertexShader: /* glsl */ `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vLocalN;
          varying vec3 vViewN;
          varying vec3 vViewDir;
          void main() {
            vLocalN = normalize(position);
            vViewN = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          #include <logdepthbuf_pars_fragment>
          uniform vec3 uCoreColor;
          uniform vec3 uPrimaryColor;
          varying vec3 vLocalN;
          varying vec3 vViewN;
          varying vec3 vViewDir;
          void main() {
            #include <logdepthbuf_fragment>
            float mu = clamp(dot(normalize(vViewN), normalize(vViewDir)), 0.0, 1.0);
            float polarCap = smoothstep(0.62, 0.96, abs(vLocalN.y));
            float limb = 0.38 + 0.62 * pow(mu, 0.6);
            vec3 col = mix(uPrimaryColor, uCoreColor, clamp(pow(mu, 0.65) * 0.72 + polarCap * 0.65, 0.0, 1.0));
            col *= limb * (1.05 + polarCap * 0.35);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 32), nsCoreMat);
      group.add(coreMesh);
      if (this.softGlowTex) {
        const coreGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.softGlowTex,
            color: spec.primaryColor,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        coreGlow.scale.setScalar(0.68);
        group.add(coreGlow);
        node.pulsarSprite = coreGlow;
      }

      const rotorGroup = new THREE.Group();
      const magGroup = new THREE.Group();
      magGroup.rotation.z = 0.66;
      rotorGroup.add(magGroup);

      const coneGeo = new THREE.ConeGeometry(0.36, 2.3, 28, 1, true);
      const coneMat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(spec.primaryColor) },
          uCoreColor: { value: new THREE.Color(spec.coreColor) },
        },
        vertexShader: /* glsl */ `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 vUv;
          varying float vEdge;
          void main() {
            vUv = uv;
            vec3 vn = normalize(normalMatrix * normal);
            vec3 vv = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
            vEdge = pow(abs(dot(vn, vv)), 1.75);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          #include <logdepthbuf_pars_fragment>
          uniform vec3 uColor;
          uniform vec3 uCoreColor;
          varying vec2 vUv;
          varying float vEdge;
          void main() {
            #include <logdepthbuf_fragment>
            // Cone apex is vUv.y = 1.0 (near neutron star), wide rim is vUv.y = 0.0 -> fade smoothly to 0!
            float along = pow(clamp(vUv.y, 0.0, 1.0), 1.45) * smoothstep(0.0, 0.32, vUv.y);
            vec3 col = mix(uColor, uCoreColor, smoothstep(0.55, 1.0, vUv.y) * 0.7);
            float a = along * vEdge * 0.72;
            if (a < 0.005) discard;
            gl_FragColor = vec4(col, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const coneTop = new THREE.Mesh(coneGeo, coneMat);
      coneTop.position.y = 1.15;
      coneTop.rotation.x = Math.PI;
      magGroup.add(coneTop);
      const coneBot = new THREE.Mesh(coneGeo, coneMat);
      coneBot.position.y = -1.15;
      magGroup.add(coneBot);

      const loopCount = spec.id === 'sgr_1806_20' ? 16 : 10;
      for (let i = 0; i < loopCount; i++) {
        const az = (i / loopCount) * Math.PI * 2;
        const pts: THREE.Vector3[] = [];
        const rMax = spec.id === 'sgr_1806_20' ? 0.95 : 0.78;
        for (let s = 0; s <= 40; s++) {
          const theta = (s / 40) * Math.PI;
          const r = rMax * Math.sin(theta) * Math.sin(theta);
          const twist = spec.id === 'sgr_1806_20' ? Math.cos(theta) * 0.65 : 0;
          pts.push(
            new THREE.Vector3(
              r * Math.sin(theta) * Math.cos(az + twist),
              r * Math.cos(theta),
              r * Math.sin(theta) * Math.sin(az + twist)
            )
          );
        }
        const loopLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({
            color: i % 2 === 0 ? spec.secondaryColor : spec.primaryColor,
            transparent: true,
            opacity: spec.id === 'sgr_1806_20' ? 0.62 : 0.38,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        magGroup.add(loopLine);
      }

      group.add(rotorGroup);
      const spinSpeed = spec.id === 'crab_pulsar' ? 4.8 : spec.id === 'vela_pulsar' ? 2.6 : 1.4;
      node.rotators = [{ obj: rotorGroup, speedX: 0, speedY: spinSpeed, speedZ: 0 }];
    } else if (spec.kind === 'binary_system') {
      const orbiters: BuiltDsoNode['orbiters'] = [];
      const makeStar = (r: number, colHex: number, glowScale: number, starSeed: number) => {
        const limbCol = new THREE.Color(colHex);
        const coreCol = limbCol.clone().lerp(new THREE.Color(0xffffff), 0.48);
        const starMat = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uCoreColor: { value: coreCol },
            uLimbColor: { value: limbCol },
            uSeed: { value: starSeed },
          },
          vertexShader: /* glsl */ `
            #include <common>
            #include <logdepthbuf_pars_vertex>
            varying vec3 vPos;
            varying vec3 vN;
            varying vec3 vV;
            void main() {
              vPos = normalize(position);
              vN = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vV = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
              #include <logdepthbuf_vertex>
            }
          `,
          fragmentShader: /* glsl */ `
            #include <logdepthbuf_pars_fragment>
            uniform float uTime;
            uniform vec3 uCoreColor;
            uniform vec3 uLimbColor;
            uniform float uSeed;
            varying vec3 vPos;
            varying vec3 vN;
            varying vec3 vV;
            float h3(vec3 p) {
              p = fract(p * 0.3183099 + 0.1);
              p *= 17.0;
              return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
            }
            float n3(vec3 x) {
              vec3 i = floor(x);
              vec3 f = fract(x);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(mix(h3(i+vec3(0,0,0)), h3(i+vec3(1,0,0)), f.x),
                    mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
                mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x),
                    mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y),
                f.z
              );
            }
            void main() {
              #include <logdepthbuf_fragment>
              float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
              vec3 p = vPos * 9.5 + vec3(uSeed, uTime * 0.14, -uSeed * 0.7);
              float gran = 0.55 * n3(p) + 0.30 * n3(p * 2.2) + 0.15 * n3(p * 4.6);
              float limb = 0.36 + 0.64 * pow(mu, 0.58);
              vec3 col = mix(uLimbColor * 0.78, uCoreColor, clamp(pow(mu, 0.62) * 0.75 + (gran - 0.35) * 0.55, 0.0, 1.0));
              col *= limb * (0.95 + 0.25 * gran);
              gl_FragColor = vec4(col, 1.0);
            }
          `,
        });
        timeUniforms.push(starMat.uniforms.uTime);
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 32), starMat);
        if (this.softGlowTex) {
          const spr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.softGlowTex,
              color: colHex,
              transparent: true,
              opacity: 0.78,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          spr.scale.setScalar(r * glowScale);
          m.add(spr);
        }
        return m;
      };
      const addOrbitTrace = (a: number, b: number, colHex: number, tiltX = 0, tiltZ = 0) => {
        const pts: THREE.Vector3[] = [];
        const qTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, 0, tiltZ));
        for (let s = 0; s <= 96; s++) {
          const th = (s / 96) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(th) * a, 0, Math.sin(th) * b).applyQuaternion(qTilt));
        }
        group.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(pts),
            new THREE.LineBasicMaterial({
              color: colHex,
              transparent: true,
              opacity: 0.32,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          )
        );
      };

      const starA = makeStar(spec.id === 'sirius_ab' ? 0.24 : 0.2, spec.primaryColor, 5.2, 1.7);
      const starB = makeStar(spec.id === 'sirius_ab' ? 0.065 : 0.15, spec.secondaryColor, 5.0, 4.3);
      group.add(starA, starB);
      addOrbitTrace(0.45, 0.38, spec.primaryColor);
      addOrbitTrace(0.75, 0.63, spec.secondaryColor);
      orbiters.push(
        { mesh: starA, a: 0.45, b: 0.38, speed: 0.55, phase: 0, tiltX: 0, tiltZ: 0 },
        { mesh: starB, a: 0.75, b: 0.63, speed: 0.55, phase: Math.PI, tiltX: 0, tiltZ: 0 }
      );
      if (spec.id === 'alpha_centauri') {
        const prox = makeStar(0.06, spec.coreColor, 5.8, 7.9);
        group.add(prox);
        addOrbitTrace(1.38, 1.32, 0xff5a3c, 0.22, 0.12);
        orbiters.push({ mesh: prox, a: 1.38, b: 1.32, speed: 0.14, phase: 1.1, tiltX: 0.22, tiltZ: 0.12 });
      }
      node.orbiters = orbiters;
    } else if (spec.kind === 'hypergiant') {
      const hgMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCol1: { value: new THREE.Color(spec.primaryColor) },
          uCol2: { value: new THREE.Color(spec.secondaryColor) },
          uCore: { value: new THREE.Color(spec.coreColor) },
        },
        vertexShader: /* glsl */ `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vPos;
          varying vec3 vNorm;
          varying vec3 vView;
          void main() {
            vPos = normalize(position);
            vNorm = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: /* glsl */ `
          #include <logdepthbuf_pars_fragment>
          uniform float uTime;
          uniform vec3 uCol1;
          uniform vec3 uCol2;
          uniform vec3 uCore;
          varying vec3 vPos;
          varying vec3 vNorm;
          varying vec3 vView;

          float h3(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
          }
          float n3(vec3 x) {
            vec3 i = floor(x);
            vec3 f = fract(x);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(mix(h3(i+vec3(0,0,0)), h3(i+vec3(1,0,0)), f.x),
                  mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
              mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x),
                  mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y),
              f.z
            );
          }
          float fbm(vec3 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 5; i++) {
              v += a * n3(p);
              p = p * 2.08 + vec3(1.9, -1.4, 2.3);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            #include <logdepthbuf_fragment>
            // Boiling multi-scale convective supergranulation (VLT/Betelgeuse-grade red hypergiant surface)
            vec3 drift = vec3(uTime * 0.06, -uTime * 0.04, uTime * 0.05);
            vec3 warp = vec3(
              fbm(vPos * 3.8 + drift),
              fbm(vPos * 3.8 + vec3(4.1, -2.7, 1.3) - drift * 0.7),
              fbm(vPos * 3.8 + vec3(-1.8, 3.2, -4.4) + drift * 0.5)
            );
            float superCell = fbm(vPos * 5.2 + warp * 1.45);
            float fineGran = fbm(vPos * 15.0 - warp * 0.8 + drift * 1.6);
            // Dark cool magnetic convection lanes + blazing upwelling plasma plumes
            float lanes = smoothstep(0.26, 0.72, superCell * 0.72 + fineGran * 0.34);
            float hotspots = smoothstep(0.64, 0.92, superCell * 0.65 + fineGran * 0.45);

            float mu = clamp(dot(normalize(vNorm), normalize(vView)), 0.0, 1.0);
            float limb = pow(mu, 0.52);
            float chromoRim = pow(1.0 - mu, 3.2) * (0.55 + 0.45 * fineGran);

            vec3 darkSpot = uCol1 * 0.22;
            vec3 col = mix(darkSpot, uCol1, smoothstep(0.05, 0.55, lanes));
            col = mix(col, uCol2, smoothstep(0.42, 0.85, lanes));
            col = mix(col, uCore, hotspots * (0.45 + 0.55 * limb));
            col *= 0.38 + 0.82 * limb;
            // Fiery chromospheric limb glow
            col += mix(uCol1, uCol2, 0.5) * chromoRim * 0.85;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      timeUniforms.push(hgMat.uniforms.uTime);
      const starMesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 64, 64), hgMat);
      group.add(starMesh);
      if (this.softGlowTex) {
        const dustShell = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.softGlowTex,
            color: spec.primaryColor,
            transparent: true,
            opacity: 0.56,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        dustShell.scale.setScalar(2.65);
        group.add(dustShell);
      }
      node.rotators = [{ obj: starMesh, speedX: 0, speedY: 0.06, speedZ: 0 }];
    } else if (spec.kind === 'pinwheel_wr') {
      const spiralGroup = new THREE.Group();
      const count = 3200;
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const rand = seededRand(seed);
      const cHot = new THREE.Color(spec.coreColor);
      const cMid = new THREE.Color(spec.primaryColor);
      const cOuter = new THREE.Color(spec.secondaryColor);
      const tmpC = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const theta = t * Math.PI * 5.6;
        const r = 0.06 + t * 0.96 + (rand() - 0.5) * (0.03 + t * 0.12);
        const y = (rand() - 0.5) * (0.03 + t * 0.14);
        pos[i * 3] = Math.cos(theta) * r;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = Math.sin(theta) * r;
        tmpC.copy(cHot).lerp(cMid, Math.min(1, t * 1.55)).lerp(cOuter, Math.max(0, t * 1.35 - 0.35));
        const b = 1.0 - t * 0.55;
        col[i * 3] = tmpC.r * b;
        col[i * 3 + 1] = tmpC.g * b;
        col[i * 3 + 2] = tmpC.b * b;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pMat = new THREE.PointsMaterial({
        size: 7.0,
        sizeAttenuation: false,
        vertexColors: true,
        map: this.softGlowTex ?? undefined,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      spiralGroup.add(new THREE.Points(pGeo, pMat));
      if (this.sparkTex) {
        const core = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sparkTex,
            color: 0xffffff,
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        core.scale.setScalar(0.28);
        spiralGroup.add(core);
      }
      group.add(spiralGroup);
      node.rotators = [{ obj: spiralGroup, speedX: 0, speedY: 0.45, speedZ: 0 }];
    } else if (spec.kind === 'homunculus') {
      if (!spec.textureFile) {
        const mat = createPlanetaryNebulaMaterial(2, spec.primaryColor, spec.secondaryColor);
        timeUniforms.push(mat.uniforms.uTime);
        const volMesh = new THREE.Mesh(boxGeo, mat);
        volMesh.rotation.z = 0.55;
        volMesh.frustumCulled = false;
        group.add(volMesh);

        const skirtGeo = new THREE.RingGeometry(0.16, 0.72, 48);
        const skirtMat = new THREE.MeshBasicMaterial({
          color: spec.secondaryColor,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const skirt = new THREE.Mesh(skirtGeo, skirtMat);
        skirt.rotation.x = Math.PI / 2;
        skirt.rotation.y = 0.55;
        group.add(skirt);
      } else {
        this.attachPhotoSlices(group, spec.textureFile, 1.85, 0.94);
      }

      if (this.sparkTex) {
        const core = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sparkTex,
            color: spec.coreColor,
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        core.scale.setScalar(0.24);
        group.add(core);
      }
    } else if (
      spec.kind === 'planetary_ring' ||
      spec.kind === 'planetary_helix' ||
      spec.kind === 'planetary_dumbbell'
    ) {
      if (!spec.textureFile) {
        const mode: 0 | 1 | 2 =
          spec.kind === 'planetary_ring' ? 0 : spec.kind === 'planetary_helix' ? 1 : 2;
        const mat = createPlanetaryNebulaMaterial(mode, spec.primaryColor, spec.secondaryColor);
        timeUniforms.push(mat.uniforms.uTime);
        const volMesh = new THREE.Mesh(boxGeo, mat);
        volMesh.frustumCulled = false;
        group.add(volMesh);
      } else {
        // Authentic Hubble/JWST/ESO planetary nebula photo slices in 3D depth without obscuring procedural sphere halo
        this.attachPhotoSlices(group, spec.textureFile, 1.88, 0.94);
      }

      // Blazing hot central White Dwarf star
      if (this.sparkTex) {
        const wd = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.sparkTex,
            color: spec.coreColor,
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        wd.scale.setScalar(0.14);
        group.add(wd);
      }

      // Faint background & embedded foreground stars for 3D depth parallax
      group.add(buildStarCloudPoints(90, 1.35, seed + 17, 'open', 0xd8ecff, 0xffe4b8, this.sparkTex));
    } else if (spec.kind === 'emission_nebula' || spec.kind === 'supernova') {
      const isSnr = spec.kind === 'supernova';
      // 1. True 3D volumetric gas cloud base (ensures full 360° 3D thickness from EVERY angle!)
      const volMat = createDiffuseNebulaVolumeMaterial(
        spec.primaryColor,
        spec.secondaryColor,
        spec.coreColor,
        (seed % 97) * 0.13,
        isSnr
      );
      const volMesh = new THREE.Mesh(boxGeo, volMat);
      volMesh.frustumCulled = false;
      group.add(volMesh);

      // 2. Real NASA/ESA/Hubble/JWST/ESO photo slices layered in 3D depth with grazing-angle fade!
      this.attachPhotoSlices(group, spec.textureFile, 1.85, 0.88);

      // 3. Embedded 3D star cluster (Trapezium for M42, NGC 6611 for M16, NGC 6530 for M8) OR Crab Pulsar
      if (isSnr) {
        if (this.sparkTex) {
          const pulsar = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.sparkTex,
              color: 0xd0f4ff,
              transparent: true,
              opacity: 1.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          pulsar.scale.setScalar(0.16);
          group.add(pulsar);
          node.pulsarSprite = pulsar;
        }
        group.add(buildStarCloudPoints(75, 1.35, seed + 5, 'open', 0xd6ecff, 0xffd2a8, this.sparkTex));
      } else {
        const starCount = spec.id === 'm42' ? 220 : spec.id === 'ngc3372' ? 320 : 180;
        group.add(
          buildStarCloudPoints(
            starCount,
            0.85,
            seed + 29,
            'trapezium',
            0xbce0ff,
            0xffe6b8,
            this.sparkTex
          )
        );
        // Blazing Trapezium / Eta Carinae central stars with crisp glow halos
        if (this.sparkTex) {
          const rand = seededRand(seed + 101);
          const coreStars = spec.id === 'm42' ? 6 : 4;
          for (let i = 0; i < coreStars; i++) {
            const s = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: this.sparkTex,
                color: spec.id === 'ngc3372' && i === 0 ? 0xffd580 : 0xcce8ff,
                transparent: true,
                opacity: 0.96,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
              })
            );
            s.position.set(
              (rand() - 0.5) * 0.18,
              (rand() - 0.5) * 0.18,
              (rand() - 0.5) * 0.18
            );
            s.scale.setScalar(i === 0 ? 0.22 : 0.12 + rand() * 0.06);
            group.add(s);
          }
        }
      }
    } else if (spec.kind === 'open_cluster' || spec.kind === 'double_cluster') {
      const isDouble = spec.kind === 'double_cluster';
      // Pleiades wispy 3D blue reflection nebulosity around the Seven Sisters!
      if (spec.id === 'm45') {
        const refMat = createDiffuseNebulaVolumeMaterial(
          0x4ca8ff,
          0x8ed4ff,
          0xe6f4ff,
          4.2,
          false
        );
        const refVol = new THREE.Mesh(boxGeo, refMat);
        refVol.scale.setScalar(0.88);
        refVol.frustumCulled = false;
        group.add(refVol);
      }
      this.attachPhotoSlices(group, spec.textureFile, 1.85, 0.72);

      group.add(
        buildStarCloudPoints(
          isDouble ? 900 : 360,
          0.95,
          seed + 7,
          isDouble ? 'double' : 'open',
          spec.primaryColor,
          spec.secondaryColor,
          this.sparkTex
        )
      );

      // Named luminous hero stars (Seven Sisters for M45, twin supergiant cores for Double Cluster)
      if (this.sparkTex) {
        const rand = seededRand(seed + 41);
        const heroCount = isDouble ? 16 : 9;
        for (let i = 0; i < heroCount; i++) {
          const isRedSupergiant = isDouble && i % 4 === 0;
          const spr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: this.sparkTex,
              color: isRedSupergiant ? 0xff9258 : 0xbce2ff,
              transparent: true,
              opacity: 1.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          if (isDouble) {
            const side = i % 2 === 0 ? -0.34 : 0.34;
            spr.position.set(
              side + (rand() - 0.5) * 0.32,
              (rand() - 0.5) * 0.32,
              (rand() - 0.5) * 0.32
            );
          } else {
            // Classic Seven Sisters dipper-like 3D constellation geometry
            const ang = (i / heroCount) * Math.PI * 2 + 0.4;
            const rr = 0.14 + (i % 3) * 0.14 + rand() * 0.08;
            spr.position.set(
              Math.cos(ang) * rr,
              Math.sin(ang) * rr * 0.72,
              (rand() - 0.5) * 0.28
            );
          }
          spr.scale.setScalar(0.14 + rand() * 0.08);
          group.add(spr);
        }
      }
    } else if (spec.kind === 'globular_cluster') {
      const starCount = spec.id === 'omega_cen' ? 4500 : 3400;
      group.add(
        buildStarCloudPoints(
          starCount,
          0.95,
          seed + 53,
          'globular',
          spec.primaryColor,
          spec.secondaryColor,
          this.sparkTex
        )
      );
      // Warm unresolved integrated-light core glow + optional Hubble globular cluster photograph
      this.attachPhotoSlices(group, spec.textureFile, 1.65, 0.55);
      if (this.softGlowTex) {
        const coreGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.softGlowTex,
            color: spec.coreColor,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        coreGlow.scale.setScalar(0.85);
        group.add(coreGlow);
      }
    }

    this.builtCache.set(spec.id, node);
    return node;
  }

  public update(
    virtualCamPos: THREE.Vector3,
    universeRotation: THREE.Euler,
    deltaSec: number
  ): void {
    this.elapsedSec += Math.min(deltaSec, 0.1);
    this.lastVirtualCam.copy(virtualCamPos);

    // Quick exit when deep inside the Solar System (< 1.5 ly from Sun -> 0 cost! Allows Alpha Centauri 4.37 ly!)
    const camDistLy = virtualCamPos.length() / SCENE_PER_LY;
    if (camDistLy < 1.5) {
      if (this.root.visible) this.root.visible = false;
      this.pinnedId = null;
      return;
    }

    // Find closest Galactic 3D DSO within activation radius — always honoring a pinned Go-To target
    // first so nested objects (like Crab Pulsar inside M1 Crab Nebula!) never get shadowed by their parent!
    let bestSpec: GalacticDsoSpec | null = null;
    let bestDistScene = Infinity;
    let bestVirtualPos: THREE.Vector3 | null = null;

    if (this.pinnedId) {
      const pinnedSpec = GALACTIC_DSO_3D_CATALOG.find((s) => s.id === this.pinnedId) ?? null;
      if (pinnedSpec) {
        const pPos = this.getVirtualPos(pinnedSpec);
        const pDist = virtualCamPos.distanceTo(pPos);
        const pAct = Math.max(pinnedSpec.diameterLy * 28, 35) * SCENE_PER_LY;
        if (pDist < pAct) {
          bestSpec = pinnedSpec;
          bestDistScene = pDist;
          bestVirtualPos = pPos;
        }
      }
    }

    if (!bestSpec) {
      for (const spec of GALACTIC_DSO_3D_CATALOG) {
        const vPos = this.getVirtualPos(spec);
        const dist = virtualCamPos.distanceTo(vPos);
        const activationRadius = Math.max(spec.diameterLy * 28, 35) * SCENE_PER_LY;
        if (dist < activationRadius && dist < bestDistScene) {
          bestDistScene = dist;
          bestSpec = spec;
          bestVirtualPos = vPos;
        }
      }
    }

    if (!bestSpec || !bestVirtualPos) {
      // Clear pin only when user manually flew away — never while a Go-To flight to pinnedId is still in progress!
      if (!isSmoothDeepSpaceFlightActive()) {
        this.pinnedId = null;
      }
      if (this.root.visible) this.root.visible = false;
      return;
    }

    if (this.activeId !== bestSpec.id) {
      // Swap active child cleanly
      while (this.root.children.length > 0) {
        this.root.remove(this.root.children[0]);
      }
      const node = this.getOrBuildNode(bestSpec);
      this.root.add(node.group);
      this.activeId = bestSpec.id;
    }

    const node = this.builtCache.get(bestSpec.id);
    if (!node) return;

    this.root.visible = true;

    // Position in Float64 camera-relative coordinates!
    // Normalize render scale so the object spans ~24 units around camera (completely free of near/far precision limits!)
    const realRadiusScene = (bestSpec.diameterLy * 0.5) * SCENE_PER_LY;
    const RENDER_RADIUS = 16.0;
    const scaleToRender = RENDER_RADIUS / Math.max(realRadiusScene, 1e-6);

    const dx = (bestVirtualPos.x - virtualCamPos.x) * scaleToRender;
    const dy = (bestVirtualPos.y - virtualCamPos.y) * scaleToRender;
    const dz = (bestVirtualPos.z - virtualCamPos.z) * scaleToRender;

    node.group.position.set(dx, dy, dz);
    node.group.scale.setScalar(RENDER_RADIUS);
    node.group.rotation.copy(universeRotation);

    for (const u of node.timeUniforms) {
      u.value = this.elapsedSec;
    }

    if (node.orbiters) {
      const qTmp = new THREE.Quaternion();
      const eTmp = new THREE.Euler();
      for (const orb of node.orbiters) {
        const th = this.elapsedSec * orb.speed + orb.phase;
        eTmp.set(orb.tiltX, 0, orb.tiltZ);
        qTmp.setFromEuler(eTmp);
        orb.mesh.position.set(Math.cos(th) * orb.a, 0, Math.sin(th) * orb.b).applyQuaternion(qTmp);
      }
    }

    if (node.rotators) {
      for (const rot of node.rotators) {
        rot.obj.rotation.x = this.elapsedSec * rot.speedX;
        rot.obj.rotation.y = this.elapsedSec * rot.speedY;
        rot.obj.rotation.z = this.elapsedSec * rot.speedZ;
      }
    }

    if (node.pulsarSprite) {
      const pulse = 0.8 + 0.35 * Math.sin(this.elapsedSec * 14.0);
      node.pulsarSprite.scale.setScalar(0.62 * pulse);
    }

    void this.pinnedId;
  }
}
