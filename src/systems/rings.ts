/**
 * @file rings.ts
 * @description Planetary ring geometry creation with procedural Saturn ring texture.
 *
 * This file creates ring meshes for planets (currently Saturn) using Three.js RingGeometry.
 * It includes a high-quality procedural texture generator that accurately represents Saturn's
 * ring structure including the C, B, and A rings, Cassini Division, and Encke Gap.
 *
 * Key features:
 * - RingGeometry: 128 radial segments for smooth appearance
 * - Custom UV mapping: Maps radius to texture V-coordinate for proper gradient application
 * - Procedural Saturn texture: 1024px canvas with gradient stops matching real ring structure
 * - Ring divisions: C Ring (faint), B Ring (bright), Cassini Division (dark gap), A Ring (moderate), Encke Gap
 * - Double-sided rendering: Rings visible from both above and below
 * - Texture fallback: Supports loading external ring textures for other planets
 * - Orientation: Automatically rotated to lie flat in planet's equatorial plane
 *
 * The procedural texture uses carefully calibrated color stops based on Cassini imagery to create
 * a visually accurate representation of Saturn's complex ring system.
 */
import * as THREE from 'three';
import { textureManager } from '../managers/TextureManager';

/**
 * Creates a ring mesh for a planet
 * @param {Object} data - Planet data object containing ring specifications
 * @param {THREE.Mesh} mesh - The planet mesh to attach the ring to
 */
import type { CelestialBodyData } from '../types';

