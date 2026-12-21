/**
 * @file earthConstellations.ts
 * @description Live 3D Earth Satellite Constellations from real CelesTrak NORAD TLEs:
 * 32 GPS, 32 Galileo, 25 GLONASS, 160 GEO satellites, and 11 Space Stations (ISS, Tiangong, etc.).
 *
 * Propagates analytical Keplerian elements parsed directly from each TLE and attaches
 * cleanly to Earth's coordinate frame (scaling automatically with `config.planetScale` so
 * orbits stay physically accurate at 1:1 scale and remain clear of the globe at artistic scales).
 */
import * as THREE from 'three';
import { config } from '../config';

const EARTH_RADIUS_KM = 6371.0;
const MU_EARTH_KM3_S2 = 398600.4418;
const DEG2RAD = Math.PI / 180;

export interface ParsedTle {
  name: string;
  group: string;
  epochMs: number;
  incRad: number;
  raanRad: number;
  ecc: number;
  argpRad: number;
  maRad: number;
  meanMotionRadPerSec: number;
  semiMajorAxisKm: number;
}

interface EarthConstellationsJson {
  groups: Record<string, Array<{ name: string; line1: string; line2: string }>>;
}

/**
 * Parses standard NORAD Two-Line Element (TLE) orbital parameters.
 */
export function parseTle(name: string, line1: string, line2: string, group: string): ParsedTle | null {
  try {
    const epochYear2 = parseInt(line1.slice(18, 20).trim(), 10);
    const epochDay = parseFloat(line1.slice(20, 32).trim());
    const fullYear = epochYear2 >= 57 ? 1900 + epochYear2 : 2000 + epochYear2;
    const yearStartMs = Date.UTC(fullYear, 0, 1, 0, 0, 0);
    const epochMs = yearStartMs + (epochDay - 1) * 86400 * 1000;

    const incDeg = parseFloat(line2.slice(8, 16).trim());
    const raanDeg = parseFloat(line2.slice(17, 25).trim());
    const ecc = parseFloat(`0.${line2.slice(26, 33).trim()}`);
    const argpDeg = parseFloat(line2.slice(34, 42).trim());
    const maDeg = parseFloat(line2.slice(43, 51).trim());
    const revPerDay = parseFloat(line2.slice(52, 63).trim());

    if (!Number.isFinite(revPerDay) || revPerDay <= 0) return null;

    const meanMotionRadPerSec = (revPerDay * 2 * Math.PI) / 86400;
    const semiMajorAxisKm = Math.cbrt(MU_EARTH_KM3_S2 / (meanMotionRadPerSec * meanMotionRadPerSec));

    return {
      name: name.trim(),
      group,
      epochMs,
      incRad: incDeg * DEG2RAD,
      raanRad: raanDeg * DEG2RAD,
      ecc,
      argpRad: argpDeg * DEG2RAD,
      maRad: maDeg * DEG2RAD,
      meanMotionRadPerSec,
      semiMajorAxisKm,
    };
  } catch {
    return null;
  }
}

/**
 * Propagates a parsed TLE to Earth-centered Y-up unit-radius coordinates (1.0 = Earth radius).
 */
export function propagateTleInEarthRadii(
  tle: ParsedTle,
  dateMs: number,
  out: THREE.Vector3
): void {
  const dtSec = (dateMs - tle.epochMs) * 0.001;
  let M = tle.maRad + tle.meanMotionRadPerSec * dtSec;
  M = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

  let E = tle.ecc > 0.8 ? Math.PI * 0.5 : M + tle.ecc * Math.sin(M);
  for (let i = 0; i < 8; i++) {
    const step = (E - tle.ecc * Math.sin(E) - M) / Math.max(1 - tle.ecc * Math.cos(E), 1e-6);
    E -= step;
    if (Math.abs(step) < 1e-11) break;
  }

  const aRe = tle.semiMajorAxisKm / EARTH_RADIUS_KM;
  const xOrb = aRe * (Math.cos(E) - tle.ecc);
  const yOrb = aRe * Math.sqrt(Math.max(0, 1 - tle.ecc * tle.ecc)) * Math.sin(E);

  const cosO = Math.cos(tle.raanRad);
  const sinO = Math.sin(tle.raanRad);
  const cosW = Math.cos(tle.argpRad);
  const sinW = Math.sin(tle.argpRad);
  const cosI = Math.cos(tle.incRad);
  const sinI = Math.sin(tle.incRad);

  const xEq = (cosO * cosW - sinO * sinW * cosI) * xOrb + (-cosO * sinW - sinO * cosW * cosI) * yOrb;
  const yEq = (sinO * cosW + cosO * sinW * cosI) * xOrb + (-sinO * sinW + cosO * cosW * cosI) * yOrb;
  const zEq = sinW * sinI * xOrb + cosW * sinI * yOrb;

  // Y-up equatorial frame around Earth
  out.set(xEq, zEq, -yEq);
}

