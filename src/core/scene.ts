/**
 * @file scene.ts
 * @description Three.js scene, camera, renderer, and lighting configuration.
 *
 * This file sets up the fundamental Three.js rendering infrastructure for the solar system
 * simulator. It creates the scene with appropriate lighting for astronomical rendering,
 * configures the camera with extreme near/far ranges, and sets up the WebGL renderer with
 * logarithmic depth buffer for handling vast distance scales.
 *
 * Key features:
 * - Perspective camera with wide FOV (60°) and extreme near/far planes (1e-5 to 1e12)
 * - Logarithmic depth buffer for precise rendering across astronomical distances
 * - ACES Filmic tone mapping for realistic exposure and lighting
 * - Dual-layer lighting system: Point light for planets, Spot light for Earth/Moon shadows
 * - Orbit controls with damping for smooth camera manipulation
 * - Responsive resize handler for window dimension changes
 *
 * The dual-layer lighting approach prevents light leaking and allows Earth/Moon to have
 * realistic shadows while other planets remain illuminated by the point light at the Sun.
 */
import * as THREE from 'three';
import { textureManager } from '../managers/TextureManager';
import { appEvents } from './eventBus';
// Note: ArcballControls import moved to VirtualCameraControls.js
// import { ArcballControls } from 'three/addons/controls/ArcballControls';

/**
 * Creates and initializes the Three.js scene with camera, renderer, and controls
 *
 * Sets up:
 * - Perspective camera with wide near/far range for astronomical scale
 * - WebGL renderer with logarithmic depth buffer for extreme distance rendering
 * - ACES Filmic tone mapping for realistic lighting
 * - Ambient and point lighting
 * - Groups for organizing orbit lines and zodiac constellations
 * - Responsive resize handler
 *
 * NOTE: Controls are created separately in Simulation.js using VirtualCameraControls
 *       wrapper for camera-at-origin precision rendering.
 *
 * @returns {Object} Scene components
 * @returns {THREE.Scene} returns.scene - The main Three.js scene
 * @returns {THREE.PerspectiveCamera} returns.camera - Perspective camera (60° FOV)
 * @returns {THREE.WebGLRenderer} returns.renderer - WebGL renderer with tone mapping
 * @returns {THREE.Group} returns.orbitGroup - Group for planet orbit lines
 * @returns {THREE.Group} returns.zodiacGroup - Group for zodiac constellation lines
 */
/**
 * Probes WebGL2 EXT_clip_control support cleanly before creating the main WebGLRenderer
 * so we can enable hardware Reversed-Z depth (restoring GPU Early-Z culling!) without any
 * fallback warning, and gracefully fall back to logarithmicDepthBuffer on older drivers.
 */
function probeReversedDepthSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    probeCanvas.width = 1;
    probeCanvas.height = 1;
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return false;
    const supported = Boolean(gl.getExtension('EXT_clip_control'));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return supported;
  } catch {
    return false;
  }
}

