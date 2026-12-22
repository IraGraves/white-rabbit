/**
 * @file earthAtmosphereFlow.ts
 * @description Earth Atlas Level 2 — Live & GPU-Animated Atmospheric & Ocean Phenomena:
 *  1) Live NOAA SWPC OVATION 3D Aurora Curtains (real-time 360x181 global aurora forecast
 *     rendered as 7 volumetric altitude curtain shells with Oxygen-557nm emerald green ->
 *     Nitrogen/Oxygen-630nm violet-magenta emission & animated geomagnetic folds).
 *  2) Animated GPU Global Wind & Jetstream Streamlines (Hadley/Ferrel/Polar circulation +
 *     Rossby-wave Jetstreams rendered as flowing speed-colored light trails à la nullschool).
 *  3) Animated GPU Global Ocean Currents (18 real warm & cold major currents — Gulf Stream,
 *     Kuroshio, Agulhas, Humboldt, Antarctic Circumpolar, California, Labrador, etc.).
 *
 * Zero startup cost: loads & builds lazily only when toggled ON; cutaway & logdepthbuf aware.
 */
import * as THREE from 'three';
import {
  LineBasicNodeMaterial,
  MeshBasicNodeMaterial,
  PointsNodeMaterial,
  StorageInstancedBufferAttribute,
} from 'three/webgpu';
import {
  abs,
  asin,
  atan,
  attribute,
  clamp,
  cos,
  Discard,
  dot,
  exp,
  float,
  Fn,
  fract,
  If,
  instancedBufferAttribute,
  instanceIndex,
  max,
  mix,
  mod,
  normalize,
  positionLocal,
  pow,
  sin,
  smoothstep,
  sqrt,
  storage,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { createTextureSlot, getS2FallbackBlackTex } from '../materials/tsl/s2TerrainNodes';
import { createInstancedPointsSprite } from '../materials/tsl/billboardPoints';
import { EARTH_SHELL_RADIUS, RENDER_ORDER } from '../core/renderLayers';
import { isWebGPUBackendActive, type AppRenderer } from '../core/rendererTypes';
import { config } from '../config';
import type { PlanetWrapper } from '../types';
import { EARTH_ATLAS_CHANGE_EVENT, earthAtlasState } from './earthAtlasState';
import { latLonToPlanetLocalUnit } from './planetaryNomenclature';

const NOAA_AURORA_URL = 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json';

// Exact WGS84 ellipsoid ratios matching S2 Earth globe & earthScienceLayers (eliminates limb float & equatorial clipping)
const EARTH_WGS84_RX = 6378137.0 / 6371000.0;
const EARTH_WGS84_RY = 6356752.3142 / 6371000.0;

function applyEarthEllipsoidPoint(unit: THREE.Vector3, radius: number, out: THREE.Vector3): THREE.Vector3 {
  return out.set(
    unit.x * radius * EARTH_WGS84_RX,
    unit.y * radius * EARTH_WGS84_RY,
    unit.z * radius * EARTH_WGS84_RX
  );
}

export interface LiveAuroraSummary {
  status: 'idle' | 'loading' | 'ready' | 'fallback';
  forecastTime: string;
  maxProb: number;
  activeCells: number;
  updatedAt: number;
}

export interface WindComputeStats {
  active: boolean;
  particleCount: number;
  dispatches: number;
}

const WIND_COMPUTE_PARTICLES = 16384;

export function getWindComputeStats(): WindComputeStats {
  return (
    activeFlowController?.getWindComputeStats() ?? {
      active: false,
      particleCount: 0,
      dispatches: 0,
    }
  );
}

interface AuroraNodeMat extends MeshBasicNodeMaterial {
  uniforms: {
    uAuroraTex: { value: THREE.Texture | null };
    uHeightFrac: { value: number };
    uTime: { value: number };
    uCutawayEnabled: { value: number };
    uGain: { value: number };
  };
}

interface FlowLineNodeMat extends LineBasicNodeMaterial {
  uniforms: {
    uTime: { value: number };
    uOpacity: { value: number };
    uPulseFreq: { value: number };
    uCutawayEnabled: { value: number };
  };
}

function createAuroraShellMaterial(
  auroraTex: THREE.Texture,
  heightFrac: number
): AuroraNodeMat {
  const auroraSlot = createTextureSlot(auroraTex, getS2FallbackBlackTex());
  const uHeightFrac = uniform(heightFrac);
  const uTime = uniform(0.0);
  const uCutawayEnabled = uniform(0.0);
  const uGain = uniform(1.45);
  const vUnitPos = varying(normalize(positionLocal));

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  }) as AuroraNodeMat;

  mat.colorNode = Fn(() => {
    const dir = normalize(vUnitPos);
    const lon = atan(dir.z.negate(), dir.x); // -pi .. +pi
    const lat = asin(clamp(dir.y, -1.0, 1.0)); // -pi/2 .. +pi/2
    const lonDeg = mod(lon.mul(57.2957795).add(360.0), 360.0); // 0..360 matching NOAA OVATION
    const uCoord = lonDeg.div(360.0);
    const vCoord = lat.mul(57.2957795).add(90.0).div(180.0); // 0 = -90 S, 1 = +90 N

    // Explicit LOD 0 sampling before conditional discards guarantees WGSL uniformity
    const rawProb = auroraSlot.sample(vec2(uCoord, vCoord), float(0.0)).r;

    If(
      uCutawayEnabled
        .greaterThan(0.5)
        .and(dir.x.greaterThan(0.0))
        .and(dir.y.greaterThan(0.0))
        .and(dir.z.greaterThan(0.0)),
      () => {
        Discard();
      }
    );

    // Suppress stray equatorial NOAA grid artifacts; auroral ovals physically live at high latitudes (> ~26 deg)
    const polarMask = smoothstep(0.44, 0.68, abs(dir.y));
    const strength = smoothstep(0.035, 0.55, rawProb.mul(uGain)).mul(polarMask);
    If(strength.lessThan(0.01), () => {
      Discard();
    });

    // Animated vertical geomagnetic curtain folds & rippling rays
    const fold1 = float(0.55).add(
      sin(lon.mul(22.0).add(uTime.mul(0.95)).add(sin(lat.mul(14.0)).mul(2.2))).mul(0.45)
    );
    const fold2 = float(0.6).add(
      sin(lon.mul(47.0).sub(uTime.mul(1.45)).add(uHeightFrac.mul(2.4))).mul(0.4)
    );
    const rays = mix(float(0.65), float(1.25), fold1.mul(fold2));

    // Physical altitude emission spectrum:
    // Lower edge (~105 km): intense Oxygen 557.7 nm emerald green
    // Mid curtain (~180 km): cyan-emerald shimmer
    // Upper tips (~260-310 km): Nitrogen/Oxygen 630 nm violet-magenta glow
    const colGreen = vec3(0.08, 1.0, 0.52);
    const colCyan = vec3(0.14, 0.92, 0.96);
    const colViolet = vec3(0.72, 0.24, 1.0);
    const colCrimson = vec3(1.0, 0.22, 0.62);

    const col = mix(colGreen, colCyan, smoothstep(0.2, 0.58, uHeightFrac)).toVar();
    col.assign(mix(col, colViolet, smoothstep(0.45, 0.85, uHeightFrac)));
    col.assign(
      mix(col, colCrimson, smoothstep(0.75, 1.0, uHeightFrac).mul(smoothstep(0.45, 0.95, strength)))
    );

    // Vertical bell profile: bright crisp lower edge, softly tapering upper curtain
    const altEnvelope = smoothstep(0.0, 0.14, uHeightFrac.add(0.06)).mul(
      float(1.0).sub(smoothstep(0.28, 1.02, uHeightFrac))
    );
    const alpha = strength.mul(rays).mul(altEnvelope).mul(0.42);
    If(alpha.lessThan(0.008), () => {
      Discard();
    });

    return vec4(col.mul(float(1.0).add(strength.mul(0.45))), clamp(alpha, 0.0, 0.82));
  })();

  mat.uniforms = {
    uAuroraTex: auroraSlot.uniform,
    uHeightFrac,
    uTime,
    uCutawayEnabled,
    uGain,
  };
  return mat;
}