export function createRing(data: CelestialBodyData, mesh: THREE.Mesh): void {
  if (!data.ring) return;

  const ringGeo = new THREE.RingGeometry(data.ring.inner, data.ring.outer, 128); // Increased segments for smoothness

  // Adjust UV mapping for ring geometry to work with linear gradient texture
  const pos = ringGeo.attributes.position;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    // Map radius to V coordinate (0 to 1)
    const radius = v3.length();
    // Normalize radius between inner and outer
    const v = (radius - data.ring.inner) / (data.ring.outer - data.ring.inner);
    ringGeo.attributes.uv.setXY(i, v, 0);
  }

  let ringMat: THREE.Material;
  if (data.name === 'Saturn') {
    // Procedural texture for Saturn
    const ringTexture = createSaturnRingTexture();
    ringMat = new THREE.MeshStandardMaterial({
      map: ringTexture,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      roughness: 0.8,
      metalness: 0.2,
    });
  } else if (data.name === 'Chariklo' || data.name === 'Quaoar' || data.name === 'Haumea') {
    const ringTexture = createSmallBodyRingTexture(data.name);
    ringMat = new THREE.MeshStandardMaterial({
      map: ringTexture,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      roughness: 0.85,
      metalness: 0.1,
      depthWrite: false,
    });
  } else if (data.ring.texture) {
    ringMat = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1.0,
    });
    textureManager.loadTexture(data.ring.texture, ringMat, `${data.name}_Ring`);
  } else {
    ringMat = new THREE.MeshStandardMaterial({
      color: data.ring.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
  }
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.name = 'PlanetaryRing';
  ring.rotation.x = Math.PI / 2;
  mesh.add(ring);
}

/**
 * Generates bespoke radial ring textures for ringed minor bodies:
 *  - Chariklo: crisp C1R (7 km) + dark gap + C2R (3 km) double ring
 *  - Quaoar: distant clumpy icy/dust ring outside the classical Roche limit
 *  - Haumea: delicate narrow crystalline water-ice ring
 */
function createSmallBodyRingTexture(bodyName: 'Chariklo' | 'Quaoar' | 'Haumea'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const grad = ctx.createLinearGradient(0, 0, 512, 0);

  if (bodyName === 'Chariklo') {
    // Double ring: C1R (inner, brighter & wider) + gap + C2R (outer, narrower)
    grad.addColorStop(0.0, 'rgba(215, 198, 178, 0.0)');
    grad.addColorStop(0.14, 'rgba(225, 208, 186, 0.95)');
    grad.addColorStop(0.38, 'rgba(215, 198, 178, 0.92)');
    grad.addColorStop(0.46, 'rgba(40, 35, 30, 0.02)');
    grad.addColorStop(0.66, 'rgba(40, 35, 30, 0.02)');
    grad.addColorStop(0.74, 'rgba(205, 192, 176, 0.78)');
    grad.addColorStop(0.86, 'rgba(195, 182, 166, 0.72)');
    grad.addColorStop(1.0, 'rgba(190, 178, 162, 0.0)');
  } else if (bodyName === 'Quaoar') {
    grad.addColorStop(0.0, 'rgba(220, 196, 176, 0.0)');
    grad.addColorStop(0.22, 'rgba(224, 200, 180, 0.35)');
    grad.addColorStop(0.48, 'rgba(232, 210, 192, 0.78)');
    grad.addColorStop(0.62, 'rgba(216, 192, 174, 0.65)');
    grad.addColorStop(0.82, 'rgba(204, 180, 164, 0.25)');
    grad.addColorStop(1.0, 'rgba(200, 178, 162, 0.0)');
  } else {
    // Haumea crystalline water-ice ring
    grad.addColorStop(0.0, 'rgba(215, 232, 248, 0.0)');
    grad.addColorStop(0.3, 'rgba(220, 236, 250, 0.65)');
    grad.addColorStop(0.5, 'rgba(235, 246, 255, 0.85)');
    grad.addColorStop(0.7, 'rgba(220, 236, 250, 0.60)');
    grad.addColorStop(1.0, 'rgba(215, 232, 248, 0.0)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates a high-quality procedural texture for Saturn's rings
 * @returns {THREE.CanvasTexture} The generated texture
 */
function createSaturnRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1;
  const context = canvas.getContext('2d') as CanvasRenderingContext2D;

  const gradient = context.createLinearGradient(0, 0, 1024, 0);

  // Color stops based on Saturn's ring structure (C, B, A rings)
  // 0.0 is inner edge, 1.0 is outer edge

  // C Ring (faint, transparent)
  gradient.addColorStop(0.0, 'rgba(30, 30, 30, 0.0)');
  gradient.addColorStop(0.1, 'rgba(30, 30, 30, 0.1)');
  gradient.addColorStop(0.15, 'rgba(40, 40, 40, 0.2)');

  // B Ring (bright, dense)
  gradient.addColorStop(0.25, 'rgba(180, 170, 150, 0.8)');
  gradient.addColorStop(0.35, 'rgba(200, 190, 170, 0.9)');
  gradient.addColorStop(0.4, 'rgba(210, 200, 180, 1.0)');
  gradient.addColorStop(0.45, 'rgba(190, 180, 160, 0.9)');
  gradient.addColorStop(0.5, 'rgba(170, 160, 140, 0.8)');

  // Cassini Division (dark gap)
  gradient.addColorStop(0.55, 'rgba(20, 20, 20, 0.1)');
  gradient.addColorStop(0.58, 'rgba(20, 20, 20, 0.1)');

  // A Ring (moderate brightness)
  gradient.addColorStop(0.6, 'rgba(160, 150, 130, 0.7)');
  gradient.addColorStop(0.7, 'rgba(170, 160, 140, 0.8)');
  gradient.addColorStop(0.8, 'rgba(160, 150, 130, 0.7)');

  // Encke Gap (small gap)
  gradient.addColorStop(0.85, 'rgba(20, 20, 20, 0.2)');
  gradient.addColorStop(0.86, 'rgba(20, 20, 20, 0.2)');

  // Outer A Ring
  gradient.addColorStop(0.88, 'rgba(150, 140, 120, 0.6)');
  gradient.addColorStop(1.0, 'rgba(140, 130, 110, 0.0)'); // Fade out

  context.fillStyle = gradient;
  context.fillRect(0, 0, 1024, 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}
