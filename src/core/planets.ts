/**
 * @file planets.ts
 * @description Planet and moon creation, positioning, and rotation management.
 *
 * This file handles Three.js scene graph manipulation for all celestial bodies (planets, dwarf planets,
 * moons, and the Sun). It integrates with the Astronomy Engine for accurate heliocentric positions
 * and implements Keplerian orbit calculations for bodies not supported by the library.
 *
 * Key responsibilities:
 * - Creating planet and moon meshes with textures, rings, and atmospheres
 * - Positioning bodies using Astronomy Engine's HelioVector or custom Keplerian elements
 * - Applying realistic rotation periods and axial tilts
 * - Managing Earth's cloud layer and shadow light targeting
 * - Creating and updating orbital path visualization
 *
 * Coordinate system: Equatorial (J2000 epoch) from Astronomy Engine, mapped to Three.js space
 * where Y is up, X is right, and Z is forward/back.
 */
import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { Line2MaterialCompat as LineMaterial } from '../materials/tsl/line2Nodes';
import { AU_TO_SCENE, config } from '../config';
import { dwarfPlanetData, planetData } from '../data/bodies';
import { textureManager } from '../managers/TextureManager';
import { patchMaterialForOrigin } from '../materials/MaterialFactory';
import { createSunMaterial } from '../materials/SunMaterial';
import { calculateKeplerianPosition } from '../physics/orbits';
import { createMoons, updateMoonPositions } from '../systems/moons';
import { resolveS2PlanetId } from '../config/tilesetUrls';
import { S2BodyGlobe } from '../systems/lod/S2BodyGlobe';
import { getBodyIauQuaternion } from './planetaryOrientation';
import { createOrbitLine } from '../systems/orbits';
import { createRing } from '../systems/rings';
import type { AppRenderer } from './rendererTypes';
import type { CelestialBodyData, MoonWrapper, PlanetWrapper } from '../types';

const PLANET_J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

// Global resolution for Line2 materials (not updated on resize in this file currently, but sufficient for initialization)
const resolution = new THREE.Vector2(
  typeof window !== 'undefined' ? window.innerWidth : 1280,
  typeof window !== 'undefined' ? window.innerHeight : 720
);

export function resizePlanets(width: number, height: number): void {
  resolution.set(width, height);
}

// --- Planet Creation Helper Functions ---

/**
 * Creates the Sun mesh with texture and axis line
 * @param {THREE.Group | THREE.Scene} scene - The Three.js scene
 * @returns {THREE.Mesh} Sun mesh
 */
function createSun(scene: THREE.Group | THREE.Scene): THREE.Mesh {
  // Precise radius for 1x scale to equal realistic size (0.00465 AU * 50 = ~0.2325 units)
  // At 20x slider (1.0 scale), size is 4.65 units (20x real).
  // At 1x slider (0.05 scale), size is 0.2325 units (1x real).
  const sunGeometry = new THREE.SphereGeometry(4.65, 64, 64);

  // Custom uniforms container
  const customUniforms = {
    uTime: { value: 0 },
  };

  const sunMaterial = createSunMaterial(customUniforms);

  textureManager.loadTexture(
    `${import.meta.env.BASE_URL}assets/textures/sun.jpg`,
    sunMaterial,
    'Sun'
  );

  const sun = new THREE.Mesh(sunGeometry, sunMaterial);
  scene.add(sun);

  // Attach uniforms to mesh for easy access in update loop
  sun.userData.customUniforms = customUniforms;

  // Create sun axis line
  const sunAxisLength = 4.65 * 2.5;
  const sunAxisGeo = new LineGeometry();
  sunAxisGeo.setPositions([0, -sunAxisLength, 0, 0, sunAxisLength, 0]);

  const sunAxisMat = new LineMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8,
    linewidth: 3, // px
    resolution: resolution,
  });
  const sunAxisLine = new Line2(sunAxisGeo, sunAxisMat);
  sunAxisLine.visible = config.showAxes;
  // Disable raycasting for axis lines
  sunAxisLine.raycast = () => {};
  sun.add(sunAxisLine);
  (sun as unknown as { axisLine: Line2 }).axisLine = sunAxisLine;

  return sun;
}

/**
 * Creates all celestial body meshes (planets, dwarf planets, and Sun) with their
 * orbit lines, moons, rings, and visual effects.
 *
 * @param scene - The parent group or scene to add planet groups to
 * @param orbitGroup - Dedicated group for orbit visualization lines
 * @returns Object containing arrays of planets, dwarf planets, and the Sun mesh
 */
