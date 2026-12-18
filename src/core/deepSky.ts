/**
 * @file deepSky.ts
 * @description Deep-Sky Objects (Messier 110 + Galactic Center Sgr A*, LMC, SMC, Omega Centauri).
 *
 * Places subtle, astronomically color-coded reticle sprites in `backgroundScene` at exact J2000
 * equatorial coordinates, exposing `dsoData` for Find search and interactive hover tooltips.
 */

import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import type { DeepSkyObjectData } from '../types';
import { Logger } from '../utils/logger';

// Place DSO markers on the celestial background shell (inside backgroundCamera far = 1e12)
export const DSO_SHELL_RADIUS = PARSEC_TO_SCENE * 500;

/**
 * Convert J2000 (RA deg, Dec deg) to White Rabbit scene unit direction (X=x_eq, Y=z_eq, Z=-y_eq).
 */
export function raDecToSceneDir(raDeg: number, decDeg: number): [number, number, number] {
  const raRad = THREE.MathUtils.degToRad(raDeg);
  const decRad = THREE.MathUtils.degToRad(decDeg);
  const cosDec = Math.cos(decRad);
  const xEq = cosDec * Math.cos(raRad);
  const yEq = cosDec * Math.sin(raRad);
  const zEq = Math.sin(decRad);
  return [xEq, zEq, -yEq];
}

function createCategoryTexture(category: DeepSkyObjectData['category']): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  if (category === 'galaxy') {
    // Soft cyan-teal glow + tilted astronomical galaxy ellipse
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
    grad.addColorStop(0, 'rgba(130, 225, 255, 0.55)');
    grad.addColorStop(0.5, 'rgba(90, 185, 255, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.45);
    ctx.strokeStyle = 'rgba(155, 232, 255, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (category === 'nebula') {
    // Soft rose-magenta glow + diamond/square nebula symbol
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26);
    grad.addColorStop(0, 'rgba(255, 130, 195, 0.55)');
    grad.addColorStop(0.5, 'rgba(220, 90, 170, 0.18)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 160, 210, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx + 14, cy);
    ctx.lineTo(cx, cy + 14);
    ctx.lineTo(cx - 14, cy);
    ctx.closePath();
    ctx.stroke();
  } else if (category === 'core') {
    // Warm golden galactic center crosshair
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
    grad.addColorStop(0, 'rgba(255, 220, 130, 0.75)');
    grad.addColorStop(0.45, 'rgba(255, 170, 75, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 225, 145, 0.95)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.moveTo(cx - 20, cy);
    ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx + 8, cy);
    ctx.lineTo(cx + 20, cy);
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 8);
    ctx.lineTo(cx, cy + 20);
    ctx.stroke();
  } else {
    // Cluster: amber-gold dashed circle
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
    grad.addColorStop(0, 'rgba(255, 215, 125, 0.5)');
    grad.addColorStop(0.55, 'rgba(240, 185, 90, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 220, 135, 0.9)';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export async function createDeepSkyObjects(backgroundScene: THREE.Object3D): Promise<{
  group: THREE.Group;
  data: DeepSkyObjectData[];
}> {
  const group = new THREE.Group();
  group.name = 'DeepSkyObjectsGroup';
  group.renderOrder = -2;
  group.visible = config.showDeepSky;
  backgroundScene.add(group);

  const dsoList: DeepSkyObjectData[] = [];
  group.userData = { dsoData: dsoList };

  try {
    const res = await fetch(`${import.meta.env.BASE_URL}assets/deep_sky_objects.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = (await res.json()) as DeepSkyObjectData[];

    const byCat: Record<DeepSkyObjectData['category'], DeepSkyObjectData[]> = {
      galaxy: [],
      nebula: [],
      cluster: [],
      core: [],
    };

    for (const item of items) {
      const [dx, dy, dz] = raDecToSceneDir(item.ra, item.dec);
      item.dirX = dx;
      item.dirY = dy;
      item.dirZ = dz;
      dsoList.push(item);
      (byCat[item.category] || byCat.cluster).push(item);
    }

    // Create 1 lightweight THREE.Points draw call per category (only 4 draw calls for all 114 DSOs!)
    for (const [cat, list] of Object.entries(byCat) as [
      DeepSkyObjectData['category'],
      DeepSkyObjectData[],
    ][]) {
      if (list.length === 0) continue;
      const positions = new Float32Array(list.length * 3);
      for (let i = 0; i < list.length; i++) {
        const d = list[i];
        positions[i * 3] = (d.dirX ?? 0) * DSO_SHELL_RADIUS;
        positions[i * 3 + 1] = (d.dirY ?? 0) * DSO_SHELL_RADIUS;
        positions[i * 3 + 2] = (d.dirZ ?? 0) * DSO_SHELL_RADIUS;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

      const mat = new THREE.PointsMaterial({
        size: cat === 'core' ? 28 : 20,
        sizeAttenuation: false,
        map: createCategoryTexture(cat),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const pts = new THREE.Points(geo, mat);
      pts.name = `DSO_${cat}`;
      pts.frustumCulled = false;
      group.add(pts);
    }

    Logger.log(`Loaded ${dsoList.length} Deep-Sky Objects (Messier 110 + Galactic landmarks)`);
  } catch (err) {
    Logger.warn('Failed to load Deep-Sky Objects:', err);
  }

  return { group, data: dsoList };
}