function createFlowLineMaterial(opacity: number, pulseFreq: number): FlowLineNodeMat {
  const uTime = uniform(0.0);
  const uOpacity = uniform(opacity);
  const uPulseFreq = uniform(pulseFreq);
  const uCutawayEnabled = uniform(0.0);

  const vColor = varying(attribute('aColor', 'vec3'));
  const vFlowT = varying(attribute('aFlowT', 'float'));
  const vSeed = varying(attribute('aSeed', 'float'));
  const vSpeed = varying(attribute('aSpeed', 'float'));
  const vUnitPos = varying(normalize(positionLocal));

  const mat = new LineBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  }) as FlowLineNodeMat;

  mat.colorNode = Fn(() => {
    If(
      uCutawayEnabled
        .greaterThan(0.5)
        .and(vUnitPos.x.greaterThan(0.0))
        .and(vUnitPos.y.greaterThan(0.0))
        .and(vUnitPos.z.greaterThan(0.0)),
      () => {
        Discard();
      }
    );
    // Directional flowing luminous comet pulses moving forward along the streamline
    const phase = fract(
      vFlowT.mul(uPulseFreq).sub(uTime.mul(float(0.28).add(vSpeed.mul(0.42)))).add(vSeed)
    );
    // Sharp glowing head near phase=1, long fading tail toward phase=0
    const comet = pow(max(phase, float(0.0)), 3.2);
    const baseLine = float(0.14);
    const edgeFade = smoothstep(0.0, 0.08, vFlowT).mul(float(1.0).sub(smoothstep(0.92, 1.0, vFlowT)));
    const intensity = baseLine.add(comet.mul(0.92)).mul(edgeFade);
    const col = mix(vColor, vec3(1.0, 0.98, 0.95), comet.mul(0.42));
    return vec4(col, intensity.mul(uOpacity));
  })();

  mat.uniforms = {
    uTime,
    uOpacity,
    uPulseFreq,
    uCutawayEnabled,
  };
  return mat;
}