export function createPlanets(
  scene: THREE.Group | THREE.Scene,
  orbitGroup: THREE.Group,
  renderer?: AppRenderer
): { planets: PlanetWrapper[]; sun: THREE.Mesh; dwarfPlanets: PlanetWrapper[] } {
  const planets: PlanetWrapper[] = [];
  const dwarfPlanets: PlanetWrapper[] = []; // Separate array for toggling
  // Create Sun
  const sun = createSun(scene);

  // Combine data for creation loop
  const allBodies = [...planetData, ...dwarfPlanetData] as CelestialBodyData[];

  allBodies.forEach((data: CelestialBodyData) => {
    const planetGroup = new THREE.Group();
    // Check global visibility flag (default true)
    if (data.visible === false) {
      planetGroup.visible = false;
    }
    scene.add(planetGroup); // Add the group to the scene

    const radius = data.radius || 1;
    let geometry: THREE.BufferGeometry;
    if (data.name === 'Arrokoth') {
      geometry = createArrokothGeometry(radius);
      geometry.userData.preserveCustomShape = true;
    } else {
      geometry = new THREE.SphereGeometry(radius, 48, 36);
      // Haumea spins in 3.9 hours -> authentic fast-spinning triaxial ellipsoid!
      if (data.name === 'Haumea') {
        geometry.scale(1.38, 0.72, 1.05);
        geometry.userData.preserveCustomShape = true;
      }
    }
    // Start with base color
    const material = new THREE.MeshStandardMaterial({
      color: data.color as THREE.ColorRepresentation,
      roughness: data.name === 'Planet Nine' ? 0.55 : 0.88,
      metalness: 0.04,
    });

    // Patch for camera-relative positioning (precision fix at astronomical distances)
    patchMaterialForOrigin(material);

    if (data.texture) {
      textureManager.loadTexture(data.texture as string, material, data.name);
    } else if (data.name !== 'Tesla Roadster') {
      const procTex = createProceduralOuterBodyTexture(data.name, data.color);
      if (procTex) {
        material.map = procTex;
        material.color.setHex(0xffffff);
        material.needsUpdate = true;
      }
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    planetGroup.add(mesh); // Mesh is added to planetGroup

    // Hide mesh for Tesla Roadster (uses 3D probe model from missions instead)
    if (data.name === 'Tesla Roadster') {
      mesh.visible = false;
    }

    // Apply initial scale
    mesh.scale.setScalar(config.planetScale);

    // Mount hybrid S2 3D Tiles LOD globe for all S2-enabled planets & dwarf planets (lazy on close approach)
    const s2PlanetId = resolveS2PlanetId(data.name);
    if (s2PlanetId && renderer) {
      mesh.userData.s2Globe = new S2BodyGlobe({
        planetId: s2PlanetId,
        parentMesh: mesh,
        bodyRadius: radius,
        renderer,
      });
    }

    // Apply axial tilt if specified
    if (data.axialTilt != null) {
      const tiltRadians = (data.axialTilt * Math.PI) / 180;
      mesh.rotation.z = tiltRadians;

      // FIX: Earth's axis defines the J2000 coordinate system (Equatorial).
      // So Earth should be "Upright" (Tilt = 0) in this scene.
      // Applying 23.5 deg tilt moves it AWAY from the North Pole of the coordinate system.
      if (data.name === 'Earth') {
        mesh.rotation.z = 0;
      }
    }

    // Create axis line
    const axisLength = (radius as number) * 2.5; // Extend beyond poles
    const axisGeo = new LineGeometry();
    axisGeo.setPositions([0, -axisLength, 0, 0, axisLength, 0]);

    const axisMat = new LineMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      linewidth: 3, // px
      resolution: resolution,
    });
    const axisLine = new Line2(axisGeo, axisMat);
    axisLine.visible = config.showAxes;
    // Disable raycasting for axis lines
    axisLine.raycast = () => {};
    mesh.add(axisLine);
    data.axisLine = axisLine;

    // Set layers for shadow handling
    // Earth gets Layer 1 (Shadow Light), others get Layer 0 (Point Light)
    if (data.name === 'Earth') {
      mesh.layers.set(1);
    } else {
      mesh.layers.set(0);
    }

    // Add atmosphere and clouds for Earth
    if (data.name === 'Earth') {
      // 2. Cloud layer (64x64 segments matching proxy Earth sphere + 1.008 radius to prevent chord-sag Z-fighting!)
      if (data.cloudTexture && data.radius) {
        const cloudGeometry = new THREE.SphereGeometry(data.radius * 1.008, 64, 64);
        const cloudMaterial = new THREE.MeshStandardMaterial({
          color: 0xf2f7ff,
          transparent: true,
          opacity: 0.45,
          roughness: 0.95,
          metalness: 0.0,
          depthWrite: false,
        });

        // Patch for camera-relative positioning
        patchMaterialForOrigin(cloudMaterial);

        const cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
        cloudMesh.name = 'EarthProxyClouds';
        cloudMesh.visible = false; // Hide until loaded
        cloudMesh.layers.set(1); // Clouds also need shadows

        // Use alphaMap for transparency (white clouds on black background)
        textureManager.loadTexture(
          data.cloudTexture,
          cloudMaterial,
          'Earth Clouds',
          false,
          null,
          'alphaMap',
          () => {
            const s2 = mesh.userData.s2Globe as S2BodyGlobe | undefined;
            if (cloudMesh && !s2?.getStatus().revealed) {
              cloudMesh.visible = config.showPlanets && config.earthClouds;
            }
          }
        );

        mesh.add(cloudMesh);

        // Store reference for independent rotation
        data.cloudMesh = cloudMesh;
      }
    }

    // Create a non-rotating group for moon orbit lines
    const orbitLinesGroup = new THREE.Group();
    planetGroup.add(orbitLinesGroup);

    // Create Rings
    createRing(data, mesh);

    // Create Orbit Line
    const orbitLine = createOrbitLine(data, orbitGroup);

    // Create Moons
    const moons = createMoons(data, planetGroup, orbitLinesGroup, scene, renderer);

    const planetObj: PlanetWrapper = {
      group: planetGroup,
      mesh: mesh,
      data: data,
      moons: moons,
      orbitLinesGroup: orbitLinesGroup,
      orbitLine: orbitLine,
    };
    planets.push(planetObj);

    if (data.type === 'dwarf') {
      dwarfPlanets.push(planetObj);
    }
  });

  return { planets, sun, dwarfPlanets };
}

