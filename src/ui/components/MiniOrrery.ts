import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../../config';
import { worldScenePosToGalacticCenterLy } from '../../core/milkyWay3D';
import {
  EXTRAGALACTIC_LANDMARKS,
  type ExtragalacticLandmark,
  raDecDistMlyToEqMpc,
} from '../../features/extragalacticUniverse';
import type { PlanetWrapper } from '../../types';

export type MiniOrreryScale =
  | 'terrestrial'
  | 'planetary'
  | 'solar'
  | 'interstellar'
  | 'neighborhood'
  | 'orionArm'
  | 'milkyWay'
  | 'localGroup'
  | 'virgoSupercluster'
  | 'laniakea'
  | 'deepUniverse'
  | 'observableUniverse';

/**
 * MiniOrrery
 * A 3D radar-style visualization of the solar system & galaxy using unified 50x logarithmic scaling.
 */
export class MiniOrrery {
  private container: HTMLElement | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;

  private planetsMap: Map<string, THREE.Mesh> = new Map();
  private orbitsGroup: THREE.Group;
  private sunMesh: THREE.Mesh;
  private sunCorona: THREE.Mesh | null = null;
  private sunLight: THREE.PointLight | null = null;

  // Holographic effect elements
  private hologramShellGroup: THREE.Group | null = null;
  private hologramSphere: THREE.Mesh | null = null;
  private gridHelper: THREE.PolarGridHelper | null = null;
  private showGrid = true;

  // Ship indicator
  private shipMesh: THREE.Mesh | null = null;
  private shipStalk: THREE.Line | null = null;

  // Multi-scale support (12 stages, Powers-of-Ten cosmic ladder):
  // terrestrial (0-1 AU) -> planetary (1-50 AU) -> solar (50-2500 AU) -> interstellar (2500-100k AU)
  // -> neighborhood (1.6-80 ly) -> orionArm (80-4000 ly) -> milkyWay (4-500 kly)
  // -> localGroup (0.5-15 Mly) -> virgoSupercluster (15-120 Mly) -> laniakea (120-750 Mly)
  // -> deepUniverse (0.75-12 Gly) -> observableUniverse (12-46.5 Gly / Planck CMB Horizon)
  private currentScale: MiniOrreryScale = 'planetary';
  private terrestrialGroup: THREE.Group | null = null;
  private heliosphereGroup: THREE.Group | null = null;
  private neighborhoodGroup: THREE.Group | null = null;
  private orionArmGroup: THREE.Group | null = null;
  private milkyWayGroup: THREE.Group | null = null;
  private localGroupGroup: THREE.Group | null = null;
  private virgoGroup: THREE.Group | null = null;
  private laniakeaGroup: THREE.Group | null = null;
  private deepUniverseGroup: THREE.Group | null = null;
  private observableUniverseGroup: THREE.Group | null = null;
  private heliosphereBoundaries: Array<{
    circle: THREE.Line;
    radius: number;
    name: string;
    description: string;
  }> = [];
  private helioPlanetsMap: Map<string, THREE.Mesh> = new Map();
  private innerOortCloudTorus: THREE.Object3D | null = null; // Only visible in inner solar system view
  private extendedOortCloudRing: THREE.Object3D | null = null; // Only visible in outer solar system view
  private moonMesh: THREE.Mesh | null = null; // Earth's moon for terrestrial view
  private moonOrbitLine: THREE.Line | null = null; // Moon's orbit line for terrestrial view
  private vatiraBelt: THREE.Points | null = null;
  private atiraBelt: THREE.Points | null = null;
  private mainAsteroidBelt: THREE.Points | null = null;
  private kuiperBelt: THREE.Points | null = null;
  private solarMainBelt: THREE.Points | null = null;
  private solarKuiperBelt: THREE.Points | null = null;
  private onScaleChange: ((scale: MiniOrreryScale) => void) | null = null;
  private onSelectSolarSystem: (() => void) | null = null;
  private onSelectExtragalacticLandmark: ((landmarkId: string) => void) | null = null;
  private mwSunBeacon: THREE.Mesh | null = null;
  private gridLabels: HTMLElement[] = [];
  private labelContainer: HTMLElement | null = null;

  // Stage 7 (Milky Way Galaxy) Sgr A*-centered radial scale:
  // visR = log10(kly * MW_LOG_K + 1) * MW_LOG_S
  // Rings: 8u = 14 kly | 16u = 42 kly | 24u = 96 kly | 32u = 200 kly (Sun @ 26.7 kly -> 12.2u)
  private readonly MW_LOG_K = 1 / 15;
  private readonly MW_LOG_S = 27.6;

  // Stages 8-12 (Extragalactic Mly logarithmic radial scales):
  // Ring 4 (32u): localGroup = 15 Mly | virgoSupercluster = 120 Mly | laniakea = 750 Mly
  //               deepUniverse = 12 Gly | observableUniverse = 46.3 Gly (Planck CMB Horizon)
  private readonly LG_LOG_K = 0.85;
  private readonly LG_LOG_S = 28.1;
  private readonly VS_LOG_K = 0.12;
  private readonly VS_LOG_S = 26.9;
  private readonly LK_LOG_K = 0.02;
  private readonly LK_LOG_S = 26.6;
  private readonly DU_LOG_K = 0.0025;
  private readonly DU_LOG_S = 21.46;
  private readonly OU_LOG_K = 0.0004;
  private readonly OU_LOG_S = 24.78;

  // Heliosphere distances in AU
  private readonly HELIO_DISTANCES = {
    terminationShock: 94,
    heliopause: 120,
    hydrogenWall: 200,
    bowWave: 230,
    innerOortCloud: 2000,
    outerOortCloud: 2000, // Part of 50x scale: 50 -> 2000 -> 100,000 AU
  };

  // Scale settings
  // Scale settings (Unified Logarithmic Model)
  // Formula: R = log10( (AU / Zoom) * LOG_K + 1 ) * LOG_S
  // Anchors: Ring 1 (8u) = 1 AU @ Zoom 1 | Ring 4 (32u) = 50 AU @ Zoom 1
  private readonly LOG_K = 2.2719;
  private readonly LOG_S = 15.54;