const GROUP_COLORS: Record<string, [number, number, number]> = {
  gps: [0.28, 0.92, 0.56], // Emerald
  galileo: [0.35, 0.72, 1.0], // Azure
  glonass: [1.0, 0.62, 0.3], // Amber
  geo: [1.0, 0.86, 0.36], // Gold GEO belt (35,786 km)
  stations: [0.75, 0.98, 1.0], // Bright white-cyan LEO stations
};

const SAT_TRAIL_SEGMENTS = 14; // Smooth ~22° fading comet arc per satellite in 1 draw call

export class EarthConstellationsController {
  public readonly group: THREE.Group;
  private earthMesh: THREE.Mesh;
  private earthBaseRadius: number;
  private loaded = false;
  private loading = false;
  private sats: ParsedTle[] = [];
  private points: THREE.Points | null = null;
  private trailSegments: THREE.LineSegments | null = null;
  private geoRing: THREE.LineLoop | null = null;
  private debrisPoints: THREE.Points | null = null;
  private debrisTimeUniform: { value: number } | null = null;
  private lastSatsDateMs = Number.NaN;
  private lastSatsShowTrails = false;
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpPrev = new THREE.Vector3();

  constructor(universeGroup: THREE.Group, earthMesh: THREE.Mesh, earthBaseRadius: number) {
    this.earthMesh = earthMesh;
    this.earthBaseRadius = earthBaseRadius;

    this.group = new THREE.Group();
    this.group.name = 'EarthConstellationsGroup';
    this.group.visible = config.showEarthConstellations || config.showEarthDebris;
    universeGroup.add(this.group);
  }

  public setVisible(visible: boolean): void {
    config.showEarthConstellations = visible;
    this.syncVisibility();
  }

  public setDebrisVisible(visible: boolean): void {
    config.showEarthDebris = visible;
    if (visible && !this.debrisPoints) {
      this.buildDebrisBelt();
    }
    this.syncVisibility();
  }

  private syncVisibility(): void {
    const showSats = config.showEarthConstellations;
    const showDebris = config.showEarthDebris;
    this.group.visible = showSats || showDebris;
    if (this.points) this.points.visible = showSats;
    if (this.geoRing) this.geoRing.visible = showSats;
    if (this.trailSegments) this.trailSegments.visible = showSats && config.showSpacecraftTrails;
    if (this.debrisPoints) this.debrisPoints.visible = showDebris;
    if (showSats && !this.loaded && !this.loading) {
      void this.load();
    }
  }

