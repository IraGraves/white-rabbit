/**
 * @file planetaryCutaways.ts
 * @description Unified, scientifically grounded 1/8 octant interior cutaway engine for all 17
 * Solar System worlds with well-constrained geophysical models (Sun, Mercury, Venus, Earth, Moon,
 * Mars, Jupiter, Saturn, Uranus, Neptune, Io, Europa, Ganymede, Titan, Enceladus, Pluto, Ceres).
 *
 * - S2-tiled worlds clip cleanly in `S2HeightmapMaterial` & `S2AtmosphereLayer` (exact octant x>0,y>0,z>0)
 * - Standard SphereGeometry worlds (Sun, Gas/Ice Giants, and proxy spheres) swap cleanly to a merged
 *   7/8 high-res SphereGeometry with preserved UVs & normals (0 shader hacks!)
 * - Interior animation (magma plumes, geodynamo swirls, solar convection, ocean currents) is strictly
 *   synchronized to simulation time (`config.date`): 100% frozen when paused, reversible in time.
 * - All layer labels are OFF by default and gated behind explicit user toggles.
 */
import * as THREE from 'three';
import { config } from '../config';
import type { PlanetWrapper } from '../types';
import { isSurfaceLabelsVisibleForBody } from './planetaryNomenclature';

/**
 * Flow style per concentric interior layer:
 * 0 = static/rocky/ice
 * 1 = swirling dynamo (liquid iron core / liquid metallic hydrogen)
 * 2 = rising thermal plumes (silicate mantle / solar convection / volcanic Io)
 * 3 = fluid/ocean currents (subsurface water oceans / superionic ice mantles)
 */
type FlowStyle = 0 | 1 | 2 | 3;

export interface InteriorLayerDef {
  /** Outer normalized radius in (0, 1] */
  rMax: number;
  /** Inner & outer linear-ish RGB colors (0xRRGGBB) */
  colorInner: number;
  colorOuter: number;
  /** Accent highlight color for plumes/swirls/veins */
  colorAccent: number;
  flowStyle: FlowStyle;
  /** 0..1 self-emission (1 = hot incandescent core/plasma, 0.15 = cool crust/ice) */
  selfGlow: number;
  label: string;
  sub: string;
}

export interface BodyCutawaySpec {
  id: string;
  name: string;
  /** Normalized radius of the protruding 3D central core sphere (0 = flush flat walls, no protruding ball) */
  protrudingCoreR: number;
  coreColorInner: number;
  coreColorOuter: number;
  coreFlowStyle: FlowStyle;
  layers: InteriorLayerDef[];
}