/** Realistic analytical 3-cell atmospheric wind field (deg/step in lon, lat) + Rossby Jetstream waves. */
function sampleGlobalWind(latDeg: number, lonDeg: number): { dLon: number; dLat: number; speed: number } {
  const latRad = (latDeg * Math.PI) / 180;
  const lonRad = (lonDeg * Math.PI) / 180;
  const absLat = Math.abs(latDeg);
  const hemi = latDeg >= 0 ? 1 : -1;

  // Zonal (East-West) circulation:
  //  0..28 deg: Trade winds (westward, u < 0)
  //  28..65 deg: Mid-latitude Westerlies + strong Jetstream peaks at ~38..52 deg (eastward, u > 0)
  //  65..88 deg: Polar Easterlies (westward, u < 0)
  const trades = -0.95 * Math.exp(-Math.pow((absLat - 13) / 13, 2));
  const jetNorth = 2.45 * Math.exp(-Math.pow((latDeg - 42 - 6 * Math.sin(lonRad * 4 + 0.6)) / 10.5, 2));
  const jetSouth = 2.65 * Math.exp(-Math.pow((latDeg + 47 + 5 * Math.sin(lonRad * 5 - 0.8)) / 11.0, 2));
  const polar = -0.65 * Math.exp(-Math.pow((absLat - 74) / 9, 2));
  const u = trades + jetNorth + jetSouth + polar;

  // Meridional (North-South) circulation: ITCZ convergence + Rossby waves in mid-latitudes
  const itcz = -hemi * 0.28 * Math.exp(-Math.pow((absLat - 12) / 12, 2));
  const rossby =
    0.58 *
    Math.cos(lonRad * 4 + (hemi > 0 ? 0.6 : -0.8)) *
    Math.exp(-Math.pow((absLat - 44) / 16, 2));
  const v = itcz + rossby;

  const cosLat = Math.max(0.22, Math.cos(latRad));
  const speed = Math.hypot(u, v);
  return { dLon: u / cosLat, dLat: v, speed };
}

function windColorForSpeed(speed: number, out: THREE.Color): THREE.Color {
  const t = Math.max(0, Math.min(1, (speed - 0.3) / 2.2));
  if (t < 0.35) {
    out.setRGB(0.18 + t * 0.4, 0.78 + t * 0.35, 0.98);
  } else if (t < 0.70) {
    const f = (t - 0.35) / 0.35;
    out.setRGB(0.32 + f * 0.68, 0.90 + f * 0.02, 0.98 - f * 0.68);
  } else {
    const f = (t - 0.70) / 0.30;
    out.setRGB(1.0, 0.92 - f * 0.52, 0.30 + f * 0.55);
  }
  return out;
}

interface OceanCurrentDef {
  name: string;
  warm: boolean;
  pts: Array<[number, number]>; // [lat, lon]
}

const MAJOR_OCEAN_CURRENTS: OceanCurrentDef[] = [
  // Warm Currents
  { name: 'Gulf Stream', warm: true, pts: [[24, -81], [29, -79], [35, -74], [39, -65], [43, -48], [50, -32], [58, -14], [66, 4]] },
  { name: 'North Equatorial (Atlantic)', warm: true, pts: [[14, -22], [15, -38], [16, -54], [19, -68], [23, -80]] },
  { name: 'Brazil Current', warm: true, pts: [[-8, -32], [-16, -37], [-24, -42], [-34, -50], [-42, -55]] },
  { name: 'Kuroshio Current', warm: true, pts: [[16, 125], [23, 124], [30, 131], [35, 141], [39, 155], [42, 174]] },
  { name: 'North Pacific Drift', warm: true, pts: [[42, -178], [44, -162], [45, -144], [43, -129]] },
  { name: 'North Equatorial (Pacific)', warm: true, pts: [[13, -110], [13, -135], [13, -165], [14, 170], [15, 145], [16, 126]] },
  { name: 'East Australian Current', warm: true, pts: [[-14, 150], [-22, 154], [-30, 154], [-38, 151], [-43, 149]] },
  { name: 'Agulhas Current', warm: true, pts: [[-14, 43], [-22, 37], [-30, 32], [-36, 23], [-39, 18]] },
  { name: 'South Equatorial (Indian)', warm: true, pts: [[-13, 108], [-13, 88], [-14, 66], [-15, 48]] },
  // Cold Currents
  { name: 'Labrador Current', warm: false, pts: [[66, -60], [58, -58], [50, -52], [44, -50], [41, -60]] },
  { name: 'Canary Current', warm: false, pts: [[43, -12], [35, -14], [26, -17], [17, -20]] },
  { name: 'Benguela Current', warm: false, pts: [[-35, 16], [-26, 12], [-16, 9], [-7, 4]] },
  { name: 'California Current', warm: false, pts: [[45, -127], [37, -125], [29, -119], [20, -111]] },
  { name: 'Humboldt (Peru) Current', warm: false, pts: [[-48, -79], [-36, -76], [-24, -74], [-13, -79], [-4, -84]] },
  { name: 'Oyashio Current', warm: false, pts: [[56, 165], [48, 155], [42, 147], [37, 143]] },
  { name: 'West Australian Current', warm: false, pts: [[-40, 108], [-32, 111], [-22, 110], [-14, 112]] },
  {
    name: 'Antarctic Circumpolar (West)',
    warm: false,
    pts: [[-54, -175], [-56, -135], [-58, -90], [-56, -50], [-52, -10]],
  },
  {
    name: 'Antarctic Circumpolar (East)',
    warm: false,
    pts: [[-52, -8], [-50, 35], [-52, 85], [-54, 135], [-54, 175]],
  },
];

let activeFlowController: EarthAtmosphereFlowController | null = null;

