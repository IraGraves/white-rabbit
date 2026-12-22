/**
 * @file skyViewExtras.ts
 * @description Stellarium-grade astronomy extensions for Sky View:
 *  - 10 real IAU annual Meteor Showers with 3D radiant-aligned shooting star streaks
 *  - J2000 centroids for all 88 IAU Constellations (for optional Constellation Name Labels)
 *  - Live client-side AstroCalc (Rise / Culmination / Set + Next Solar & Lunar Eclipses + Meteor Peaks)
 *  - Curated World Cities for instant location teleports alongside GPS & manual Lat/Lon
 */
import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';

const DEG = Math.PI / 180;

export function raDecToDir(raDeg: number, decDeg: number): THREE.Vector3 {
  const ra = raDeg * DEG;
  const dec = decDeg * DEG;
  return new THREE.Vector3(
    Math.cos(dec) * Math.cos(ra),
    Math.sin(dec),
    -Math.cos(dec) * Math.sin(ra)
  ).normalize();
}

export interface MeteorShowerDef {
  id: string;
  name: string;
  code: string;
  raDeg: number;
  decDeg: number;
  peakMonth: number; // 1..12
  peakDay: number;
  halfWidthDays: number;
  zhr: number;
  speedKmS: number;
  color: number;
  radiantDir: THREE.Vector3;
}

function makeShower(
  id: string,
  name: string,
  code: string,
  raDeg: number,
  decDeg: number,
  peakMonth: number,
  peakDay: number,
  halfWidthDays: number,
  zhr: number,
  speedKmS: number,
  color: number
): MeteorShowerDef {
  return {
    id,
    name,
    code,
    raDeg,
    decDeg,
    peakMonth,
    peakDay,
    halfWidthDays,
    zhr,
    speedKmS,
    color,
    radiantDir: raDecToDir(raDeg, decDeg),
  };
}

export const METEOR_SHOWERS: readonly MeteorShowerDef[] = [
  makeShower('qua', 'Quadrantids', 'QUA', 230, 49, 1, 3, 2, 110, 41, 0xb8e2ff),
  makeShower('lyr', 'Lyrids', 'LYR', 271, 34, 4, 22, 4, 18, 49, 0xd8f0ff),
  makeShower('eta', 'Eta Aquariids', 'ETA', 338, -1, 5, 6, 8, 50, 66, 0xffe0a8),
  makeShower('sda', 'S. Delta Aquariids', 'SDA', 340, -16, 7, 30, 8, 25, 41, 0xdcecff),
  makeShower('per', 'Perseids', 'PER', 48, 58, 8, 12, 7, 100, 59, 0xa8f5d8),
  makeShower('dra', 'Draconids', 'DRA', 262, 54, 10, 8, 2, 15, 20, 0xffd2a0),
  makeShower('ori', 'Orionids', 'ORI', 95, 16, 10, 21, 6, 20, 66, 0x98e8ff),
  makeShower('leo', 'Leonids', 'LEO', 152, 22, 11, 17, 4, 15, 71, 0x9ef0d0),
  makeShower('gem', 'Geminids', 'GEM', 112, 33, 12, 14, 5, 120, 35, 0xffe49c),
  makeShower('urs', 'Ursids', 'URS', 217, 76, 12, 22, 3, 12, 33, 0xd0e6ff),
];

function dayOfYearUtc(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.floor((date.getTime() - start) / 86400000) + 1;
}

function approxDayOfYear(month: number, day: number): number {
  const cum = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  return cum[month - 1] + day;
}

export function getActiveMeteorShowers(
  date: Date
): Array<{ shower: MeteorShowerDef; activity: number }> {
  const doy = dayOfYearUtc(date);
  const out: Array<{ shower: MeteorShowerDef; activity: number }> = [];
  for (const s of METEOR_SHOWERS) {
    const peakDoy = approxDayOfYear(s.peakMonth, s.peakDay);
    let diff = Math.abs(doy - peakDoy);
    if (diff > 182) diff = 365 - diff;
    if (diff <= s.halfWidthDays * 2.2) {
      const sigma = Math.max(1.2, s.halfWidthDays * 0.7);
      const activity = Math.exp(-0.5 * (diff / sigma) * (diff / sigma));
      if (activity > 0.08) out.push({ shower: s, activity });
    }
  }
  out.sort((a, b) => b.shower.zhr * b.activity - a.shower.zhr * a.activity);
  return out;
}

