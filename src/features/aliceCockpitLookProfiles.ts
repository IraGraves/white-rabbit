/**
 * @file aliceCockpitLookProfiles.ts
 * @description Isolated, opt-in visual look profiles for ALICE 3D Cockpit Phase A4 studies
 * (A4.2 Lighting & Reflections, A4.3 Refined Hologram).
 *
 * Default profile (`'default'`) preserves the exact existing productive rendering behavior
 * so neither the main simulation nor existing tests are altered unless explicitly opted in.
 */
import * as THREE from 'three';

export type CockpitLookProfile = 'default' | 'a4_2' | 'a4_3' | 'a4_4';

export type CockpitShadowMode = 'live_1024' | 'none' | 'cached_1024' | 'cached_512';

export interface CockpitCameraOverride {
  pos?: [number, number, number];
  target?: [number, number, number];
  fov?: number;
}

const VALID_PROFILES: ReadonlySet<string> = new Set(['default', 'a4_2', 'a4_3', 'a4_4']);
const VALID_SHADOW_MODES: ReadonlySet<string> = new Set(['live_1024', 'none', 'cached_1024', 'cached_512']);

function readInitialProfileFromUrl(): CockpitLookProfile {
  if (typeof window === 'undefined') return 'a4_4';
  try {
    const raw = new URLSearchParams(window.location.search).get('cockpitLook');
    if (raw && VALID_PROFILES.has(raw)) return raw as CockpitLookProfile;
  } catch {
    // ignore URL parsing issues
  }
  return 'a4_4';
}

function readInitialShadowModeFromUrl(): CockpitShadowMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = new URLSearchParams(window.location.search).get('cockpitShadow');
    if (raw && VALID_SHADOW_MODES.has(raw)) return raw as CockpitShadowMode;
  } catch {
    // ignore URL parsing issues
  }
  return null;
}

let activeProfile: CockpitLookProfile = readInitialProfileFromUrl();
let activeShadowModeOverride: CockpitShadowMode | null = readInitialShadowModeFromUrl();

export function getCockpitLookProfile(): CockpitLookProfile {
  return activeProfile;
}

export function setCockpitLookProfile(profile: CockpitLookProfile): void {
  if (VALID_PROFILES.has(profile)) {
    activeProfile = profile;
  }
}

export function getDefaultShadowModeForProfile(profile: CockpitLookProfile): CockpitShadowMode {
  if (activeShadowModeOverride) return activeShadowModeOverride;
  if (profile === 'a4_4') return 'cached_1024';
  if (profile === 'a4_2' || profile === 'a4_3') return 'live_1024';
  return 'none';
}

export function setCockpitShadowModeOverride(mode: CockpitShadowMode | null): void {
  if (mode === null || VALID_SHADOW_MODES.has(mode)) {
    activeShadowModeOverride = mode;
  }
}

export function isA4LightingProfile(profile: CockpitLookProfile): boolean {
  return profile === 'a4_2' || profile === 'a4_3' || profile === 'a4_4';
}

export function isA4HologramProfile(profile: CockpitLookProfile): boolean {
  return profile === 'a4_3' || profile === 'a4_4';
}

export function isA44Profile(profile: CockpitLookProfile): boolean {
  return profile === 'a4_4';
}

/**
 * Material-specific environment reflection intensity map for Phase A4.2 / A4.3.
 * Must be paired with explicit `mat.envMap = envTex` so Three.js r187 WebGPU
 * (`MaterialProperties.js`) honors per-material `envMapIntensity`.
 */
export function resolveA4EnvMapIntensity(matName: string, metalness: number): number {
  switch (matName) {
    case 'Mat_Floor':
    case 'Mat_Footwell':
      return 0.04;
    case 'Mat_Recess':
    case 'Mat_Seam':
      return 0.12;
    case 'Mat_MatteRubber':
    case 'Mat_RubberGrip':
    case 'Mat_Newsprint':
      return 0.18;
    case 'Mat_TechPlastic':
      return 0.28;
    case 'Mat_WhiteSoft':
      return 0.56;
    case 'Mat_WhitePanel':
      return 0.64;
    case 'Mat_SatinWhite':
      return 0.72;
    case 'Mat_CanopyLiner':
      return 0.80;
    case 'Mat_GunmetalWall':
      return 0.78;
    case 'Mat_Gunmetal':
    case 'Mat_AnodizedChannel':
      return 0.86;
    case 'Mat_GunmetalMid':
    case 'Mat_AnodizedBezel':
      return 0.94;
    case 'Mat_Brass':
      return 1.12;
    case 'Mat_BrushedAluminium':
      return 1.16;
    case 'Mat_ChampagneGold':
      return 1.20;
    case 'Mat_Chrome':
      return 1.24;
    case 'Mat_VisorGlass':
      return 1.28;
    default:
      return metalness > 0.6 ? 1.05 : 0.62;
  }
}

