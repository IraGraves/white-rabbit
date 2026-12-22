/**
 * @file types.ts
 * @description Shared TypeScript type definitions for the White Rabbit solar system simulator.
 */

import type * as THREE from 'three';
import type { Line2 } from 'three/examples/jsm/lines/Line2.js';

// ... (existing imports)

/**
 * Data structure for a Moon
 */
export interface MoonData {
  name: string;
  category: 'largest' | 'major' | 'small' | string;
  radius: number;
  diameter?: number;
  color: number;
  type: 'real' | 'jovian' | 'simple' | string;
  period: number;
  texture?: string;
  tidallyLocked?: boolean;
  axialTilt?: number;
  mass?: number | string;
  gravity?: number;
  meanTemp?: number;
  discoveryYear?: number | string;
  discoveredBy?: string;
  moonIndex?: number;
  distance?: number;
  body?: string;
  magneticField?: { strength: number; tilt: number; color: number };
  orbitLine?: THREE.Line | THREE.LineLoop | Line2 | null;
  lastOrbitUpdate?: number;
  isSimpleScale?: boolean;
  orbitStartMs?: number;
  cumulativeDistances?: number[];
  totalOrbitalLength?: number;
  axisLine?: THREE.Line | Line2;
  [key: string]: unknown;
}

/**
 * Data structure for a Planet or Dwarf Planet
 */
export interface CelestialBodyData {
  name: string;
  category?: string;
  body?: string;
  radius: number;
  color: number;
  period: number;
  texture: string;
  cloudTexture?: string;
  rotationPeriod: number;
  axialTilt: number;
  moons?: MoonData[]; // Typically objects merging MoonData with other props
  magneticField?: { strength: number; tilt: number; color: number };
  details?: {
    mass?: number | string;
    density?: string;
    gravity?: string;
    albedo?: string;
    temp?: string;
    pressure?: string;
    solarDay?: string;
    siderealDay?: string;
    eccentricity?: string;
    inclination?: string;
    [key: string]: unknown;
  };
  ring?: {
    inner: number;
    outer: number;
    color: number;
    texture?: string;
  };
  elements?: CustomBody;
  type?: string;
  visible?: boolean;
  cloudMesh?: THREE.Mesh;
  axisLine?: THREE.Line | Line2;
  orbitVisibleOverride?: boolean;
  [key: string]: unknown;
}

export interface PlanetWrapper {
  mesh: THREE.Mesh;
  data: CelestialBodyData;
  moons?: MoonWrapper[];
  orbitLine?: THREE.Line | THREE.LineLoop | Line2 | null;
  group?: THREE.Group;
  rings?: THREE.Mesh;
  highResMesh?: THREE.Mesh;
  lowResMesh?: THREE.Mesh;
  orbitLinesGroup?: THREE.Group;
  [key: string]: unknown;
}

/**
 * Moon wrapper containing mesh and data
 */
export interface MoonWrapper {
  mesh: THREE.Mesh;
  data: MoonData;
  orbitLine?: THREE.Line;
  [key: string]: unknown;
}

// ============================================================================
// Star Types
// ============================================================================

/**
 * Star data from the HYG database
 */
export interface StarData {
  id: number;
  hr?: number;
  name?: string;
  ra?: number;
  dec?: number;
  mag: number;
  ci?: number;
  distance?: number;
  dist?: number; // Legacy alias?
  luminosity?: number;
  mass?: number;
  radius?: number;
  temperature?: number;
  spectralType?: string;
  spect?: string;
  hd?: number;
  hip?: number;
  con?: string;
  constellation?: string;
  position?: THREE.Vector3;
  x?: number;
  y?: number;
  z?: number;
  /** 3D J2000 equatorial space velocity in km/s (AT-HYG v4.0 / Gaia DR3) */
  vx?: number;
  vy?: number;
  vz?: number;
  [key: string]: unknown;
}

/**
 * Deep-Sky Object (Messier 110 + iconic galactic landmarks)
 */
export interface DeepSkyObjectData {
  id: string;
  name: string;
  desig: string;
  type: string;
  category: 'galaxy' | 'nebula' | 'cluster' | 'core';
  ra: number;
  dec: number;
  mag: number;
  sizeArcmin: number;
  distLy: number;
  dirX?: number;
  dirY?: number;
  dirZ?: number;
}

/**
 * Point in octree for spatial queries
 */
export interface OctreePoint {
  position: THREE.Vector3;
  data?: StarData;
  index?: number;
  [key: string]: unknown;
}

// ============================================================================
// Mission Types
// ============================================================================

/**
 * Mission waypoint data
 */
export interface MissionWaypoint {
  date: string | Date;
  label?: string;
  body?: string;
  customBody?: string;
  lat?: number;
  lon?: number;
  offset?: { x: number; y: number; z: number };
  dist?: number;
  pos?: THREE.Vector3;
  v?: THREE.Vector3;
}

/**
 * Custom Keplerian elements for bodies not in Astronomy Engine
 */