  private buildDebrisBelt(): void {
    const count = 2400;
    const positions = new Float32Array(count * 3); // placeholder for Three.js draw count
    const orb1 = new Float32Array(count * 4); // [rEarth, inc, raan, u0]
    const omegaArr = new Float32Array(count); // [rad/sec]
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    // Deterministic LCG for reproducible LEO/MEO/GEO Kessler-belt shells
    let s = 133791;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const p = rand();
      let altKm: number;
      let incDeg: number;
      let rCol: number;
      let gCol: number;
      let bCol: number;
      if (p < 0.62) {
        // Dense LEO sun-synchronous & breakup shells (450–1,100 km)
        altKm = 450 + Math.pow(rand(), 0.75) * 750;
        incDeg = p < 0.36 ? 96 + (rand() - 0.5) * 8 : 51 + (rand() - 0.5) * 32;
        rCol = 1.0;
        gCol = 0.42 + rand() * 0.25;
        bCol = 0.28 + rand() * 0.18;
      } else if (p < 0.84) {
        // Upper LEO / MEO transfer debris (1,200–20,000 km)
        altKm = 1200 + rand() * 19000;
        incDeg = 20 + rand() * 65;
        rCol = 1.0;
        gCol = 0.68;
        bCol = 0.35;
      } else {
        // GEO graveyard belt (~35,800–36,400 km)
        altKm = 35750 + rand() * 650;
        incDeg = (rand() - 0.5) * 14;
        rCol = 1.0;
        gCol = 0.85;
        bCol = 0.45;
      }
      const rEarth = (EARTH_RADIUS_KM + altKm) / EARTH_RADIUS_KM;
      const aKm = EARTH_RADIUS_KM + altKm;
      const omega = Math.sqrt(MU_EARTH_KM3_S2 / (aKm * aKm * aKm));
      orb1[i * 4] = rEarth;
      orb1[i * 4 + 1] = incDeg * DEG2RAD;
      orb1[i * 4 + 2] = rand() * Math.PI * 2;
      orb1[i * 4 + 3] = rand() * Math.PI * 2;
      omegaArr[i] = omega;

      colors[i * 3] = rCol;
      colors[i * 3 + 1] = gCol;
      colors[i * 3 + 2] = bCol;
      sizes[i] = altKm < 1200 ? 2.6 + rand() * 1.4 : 2.1 + rand() * 1.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aOrb1', new THREE.BufferAttribute(orb1, 4));
    geo.setAttribute('aOmega', new THREE.BufferAttribute(omegaArr, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    // GPU Vertex-Shader Orbital Propagator for all 2,400 debris fragments (0 ms CPU/frame, 0 buffer uploads)
    const timeUniform = { value: 0 };
    const obliq = -23.439 * DEG2RAD;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTimeSec: timeUniform,
        uCosO: { value: Math.cos(obliq) },
        uSinO: { value: Math.sin(obliq) },
      },
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec4 aOrb1;   // (rEarth, inc, raan, u0)
        attribute float aOmega; // rad/s
        attribute vec3 color;
        attribute float aSize;
        uniform float uTimeSec;
        uniform float uCosO;
        uniform float uSinO;
        varying vec3 vColor;
        void main() {
          vColor = color;
          float r = aOrb1.x;
          float inc = aOrb1.y;
          float raan = aOrb1.z;
          float u = mod(aOrb1.w + aOmega * uTimeSec, 6.28318530718);
          float cosU = cos(u);
          float sinU = sin(u);
          float cosR = cos(raan);
          float sinR = sin(raan);
          float cosI = cos(inc);
          float sinI = sin(inc);
          float xe = r * (cosR * cosU - sinR * sinU * cosI);
          float ye = r * (sinR * cosU + cosR * sinU * cosI);
          float ze = r * (sinU * sinI);
          // Equatorial -> Ecliptic Y-up + Earth 23.44 deg axial obliquity
          vec3 pos = vec3(xe * uCosO - ze * uSinO, xe * uSinO + ze * uCosO, -ye);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        void main() {
          #include <logdepthbuf_fragment>
          vec2 p = gl_PointCoord - vec2(0.5);
          float r = length(p) * 2.0;
          if (r > 1.0) discard;
          float a = exp(-r * r * 5.0) * 0.72;
          gl_FragColor = vec4(vColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.debrisTimeUniform = timeUniform;
    this.debrisPoints = new THREE.Points(geo, mat);
    this.debrisPoints.frustumCulled = false;
    this.debrisPoints.visible = config.showEarthDebris;
    this.group.add(this.debrisPoints);
  }

  public async load(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}assets/data/earth_constellations.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as EarthConstellationsJson;

      const parsed: ParsedTle[] = [];
      for (const [groupName, list] of Object.entries(json.groups ?? {})) {
        for (const item of list) {
          const tle = parseTle(item.name, item.line1, item.line2, groupName);
          if (tle) parsed.push(tle);
        }
      }
      this.sats = parsed;
      this.buildVisuals();
      this.loaded = true;
      this.update(config.date);
    } catch (err) {
      console.warn('[EarthConstellations] Failed to load:', err);
    } finally {
      this.loading = false;
    }
  }

  private buildVisuals(): void {
    const n = this.sats.length;
    const positions = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const sizes = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const grp = this.sats[i].group;
      const col = GROUP_COLORS[grp] ?? [0.8, 0.9, 1.0];
      colors[i * 3] = col[0];
      colors[i * 3 + 1] = col[1];
      colors[i * 3 + 2] = col[2];
      sizes[i] = grp === 'stations' ? 7.5 : grp === 'geo' ? 5.2 : 6.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    // Crisp anti-aliased circular sunlit pinpoint shader (eliminates harsh WebGL square points!)
    const mat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 color;
        attribute float aSize;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        void main() {
          #include <logdepthbuf_fragment>
          vec2 p = gl_PointCoord - vec2(0.5);
          float r = length(p) * 2.0;
          if (r > 1.0) discard;
          float core = exp(-r * r * 10.0);
          float halo = exp(-r * 3.0) * 0.45;
          vec3 col = mix(vColor, vec3(1.0), core * 0.75);
          float alpha = clamp(core + halo, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha * 0.92);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.group.add(this.points);

    // Single-draw-call short fading comet trails behind all 260 satellites (toggled by config.showSpacecraftTrails)
    const vertsPerSat = SAT_TRAIL_SEGMENTS * 2;
    const trailPos = new Float32Array(n * vertsPerSat * 3);
    const trailCol = new Float32Array(n * vertsPerSat * 3);
    const trailAlpha = new Float32Array(n * vertsPerSat);

    for (let i = 0; i < n; i++) {
      const col = GROUP_COLORS[this.sats[i].group] ?? [0.8, 0.9, 1.0];
      const baseV = i * vertsPerSat;
      for (let s = 0; s < SAT_TRAIL_SEGMENTS; s++) {
        const a0 = Math.pow(1.0 - s / SAT_TRAIL_SEGMENTS, 1.7);
        const a1 = Math.pow(1.0 - (s + 1) / SAT_TRAIL_SEGMENTS, 1.7);
        const v0 = baseV + s * 2;
        const v1 = v0 + 1;
        trailAlpha[v0] = a0;
        trailAlpha[v1] = a1;
        trailCol[v0 * 3] = col[0];
        trailCol[v0 * 3 + 1] = col[1];
        trailCol[v0 * 3 + 2] = col[2];
        trailCol[v1 * 3] = col[0];
        trailCol[v1 * 3 + 1] = col[1];
        trailCol[v1 * 3 + 2] = col[2];
      }
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    trailGeo.setAttribute('aAlpha', new THREE.BufferAttribute(trailAlpha, 1));

    const trailMat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 color;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          #include <logdepthbuf_fragment>
          vec3 col = mix(vColor, vec3(1.0), pow(vAlpha, 3.5) * 0.55);
          gl_FragColor = vec4(col, vAlpha * 0.56);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.trailSegments = new THREE.LineSegments(trailGeo, trailMat);
    this.trailSegments.frustumCulled = false;
    this.trailSegments.visible = config.showSpacecraftTrails;
    this.group.add(this.trailSegments);

    // Subtle Clarke Geostationary Belt ring (6.61 Earth radii)
    const ringPts: THREE.Vector3[] = [];
    const geoR = 42164 / EARTH_RADIUS_KM;
    for (let s = 0; s < 128; s++) {
      const a = (s / 128) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * geoR, 0, Math.sin(a) * geoR));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const ringMat = new THREE.LineBasicMaterial({
      color: 0xffd260,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    this.geoRing = new THREE.LineLoop(ringGeo, ringMat);
    // Align with Earth's 23.44° axial obliquity
    this.geoRing.rotation.z = -23.439 * DEG2RAD;
    this.group.add(this.geoRing);
  }

  public update(date: Date): void {
    if (!config.showEarthConstellations && !config.showEarthDebris) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;
    if (config.showEarthDebris && !this.debrisPoints) {
      this.buildDebrisBelt();
    }
    if (this.debrisPoints) this.debrisPoints.visible = config.showEarthDebris;

    // Attach cleanly to Earth's live heliocentric position & visual scale (1.0 unit = Earth visual radius)
    this.group.position.copy(this.earthMesh.position);
    const earthVisualR = this.earthBaseRadius * config.planetScale;
    this.group.scale.setScalar(earthVisualR);

    // Rotate equatorial coordinates into Earth's 23.44° tilted frame
    const obliq = -23.439 * DEG2RAD;
    const cosO = Math.cos(obliq);
    const sinO = Math.sin(obliq);
    const dateMs = date.getTime();

    // Update GPU Space Debris Belt uniform (0 ms CPU/frame, J2000-relative float32-safe seconds)
    if (config.showEarthDebris && this.debrisTimeUniform) {
      this.debrisTimeUniform.value = (dateMs - 946728000000) * 0.001;
    }

    if (!config.showEarthConstellations) {
      if (this.points) this.points.visible = false;
      if (this.geoRing) this.geoRing.visible = false;
      if (this.trailSegments) this.trailSegments.visible = false;
      return;
    }
    if (!this.loaded) {
      if (!this.loading) void this.load();
      return;
    }
    if (!this.points) return;
    this.points.visible = true;
    if (this.geoRing) this.geoRing.visible = true;

    const showTrails = config.showSpacecraftTrails && !!this.trailSegments;
    if (this.trailSegments) {
      this.trailSegments.visible = showTrails;
    }

    // Skip all 260 TLE propagations & trail uploads when simulation time and trail toggle are unchanged
    if (dateMs === this.lastSatsDateMs && showTrails === this.lastSatsShowTrails) {
      return;
    }
    this.lastSatsDateMs = dateMs;
    this.lastSatsShowTrails = showTrails;

    const posAttr = this.points.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const trailArr = showTrails && this.trailSegments
      ? ((this.trailSegments.geometry.getAttribute('position') as THREE.BufferAttribute)
          .array as Float32Array)
      : null;

    const vertsPerSat = SAT_TRAIL_SEGMENTS * 2;

    for (let i = 0; i < this.sats.length; i++) {
      const sat = this.sats[i];
      propagateTleInEarthRadii(sat, dateMs, this.tmpPos);
      const x = this.tmpPos.x * cosO - this.tmpPos.y * sinO;
      const y = this.tmpPos.x * sinO + this.tmpPos.y * cosO;
      const z = this.tmpPos.z;
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;

      if (trailArr) {
        const periodMs = ((2 * Math.PI) / sat.meanMotionRadPerSec) * 1000;
        // Short elegant arc: ~22° for LEO/MEO, ~12° for dense GEO ring so it stays crisp and readable
        const trailFrac = sat.group === 'geo' ? 0.032 : sat.group === 'stations' ? 0.11 : 0.062;
        const spanMs = periodMs * trailFrac;
        this.tmpPrev.set(x, y, z);
        const baseV = i * vertsPerSat;

        for (let s = 1; s <= SAT_TRAIL_SEGMENTS; s++) {
          const tSample = dateMs - (s / SAT_TRAIL_SEGMENTS) * spanMs;
          propagateTleInEarthRadii(sat, tSample, this.tmpPos);
          const nx = this.tmpPos.x * cosO - this.tmpPos.y * sinO;
          const ny = this.tmpPos.x * sinO + this.tmpPos.y * cosO;
          const nz = this.tmpPos.z;

          const segOff = (baseV + (s - 1) * 2) * 3;
          trailArr[segOff] = this.tmpPrev.x;
          trailArr[segOff + 1] = this.tmpPrev.y;
          trailArr[segOff + 2] = this.tmpPrev.z;
          trailArr[segOff + 3] = nx;
          trailArr[segOff + 4] = ny;
          trailArr[segOff + 5] = nz;

          this.tmpPrev.set(nx, ny, nz);
        }
      }
    }
    posAttr.needsUpdate = true;
    if (showTrails && this.trailSegments) {
      (this.trailSegments.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate =
        true;
    }
  }
}