/**
 * Generates a refined 1024x512 Studio/Space equirectangular reflection texture for Phase A4.2/A4.3:
 * - Deeper dark-space horizon for realistic metallic contrast
 * - Narrower, sculpted overhead softbox & subtle warm side reflections for ceramic/gold/brushed metal
 * - Greatly attenuated cyan horizon accent so dark gunmetal & footwell stay neutral charcoal
 */
export function createA4CockpitEnvTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep dark-space base with subtle upper cabin vault gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#161a22');
  grad.addColorStop(0.20, '#272c36');
  grad.addColorStop(0.42, '#0a0c11');
  grad.addColorStop(0.55, '#050609');
  grad.addColorStop(0.75, '#090b10');
  grad.addColorStop(1.0, '#040508');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Focused overhead pearl-white softbox strip (creates crisp specular rolloff on ceramic & canopy)
  const softbox = ctx.createRadialGradient(512, 96, 12, 512, 96, 260);
  softbox.addColorStop(0.0, 'rgba(255, 253, 248, 0.92)');
  softbox.addColorStop(0.32, 'rgba(232, 236, 244, 0.42)');
  softbox.addColorStop(0.68, 'rgba(180, 192, 208, 0.09)');
  softbox.addColorStop(1.0, 'rgba(160, 175, 195, 0)');
  ctx.fillStyle = softbox;
  ctx.fillRect(160, 0, 704, 320);

  // Subtle warm-ivory architectural side cards (enrich champagne-gold, brass & brushed aluminum)
  const warmL = ctx.createRadialGradient(210, 205, 8, 210, 205, 130);
  warmL.addColorStop(0.0, 'rgba(255, 238, 208, 0.56)');
  warmL.addColorStop(0.45, 'rgba(255, 224, 178, 0.16)');
  warmL.addColorStop(1.0, 'rgba(255, 220, 165, 0)');
  ctx.fillStyle = warmL;
  ctx.fillRect(60, 60, 300, 290);

  const warmR = ctx.createRadialGradient(814, 205, 8, 814, 205, 130);
  warmR.addColorStop(0.0, 'rgba(248, 236, 216, 0.48)');
  warmR.addColorStop(0.45, 'rgba(235, 224, 198, 0.14)');
  warmR.addColorStop(1.0, 'rgba(230, 218, 190, 0)');
  ctx.fillStyle = warmR;
  ctx.fillRect(664, 60, 300, 290);

  // Very delicate cool cyan canopy-cove reflection line (4x subtler than default)
  const cyanBand = ctx.createLinearGradient(0, 242, 0, 266);
  cyanBand.addColorStop(0.0, 'rgba(90, 210, 255, 0)');
  cyanBand.addColorStop(0.5, 'rgba(110, 220, 255, 0.085)');
  cyanBand.addColorStop(1.0, 'rgba(90, 210, 255, 0)');
  ctx.fillStyle = cyanBand;
  ctx.fillRect(0, 242, 1024, 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a vertical alpha-gradient texture for the A4.3 hologram projection cone
 * so the beam emerges cleanly from the optical pit and fades organically into the sphere.
 */
export function createHoloConeGradientTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgba(95, 232, 255, 0.00)');
  grad.addColorStop(0.28, 'rgba(95, 232, 255, 0.14)');
  grad.addColorStop(0.74, 'rgba(72, 224, 255, 0.34)');
  grad.addColorStop(0.95, 'rgba(130, 245, 255, 0.56)');
  grad.addColorStop(1.0, 'rgba(160, 250, 255, 0.25)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft radial cyan glow sprite for SDR-friendly hologram aura without
 * requiring global HDR Bloom.
 */
export function createHoloRadialGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  grad.addColorStop(0.0, 'rgba(140, 246, 255, 0.42)');
  grad.addColorStop(0.32, 'rgba(64, 218, 255, 0.18)');
  grad.addColorStop(0.65, 'rgba(30, 175, 240, 0.05)');
  grad.addColorStop(1.0, 'rgba(10, 120, 210, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a clean geographical latitude/longitude wireframe geometry (no triangle diagonals!)
 * for the Phase A4.3 filigree holographic navigation sphere.
 */
export function createGeographicalSphereLinesGeometry(
  radius: number,
  meridians = 18,
  parallels = 9,
  segments = 48
): THREE.BufferGeometry {
  const positions: number[] = [];

  // Meridians (longitude arcs from pole to pole)
  for (let m = 0; m < meridians; m++) {
    const phi = (m / meridians) * Math.PI * 2;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);
    for (let s = 0; s < segments; s++) {
      const t0 = (s / segments) * Math.PI;
      const t1 = ((s + 1) / segments) * Math.PI;
      positions.push(
        radius * Math.sin(t0) * cosP,
        radius * Math.cos(t0),
        radius * Math.sin(t0) * sinP,
        radius * Math.sin(t1) * cosP,
        radius * Math.cos(t1),
        radius * Math.sin(t1) * sinP
      );
    }
  }

  // Parallels (latitude circles)
  for (let p = 1; p <= parallels; p++) {
    const theta = (p / (parallels + 1)) * Math.PI;
    const y = radius * Math.cos(theta);
    const r = radius * Math.sin(theta);
    for (let s = 0; s < segments; s++) {
      const a0 = (s / segments) * Math.PI * 2;
      const a1 = ((s + 1) / segments) * Math.PI * 2;
      positions.push(
        r * Math.cos(a0),
        y,
        r * Math.sin(a0),
        r * Math.cos(a1),
        y,
        r * Math.sin(a1)
      );
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

/**
 * Computes exact angular disc occlusion (0 = full umbra eclipse, 1 = unobstructed sun)
 * for a camera at `camWorldPos` viewing a sun at `sunWorldPos` with apparent radius `sunRadius`,
 * occluded by a body at `bodyWorldPos` with rendered radius `bodyRadius`.
 */
export function computeSingleBodySunVisibility(
  camWorldPos: THREE.Vector3,
  sunWorldPos: THREE.Vector3,
  sunRadius: number,
  bodyWorldPos: THREE.Vector3,
  bodyRadius: number,
  scratchSunVec: THREE.Vector3,
  scratchBodyVec: THREE.Vector3
): number {
  scratchSunVec.subVectors(sunWorldPos, camWorldPos);
  const dSun = scratchSunVec.length();
  if (dSun <= 1e-9) return 1.0;

  scratchBodyVec.subVectors(bodyWorldPos, camWorldPos);
  const dBody = scratchBodyVec.length();
  if (dBody <= 1e-9 || dBody >= dSun) return 1.0;

  // Quick check: body must be in front of camera toward sun
  const dot = scratchSunVec.dot(scratchBodyVec) / (dSun * dBody);
  if (dot <= 0) return 1.0;

  const alphaSun = Math.asin(Math.min(0.9999, Math.max(1e-6, sunRadius / dSun)));
  const alphaBody = Math.asin(Math.min(0.9999, Math.max(1e-6, bodyRadius / dBody)));
  const delta = Math.acos(Math.max(-1, Math.min(1, dot)));

  if (delta >= alphaSun + alphaBody) return 1.0;
  if (alphaBody >= delta + alphaSun) return 0.0;
  if (alphaSun >= delta + alphaBody) {
    // Annular eclipse
    const ratio = (alphaBody * alphaBody) / Math.max(1e-12, alphaSun * alphaSun);
    return Math.max(0, Math.min(1, 1 - ratio));
  }

  // Partial overlap: exact circle-circle intersection area divided by sun disc area
  const r1 = alphaSun;
  const r2 = alphaBody;
  const d = delta;
  const c1 = Math.max(-1, Math.min(1, (d * d + r1 * r1 - r2 * r2) / (2 * d * r1)));
  const c2 = Math.max(-1, Math.min(1, (d * d + r2 * r2 - r1 * r1) / (2 * d * r2)));
  const part1 = r1 * r1 * Math.acos(c1);
  const part2 = r2 * r2 * Math.acos(c2);
  const s = Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2));
  const overlapArea = part1 + part2 - 0.5 * Math.sqrt(s);
  const sunArea = Math.PI * r1 * r1;
  return Math.max(0, Math.min(1, 1 - overlapArea / Math.max(1e-12, sunArea)));
}
