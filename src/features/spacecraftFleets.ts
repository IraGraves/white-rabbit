/**
 * @file spacecraftFleets.ts
 * @description Unified On-Demand Spacecraft, Telescope, Lunar/Mars Orbiter Fleet,
 * Surface Lander, Launchpad, and NASA Deep Space Network (DSN) controller.
 *
 * - Reads live NORAD TLEs, Lagrange halo orbits (L1/L2), planetary orbiters, and
 *   surface landmarks from `public/assets/spacecraft_ephemeris.json` +
 *   `public/assets/data/orbital_fleets.json`.
 * - Renders lightweight beacon markers + orbit paths when near a parent body (0 startup GLB cost).
 * - Lazily loads the exact Draco-compressed `.glb` 3D model on demand when focused or approached,
 *   automatically engaging 1:1 Realistic Scale via `autoScale.ts`.
 */
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AU_TO_SCENE, config } from '../config';
import type { CelestialBodyData, FocusableObject, OriginAwareControls, PlanetWrapper } from '../types';
import { parseTle, propagateTleInEarthRadii, type ParsedTle } from './earthConstellations';
import { focusOnObject, getFocusedObject } from './focusMode';
import { latLonToPlanetLocalUnit } from './planetaryNomenclature';

const KM_TO_SCENE = AU_TO_SCENE / 149597870.7;
const DEG2RAD = Math.PI / 180;

const BODY_MEAN_RADIUS_KM: Record<string, number> = {
  Earth: 6371.0,
  Moon: 1737.4,
  Mars: 3389.5,
  Mercury: 2439.7,
  Venus: 6051.8,
  Jupiter: 69911.0,
};

export type FleetCategory = 'telescope' | 'station' | 'orbiter' | 'lander' | 'launchpad' | 'dsn';

export interface FleetObjectEntry {
  id: string;
  name: string;
  category: FleetCategory;
  parentBody: string;
  agency?: string;
  summary: string;
  modelFile?: string;
  realSizeMeters: number;
  mesh: THREE.Mesh; // Root anchor (focusable!)
  modelLoaded: boolean;
  modelLoading: boolean;
  requiresRealScale: boolean;
  // Propagation recipe
  tle?: ParsedTle;
  lagrange?: {
    point: 'L1' | 'L2';
    haloSemiAxesKm: [number, number, number];
    periodDays: number;
    sunShieldFacesSun?: boolean;
  };
  kepler?: {
    semiMajorAxisKm: number;
    eccentricity: number;
    inclinationDeg: number;
    raanDeg: number;
    argPeriDeg: number;
    periodMinutes: number;
    phaseOffsetRad: number;
  };
  surface?: {
    latDeg: number;
    lonDeg: number;
  };
  orbitLine?: THREE.LineLoop;
}

interface SpacecraftEphemerisJson {
  tles?: Record<string, { noradId: number; name: string; line1: string; line2: string }>;
  lagrangeOrbits?: Record<
    string,
    {
      point: 'L1' | 'L2';
      haloSemiAxesKm: [number, number, number];
      periodDays: number;
      sunShieldFacesSun?: boolean;
      realSizeMeters?: number;
    }
  >;
  planetaryOrbiters?: Record<
    string,
    {
      parentBody: string;
      semiMajorAxisKm: number;
      eccentricity: number;
      inclinationDeg: number;
      periodMinutes: number;
      realSizeMeters?: number;
    }
  >;
  surfaceLandmarks?: Record<
    string,
    {
      name: string;
      parentBody: string;
      latDeg: number;
      lonDeg: number;
      model?: string;
      realSizeMeters?: number;
    }
  >;
}

interface OrbitalFleetsJson {
  moonOrbiters?: Array<{
    id: string;
    name: string;
    agency?: string;
    model?: string;
    semiMajorAxisKm: number;
    eccentricity: number;
    inclinationDeg: number;
    raanDeg?: number;
    argPeriDeg?: number;
    periodMinutes: number;
    realSizeMeters?: number;
    summary?: string;
  }>;
  marsOrbiters?: Array<{
    id: string;
    name: string;
    agency?: string;
    model?: string;
    semiMajorAxisKm: number;
    eccentricity: number;
    inclinationDeg: number;
    raanDeg?: number;
    argPeriDeg?: number;
    periodMinutes: number;
    realSizeMeters?: number;
    summary?: string;
  }>;
  launchSites?: Array<{ id: string; name: string; country: string; latDeg: number; lonDeg: number }>;
  dsnStations?: Array<{ id: string; name: string; country: string; latDeg: number; lonDeg: number }>;
}