export const PLANETARY_CUTAWAY_SPECS: Record<string, BodyCutawaySpec> = {
  sun: {
    id: 'sun',
    name: 'Sun',
    protrudingCoreR: 0.25,
    coreColorInner: 0xffffff,
    coreColorOuter: 0xd8f0ff,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.25, colorInner: 0xffffff, colorOuter: 0xdcf2ff, colorAccent: 0xffffff, flowStyle: 1, selfGlow: 1.0, label: 'Fusion Core', sub: '~15M K · H → He Plasma' },
      { rMax: 0.70, colorInner: 0xfff5c0, colorOuter: 0xffc438, colorAccent: 0xfff8dc, flowStyle: 1, selfGlow: 1.0, label: 'Radiative Zone', sub: '7–2M K · Photon Diffusion' },
      { rMax: 0.985, colorInner: 0xff9a1a, colorOuter: 0xff5a08, colorAccent: 0xffe066, flowStyle: 2, selfGlow: 1.0, label: 'Convective Zone', sub: '2M–5,800 K · Boiling Plasma' },
      { rMax: 1.00, colorInner: 0xffcc44, colorOuter: 0xffe488, colorAccent: 0xffffff, flowStyle: 2, selfGlow: 1.0, label: 'Photosphere', sub: '5,778 K · Visible Surface' },
    ],
  },
  mercury: {
    id: 'mercury',
    name: 'Mercury',
    protrudingCoreR: 0.36,
    coreColorInner: 0xfff4d6,
    coreColorOuter: 0xffc85a,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.36, colorInner: 0xfff5d8, colorOuter: 0xffcf64, colorAccent: 0xffffff, flowStyle: 1, selfGlow: 0.95, label: 'Solid Inner Core', sub: '~900 km · Solid Fe-Ni' },
      { rMax: 0.83, colorInner: 0xffba38, colorOuter: 0xe86414, colorAccent: 0xffe288, flowStyle: 1, selfGlow: 0.85, label: 'Molten Outer Core', sub: '~85% of Radius · Liquid Fe-S' },
      { rMax: 0.975, colorInner: 0x7a3420, colorOuter: 0x52362a, colorAccent: 0xa64e2c, flowStyle: 0, selfGlow: 0.28, label: 'Thin Silicate Mantle', sub: '~400 km · Rocky Silicate' },
      { rMax: 1.00, colorInner: 0x4a4542, colorOuter: 0x625d58, colorAccent: 0x78726c, flowStyle: 0, selfGlow: 0.12, label: 'Cratered Crust', sub: '~35 km · Basaltic' },
    ],
  },
  venus: {
    id: 'venus',
    name: 'Venus',
    protrudingCoreR: 0.21,
    coreColorInner: 0xfff6d8,
    coreColorOuter: 0xffcd5c,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.21, colorInner: 0xfff7dc, colorOuter: 0xffd268, colorAccent: 0xffffff, flowStyle: 1, selfGlow: 0.96, label: 'Inner Core', sub: '~1,250 km · Fe-Ni (Inferred)' },
      { rMax: 0.52, colorInner: 0xffd04c, colorOuter: 0xf06e14, colorAccent: 0xffe890, flowStyle: 1, selfGlow: 0.88, label: 'Liquid Outer Core', sub: '~1,900 km · Molten Fe-Ni' },
      { rMax: 0.972, colorInner: 0xc83a0e, colorOuter: 0x7a1e0c, colorAccent: 0xff6e20, flowStyle: 2, selfGlow: 0.52, label: 'Silicate Mantle', sub: '~2,750 km · Hot Convective' },
      { rMax: 1.00, colorInner: 0x4c3020, colorOuter: 0x68482e, colorAccent: 0x825e3c, flowStyle: 0, selfGlow: 0.16, label: 'Basaltic Crust', sub: '~50–70 km · Volcanic Plains' },
    ],
  },
  earth: {
    id: 'earth',
    name: 'Earth',
    protrudingCoreR: 0.194,
    coreColorInner: 0xfffce8,
    coreColorOuter: 0xffd55c,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.194, colorInner: 0xfffce8, colorOuter: 0xffd55c, colorAccent: 0xffffff, flowStyle: 1, selfGlow: 1.0, label: 'Inner Core', sub: '1,220 km · Solid Fe-Ni' },
      { rMax: 0.546, colorInner: 0xffea78, colorOuter: 0xff8c18, colorAccent: 0xfff2a8, flowStyle: 1, selfGlow: 0.92, label: 'Outer Core', sub: '2,260 km · Liquid Fe-Ni Dynamo' },
      { rMax: 0.895, colorInner: 0xd9440e, colorOuter: 0x8c1808, colorAccent: 0xff6e18, flowStyle: 2, selfGlow: 0.58, label: 'Lower Mantle', sub: '2,230 km · Silicate Plumes' },
      { rMax: 0.980, colorInner: 0xc2320a, colorOuter: 0x6e1808, colorAccent: 0xff5a14, flowStyle: 2, selfGlow: 0.42, label: 'Upper Mantle', sub: '660 km · Asthenosphere' },
      { rMax: 1.00, colorInner: 0x3b2218, colorOuter: 0x2a2422, colorAccent: 0x52382c, flowStyle: 0, selfGlow: 0.12, label: 'Crust', sub: '~35 km · Lithosphere' },
    ],
  },
  moon: {
    id: 'moon',
    name: 'Moon',
    protrudingCoreR: 0.15,
    coreColorInner: 0xffe6b2,
    coreColorOuter: 0xd88838,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.15, colorInner: 0xffe8b8, colorOuter: 0xd88838, colorAccent: 0xfff2cc, flowStyle: 1, selfGlow: 0.78, label: 'Solid Inner Core', sub: '~240 km · Dense Iron' },
      { rMax: 0.21, colorInner: 0xe87a24, colorOuter: 0xb84612, colorAccent: 0xffaa48, flowStyle: 1, selfGlow: 0.68, label: 'Fluid Outer Core', sub: '~90 km · Molten Fe-S' },
      { rMax: 0.29, colorInner: 0xa63414, colorOuter: 0x6e2414, colorAccent: 0xe85a20, flowStyle: 2, selfGlow: 0.48, label: 'Partial Melt Zone', sub: '~150 km · Basal Magma' },
      { rMax: 0.968, colorInner: 0x5c4a40, colorOuter: 0x484442, colorAccent: 0x6e6258, flowStyle: 0, selfGlow: 0.16, label: 'Silicate Mantle', sub: '~1,180 km · Rigid Olivine' },
      { rMax: 1.00, colorInner: 0x7c7a78, colorOuter: 0x9c9a96, colorAccent: 0xb5b3af, flowStyle: 0, selfGlow: 0.10, label: 'Lunar Crust', sub: '~50 km · Anorthosite' },
    ],
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    protrudingCoreR: 0.24,
    coreColorInner: 0xffe896,
    coreColorOuter: 0xf0821c,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.54, colorInner: 0xffe27a, colorOuter: 0xe06414, colorAccent: 0xffcc58, flowStyle: 1, selfGlow: 0.85, label: 'Liquid Fe-Ni-S Core', sub: '~1,830 km · InSight Discovery' },
      { rMax: 0.59, colorInner: 0xd84612, colorOuter: 0x9c260e, colorAccent: 0xff7024, flowStyle: 2, selfGlow: 0.62, label: 'Molten Basal Layer', sub: '~150 km · Liquid Silicate' },
      { rMax: 0.972, colorInner: 0x863018, colorOuter: 0x662a1a, colorAccent: 0xb24822, flowStyle: 0, selfGlow: 0.24, label: 'Silicate Mantle', sub: '~1,350 km · Fe-Rich Rock' },
      { rMax: 1.00, colorInner: 0x783822, colorOuter: 0x9c5032, colorAccent: 0xb86442, flowStyle: 0, selfGlow: 0.12, label: 'Basaltic Crust', sub: '~50–70 km · Iron Oxide' },
    ],
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    protrudingCoreR: 0.22,
    coreColorInner: 0xfff8f0,
    coreColorOuter: 0x9cd4ff,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.38, colorInner: 0xfff5e6, colorOuter: 0x7eb8f0, colorAccent: 0xd8f0ff, flowStyle: 1, selfGlow: 0.90, label: 'Dilute Fuzzy Core', sub: 'Juno · Heavy Elements + H' },
      { rMax: 0.78, colorInner: 0x6eb8ff, colorOuter: 0x2c68c8, colorAccent: 0xb8e6ff, flowStyle: 1, selfGlow: 0.78, label: 'Metallic Hydrogen', sub: '~28,000 km · Conducting Dynamo' },
      { rMax: 0.985, colorInner: 0x3b5888, colorOuter: 0x9c7856, colorAccent: 0xc29e74, flowStyle: 3, selfGlow: 0.35, label: 'Molecular H₂ & He', sub: '~14,000 km · Supercritical Fluid' },
      { rMax: 1.00, colorInner: 0xc49c72, colorOuter: 0xdcc29e, colorAccent: 0xf0dcc0, flowStyle: 0, selfGlow: 0.18, label: 'Cloud Deck', sub: '~100 km · Ammonia & Water' },
    ],
  },
  saturn: {
    id: 'saturn',
    name: 'Saturn',
    protrudingCoreR: 0.24,
    coreColorInner: 0xfff4dc,
    coreColorOuter: 0xa4c8e8,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.45, colorInner: 0xfff0d4, colorOuter: 0x7aa4cc, colorAccent: 0xd6ecff, flowStyle: 1, selfGlow: 0.84, label: 'Diffuse Rock-Ice Core', sub: 'Cassini · ~60% Fuzzy Transition' },
      { rMax: 0.63, colorInner: 0x68b0e8, colorOuter: 0x3c76b8, colorAccent: 0xb4e0ff, flowStyle: 1, selfGlow: 0.72, label: 'Metallic Hydrogen', sub: '~10,500 km · Dynamo Layer' },
      { rMax: 0.985, colorInner: 0x6e7888, colorOuter: 0xc4a472, colorAccent: 0xe2c896, flowStyle: 3, selfGlow: 0.34, label: 'Molecular H₂ & He', sub: '~21,000 km · Liquid Fluid' },
      { rMax: 1.00, colorInner: 0xd4bc8c, colorOuter: 0xe8d4a8, colorAccent: 0xf5e8c6, flowStyle: 0, selfGlow: 0.18, label: 'Ammonia Clouds', sub: '~200 km · Golden Haze' },
    ],
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    protrudingCoreR: 0.22,
    coreColorInner: 0xd4c2aa,
    coreColorOuter: 0x786c64,
    coreFlowStyle: 0,
    layers: [
      { rMax: 0.24, colorInner: 0xbca890, colorOuter: 0x6c605a, colorAccent: 0xd8c8b4, flowStyle: 0, selfGlow: 0.42, label: 'Silicate-Iron Core', sub: '~6,000 km · Rocky Core' },
      { rMax: 0.80, colorInner: 0x1e60a8, colorOuter: 0x2698c4, colorAccent: 0x6ee6ff, flowStyle: 3, selfGlow: 0.65, label: 'Superionic Ice Mantle', sub: 'H₂O · NH₃ · CH₄ Ionic Ocean' },
      { rMax: 1.00, colorInner: 0x58b8cc, colorOuter: 0x98e4ec, colorAccent: 0xc8f6fa, flowStyle: 3, selfGlow: 0.28, label: 'H₂-He-CH₄ Atmosphere', sub: '~5,000 km · Methane Cyan' },
    ],
  },
  neptune: {
    id: 'neptune',
    name: 'Neptune',
    protrudingCoreR: 0.24,
    coreColorInner: 0xd8c4aa,
    coreColorOuter: 0x70645e,
    coreFlowStyle: 0,
    layers: [
      { rMax: 0.28, colorInner: 0xc4ae92, colorOuter: 0x6c5e56, colorAccent: 0xe0ccb4, flowStyle: 0, selfGlow: 0.48, label: 'Silicate-Iron Core', sub: '~6,800 km · ~1.2 Earth Masses' },
      { rMax: 0.82, colorInner: 0x16389c, colorOuter: 0x2068d8, colorAccent: 0x6cc0ff, flowStyle: 3, selfGlow: 0.68, label: 'Superionic Ice Mantle', sub: 'Hot Pressurized H₂O-NH₃-CH₄' },
      { rMax: 1.00, colorInner: 0x2a66cc, colorOuter: 0x4888e8, colorAccent: 0x82b8ff, flowStyle: 3, selfGlow: 0.30, label: 'H₂-He-CH₄ Atmosphere', sub: '~4,400 km · Supersonic Winds' },
    ],
  },
  io: {
    id: 'io',
    name: 'Io',
    protrudingCoreR: 0.24,
    coreColorInner: 0xfff0b0,
    coreColorOuter: 0xf0821c,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.52, colorInner: 0xffe480, colorOuter: 0xe06814, colorAccent: 0xfff2a8, flowStyle: 1, selfGlow: 0.88, label: 'Fe-FeS Core', sub: '~950 km · Molten Metallic Core' },
      { rMax: 0.965, colorInner: 0xd83c0c, colorOuter: 0x9c2808, colorAccent: 0xffaa18, flowStyle: 2, selfGlow: 0.72, label: 'Tidal Magma Mantle', sub: '~800 km · Partially Molten' },
      { rMax: 1.00, colorInner: 0xb88622, colorOuter: 0xd8b842, colorAccent: 0xf4dc68, flowStyle: 0, selfGlow: 0.18, label: 'Sulfur-Silicate Crust', sub: '~40 km · Active Volcanoes' },
    ],
  },
  europa: {
    id: 'europa',
    name: 'Europa',
    protrudingCoreR: 0.22,
    coreColorInner: 0xd8a878,
    coreColorOuter: 0x8a5838,
    coreFlowStyle: 0,
    layers: [
      { rMax: 0.38, colorInner: 0xd89c62, colorOuter: 0x7c4a2c, colorAccent: 0xf0b878, flowStyle: 1, selfGlow: 0.52, label: 'Metallic Core', sub: '~600 km · Fe-Ni' },
      { rMax: 0.905, colorInner: 0x625046, colorOuter: 0x4e4640, colorAccent: 0x78685c, flowStyle: 0, selfGlow: 0.18, label: 'Rocky Silicate Mantle', sub: '~820 km · Hydrothermal Floor' },
      { rMax: 0.980, colorInner: 0x0a4894, colorOuter: 0x1e88d8, colorAccent: 0x6ce0ff, flowStyle: 3, selfGlow: 0.58, label: 'Subsurface Ocean', sub: '~100 km · Liquid Salty Water' },
      { rMax: 1.00, colorInner: 0xbce6f4, colorOuter: 0xe6f4f8, colorAccent: 0xffffff, flowStyle: 0, selfGlow: 0.14, label: 'Water-Ice Shell', sub: '~25 km · Fractured Ice' },
    ],
  },
  ganymede: {
    id: 'ganymede',
    name: 'Ganymede',
    protrudingCoreR: 0.20,
    coreColorInner: 0xffe49c,
    coreColorOuter: 0xe07820,
    coreFlowStyle: 1,
    layers: [
      { rMax: 0.30, colorInner: 0xffe290, colorOuter: 0xd86e18, colorAccent: 0xfff0b4, flowStyle: 1, selfGlow: 0.80, label: 'Liquid Iron Core', sub: '~800 km · Intrinsic Magnetosphere' },
      { rMax: 0.68, colorInner: 0x6a5448, colorOuter: 0x524844, colorAccent: 0x826c5e, flowStyle: 0, selfGlow: 0.22, label: 'Silicate Mantle', sub: '~1,000 km · Rocky Layer' },
      { rMax: 0.86, colorInner: 0x265478, colorOuter: 0x1668a8, colorAccent: 0x62d0ff, flowStyle: 3, selfGlow: 0.45, label: 'High-Pressure Ice & Ocean', sub: 'Stacked Liquid Water & Ice VI' },
      { rMax: 0.94, colorInner: 0x1468b4, colorOuter: 0x2898dc, colorAccent: 0x7ae6ff, flowStyle: 3, selfGlow: 0.54, label: 'Subsurface Ocean', sub: '~100 km · Global Brine' },
      { rMax: 1.00, colorInner: 0x9ab4c4, colorOuter: 0xc2d0d8, colorAccent: 0xe2ecf0, flowStyle: 0, selfGlow: 0.12, label: 'Outer Ice Crust', sub: '~150 km · Water Ice' },
    ],
  },
  titan: {
    id: 'titan',
    name: 'Titan',
    protrudingCoreR: 0.22,
    coreColorInner: 0x7c6e64,
    coreColorOuter: 0x58504c,
    coreFlowStyle: 0,
    layers: [
      { rMax: 0.78, colorInner: 0x74665c, colorOuter: 0x524c48, colorAccent: 0x8a7c70, flowStyle: 0, selfGlow: 0.18, label: 'Hydrous Silicate Core', sub: '~2,000 km · Hydrated Rock' },
      { rMax: 0.86, colorInner: 0x3b6078, colorOuter: 0x528098, colorAccent: 0x7ab4cc, flowStyle: 0, selfGlow: 0.24, label: 'High-Pressure Ice VI', sub: '~200 km · Dense Ice' },
      { rMax: 0.96, colorInner: 0x10548c, colorOuter: 0x2494c8, colorAccent: 0x72e4ff, flowStyle: 3, selfGlow: 0.54, label: 'Water-Ammonia Ocean', sub: '~250 km · Cassini Gravity' },
      { rMax: 1.00, colorInner: 0xa68c64, colorOuter: 0xc8a468, colorAccent: 0xe0c088, flowStyle: 0, selfGlow: 0.14, label: 'Ice Crust & Organics', sub: '~100 km · Hydrocarbon Lakes' },
    ],
  },
  enceladus: {
    id: 'enceladus',
    name: 'Enceladus',
    protrudingCoreR: 0.22,
    coreColorInner: 0x8e6850,
    coreColorOuter: 0x5c524c,
    coreFlowStyle: 0,
    layers: [
      { rMax: 0.72, colorInner: 0x8a5e44, colorOuter: 0x564e4a, colorAccent: 0xc47e48, flowStyle: 2, selfGlow: 0.32, label: 'Hydrothermal Core', sub: '~180 km · Porous Rock Vents' },
      { rMax: 0.89, colorInner: 0x105ca8, colorOuter: 0x28a4e8, colorAccent: 0x86ecff, flowStyle: 3, selfGlow: 0.62, label: 'Global Liquid Ocean', sub: '~40 km · Feeds South-Pole Plumes' },
      { rMax: 1.00, colorInner: 0xc6ebf6, colorOuter: 0xf0f8fc, colorAccent: 0xffffff, flowStyle: 0, selfGlow: 0.14, label: 'Water-Ice Shell', sub: '~25 km · Tiger Stripes' },
    ],
  },
  pluto: {
    id: 'pluto',
    name: 'Pluto',
    protrudingCoreR: 0.22,
    coreColorInner: 0x7a685c,
    coreColorOuter: 0x544a44,
    coreFlowStyle: 0,
    layers: [
      { rMax: 0.70, colorInner: 0x746256, colorOuter: 0x524844, colorAccent: 0x8c786a, flowStyle: 0, selfGlow: 0.22, label: 'Hydrated Rocky Core', sub: '~850 km · Silicate Rock' },
      { rMax: 0.85, colorInner: 0x10467e, colorOuter: 0x227eb8, colorAccent: 0x6cd8ff, flowStyle: 3, selfGlow: 0.48, label: 'Subsurface Ocean', sub: '~150 km · Ammonia-Water (Inferred)' },
      { rMax: 1.00, colorInner: 0x9ab0bc, colorOuter: 0xd0c2b2, colorAccent: 0xeae0d4, flowStyle: 0, selfGlow: 0.14, label: 'Water & N₂ Ice Shell', sub: '~180 km · Sputnik Planitia' },
    ],
  },
  ceres: {
    id: 'ceres',
    name: 'Ceres',
    protrudingCoreR: 0.22,
    coreColorInner: 0x6a645e,
    coreColorOuter: 0x4e4c48,
    coreFlowStyle: 0,
    layers: [
      { rMax: 0.74, colorInner: 0x625e58, colorOuter: 0x484644, colorAccent: 0x7c766e, flowStyle: 0, selfGlow: 0.16, label: 'Rocky Mantle/Core', sub: '~350 km · Hydrated Silicates' },
      { rMax: 0.91, colorInner: 0x264858, colorOuter: 0x366a7c, colorAccent: 0x62b4cc, flowStyle: 3, selfGlow: 0.34, label: 'Brine-Rich Layer', sub: '~80 km · Dawn Salt Brines' },
      { rMax: 1.00, colorInner: 0x686664, colorOuter: 0x868480, colorAccent: 0xa2a09c, flowStyle: 0, selfGlow: 0.12, label: 'Ice-Rock Crust', sub: '~40 km · Salts & Clay' },
    ],
  },
};

