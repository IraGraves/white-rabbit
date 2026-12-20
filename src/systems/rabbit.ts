import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { RabbitSystem } from '../types';
import { Logger } from '../utils/logger';

/**
 * Volumetric additive GLSL ion thruster plume attached behind ALICE's rear nozzle.
 * Uses soft Fresnel edge falloff + flowing plasma ripples so it looks crisp from any 3D angle.
 */
function createIonPlume(): { group: THREE.Group; uniformTime: { value: number } } {
  const group = new THREE.Group();
  const uniformTime = { value: 0 };

  const vertexShader = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormalView;
    varying vec3 vViewDir;

    void main() {
      vUv = uv;
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      vNormalView = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `;

  const makePlumeMat = (
    innerColor: THREE.Color,
    outerColor: THREE.Color,
    intensity: number,
    speed: number
  ) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniformTime,
        uInnerColor: { value: innerColor },
        uOuterColor: { value: outerColor },
        uIntensity: { value: intensity },
        uSpeed: { value: speed },
      },
      vertexShader,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uInnerColor;
        uniform vec3 uOuterColor;
        uniform float uIntensity;
        uniform float uSpeed;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          // vUv.y = 1.0 at nozzle exit -> 0.0 at plume tip
          float axial = clamp(vUv.y, 0.0, 1.0);
          // Soft Fresnel core (brightest along centerline, smoothly vanishes at silhouette edge)
          float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float radial = pow(ndotv, 1.35);

          // Flowing plasma shock diamonds + subtle high-frequency flicker
          float wave1 = 0.5 + 0.5 * sin(axial * 20.0 + uTime * uSpeed);
          float wave2 = 0.5 + 0.5 * sin(axial * 36.0 + uTime * (uSpeed * 1.45) + vUv.x * 6.2831);
          float shimmer = 0.84 + 0.16 * (wave1 * 0.65 + wave2 * 0.35);

          // Smooth fade at nozzle mouth and long soft tail fade
          float headFade = smoothstep(1.0, 0.90, axial);
          float tailFade = pow(axial, 1.65);

          float alpha = radial * tailFade * headFade * shimmer * uIntensity;
          vec3 col = mix(uOuterColor, uInnerColor, pow(axial, 1.4) * radial);

          gl_FragColor = vec4(col * alpha, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

  // Outer electric-blue ion envelope (extends along -Z behind nozzle exit at z = -1.92)
  const outerGeo = new THREE.ConeGeometry(0.46, 2.75, 28, 12, true);
  // Cone tip defaults to +Y and base to -Y; rotate -90° X so base sits at +Z (nozzle) and tip at -Z (aft)
  outerGeo.rotateX(-Math.PI / 2);
  outerGeo.translate(0, 0.02, -3.22);
  const outerMesh = new THREE.Mesh(
    outerGeo,
    makePlumeMat(new THREE.Color(0x5ae8ff), new THREE.Color(0x0b58ff), 0.95, 34.0)
  );
  group.add(outerMesh);

  // Inner brilliant white-cyan ion core
  const innerGeo = new THREE.ConeGeometry(0.27, 1.85, 24, 10, true);
  innerGeo.rotateX(-Math.PI / 2);
  innerGeo.translate(0, 0.02, -2.78);
  const innerMesh = new THREE.Mesh(
    innerGeo,
    makePlumeMat(new THREE.Color(0xffffff), new THREE.Color(0x4ee8ff), 1.35, 46.0)
  );
  group.add(innerMesh);

  // Soft thruster mouth glow halo
  const haloLight = new THREE.PointLight(0x28b8ff, 6.0, 6.0, 1.6);
  haloLight.position.set(0, 0.02, -2.35);
  group.add(haloLight);

  return { group, uniformTime };
}

export function createRabbit(renderer: THREE.WebGLRenderer): RabbitSystem {
  const scene = new THREE.Scene();

  // Real 3D PerspectiveCamera for cinematic space flyby with banking & specular glass reflections
  const camera = new THREE.PerspectiveCamera(
    38,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    120
  );
  camera.position.set(0, 0, 13.5);
  camera.lookAt(0, 0, 0);

  // Clean 3-point space lighting so white ceramic hull, tinted canopy, & Rabbit pilot pop crisply
  const keyLight = new THREE.DirectionalLight(0xfffaf0, 3.1);
  keyLight.position.set(6, 7, 10);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x70c8ff, 1.6);
  rimLight.position.set(-7, 5, -8);
  scene.add(rimLight);

  const fillLight = new THREE.HemisphereLight(0xd8ecff, 0x18263d, 1.05);
  scene.add(fillLight);

  // Wrapper pivoted along the 3D flyby curve
  const shipPivot = new THREE.Group();
  shipPivot.visible = false;
  scene.add(shipPivot);

  const { group: plumeGroup, uniformTime: plumeTime } = createIonPlume();

  let modelLoaded = false;

  // Dynamically computed frustum-aware 3D flyby curve so ALICE (including full ion plume)
  // ALWAYS enters smoothly from well outside the top-right edge and exits cleanly past bottom-left
  // on ANY aspect ratio (16:9, 21:9, 32:9 ultrawide, portrait, etc.)!
  let flyPath: THREE.CatmullRomCurve3;

  const rebuildFlyPath = () => {
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const aspect = camera.aspect;
    const halfH = (z: number) => Math.max(0.5, camera.position.z - z) * tanHalfFov;
    const halfW = (z: number) => halfH(z) * aspect;

    const zStart = -13.5;
    const zMid1 = -2.2;
    const zHero = 3.2;
    const zMid2 = 5.4;
    const zEnd = 8.4;

    flyPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(halfW(zStart) + 6.0, halfH(zStart) * 0.78 + 3.0, zStart),
      new THREE.Vector3(halfW(zMid1) * 0.44, halfH(zMid1) * 0.44, zMid1),
      new THREE.Vector3(-0.3, -0.05, zHero),
      new THREE.Vector3(-halfW(zMid2) * 0.72, -halfH(zMid2) * 0.62, zMid2),
      new THREE.Vector3(-(halfW(zEnd) + 7.5), -(halfH(zEnd) * 0.85 + 4.0), zEnd),
    ]);
  };
  rebuildFlyPath();

  const _pos = new THREE.Vector3();
  const _ahead = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _rollQuat = new THREE.Quaternion();
  const _zAxis = new THREE.Vector3(0, 0, 1);

  const rawHash = typeof window !== 'undefined' ? window.location.hash.trim().toLowerCase() : '';
  const skipIntroFlyby =
    rawHash === '#farah' ||
    rawHash.startsWith('#farah&') ||
    rawHash.startsWith('#farah/') ||
    rawHash.startsWith('#tour=') ||
    rawHash.startsWith('#s=');

  const state = {
    active: !skipIntroFlyby,
    phase: (skipIntroFlyby ? 'idle' : 'delay') as 'delay' | 'fly' | 'idle',
    startTime: performance.now() / 1000,
  };

  const animConfig = {
    initialDelay: 1.8,
    flyDuration: 4.8,
  };

  const applyFlightPose = (progress: number) => {
    // Smooth cinematic swoop: brisk entry, graceful hero showcase across center, crisp exit
    const ease =
      progress < 0.5
        ? 2.0 * progress * progress * (1.2 - 0.4 * progress)
        : 1.0 - (-2.0 * progress + 2.0) ** 3 * 0.5;
    const u = Math.max(0.0, Math.min(0.999, ease));

    flyPath.getPoint(u, _pos);
    flyPath.getPoint(Math.min(1.0, u + 0.015), _ahead);

    shipPivot.position.copy(_pos);
    shipPivot.up.copy(_up);
    shipPivot.lookAt(_ahead);

    // Gentle banking roll toward camera across mid-screen so cockpit & White Rabbit are clearly visible
    const bankRad = Math.sin(progress * Math.PI) * 0.34 - 0.1;
    _rollQuat.setFromAxisAngle(_zAxis, bankRad);
    shipPivot.quaternion.multiply(_rollQuat);
  };

  const startFlyby = (delaySeconds: number) => {
    rebuildFlyPath();
    applyFlightPose(0);
    if (!modelLoaded) {
      state.active = true;
      state.phase = 'delay';
      state.startTime = performance.now() / 1000;
      shipPivot.visible = false;
      return;
    }
    state.active = true;
    state.phase = delaySeconds > 0 ? 'delay' : 'fly';
    state.startTime = performance.now() / 1000;
    shipPivot.visible = delaySeconds <= 0;
  };

  // Load compressed 3D ALICE GLB built in Blender 5.0
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/draco/');
  loader.setDRACOLoader(dracoLoader);

  loader.load(
    './assets/models/alice_spaceship.glb',
    (gltf) => {
      dracoLoader.dispose();
      const model = gltf.scene;

      // Refine exported PBR materials for crisp Three.js WebGL presentation (clear tinted canopy + bright ion core)
      model.traverse((node) => {
        const mesh = node as THREE.Mesh;
        if (!mesh.isMesh || !mesh.material) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          const std = m as THREE.MeshStandardMaterial;
          if (m.name === 'ALICE_CanopyGlass') {
            std.transparent = true;
            std.opacity = 0.22;
            std.depthWrite = false;
            std.roughness = 0.04;
            std.metalness = 0.15;
            std.side = THREE.FrontSide;
          } else if (m.name === 'ALICE_GlowIon') {
            std.emissive = new THREE.Color(0x22b8ff);
            std.emissiveIntensity = 2.4;
          } else if (m.name === 'ALICE_GlowCore') {
            std.emissive = new THREE.Color(0xb8f6ff);
            std.emissiveIntensity = 3.2;
          }
        }
      });

      model.scale.setScalar(0.88);
      shipPivot.add(model);
      plumeGroup.scale.setScalar(0.88);
      shipPivot.add(plumeGroup);
      applyFlightPose(0);
      modelLoaded = true;

      if (state.active) {
        state.startTime = performance.now() / 1000;
      }
    },
    undefined,
    (error) => {
      dracoLoader.dispose();
      Logger.error('Failed to load 3D ALICE spaceship:', error);
      state.active = false;
      state.phase = 'idle';
    }
  );

  // Subtle Easter-egg replay event (triggered e.g. by clicking the White Rabbit logo in About)
  const onReplay = () => {
    startFlyby(0);
  };
  window.addEventListener('replay-alice-flyby', onReplay);

  function onWindowResize() {
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    rebuildFlyPath();
  }
  window.addEventListener('resize', onWindowResize);

  return {
    update: (delta?: number) => {
      if (!state.active || !modelLoaded) return;

      const now = performance.now() / 1000;
      const elapsed = now - state.startTime;

      if (state.phase === 'delay') {
        if (elapsed >= animConfig.initialDelay) {
          state.phase = 'fly';
          state.startTime = now;
          applyFlightPose(0);
          shipPivot.visible = true;
        }
        return;
      }

      if (state.phase === 'fly') {
        const progress = Math.min(elapsed / animConfig.flyDuration, 1.0);
        applyFlightPose(progress);

        // Animate plasma plume shader & dynamic scale pulse
        plumeTime.value += Math.min(delta ?? 0.016, 0.05);
        const pulse = 0.94 + 0.09 * Math.sin(plumeTime.value * 28.0);
        plumeGroup.scale.set(0.88, 0.88, 0.88 * pulse);

        if (progress >= 1.0) {
          state.active = false;
          state.phase = 'idle';
          shipPivot.visible = false;
        }
      }
    },
    render: () => {
      if (!state.active || !shipPivot.visible) return;

      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
  };
}