/**
 * Updates all planet and moon positions and rotations based on the current simulation date.
 * Handles coordinate system transformations, Earth cloud rotation, and shadow targeting.
 *
 * @param planets - Array of planet wrapper objects from createPlanets()
 * @param sun - The Sun mesh for position syncing with lights (optional)
 * @param shadowLight - SpotLight for Earth shadow casting (optional)
 * @param sunLight - PointLight for general illumination (optional)
 */
let lastPlanetsUpdateKey = '';

export function updatePlanets(
  planets: PlanetWrapper[],
  sun: THREE.Mesh | null = null,
  shadowLight: THREE.SpotLight | null = null,
  sunLight: THREE.PointLight | null = null,
  camera: THREE.Camera | null = null
): void {
  // Skip redundant Astronomy Engine ephemeris & moon recalculations when paused with unchanged parameters
  const updateKey = `${config.date.getTime()}|${config.coordinateSystem}|${config.planetScale}|${config.sunScale}|${config.capMoonOrbits}|${config.showPlanetColors}|${planets.length}`;
  if (updateKey === lastPlanetsUpdateKey) {
    return;
  }
  lastPlanetsUpdateKey = updateKey;

  // 1. Calculate Global Center Offset based on Coordinate System
  // This shifts the whole scene so the chosen center (Earth, SSB) is at (0, 0, 0)
  let centerOffset = { x: 0, y: 0, z: 0 };

  if (config.coordinateSystem === 'Geocentric' || config.coordinateSystem === 'Tychonic') {
    const earthVector = Astronomy.HelioVector(Astronomy.Body.Earth, config.date);
    centerOffset = { x: earthVector.x, y: earthVector.y, z: earthVector.z };
  } else if (config.coordinateSystem === 'Barycentric') {
    const ssbVector = Astronomy.HelioVector(Astronomy.Body.SSB, config.date);
    centerOffset = { x: ssbVector.x, y: ssbVector.y, z: ssbVector.z };
  }

  // Debug output for offset change
  // console.log('Offset:', centerOffset);

  // 2. Update Sun Position (The Sun is the Heliocentric Origin, so it moves by -offset; X=x, Y=z, Z=-y)
  if (sun) {
    sun.position.set(
      -centerOffset.x * AU_TO_SCENE,
      -centerOffset.z * AU_TO_SCENE,
      centerOffset.y * AU_TO_SCENE
    );

    // Sync lights with Sun position to uphold correct illumination in Geocentric mode
    if (sunLight) {
      sunLight.position.copy(sun.position);
    }
    if (shadowLight) {
      shadowLight.position.copy(sun.position);
    }

    // Rigid rotation (Sun rotates once every ~25 days)
    const currentMs = config.date.getTime();
    const hoursSinceJ2000 = (currentMs - PLANET_J2000_MS) / (1000 * 60 * 60);

    const sunRotationPeriod = 600; // hours
    const sunRotationAngle = (hoursSinceJ2000 / sunRotationPeriod) * 2 * Math.PI;
    sun.rotation.y = sunRotationAngle;

    // Update shader uniform for surface animation (boiling)
    // We use a modulo to keep the time value reasonable for noise precision
    if (sun.userData.customUniforms) {
      // Use simulation time (modulo'd) for continuous surface animation
      sun.userData.customUniforms.uTime.value = (hoursSinceJ2000 * 0.1) % 10000;
    }
  }

  // 3. Update Orbit Group Position (Static orbits orbit the Sun, so they move with it)
  // We find the orbit group via the first available planet orbit line
  const sampleOrbit = planets.find((p) => p.orbitLine)?.orbitLine;
  if (sampleOrbit?.parent) {
    const orbitGroup = sampleOrbit.parent;
    if (sun) {
      orbitGroup.position.copy(sun.position);
    }
  }

  planets.forEach((p: PlanetWrapper) => {
    let vector = { x: 0, y: 0, z: 0 };

    if (p.data.body) {
      // Major planets + Pluto (if using Astronomy.Body.Pluto)
      const bodyId = p.data.body as keyof typeof Astronomy.Body;
      vector = Astronomy.HelioVector(Astronomy.Body[bodyId], config.date);
    } else if (p.data.elements) {
      vector = calculateKeplerianPosition(p.data.elements, config.date);
    }

    // Apply Center Offset (Coordinate System Shift)
    const relX = vector.x - centerOffset.x;
    const relY = vector.y - centerOffset.y;
    const relZ = vector.z - centerOffset.z;

    // Map to Scene Coordinates: X=x, Y=z, Z=-y
    p.mesh.position.x = relX * AU_TO_SCENE;
    p.mesh.position.z = -relY * AU_TO_SCENE;
    p.mesh.position.y = relZ * AU_TO_SCENE;
    // Revert if logic above is wrong, original was:
    /*
      const pos = calculateKeplerianPosition(p.data.elements, config.date);
      p.mesh.position.x = pos.x * AU_TO_SCENE;
      p.mesh.position.z = -pos.y * AU_TO_SCENE;
      p.mesh.position.y = vector.z * AU_TO_SCENE; // Wait, vector is undefined here!
      */

    // Update shadow light target if this is Earth
    if (p.data.name === 'Earth' && shadowLight) {
      shadowLight.target = p.mesh;

      // Dynamic Shadow Frustum/FOV Resizing (measure distance to actual Sun, safe in Geocentric/Tychonic)
      const planetRadius = p.data.radius || 1;
      const currentRadius = planetRadius * config.planetScale;
      const distToSun = Math.max(
        sun ? p.mesh.position.distanceTo(sun.position) : p.mesh.position.length(),
        currentRadius * 2
      );

      // Calculate required angle: tan(theta) = radius / distance (4x radius covers Moon's orbit)
      const requiredRadius = currentRadius * 4;
      const nextAngle = Math.min(Math.PI / 3, Math.atan(requiredRadius / distToSun) * 1.2);
      if (Math.abs(shadowLight.angle - nextAngle) > 1e-5) {
        shadowLight.angle = nextAngle;
        shadowLight.shadow.camera.updateProjectionMatrix();
      }
    }

    if (!config.stop && p.data.cloudMesh) {
      // Clouds rotate slowly relative to Earth (e.g., once every 240 hours)
      const currentMs = config.date.getTime();
      const hoursSinceJ2000 = (currentMs - PLANET_J2000_MS) / (1000 * 60 * 60);

      const cloudDriftPeriod = 240;
      const cloudRotationAngle = (hoursSinceJ2000 / cloudDriftPeriod) * 2 * Math.PI;
      p.data.cloudMesh.rotation.y = cloudRotationAngle;
    }
    // Position orbit lines group to match planet (no rotation)
    if (p.orbitLinesGroup) {
      p.orbitLinesGroup.position.copy(p.mesh.position);
    }

    // Apply exact IAU WGCCRE 2015 orientation (or exact Earth EQJ<->EQD precession+nutation + GAST)
    const iauQuat = getBodyIauQuaternion(p.data.name, config.date);
    if (iauQuat) {
      p.mesh.quaternion.copy(iauQuat);
    } else if (p.data.rotationPeriod) {
      // Fallback for minor/custom bodies without IAU rotational elements
      const currentMs = config.date.getTime();
      const hoursSinceJ2000 = (currentMs - PLANET_J2000_MS) / (1000 * 60 * 60);
      const rotationAngle = (hoursSinceJ2000 / p.data.rotationPeriod) * 2 * Math.PI;
      p.mesh.rotation.y = rotationAngle;
    }

    // Enforce layers to prevent lighting artifacts
    // Earth and its Moon: Layer 1 (Shadow Light)
    // Others: Layer 0 (Sun Light)
    const isEarth = p.data.name === 'Earth';
    const targetLayer = isEarth ? 1 : 0;

    if (p.mesh.layers.mask !== 1 << targetLayer) {
      p.mesh.layers.set(targetLayer);
    }

    // Update Moons
    updateMoonPositions(p, planets, camera);

    // Enforce layers for moons
    if (p.moons) {
      p.moons.forEach((m: MoonWrapper) => {
        if (m.mesh.layers.mask !== 1 << targetLayer) {
          m.mesh.layers.set(targetLayer);
        }
      });
    }
  });
}