const KNOWN_MODELS: Record<string, { file: string; name: string; summary: string; cat: FleetCategory; sizeM: number }> = {
  iss: {
    file: 'iss.glb',
    name: 'International Space Station (ISS)',
    summary: 'Crewed modular research laboratory orbiting Earth at ~420 km altitude (real NORAD TLE).',
    cat: 'station',
    sizeM: 109,
  },
  hubble: {
    file: 'hubble.glb',
    name: 'Hubble Space Telescope',
    summary: '2.4 m optical/UV space observatory in 535 km Low Earth Orbit since 1990 (real NORAD TLE).',
    cat: 'telescope',
    sizeM: 13.2,
  },
  tiangong: {
    file: 'iss.glb',
    name: 'Tiangong Space Station (CSS)',
    summary: 'Chinese modular space station orbiting Earth at ~390 km altitude (real NORAD TLE).',
    cat: 'station',
    sizeM: 55,
  },
  chandra: {
    file: 'chandra.glb',
    name: 'Chandra X-ray Observatory',
    summary: 'High-energy X-ray telescope in a highly elliptical 64-hour Earth orbit (real NORAD TLE).',
    cat: 'telescope',
    sizeM: 13.8,
  },
  jwst: {
    file: 'jwst.glb',
    name: 'James Webb Space Telescope (JWST)',
    summary: '6.5 m infrared observatory orbiting the Sun-Earth L2 point 1.5 million km beyond Earth.',
    cat: 'telescope',
    sizeM: 21.2,
  },
  soho: {
    file: 'soho.glb',
    name: 'SOHO Solar Observatory',
    summary: 'ESA/NASA solar telescope stationed in a halo orbit around the Sun-Earth L1 point.',
    cat: 'telescope',
    sizeM: 4.3,
  },
  dscovr: {
    file: 'dscovr.glb',
    name: 'DSCOVR (Deep Space Climate Observatory)',
    summary: 'Space weather & Earth EPIC full-disc observatory orbiting Sun-Earth L1.',
    cat: 'telescope',
    sizeM: 2.3,
  },
  tess: {
    file: 'tess.glb',
    name: 'TESS Exoplanet Hunter',
    summary: 'Transiting Exoplanet Survey Satellite in a 2:1 lunar-resonant Earth orbit.',
    cat: 'telescope',
    sizeM: 3.7,
  },
  messenger: {
    file: 'messenger.glb',
    name: 'MESSENGER (Mercury Orbiter)',
    summary: 'First spacecraft to orbit Mercury (2011–2015), mapping its entire surface & magnetic field.',
    cat: 'orbiter',
    sizeM: 3.0,
  },
  magellan: {
    file: 'magellan.glb',
    name: 'Magellan (Venus Radar Mapper)',
    summary: 'NASA SAR radar orbiter that mapped 98% of Venus through its thick sulfuric-acid clouds.',
    cat: 'orbiter',
    sizeM: 6.4,
  },
};

let activeFleetController: SpacecraftFleetsController | null = null;

export function getSpacecraftFleetEntries(): FleetObjectEntry[] {
  return activeFleetController?.getEntries() ?? [];
}

export function focusSpacecraftFleetEntry(
  entry: FleetObjectEntry,
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  activeFleetController?.focusEntry(entry, camera, controls);
}

export class SpacecraftFleetsController {
  public readonly group: THREE.Group;
  private planets: PlanetWrapper[];
  private sun: THREE.Mesh;
  private entries: FleetObjectEntry[] = [];
  private bodyLookup = new Map<string, { mesh: THREE.Mesh; radius: number }>();
  private gltfLoader: GLTFLoader;
  private loaded = false;
  private loading = false;
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpVec2 = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();

  constructor(universeGroup: THREE.Group, planets: PlanetWrapper[], sun: THREE.Mesh) {
    this.planets = planets;
    this.sun = sun;
    activeFleetController = this;

    this.group = new THREE.Group();
    this.group.name = 'SpacecraftFleetsGroup';
    this.group.visible = config.showSpacecraftFleets;
    universeGroup.add(this.group);

    this.gltfLoader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath(`${import.meta.env.BASE_URL}draco/`);
    this.gltfLoader.setDRACOLoader(draco);

    this.rebuildBodyLookup();
    void this.loadCatalogs();
  }