export interface CustomBody {
  a: number;
  e: number;
  i: number;
  Omega: number;
  w: number;
  M: number;
  epoch?: number | string;
}

/**
 * Mission trajectory data
 */
export interface MissionCrewMember {
  name: string;
  role: string;
  flag?: string;
}

export interface MissionData {
  id: string;
  name: string;
  launchYear?: number;
  agency?: string;
  crewed?: boolean;
  crew?: MissionCrewMember[];
  vehicle?: string;
  launchSite?: string;
  summary?: string;
  color?: string | number;
  image?: string;
  modelPath?: string;
  wikiUrl?: string;
  exit?: { ra: number; dec: number };
  timeline?: { date: string | Date; label: string }[];
  waypoints: MissionWaypoint[];
  [key: string]: unknown;
}

// ============================================================================
// UI Types
// ============================================================================

/**
 * Screen position result from worldToScreen
 */
export interface ScreenPosition {
  x: number;
  y: number;
  z: number;
}

export interface SpacecraftTooltipData {
  id: string;
  name: string;
  category: 'telescope' | 'station' | 'orbiter' | 'lander' | 'launchpad' | 'dsn';
  parentBody: string;
  agency?: string;
  country?: string;
  summary: string;
  realSizeMeters: number;
  surface?: {
    latDeg: number;
    lonDeg: number;
  };
}

/**
 * Object hit result from raycasting/screen-space detection
 */
export interface ObjectHitResult {
  type: 'sun' | 'planet' | 'moon' | 'star' | 'mission' | 'asterism' | 'dso' | 'spacecraft';
  data:
    | CelestialBodyData
    | MoonData
    | StarData
    | DeepSkyObjectData
    | MissionData
    | SpacecraftTooltipData
    | Record<string, unknown>;
  parentName?: string;
}

// ============================================================================
// Configuration Types
// ============================================================================

/**
 * Music configuration
 */
export interface MusicConfig {
  enabled: boolean;
  volume: number;
  playlist: string[];
  currentTrackName: string;
  shuffle: boolean;
}

/**
 * Mission visibility toggles
 */
export interface MissionVisibility {
  voyager1: boolean;
  voyager2: boolean;
  pioneer10: boolean;
  pioneer11: boolean;
  galileo: boolean;
  cassini: boolean;
  newHorizons: boolean;
  parkerSolarProbe: boolean;
  juno: boolean;
  rosetta: boolean;
  ulysses: boolean;
  teslaRoadster: boolean;
  europaClipper: boolean;
  juice: boolean;
  psyche: boolean;
  bepiColombo: boolean;
  lucy: boolean;
  osirisApex: boolean;
  hera: boolean;
  solarOrbiter: boolean;
  apollo11: boolean;
  dawn: boolean;
  messenger: boolean;
  hayabusa2: boolean;
  [key: string]: boolean;
}

/**
 * Global configuration object type
 */
export interface Config {
  speedExponent: number;
  simulationSpeed: number;
  planetScale: number;
  sunScale: number;
  capMoonOrbits: boolean;
  capMagneticFields: boolean;
  starBrightness: number;
  starSaturation: number;
  magnitudeLimit: number;
  showMilkyWay: boolean;
  milkyWayBrightness: number;
  showDeepSky: boolean;
  enableProperMotion: boolean;
  gamma: number;
  showOrbits: boolean;
  showSunOrbits: boolean;
  showPlanetOrbits: boolean;
  showDwarfPlanetOrbits: boolean;
  showMoonOrbits: boolean;
  orbitTrailLength: number;
  showAxes: boolean;
  objectInfoMode: 'tooltip' | 'window' | 'off';
  coordinateSystem: 'Heliocentric' | 'Geocentric' | 'Barycentric' | 'Tychonic';
  referencePlane: 'Equatorial' | 'Ecliptic';
  showZodiacs: boolean;
  showConstellations: boolean;
  showAsterisms: boolean;
  showZodiacSigns: boolean;
  showHabitableZone: boolean;
  showMagneticFields: boolean;
  showSunMagneticFieldBasic: boolean;
  showSunMagneticField: boolean;
  showPlanetColors: boolean;
  showDwarfPlanetColors: boolean;
  showSun: boolean;
  showPlanets: boolean;
  showLargestMoons: boolean;
  showMajorMoons: boolean;
  showSmallMoons: boolean;
  showDwarfPlanets: boolean;
  enableS2Terrain: boolean;
  earthClouds: boolean;
  earthCloudShadows: boolean;
  earthLiveClouds: boolean;
  earthSeasons: boolean;
  earthNightLights: boolean;
  earthAtmosphere: boolean;
  earthBorders: boolean;
  earthSubNations: boolean;
  earthDistricts: boolean;
  earthCapitalFlags: boolean;
  earthCutaway: boolean;
  eclipseShadowMode: 'realistic' | 'highlight' | 'off';
  showNomenclature: boolean;
  showLatLonGrid: boolean;
  showSmallBodies: boolean;
  showEarthConstellations: boolean;
  showExoplanets: boolean;
  showSpacecraftFleets: boolean;
  showSpacecraftTrails: boolean;
  showExtragalactic: boolean;
  showExtragalacticLabels: boolean;
  showPlanetNine: boolean;
  showHeliosphere: boolean;
  showOortCloud: boolean;
  showEarthDebris: boolean;
  showCosmicWeb: boolean;
  showRealGalaxies: boolean;
  showGaiaQuasars: boolean;
  enableProceduralGalaxies: boolean;
  showCmbHorizon: boolean;
  enableDr4SkyStreaming: boolean;
  enableDr4LiveCone: boolean;
  enableDr4Octree: boolean;
  enableBinaryStarOrbits: boolean;
  enableProceduralGalaxyStars: boolean;
  showFPS: boolean;
  showMissions: MissionVisibility;
  date: Date;
  stop: boolean;
  music: MusicConfig;
  debug: boolean;
}

