/**
 * @file smallBodies.ts
 * @description Renders 9,000+ real NASA/JPL Small Bodies (6,000 Main-Belt Asteroids,
 * 2,000 Jupiter Trojans, 1,000 Near-Earth Objects) plus 9 iconic asteroids, comets, and
 * interstellar visitors (Apophis, Bennu, Ryugu, Psyche, 1P/Halley, 67P, 1I/'Oumuamua,
 * 2I/Borisov, C/2023 A3 Tsuchinshan-ATLAS) with real Keplerian (elliptical & hyperbolic)
 * propagation at the live simulation date.
 */
import * as THREE from 'three';
import { AU_TO_SCENE, config } from '../config';

// Obliquity of the J2000 ecliptic (matches astronomy-engine / planets.ts Ecliptic frame)
const GM_SUN_AU3_DAY2 = 0.0002959122082855911; // k^2 (Gaussian gravitational constant squared)
const DEG2RAD = Math.PI / 180;

export type SmallBodyTuple = [number, number, number, number, number, number, number, number];

export interface IconicSmallBody {
  id: string;
  fullname: string;
  kind: string;
  orbitClass: string;
  epochJd: number;
  elements: {
    a: number;
    q: number;
    e: number;
    i: number;
    om: number;
    w: number;
    ma: number;
    tp?: number;
    per?: number;
  };
}

interface SmallBodiesJson {
  mainBelt: SmallBodyTuple[];
  jupiterTrojans: SmallBodyTuple[];
  neos: SmallBodyTuple[];
  iconic: Record<string, Omit<IconicSmallBody, 'id'>>;
}

export function dateToJulianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Propagates a Keplerian orbit (both elliptical e < 1 and hyperbolic e > 1)
 * to White Rabbit heliocentric scene coordinates (Y-up ecliptic: x = xEcl, y = zEcl, z = -yEcl).
 */
export function propagateKeplerToScene(
  a: number,
  e: number,
  iDeg: number,
  omDeg: number,
  wDeg: number,
  maDeg: number,
  epochJd: number,
  targetJd: number,
  out: THREE.Vector3,
  tpJd?: number
): boolean {
  const dt = targetJd - epochJd;
  const inc = iDeg * DEG2RAD;
  const om = omDeg * DEG2RAD;
  const w = wDeg * DEG2RAD;

  let xOrb = 0;
  let yOrb = 0;

  if (e < 0.9999 && a > 0) {
    // Elliptical orbit
    const n = Math.sqrt(GM_SUN_AU3_DAY2 / (a * a * a)); // rad/day
    let M = maDeg * DEG2RAD + n * dt;
    M = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (M > Math.PI) M -= 2 * Math.PI;

    let E = M + e * Math.sin(M);
    for (let iter = 0; iter < 6; iter++) {
      const f = E - e * Math.sin(E) - M;
      const df = 1 - e * Math.cos(E);
      const step = f / Math.max(df, 1e-6);
      E -= step;
      if (Math.abs(step) < 1e-6) break;
    }
    xOrb = a * (Math.cos(E) - e);
    yOrb = a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);
  } else if (e > 1.0001 && a < 0) {
    // Hyperbolic interstellar trajectory (1I/'Oumuamua, 2I/Borisov)
    const absA = -a;
    const n = Math.sqrt(GM_SUN_AU3_DAY2 / (absA * absA * absA));
    const M = tpJd !== undefined ? n * (targetJd - tpJd) : maDeg * DEG2RAD + n * dt;
    if (Math.abs(M) > 1e5) return false;

    let H = Math.asinh(M / e);
    for (let iter = 0; iter < 8; iter++) {
      const sh = Math.sinh(H);
      const ch = Math.cosh(H);
      const f = e * sh - H - M;
      const df = e * ch - 1;
      const step = f / Math.max(Math.abs(df), 1e-6);
      H -= step;
      if (Math.abs(step) < 1e-6) break;
    }
    xOrb = absA * (e - Math.cosh(H));
    yOrb = absA * Math.sqrt(e * e - 1) * Math.sinh(H);
  } else {
    return false;
  }

  // Rotate orbital plane -> J2000 Ecliptic Cartesian (AU)
  const cosO = Math.cos(om);
  const sinO = Math.sin(om);
  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);

  const px = cosO * cosW - sinO * sinW * cosI;
  const py = sinO * cosW + cosO * sinW * cosI;
  const pz = sinW * sinI;

  const qx = -cosO * sinW - sinO * cosW * cosI;
  const qy = -sinO * sinW + cosO * cosW * cosI;
  const qz = cosW * sinI;

  const xEcl = px * xOrb + qx * yOrb;
  const yEcl = py * xOrb + qy * yOrb;
  const zEcl = pz * xOrb + qz * yOrb;

  // White Rabbit scene frame: X = X_ecl, Y = Z_ecl (North), Z = -Y_ecl
  out.set(xEcl * AU_TO_SCENE, zEcl * AU_TO_SCENE, -yEcl * AU_TO_SCENE);
  return Number.isFinite(out.x) && Number.isFinite(out.y) && Number.isFinite(out.z);
}