export function getLiveAuroraSummary(): LiveAuroraSummary {
  return (
    activeFlowController?.getAuroraSummary() ?? {
      status: 'idle',
      forecastTime: '',
      maxProb: 0,
      activeCells: 0,
      updatedAt: 0,
    }
  );
}

export class EarthAtmosphereFlowController {
  private earthMesh: THREE.Object3D | null = null;
  private earthRadius = 1;
  private rootGroup: THREE.Group;

  // 1) Live 3D Aurora Curtains
  private auroraGroup: THREE.Group | null = null;
  private auroraTex: THREE.DataTexture | null = null;
  private auroraData = new Uint8Array(360 * 181 * 4);
  private auroraMaterials: AuroraNodeMat[] = [];
  private auroraSummary: LiveAuroraSummary = {
    status: 'idle',
    forecastTime: '',
    maxProb: 0,
    activeCells: 0,
    updatedAt: 0,
  };

  // 2) Global Winds & Jetstreams (streamlines + WebGPU Compute 16,384 live tracer particles)
  private windsObj: { mesh: THREE.LineSegments; material: FlowLineNodeMat } | null = null;
  private windParticlesObj: {
    sprite: THREE.Sprite;
    material: PointsNodeMaterial;
    computeNode: ReturnType<ReturnType<typeof Fn>>;
    uDt: { value: number };
    uTime: { value: number };
    uCutawayEnabled: { value: number };
    active: boolean;
    dispatches: number;
  } | null = null;

  // 3) Ocean Currents
  private currentsObj: { mesh: THREE.LineSegments; material: FlowLineNodeMat } | null = null;

  private elapsed = 0;
  private boundOnStateChange: () => void;

  constructor(planets: PlanetWrapper[]) {
    activeFlowController = this;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'EarthAtmosphereFlow';

    const earth = planets.find((p) => p.data.name === 'Earth');
    if (earth) {
      this.earthMesh = earth.mesh;
      this.earthRadius = earth.data.radius || 1;
      this.earthMesh.add(this.rootGroup);
    }

    this.boundOnStateChange = () => this.syncFromState();
    window.addEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
  }

  public getAuroraSummary(): LiveAuroraSummary {
    return this.auroraSummary;
  }

  public getWindComputeStats(): WindComputeStats {
    return {
      active: Boolean(this.windParticlesObj?.active),
      particleCount: this.windParticlesObj ? WIND_COMPUTE_PARTICLES : 0,
      dispatches: this.windParticlesObj?.dispatches ?? 0,
    };
  }

  /** Populate realistic geomagnetic oval fallback around magnetic poles if offline. */
  private fillFallbackAurora(): void {
    const mNorth = latLonToPlanetLocalUnit(80.65, -72.68);
    const mSouth = latLonToPlanetLocalUnit(-80.65, 107.32);
    const v = new THREE.Vector3();
    for (let latIdx = 0; latIdx < 181; latIdx++) {
      const lat = latIdx - 90;
      for (let lon = 0; lon < 360; lon++) {
        latLonToPlanetLocalUnit(lat, lon, v);
        const angN = Math.acos(Math.max(-1, Math.min(1, v.dot(mNorth)))) * (180 / Math.PI);
        const angS = Math.acos(Math.max(-1, Math.min(1, v.dot(mSouth)))) * (180 / Math.PI);
        const ovalN = Math.exp(-Math.pow((angN - 22.0) / 4.2, 2));
        const ovalS = Math.exp(-Math.pow((angS - 21.5) / 4.2, 2));
        const val = Math.round(Math.max(ovalN, ovalS) * 185);
        const off = (latIdx * 360 + lon) * 4;
        this.auroraData[off] = val;
        this.auroraData[off + 1] = val;
        this.auroraData[off + 2] = val;
        this.auroraData[off + 3] = 255;
      }
    }
    if (this.auroraTex) this.auroraTex.needsUpdate = true;
  }

  private ensureAuroraGroup(): void {
    if (this.auroraGroup) return;
    this.auroraTex = new THREE.DataTexture(this.auroraData, 360, 181, THREE.RGBAFormat);
    this.auroraTex.minFilter = THREE.LinearFilter;
    this.auroraTex.magFilter = THREE.LinearFilter;
    this.auroraTex.wrapS = THREE.RepeatWrapping;
    this.auroraTex.wrapT = THREE.ClampToEdgeWrapping;
    this.auroraTex.needsUpdate = true;
    this.fillFallbackAurora();

    const grp = new THREE.Group();
    grp.name = 'EarthAuroraCurtains';
    const SHELLS = 7;
    for (let i = 0; i < SHELLS; i++) {
      const hFrac = i / (SHELLS - 1);
      const r = this.earthRadius * (EARTH_SHELL_RADIUS.AURORA_BASE + hFrac * EARTH_SHELL_RADIUS.AURORA_SPAN);
      const geo = new THREE.SphereGeometry(r, 96, 48);
      const mat = createAuroraShellMaterial(this.auroraTex, hFrac);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = RENDER_ORDER.EARTH_AURORA_BASE + i;
      grp.add(mesh);
      this.auroraMaterials.push(mat);
    }
    grp.scale.set(EARTH_WGS84_RX, EARTH_WGS84_RY, EARTH_WGS84_RX);
    grp.visible = false;
    this.rootGroup.add(grp);
    this.auroraGroup = grp;
  }

