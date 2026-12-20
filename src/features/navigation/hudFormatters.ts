/**
 * @file navigation/hudFormatters.ts
 * @description Pure camera-navigation unit formatters, quick-target constants, and quaternion helpers.
 */
import * as THREE from 'three';
import { AU_TO_SCENE, PARSEC_TO_SCENE } from '../../config';

export const SCENE_UNIT_TO_KM = 149597870.7 / AU_TO_SCENE; // ~299,196 km per scene unit (500 units = 1 AU)
export const LIGHT_YEAR_IN_SCENE = PARSEC_TO_SCENE / 3.261563777;

export const QUICK_PLANET_NAMES = [
  'Sun',
  'Mercury',
  'Venus',
  'Earth',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
  'Moon',
] as const;


export function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(el.isContentEditable);
}

export function formatAltitudeMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '0 m';
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = meters / 1000;
  if (km < 100) return `${km.toFixed(1)} km`;
  if (km < 1_000_000) return `${Math.round(km).toLocaleString('en-US')} km`;
  const au = km / 149_597_870.7;
  if (au < 1000) return `${au.toFixed(2)} AU`;
  const ly = (au * AU_TO_SCENE) / LIGHT_YEAR_IN_SCENE;
  return `${ly.toFixed(2)} ly`;
}

export function formatSpeedScenePerSec(scenePerSec: number): string {
  const kmPerSec = scenePerSec * SCENE_UNIT_TO_KM;
  if (kmPerSec < 1) return `${Math.round(kmPerSec * 1000)} m/s`;
  if (kmPerSec < 1000) return `${kmPerSec.toFixed(1)} km/s`;
  const c = kmPerSec / 299792.458;
  if (c < 0.05) return `${Math.round(kmPerSec).toLocaleString('en-US')} km/s`;
  if (c < 100) return `${c.toFixed(2)} c`;
  const auPerSec = scenePerSec / AU_TO_SCENE;
  if (auPerSec < 1000) return `${auPerSec.toFixed(1)} AU/s`;
  const lyPerSec = scenePerSec / LIGHT_YEAR_IN_SCENE;
  return `${lyPerSec.toFixed(2)} ly/s`;
}

export function buildQuaternionFromForwardUp(
  forward: THREE.Vector3,
  upHint: THREE.Vector3,
  out: THREE.Quaternion
): THREE.Quaternion {
  const fwd = forward.clone().normalize();
  const right = new THREE.Vector3().crossVectors(fwd, upHint);
  if (right.lengthSq() < 1e-10) {
    // Fallback when looking nearly straight along upHint
    const fallback = Math.abs(fwd.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    right.crossVectors(fwd, fallback);
  }
  right.normalize();
  const trueUp = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const m = new THREE.Matrix4().makeBasis(right, trueUp, fwd.clone().negate());
  return out.setFromRotationMatrix(m).normalize();
}