  private rebuildBodyLookup(): void {
    this.bodyLookup.clear();
    for (const p of this.planets) {
      this.bodyLookup.set(p.data.name, { mesh: p.mesh, radius: p.data.radius || 1 });
      for (const m of p.moons ?? []) {
        this.bodyLookup.set(m.data.name, { mesh: m.mesh, radius: m.data.radius || 0.27 });
      }
    }
  }

  public getEntries(): FleetObjectEntry[] {
    return this.entries;
  }

  public setVisible(visible: boolean): void {
    config.showSpacecraftFleets = visible;
    this.group.visible = visible;
  }

  public async loadCatalogs(): Promise<void> {
    if (this.loaded || this.loading) return;
    this.loading = true;
    try {
      const [ephRes, fleetRes] = await Promise.all([
        fetch(`${import.meta.env.BASE_URL}assets/spacecraft_ephemeris.json`),
        fetch(`${import.meta.env.BASE_URL}assets/data/orbital_fleets.json`),
      ]);
      const eph = ephRes.ok ? ((await ephRes.json()) as SpacecraftEphemerisJson) : {};
      const fleets = fleetRes.ok ? ((await fleetRes.json()) as OrbitalFleetsJson) : {};

      const seenIds = new Set<string>();
      const beaconGeo = new THREE.OctahedronGeometry(1, 0);

      const addEntry = (spec: Omit<FleetObjectEntry, 'mesh' | 'modelLoaded' | 'modelLoading'>) => {
        if (seenIds.has(spec.id)) return;
        seenIds.add(spec.id);

        const col =
          spec.category === 'station'
            ? 0x66f2ff
            : spec.category === 'telescope'
              ? 0xffd666
              : spec.category === 'lander'
                ? 0xff8a5c
                : spec.category === 'dsn'
                  ? 0x6ef29e
                  : spec.category === 'launchpad'
                    ? 0xc49bff
                    : 0x9bd2ff;

        const mesh = new THREE.Mesh(
          beaconGeo,
          new THREE.MeshBasicMaterial({ color: col })
        );
        mesh.name = `Fleet_${spec.id}`;
        const entry: FleetObjectEntry = {
          ...spec,
          mesh,
          modelLoaded: false,
          modelLoading: false,
        };
        mesh.userData = { fleetEntry: entry };
        this.group.add(mesh);
        this.entries.push(entry);
      };

      // 1. Live Earth TLEs (ISS, Hubble, Tiangong, Chandra)
      for (const [id, raw] of Object.entries(eph.tles ?? {})) {
        const tle = parseTle(raw.name, raw.line1, raw.line2, 'tle');
        if (!tle) continue;
        const meta = KNOWN_MODELS[id];
        addEntry({
          id,
          name: meta?.name ?? raw.name,
          category: meta?.cat ?? 'station',
          parentBody: 'Earth',
          summary: meta?.summary ?? `Live Earth-orbiting spacecraft (NORAD ${raw.noradId}).`,
          modelFile: meta?.file,
          realSizeMeters: meta?.sizeM ?? 15,
          requiresRealScale: true,
          tle,
        });
      }

      // 2. Sun-Earth Lagrange Halo Observatories (JWST, SOHO, DSCOVR)
      for (const [id, raw] of Object.entries(eph.lagrangeOrbits ?? {})) {
        const meta = KNOWN_MODELS[id];
        addEntry({
          id,
          name: meta?.name ?? id.toUpperCase(),
          category: 'telescope',
          parentBody: 'Earth',
          summary: meta?.summary ?? `Space observatory at Sun-Earth ${raw.point}.`,
          modelFile: meta?.file,
          realSizeMeters: raw.realSizeMeters ?? meta?.sizeM ?? 10,
          requiresRealScale: true,
          lagrange: {
            point: raw.point,
            haloSemiAxesKm: raw.haloSemiAxesKm,
            periodDays: raw.periodDays,
            sunShieldFacesSun: raw.sunShieldFacesSun,
          },
        });
      }

      // 3. Lunar & Mars Orbiter Fleets (from orbital_fleets.json)
      let phaseIdx = 0;
      for (const orb of fleets.moonOrbiters ?? []) {
        addEntry({
          id: orb.id,
          name: orb.name,
          category: 'orbiter',
          parentBody: 'Moon',
          agency: orb.agency,
          summary: orb.summary ?? `Lunar orbiter (${orb.agency ?? 'International'}).`,
          modelFile: orb.model,
          realSizeMeters: orb.realSizeMeters ?? 3.5,
          requiresRealScale: true,
          kepler: {
            semiMajorAxisKm: orb.semiMajorAxisKm,
            eccentricity: orb.eccentricity,
            inclinationDeg: orb.inclinationDeg,
            raanDeg: orb.raanDeg ?? phaseIdx * 42,
            argPeriDeg: orb.argPeriDeg ?? 270,
            periodMinutes: orb.periodMinutes,
            phaseOffsetRad: phaseIdx++ * 1.1,
          },
        });
      }

      for (const orb of fleets.marsOrbiters ?? []) {
        addEntry({
          id: orb.id,
          name: orb.name,
          category: 'orbiter',
          parentBody: 'Mars',
          agency: orb.agency,
          summary: orb.summary ?? `Mars orbiter (${orb.agency ?? 'International'}).`,
          modelFile: orb.model,
          realSizeMeters: orb.realSizeMeters ?? 5.0,
          requiresRealScale: true,
          kepler: {
            semiMajorAxisKm: orb.semiMajorAxisKm,
            eccentricity: orb.eccentricity,
            inclinationDeg: orb.inclinationDeg,
            raanDeg: orb.raanDeg ?? phaseIdx * 38,
            argPeriDeg: orb.argPeriDeg ?? 270,
            periodMinutes: orb.periodMinutes,
            phaseOffsetRad: phaseIdx++ * 0.95,
          },
        });
      }

      // 4. Additional Planetary Orbiters from ephemeris (TESS, MESSENGER, Magellan)
      for (const [id, raw] of Object.entries(eph.planetaryOrbiters ?? {})) {
        if (seenIds.has(id)) continue;
        const meta = KNOWN_MODELS[id];
        addEntry({
          id,
          name: meta?.name ?? id.toUpperCase(),
          category: meta?.cat ?? 'orbiter',
          parentBody: raw.parentBody,
          summary: meta?.summary ?? `Planetary orbiter around ${raw.parentBody}.`,
          modelFile: meta?.file,
          realSizeMeters: raw.realSizeMeters ?? meta?.sizeM ?? 4.0,
          requiresRealScale: true,
          kepler: {
            semiMajorAxisKm: raw.semiMajorAxisKm,
            eccentricity: raw.eccentricity,
            inclinationDeg: raw.inclinationDeg,
            raanDeg: phaseIdx * 55,
            argPeriDeg: 270,
            periodMinutes: raw.periodMinutes,
            phaseOffsetRad: phaseIdx++ * 1.3,
          },
        });
      }

      // 5. Historic & Active Surface Landers (Apollo 11, Apollo 17, Perseverance, Ingenuity, Viking 1)
      for (const [id, raw] of Object.entries(eph.surfaceLandmarks ?? {})) {
        addEntry({
          id,
          name: raw.name,
          category: 'lander',
          parentBody: raw.parentBody,
          summary: `Surface landmark on ${raw.parentBody} (${raw.latDeg.toFixed(2)}°N, ${raw.lonDeg.toFixed(2)}°E).`,
          modelFile: raw.model,
          realSizeMeters: raw.realSizeMeters ?? 5.0,
          requiresRealScale: false,
          surface: { latDeg: raw.latDeg, lonDeg: raw.lonDeg },
        });
      }

      // 6. Earth Launch Sites & NASA Deep Space Network (DSN) Stations
      for (const site of fleets.launchSites ?? []) {
        addEntry({
          id: `launch_${site.id}`,
          name: site.name,
          category: 'launchpad',
          parentBody: 'Earth',
          summary: `Orbital Spaceport (${site.country}) — ${site.latDeg.toFixed(2)}°N, ${site.lonDeg.toFixed(2)}°E.`,
          realSizeMeters: 150,
          requiresRealScale: false,
          surface: { latDeg: site.latDeg, lonDeg: site.lonDeg },
        });
      }

      for (const dsn of fleets.dsnStations ?? []) {
        addEntry({
          id: `dsn_${dsn.id}`,
          name: dsn.name,
          category: 'dsn',
          parentBody: 'Earth',
          summary: `NASA Deep Space Network 70m Antenna Complex (${dsn.country}) — ${dsn.latDeg.toFixed(2)}°N, ${dsn.lonDeg.toFixed(2)}°E.`,
          realSizeMeters: 70,
          requiresRealScale: false,
          surface: { latDeg: dsn.latDeg, lonDeg: dsn.lonDeg },
        });
      }

      this.loaded = true;
      window.dispatchEvent(new CustomEvent('whiterabbit:fleets-loaded'));
    } catch (err) {
      console.warn('[SpacecraftFleets] Failed to load catalogs:', err);
    } finally {
      this.loading = false;
    }
  }