  private async ensureAuroraLoaded(): Promise<void> {
    this.ensureAuroraGroup();
    const now = Date.now();
    if (
      this.auroraSummary.status === 'loading' ||
      (this.auroraSummary.status === 'ready' && now - this.auroraSummary.updatedAt < 10 * 60 * 1000)
    ) {
      return;
    }
    this.auroraSummary = { ...this.auroraSummary, status: 'loading' };
    try {
      const res = await fetch(NOAA_AURORA_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        'Forecast Time'?: string;
        coordinates?: Array<[number, number, number]>;
      };
      const coords = json.coordinates ?? [];
      if (coords.length < 1000) throw new Error('Incomplete NOAA grid');

      this.auroraData.fill(0);
      let maxProb = 0;
      let activeCells = 0;
      for (const [, , prob] of coords) {
        if (prob > maxProb) maxProb = prob;
        if (prob >= 5) activeCells++;
      }
      // Normalize dynamically so both quiet Kp2 (max ~15%) and storm Kp7 (max ~95%) render clearly
      const normScale = maxProb > 0 ? 255 / Math.max(22, Math.min(75, maxProb * 1.15)) : 3;
      for (const [lonRaw, latRaw, prob] of coords) {
        if (Math.abs(latRaw) < 28) continue;
        const lonIdx = ((Math.round(lonRaw) % 360) + 360) % 360;
        const latIdx = Math.max(0, Math.min(180, Math.round(latRaw + 90)));
        const val = Math.max(0, Math.min(255, Math.round(prob * normScale)));
        const off = (latIdx * 360 + lonIdx) * 4;
        this.auroraData[off] = val;
        this.auroraData[off + 1] = val;
        this.auroraData[off + 2] = val;
        this.auroraData[off + 3] = 255;
      }
      if (this.auroraTex) this.auroraTex.needsUpdate = true;

      this.auroraSummary = {
        status: 'ready',
        forecastTime: String(json['Forecast Time'] ?? ''),
        maxProb,
        activeCells,
        updatedAt: now,
      };
      window.dispatchEvent(new CustomEvent(EARTH_ATLAS_CHANGE_EVENT, { detail: earthAtlasState }));
    } catch {
      this.fillFallbackAurora();
      this.auroraSummary = {
        status: 'fallback',
        forecastTime: 'Geomagnetic Model',
        maxProb: 35,
        activeCells: 2400,
        updatedAt: now,
      };
      window.dispatchEvent(new CustomEvent(EARTH_ATLAS_CHANGE_EVENT, { detail: earthAtlasState }));
    }
  }

  private ensureWindsBuilt(): void {
    if (this.windsObj) return;
    const STREAMLINES = 440;
    const STEPS = 64;
    const pos: number[] = [];
    const col: number[] = [];
    const flowT: number[] = [];
    const seeds: number[] = [];
    const speeds: number[] = [];

    let rng = 987654321;
    const rand = () => {
      rng = (rng * 1664525 + 1013904223) >>> 0;
      return rng / 4294967296;
    };

    const rWind = this.earthRadius * EARTH_SHELL_RADIUS.GLOBAL_WINDS;
    const u0 = new THREE.Vector3();
    const u1 = new THREE.Vector3();
    const v0 = new THREE.Vector3();
    const v1 = new THREE.Vector3();
    const cTmp = new THREE.Color();

    for (let s = 0; s < STREAMLINES; s++) {
      // Uniform area-weighted latitude seeding across -82..+82 deg
      let lat = (Math.asin(2 * rand() - 1) * 180) / Math.PI;
      lat = Math.max(-80, Math.min(80, lat));
      let lon = rand() * 360 - 180;
      const seed = rand();

      for (let i = 0; i < STEPS; i++) {
        const w = sampleGlobalWind(lat, lon);
        // Keep angular step <= 2.2° so chords hug the curved WGS84 globe with zero underground clipping
        const dt = Math.min(0.95, 2.2 / Math.max(0.5, Math.hypot(w.dLon * Math.cos((lat * Math.PI) / 180), w.dLat)));
        const nextLat = Math.max(-84, Math.min(84, lat + w.dLat * dt));
        let nextLon = lon + w.dLon * dt;
        if (nextLon > 180) nextLon -= 360;
        if (nextLon < -180) nextLon += 360;

        // Avoid antimeridian wrap lines
        if (Math.abs(nextLon - lon) < 60) {
          latLonToPlanetLocalUnit(lat, lon, u0);
          latLonToPlanetLocalUnit(nextLat, nextLon, u1);
          applyEarthEllipsoidPoint(u0, rWind, v0);
          applyEarthEllipsoidPoint(u1, rWind, v1);
          windColorForSpeed(w.speed, cTmp);
          const t0 = i / STEPS;
          const t1 = (i + 1) / STEPS;
          const spd = Math.min(1.8, w.speed * 0.65);

          pos.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z);
          col.push(cTmp.r, cTmp.g, cTmp.b, cTmp.r, cTmp.g, cTmp.b);
          flowT.push(t0, t1);
          seeds.push(seed, seed);
          speeds.push(spd, spd);
        }
        lat = nextLat;
        lon = nextLon;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aFlowT', new THREE.Float32BufferAttribute(flowT, 1));
    geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
    geo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speeds, 1));