const activeCutawayBodies = new Set<string>();
const customLayerLabelBodies = new Set<string>();

export function hasCutawayForBody(bodyName: string): boolean {
  return Boolean(PLANETARY_CUTAWAY_SPECS[bodyName.trim().toLowerCase()]);
}

export function isCutawayActiveForBody(bodyName: string): boolean {
  const key = bodyName.trim().toLowerCase();
  if (key === 'earth') return config.earthCutaway;
  return activeCutawayBodies.has(key);
}

export function setCutawayActiveForBody(bodyName: string, active: boolean): void {
  const key = bodyName.trim().toLowerCase();
  if (!PLANETARY_CUTAWAY_SPECS[key]) return;
  if (key === 'earth') {
    config.earthCutaway = active;
  }
  if (active) activeCutawayBodies.add(key);
  else activeCutawayBodies.delete(key);
  window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
}

export function isInteriorLabelsVisibleForBody(bodyName: string): boolean {
  const key = bodyName.trim().toLowerCase();
  // Worlds with Surface Labels tie interior callouts directly to their Surface Labels toggle
  if (isSurfaceLabelsVisibleForBody(bodyName)) return true;
  return customLayerLabelBodies.has(key);
}

export function setInteriorLabelsVisibleForBody(bodyName: string, visible: boolean): void {
  const key = bodyName.trim().toLowerCase();
  if (visible) customLayerLabelBodies.add(key);
  else customLayerLabelBodies.delete(key);
  window.dispatchEvent(new CustomEvent('whiterabbit:display-sync'));
}