interface CompactSwarmData {
  count: number;
  a: Float32Array;
  e: Float32Array;
  i: Float32Array;
  om: Float32Array;
  w: Float32Array;
  ma: Float32Array;
  epochJd: Float32Array;
}

export class SmallBodiesController {
  public readonly group: THREE.Group;
  private loaded = false;
  private loading = false;
  private swarmData: CompactSwarmData | null = null;
  private swarmPoints: THREE.Points | null = null;
  private iconicBodies: IconicSmallBody[] = [];
  private iconicMeshes = new Map<string, THREE.Mesh>();
  private iconicGroup: THREE.Group;
  private lastPropagatedJd = Number.NaN;
  private readonly tmpPos = new THREE.Vector3();

  constructor(universeGroup: THREE.Group) {
    this.group = new THREE.Group();
    this.group.name = 'SmallBodiesGroup';
    this.group.visible = config.showSmallBodies;
    universeGroup.add(this.group);

    this.iconicGroup = new THREE.Group();
    this.iconicGroup.name = 'IconicSmallBodiesGroup';
    this.group.add(this.iconicGroup);
  }

  public getIconicBodies(): Array<{ info: IconicSmallBody; mesh: THREE.Mesh }> {
    const out: Array<{ info: IconicSmallBody; mesh: THREE.Mesh }> = [];
    for (const info of this.iconicBodies) {
      const mesh = this.iconicMeshes.get(info.id);
      if (mesh) out.push({ info, mesh });
    }
    return out;
  }

  public setVisible(visible: boolean): void {
    config.showSmallBodies = visible;
    this.group.visible = visible;
    if (visible && !this.loaded && !this.loading) {
      void this.load();
    }
  }