/**
 * Builds an unmistakable 3D bilobed contact-binary ("snowman") mesh for 486958 Arrokoth
 * (larger flattened Ultima lobe + smaller Thule lobe joined at a narrow bright collar neck).
 */
function createArrokothGeometry(radius: number): THREE.BufferGeometry {
  // Build two distinct flattened overlapping ellipsoids (Ultima + Thule) and merge into one BufferGeometry
  const makeLobe = (
    rx: number,
    ry: number,
    rz: number,
    offsetX: number,
    offsetY: number,
    seed: number
  ): THREE.BufferGeometry => {
    const g = new THREE.SphereGeometry(radius, 32, 24);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const ux = p.getX(i) / radius;
      const uy = p.getY(i) / radius;
      const uz = p.getZ(i) / radius;
      const bump =
        1.0 +
        0.055 * Math.sin(ux * 6.5 + seed + uy * 5.2) * Math.cos(uz * 6.1 - seed) +
        0.03 * Math.cos(ux * 13.0 - uz * 11.0 + seed);
      p.setXYZ(
        i,
        (ux * rx * bump + offsetX) * radius,
        (uy * ry * bump + offsetY) * radius,
        uz * rz * bump * radius
      );
    }
    g.computeVertexNormals();
    return g;
  };

  // Larger pancake lobe ("Ultima") + smaller round lobe ("Thule") touching at a clear pinched neck!
  const ultima = makeLobe(0.95, 0.48, 0.88, -0.62, 0.0, 1.3);
  const thule = makeLobe(0.68, 0.42, 0.66, 0.78, 0.04, 4.7);

  const posA = ultima.attributes.position as THREE.BufferAttribute;
  const normA = ultima.attributes.normal as THREE.BufferAttribute;
  const uvA = ultima.attributes.uv as THREE.BufferAttribute;
  const idxA = ultima.index!;

  const posB = thule.attributes.position as THREE.BufferAttribute;
  const normB = thule.attributes.normal as THREE.BufferAttribute;
  const uvB = thule.attributes.uv as THREE.BufferAttribute;
  const idxB = thule.index!;

  const totalVerts = posA.count + posB.count;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  positions.set(posA.array as Float32Array, 0);
  positions.set(posB.array as Float32Array, posA.count * 3);
  normals.set(normA.array as Float32Array, 0);
  normals.set(normB.array as Float32Array, normA.count * 3);
  uvs.set(uvA.array as Float32Array, 0);
  uvs.set(uvB.array as Float32Array, uvA.count * 2);

  const indices = new Uint32Array(idxA.count + idxB.count);
  indices.set(idxA.array, 0);
  for (let i = 0; i < idxB.count; i++) {
    indices[idxA.count + i] = idxB.getX(i) + posA.count;
  }

  ultima.dispose();
  thule.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