export function getActiveCutawayBodies(): string[] {
  const out = new Set<string>(activeCutawayBodies);
  if (config.earthCutaway) out.add('earth');
  else out.delete('earth');
  return Array.from(out).sort();
}

export function getActiveInteriorLabelBodies(): string[] {
  return Array.from(customLayerLabelBodies).sort();
}

export function clearAllCutaways(): void {
  config.earthCutaway = false;
  activeCutawayBodies.clear();
  customLayerLabelBodies.clear();
}

/**
 * Builds an exact 7/8 SphereGeometry with the (+X, +Y, +Z) octant removed cleanly,
 * preserving pixel-exact full-sphere UVs (0..1 without seam wrap/clamp distortion) and normals!
 * (Three.js SphereGeometry: x = -r cos(phi) sin(theta), y = r cos(theta), z = r sin(phi) sin(theta),
 *  so x>0, y>0, z>0 is theta in [0, pi/2], phi in [pi/2, pi].)
 */
function createSevenEighthsSphereGeometry(radius: number): THREE.BufferGeometry {
  const patches: Array<{
    geo: THREE.SphereGeometry;
    uOff: number;
    uScale: number;
    vOff: number;
    vScale: number;
  }> = [
    // Southern hemisphere: phi in [0, 2pi], theta in [pi/2, pi] -> u in [0, 1], v in [0, 0.5]
    {
      geo: new THREE.SphereGeometry(radius, 96, 36, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      uOff: 0,
      uScale: 1,
      vOff: 0,
      vScale: 0.5,
    },
    // Northern patch A: phi in [0, pi/2], theta in [0, pi/2] -> u in [0, 0.25], v in [0.5, 1]
    {
      geo: new THREE.SphereGeometry(radius, 24, 36, 0, Math.PI / 2, 0, Math.PI / 2),
      uOff: 0,
      uScale: 0.25,
      vOff: 0.5,
      vScale: 0.5,
    },
    // Northern patch B: phi in [pi, 2pi], theta in [0, pi/2] -> u in [0.5, 1], v in [0.5, 1]
    {
      geo: new THREE.SphereGeometry(radius, 48, 36, Math.PI, Math.PI, 0, Math.PI / 2),
      uOff: 0.5,
      uScale: 0.5,
      vOff: 0.5,
      vScale: 0.5,
    },
  ];

  let totalVerts = 0;
  let totalIdx = 0;
  for (const p of patches) {
    totalVerts += p.geo.getAttribute('position').count;
    totalIdx += p.geo.getIndex()?.count ?? 0;
  }

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const mergedIdx = new Uint32Array(totalIdx);

  let vOffset = 0;
  let iOffset = 0;
  for (const p of patches) {
    const pPos = p.geo.getAttribute('position') as THREE.BufferAttribute;
    const pNorm = p.geo.getAttribute('normal') as THREE.BufferAttribute;
    const pUv = p.geo.getAttribute('uv') as THREE.BufferAttribute;
    const pIdx = p.geo.getIndex();

    pos.set(pPos.array as Float32Array, vOffset * 3);
    norm.set(pNorm.array as Float32Array, vOffset * 3);
    for (let i = 0; i < pUv.count; i++) {
      uv[(vOffset + i) * 2] = p.uOff + pUv.getX(i) * p.uScale;
      uv[(vOffset + i) * 2 + 1] = p.vOff + pUv.getY(i) * p.vScale;
    }
    if (pIdx) {
      const arr = pIdx.array;
      for (let i = 0; i < arr.length; i++) {
        mergedIdx[iOffset + i] = arr[i] + vOffset;
      }
      iOffset += arr.length;
    }
    vOffset += pPos.count;
    p.geo.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setIndex(new THREE.BufferAttribute(mergedIdx, 1));
  merged.userData.isCutawayGeo = true;
  return merged;
}

const NOISE_GLSL = /* glsl */ `
  float hash31(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.08 + vec3(1.7, -2.3, 1.1);
      a *= 0.48;
    }
    return v;
  }
`;

function createParameterizedCutawayWallMaterial(spec: BodyCutawaySpec): THREE.ShaderMaterial {
  const MAX_LAYERS = 5;
  const rMaxArr: number[] = [];
  const colInArr: THREE.Color[] = [];
  const colOutArr: THREE.Color[] = [];
  const colAccArr: THREE.Color[] = [];
  const styleArr: number[] = [];
  const glowArr: number[] = [];

  for (let i = 0; i < MAX_LAYERS; i++) {
    const L = spec.layers[Math.min(i, spec.layers.length - 1)];
    rMaxArr.push(i < spec.layers.length ? L.rMax : 2.0);
    colInArr.push(new THREE.Color(L.colorInner));
    colOutArr.push(new THREE.Color(L.colorOuter));
    colAccArr.push(new THREE.Color(L.colorAccent));
    styleArr.push(L.flowStyle);
    glowArr.push(L.selfGlow);
  }

  return new THREE.ShaderMaterial({
    uniforms: {
      uFlowTime: { value: 0 },
      uSunDirLocal: { value: new THREE.Vector3(1, 0.2, 0.3).normalize() },
      uLayerCount: { value: spec.layers.length },
      uRMax: { value: rMaxArr },
      uColIn: { value: colInArr },
      uColOut: { value: colOutArr },
      uColAcc: { value: colAccArr },
      uStyle: { value: styleArr },
      uGlow: { value: glowArr },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vUnitPos;
      varying vec3 vLocalNormal;
      void main() {
        vUnitPos = position;
        vLocalNormal = normalize(normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uFlowTime;
      uniform vec3 uSunDirLocal;
      uniform int uLayerCount;
      uniform float uRMax[5];
      uniform vec3 uColIn[5];
      uniform vec3 uColOut[5];
      uniform vec3 uColAcc[5];
      uniform float uStyle[5];
      uniform float uGlow[5];
      varying vec3 vUnitPos;
      varying vec3 vLocalNormal;

      ${NOISE_GLSL}

      void main() {
        float r = length(vUnitPos);
        if (r > 1.001) discard;
        vec3 dir = vUnitPos / max(r, 1e-4);
        float t = uFlowTime;

        // Subtle 3D shading across the 3 orthogonal 90° cutaway walls + crease ambient occlusion
        float sunWrap = 0.66 + 0.34 * clamp(dot(vLocalNormal, normalize(uSunDirLocal)), -0.35, 1.0);
        float edgeDist = min(min(abs(vUnitPos.x), abs(vUnitPos.y)), abs(vUnitPos.z));
        float cornerAo = 0.84 + 0.16 * smoothstep(0.0, 0.085, edgeDist);

        // Identify active concentric shell
        int idx = 0;
        float rPrev = 0.0;
        for (int i = 0; i < 5; i++) {
          if (i >= uLayerCount) break;
          if (r <= uRMax[i] || i == uLayerCount - 1) {
            idx = i;
            break;
          }
          rPrev = uRMax[i];
        }

        float rCurr = uRMax[idx];
        float frac = clamp((r - rPrev) / max(rCurr - rPrev, 1e-4), 0.0, 1.0);
        vec3 cIn = uColIn[idx];
        vec3 cOut = uColOut[idx];
        vec3 cAcc = uColAcc[idx];
        float style = uStyle[idx];
        float selfGlow = uGlow[idx];

        vec3 col = mix(cIn, cOut, smoothstep(0.0, 1.0, frac));

        if (style > 0.5 && style < 1.5) {
          // Style 1: Helical geodynamo / liquid metallic swirl
          float ca = cos(t * 0.42);
          float sa = sin(t * 0.42);
          vec3 p = vUnitPos * 6.5;
          vec3 sw = vec3(p.x * ca - p.z * sa, p.y - t * 0.30, p.x * sa + p.z * ca);
          float n = fbm3(sw + vec3(fbm3(sw * 1.4) * 0.82));
          col *= 0.84 + 0.36 * n;
          col = mix(col, cAcc, smoothstep(0.56, 0.84, n) * 0.52);
        } else if (style > 1.5 && style < 2.5) {
          // Style 2: Rising thermal plumes (silicate mantle / solar convection / volcanic Io)
          vec3 mf = vUnitPos * 5.2 - dir * (t * 0.22);
          float pl = fbm3(mf + vec3(fbm3(mf * 1.7 + vec3(2.4)) * 0.72));
          float fine = fbm3(vUnitPos * 14.0 - dir * (t * 0.32));
          col = mix(col, cAcc, smoothstep(0.46, 0.78, pl) * 0.62);
          col *= 0.82 + 0.28 * fine;
        } else if (style > 2.5) {
          // Style 3: Shimmering subsurface ocean / superionic fluid currents
          float ca = cos(t * 0.24);
          float sa = sin(t * 0.24);
          vec3 p = vUnitPos * 8.0;
          vec3 fl = vec3(p.x * ca - p.z * sa, p.y + sin(t * 0.3) * 0.15, p.x * sa + p.z * ca);
          float wave = fbm3(fl + vec3(fbm3(fl * 1.8) * 0.55));
          col *= 0.86 + 0.28 * wave;
          col = mix(col, cAcc, smoothstep(0.58, 0.86, wave) * 0.46);
        } else {
          // Style 0: Solid rocky / icy crust texture
          float grain = fbm3(vUnitPos * 15.0);
          col *= 0.82 + 0.34 * grain;
          col = mix(col, cAcc, smoothstep(0.62, 0.85, grain) * 0.25);
        }

        // Crisp subtle boundary rings between physical layers
        for (int i = 0; i < 4; i++) {
          if (i >= uLayerCount - 1) break;
          float bLine = exp(-pow((r - uRMax[i]) / 0.0042, 2.0));
          col += (uColAcc[i] * 0.22) * bLine;
        }

        float shade = mix(sunWrap, 1.0, selfGlow * 0.68) * cornerAo;
        col *= shade;
        gl_FragColor = vec4(col, 1.0);
        #include <logdepthbuf_fragment>
      }
    `,
    side: THREE.DoubleSide,
  });
}

function createProtrudingCoreMaterial(spec: BodyCutawaySpec): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFlowTime: { value: 0 },
      uColIn: { value: new THREE.Color(spec.coreColorInner) },
      uColOut: { value: new THREE.Color(spec.coreColorOuter) },
      uRotate: { value: spec.coreFlowStyle > 0 ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vNormalLocal;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vNormalLocal = normalize(normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uFlowTime;
      uniform vec3 uColIn;
      uniform vec3 uColOut;
      uniform float uRotate;
      varying vec3 vNormalLocal;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      ${NOISE_GLSL}

      void main() {
        float ang = uFlowTime * 0.28 * uRotate;
        float ca = cos(ang);
        float sa = sin(ang);
        vec3 p = vec3(
          vNormalLocal.x * ca - vNormalLocal.z * sa,
          vNormalLocal.y,
          vNormalLocal.x * sa + vNormalLocal.z * ca
        );
        float tex = fbm3(p * 6.5);
        float ndv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 2.2);

        vec3 col = mix(uColOut, uColIn, 0.42 + 0.48 * ndv);
        col *= 0.90 + 0.18 * tex;
        col += uColOut * (fresnel * 0.35);

        gl_FragColor = vec4(col, 1.0);
        #include <logdepthbuf_fragment>
      }
    `,
  });
}

interface BodyTarget {
  key: string;
  spec: BodyCutawaySpec;
  mesh: THREE.Mesh;
  radius: number;
  built: boolean;
  group?: THREE.Group;
  wallMat?: THREE.ShaderMaterial;
  coreMat?: THREE.ShaderMaterial;
  calloutEls?: HTMLDivElement[];
  calloutPositions?: THREE.Vector3[];
  originalGeo?: THREE.BufferGeometry;
  cutGeo?: THREE.BufferGeometry;
  usingCutGeo: boolean;
}

export class PlanetaryCutawaysController {
  private readonly targets = new Map<string, BodyTarget>();
  private readonly calloutOverlay: HTMLDivElement;
  private simFlowTime = 0;
  private sunFlowTime = 0;
  private lastSimMs: number | null = null;

  private readonly tmpWorldPos = new THREE.Vector3();
  private readonly tmpBodyPos = new THREE.Vector3();
  private readonly tmpSunPos = new THREE.Vector3();
  private readonly tmpInvQuat = new THREE.Quaternion();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpCamLocal = new THREE.Vector3();

  constructor(planets: PlanetWrapper[], sun: THREE.Mesh, sunRadius: number) {
    this.calloutOverlay = document.createElement('div');
    this.calloutOverlay.className = 'earth-cutaway-overlay';
    document.body.appendChild(this.calloutOverlay);

    if (PLANETARY_CUTAWAY_SPECS.sun) {
      this.targets.set('sun', {
        key: 'sun',
        spec: PLANETARY_CUTAWAY_SPECS.sun,
        mesh: sun,
        radius: sunRadius,
        built: false,
        usingCutGeo: false,
      });
    }

    for (const p of planets) {
      const k = p.data.name.toLowerCase();
      if (PLANETARY_CUTAWAY_SPECS[k]) {
        this.targets.set(k, {
          key: k,
          spec: PLANETARY_CUTAWAY_SPECS[k],
          mesh: p.mesh,
          radius: p.data.radius || 1.0,
          built: false,
          usingCutGeo: false,
        });
      }
      for (const m of p.moons ?? []) {
        const mk = m.data.name.toLowerCase();
        if (PLANETARY_CUTAWAY_SPECS[mk]) {
          this.targets.set(mk, {
            key: mk,
            spec: PLANETARY_CUTAWAY_SPECS[mk],
            mesh: m.mesh,
            radius: m.data.radius || 0.27,
            built: false,
            usingCutGeo: false,
          });
        }
      }
    }
  }

  private ensureBuilt(t: BodyTarget): void {
    if (t.built) return;
    t.built = true;

    const spec = t.spec;
    const group = new THREE.Group();
    group.name = `InteriorCutaway_${spec.id}`;
    group.visible = false;
    group.scale.setScalar(t.radius);

    const wallMat = createParameterizedCutawayWallMaterial(spec);
    const innerHole = Math.max(0.001, spec.protrudingCoreR - 0.006);
    const wallGeoXY = new THREE.RingGeometry(innerHole, 1.0005, 64, 1, 0, Math.PI / 2);

    const wallZ0 = new THREE.Mesh(wallGeoXY, wallMat);
    wallZ0.frustumCulled = false;
    group.add(wallZ0);

    const wallGeoYZ = wallGeoXY.clone();
    wallGeoYZ.rotateY(-Math.PI / 2);
    const wallX0 = new THREE.Mesh(wallGeoYZ, wallMat);
    wallX0.frustumCulled = false;
    group.add(wallX0);

    const wallGeoXZ = wallGeoXY.clone();
    wallGeoXZ.rotateX(Math.PI / 2);
    const wallY0 = new THREE.Mesh(wallGeoXZ, wallMat);
    wallY0.frustumCulled = false;
    group.add(wallY0);

    let coreMat: THREE.ShaderMaterial | undefined;
    if (spec.protrudingCoreR > 0.02) {
      coreMat = createProtrudingCoreMaterial(spec);
      const coreMesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.protrudingCoreR, 44, 32),
        coreMat
      );
      coreMesh.frustumCulled = false;
      group.add(coreMesh);
    }

    t.mesh.add(group);
    t.group = group;
    t.wallMat = wallMat;
    t.coreMat = coreMat;

    // Precompute clean distributed 3D callout anchor positions across the 3 orthogonal cut walls
    const calloutEls: HTMLDivElement[] = [];
    const calloutPositions: THREE.Vector3[] = [];
    let prevR = 0;
    for (let i = 0; i < spec.layers.length; i++) {
      const L = spec.layers[i];
      const midR = i === 0 && spec.protrudingCoreR > 0.05 ? spec.protrudingCoreR * 0.72 : 0.5 * (prevR + L.rMax);
      prevR = L.rMax;

      // Distribute across core corner, XZ floor, XY wall, YZ wall so labels never overlap!
      let pos: THREE.Vector3;
      if (i === 0) {
        const c = midR / Math.sqrt(3);
        pos = new THREE.Vector3(c, c, c);
      } else if (i % 3 === 1) {
        pos = new THREE.Vector3(midR * 0.82, 0.015, midR * 0.57);
      } else if (i % 3 === 2) {
        pos = new THREE.Vector3(midR * 0.78, midR * 0.62, 0.015);
      } else {
        pos = new THREE.Vector3(0.015, midR * 0.74, midR * 0.67);
      }
      calloutPositions.push(pos);

      const el = document.createElement('div');
      el.className = 'earth-cutaway-label';
      el.style.display = 'none';
      el.innerHTML = `<span class="earth-cutaway-dot"></span><span class="earth-cutaway-title">${L.label}</span><span class="earth-cutaway-sub">${L.sub}</span>`;
      this.calloutOverlay.appendChild(el);
      calloutEls.push(el);
    }
    t.calloutEls = calloutEls;
    t.calloutPositions = calloutPositions;
  }

  private syncOuterGeometryCut(t: BodyTarget, active: boolean): void {
    // Only swap SphereGeometry on meshes rendering their own geometry (Sun, Gas/Ice Giants,
    // or fallback proxy spheres when S2 is not hiding the mesh). S2 tiles handle clipping in their own shader!
    if (active) {
      if (!t.cutGeo) {
        t.cutGeo = createSevenEighthsSphereGeometry(t.radius);
      }
      if (t.mesh.geometry !== t.cutGeo) {
        t.originalGeo = t.mesh.geometry;
        t.mesh.geometry = t.cutGeo;
        t.usingCutGeo = true;
      }
    } else if (t.usingCutGeo && t.originalGeo) {
      if (t.mesh.geometry === t.cutGeo) {
        t.mesh.geometry = t.originalGeo;
      }
      t.usingCutGeo = false;
    }
  }

  private hideCallouts(t: BodyTarget): void {
    if (!t.calloutEls) return;
    for (let i = 0; i < t.calloutEls.length; i++) {
      if (t.calloutEls[i].style.display !== 'none') {
        t.calloutEls[i].style.display = 'none';
      }
    }
  }

  public update(camera: THREE.Camera, sun: THREE.Mesh, date: Date): void {
    // Strictly simulation-time-synced flow (0 when paused, physically imperceptible at 1x real-time!).
    // Planetary cores & mantles wake up subtly around ~1,000x (hours/days per sec) and glide smoothly at high warp.
    // Solar plasma convection turns over faster (~10-min granulation -> wakes up gently around ~100x).
    const nowMs = date.getTime();
    if (this.lastSimMs !== null && !config.stop) {
      const dtSimSec = (nowMs - this.lastSimMs) * 0.001;
      if (Math.abs(dtSimSec) > 1e-6) {
        const sign = dtSimSec >= 0 ? 1 : -1;
        const absDt = Math.abs(dtSimSec);
        const absDays = absDt / 86400;
        const planetStep =
          absDays < 0.002 ? absDays * 2.5 : 0.005 + Math.log1p((absDays - 0.002) * 18) * 0.012;
        this.simFlowTime += sign * Math.min(planetStep, 0.042);

        const absHours = absDt / 3600;
        const sunStep =
          absHours < 0.015 ? absHours * 0.65 : 0.00975 + Math.log1p((absHours - 0.015) * 8) * 0.014;
        this.sunFlowTime += sign * Math.min(sunStep, 0.055);
      }
    }
    this.lastSimMs = nowMs;

    sun.getWorldPosition(this.tmpSunPos);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isCinema = document.body.classList.contains('cinema-mode');

    for (const t of this.targets.values()) {
      const active = isCutawayActiveForBody(t.key) && t.mesh.visible;

      if (!active) {
        if (t.group) t.group.visible = false;
        if (t.usingCutGeo) this.syncOuterGeometryCut(t, false);
        this.hideCallouts(t);
        continue;
      }

      this.ensureBuilt(t);
      this.syncOuterGeometryCut(t, true);
      if (t.group) t.group.visible = true;

      const flowT = t.key === 'sun' ? this.sunFlowTime : this.simFlowTime;
      if (t.wallMat) t.wallMat.uniforms.uFlowTime.value = flowT;
      if (t.coreMat) t.coreMat.uniforms.uFlowTime.value = flowT;

      t.mesh.updateWorldMatrix(true, false);
      t.mesh.getWorldPosition(this.tmpBodyPos);
      t.mesh.getWorldQuaternion(this.tmpQuat);
      this.tmpInvQuat.copy(this.tmpQuat).invert();

      if (t.wallMat) {
        if (t.key === 'sun') {
          t.wallMat.uniforms.uSunDirLocal.value.set(1, 1, 1).normalize();
        } else {
          t.wallMat.uniforms.uSunDirLocal.value
            .copy(this.tmpSunPos)
            .sub(this.tmpBodyPos)
            .applyQuaternion(this.tmpInvQuat)
            .normalize();
        }
      }

      // Layer callouts are OFF unless the user explicitly enabled labels for this world!
      if (!isInteriorLabelsVisibleForBody(t.spec.name) || isCinema) {
        this.hideCallouts(t);
        continue;
      }

      this.tmpScale.setFromMatrixScale(t.mesh.matrixWorld);
      const visualRadius = t.radius * Math.max(this.tmpScale.x, 1e-12);
      const camDist = camera.position.distanceTo(this.tmpBodyPos);
      const distInRadii = camDist / Math.max(visualRadius, 1e-12);

      this.tmpCamLocal
        .copy(camera.position)
        .sub(this.tmpBodyPos)
        .applyQuaternion(this.tmpInvQuat)
        .normalize();
      const octantFacing = (this.tmpCamLocal.x + this.tmpCamLocal.y + this.tmpCamLocal.z) * 0.57735;

      if (distInRadii > 11.5 || distInRadii < 1.12 || octantFacing < 0.06) {
        this.hideCallouts(t);
        continue;
      }

      const alpha =
        Math.max(0, Math.min(1, (11.5 - distInRadii) / 2.2)) *
        Math.max(0, Math.min(1, (octantFacing - 0.06) / 0.22));

      const els = t.calloutEls ?? [];
      const positions = t.calloutPositions ?? [];
      const placed: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        this.tmpWorldPos
          .copy(positions[i])
          .multiplyScalar(visualRadius)
          .applyQuaternion(this.tmpQuat)
          .add(this.tmpBodyPos);

        this.tmpProj.copy(this.tmpWorldPos).project(camera);
        if (this.tmpProj.z < -1 || this.tmpProj.z > 1) {
          el.style.display = 'none';
          continue;
        }
        const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
        let sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
        if (sx < 40 || sx > w - 40 || sy < 40 || sy > h - 70) {
          el.style.display = 'none';
          continue;
        }
        // Gently separate vertically overlapping cutaway badges at medium distances
        for (let tries = 0; tries < 5; tries++) {
          let bumped = false;
          for (let j = 0; j < placed.length; j++) {
            if (Math.abs(placed[j].x - sx) < 130 && Math.abs(placed[j].y - sy) < 22) {
              sy = placed[j].y + 23;
              bumped = true;
            }
          }
          if (!bumped) break;
        }
        placed.push({ x: sx, y: sy });
        el.style.display = 'inline-flex';
        el.style.opacity = alpha.toFixed(2);
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }
    }
  }
}