    const material = createFlowLineMaterial(0.85, 2.0);
    const mesh = new THREE.LineSegments(geo, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = RENDER_ORDER.EARTH_WIND_STREAMLINES;
    mesh.visible = false;
    this.rootGroup.add(mesh);
    this.windsObj = { mesh, material };

    // WebGPU Compute Particle Layer: 16,384 live GPU-advected atmospheric tracers on the exact WGS84 ellipsoid
    const stateInit = new Float32Array(WIND_COMPUTE_PARTICLES * 4);
    const renderInit = new Float32Array(WIND_COMPUTE_PARTICLES * 4);
    for (let i = 0; i < WIND_COMPUTE_PARTICLES; i++) {
      const lat = Math.max(-82, Math.min(82, (Math.asin(2 * rand() - 1) * 180) / Math.PI));
      const lon = rand() * 360 - 180;
      const life = 3.5 + rand() * 4.0;
      const age = rand() * life;
      const o4 = i * 4;
      stateInit[o4] = lat;
      stateInit[o4 + 1] = lon;
      stateInit[o4 + 2] = age;
      stateInit[o4 + 3] = life;

      latLonToPlanetLocalUnit(lat, lon, u0);
      applyEarthEllipsoidPoint(u0, rWind, v0);
      const wInit = sampleGlobalWind(lat, lon);
      renderInit[o4] = v0.x;
      renderInit[o4 + 1] = v0.y;
      renderInit[o4 + 2] = v0.z;
      renderInit[o4 + 3] = Math.max(0, Math.min(1, (wInit.speed - 0.3) / 2.2));
    }

    const windStateAttr = new StorageInstancedBufferAttribute(stateInit, 4);
    const windRenderAttr = new StorageInstancedBufferAttribute(renderInit, 4);
    const stateStorage = storage(windStateAttr, 'vec4', WIND_COMPUTE_PARTICLES);
    const renderStorage = storage(windRenderAttr, 'vec4', WIND_COMPUTE_PARTICLES);

    const uWindDt = uniform(0.016);
    const uWindTime = uniform(0.0);
    const uWindCutaway = uniform(0.0);
    const DEG_TO_RAD = Math.PI / 180;
    const RAD_TO_DEG = 180 / Math.PI;
    const rWindX = rWind * EARTH_WGS84_RX;
    const rWindY = rWind * EARTH_WGS84_RY;

    const windComputeNode = Fn(() => {
      If(instanceIndex.lessThan(WIND_COMPUTE_PARTICLES), () => {
        const st = stateStorage.element(instanceIndex);
        const latDeg = st.x;
        const lonDeg = st.y;
        const age = st.z;
        const life = st.w;

        const latRad = latDeg.mul(DEG_TO_RAD);
        const lonRad = lonDeg.mul(DEG_TO_RAD);
        const absLat = abs(latDeg);
        const hemi = latDeg.greaterThanEqual(0.0).select(float(1.0), float(-1.0));

        // 3-cell atmospheric zonal flow (Trade Winds, Westerlies + Rossby Jetstreams, Polar Easterlies)
        const tTrades = absLat.sub(13.0).div(13.0);
        const trades = float(-0.95).mul(exp(tTrades.mul(tTrades).negate()));

        const tJetN = latDeg.sub(42.0).sub(sin(lonRad.mul(4.0).add(0.6)).mul(6.0)).div(10.5);
        const jetNorth = float(2.45).mul(exp(tJetN.mul(tJetN).negate()));

        const tJetS = latDeg.add(47.0).add(sin(lonRad.mul(5.0).sub(0.8)).mul(5.0)).div(11.0);
        const jetSouth = float(2.65).mul(exp(tJetS.mul(tJetS).negate()));

        const tPolar = absLat.sub(74.0).div(9.0);
        const polar = float(-0.65).mul(exp(tPolar.mul(tPolar).negate()));

        const u = trades.add(jetNorth).add(jetSouth).add(polar);

        // Meridional flow: ITCZ convergence + mid-latitude Rossby waves
        const tItcz = absLat.sub(12.0).div(12.0);
        const itcz = hemi.mul(-0.28).mul(exp(tItcz.mul(tItcz).negate()));

        const tRoss = absLat.sub(44.0).div(16.0);
        const rossPhase = hemi.greaterThan(0.0).select(float(0.6), float(-0.8));
        const rossby = float(0.58)
          .mul(cos(lonRad.mul(4.0).add(rossPhase)))
          .mul(exp(tRoss.mul(tRoss).negate()));

        const v = itcz.add(rossby);

        const cosLat = max(float(0.22), cos(latRad));
        const dLon = u.div(cosLat);
        const dLat = v;
        const speed = sqrt(u.mul(u).add(v.mul(v)));

        const stepScale = uWindDt.mul(6.4);
        const nextLat = clamp(latDeg.add(dLat.mul(stepScale)), -83.0, 83.0).toVar();
        const nextLon = mod(lonDeg.add(dLon.mul(stepScale)).add(540.0), 360.0).sub(180.0).toVar();
        const nextAge = age.add(uWindDt).toVar();

        // Smooth stochastic area-uniform respawn when particle completes its lifetime
        If(nextAge.greaterThanEqual(life), () => {
          nextAge.assign(float(0.0));
          const seedA = float(instanceIndex).mul(0.01731).add(uWindTime.mul(1.37));
          const h1 = fract(sin(seedA.mul(12.9898)).mul(43758.5453));
          const h2 = fract(sin(seedA.mul(78.233).add(1.91)).mul(43758.5453));
          nextLat.assign(clamp(asin(h1.mul(2.0).sub(1.0)).mul(RAD_TO_DEG), -82.0, 82.0));
          nextLon.assign(h2.mul(360.0).sub(180.0));
        });

        const nLatRad = nextLat.mul(DEG_TO_RAD);
        const nLonRad = nextLon.mul(DEG_TO_RAD);
        const nCosLat = cos(nLatRad);
        const px = nCosLat.mul(cos(nLonRad)).mul(rWindX);
        const py = sin(nLatRad).mul(rWindY);
        const pz = nCosLat.mul(sin(nLonRad)).negate().mul(rWindX);
        const speedNorm = clamp(speed.sub(0.3).div(2.2), 0.0, 1.0);

        stateStorage.element(instanceIndex).assign(vec4(nextLat, nextLon, nextAge, life));
        renderStorage.element(instanceIndex).assign(vec4(px, py, pz, speedNorm));
      });
    })().compute(WIND_COMPUTE_PARTICLES);

    const windRenderNode = instancedBufferAttribute<'vec4'>(windRenderAttr);
    const windStateNode = instancedBufferAttribute<'vec4'>(windStateAttr);
    const vWindLocalPos = varying(windRenderNode.xyz, 'vWindParticleLocalPos');
    const vWindSpeedNorm = varying(windRenderNode.w, 'vWindParticleSpeed');
    const vWindLifeFrac = varying(
      clamp(windStateNode.z.div(max(windStateNode.w, 0.01)), 0.0, 1.0),
      'vWindParticleLife'
    );

    const particleMat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    });
    particleMat.alphaToCoverage = false;
    particleMat.positionNode = windRenderNode.xyz;
    particleMat.sizeNode = mix(float(1.65), float(3.45), windRenderNode.w);
    particleMat.colorNode = Fn(() => {
      If(
        uWindCutaway
          .greaterThan(0.5)
          .and(vWindLocalPos.x.greaterThan(0.0))
          .and(vWindLocalPos.y.greaterThan(0.0))
          .and(vWindLocalPos.z.greaterThan(0.0)),
        () => {
          Discard();
        }
      );

      const p = uv().mul(2.0).sub(1.0);
      const r2 = dot(p, p);
      If(r2.greaterThan(1.0), () => {
        Discard();
      });

      const t = vWindSpeedNorm;
      const col = vec3(0.18, 0.78, 0.98).toVar();
      If(t.lessThan(0.35), () => {
        col.assign(vec3(float(0.18).add(t.mul(0.4)), float(0.78).add(t.mul(0.35)), float(0.98)));
      })
        .ElseIf(t.lessThan(0.7), () => {
          const f = t.sub(0.35).div(0.35);
          col.assign(
            vec3(
              float(0.32).add(f.mul(0.68)),
              float(0.9).add(f.mul(0.02)),
              float(0.98).sub(f.mul(0.68))
            )
          );
        })
        .Else(() => {
          const f = t.sub(0.7).div(0.3);
          col.assign(
            vec3(float(1.0), float(0.92).sub(f.mul(0.52)), float(0.3).add(f.mul(0.55)))
          );
        });

      const birthDeath = smoothstep(0.0, 0.14, vWindLifeFrac).mul(
        float(1.0).sub(smoothstep(0.78, 1.0, vWindLifeFrac))
      );
      const glow = exp(r2.mul(-4.2)).mul(float(1.0).sub(smoothstep(0.55, 1.0, r2)));
      const alpha = glow.mul(birthDeath).mul(mix(float(0.48), float(0.92), t));
      return vec4(col.mul(alpha), 1.0);
    })();

    const windSprite = createInstancedPointsSprite(
      particleMat,
      WIND_COMPUTE_PARTICLES,
      'EarthGlobalWindComputeParticles'
    );
    windSprite.renderOrder = RENDER_ORDER.EARTH_WIND_STREAMLINES + 1;
    windSprite.visible = false;
    this.rootGroup.add(windSprite);
    this.windParticlesObj = {
      sprite: windSprite,
      material: particleMat,
      computeNode: windComputeNode,
      uDt: uWindDt as unknown as { value: number },
      uTime: uWindTime as unknown as { value: number },
      uCutawayEnabled: uWindCutaway as unknown as { value: number },
      active: false,
      dispatches: 0,
    };
  }

  private ensureCurrentsBuilt(): void {
    if (this.currentsObj) return;
    const pos: number[] = [];
    const col: number[] = [];
    const flowT: number[] = [];
    const seeds: number[] = [];
    const speeds: number[] = [];

    const rOcean = this.earthRadius * EARTH_SHELL_RADIUS.OCEAN_CURRENTS;
    const warmCol = new THREE.Color('#ff6e36');
    const warmGold = new THREE.Color('#ffd166');
    const coldCol = new THREE.Color('#00d8ff');
    const coldDeep = new THREE.Color('#5a98ff');
    const cTmp = new THREE.Color();

    MAJOR_OCEAN_CURRENTS.forEach((cur, idx) => {
      // Build 3 parallel braided ribbons per current so each stream reads richly on the globe
      for (const ribbonOffset of [-0.9, 0.0, 0.9]) {
        const ctrlPts = cur.pts.map(([lat, lon]) =>
          latLonToPlanetLocalUnit(lat + ribbonOffset, lon + ribbonOffset * 0.6).multiplyScalar(rOcean)
        );
        const curve = new THREE.CatmullRomCurve3(ctrlPts);
        const sampled = curve.getPoints(72);
        const seed = ((idx * 0.173 + (ribbonOffset + 1) * 0.29) % 1 + 1) % 1;
        const p0 = new THREE.Vector3();
        const p1 = new THREE.Vector3();

        for (let i = 0; i < sampled.length - 1; i++) {
          applyEarthEllipsoidPoint(sampled[i].clone().normalize(), rOcean, p0);
          applyEarthEllipsoidPoint(sampled[i + 1].clone().normalize(), rOcean, p1);
          const t0 = i / (sampled.length - 1);
          const t1 = (i + 1) / (sampled.length - 1);
          if (cur.warm) cTmp.copy(warmCol).lerp(warmGold, t0 * 0.6);
          else cTmp.copy(coldCol).lerp(coldDeep, t0 * 0.55);

          pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
          col.push(cTmp.r, cTmp.g, cTmp.b, cTmp.r, cTmp.g, cTmp.b);
          flowT.push(t0, t1);
          seeds.push(seed, seed);
          speeds.push(0.75, 0.75);
        }
      }
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aFlowT', new THREE.Float32BufferAttribute(flowT, 1));
    geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
    geo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speeds, 1));

    const material = createFlowLineMaterial(0.92, 3.0);
    const mesh = new THREE.LineSegments(geo, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = RENDER_ORDER.EARTH_OCEAN_CURRENTS;
    mesh.visible = false;
    this.rootGroup.add(mesh);
    this.currentsObj = { mesh, material };
  }

  private syncFromState(): void {
    if (earthAtlasState.showAuroraOval) {
      void this.ensureAuroraLoaded();
    }
    if (this.auroraGroup) this.auroraGroup.visible = earthAtlasState.showAuroraOval;

    if (earthAtlasState.showGlobalWinds) {
      this.ensureWindsBuilt();
    }
    if (this.windsObj) this.windsObj.mesh.visible = earthAtlasState.showGlobalWinds;
    if (this.windParticlesObj) {
      this.windParticlesObj.sprite.visible =
        earthAtlasState.showGlobalWinds && this.windParticlesObj.active;
    }

    if (earthAtlasState.showOceanCurrents) {
      this.ensureCurrentsBuilt();
    }
    if (this.currentsObj) this.currentsObj.mesh.visible = earthAtlasState.showOceanCurrents;
  }

  public update(deltaSec: number, renderer?: AppRenderer | null): void {
    const anyOn =
      earthAtlasState.showAuroraOval ||
      earthAtlasState.showGlobalWinds ||
      earthAtlasState.showOceanCurrents;
    if (!anyOn) return;

    const dt = Math.min(0.1, Math.max(0.001, deltaSec));
    this.elapsed += dt;
    const cutVal = config.earthCutaway ? 1.0 : 0.0;

    if (earthAtlasState.showAuroraOval && this.auroraMaterials.length > 0) {
      for (const mat of this.auroraMaterials) {
        mat.uniforms.uTime.value = this.elapsed;
        mat.uniforms.uCutawayEnabled.value = cutVal;
      }
    }
    if (earthAtlasState.showGlobalWinds && this.windsObj) {
      this.windsObj.material.uniforms.uTime.value = this.elapsed;
      this.windsObj.material.uniforms.uCutawayEnabled.value = cutVal;

      if (this.windParticlesObj) {
        const canCompute = Boolean(
          renderer &&
            isWebGPUBackendActive(renderer) &&
            typeof (renderer as { compute?: unknown }).compute === 'function'
        );
        if (canCompute && renderer) {
          this.windParticlesObj.uDt.value = dt;
          this.windParticlesObj.uTime.value = this.elapsed;
          this.windParticlesObj.uCutawayEnabled.value = cutVal;
          renderer.compute(
            this.windParticlesObj.computeNode as unknown as Parameters<AppRenderer['compute']>[0]
          );
          this.windParticlesObj.active = true;
          this.windParticlesObj.dispatches++;
          this.windParticlesObj.sprite.visible = true;
          // Subtly soften guide streamlines while 16,384 live WebGPU particles take center stage
          this.windsObj.material.uniforms.uOpacity.value = 0.44;
        } else {
          this.windParticlesObj.sprite.visible = false;
          this.windsObj.material.uniforms.uOpacity.value = 0.85;
        }
      }
    }
    if (earthAtlasState.showOceanCurrents && this.currentsObj) {
      this.currentsObj.material.uniforms.uTime.value = this.elapsed;
      this.currentsObj.material.uniforms.uCutawayEnabled.value = cutVal;
    }
  }

  public dispose(): void {
    window.removeEventListener(EARTH_ATLAS_CHANGE_EVENT, this.boundOnStateChange);
    if (this.earthMesh) this.earthMesh.remove(this.rootGroup);
    if (this.auroraGroup) {
      this.auroraGroup.traverse((child) => {
        if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
      });
    }
    for (const mat of this.auroraMaterials) mat.dispose();
    this.auroraTex?.dispose();
    this.windsObj?.mesh.geometry.dispose();
    this.windsObj?.material.dispose();
    this.windParticlesObj?.sprite.geometry.dispose();
    this.windParticlesObj?.material.dispose();
    this.currentsObj?.mesh.geometry.dispose();
    this.currentsObj?.material.dispose();
  }
}