export function createScene(): {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  orbitGroup: THREE.Group;
  zodiacGroup: THREE.Group;
  sunLight: THREE.PointLight;
  shadowLight: THREE.SpotLight;
  ambientLight: THREE.AmbientLight;
} {
  // --- Scene Setup ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    1e-7,
    1e14
  );
  camera.position.set(0, 200, 400);
  camera.up.set(0, 1, 0); // Explicitly set up vector to prevent any inversion assumptions
  camera.lookAt(0, 0, 0); // Orient camera toward origin - required for ArcballControls in Three.js 0.174+

  const useReversedDepth = probeReversedDepthSupport();
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    reversedDepthBuffer: useReversedDepth,
    logarithmicDepthBuffer: !useReversedDepth,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  // Cap pixel ratio at 2x: razor-sharp Retina/HiDPI without burning 9x-12x GPU fillrate on DPR 3x-4x phones
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  document.body.appendChild(renderer.domElement);

  // Graceful WebGL context-loss & automatic restoration handling (GPU sleep / mobile tab suspend)
  let contextLostBanner: HTMLDivElement | null = null;
  renderer.domElement.addEventListener(
    'webglcontextlost',
    (ev) => {
      ev.preventDefault();
      if (!contextLostBanner) {
        contextLostBanner = document.createElement('div');
        contextLostBanner.id = 'webgl-context-lost-banner';
        Object.assign(contextLostBanner.style, {
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          padding: '14px 22px',
          borderRadius: '12px',
          background: 'rgba(8, 12, 22, 0.92)',
          border: '1px solid rgba(120, 195, 255, 0.35)',
          color: '#e8f4ff',
          fontSize: '13px',
          zIndex: '100000',
          backdropFilter: 'blur(12px)',
          pointerEvents: 'none',
        });
        contextLostBanner.textContent = 'WebGL context paused — restoring 3D graphics…';
        document.body.appendChild(contextLostBanner);
      }
      appEvents.emit('whiterabbit:webgl-context-lost');
    },
    false
  );
  renderer.domElement.addEventListener(
    'webglcontextrestored',
    () => {
      contextLostBanner?.remove();
      contextLostBanner = null;
      renderer.setSize(window.innerWidth, window.innerHeight);
      appEvents.emit('whiterabbit:webgl-context-restored');
    },
    false
  );

  // Initialize KTX2Loader support
  textureManager.setupKTX2(renderer);

  // NOTE: Controls (VirtualCameraControls) are created in Simulation.js
  // after universeGroup is available, enabling camera-at-origin precision.

  // --- Lighting ---
  const ambientLight = new THREE.AmbientLight(0x333333, 0.5); // Reduced intensity
  // Ambient light should affect ALL layers (0 and 1)
  // By default it's layer 0. We need to enable it for layer 1 too?
  // Actually, lights affect objects if (light.layers & object.layers) !== 0.
  // AmbientLight defaults to layer 0 (mask 1). Earth is layer 1 (mask 2).
  // So Earth gets no ambient light!
  ambientLight.layers.enable(1);
  scene.add(ambientLight);

  // Sun Light (Point) - Illuminates everything EXCEPT Earth/Moon (Layer 0)
  const sunLight = new THREE.PointLight(0xffffff, 2, 0, 0);
  sunLight.layers.set(0);
  // scene.add(sunLight); // Added to universeGroup in main.js

  // Shadow Light (SpotLight) - Illuminates ONLY Earth/Moon (Layer 1)
  // We use SpotLight instead of DirectionalLight to prevent light leaking backwards onto other planets
  // when they are in opposition (e.g. Earth-Sun-Jupiter alignment).
  const shadowLight = new THREE.SpotLight(0xffffff, 2.0);
  shadowLight.position.set(0, 0, 0); // At Sun
  shadowLight.castShadow = true;
  shadowLight.layers.set(1);

  // Configure shadow properties
  shadowLight.shadow.mapSize.width = 2048;
  shadowLight.shadow.mapSize.height = 2048;
  shadowLight.shadow.bias = -0.00001;
  shadowLight.shadow.camera.near = 0.1;
  shadowLight.shadow.camera.far = 500;

  // SpotLight specific
  shadowLight.angle = Math.PI / 8; // Narrow cone to target Earth
  shadowLight.penumbra = 0.1; // Soft edges
  shadowLight.decay = 0; // No decay to mimic sunlight intensity over distance (roughly)
  shadowLight.distance = 1000; // Far enough to reach Earth

  // scene.add(shadowLight); // Added to universeGroup in main.js

  // Camera needs to see both layers
  camera.layers.enable(0);
  camera.layers.enable(1);

  // --- Groups ---
  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);

  const zodiacGroup = new THREE.Group();
  scene.add(zodiacGroup);

  // Resize is handled centrally by Simulation.onWindowResize() (updates CompositionManager + Line2 resolutions)

  // Lights are NOT added to scene here. They must be added to universeGroup/Sun in main.js
  // so they move with the coordinate system shifts.

  return { scene, camera, renderer, orbitGroup, zodiacGroup, sunLight, shadowLight, ambientLight };
}