  constructor() {
    this.scene = new THREE.Scene();

    // Camera setup (centered on the 3D holographic navigation sphere at origin)
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    this.camera.position.set(0, 42, 74);
    this.camera.lookAt(0, 0, 0);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setClearColor(0x000000, 0); // Transparent background

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 115;
    this.controls.target.set(0, 0, 0); // Orbit around sphere center

    // Groups
    this.orbitsGroup = new THREE.Group();
    // System Group centered in the midplane of the navigation sphere
    this.systemGroup = new THREE.Group();
    this.systemGroup.position.y = 0;
    this.scene.add(this.systemGroup);

    this.systemGroup.add(this.orbitsGroup);

    // Create Outer Belts (Planetary view)
    this.createPlanetaryBelts();

    // Sun (Center) - with smaller base radius (0.5) to allow precise scaling
    const sunGeo = new THREE.SphereGeometry(1.0, 32, 32);
    const sunMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0xffdd00) },
        color2: { value: new THREE.Color(0xff6600) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec2 vUv;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color1;
        uniform vec3 color2;
        varying vec3 vNormal;
        varying vec2 vUv;
        void main() {
          // Fresnel for edge glow
          float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 1.5);
          // Animated color mix
          float pulse = sin(time * 2.0) * 0.5 + 0.5;
          vec3 color = mix(color1, color2, pulse * 0.3 + fresnel * 0.3);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.systemGroup.add(this.sunMesh);

    // Sun corona (outer glow)
    const coronaGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const coronaMat = new THREE.ShaderMaterial({
      uniforms: {
        color: { value: new THREE.Color(0xffaa00) },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        varying vec3 vNormal;
        void main() {
          // Reverse fresnel for inner fade
          float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
          gl_FragColor = vec4(color, intensity * 0.5);
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sunCorona = new THREE.Mesh(coronaGeo, coronaMat);
    this.systemGroup.add(this.sunCorona);

    // Add sun glow light (visual only)
    this.sunLight = new THREE.PointLight(0xffaa00, 3, 15);
    this.systemGroup.add(this.sunLight);

    this.createHologramEffect();
    this.createHeliosphereView();
    this.createTerrestrialView();
    this.createNeighborhoodView();
    this.createOrionArmView();
    this.createMilkyWayView();
    this.createExtragalacticViews();
  }

  private systemGroup: THREE.Group;

  public init(container: HTMLElement) {
    this.container = container;

    // Scale container handling - use full container dimensions
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 300;

    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    // CSS Styling
    this.renderer.domElement.style.borderRadius = '8px';

    // Attach
    container.appendChild(this.renderer.domElement);

    // Create labels after container is attached
    this.createGridLabels();

    // Add Resize Observer - dynamically fill container
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === container) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            this.renderer.setSize(w, h);
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
          }
        }
      }
    });
    resizeObserver.observe(container);

    // Raycaster for local hover detection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // Create/get tooltip element
    let tooltip = document.getElementById('mini-orrery-tooltip');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'mini-orrery-tooltip';
      tooltip.style.position = 'fixed';
      tooltip.style.background = 'rgba(0, 20, 30, 0.9)';
      tooltip.style.color = '#00ffff';
      tooltip.style.padding = '8px 12px';
      tooltip.style.borderRadius = '4px';
      tooltip.style.fontSize = '12px';
      tooltip.style.fontFamily = "'Courier New', monospace";
      tooltip.style.pointerEvents = 'none';
      tooltip.style.zIndex = '10000';
      tooltip.style.display = 'none';
      tooltip.style.border = '1px solid #00ffff40';
      tooltip.style.boxShadow = '0 0 10px rgba(0, 255, 255, 0.2)';
      document.body.appendChild(tooltip);
    }

    const isVisibleInTree = (obj: THREE.Object3D | null): boolean => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    };

    // Mousemove handler for radar hover
    this.renderer.domElement.addEventListener('mousemove', (event) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, this.camera);

      // Only include Sun & planet meshes on scales where systemGroup is actually visible
      // (THREE.Raycaster ignores .visible=false, which otherwise lets hidden planets hijack deep-space center hovers!)
      const interactables: THREE.Object3D[] = [];
      if (this.currentScale === 'terrestrial' || this.currentScale === 'planetary') {
        interactables.push(this.sunMesh);
        for (const mesh of this.planetsMap.values()) {
          interactables.push(mesh);
        }
      }
      if (this.shipMesh) interactables.push(this.shipMesh);

      // Add heliosphere objects when in solar or interstellar scale
      if (
        (this.currentScale === 'solar' || this.currentScale === 'interstellar') &&
        this.heliosphereGroup
      ) {
        for (const child of this.heliosphereGroup.children) {
          interactables.push(child);
        }
        // Also add extended Oort cloud which is directly in the scene
        if (this.currentScale === 'interstellar' && this.extendedOortCloudRing) {
          interactables.push(this.extendedOortCloudRing);
        }
      }

      // Add stellar / galactic landmarks when in deep interstellar scales
      if (this.currentScale === 'neighborhood' && this.neighborhoodGroup) {
        for (const child of this.neighborhoodGroup.children) {
          interactables.push(child);
        }
      } else if (this.currentScale === 'orionArm' && this.orionArmGroup) {
        for (const child of this.orionArmGroup.children) {
          interactables.push(child);
        }
      } else if (this.currentScale === 'milkyWay' && this.milkyWayGroup) {
        for (const child of this.milkyWayGroup.children) {
          interactables.push(child);
        }
      } else if (this.currentScale === 'localGroup' && this.localGroupGroup) {
        for (const child of this.localGroupGroup.children) {
          interactables.push(child);
        }
      } else if (this.currentScale === 'virgoSupercluster' && this.virgoGroup) {
        for (const child of this.virgoGroup.children) {
          interactables.push(child);
        }
      } else if (this.currentScale === 'laniakea' && this.laniakeaGroup) {
        for (const child of this.laniakeaGroup.children) {
          interactables.push(child);
        }
      } else if (this.currentScale === 'deepUniverse' && this.deepUniverseGroup) {
        for (const child of this.deepUniverseGroup.children) {
          interactables.push(child);
        }
      } else if (this.currentScale === 'observableUniverse' && this.observableUniverseGroup) {
        for (const child of this.observableUniverseGroup.children) {
          interactables.push(child);
        }
      }

      // Add terrestrial asteroid belts when in Earth Orbit view
      if (this.currentScale === 'terrestrial') {
        if (this.vatiraBelt) interactables.push(this.vatiraBelt);
        if (this.atiraBelt) interactables.push(this.atiraBelt);
        if (this.moonMesh) interactables.push(this.moonMesh);
      }

      // Add planetary asteroid belts when in Planetary view
      if (this.currentScale === 'planetary') {
        if (this.mainAsteroidBelt) interactables.push(this.mainAsteroidBelt);
        if (this.kuiperBelt) interactables.push(this.kuiperBelt);
      }

      const intersects = raycaster
        .intersectObjects(interactables, true)
        .filter((i) => isVisibleInTree(i.object));

      if (intersects.length > 0 && tooltip) {
        const hit = intersects[0].object;
        let name = 'Unknown';
        let description = '';

        // Check for heliosphere object with userData
        if (hit.userData && hit.userData.type === 'heliosphere') {
          name = hit.userData.name;
          description = hit.userData.description || '';
          // Check if hit is ship
        } else if (this.shipMesh && (hit === this.shipMesh || hit.parent === this.shipMesh)) {
          name = 'Your Ship';
          // Check if hit is sun
        } else if (hit === this.sunMesh || hit.parent === this.sunMesh) {
          name =
            this.currentScale === 'milkyWay'
              ? 'Solar System (Orion Spur)'
              : this.currentScale === 'neighborhood' || this.currentScale === 'orionArm'
                ? 'Solar System & Oort Cloud'
                : this.currentScale === 'solar' || this.currentScale === 'interstellar'
                  ? 'Planetary System'
                  : 'Sun';
        } else {
          // Find which planet was hit
          for (const [planetName, mesh] of this.planetsMap) {
            if (hit === mesh || hit.parent === mesh) {
              name = planetName;
              break;
            }
          }
        }

        tooltip.innerHTML = description
          ? `<strong>${name}</strong><br><span style="opacity:0.7">${description}</span>`
          : name;
        tooltip.style.display = 'block';
        tooltip.style.left = `${event.clientX + 15}px`;
        tooltip.style.top = `${event.clientY + 15}px`;
        this.renderer.domElement.style.cursor = 'pointer';
      } else if (tooltip) {
        tooltip.style.display = 'none';
        this.renderer.domElement.style.cursor = 'default';
      }
    });

    // Hide tooltip when leaving canvas
    this.renderer.domElement.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.style.display = 'none';
    });

    // Prevent window dragging when interacting with the radar & support clicking Solar System beacon in Stage 7
    let downX = 0;
    let downY = 0;
    this.renderer.domElement.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      downX = e.clientX;
      downY = e.clientY;
    });
    this.renderer.domElement.addEventListener('click', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, this.camera);

      if (this.currentScale === 'milkyWay' && this.mwSunBeacon && this.onSelectSolarSystem) {
        if (raycaster.intersectObject(this.mwSunBeacon, true).length > 0) {
          this.onSelectSolarSystem();
        }
        return;
      }

      const activeExtraGroup =
        this.currentScale === 'localGroup'
          ? this.localGroupGroup
          : this.currentScale === 'virgoSupercluster'
            ? this.virgoGroup
            : this.currentScale === 'laniakea'
              ? this.laniakeaGroup
              : this.currentScale === 'deepUniverse'
                ? this.deepUniverseGroup
                : this.currentScale === 'observableUniverse'
                  ? this.observableUniverseGroup
                  : null;

      if (activeExtraGroup) {
        const hits = raycaster
          .intersectObjects(activeExtraGroup.children, true)
          .filter((i) => isVisibleInTree(i.object));
        if (hits.length > 0) {
          const ud = hits[0].object.userData;
          if (ud?.landmarkId && this.onSelectExtragalacticLandmark) {
            this.onSelectExtragalacticLandmark(String(ud.landmarkId));
          } else if (ud?.goHome && this.onSelectSolarSystem) {
            this.onSelectSolarSystem();
          }
        }
      }
    });
  }

  private createHologramEffect() {
    const SPHERE_R = 35;

    // 1. Midplane Equatorial / Ecliptic Polar Grid (4 rings @ 8, 16, 24, 32)
    this.gridHelper = new THREE.PolarGridHelper(32, 16, 4, 64, 0x003333, 0x008888);
    const gridMat = this.gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.13;
    gridMat.blending = THREE.AdditiveBlending;
    gridMat.depthWrite = false;
    this.scene.add(this.gridHelper);

    // 2. Toggleable 3D Navigation Sphere Shell (Fresnel Glass + Equator & Meridian Rings; off by default)
    this.hologramShellGroup = new THREE.Group();
    this.hologramShellGroup.visible = false;
    this.scene.add(this.hologramShellGroup);

    const sphereGeo = new THREE.SphereGeometry(SPHERE_R, 48, 32);
    const sphereMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: new THREE.Color(0x00e5ff) },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float rim = pow(1.0 - ndotv, 3.4);
          // Subtle glass sheen only near silhouette edge so interior objects stay razor-sharp
          float alpha = rim * 0.24 + 0.008;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.hologramSphere = new THREE.Mesh(sphereGeo, sphereMat);
    this.hologramSphere.raycast = () => {};
    this.hologramShellGroup.add(this.hologramSphere);

    // 3. Delicate Outer Equator Ring + Two Orthogonal Meridian Guide Rings
    const makeRing = (radius: number, opacity: number, rotX: number, rotY = 0) => {
      const geo = new THREE.BufferGeometry().setFromPoints(
        new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0).getPoints(96)
      );
      const mat = new THREE.LineBasicMaterial({
        color: 0x00cccc,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const loop = new THREE.LineLoop(geo, mat);
      loop.rotation.set(rotX, rotY, 0);
      loop.raycast = () => {};
      this.hologramShellGroup!.add(loop);
    };

    // Equator ring (XZ midplane)
    makeRing(SPHERE_R, 0.22, -Math.PI / 2, 0);
    // Two ultra-subtle orthogonal meridian arcs (XY and YZ) for effortless 3D depth perception
    makeRing(SPHERE_R, 0.075, 0, 0);
    makeRing(SPHERE_R, 0.075, 0, Math.PI / 2);
  }

  private createGridLabels() {
    if (!this.container) return;

    // Create a container for the labels
    this.labelContainer = document.createElement('div');
    this.labelContainer.style.position = 'absolute';
    this.labelContainer.style.top = '0';
    this.labelContainer.style.left = '0';
    this.labelContainer.style.width = '100%';
    this.labelContainer.style.height = '100%';
    this.labelContainer.style.pointerEvents = 'none';
    this.labelContainer.style.overflow = 'hidden';
    this.labelContainer.style.zIndex = '10'; // Above canvas
    this.container.appendChild(this.labelContainer);

    // Rings are at 8, 16, 24, 32 visual units
    const rings = [8, 16, 24, 32];
    for (let i = 0; i < rings.length; i++) {
      const label = document.createElement('div');
      label.style.position = 'absolute';
      label.style.color = '#00ffff';
      label.style.fontSize = '9px';
      label.style.fontFamily = 'monospace';
      label.style.opacity = '0.6';
      label.style.textShadow = '0 0 4px #00ffff';
      label.style.pointerEvents = 'none';
      label.style.whiteSpace = 'nowrap';
      label.style.userSelect = 'none';
      label.style.transform = 'translate(-105%, -110%)'; // Shift inside the ring
      label.id = `grid-label-${i}`;

      this.labelContainer.appendChild(label);
      this.gridLabels.push(label);
    }
  }

  /**
   * Creates the heliosphere visualization for solar system scale
   */
  private createHeliosphereView() {
    this.heliosphereGroup = new THREE.Group();
    this.heliosphereGroup.position.y = 0; // Centered in navigation sphere midplane
    this.heliosphereGroup.visible = false; // Hidden by default
    this.scene.add(this.heliosphereGroup);

    const getSolarRadius = (au: number) => {
      // Use unified getLogPosition with Zoom 50
      return this.getLogPosition(au * AU_TO_SCENE, 0, 50).x;
    };

    // Sun indicator at center (yellow dot)
    const sunDotGeo = new THREE.SphereGeometry(0.5, 16, 16);
    const sunDotMat = new THREE.MeshBasicMaterial({ color: 0xffdd00 });
    const sunDot = new THREE.Mesh(sunDotGeo, sunDotMat);
    sunDot.userData = {
      type: 'heliosphere',
      name: 'Sun',
      description: 'Center of the Solar System',
    };
    this.heliosphereGroup.add(sunDot);

    // Planets with circular orbit lines
    const planetDefs = [
      { name: 'Mercury', au: 0.39, color: 0x8c8c8c },
      { name: 'Venus', au: 0.72, color: 0xe6c35c },
      { name: 'Earth', au: 1.0, color: 0x4a90d9 },
      { name: 'Mars', au: 1.52, color: 0xd9534f },
      { name: 'Jupiter', au: 5.2, color: 0xd4a574 },
      { name: 'Saturn', au: 9.5, color: 0xf0e68c },
      { name: 'Uranus', au: 19.2, color: 0x87ceeb },
      { name: 'Neptune', au: 30.0, color: 0x4169e1 },
    ];

    for (const planet of planetDefs) {
      // Orbit circle
      const orbitRadius = getSolarRadius(planet.au);
      const orbitCurve = new THREE.EllipseCurve(
        0,
        0,
        orbitRadius,
        orbitRadius,
        0,
        2 * Math.PI,
        false,
        0
      );
      const orbitPoints = orbitCurve.getPoints(64);
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      orbitGeo.rotateX(-Math.PI / 2);
      const orbitMat = new THREE.LineBasicMaterial({
        color: planet.color,
        transparent: true,
        opacity: 0.4,
      });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      orbitLine.userData = {
        type: 'heliosphere',
        name: `${planet.name} Orbit`,
        description: `${planet.au} AU`,
      };
      this.heliosphereGroup.add(orbitLine);

      // Planet dot
      const planetGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const planetMat = new THREE.MeshBasicMaterial({ color: planet.color });
      const planetMesh = new THREE.Mesh(planetGeo, planetMat);
      // Start at orbit position (will be updated with real positions)
      planetMesh.position.set(orbitRadius, 0, 0);
      planetMesh.userData = {
        type: 'heliosphere',
        name: planet.name,
        description: `${planet.au} AU - Orbital Distance`,
      };
      this.heliosphereGroup.add(planetMesh);
      this.helioPlanetsMap.set(planet.name, planetMesh);
    }

    // Heliosphere boundaries as circles
    const boundaries = [
      {
        name: 'Termination Shock',
        au: this.HELIO_DISTANCES.terminationShock,
        color: 0x4488ff,
        dashed: true,
        description: '~94 AU - Solar wind slows to subsonic',
      },
      {
        name: 'Heliopause',
        au: this.HELIO_DISTANCES.heliopause,
        color: 0x44aaff,
        dashed: false,
        description: '~120 AU - Edge of heliosphere',
      },
      {
        name: 'Hydrogen Wall',
        au: this.HELIO_DISTANCES.hydrogenWall,
        color: 0x88ccff,
        dashed: true,
        description: '~200 AU - Neutral hydrogen accumulation',
      },
      {
        name: 'Bow Wave',
        au: this.HELIO_DISTANCES.bowWave,
        color: 0xaaddff,
        dashed: true,
        description: "~230 AU - Sun's bow wave (theoretical)",
      },
    ];

    // Store boundary meshes for tooltip detection
    this.heliosphereBoundaries = [];

    for (const boundary of boundaries) {
      const radius = getSolarRadius(boundary.au);
      const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
      const points = curve.getPoints(64);
      const circleGeo = new THREE.BufferGeometry().setFromPoints(points);
      circleGeo.rotateX(-Math.PI / 2);

      let material: THREE.Material;
      if (boundary.dashed) {
        material = new THREE.LineDashedMaterial({
          color: boundary.color,
          transparent: true,
          opacity: 0.5,
          dashSize: 1,
          gapSize: 0.5,
        });
      } else {
        material = new THREE.LineBasicMaterial({
          color: boundary.color,
          transparent: true,
          opacity: 0.5,
        });
      }

      const circle = new THREE.Line(circleGeo, material);
      circle.userData = {
        type: 'heliosphere',
        name: boundary.name,
        description: boundary.description,
      };
      if (boundary.dashed) {
        circle.computeLineDistances();
      }
      this.heliosphereGroup.add(circle);
      this.heliosphereBoundaries.push({
        circle,
        radius,
        name: boundary.name,
        description: boundary.description,
      });
    }

    // Volumetric Cloud Shader for Particles
    const cloudShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x6666cc) },
        uBaseOpacity: { value: 0.15 },
        uSize: { value: 2.0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uSize;
        varying vec3 vPosition;

        void main() {
          vPosition = position;
          
          // Subtle organic drift
          vec3 pos = position;
          pos.x += sin(uTime * 0.1 + position.z * 0.5) * 0.2;
          pos.y += cos(uTime * 0.15 + position.x * 0.5) * 0.1;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          
          // Size attenuation (standard for points)
          gl_PointSize = uSize * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uBaseOpacity;
        uniform float uTime;
        varying vec3 vPosition;

        // Simple noise function for sparkle/density
        float noise(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898, 78.233, 45.123))) * 43758.5453);
        }

        void main() {
          // Circular point shape
          vec2 uv = gl_PointCoord - 0.5;
          float dist = length(uv);
          if (dist > 0.5) discard;
          
          // Sparkling/Hazy noise
          float n = noise(vPosition + uTime * 0.05);
          float alpha = (1.0 - dist * 2.0) * uBaseOpacity * (0.5 + 0.5 * n);
          
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Inner Oort Cloud (Solar View)
    // Helper to create volumetric points in a torus
    const createTorusPoints = (
      midRadius: number,
      tubeRadius: number,
      count: number,
      innerOnly = false
    ) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2; // Loop around ring

        // Loop around tube
        // If innerOnly, we restrict phi to [PI/2, 3PI/2] so particles only stay inside the cylinder
        const phi = innerOnly ? Math.PI / 2 + Math.random() * Math.PI : Math.random() * Math.PI * 2;

        const r = Math.sqrt(Math.random()) * tubeRadius; // Random radius in tube

        positions[i * 3] = (midRadius + r * Math.cos(phi)) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi);
        positions[i * 3 + 2] = (midRadius + r * Math.cos(phi)) * Math.sin(theta);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      return geo;
    };

    // Inner Oort Cloud (Solar View)
    // Anchored at the cylinder edge (35u) and extending inwards to the start of the Oort Cloud
    const innerThresholdRadius = getSolarRadius(this.HELIO_DISTANCES.innerOortCloud);
    const cylinderEdge = 35;

    // We center the torus on the cylinder edge and make it thick enough to reach the threshold
    const midR1 = cylinderEdge;
    const tubeR1 = cylinderEdge - innerThresholdRadius;

    const innerPointsGeo = createTorusPoints(midR1, tubeR1, 12000, true);
    const innerPointsMat = cloudShaderMat.clone();
    innerPointsMat.uniforms.uColor.value.setHex(0x5555cc); // Denim blue
    innerPointsMat.uniforms.uBaseOpacity.value = 0.45;
    innerPointsMat.uniforms.uSize.value = 1.7;

    this.innerOortCloudTorus = new THREE.Points(innerPointsGeo, innerPointsMat);
    this.innerOortCloudTorus.userData = {
      type: 'heliosphere',
      name: 'Oort Cloud Start',
      description: 'Beginning of the Oort Cloud reservoir (~2,000 AU)',
    };
    this.heliosphereGroup.add(this.innerOortCloudTorus);

    // Extended Oort Cloud (Outer View)
    // Consistently starts at 2,000 AU (radius ~7) and extends to 100,000 AU (radius ~30.6)
    const outerPointsGeo = createTorusPoints(18.8, 11.8, 28000);
    const outerPointsMat = cloudShaderMat.clone();
    outerPointsMat.uniforms.uColor.value.setHex(0x5555cc); // Denim blue
    outerPointsMat.uniforms.uBaseOpacity.value = 0.45;
    outerPointsMat.uniforms.uSize.value = 1.7;

    this.extendedOortCloudRing = new THREE.Points(outerPointsGeo, outerPointsMat);
    this.extendedOortCloudRing.userData = {
      type: 'heliosphere',
      name: 'Outer Oort Cloud',
      description: '2,000 - 100,000 AU - Outermost reach (Hill Sphere)',
    };
    this.extendedOortCloudRing.position.y = 0;
    this.extendedOortCloudRing.visible = false; // Only visible in outer solar system view
    this.scene.add(this.extendedOortCloudRing); // Add to scene, not heliosphereGroup (so it doesn't scale)

    // Main Asteroid Belt and Kuiper Belt for Solar View
    // Use zoom=50 for positioning
    const getSolarBeltRadius = (au: number) => Math.log10((au / 50) * this.LOG_K + 1) * this.LOG_S;

    const createSolarBelt = (minAU: number, maxAU: number, count: number, color: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const au = minAU + Math.random() * (maxAU - minAU);
        const radius = getSolarBeltRadius(au);
        const angle = Math.random() * Math.PI * 2;
        const height = (Math.random() - 0.5) * 0.5;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = height;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = cloudShaderMat.clone();
      mat.uniforms.uColor.value.setHex(color);
      mat.uniforms.uBaseOpacity.value = 0.3;
      mat.uniforms.uSize.value = 1.0;
      return new THREE.Points(geo, mat);
    };

    // Note: Main Asteroid Belt (2.1-3.3 AU) is too close to Sun at zoom=50 (~0.6 units)
    // so we only show the Kuiper Belt in the Solar view.

    // Kuiper Belt (Solar View): 30 - 55 AU - match density with Planetary view
    this.solarKuiperBelt = createSolarBelt(30, 55, 4000, 0x6688aa); // Lower density
    this.solarKuiperBelt.userData = {
      type: 'heliosphere',
      name: 'Kuiper Belt',
      description: 'Beyond Neptune (30 - 55 AU)',
    };
    this.heliosphereGroup.add(this.solarKuiperBelt);
  }

  /**
   * Creates the terrestrial visualization for 1 AU scale
   */
  private createTerrestrialView() {
    this.terrestrialGroup = new THREE.Group();
    this.terrestrialGroup.position.y = 0;
    this.terrestrialGroup.visible = false;
    this.scene.add(this.terrestrialGroup);

    // Moon indicator
    const moonGeo = new THREE.SphereGeometry(0.4, 16, 16); // Increased from 0.2
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xcccccc });
    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonMesh.userData = {
      type: 'heliosphere', // Reuse tooltip logic
      name: 'The Moon',
      description: '384,400 km from Earth',
    };
    this.terrestrialGroup.add(this.moonMesh);

    // Moon Orbit Line
    const moonRadiusVisual = 3.0; // Keep in sync with update loop
    const curve = new THREE.EllipseCurve(
      0,
      0,
      moonRadiusVisual,
      moonRadiusVisual,
      0,
      2 * Math.PI,
      false,
      0
    );
    const points = curve.getPoints(64);
    const geometryLine = new THREE.BufferGeometry().setFromPoints(points);
    const materialLine = new THREE.LineBasicMaterial({
      color: 0xcccccc,
      transparent: true,
      opacity: 0.2,
    });
    geometryLine.rotateX(-Math.PI / 2);
    this.moonOrbitLine = new THREE.LineLoop(geometryLine, materialLine);
    this.terrestrialGroup.add(this.moonOrbitLine);

    // Asteroid Belts
    this.createAsteroidBelts(this.terrestrialGroup);
  }

  private getTerrestrialVisualRadius(au: number): number {
    // Linear Scale: 1 AU = 32 units
    return au * 32;
  }

  private createAsteroidBelts(container: THREE.Group) {
    // Shared shader material (reused from Oort logic)
    const asteroidMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x888888) },
        uBaseOpacity: { value: 0.3 },
        uSize: { value: 1.2 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uSize;
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          vec3 pos = position;
          pos.x += sin(uTime * 0.2 + position.z * 0.5) * 0.05;
          pos.y += cos(uTime * 0.25 + position.x * 0.5) * 0.05;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = uSize * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uBaseOpacity;
        uniform float uTime;
        varying vec3 vPosition;
        float noise(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898, 78.233, 45.123))) * 43758.5453);
        }
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          if (length(uv) > 0.5) discard;
          float n = noise(vPosition + uTime * 0.05);
          float alpha = (1.0 - length(uv) * 2.0) * uBaseOpacity * (0.6 + 0.4 * n);
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const createBelt = (minAU: number, maxAU: number, count: number, color: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const au = minAU + Math.random() * (maxAU - minAU);
        const radius = this.getTerrestrialVisualRadius(au);
        const angle = Math.random() * Math.PI * 2;
        const height = (Math.random() - 0.5) * 1.5; // Subtle vertical spread

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = height;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = asteroidMaterial.clone();
      mat.uniforms.uColor.value.setHex(color);
      return new THREE.Points(geo, mat);
    };

    // Vatira Belt: 0.3 - 0.718 AU
    this.vatiraBelt = createBelt(0.3, 0.718, 4000, 0x997755);
    this.vatiraBelt.userData = {
      type: 'heliosphere',
      name: 'Vatira Asteroids',
      description: 'Asteroids entirely within the orbit of Venus (0.3 - 0.718 AU)',
    };
    container.add(this.vatiraBelt);

    // Atira Belt: 0.718 - 0.983 AU
    this.atiraBelt = createBelt(0.718, 0.983, 6000, 0x888888);
    this.atiraBelt.userData = {
      type: 'heliosphere',
      name: 'Atira Asteroids',
      description: "Asteroids with orbits entirely within Earth's (0.718 - 0.983 AU)",
    };
    container.add(this.atiraBelt);
  }

  private getPlanetaryVisualRadius(au: number): number {
    // Logarithmic: Planet view uses Zoom=1
    return Math.log10(au * this.LOG_K + 1) * this.LOG_S;
  }

  private createPlanetaryBelts(): void {
    // Shared shader material for planetary belts
    const beltMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x888888) },
        uBaseOpacity: { value: 0.25 },
        uSize: { value: 1.0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uSize;
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          vec3 pos = position;
          pos.x += sin(uTime * 0.15 + position.z * 0.3) * 0.03;
          pos.y += cos(uTime * 0.2 + position.x * 0.3) * 0.03;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = uSize * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uBaseOpacity;
        uniform float uTime;
        varying vec3 vPosition;
        float noise(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898, 78.233, 45.123))) * 43758.5453);
        }
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          if (length(uv) > 0.5) discard;
          float n = noise(vPosition + uTime * 0.03);
          float alpha = (1.0 - length(uv) * 2.0) * uBaseOpacity * (0.6 + 0.4 * n);
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const createBelt = (minAU: number, maxAU: number, count: number, color: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const au = minAU + Math.random() * (maxAU - minAU);
        const radius = this.getPlanetaryVisualRadius(au);
        const angle = Math.random() * Math.PI * 2;
        const height = (Math.random() - 0.5) * 0.8; // Subtle vertical spread

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = height;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = beltMaterial.clone();
      mat.uniforms.uColor.value.setHex(color);
      return new THREE.Points(geo, mat);
    };

    // Main Asteroid Belt: 2.1 - 3.3 AU (between Mars and Jupiter)
    this.mainAsteroidBelt = createBelt(2.1, 3.3, 8000, 0x997766);
    this.mainAsteroidBelt.userData = {
      type: 'heliosphere',
      name: 'Main Asteroid Belt',
      description: 'Between Mars and Jupiter (2.1 - 3.3 AU)',
    };
    this.systemGroup.add(this.mainAsteroidBelt);

    // Kuiper Belt: 30 - 55 AU (beyond Neptune)
    this.kuiperBelt = createBelt(30, 55, 12000, 0x6688aa);
    this.kuiperBelt.userData = {
      type: 'heliosphere',
      name: 'Kuiper Belt',
      description: 'Beyond Neptune (30 - 55 AU)',
    };
    this.systemGroup.add(this.kuiperBelt);
  }

  /**
   * Helper to place a star/nebula landmark at its true 3D J2000 spherical direction & logarithmic radius.
   */
  private addDeepSpaceLandmark(
    parent: THREE.Group,
    name: string,
    raH: number,
    decDeg: number,
    distLy: number,
    description: string,
    hexColor: number,
    size: number,
    zoomAU: number
  ): THREE.Vector3 {
    const LY_TO_AU = 63241.077;
    const ra = (raH / 24) * Math.PI * 2;
    const dec = THREE.MathUtils.degToRad(decDeg);
    const au = distLy * LY_TO_AU;

    // True 3D spherical logarithmic radius (preserves full 3D celestial latitude, e.g. Polaris @ +89°, Alpha Cen @ -61°!)
    const visR = Math.min(Math.log10((au / zoomAU) * this.LOG_K + 1) * this.LOG_S, 32.5);
    const cosDec = Math.cos(dec);
    const vx = cosDec * Math.cos(ra) * visR;
    const vy = Math.sin(dec) * visR;
    const vz = -cosDec * Math.sin(ra) * visR;

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(size, 12, 12),
      new THREE.MeshBasicMaterial({ color: hexColor })
    );
    mesh.position.set(vx, vy, vz);
    mesh.userData = { type: 'heliosphere', name, description };
    parent.add(mesh);

    // Clean elevation drop-line directly to the equatorial midplane (y = 0)
    const stalkGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(vx, vy, vz),
      new THREE.Vector3(vx, 0, vz),
    ]);
    const stalkMat = new THREE.LineBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity: 0.24,
    });
    const stalk = new THREE.Line(stalkGeo, stalkMat);
    stalk.raycast = () => {};
    parent.add(stalk);

    return new THREE.Vector3(vx, vy, vz);
  }

  /**
   * Stage 5: Solar Neighborhood (1.6 – 80 ly) — 16 iconic nearby stars within 80 light-years.
   */
  private createNeighborhoodView(): void {
    this.neighborhoodGroup = new THREE.Group();
    this.neighborhoodGroup.position.y = 0;
    this.neighborhoodGroup.visible = false;
    this.scene.add(this.neighborhoodGroup);

    const coreBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.92 })
    );
    coreBeacon.userData = {
      type: 'heliosphere',
      name: 'Solar System & Oort Cloud',
      description: 'Sun + Oort Cloud (~1.6 ly radius)',
    };
    this.neighborhoodGroup.add(coreBeacon);

    const STARS: Array<[string, number, number, number, string, number, number]> = [
      ['Alpha Centauri', 14.66, -60.83, 4.37, 'G2V + K1V + Proxima', 0xfff1c4, 0.54],
      ["Barnard's Star", 17.96, 4.69, 5.96, 'M4V Red Dwarf', 0xff8a5b, 0.34],
      ['Wolf 359', 10.94, 7.01, 7.86, 'M6V Red Dwarf', 0xff784f, 0.3],
      ['Lalande 21185', 11.06, 35.97, 8.31, 'M2V Red Dwarf', 0xff9466, 0.34],
      ['Sirius', 6.75, -16.72, 8.6, 'A1V Blue-White', 0xcbe3ff, 0.62],
      ['Epsilon Eridani', 3.55, -9.46, 10.5, 'K2V Orange', 0xffcc88, 0.44],
      ['61 Cygni', 21.11, 38.75, 11.4, 'K5V Binary', 0xffb36b, 0.4],
      ['Procyon', 7.65, 5.22, 11.46, 'F5IV-V', 0xfff8e7, 0.52],
      ['Tau Ceti', 1.73, -15.94, 11.9, 'G8V Sun-like', 0xffe6a3, 0.44],
      ['Altair', 19.85, 8.87, 16.73, 'A7V', 0xddeaff, 0.5],
      ['Vega', 18.62, 38.78, 25.04, 'A0V', 0xc4dfff, 0.56],
      ['Fomalhaut', 22.96, -29.62, 25.13, 'A3V', 0xd4e6ff, 0.5],
      ['Pollux', 7.76, 28.03, 33.78, 'K0III Giant', 0xffc37a, 0.5],
      ['Arcturus', 14.26, 19.18, 36.7, 'K1.5III Giant', 0xffb563, 0.58],
      ['Capella', 5.28, 46.0, 42.9, 'G8III + G0III', 0xffe49e, 0.54],
      ['Aldebaran', 4.6, 16.51, 65.3, 'K5III Red Giant', 0xff9f52, 0.54],
      ['Regulus', 10.14, 11.97, 79.3, 'B8IV Blue-White', 0xb6d6ff, 0.5],
    ];

    for (const [name, raH, decDeg, distLy, spec, hexColor, size] of STARS) {
      this.addDeepSpaceLandmark(
        this.neighborhoodGroup,
        name,
        raH,
        decDeg,
        distLy,
        `${distLy.toFixed(distLy < 20 ? 2 : 1)} ly (${(distLy / 3.26156).toFixed(1)} pc) • ${spec}`,
        hexColor,
        size,
        100000
      );
    }
  }

  /**
   * Stage 6: Orion Arm & Local Bubble (80 – 4,000 ly) — matches our 867k Gaia 3D starfield reach.
   */
  private createOrionArmView(): void {
    this.orionArmGroup = new THREE.Group();
    this.orionArmGroup.position.y = 0;
    this.orionArmGroup.visible = false;
    this.scene.add(this.orionArmGroup);

    const zoomOrion = 5000000; // Ring 1 ~79 ly, Ring 4 ~3,950 ly
    const LY_TO_AU = 63241.077;

    // Central Solar Neighborhood beacon
    const coreBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.92 })
    );
    coreBeacon.userData = {
      type: 'heliosphere',
      name: 'Solar Neighborhood',
      description: 'Sun & nearby stars (<80 ly)',
    };
    this.orionArmGroup.add(coreBeacon);

    // Whisper-soft translucent Local Bubble cavity (~300 ly radius around Sun, Fresnel rim glow)
    const bubbleR = Math.log10(((300 * LY_TO_AU) / zoomOrion) * this.LOG_K + 1) * this.LOG_S;
    const bubbleGeo = new THREE.SphereGeometry(bubbleR, 36, 24);
    const bubbleMat = new THREE.ShaderMaterial({
      uniforms: {
        color: { value: new THREE.Color(0x00d8ff) },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float rim = pow(1.0 - ndotv, 2.8);
          float alpha = rim * 0.14 + 0.012;
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const localBubble = new THREE.Mesh(bubbleGeo, bubbleMat);
    localBubble.scale.set(1.0, 0.72, 1.0);
    localBubble.userData = {
      type: 'heliosphere',
      name: 'Local Bubble',
      description: 'Low-density supernova cavity (~300 ly radius)',
    };
    this.orionArmGroup.add(localBubble);

    // Delicate dashed equatorial outline of the Local Bubble
    const bubbleRingGeo = new THREE.BufferGeometry().setFromPoints(
      new THREE.EllipseCurve(0, 0, bubbleR, bubbleR, 0, Math.PI * 2, false, 0).getPoints(64)
    );
    bubbleRingGeo.rotateX(-Math.PI / 2);
    const bubbleRing = new THREE.Line(
      bubbleRingGeo,
      new THREE.LineDashedMaterial({
        color: 0x00d8ff,
        transparent: true,
        opacity: 0.18,
        dashSize: 1.2,
        gapSize: 1.0,
        depthWrite: false,
      })
    );
    bubbleRing.computeLineDistances();
    bubbleRing.raycast = () => {};
    this.orionArmGroup.add(bubbleRing);

    // Subtle Orion Spur holographic star-cloud band
    const count = 1800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color(0x55aaff);
    const c2 = new THREE.Color(0x00e5ff);
    for (let i = 0; i < count; i++) {
      // Orion Spur runs roughly along Cygnus (RA~20h) <-> Puppis/Vela (RA~8h)
      const along = (Math.random() - 0.5) * 58;
      const across = (Math.random() - 0.5) * 18 * (0.4 + 0.6 * Math.random());
      const angle = 0.62; // Approximate Orion Spur orientation in equatorial XZ
      const x = along * Math.cos(angle) - across * Math.sin(angle);
      const z = along * Math.sin(angle) + across * Math.cos(angle);
      const r = Math.hypot(x, z);
      if (r > 32) {
        const s = (30 * Math.random()) / r;
        positions[i * 3] = x * s;
        positions[i * 3 + 2] = z * s;
      } else {
        positions[i * 3] = x;
        positions[i * 3 + 2] = z;
      }
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.0;
      const col = Math.random() > 0.4 ? c1 : c2;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    cloudGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const cloudPts = new THREE.Points(
      cloudGeo,
      new THREE.PointsMaterial({
        size: 0.45,
        vertexColors: true,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    cloudPts.raycast = () => {};
    this.orionArmGroup.add(cloudPts);

    const ORION_LANDMARKS: Array<[string, number, number, number, string, number, number]> = [
      ['Hyades Cluster', 4.45, 15.87, 153, 'Open Star Cluster', 0xffe4aa, 0.5],
      ['Spica', 13.42, -11.16, 250, 'B1III Blue Giant', 0x9fc4ff, 0.52],
      ['Polaris', 2.53, 89.26, 433, 'F7Ib North Star', 0xfff3cc, 0.54],
      ['Pleiades (M45)', 3.79, 24.12, 444, 'Open Star Cluster', 0x88ccff, 0.62],
      ['Betelgeuse', 5.92, 7.41, 548, 'M1-2Ia Red Supergiant', 0xff6e3b, 0.62],
      ['Antares', 16.49, -26.43, 550, 'M1.5Iab Red Supergiant', 0xff6338, 0.6],
      ['Helix Nebula', 22.49, -20.84, 655, 'Planetary Nebula', 0x44f0d8, 0.48],
      ['Rigel', 5.24, -8.2, 863, 'B8Ia Blue Supergiant', 0x9ec6ff, 0.6],
      ['Orion Nebula (M42)', 5.59, -5.39, 1344, 'Star-Forming Nebula', 0xff77cc, 0.72],
      ['Ring Nebula (M57)', 18.89, 33.03, 2570, 'Planetary Nebula', 0x55ffcc, 0.48],
      ['North America Nebula', 20.98, 44.33, 2590, 'Emission Nebula', 0xff6699, 0.58],
      ['Deneb', 20.69, 45.28, 2615, 'A2Ia Supergiant', 0xd8ebff, 0.6],
      ['Lagoon Nebula (M8)', 18.06, -24.38, 4100, 'Giant H II Region', 0xff80b5, 0.64],
    ];

    for (const [name, raH, decDeg, distLy, desc, hexColor, size] of ORION_LANDMARKS) {
      this.addDeepSpaceLandmark(
        this.orionArmGroup,
        name,
        raH,
        decDeg,
        distLy,
        `${distLy.toLocaleString()} ly (${Math.round(distLy / 3.26156).toLocaleString()} pc) • ${desc}`,
        hexColor,
        size,
        zoomOrion
      );
    }
  }

  /**
   * Maps Galactic Cartesian light-years centered on Sagittarius A* into undistorted,
   * Sgr A*-centered radar coordinates (horizontal disk in XZ, +Y = North Galactic Pole).
   */
  private gcLyToRadar(gxLy: number, gyLy: number, gzLy: number): [number, number, number] {
    const horizKly = Math.hypot(gxLy, gyLy) / 1000;
    const visR = Math.log10(horizKly * this.MW_LOG_K + 1) * this.MW_LOG_S;
    const ang = Math.atan2(-gyLy, gxLy);
    const vy = THREE.MathUtils.clamp((gzLy / 1000) * 0.09, -13, 13);
    return [Math.cos(ang) * visR, vy, Math.sin(ang) * visR];
  }

  /**
   * Stage 7: Milky Way Galaxy (Centered on Sagittarius A* Black Hole) —
   * Symmetric, undistorted 4-arm (2+2) logarithmic spiral galaxy with the Solar System
   * clearly marked 26.7 kly out in the Orion Spur + 3D Magellanic Clouds in Galactic coords.
   */
  private createMilkyWayView(): void {
    this.milkyWayGroup = new THREE.Group();
    this.milkyWayGroup.position.y = 0;
    this.milkyWayGroup.visible = false;
    this.scene.add(this.milkyWayGroup);

    const gcDistLy = 26670;

    // 1. Sagittarius A* Supermassive Black Hole at exact center (0, 0, 0)
    const bhCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0x050508 })
    );
    bhCore.userData = {
      type: 'heliosphere',
      name: 'Sagittarius A* (Galactic Center)',
      description: 'Supermassive Black Hole (4.3M M☉) • Center of the Milky Way',
    };
    this.milkyWayGroup.add(bhCore);

    // Glowing golden accretion halo ring around Sgr A*
    const accRing = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.85, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffcc66,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    accRing.rotation.x = -Math.PI / 2;
    accRing.userData = bhCore.userData;
    this.milkyWayGroup.add(accRing);

    // 2. Solar System Beacon positioned accurately 26.7 kly out in the Orion Spur (-X axis)
    const [sunRx, sunRy, sunRz] = this.gcLyToRadar(-gcDistLy, 0, 65);
    const sunBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe866 })
    );
    sunBeacon.position.set(sunRx, sunRy, sunRz);
    sunBeacon.userData = {
      type: 'heliosphere',
      name: 'Solar System (Orion Spur)',
      description: '26.7 kly from Sgr A* • Click or zoom in to fly home',
    };
    this.mwSunBeacon = sunBeacon;
    this.milkyWayGroup.add(sunBeacon);

    // Subtle cyan target ring around Solar System so you always spot "home" immediately
    const sunRingGeo = new THREE.BufferGeometry().setFromPoints(
      new THREE.EllipseCurve(0, 0, 1.85, 1.85, 0, Math.PI * 2, false, 0).getPoints(36)
    );
    sunRingGeo.rotateX(-Math.PI / 2);
    const sunRing = new THREE.LineLoop(
      sunRingGeo,
      new THREE.LineBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
      })
    );
    sunRing.position.set(sunRx, sunRy, sunRz);
    sunRing.raycast = () => {};
    this.milkyWayGroup.add(sunRing);

    // 3. Satellite Dwarf Galaxies (LMC & SMC) in true Galactic coordinates relative to Sgr A*
    const addGalacticSatellite = (
      name: string,
      lDeg: number,
      bDeg: number,
      distLy: number,
      desc: string,
      hexColor: number,
      size: number
    ) => {
      const l = THREE.MathUtils.degToRad(lDeg);
      const b = THREE.MathUtils.degToRad(bDeg);
      const gx = distLy * Math.cos(b) * Math.cos(l) - gcDistLy;
      const gy = distLy * Math.cos(b) * Math.sin(l);
      const gz = distLy * Math.sin(b) + 65;
      let [vx, vy, vz] = this.gcLyToRadar(gx, gy, gz);
      const len3 = Math.hypot(vx, vy, vz);
      if (len3 > 32.5) {
        const s = 32.5 / len3;
        vx *= s;
        vy *= s;
        vz *= s;
      }

      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(size, 14, 14),
        new THREE.MeshBasicMaterial({ color: hexColor })
      );
      mesh.position.set(vx, vy, vz);
      mesh.userData = { type: 'heliosphere', name, description: desc };
      this.milkyWayGroup!.add(mesh);

      // Clean short elevation drop-line directly to the Galactic midplane (y = 0)
      const stalk = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(vx, vy, vz),
          new THREE.Vector3(vx, 0, vz),
        ]),
        new THREE.LineBasicMaterial({ color: hexColor, transparent: true, opacity: 0.32 })
      );
      stalk.raycast = () => {};
      this.milkyWayGroup!.add(stalk);
    };

    addGalacticSatellite(
      'Large Magellanic Cloud (LMC)',
      280.47,
      -32.89,
      163000,
      'Satellite Dwarf Galaxy • 163 kly',
      0xaaccff,
      1.15
    );
    addGalacticSatellite(
      'Small Magellanic Cloud (SMC)',
      302.8,
      -44.3,
      200000,
      'Satellite Dwarf Galaxy • 200 kly',
      0x99bbff,
      0.85
    );

    // 4. Undistorted, Sgr A*-centered 4-Arm (2+2) Logarithmic Spiral Galaxy + 28° Central Bar + Orion Spur
    const totalPts = 10000;
    const positions = new Float32Array(totalPts * 3);
    const colors = new Float32Array(totalPts * 3);
    const colCore = new THREE.Color(0xffdfa0);
    const colInner = new THREE.Color(0x99d8ff);
    const colOuter = new THREE.Color(0x3a8fff);
    const tmpCol = new THREE.Color();

    const barAngle = THREE.MathUtils.degToRad(28);
    const cosBar = Math.cos(barAngle);
    const sinBar = Math.sin(barAngle);

    for (let i = 0; i < totalPts; i++) {
      let gx: number;
      let gy: number;
      let gz: number;
      let coreBlend: number;

      if (i < 1900) {
        // Central Galactic Bulge & 28° Tilted Bar (~14 kly long)
        const rBulge = Math.pow(Math.random(), 1.75) * 13500;
        const a = Math.random() * Math.PI * 2;
        const bx = Math.cos(a) * rBulge * 1.6;
        const by = Math.sin(a) * rBulge * 0.54;
        gx = bx * cosBar - by * sinBar;
        gy = bx * sinBar + by * cosBar;
        gz = (Math.random() - 0.5) * 3200 * (1 - rBulge / 15000);
        coreBlend = 1.0 - rBulge / 15000;
      } else if (i < 2600) {
        // Curved Orion-Cygnus Local Spur passing right through the Solar System (-26.7 kly, 0)
        const u = (Math.random() + Math.random() + Math.random() - 1.5) * 0.65;
        const theta = Math.PI - u * 0.55;
        const rSpur = gcDistLy * Math.exp((Math.PI - theta) / 3.65);
        const rr = Math.max(14000, rSpur + (Math.random() - 0.5) * 3200);
        gx = Math.cos(theta) * rr;
        gy = Math.sin(theta) * rr;
        gz = (Math.random() - 0.5) * 1000;
        coreBlend = 0.32;
      } else {
        // 4 Major Logarithmic Spiral Arms (2 stronger primary + 2 secondary, clockwise from NGP)
        const arm = i % 4;
        const isPrimary = arm === 0 || arm === 2;
        const t = Math.pow(Math.random(), 0.72);
        const r = 6500 + t * 48500; // 6.5 .. 55 kly
        const pitch = 3.65;
        const baseAngle = arm * (Math.PI / 2) + barAngle + 0.15 - Math.log(r / 6500) * pitch;
        const spread = (0.1 + 0.17 * t) * (isPrimary ? 0.88 : 1.12) * (Math.random() - 0.5) * 2.0;
        const rJitter = (Math.random() - 0.5) * (1800 + 4400 * t);
        const rr = Math.max(4500, r + rJitter);
        gx = Math.cos(baseAngle + spread) * rr;
        gy = Math.sin(baseAngle + spread) * rr;
        gz = (Math.random() - 0.5) * (1100 + 1600 * t);
        coreBlend = Math.max(0, 1.0 - t * 1.4) * (isPrimary ? 0.55 : 0.35);
      }

      const [rx, ry, rz] = this.gcLyToRadar(gx, gy, gz);
      positions[i * 3] = rx;
      positions[i * 3 + 1] = ry;
      positions[i * 3 + 2] = rz;

      if (coreBlend > 0.35) {
        tmpCol.copy(colInner).lerp(colCore, (coreBlend - 0.35) / 0.65);
      } else {
        tmpCol.copy(colOuter).lerp(colInner, coreBlend / 0.35);
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    const galGeo = new THREE.BufferGeometry();
    galGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    galGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const galPoints = new THREE.Points(
      galGeo,
      new THREE.PointsMaterial({
        size: 0.42,
        vertexColors: true,
        transparent: true,
        opacity: 0.54,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    galPoints.raycast = () => {};
    this.milkyWayGroup.add(galPoints);
  }

  /**
   * Maps a J2000 equatorial Mly vector (White Rabbit swizzle: x, y, z) to Mini-Orrery 3D radar space
   * for Stages 8-12 (localGroup, virgoSupercluster, laniakea, deepUniverse, observableUniverse).
   */
  private extragalacticMlyToRadar(
    xMly: number,
    yMly: number,
    zMly: number,
    scale: 'localGroup' | 'virgoSupercluster' | 'laniakea' | 'deepUniverse' | 'observableUniverse'
  ): [number, number, number] {
    const dist = Math.hypot(xMly, yMly, zMly);
    if (dist < 1e-6) return [0, 0, 0];
    const k =
      scale === 'localGroup'
        ? this.LG_LOG_K
        : scale === 'virgoSupercluster'
          ? this.VS_LOG_K
          : scale === 'laniakea'
            ? this.LK_LOG_K
            : scale === 'deepUniverse'
              ? this.DU_LOG_K
              : this.OU_LOG_K;
    const s =
      scale === 'localGroup'
        ? this.LG_LOG_S
        : scale === 'virgoSupercluster'
          ? this.VS_LOG_S
          : scale === 'laniakea'
            ? this.LK_LOG_S
            : scale === 'deepUniverse'
              ? this.DU_LOG_S
              : this.OU_LOG_S;
    const visR = Math.min(Math.log10(dist * k + 1) * s, 32.5);
    const f = visR / dist;
    return [xMly * f, yMly * f, zMly * f];
  }

  /**
   * Builds Stages 8-12 of the Mini-Orrery cosmic radar:
   *  - Stage 8: Local Group (0.5 - 15 Mly: Milky Way, M31 Andromeda, M33, LMC/SMC, M81/M82, Cen A, NGC 253)
   *  - Stage 9: Virgo Supercluster (15 - 120 Mly: Local Group, M51, M101, M104, M87, Virgo & Fornax Clusters)
   *  - Stage 10: Laniakea & Cosmic Web (120 - 750 Mly: Virgo, Hydra-Centaurus, Great Attractor, Perseus-Pisces, Coma, Shapley)
   *  - Stage 11: Deep Cosmic Web & Quasars (0.75 - 12 Gly: Shapley, SDSS DR18 Web, 3C 273, TON 618)
   *  - Stage 12: Observable Universe & Planck CMB Horizon (12 - 46.5 Gly: SDSS Web, Gaia DR4 Quasars, Planck CMB Shell)
   */
  private createExtragalacticViews() {
    const makeStageGroup = (
      scale: 'localGroup' | 'virgoSupercluster' | 'laniakea' | 'deepUniverse' | 'observableUniverse',
      centerName: string,
      centerDesc: string,
      landmarks: ExtragalacticLandmark[],
      filamentPairs: Array<[string, string]>
    ): THREE.Group => {
      const grp = new THREE.Group();
      grp.visible = false;
      this.scene.add(grp);

      // Center beacon: Milky Way / Local Group (clickable to jump home)
      const mwCore = new THREE.Mesh(
        new THREE.SphereGeometry(scale === 'localGroup' ? 1.05 : 0.85, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x00ffff })
      );
      mwCore.userData = {
        type: 'heliosphere',
        name: centerName,
        description: `${centerDesc} (click to return home)`,
        goHome: true,
      };
      grp.add(mwCore);

      const mwRingGeo = new THREE.BufferGeometry().setFromPoints(
        new THREE.EllipseCurve(0, 0, 2.2, 2.2, 0, 2 * Math.PI, false, 0).getPoints(32)
      );
      mwRingGeo.rotateX(-Math.PI / 2);
      const mwRing = new THREE.LineLoop(
        mwRingGeo,
        new THREE.LineBasicMaterial({
          color: 0x00ffff,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
        })
      );
      mwRing.raycast = () => {};
      grp.add(mwRing);

      // Local Group zero-velocity boundary (~3.2 Mly) in Stage 8
      if (scale === 'localGroup') {
        const lgBoundR = Math.log10(3.2 * this.LG_LOG_K + 1) * this.LG_LOG_S;
        const boundGeo = new THREE.BufferGeometry().setFromPoints(
          new THREE.EllipseCurve(0, 0, lgBoundR, lgBoundR, 0, 2 * Math.PI, false, 0).getPoints(64)
        );
        boundGeo.rotateX(-Math.PI / 2);
        const boundLine = new THREE.LineLoop(
          boundGeo,
          new THREE.LineBasicMaterial({
            color: 0x4de0a8,
            transparent: true,
            opacity: 0.34,
            blending: THREE.AdditiveBlending,
          })
        );
        boundLine.raycast = () => {};
        grp.add(boundLine);
      }

      // Plot each real 3D galaxy / cluster / quasar landmark
      const posById = new Map<string, THREE.Vector3>();
      posById.set('mw', new THREE.Vector3(0, 0, 0));

      for (const lm of landmarks) {
        const [xMpc, yMpc, zMpc] = raDecDistMlyToEqMpc(lm.raDeg, lm.decDeg, lm.distMly);
        const xMly = xMpc * 3.261563777;
        const yMly = yMpc * 3.261563777;
        const zMly = zMpc * 3.261563777;
        const [rx, ry, rz] = this.extragalacticMlyToRadar(xMly, yMly, zMly, scale);
        const vPos = new THREE.Vector3(rx, ry, rz);
        posById.set(lm.id, vPos);

        const isCluster = lm.kind === 'cluster' || lm.kind === 'supercluster';
        const isQuasar = lm.kind === 'quasar';
        const isMajorSpiral = lm.id === 'm31' || lm.id === 'm87' || lm.id === 'm101' || lm.id === 'm81';
        const dotR = isQuasar
          ? 1.15
          : isCluster
            ? scale === 'deepUniverse' || scale === 'observableUniverse'
              ? 1.1
              : 1.45
            : isMajorSpiral
              ? 1.05
              : lm.kind === 'dwarf'
                ? 0.55
                : 0.78;

        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(dotR, 14, 14),
          new THREE.MeshBasicMaterial({ color: lm.color })
        );
        mesh.position.copy(vPos);
        const distLabel =
          lm.distMly >= 1000
            ? `${(lm.distMly / 1000).toFixed(lm.distMly >= 10000 ? 1 : 2)} Gly`
            : lm.distMly >= 1
              ? `${lm.distMly.toFixed(lm.distMly >= 10 ? 0 : 2)} Mly`
              : `${Math.round(lm.distMly * 1000)} kly`;
        mesh.userData = {
          type: 'heliosphere',
          name: lm.name,
          description: `${distLabel} • Click to fly there`,
          landmarkId: lm.id,
        };
        grp.add(mesh);

        // Soft outer halo for major spirals, superclusters & hyperluminous quasars
        if (isCluster || isQuasar || lm.id === 'm31') {
          const halo = new THREE.Mesh(
            new THREE.SphereGeometry(dotR * (isQuasar ? 2.4 : 2.1), 14, 14),
            new THREE.MeshBasicMaterial({
              color: isQuasar ? (lm.jetColor ?? lm.color) : lm.color,
              transparent: true,
              opacity: isQuasar ? 0.34 : isCluster ? 0.22 : 0.28,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          halo.position.copy(vPos);
          halo.raycast = () => {};
          grp.add(halo);
        }

        // Relativistic jet marker for quasars (3C 273, TON 618)
        if (isQuasar) {
          const jetLen = lm.bipolarJet ? 3.4 : 2.8;
          const jetStart = lm.bipolarJet
            ? new THREE.Vector3(rx, ry - jetLen, rz)
            : vPos.clone();
          const jetEnd = new THREE.Vector3(rx, ry + jetLen, rz);
          const jetLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([jetStart, jetEnd]),
            new THREE.LineBasicMaterial({
              color: lm.jetColor ?? 0x66ddff,
              transparent: true,
              opacity: 0.72,
              blending: THREE.AdditiveBlending,
            })
          );
          jetLine.raycast = () => {};
          grp.add(jetLine);
        }

        // Clean elevation stalk to radar midplane (y = 0)
        if (Math.abs(ry) > 0.35) {
          const stalk = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([vPos, new THREE.Vector3(rx, 0, rz)]),
            new THREE.LineBasicMaterial({
              color: lm.color,
              transparent: true,
              opacity: 0.28,
            })
          );
          stalk.raycast = () => {};
          grp.add(stalk);
        }
      }

      // Cosmic-web filament bridges & scattered field galaxies
      const webPts: number[] = [];
      const webCols: number[] = [];
      const tmpC = new THREE.Color();
      let seed =
        scale === 'localGroup'
          ? 101
          : scale === 'virgoSupercluster'
            ? 202
            : scale === 'laniakea'
              ? 303
              : scale === 'deepUniverse'
                ? 404
                : 505;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };

      for (const [idA, idB] of filamentPairs) {
        const a = posById.get(idA);
        const b = posById.get(idB);
        if (!a || !b) continue;
        // Subtle filament guide line
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([a, b]),
          new THREE.LineBasicMaterial({
            color: scale === 'laniakea' ? 0x88bbff : 0x55aadd,
            transparent: true,
            opacity: 0.24,
            blending: THREE.AdditiveBlending,
          })
        );
        line.raycast = () => {};
        grp.add(line);

        // Luminous galaxy stream along the filament
        const count = scale === 'laniakea' ? 120 : 65;
        for (let i = 0; i < count; i++) {
          const t = rand();
          const spread = scale === 'laniakea' ? 2.4 : 1.5;
          const px = a.x + (b.x - a.x) * t + (rand() - 0.5) * spread;
          const py = a.y + (b.y - a.y) * t + (rand() - 0.5) * spread;
          const pz = a.z + (b.z - a.z) * t + (rand() - 0.5) * spread;
          if (Math.hypot(px, py, pz) > 33) continue;
          webPts.push(px, py, pz);
          tmpC.setHSL(0.56 + rand() * 0.14, 0.72, 0.58 + rand() * 0.25);
          webCols.push(tmpC.r, tmpC.g, tmpC.b);
        }
      }

      // Volumetric 3D cosmic-web + quasar distribution for Stages 11 & 12
      if (scale === 'deepUniverse' || scale === 'observableUniverse') {
        const maxR = scale === 'observableUniverse' ? 30.8 : 31.6;
        // Generate deterministic Voronoi-like cosmic web nodes & connecting filaments inside the sphere
        const nodeCount = scale === 'observableUniverse' ? 42 : 34;
        const nodes: Array<[number, number, number]> = [];
        for (let i = 0; i < nodeCount; i++) {
          const u = rand() * 2 - 1;
          const th = rand() * Math.PI * 2;
          const rad = (0.16 + 0.82 * rand() ** 0.6) * maxR;
          const s = Math.sqrt(Math.max(0, 1 - u * u));
          nodes.push([rad * s * Math.cos(th), rad * u * 0.85, rad * s * Math.sin(th)]);
        }
        // Connect nearby nodes into filament streams + supercluster knots
        for (let i = 0; i < nodes.length; i++) {
          const [ax, ay, az] = nodes[i];
          // Cluster knot halo
          for (let k = 0; k < 10; k++) {
            const px = ax + (rand() - 0.5) * 2.4;
            const py = ay + (rand() - 0.5) * 2.4;
            const pz = az + (rand() - 0.5) * 2.4;
            if (Math.hypot(px, py, pz) > maxR) continue;
            webPts.push(px, py, pz);
            tmpC.setHSL(0.11 + rand() * 0.08, 0.75, 0.65 + rand() * 0.2); // Golden elliptical clusters
            webCols.push(tmpC.r, tmpC.g, tmpC.b);
          }
          for (let j = i + 1; j < nodes.length; j++) {
            const [bx, by, bz] = nodes[j];
            const d = Math.hypot(bx - ax, by - ay, bz - az);
            if (d > 16.5) continue;
            const segPts = 14;
            for (let k = 0; k < segPts; k++) {
              const t = rand();
              const px = ax + (bx - ax) * t + (rand() - 0.5) * 1.9;
              const py = ay + (by - ay) * t + (rand() - 0.5) * 1.9;
              const pz = az + (bz - az) * t + (rand() - 0.5) * 1.9;
              if (Math.hypot(px, py, pz) > maxR) continue;
              webPts.push(px, py, pz);
              const isQuasarShell = scale === 'observableUniverse' && Math.hypot(px, py, pz) > 19.0;
              if (isQuasarShell) {
                tmpC.setHSL(0.76 + rand() * 0.14, 0.78, 0.62 + rand() * 0.22); // Violet-magenta Gaia DR4 quasars
              } else {
                tmpC.setHSL(0.55 + rand() * 0.14, 0.68, 0.55 + rand() * 0.24); // Blue-cyan cosmic web
              }
              webCols.push(tmpC.r, tmpC.g, tmpC.b);
            }
          }
        }
      }

      if (webPts.length > 0) {
        const webGeo = new THREE.BufferGeometry();
        webGeo.setAttribute('position', new THREE.Float32BufferAttribute(webPts, 3));
        webGeo.setAttribute('color', new THREE.Float32BufferAttribute(webCols, 3));
        const webPoints = new THREE.Points(
          webGeo,
          new THREE.PointsMaterial({
            size: scale === 'observableUniverse' ? 0.44 : 0.48,
            vertexColors: true,
            transparent: true,
            opacity: scale === 'observableUniverse' ? 0.52 : 0.48,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        webPoints.raycast = () => {};
        grp.add(webPoints);
      }

      // Helper for hoverable cosmological reference shells in Stages 11 & 12
      const addCosmoShellRing = (
        distMly: number,
        color: number,
        opacity: number,
        dashed: boolean,
        name: string,
        description: string
      ) => {
        const k = scale === 'deepUniverse' ? this.DU_LOG_K : this.OU_LOG_K;
        const s = scale === 'deepUniverse' ? this.DU_LOG_S : this.OU_LOG_S;
        const r = Math.min(Math.log10(distMly * k + 1) * s, 32.0);
        const pts = new THREE.EllipseCurve(0, 0, r, r, 0, 2 * Math.PI, false, 0).getPoints(96);
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        geo.rotateX(-Math.PI / 2);
        const mat = dashed
          ? new THREE.LineDashedMaterial({
              color,
              transparent: true,
              opacity,
              dashSize: 1.4,
              gapSize: 0.9,
              blending: THREE.AdditiveBlending,
            })
          : new THREE.LineBasicMaterial({
              color,
              transparent: true,
              opacity,
              blending: THREE.AdditiveBlending,
            });
        const ring = new THREE.Line(geo, mat);
        if (dashed) ring.computeLineDistances();
        ring.userData = {
          type: 'heliosphere',
          name,
          description,
        };
        grp.add(ring);
        return r;
      };

      if (scale === 'deepUniverse') {
        addCosmoShellRing(
          9820,
          0x66aaff,
          0.42,
          true,
          'SDSS DR18 Spectroscopic Web',
          '~9.8 Gly • 250,000 real spectroscopic galaxies'
        );
      }

      if (scale === 'observableUniverse') {
        addCosmoShellRing(
          9820,
          0x66aaff,
          0.32,
          true,
          'SDSS DR18 Deep Galaxy Shell',
          '~9.8 Gly • Deep spectroscopic galaxy surveys'
        );
        addCosmoShellRing(
          24900,
          0xc878ff,
          0.42,
          true,
          'ESA Gaia DR4 Quasar Shell',
          '~24.9 Gly comoving • 65,000 high-redshift quasars'
        );
        const cmbR = addCosmoShellRing(
          46350,
          0xff9d52,
          0.72,
          false,
          'Planck CMB Horizon',
          '~46.3 Gly comoving • Surface of Last Scattering (380,000 yr after Big Bang)'
        );

        // 3D Translucent ESA Planck Cosmic Microwave Background (CMB) Last-Scattering Horizon Sphere
        const cmbSphereGeo = new THREE.SphereGeometry(cmbR, 48, 36);
        const cmbSphereMat = new THREE.ShaderMaterial({
          vertexShader: /* glsl */ `
            varying vec3 vDir;
            varying vec3 vNormalView;
            varying vec3 vViewDir;
            void main() {
              vDir = normalize(position);
              vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
              vNormalView = normalize(normalMatrix * normal);
              vViewDir = normalize(-mvPos.xyz);
              gl_Position = projectionMatrix * mvPos;
            }
          `,
          fragmentShader: /* glsl */ `
            varying vec3 vDir;
            varying vec3 vNormalView;
            varying vec3 vViewDir;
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
              for (int i = 0; i < 4; i++) {
                v += a * n3(p);
                p = p * 2.15 + vec3(3.1, -1.7, 2.3);
                a *= 0.52;
              }
              return v;
            }
            void main() {
              // Authentic ESA Planck acoustic-peak temperature palette (cold blue -> cyan -> warm gold -> hot orange-red)
              float t = clamp((fbm(vDir * 6.5) * 0.65 + fbm(vDir * 15.0) * 0.35 - 0.18) * 1.65, 0.0, 1.0);
              vec3 c0 = vec3(0.06, 0.20, 0.62);
              vec3 c1 = vec3(0.18, 0.66, 0.92);
              vec3 c2 = vec3(0.96, 0.84, 0.38);
              vec3 c3 = vec3(0.92, 0.28, 0.12);
              vec3 col = t < 0.35 ? mix(c0, c1, t / 0.35)
                       : t < 0.68 ? mix(c1, c2, (t - 0.35) / 0.33)
                                  : mix(c2, c3, (t - 0.68) / 0.32);
              // Fresnel-weighted shell so interior Cosmic Web & ship remain razor-sharp while the CMB horizon glows vibrantly
              float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
              float rim = pow(1.0 - ndotv, 2.1);
              float alpha = 0.055 + rim * 0.34;
              gl_FragColor = vec4(col, alpha);
            }
          `,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const cmbSphere = new THREE.Mesh(cmbSphereGeo, cmbSphereMat);
        cmbSphere.raycast = () => {};
        grp.add(cmbSphere);
      }

      return grp;
    };

    const localGroupLandmarks = EXTRAGALACTIC_LANDMARKS.filter(
      (lm) => lm.distMly >= 0.15 && lm.distMly <= 15.0
    );
    this.localGroupGroup = makeStageGroup(
      'localGroup',
      'Milky Way Galaxy',
      'Home Spiral Galaxy • Local Group Core',
      localGroupLandmarks,
      [
        ['mw', 'm31'],
        ['m31', 'm33'],
        ['mw', 'ngc253'],
        ['mw', 'cen_a'],
        ['mw', 'm81'],
      ]
    );

    const virgoLandmarks = EXTRAGALACTIC_LANDMARKS.filter(
      (lm) => lm.distMly >= 2.0 && lm.distMly <= 120.0
    );
    this.virgoGroup = makeStageGroup(
      'virgoSupercluster',
      'Local Group (MW & M31)',
      'Outskirts of the Virgo Supercluster',
      virgoLandmarks,
      [
        ['mw', 'm81'],
        ['mw', 'm101'],
        ['mw', 'm51'],
        ['mw', 'm104'],
        ['mw', 'virgo_cluster'],
        ['m104', 'virgo_cluster'],
        ['mw', 'fornax_cluster'],
      ]
    );

    const laniakeaLandmarks = EXTRAGALACTIC_LANDMARKS.filter(
      (lm) => lm.distMly >= 20.0 && lm.distMly <= 800.0
    );
    this.laniakeaGroup = makeStageGroup(
      'laniakea',
      'Local Group / Milky Way',
      'Laniakea Supercluster Wing',
      laniakeaLandmarks,
      [
        ['mw', 'virgo_cluster'],
        ['mw', 'fornax_cluster'],
        ['virgo_cluster', 'hydra_centaurus'],
        ['hydra_centaurus', 'great_attractor'],
        ['great_attractor', 'shapley'],
        ['virgo_cluster', 'coma_cluster'],
        ['mw', 'perseus_pisces'],
      ]
    );

    const deepUniverseLandmarks = EXTRAGALACTIC_LANDMARKS.filter(
      (lm) => lm.distMly >= 150.0 && lm.distMly <= 12000.0
    );
    this.deepUniverseGroup = makeStageGroup(
      'deepUniverse',
      'Laniakea Supercluster',
      'Home Supercluster Basin • Deep Cosmic Web',
      deepUniverseLandmarks,
      [
        ['mw', 'great_attractor'],
        ['great_attractor', 'shapley'],
        ['mw', 'coma_cluster'],
        ['mw', 'perseus_pisces'],
        ['shapley', 'qso_3c273'],
      ]
    );

    const observableLandmarks = EXTRAGALACTIC_LANDMARKS.filter((lm) => lm.distMly >= 500.0);
    this.observableUniverseGroup = makeStageGroup(
      'observableUniverse',
      'Laniakea / Milky Way',
      'Center of our Observable Universe (46.3 Gly radius)',
      observableLandmarks,
      []
    );
  }

  private getLogPosition(x: number, z: number, zoom = 1): { x: number; z: number } {
    const dist = Math.sqrt(x * x + z * z);
    const distAU = dist / AU_TO_SCENE; // Normalize to AU
    if (distAU < 0.0001) return { x: 0, z: 0 };

    let visualDist: number;
    if (zoom === 0.02) {
      // TERRESTRIAL (Linear): 1 AU = 32 units
      visualDist = distAU * 32;
    } else {
      // PLANETARY/SOLAR/INTERSTELLAR (Logarithmic)
      visualDist = Math.log10((distAU / zoom) * this.LOG_K + 1) * this.LOG_S;
    }

    // Normalize and scale
    const angle = Math.atan2(z, x);
    return {
      x: Math.cos(angle) * visualDist,
      z: Math.sin(angle) * visualDist,
    };
  }

  /**
   * Set callback for scale change events
   */
  public setOnScaleChange(callback: (scale: MiniOrreryScale) => void) {
    this.onScaleChange = callback;
  }

  /**
   * Set callback when the user clicks the Solar System beacon in Stage 7+ views
   */
  public setOnSelectSolarSystem(callback: () => void) {
    this.onSelectSolarSystem = callback;
  }

  /**
   * Set callback when the user clicks a galaxy/supercluster beacon in Stages 8-10
   */
  public setOnSelectExtragalacticLandmark(callback: (landmarkId: string) => void) {
    this.onSelectExtragalacticLandmark = callback;
  }

  /**
   * Toggle the translucent 3D navigation sphere shell & meridian rings (Option A <-> Option C).
   */
  public setShowSphere(visible: boolean) {
    if (this.hologramShellGroup) {
      this.hologramShellGroup.visible = visible;
    }
  }

  /**
   * Toggle the midplane polar grid & distance ring labels.
   */
  public setShowGrid(visible: boolean) {
    this.showGrid = visible;
    if (this.gridHelper) {
      this.gridHelper.visible = visible;
    }
    if (this.labelContainer) {
      this.labelContainer.style.display = visible ? '' : 'none';
    }
  }

  // Reusable vectors for exact 3D ship positioning & Jacobian heading in log-radar space
  private readonly tmpCamVec = new THREE.Vector3();
  private readonly tmpTargetVec = new THREE.Vector3();
  private readonly tmpShipForward = new THREE.Vector3();
  private readonly tmpShipNext = new THREE.Vector3();
  private readonly tmpShipHeading = new THREE.Vector3();
  private readonly tmpInvTiltAxis = new THREE.Vector3(1, 0, 0);
  private readonly tmpForwardZ = new THREE.Vector3(0, 0, 1);

  /**
   * Maps a 3D virtual world scene position into the active MiniOrrery stage's radar space.
   * Used both for exact ship placement and for computing the local Jacobian heading vector
   * so the ship cone ALWAYS points dead-straight along its actual 3D zoom trajectory!
   */
  private mapWorldPosToRadar(
    pos: { x: number; y: number; z: number },
    scale: MiniOrreryScale,
    clampToSphere: boolean
  ): THREE.Vector3 {
    if (
      scale === 'localGroup' ||
      scale === 'virgoSupercluster' ||
      scale === 'laniakea' ||
      scale === 'deepUniverse' ||
      scale === 'observableUniverse'
    ) {
      const invTiltX =
        config.referencePlane === 'Ecliptic' ? THREE.MathUtils.degToRad(23.44) : 0;
      const sceneToMly = 3.261563777 / (PARSEC_TO_SCENE * 1_000_000);
      const eq = new THREE.Vector3(pos.x, pos.y, pos.z).applyAxisAngle(
        this.tmpInvTiltAxis,
        invTiltX
      );
      const [rx, ry, rz] = this.extragalacticMlyToRadar(
        eq.x * sceneToMly,
        eq.y * sceneToMly,
        eq.z * sceneToMly,
        scale
      );
      return new THREE.Vector3(rx, ry, rz);
    }

    if (scale === 'milkyWay') {
      const eclipticTiltX =
        config.referencePlane === 'Ecliptic' ? THREE.MathUtils.degToRad(-23.44) : 0;
      const gal = worldScenePosToGalacticCenterLy(pos, eclipticTiltX);
      let [rx, ry, rz] = this.gcLyToRadar(gal.gx, gal.gy, gal.gz);
      if (clampToSphere) {
        const r3 = Math.hypot(rx, ry, rz);
        if (r3 > 32.5) {
          const s = 32.5 / r3;
          rx *= s;
          ry *= s;
          rz *= s;
        }
      }
      return new THREE.Vector3(rx, ry, rz);
    }

    if (scale === 'neighborhood' || scale === 'orionArm') {
      // Undo Ecliptic reference-plane tilt so ship aligns 100% with J2000 equatorial stars & nebulae (M42, Betelgeuse, Sirius...)
      const invTiltX =
        config.referencePlane === 'Ecliptic' ? THREE.MathUtils.degToRad(23.44) : 0;
      const eq = new THREE.Vector3(pos.x, pos.y, pos.z).applyAxisAngle(
        this.tmpInvTiltAxis,
        invTiltX
      );
      const zoom = scale === 'neighborhood' ? 100000 : 5000000;
      const dist3 = eq.length();
      if (dist3 > 1e-6) {
        const distAU3 = dist3 / AU_TO_SCENE;
        const rawVisR = Math.log10((distAU3 / zoom) * this.LOG_K + 1) * this.LOG_S;
        const visR = clampToSphere ? Math.min(rawVisR, 32.5) : rawVisR;
        return new THREE.Vector3(
          (eq.x / dist3) * visR,
          (eq.y / dist3) * visR,
          (eq.z / dist3) * visR
        );
      }
      return new THREE.Vector3(0, 0, 0);
    }

    // Planar Solar System stages (terrestrial, planetary, solar, interstellar)
    const zoom =
      scale === 'terrestrial'
        ? 0.02
        : scale === 'planetary'
          ? 1.0
          : scale === 'solar'
            ? 50
            : 2500;
    const viewPos = this.getLogPosition(pos.x, pos.z, zoom);
    return new THREE.Vector3(viewPos.x, 0, viewPos.z);
  }

  /**
   * Computes the exact local tangent heading of the ship in the active logarithmic radar space
   * by differentiating `mapWorldPosToRadar` along the camera's forward look vector.
   * Ensures the ship nose ALWAYS aligns with its true 3D zoom motion (zero sideways crabbing!).
   */
  private updateShipOrientation(
    camPos: { x: number; y: number; z: number },
    targetPos: { x: number; y: number; z: number },
    scale: MiniOrreryScale
  ): void {
    if (!this.shipMesh) return;
    this.tmpCamVec.set(camPos.x, camPos.y, camPos.z);
    this.tmpTargetVec.set(targetPos.x, targetPos.y, targetPos.z);
    this.tmpShipForward.subVectors(this.tmpTargetVec, this.tmpCamVec);
    const lookLen = this.tmpShipForward.length();
    if (lookLen < 1e-12) return;
    this.tmpShipForward.divideScalar(lookLen);

    const eps = Math.max(lookLen * 0.01, this.tmpCamVec.length() * 1e-4, 1e-6);
    this.tmpShipNext.copy(this.tmpCamVec).addScaledVector(this.tmpShipForward, eps);

    const r0 = this.mapWorldPosToRadar(this.tmpCamVec, scale, false);
    const r1 = this.mapWorldPosToRadar(this.tmpShipNext, scale, false);
    this.tmpShipHeading.subVectors(r1, r0);

    // Fallback for purely vertical look in planar stages (where XZ projection is tiny)
    if (this.tmpShipHeading.lengthSq() < 1e-14) {
      this.tmpShipHeading.set(this.tmpShipForward.x, 0, this.tmpShipForward.z);
      if (this.tmpShipHeading.lengthSq() < 1e-14) return;
    }

    this.tmpShipHeading.normalize();
    this.shipMesh.quaternion.setFromUnitVectors(this.tmpForwardZ, this.tmpShipHeading);
  }

  // Interface for virtual position provider
  public update(
    planets: PlanetWrapper[],
    controls?: {
      getVirtualPosition(): { x: number; y: number; z: number };
      getVirtualTarget(): { x: number; y: number; z: number };
    }
  ) {
    if (!this.container) return;

    const time = performance.now() / 1000;

    // Update Oort Cloud shader time
    if (this.innerOortCloudTorus instanceof THREE.Points) {
      const mat = this.innerOortCloudTorus.material;
      if (mat instanceof THREE.ShaderMaterial) {
        mat.uniforms.uTime.value = time;
      }
    }
    if (this.extendedOortCloudRing instanceof THREE.Points) {
      const mat = this.extendedOortCloudRing.material;
      if (mat instanceof THREE.ShaderMaterial) {
        mat.uniforms.uTime.value = time;
      }
    }

    // Update Grid Labels
    this.updateGridLabels();

    // Update Ship position (from virtual camera position via controls)
    if (controls) {
      if (!this.shipMesh) {
        // Create ship indicator - cone pointing in +Z direction (horizontal)
        const shipGeo = new THREE.ConeGeometry(1.0, 2.0, 8);
        // Rotate so tip points in +Z (forward direction, into camera look)
        shipGeo.rotateX(Math.PI / 2);
        const shipMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.shipMesh = new THREE.Mesh(shipGeo, shipMat);
        this.shipMesh.position.y = 0; // On the orbital plane
        this.systemGroup.add(this.shipMesh);

        // Ship elevation drop-line to midplane (unit segment from 0 -> -1, scaled dynamically to viewY)
        const stalkGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, -1, 0),
        ]);
        const stalkMat = new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.42,
        });
        this.shipStalk = new THREE.Line(stalkGeo, stalkMat);
        this.shipStalk.visible = false;
        this.systemGroup.add(this.shipStalk);
      }

      // Update ship position from virtual camera position
      const camPos = controls.getVirtualPosition();
      const targetPos = controls.getVirtualTarget();

      // Check for scale switch based on full 3D ship distance from origin (10-stage cosmic ladder)
      const shipDistFromSun = Math.hypot(camPos.x, camPos.y, camPos.z);
      const distAU = shipDistFromSun / AU_TO_SCENE; // Normalize to AU
      const distMly = ((shipDistFromSun / PARSEC_TO_SCENE) * 3.261563777) / 1_000_000;

      const TERRESTRIAL_THRESHOLD = 1.0; // AU (Earth Orbit)
      const PLANETARY_THRESHOLD = 50; // AU (Planetary System)
      const SOLAR_THRESHOLD = 2500; // AU (Inner Solar System / Heliosphere)
      const OORT_THRESHOLD = 100000; // AU (~1.58 ly, Outer Solar System / Oort Cloud)
      const NEIGHBORHOOD_THRESHOLD = 5000000; // AU (~79 ly, Solar Neighborhood)
      const ORION_ARM_THRESHOLD = 250000000; // AU (~3,950 ly, Orion Arm & Local Bubble)
      const MILKY_WAY_THRESHOLD_MLY = 0.5; // 500 kly (Milky Way Galaxy & Halo)
      const LOCAL_GROUP_THRESHOLD_MLY = 15.0; // 15 Mly (Local Group & Nearby Galaxies)
      const VIRGO_THRESHOLD_MLY = 120.0; // 120 Mly (Virgo Supercluster)
      const LANIAKEA_THRESHOLD_MLY = 750.0; // 750 Mly (Laniakea & Nearby Cosmic Web)
      const DEEP_UNIVERSE_THRESHOLD_MLY = 12000.0; // 12 Gly (Deep Cosmic Web & Quasars)

      let targetScale: MiniOrreryScale;
      if (distAU <= TERRESTRIAL_THRESHOLD) {
        targetScale = 'terrestrial';
      } else if (distAU <= PLANETARY_THRESHOLD) {
        targetScale = 'planetary';
      } else if (distAU <= SOLAR_THRESHOLD) {
        targetScale = 'solar';
      } else if (distAU <= OORT_THRESHOLD) {
        targetScale = 'interstellar';
      } else if (distAU <= NEIGHBORHOOD_THRESHOLD) {
        targetScale = 'neighborhood';
      } else if (distAU <= ORION_ARM_THRESHOLD) {
        targetScale = 'orionArm';
      } else if (distMly <= MILKY_WAY_THRESHOLD_MLY) {
        targetScale = 'milkyWay';
      } else if (distMly <= LOCAL_GROUP_THRESHOLD_MLY) {
        targetScale = 'localGroup';
      } else if (distMly <= VIRGO_THRESHOLD_MLY) {
        targetScale = 'virgoSupercluster';
      } else if (distMly <= LANIAKEA_THRESHOLD_MLY) {
        targetScale = 'laniakea';
      } else if (distMly <= DEEP_UNIVERSE_THRESHOLD_MLY) {
        targetScale = 'deepUniverse';
      } else {
        targetScale = 'observableUniverse';
      }

      // Update Sun scaling logic
      const isDeepScale =
        targetScale === 'solar' ||
        targetScale === 'interstellar' ||
        targetScale === 'neighborhood' ||
        targetScale === 'orionArm' ||
        targetScale === 'milkyWay' ||
        targetScale === 'localGroup' ||
        targetScale === 'virgoSupercluster' ||
        targetScale === 'laniakea' ||
        targetScale === 'deepUniverse' ||
        targetScale === 'observableUniverse';
      let sunScale = 1.2;
      if (targetScale === 'terrestrial') sunScale = 2.5;
      else if (isDeepScale) sunScale = 0.1;

      this.sunMesh.scale.setScalar(sunScale);
      if (this.sunCorona) this.sunCorona.scale.setScalar(sunScale);
      if (this.sunLight) {
        this.sunLight.intensity = targetScale === 'planetary' ? 3 : 1;
        this.sunLight.distance = targetScale === 'planetary' ? 15 : 5;
      }

      // Handle scale transitions
      if (targetScale !== this.currentScale) {
        this.currentScale = targetScale;

        this.systemGroup.visible = targetScale === 'terrestrial' || targetScale === 'planetary';
        if (this.terrestrialGroup) {
          this.terrestrialGroup.visible = targetScale === 'terrestrial';
        }
        if (this.heliosphereGroup) {
          this.heliosphereGroup.visible = targetScale === 'solar' || targetScale === 'interstellar';
          const heliosphereScale = targetScale === 'interstellar' ? 0.0366 : 1.0;
          this.heliosphereGroup.scale.setScalar(heliosphereScale);
        }
        if (this.neighborhoodGroup) {
          this.neighborhoodGroup.visible = targetScale === 'neighborhood';
        }
        if (this.orionArmGroup) {
          this.orionArmGroup.visible = targetScale === 'orionArm';
        }
        if (this.milkyWayGroup) {
          this.milkyWayGroup.visible = targetScale === 'milkyWay';
        }
        if (this.localGroupGroup) {
          this.localGroupGroup.visible = targetScale === 'localGroup';
        }
        if (this.virgoGroup) {
          this.virgoGroup.visible = targetScale === 'virgoSupercluster';
        }
        if (this.laniakeaGroup) {
          this.laniakeaGroup.visible = targetScale === 'laniakea';
        }
        if (this.deepUniverseGroup) {
          this.deepUniverseGroup.visible = targetScale === 'deepUniverse';
        }
        if (this.observableUniverseGroup) {
          this.observableUniverseGroup.visible = targetScale === 'observableUniverse';
        }

        if (this.mainAsteroidBelt) {
          this.mainAsteroidBelt.visible = targetScale === 'planetary';
        }
        if (this.kuiperBelt) {
          this.kuiperBelt.visible = targetScale === 'planetary';
        }
        if (this.extendedOortCloudRing) {
          this.extendedOortCloudRing.visible = targetScale === 'interstellar';
        }
        if (this.innerOortCloudTorus) {
          this.innerOortCloudTorus.visible = targetScale === 'solar';
        }

        if (this.onScaleChange) this.onScaleChange(targetScale);
      }

      // Update ship position, parent group, elevation stalk, and exact 3D log-Jacobian heading
      if (this.shipMesh) {
        const radarPos = this.mapWorldPosToRadar(camPos, this.currentScale, true);

        let targetParent: THREE.Object3D = this.scene;
        if (this.currentScale === 'planetary' && this.systemGroup)
          targetParent = this.systemGroup;
        else if (this.currentScale === 'terrestrial' && this.terrestrialGroup)
          targetParent = this.terrestrialGroup;
        else if (this.currentScale === 'solar' && this.heliosphereGroup)
          targetParent = this.heliosphereGroup;

        if (this.shipMesh.parent !== targetParent) {
          if (this.shipMesh.parent) this.shipMesh.parent.remove(this.shipMesh);
          targetParent.add(this.shipMesh);
          if (this.shipStalk) {
            if (this.shipStalk.parent) this.shipStalk.parent.remove(this.shipStalk);
            targetParent.add(this.shipStalk);
          }
        }

        this.shipMesh.position.copy(radarPos);
        this.updateShipOrientation(camPos, targetPos, this.currentScale);

        if (this.shipStalk) {
          this.shipStalk.position.copy(radarPos);
          const showStalk = Math.abs(radarPos.y) > 0.35;
          this.shipStalk.visible = showStalk;
          if (showStalk) {
            // Segment is (0,0,0) -> (0,-1,0), so scale.y = viewY connects (viewX, viewY, viewZ) -> (viewX, 0, viewZ)
            this.shipStalk.scale.y = radarPos.y;
          }
        }
      }
    }

    // Update Hologram Shader
    if (this.hologramSphere && this.hologramSphere.material instanceof THREE.ShaderMaterial) {
      this.hologramSphere.material.uniforms.time.value = time;
    }

    // Update Sun Shader
    if (this.sunMesh && this.sunMesh.material instanceof THREE.ShaderMaterial) {
      this.sunMesh.material.uniforms.time.value = time;
    }

    // Update Particle Belts (Asteroids & Oort)
    const updatePointsTime = (points: THREE.Points | null) => {
      if (points?.material instanceof THREE.ShaderMaterial) {
        points.material.uniforms.uTime.value = time;
      }
    };
    updatePointsTime(this.vatiraBelt);
    updatePointsTime(this.atiraBelt);
    updatePointsTime(this.mainAsteroidBelt);
    updatePointsTime(this.kuiperBelt);
    updatePointsTime(this.solarMainBelt);
    updatePointsTime(this.solarKuiperBelt);
    if (this.innerOortCloudTorus instanceof THREE.Points)
      updatePointsTime(this.innerOortCloudTorus);
    if (this.extendedOortCloudRing instanceof THREE.Points)
      updatePointsTime(this.extendedOortCloudRing);

    // Update heliosphere planets when in solar or interstellar scale
    if (
      (this.currentScale === 'solar' || this.currentScale === 'interstellar') &&
      this.helioPlanetsMap.size > 0
    ) {
      for (const p of planets) {
        if (p.data.type === 'dwarf') continue;
        const helioMesh = this.helioPlanetsMap.get(p.data.name);
        if (helioMesh && p.mesh) {
          // Use unified math with Zoom 50
          const viewPos = this.getLogPosition(p.mesh.position.x, p.mesh.position.z, 50);
          helioMesh.position.set(viewPos.x, 0, viewPos.z);
        }
      }
    }

    // Update terrestrial features
    if (this.currentScale === 'terrestrial' && this.terrestrialGroup) {
      const earth = planets.find((p) => p.data.name === 'Earth');
      if (earth?.mesh && this.moonMesh) {
        // Position Earth at zoom scale
        const earthPos = earth.mesh.position;
        const viewEarth = this.getLogPosition(earthPos.x, earthPos.z, 0.02);

        // Earth's position in visual units
        const ex = viewEarth.x;
        const ez = viewEarth.z;

        // Moon Position: Synchronize with real simulation
        const realMoon = earth.moons?.find((m) => m.data.name === 'Moon');
        if (realMoon) {
          // Get relative vector from Earth to Moon in simulation space
          const relX = realMoon.mesh.position.x - earth.mesh.position.x;
          const relZ = realMoon.mesh.position.z - earth.mesh.position.z;

          // Apply this direction to our visual Moon at a fixed radius (3.0 units)
          const angle = Math.atan2(relX, relZ);
          const moonRadiusVisual = 3.0;
          this.moonMesh.position.set(
            ex + Math.sin(angle) * moonRadiusVisual,
            0,
            ez + Math.cos(angle) * moonRadiusVisual
          );

          // Position Moon Orbit Line
          if (this.moonOrbitLine) {
            this.moonOrbitLine.position.set(ex, 0, ez);
          }
        }
      }
    }

    // Update Controls
    this.controls.update();

    // Reconcile Planets
    planets.forEach((p) => {
      const name = p.data.name;
      if (name === 'Sun') return; // Handled separately
      if (p.data.type === 'dwarf') return; // Skip dwarf planets as requested

      let mesh = this.planetsMap.get(name);

      if (!mesh) {
        // Create new planet representation with logarithmic size scaling
        // p.data.radius is relative to Earth (Earth = 1.0)
        // Mercury ~0.38, Jupiter ~11
        const relativeRadius = p.data.radius || 1;
        // Log scale: log10(radius + 1) gives range ~0.14 (Mercury) to ~1.08 (Jupiter)
        // Map to visual range 0.8 to 2.5
        const logRadius = Math.log10(relativeRadius + 1);
        const visualRadius = 0.8 + logRadius * 1.8; // Increased from 0.5 + logRadius * 1.2

        const geometry = new THREE.SphereGeometry(Math.max(0.5, visualRadius), 16, 16);
        const color = new THREE.Color(p.data.color || 0xffffff);

        // Planet with fresnel edge glow
        const material = new THREE.ShaderMaterial({
          uniforms: {
            baseColor: { value: color },
          },
          vertexShader: `
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform vec3 baseColor;
            varying vec3 vNormal;
            void main() {
              float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
              vec3 glowColor = baseColor + vec3(0.3) * fresnel;
              gl_FragColor = vec4(glowColor, 1.0);
            }
          `,
        });
        mesh = new THREE.Mesh(geometry, material);

        // Glow halo
        const haloGeo = new THREE.SphereGeometry(Math.max(0.5, visualRadius) * 1.2, 16, 16);
        const haloMat = new THREE.ShaderMaterial({
          uniforms: {
            glowColor: { value: color },
          },
          vertexShader: `
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform vec3 glowColor;
            varying vec3 vNormal;
            void main() {
              float intensity = pow(0.5 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
              gl_FragColor = vec4(glowColor, intensity * 0.4);
            }
          `,
          transparent: true,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        mesh.add(halo);

        // Add rings for Saturn
        if (name === 'Saturn') {
          const innerRadius = Math.max(0.8, visualRadius) * 1.3;
          const outerRadius = Math.max(0.8, visualRadius) * 2.2;
          const ringGeo = new THREE.RingGeometry(innerRadius, outerRadius, 64);
          const ringMat = new THREE.MeshBasicMaterial({
            color: 0xc9a660,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.7,
          });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = Math.PI / 2.5; // Slight tilt
          mesh.add(ring);
        }

        this.planetsMap.set(name, mesh);
        this.systemGroup.add(mesh);

        // Add Orbit Trace (static approximation for visual context)
        // We calculate a ring based on current distance (approximate circular orbit)
        const currentPos = p.mesh.position;
        const pMod = this.getLogPosition(currentPos.x, currentPos.z);
        const radius = Math.sqrt(pMod.x * pMod.x + pMod.z * pMod.z);

        const curve = new THREE.EllipseCurve(
          0,
          0, // ax, aY
          radius,
          radius, // xRadius, yRadius
          0,
          2 * Math.PI, // aStartAngle, aEndAngle
          false, // aClockwise
          0 // aRotation
        );
        const points = curve.getPoints(64);
        const geometryLine = new THREE.BufferGeometry().setFromPoints(points);
        const materialLine = new THREE.LineBasicMaterial({
          color: 0x008888, // Match grid teal
          transparent: true,
          opacity: 0.3,
        });

        // Rotate loop to X-Z plane
        geometryLine.rotateX(-Math.PI / 2);

        const orbitLine = new THREE.LineLoop(geometryLine, materialLine);
        // Store reference in userData to update radius later
        mesh.userData.orbitLine = orbitLine;
        mesh.userData.baseRadius = radius;
        this.orbitsGroup.add(orbitLine);
      }

      // Update Position
      const zoom =
        this.currentScale === 'terrestrial'
          ? 0.02
          : this.currentScale === 'planetary'
            ? 1
            : this.currentScale === 'solar'
              ? 50
              : 2500;

      const realPos = p.mesh.position;
      const viewPos = this.getLogPosition(realPos.x, realPos.z, zoom);

      mesh.position.set(viewPos.x, 0, viewPos.z);

      // Visibility Culling: In Earth Orbit view, hide anything beyond 1 AU (radius 32)
      const currentRadius = Math.sqrt(viewPos.x * viewPos.x + viewPos.z * viewPos.z);
      if (this.currentScale === 'terrestrial') {
        const isVisible = currentRadius <= 32.1; // Slight buffer for ring alignment
        mesh.visible = isVisible;
        if (mesh.userData.orbitLine) {
          (mesh.userData.orbitLine as THREE.LineLoop).visible = isVisible;
        }
      } else {
        // Reset visibility for other views
        mesh.visible = true;
        if (mesh.userData.orbitLine) {
          (mesh.userData.orbitLine as THREE.LineLoop).visible = true;
        }
      }

      // Update Orbit Trace radius if it exists
      if (mesh.userData.orbitLine) {
        const orbitLine = mesh.userData.orbitLine as THREE.LineLoop;
        const baseRadius = mesh.userData.baseRadius || 1;

        // Scale the orbit line to match the new visual radius
        orbitLine.scale.setScalar(currentRadius / baseRadius);
      }
    });

    this.renderer.render(this.scene, this.camera);
  }

  private updateGridLabels() {
    if (!this.showGrid || !this.labelContainer || this.gridLabels.length === 0) return;

    const rings = [8, 16, 24, 32];
    const zoom =
      this.currentScale === 'terrestrial'
        ? 0.02
        : this.currentScale === 'planetary'
          ? 1
          : this.currentScale === 'solar'
            ? 50
            : this.currentScale === 'interstellar'
              ? 2500
              : this.currentScale === 'neighborhood'
                ? 100000
                : this.currentScale === 'orionArm'
                  ? 5000000
                  : 250000000;

    // Project points onto screen
    const widthHalf = this.renderer.domElement.clientWidth / 2;
    const heightHalf = this.renderer.domElement.clientHeight / 2;
    const tempVec = new THREE.Vector3();

    for (let i = 0; i < rings.length; i++) {
      const radius = rings[i];
      const label = this.gridLabels[i];

      // Calculate physical distance for this ring
      let au: number;
      if (this.currentScale === 'terrestrial') {
        // LINEAR: AU = Radius / 32
        au = radius / 32;
      } else {
        // LOGARITHMIC: AU = Zoom * (10^(R/S) - 1) / K
        au = (zoom * (10 ** (radius / this.LOG_S) - 1)) / this.LOG_K;
      }

      // Rounding snap for anchors (1, 50, 2500, 100000, 125000)
      // If we are within 2% of a known anchor, snap it
      const anchors = [0.25, 0.5, 0.75, 1, 50, 2500, 100000, 125000];
      for (const anchor of anchors) {
        if (Math.abs(au - anchor) / anchor < 0.02) {
          au = anchor;
          break;
        }
      }

      // Formatting
      let text = '';
      if (
        this.currentScale === 'localGroup' ||
        this.currentScale === 'virgoSupercluster' ||
        this.currentScale === 'laniakea' ||
        this.currentScale === 'deepUniverse' ||
        this.currentScale === 'observableUniverse'
      ) {
        const k =
          this.currentScale === 'localGroup'
            ? this.LG_LOG_K
            : this.currentScale === 'virgoSupercluster'
              ? this.VS_LOG_K
              : this.currentScale === 'laniakea'
                ? this.LK_LOG_K
                : this.currentScale === 'deepUniverse'
                  ? this.DU_LOG_K
                  : this.OU_LOG_K;
        const s =
          this.currentScale === 'localGroup'
            ? this.LG_LOG_S
            : this.currentScale === 'virgoSupercluster'
              ? this.VS_LOG_S
              : this.currentScale === 'laniakea'
                ? this.LK_LOG_S
                : this.currentScale === 'deepUniverse'
                  ? this.DU_LOG_S
                  : this.OU_LOG_S;
        const mly = (10 ** (radius / s) - 1) / k;
        if (mly >= 1000) {
          const gly = mly / 1000;
          if (this.currentScale === 'observableUniverse' && radius === 32) {
            text = '46.3 Gly (CMB)';
          } else {
            text = `${gly.toFixed(1)} Gly`;
          }
        } else {
          text = mly >= 10 ? `${Math.round(mly).toLocaleString()} Mly` : `${mly.toFixed(1)} Mly`;
        }
      } else if (this.currentScale === 'milkyWay') {
        const kly = (10 ** (radius / this.MW_LOG_S) - 1) / this.MW_LOG_K;
        const snapped = Math.abs(kly - 200) < 4 ? 200 : Math.round(kly);
        text = `${snapped.toLocaleString()} kly`;
      } else if (this.currentScale === 'neighborhood' || this.currentScale === 'orionArm') {
        const ly = au / 63241.077;
        text = ly >= 10 ? `${Math.round(ly).toLocaleString()} ly` : `${ly.toFixed(1)} ly`;
      } else if (au >= 1000) {
        text = `${Math.round(au).toLocaleString()} AU`;
      } else if (au >= 100) {
        text = `${Math.round(au)} AU`;
      } else {
        text = `${au.toFixed(au < 10 ? 2 : 0)} AU`;
      }
      label.innerText = text;

      // Position: Put labels on the grid at y=0, along the diagonal.
      // Offset slightly inside the radius.
      const labelRadius = radius - 0.2;
      tempVec.set(labelRadius * Math.SQRT1_2, 0, labelRadius * Math.SQRT1_2);
      tempVec.project(this.camera);

      const x = tempVec.x * widthHalf + widthHalf;
      const y = -(tempVec.y * heightHalf) + heightHalf;

      // Hide if behind camera
      if (tempVec.z > 1) {
        label.style.display = 'none';
      } else {
        label.style.display = 'block';
        label.style.left = `${x}px`;
        label.style.top = `${y}px`;
      }
    }
  }
}