/**
 * Generates deterministic high-detail procedural equirectangular canvas textures for
 * outer Solar System dwarf planets, Centaurs, Arrokoth & hypothetical Planet Nine.
 */
function createProceduralOuterBodyTexture(
  name: string,
  baseHex: number
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const baseColor = new THREE.Color(baseHex);
  const r0 = Math.round(baseColor.r * 255);
  const g0 = Math.round(baseColor.g * 255);
  const b0 = Math.round(baseColor.b * 255);

  // Deterministic PRNG seeded by body name
  let seed = 2166136261;
  for (let i = 0; i < name.length; i++) {
    seed ^= name.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  if (name === 'Planet Nine') {
    // Deep-sapphire banded super-Earth / ice-giant atmosphere with pale methane cloud streaks
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#1e356e');
    grad.addColorStop(0.22, '#2d57b0');
    grad.addColorStop(0.42, '#4379db');
    grad.addColorStop(0.52, '#294c9e');
    grad.addColorStop(0.72, '#3c71d4');
    grad.addColorStop(1.0, '#192d5c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 42; i++) {
      const y = rand() * h;
      const bh = 2 + rand() * 10;
      const alpha = 0.06 + rand() * 0.14;
      ctx.fillStyle =
        rand() > 0.45 ? `rgba(170, 215, 255, ${alpha})` : `rgba(18, 34, 82, ${alpha})`;
      ctx.fillRect(0, y, w, bh);
    }
    for (let i = 0; i < 6; i++) {
      const cx = rand() * w;
      const cy = 40 + rand() * (h - 80);
      const rx = 14 + rand() * 28;
      const ry = 5 + rand() * 9;
      ctx.fillStyle = 'rgba(190, 228, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Cratered / mottled icy-tholin outer Solar System world
    ctx.fillStyle = `rgb(${r0}, ${g0}, ${b0})`;
    ctx.fillRect(0, 0, w, h);

    // Subtle regional albedo patches (tholins / frost / dark terrains) with cos(lat) compensation
    for (let i = 0; i < 95; i++) {
      const cx = rand() * w;
      const cy = h * (0.08 + rand() * 0.84);
      const rad = 12 + rand() * 48;
      const cosLat = Math.max(0.32, Math.sin((cy / h) * Math.PI));
      const rx = rad / cosLat;
      const delta = (rand() - 0.5) * 65;
      const rr = Math.max(0, Math.min(255, Math.round(r0 + delta)));
      const gg = Math.max(0, Math.min(255, Math.round(g0 + delta * 0.9)));
      const bb = Math.max(0, Math.min(255, Math.round(b0 + delta * 0.85)));
      for (const ox of [-w, 0, w]) {
        const px = cx + ox;
        if (px + rx < 0 || px - rx > w) continue;
        ctx.save();
        ctx.translate(px, cy);
        ctx.scale(1 / cosLat, 1);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
        g.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, 0.35)`);
        g.addColorStop(1, `rgba(${rr}, ${gg}, ${bb}, 0.0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Impact craters with bright icy rims & dark floors, equirectangularly cos(lat)-compensated
    // so craters stay circular all the way toward high latitudes with zero polar UV pinching
    const craterCount = name === 'Arrokoth' ? 45 : 85;
    for (let i = 0; i < craterCount; i++) {
      const cx = rand() * w;
      const cy = h * (0.14 + rand() * 0.72);
      const rad = 2 + rand() * 13;
      const cosLat = Math.max(0.28, Math.sin((cy / h) * Math.PI));
      const rx = rad / cosLat;
      const rimAlpha = 0.14 + rand() * 0.16;
      const floorAlpha = 0.12 + rand() * 0.18;
      for (const ox of [-w, 0, w]) {
        const px = cx + ox;
        if (px + rx + 2 < 0 || px - rx - 2 > w) continue;
        ctx.strokeStyle = `rgba(255, 245, 235, ${rimAlpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(px, cy, rx, rad, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(18, 12, 10, ${floorAlpha})`;
        ctx.beginPath();
        ctx.ellipse(px, cy, rx * 0.78, rad * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bright pale neck collar for Arrokoth (New Horizons observation!)
    if (name === 'Arrokoth') {
      const neck = ctx.createLinearGradient(w * 0.42, 0, w * 0.58, 0);
      neck.addColorStop(0, 'rgba(245, 224, 206, 0.0)');
      neck.addColorStop(0.5, 'rgba(245, 224, 206, 0.42)');
      neck.addColorStop(1, 'rgba(245, 224, 206, 0.0)');
      ctx.fillStyle = neck;
      ctx.fillRect(w * 0.42, 0, w * 0.16, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}