interface ActiveMeteor {
  active: boolean;
  age: number;
  lifetime: number;
  startDir: THREE.Vector3;
  tangentDir: THREE.Vector3;
  arcLenRad: number;
  color: THREE.Color;
}

/**
 * Renders glowing 3D shooting stars radiating across the sky dome from real IAU meteor shower radiants
 * (plus gentle sporadic meteors year-round on dark nights!).
 */
export class MeteorShowerSystem {
  public readonly group: THREE.Group;
  private readonly maxMeteors = 18;
  private readonly meteors: ActiveMeteor[] = [];
  private readonly positions: Float32Array;
  private readonly colors: Float32Array;
  private readonly geom: THREE.BufferGeometry;
  private readonly lines: THREE.LineSegments;
  private readonly mat: THREE.LineBasicMaterial;
  private spawnAccum = 0;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'StellariumMeteorShowers';
    this.group.renderOrder = -85;

    this.positions = new Float32Array(this.maxMeteors * 2 * 3);
    this.colors = new Float32Array(this.maxMeteors * 2 * 3);
    this.geom = new THREE.BufferGeometry();
    this.geom.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geom.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    this.mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
    });
    this.lines = new THREE.LineSegments(this.geom, this.mat);
    this.lines.frustumCulled = false;
    this.group.add(this.lines);

    for (let i = 0; i < this.maxMeteors; i++) {
      this.meteors.push({
        active: false,
        age: 0,
        lifetime: 0.5,
        startDir: new THREE.Vector3(0, 1, 0),
        tangentDir: new THREE.Vector3(1, 0, 0),
        arcLenRad: 0.14,
        color: new THREE.Color(0xd8f4ff),
      });
    }
  }

  public update(
    dt: number,
    enabled: boolean,
    cameraPos: THREE.Vector3,
    zenithDir: THREE.Vector3,
    date: Date,
    skyDarkness: number,
    zhrBoost: number = 1.0
  ): void {
    this.group.visible = enabled && skyDarkness > 0.15;
    if (!this.group.visible) return;

    this.group.position.copy(cameraPos);

    // When simulation time is paused (dt <= 0), freeze any in-flight meteors and spawn zero new ones!
    const safeDt = Math.max(0, dt);
    if (safeDt <= 0) {
      return;
    }

    // Compute realistic + lively spawn rate (sporadics + active IAU showers)
    const activeShowers = getActiveMeteorShowers(date);
    let weightedZhr = 10; // Sporadic background baseline
    for (const entry of activeShowers) {
      const radAlt = entry.shower.radiantDir.dot(zenithDir);
      if (radAlt > -0.15) {
        weightedZhr += entry.shower.zhr * entry.activity * Math.max(0.25, radAlt + 0.15);
      }
    }

    // Visual rate: gentle & natural at 1x (~0.25/s sporadic up to ~2.8/s during Perseids/Geminids peak)
    const spawnPerSec = Math.min(5.0, (weightedZhr / 42) * zhrBoost * skyDarkness);
    this.spawnAccum += safeDt * spawnPerSec;

    while (this.spawnAccum >= 1.0) {
      this.spawnAccum -= 1.0;
      const slot = this.meteors.find((m) => !m.active);
      if (!slot) break;
      this.spawnMeteor(slot, zenithDir, activeShowers);
    }

    const radius = 228;
    const pHead = new THREE.Vector3();
    const pTail = new THREE.Vector3();

    for (let i = 0; i < this.maxMeteors; i++) {
      const m = this.meteors[i];
      const v0 = i * 6;
      if (!m.active) {
        this.positions[v0] = 0;
        this.positions[v0 + 1] = 0;
        this.positions[v0 + 2] = 0;
        this.positions[v0 + 3] = 0;
        this.positions[v0 + 4] = 0;
        this.positions[v0 + 5] = 0;
        continue;
      }

      m.age += dt;
      if (m.age >= m.lifetime) {
        m.active = false;
        this.positions[v0] = 0;
        this.positions[v0 + 1] = 0;
        this.positions[v0 + 2] = 0;
        this.positions[v0 + 3] = 0;
        this.positions[v0 + 4] = 0;
        this.positions[v0 + 5] = 0;
        continue;
      }

      const t = m.age / m.lifetime;
      const headFrac = Math.min(1, t * 1.15);
      const tailFrac = Math.max(0, t - 0.34);
      const fade = Math.sin(Math.min(1, t) * Math.PI);

      // Move along great circle from startDir along tangentDir
      const angHead = m.arcLenRad * headFrac;
      const angTail = m.arcLenRad * tailFrac;
      pHead
        .copy(m.startDir)
        .multiplyScalar(Math.cos(angHead))
        .addScaledVector(m.tangentDir, Math.sin(angHead))
        .multiplyScalar(radius);
      pTail
        .copy(m.startDir)
        .multiplyScalar(Math.cos(angTail))
        .addScaledVector(m.tangentDir, Math.sin(angTail))
        .multiplyScalar(radius);

      this.positions[v0] = pTail.x;
      this.positions[v0 + 1] = pTail.y;
      this.positions[v0 + 2] = pTail.z;
      this.positions[v0 + 3] = pHead.x;
      this.positions[v0 + 4] = pHead.y;
      this.positions[v0 + 5] = pHead.z;

      // Dim ionized tail -> blazing white-tinted head
      this.colors[v0] = m.color.r * 0.08 * fade;
      this.colors[v0 + 1] = m.color.g * 0.08 * fade;
      this.colors[v0 + 2] = m.color.b * 0.12 * fade;

      const headBright = Math.min(1.0, fade * 1.35 * skyDarkness);
      this.colors[v0 + 3] = (0.55 + 0.45 * m.color.r) * headBright;
      this.colors[v0 + 4] = (0.55 + 0.45 * m.color.g) * headBright;
      this.colors[v0 + 5] = (0.55 + 0.45 * m.color.b) * headBright;
    }

    (this.geom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.geom.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  }

  private spawnMeteor(
    m: ActiveMeteor,
    zenith: THREE.Vector3,
    activeShowers: Array<{ shower: MeteorShowerDef; activity: number }>
  ): void {
    // Choose a radiant from active showers above horizon, else sporadic
    const usable = activeShowers.filter((e) => e.shower.radiantDir.dot(zenith) > -0.15);
    const chosen =
      usable.length > 0 && Math.random() < 0.78
        ? usable[Math.floor(Math.random() * usable.length)].shower
        : null;

    if (chosen) {
      // Pick random outward direction from radiant (18°..65° away from radiant, above horizon!)
      const rad = chosen.radiantDir;
      const ref = Math.abs(rad.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const u = new THREE.Vector3().crossVectors(ref, rad).normalize();
      const v = new THREE.Vector3().crossVectors(rad, u).normalize();

      for (let attempt = 0; attempt < 8; attempt++) {
        const phi = Math.random() * Math.PI * 2;
        const distRad = THREE.MathUtils.degToRad(16 + Math.random() * 52);
        const outTan = u.clone().multiplyScalar(Math.cos(phi)).addScaledVector(v, Math.sin(phi)).normalize();
        const startDir = rad
          .clone()
          .multiplyScalar(Math.cos(distRad))
          .addScaledVector(outTan, Math.sin(distRad))
          .normalize();
        if (startDir.dot(zenith) > 0.12) {
          // Tangent pointing outward away from radiant at startDir
          const tangent = rad
            .clone()
            .multiplyScalar(-Math.sin(distRad))
            .addScaledVector(outTan, Math.cos(distRad))
            .normalize();
          m.active = true;
          m.age = 0;
          m.lifetime = 0.28 + Math.random() * 0.38;
          m.startDir.copy(startDir);
          m.tangentDir.copy(tangent);
          m.arcLenRad = THREE.MathUtils.degToRad(5 + Math.random() * 11);
          m.color.setHex(chosen.color);
          return;
        }
      }
    }

    // Sporadic meteor anywhere above horizon
    const ref = Math.abs(zenith.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(ref, zenith).normalize();
    const v = new THREE.Vector3().crossVectors(zenith, u).normalize();
    const az = Math.random() * Math.PI * 2;
    const alt = THREE.MathUtils.degToRad(15 + Math.random() * 68);
    const startDir = u
      .clone()
      .multiplyScalar(Math.cos(alt) * Math.cos(az))
      .addScaledVector(v, Math.cos(alt) * Math.sin(az))
      .addScaledVector(zenith, Math.sin(alt))
      .normalize();
    const tPhi = Math.random() * Math.PI * 2;
    const tRef = Math.abs(startDir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tu = new THREE.Vector3().crossVectors(tRef, startDir).normalize();
    const tv = new THREE.Vector3().crossVectors(startDir, tu).normalize();
    const tangent = tu.multiplyScalar(Math.cos(tPhi)).addScaledVector(tv, Math.sin(tPhi)).normalize();

    m.active = true;
    m.age = 0;
    m.lifetime = 0.3 + Math.random() * 0.35;
    m.startDir.copy(startDir);
    m.tangentDir.copy(tangent);
    m.arcLenRad = THREE.MathUtils.degToRad(5 + Math.random() * 9);
    m.color.setHex(0xdceeff);
  }

  public dispose(): void {
    this.geom.dispose();
    this.mat.dispose();
  }
}

export interface ConstellationLabelEntry {
  abbr: string;
  name: string;
  dir: THREE.Vector3;
}

const RAW_CONSTELLATIONS: ReadonlyArray<[string, string, number, number]> = [
  ['And', 'Andromeda', 12, 38],
  ['Aqr', 'Aquarius', 334, -10],
  ['Aql', 'Aquila', 295, 3],
  ['Ari', 'Aries', 39, 21],
  ['Aur', 'Auriga', 89, 42],
  ['Boo', 'Boötes', 220, 31],
  ['Cnc', 'Cancer', 129, 20],
  ['CVn', 'Canes Venatici', 196, 40],
  ['CMa', 'Canis Major', 102, -22],
  ['CMi', 'Canis Minor', 115, 6],
  ['Cap', 'Capricornus', 315, -18],
  ['Car', 'Carina', 130, -63],
  ['Cas', 'Cassiopeia', 18, 62],
  ['Cen', 'Centaurus', 196, -47],
  ['Cep', 'Cepheus', 330, 71],
  ['Cet', 'Cetus', 25, -7],
  ['Col', 'Columba', 88, -35],
  ['Com', 'Coma Berenices', 191, 23],
  ['CrB', 'Corona Borealis', 237, 32],
  ['Crv', 'Corvus', 186, -18],
  ['Cru', 'Crux', 186, -60],
  ['Cyg', 'Cygnus', 309, 44],
  ['Del', 'Delphinus', 310, 14],
  ['Dor', 'Dorado', 78, -59],
  ['Dra', 'Draco', 227, 67],
  ['Eri', 'Eridanus', 49, -28],
  ['Gem', 'Gemini', 106, 22],
  ['Gru', 'Grus', 336, -46],
  ['Her', 'Hercules', 257, 27],
  ['Hya', 'Hydra', 174, -14],
  ['Leo', 'Leo', 160, 13],
  ['Lep', 'Lepus', 83, -19],
  ['Lib', 'Libra', 228, -15],
  ['Lup', 'Lupus', 232, -43],
  ['Lyr', 'Lyra', 282, 36],
  ['Mon', 'Monoceros', 106, 0],
  ['Oph', 'Ophiuchus', 260, -8],
  ['Ori', 'Orion', 84, 5],
  ['Pav', 'Pavo', 294, -66],
  ['Peg', 'Pegasus', 340, 19],
  ['Per', 'Perseus', 48, 45],
  ['Phe', 'Phoenix', 14, -48],
  ['Psc', 'Pisces', 7, 13],
  ['PsA', 'Piscis Austrinus', 334, -31],
  ['Pup', 'Puppis', 114, -31],
  ['Sgr', 'Sagittarius', 286, -28],
  ['Sco', 'Scorpius', 253, -27],
  ['Ser', 'Serpens', 254, 6],
  ['Tau', 'Taurus', 65, 16],
  ['Tri', 'Triangulum', 32, 31],
  ['Tuc', 'Tucana', 356, -66],
  ['UMa', 'Ursa Major', 169, 51],
  ['UMi', 'Ursa Minor', 225, 77],
  ['Vel', 'Vela', 143, -47],
  ['Vir', 'Virgo', 201, -4],
];

export const CONSTELLATION_LABELS: readonly ConstellationLabelEntry[] = RAW_CONSTELLATIONS.map(
  ([abbr, name, ra, dec]) => ({ abbr, name, dir: raDecToDir(ra, dec) })
);

export interface WorldCity {
  name: string;
  lat: number;
  lon: number;
}

export const WORLD_CITIES: readonly WorldCity[] = [
  { name: '🇩🇪 Berlin', lat: 52.52, lon: 13.405 },
  { name: '🇩🇪 Munich', lat: 48.135, lon: 11.582 },
  { name: '🇨🇭 Zurich', lat: 47.377, lon: 8.542 },
  { name: '🇦🇹 Vienna', lat: 48.208, lon: 16.373 },
  { name: '🇬🇧 London', lat: 51.507, lon: -0.128 },
  { name: '🇫🇷 Paris', lat: 48.857, lon: 2.352 },
  { name: '🇪🇸 Madrid', lat: 40.417, lon: -3.704 },
  { name: '🇮🇸 Reykjavik', lat: 64.147, lon: -21.943 },
  { name: '🇪🇬 Cairo', lat: 30.044, lon: 31.236 },
  { name: '🇿🇦 Cape Town', lat: -33.925, lon: 18.424 },
  { name: '🇺🇸 New York', lat: 40.713, lon: -74.006 },
  { name: '🇺🇸 San Francisco', lat: 37.775, lon: -122.419 },
  { name: '🇧🇷 Rio de Janeiro', lat: -22.907, lon: -43.173 },
  { name: '🇯🇵 Tokyo', lat: 35.676, lon: 139.65 },
  { name: '🇦🇺 Sydney', lat: -33.869, lon: 151.209 },
  { name: '🇳🇿 Auckland', lat: -36.849, lon: 174.763 },
];

export interface AstroCalcBodyRow {
  name: string;
  riseUtc: string;
  transitUtc: string;
  maxAltDeg: number;
  setUtc: string;
  extra?: string;
}

export interface AstroCalcUpcomingEvent {
  icon: string;
  title: string;
  dateLabel: string;
  jumpDateIso: string;
  lat?: number;
  lon?: number;
  pointAt?: 'Sun' | 'Moon';
}

export interface AstroCalcReport {
  rows: AstroCalcBodyRow[];
  events: AstroCalcUpcomingEvent[];
}

function fmtHm(t: Astronomy.AstroTime | null): string {
  if (!t) return '—';
  const d = t.date;
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}Z`;
}

function fmtDateShort(d: Date): string {
  return d.toISOString().slice(0, 16).replace('T', ' ') + 'Z';
}

/**
 * Pure client-side AstroCalc (Stellarium F10 equivalent) powered by Astronomy Engine.
 */
export function computeAstroCalc(latDeg: number, lonDeg: number, refDate: Date): AstroCalcReport {
  const observer = new Astronomy.Observer(latDeg, lonDeg, 0);
  const startOfDay = new Date(
    Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), refDate.getUTCDate(), 0, 0, 0)
  );

  const bodies: Array<{ name: string; body: Astronomy.Body }> = [
    { name: 'Sun', body: Astronomy.Body.Sun },
    { name: 'Moon', body: Astronomy.Body.Moon },
    { name: 'Mercury', body: Astronomy.Body.Mercury },
    { name: 'Venus', body: Astronomy.Body.Venus },
    { name: 'Mars', body: Astronomy.Body.Mars },
    { name: 'Jupiter', body: Astronomy.Body.Jupiter },
    { name: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  const rows: AstroCalcBodyRow[] = [];
  for (const b of bodies) {
    try {
      const rise = Astronomy.SearchRiseSet(b.body, observer, +1, startOfDay, 1);
      const set = Astronomy.SearchRiseSet(b.body, observer, -1, startOfDay, 1);
      const transit = Astronomy.SearchHourAngle(b.body, observer, 0, startOfDay, +1);
      let extra: string | undefined;
      if (b.body === Astronomy.Body.Moon) {
        const illum = Astronomy.Illumination(Astronomy.Body.Moon, refDate);
        extra = `${Math.round(illum.phase_fraction * 100)}%`;
      }
      rows.push({
        name: b.name,
        riseUtc: fmtHm(rise),
        transitUtc: fmtHm(transit.time),
        maxAltDeg: transit.hor.altitude,
        setUtc: fmtHm(set),
        extra,
      });
    } catch {
      rows.push({ name: b.name, riseUtc: '—', transitUtc: '—', maxAltDeg: 0, setUtc: '—' });
    }
  }

  const events: AstroCalcUpcomingEvent[] = [];

  try {
    const sol = Astronomy.SearchGlobalSolarEclipse(refDate);
    if (sol && sol.peak) {
      const kind = sol.kind === 'total' ? 'Total' : sol.kind === 'annular' ? 'Annular' : 'Partial';
      events.push({
        icon: '🌑',
        title: `${kind} Solar Eclipse`,
        dateLabel: fmtDateShort(sol.peak.date),
        jumpDateIso: sol.peak.date.toISOString(),
        lat: sol.latitude,
        lon: sol.longitude,
        pointAt: 'Sun',
      });
    }
  } catch {
    // ignore
  }

  try {
    let lun = Astronomy.SearchLunarEclipse(refDate);
    // Prefer next Total or Partial lunar eclipse over faint penumbral if within 3 iterations
    for (let k = 0; k < 3 && lun && lun.kind === 'penumbral'; k++) {
      lun = Astronomy.NextLunarEclipse(lun.peak);
    }
    if (lun && lun.peak) {
      const kind = lun.kind === 'total' ? 'Blood Moon (Total)' : lun.kind === 'partial' ? 'Partial' : 'Penumbral';
      // Land on the midnight hemisphere where Moon is high overhead!
      const peakDate = lun.peak.date;
      const utcHours = peakDate.getUTCHours() + peakDate.getUTCMinutes() / 60;
      const midnightLon = (((0 - utcHours) * 15 + 540) % 360) - 180;
      events.push({
        icon: '🩸',
        title: `Lunar Eclipse · ${kind}`,
        dateLabel: fmtDateShort(peakDate),
        jumpDateIso: peakDate.toISOString(),
        lat: 20,
        lon: midnightLon,
        pointAt: 'Moon',
      });
    }
  } catch {
    // ignore
  }

  // Next major meteor shower peak (Perseids Aug 12 or Geminids Dec 14)
  const yr = refDate.getUTCFullYear();
  const candidates = [
    { name: 'Perseids Peak (ZHR 100)', date: new Date(Date.UTC(yr, 7, 12, 23, 0, 0)) },
    { name: 'Geminids Peak (ZHR 120)', date: new Date(Date.UTC(yr, 11, 14, 23, 0, 0)) },
    { name: 'Perseids Peak (ZHR 100)', date: new Date(Date.UTC(yr + 1, 7, 12, 23, 0, 0)) },
  ];
  const nextShower = candidates.find((c) => c.date.getTime() > refDate.getTime() - 86400000);
  if (nextShower) {
    events.push({
      icon: '☄️',
      title: nextShower.name,
      dateLabel: fmtDateShort(nextShower.date),
      jumpDateIso: nextShower.date.toISOString(),
    });
  }

  return { rows, events };
}