// ============================================================================
// Control Types
// ============================================================================

/**
 * Extended controls with origin-aware features
 */
export interface OriginAwareControls {
  target: THREE.Vector3;
  virtualTarget?: THREE.Vector3;
  object: THREE.Camera;
  update: () => void;
  enabled: boolean;
  enablePan?: boolean;
  getVirtualTarget?: () => THREE.Vector3;
  setVirtualTarget?: (target: THREE.Vector3) => void;
  getVirtualPosition?: () => THREE.Vector3;
  setVirtualPosition?: (position: THREE.Vector3) => void;
  syncGalacticPivot?: (pivot: THREE.Vector3) => void;
  getVirtualOrientation?: () => THREE.Quaternion;
  setVirtualPose?: (
    position: THREE.Vector3,
    quaternion: THREE.Quaternion,
    target?: THREE.Vector3,
    up?: THREE.Vector3
  ) => void;
  offsetVirtualCamera?: (delta: THREE.Vector3) => void;
  rotateVirtualCameraAroundTarget?: (deltaQuat: THREE.Quaternion, pivot?: THREE.Vector3) => void;
  localToWorld?: (vector: THREE.Vector3) => THREE.Vector3;
  resetMomentum?: () => void;
  scaleFactor?: number; // ArcballControls zoom sensitivity (default ~1.1)
  rotateSpeed?: number; // ArcballControls rotation speed (default 1.0)
  minDistance?: number; // Minimum zoom distance
}

// ============================================================================
// UI State Types
// ============================================================================

/**
 * Global UI state managed by the GUI system
 */
export interface UIState {
  date: string;
  time: string;
  stardate: string;
  speedFactor: string;
  scalePreset: string;
  updateSpeedometer?: () => void;
  [key: string]: unknown;
}

// ============================================================================
// Material Types
// ============================================================================

/**
 * Options for creating custom materials
 */
export interface MaterialOptions {
  color?: THREE.ColorRepresentation;
  opacity?: number;
  transparent?: boolean;
  useGradient?: boolean;
  glowIntensity?: number;
  linewidth?: number;
  resolution?: THREE.Vector2;
  [key: string]: unknown;
}

// ============================================================================
// Spatial Data Structures
// ============================================================================

/**
 * Generic octree node for spatial queries
 */
export interface OctreeNode<T = OctreePoint> {
  queryRay(ray: THREE.Ray, maxDistance: number): T[];
  insert?(point: T): void;
  [key: string]: unknown;
}

/**
 * Focusable object - any celestial object that can be focused on
 * This represents the internal structure used by focusMode.ts
 */
export interface FocusableObject {
  mesh: THREE.Mesh | THREE.Object3D;
  data: CelestialBodyData | MoonData | StarData | MissionData | Record<string, unknown>;
  type: 'sun' | 'planet' | 'moon' | 'star' | 'probe';
  originalGeometry?: THREE.BufferGeometry;
  [key: string]: unknown;
}

// ============================================================================
// System Interfaces
// ============================================================================

export interface RabbitSystem {
  update: (delta: number) => void;
  render: () => void;
}

/** Minimal interface for time controllers (compatible with both lil-gui Controller and mock objects) */
export interface TimeController {
  updateDisplay: () => void;
  domElement?: { querySelector: (selector: string) => HTMLInputElement | null };
}

/** Interface for speed display controller */
export interface SpeedDisplayController {
  update: () => void;
}

export interface GUIControls {
  uiState: UIState;
  dateCtrl: TimeController;
  timeCtrl: TimeController;
  stardateCtrl: TimeController;
  speedDisplay: SpeedDisplayController;
  [key: string]: unknown;
}

/**
 * Extended Window interface for global app properties
 */
export interface CustomWindow extends Window {
  scene?: THREE.Scene;
  controls?: OriginAwareControls;
  updateMissions?: () => void;
  SimulationControl?: import('./api/SimulationControl').SimulationControl;
  [key: string]: unknown;
}

declare global {
  interface Window {
    scene?: THREE.Scene;
    controls?: OriginAwareControls;
    updateMissions?: () => void;
    SimulationControl?: import('./api/SimulationControl').SimulationControl;
  }
}