  private ensureModelLoaded(entry: FleetObjectEntry): void {
    if (entry.modelLoaded || entry.modelLoading || !entry.modelFile) return;
    entry.modelLoading = true;
    const url = `${import.meta.env.BASE_URL}assets/models/${entry.modelFile}`;
    this.gltfLoader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        // Normalize GLB to unit diameter (radius ~0.5) so entry.mesh.scale controls physical size cleanly
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
        const normScale = 1.0 / maxDim;
        model.position.copy(center).multiplyScalar(-normScale);
        model.scale.setScalar(normScale);

        // Hide placeholder beacon material and attach crisp 3D GLB model
        (entry.mesh.material as THREE.Material).visible = false;
        entry.mesh.add(model);
        entry.modelLoaded = true;
        entry.modelLoading = false;
      },
      undefined,
      () => {
        entry.modelLoading = false;
      }
    );
  }

  public focusEntry(
    entry: FleetObjectEntry,
    camera: THREE.Camera,
    controls: OriginAwareControls
  ): void {
    if (!this.group.visible) {
      this.setVisible(true);
    }
    this.ensureModelLoaded(entry);
    // Ensure position is freshly propagated before focusing
    this.update(config.date, camera);

    const visualRadius = Math.max(entry.mesh.scale.x * 1.4, 2e-7);
    const focusable: FocusableObject = {
      mesh: entry.mesh,
      data: {
        name: entry.name,
        radius: visualRadius / Math.max(config.planetScale, 1e-6),
        requiresRealScale: entry.requiresRealScale,
      } as unknown as CelestialBodyData,
      type: 'planet',
    };
    focusOnObject(focusable, camera, controls);
  }

  public update(date: Date, camera: THREE.Camera): void {
    if (!this.group.visible || !this.loaded) return;

    const dateMs = date.getTime();
    const focused = getFocusedObject();
    const camPos = camera.position;

    for (let i = 0; i < this.entries.length; i++) {
      const e = this.entries[i];
      const parent = this.bodyLookup.get(e.parentBody);
      if (!parent || !parent.mesh.visible) {
        e.mesh.visible = false;
        continue;
      }

      const parentVisualR = parent.radius * config.planetScale;
      const parentRealKm = BODY_MEAN_RADIUS_KM[e.parentBody] ?? 6371.0;

      // Compute position in universeGroup frame
      if (e.tle) {
        propagateTleInEarthRadii(e.tle, dateMs, this.tmpVec);
        // Align with Earth's 23.44° obliquity
        const obliq = -23.439 * DEG2RAD;
        const c = Math.cos(obliq);
        const s = Math.sin(obliq);
        const rx = this.tmpVec.x * c - this.tmpVec.y * s;
        const ry = this.tmpVec.x * s + this.tmpVec.y * c;
        e.mesh.position.set(
          parent.mesh.position.x + rx * parentVisualR,
          parent.mesh.position.y + ry * parentVisualR,
          parent.mesh.position.z + this.tmpVec.z * parentVisualR
        );
      } else if (e.lagrange) {
        // Sun -> Earth unit vector in universeGroup
        this.tmpVec.subVectors(parent.mesh.position, this.sun.position);
        const rSE = this.tmpVec.length();
        if (rSE > 1e-6) {
          this.tmpVec.divideScalar(rSE);
          const lDistScene = 1_500_000 * KM_TO_SCENE;
          const sign = e.lagrange.point === 'L2' ? 1 : -1;
          const phase = ((dateMs / 86400000) / Math.max(e.lagrange.periodDays, 1)) * Math.PI * 2;
          const side = this.tmpVec2.set(-this.tmpVec.z, 0, this.tmpVec.x).normalize();
          const up = new THREE.Vector3(0, 1, 0);
          const [ax, ay, az] = e.lagrange.haloSemiAxesKm;
          e.mesh.position
            .copy(parent.mesh.position)
            .addScaledVector(this.tmpVec, sign * lDistScene + Math.cos(phase) * ax * KM_TO_SCENE)
            .addScaledVector(side, Math.sin(phase) * ay * KM_TO_SCENE)
            .addScaledVector(up, Math.sin(phase * 1.0) * az * KM_TO_SCENE);
          if (e.lagrange.sunShieldFacesSun) {
            e.mesh.lookAt(this.sun.position);
          }
        }
      } else if (e.kepler) {
        const k = e.kepler;
        const n = (2 * Math.PI) / (Math.max(k.periodMinutes, 1) * 60);
        const M = (dateMs * 0.001) * n + k.phaseOffsetRad;
        let E = M + k.eccentricity * Math.sin(M);
        E -= (E - k.eccentricity * Math.sin(E) - M) / (1 - k.eccentricity * Math.cos(E));
        const aRatio = Math.max(1.06, k.semiMajorAxisKm / parentRealKm);
        const xOrb = aRatio * (Math.cos(E) - k.eccentricity);
        const yOrb = aRatio * Math.sqrt(Math.max(0, 1 - k.eccentricity * k.eccentricity)) * Math.sin(E);

        const inc = k.inclinationDeg * DEG2RAD;
        const om = k.raanDeg * DEG2RAD;
        const w = k.argPeriDeg * DEG2RAD;
        const cosO = Math.cos(om), sinO = Math.sin(om);
        const cosW = Math.cos(w), sinW = Math.sin(w);
        const cosI = Math.cos(inc), sinI = Math.sin(inc);

        const lx = (cosO * cosW - sinO * sinW * cosI) * xOrb + (-cosO * sinW - sinO * cosW * cosI) * yOrb;
        const ly = (sinO * cosW + cosO * sinW * cosI) * xOrb + (-sinO * sinW + cosO * cosW * cosI) * yOrb;
        const lz = sinW * sinI * xOrb + cosW * sinI * yOrb;

        e.mesh.position.set(
          parent.mesh.position.x + lx * parentVisualR,
          parent.mesh.position.y + lz * parentVisualR,
          parent.mesh.position.z - ly * parentVisualR
        );
      } else if (e.surface) {
        parent.mesh.updateWorldMatrix(true, false);
        parent.mesh.getWorldQuaternion(this.tmpQuat);
        latLonToPlanetLocalUnit(e.surface.latDeg, e.surface.lonDeg, this.tmpVec);
        this.tmpVec.applyQuaternion(this.tmpQuat).normalize();
        e.mesh.position
          .copy(parent.mesh.position)
          .addScaledVector(this.tmpVec, parentVisualR * 1.003);
        e.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.tmpVec);
      }

      // On-demand visibility & GLB hydration: only draw markers when near parent planet or focused
      const parentWorldPos = this.tmpVec2;
      parent.mesh.getWorldPosition(parentWorldPos);
      const camToParent = camPos.distanceTo(parentWorldPos);
      const isFocused = Boolean(focused && focused.mesh === e.mesh);
      const isNearParent = e.lagrange ? camToParent < AU_TO_SCENE * 0.45 : camToParent < parentVisualR * 22;

      e.mesh.visible = isFocused || isNearParent;
      if (!e.mesh.visible) continue;

      // Scale spacecraft cleanly: real physical meters at 1:1 scale, or crisp beacon size from afar
      const physScaleScene = Math.max(
        (e.realSizeMeters * 0.001 / parentRealKm) * parentVisualR,
        parentVisualR * 0.004
      );
      const markerScale = isFocused ? Math.max(physScaleScene, 1e-6) : Math.max(physScaleScene, parentVisualR * 0.012);
      e.mesh.scale.setScalar(markerScale);

      // Lazily fetch 3D Draco-GLB model only when focused or very close
      if (e.modelFile && !e.modelLoaded && !e.modelLoading) {
        if (isFocused || camToParent < parentVisualR * 3.5) {
          this.ensureModelLoaded(e);
        }
      }
    }
  }
}