  public async load(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}assets/data/small_bodies.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as SmallBodiesJson;
      this.buildSwarm(json);
      this.buildIconic(json);
      this.loaded = true;
      this.lastPropagatedJd = Number.NaN;
      this.update(config.date);
    } catch (err) {
      console.warn('[SmallBodies] Failed to load small_bodies.json:', err);
    } finally {
      this.loading = false;
    }
  }

  private buildSwarm(json: SmallBodiesJson): void {
    const groups: Array<{ list: SmallBodyTuple[]; color: [number, number, number] }> = [
      { list: json.mainBelt ?? [], color: [0.68, 0.64, 0.56] }, // Stony Main Belt
      { list: json.jupiterTrojans ?? [], color: [0.85, 0.68, 0.42] }, // Warm Amber Trojans
      { list: json.neos ?? [], color: [0.42, 0.86, 0.96] }, // Crisp Cyan NEOs
    ];

    const total = groups.reduce((acc, g) => acc + g.list.length, 0);
    const a = new Float32Array(total);
    const e = new Float32Array(total);
    const inc = new Float32Array(total);
    const om = new Float32Array(total);
    const w = new Float32Array(total);
    const ma = new Float32Array(total);
    const epochJd = new Float32Array(total);

    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);

    let idx = 0;
    for (const g of groups) {
      for (let k = 0; k < g.list.length; k++) {
        const t = g.list[k];
        a[idx] = t[0];
        e[idx] = t[1];
        inc[idx] = t[2];
        om[idx] = t[3];
        w[idx] = t[4];
        ma[idx] = t[5];
        epochJd[idx] = t[6];
        // Subtle brightness modulation from absolute magnitude H
        const hMag = t[7] ?? 14;
        const bright = Math.max(0.45, Math.min(1.15, 1.35 - (hMag - 6) * 0.06));
        colors[idx * 3] = g.color[0] * bright;
        colors[idx * 3 + 1] = g.color[1] * bright;
        colors[idx * 3 + 2] = g.color[2] * bright;
        idx++;
      }
    }

    this.swarmData = { count: total, a, e, i: inc, om, w, ma, epochJd };

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.7,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.swarmPoints = new THREE.Points(geo, mat);
    this.swarmPoints.frustumCulled = false;
    this.group.add(this.swarmPoints);
  }

  private buildIconic(json: SmallBodiesJson): void {
    const entries = Object.entries(json.iconic ?? {});
    const markerGeo = new THREE.SphereGeometry(0.14, 12, 12);

    for (const [id, raw] of entries) {
      const info: IconicSmallBody = { id, ...raw };
      this.iconicBodies.push(info);

      const isComet = info.kind.startsWith('c') || info.orbitClass.toLowerCase().includes('comet');
      const isInterstellar = info.elements.e > 1.0;
      const colorHex = isInterstellar ? 0xff70d9 : isComet ? 0x62e8ff : 0xffc65c;

      const mesh = new THREE.Mesh(
        markerGeo,
        new THREE.MeshBasicMaterial({ color: colorHex })
      );
      mesh.name = `SmallBody_${id}`;
      mesh.userData = { smallBody: info };
      this.iconicGroup.add(mesh);
      this.iconicMeshes.set(id, mesh);

      // Build crisp 3D orbit curve (elliptical loop or hyperbolic pass arc)
      const pts: THREE.Vector3[] = [];
      const el = info.elements;
      if (el.e < 0.9999 && el.a > 0) {
        const periodDays = el.per ?? 365.25 * Math.pow(el.a, 1.5);
        const steps = 160;
        for (let s = 0; s <= steps; s++) {
          const jd = info.epochJd + (s / steps) * periodDays;
          const p = new THREE.Vector3();
          if (propagateKeplerToScene(el.a, el.e, el.i, el.om, el.w, el.ma, info.epochJd, jd, p)) {
            pts.push(p);
          }
        }
      } else if (el.e > 1.0001 && el.a < 0) {
        const tp = el.tp ?? info.epochJd;
        const steps = 140;
        for (let s = -steps / 2; s <= steps / 2; s++) {
          const jd = tp + s * 35; // +- ~6.7 years around perihelion
          const p = new THREE.Vector3();
          if (propagateKeplerToScene(el.a, el.e, el.i, el.om, el.w, el.ma, info.epochJd, jd, p, tp)) {
            pts.push(p);
          }
        }
      }

      if (pts.length > 2) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const lineMat = new THREE.LineBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: isInterstellar ? 0.55 : 0.32,
          depthWrite: false,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        line.frustumCulled = false;
        this.iconicGroup.add(line);
      }
    }
  }

  public update(date: Date): void {
    if (!this.group.visible) return;
    if (!this.loaded) {
      if (!this.loading) void this.load();
      return;
    }

    const jd = dateToJulianDate(date);
    // Throttle swarm re-propagation to > 0.05 days (~72 min) so 1x real-time is 0 ms/frame!
    if (Number.isFinite(this.lastPropagatedJd) && Math.abs(jd - this.lastPropagatedJd) < 0.05) {
      return;
    }
    this.lastPropagatedJd = jd;

    if (this.swarmData && this.swarmPoints) {
      const sd = this.swarmData;
      const posAttr = this.swarmPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < sd.count; i++) {
        if (
          propagateKeplerToScene(
            sd.a[i],
            sd.e[i],
            sd.i[i],
            sd.om[i],
            sd.w[i],
            sd.ma[i],
            sd.epochJd[i],
            jd,
            this.tmpPos
          )
        ) {
          arr[i * 3] = this.tmpPos.x;
          arr[i * 3 + 1] = this.tmpPos.y;
          arr[i * 3 + 2] = this.tmpPos.z;
        }
      }
      posAttr.needsUpdate = true;
    }

    for (const info of this.iconicBodies) {
      const mesh = this.iconicMeshes.get(info.id);
      if (!mesh) continue;
      const el = info.elements;
      if (
        propagateKeplerToScene(
          el.a,
          el.e,
          el.i,
          el.om,
          el.w,
          el.ma,
          info.epochJd,
          jd,
          this.tmpPos,
          el.tp
        )
      ) {
        mesh.position.copy(this.tmpPos);
      }
    }
  }
}
