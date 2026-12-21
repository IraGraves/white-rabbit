/**
 * @file starOctreeStreamer.ts
 * @description Säule 3 — 3D Interstellar Octree & Real Star Cluster Streamer (Gaia DR4).
 *
 * - Zero cost (0 bytes, 0 ms) inside the Solar System (`camDistLy <= 2.0 ly`).
 * - When flying beyond 2 ly into interstellar space or approaching any of the 10 real Gaia DR4
 *   3D Star Clusters (Pleiades M45, Hyades, Praesepe M44, Orion M42, Double Cluster h/χ Persei,
 *   M7, M6, NGC 2516, Omega Centauri, 47 Tucanae), dynamically streams nearby `WRST-v2-rel` cells
 *   from Cloudflare R2 (`stars/dr4/octree/`).
 * - Each cell's vertices are stored relative to its Float64 center in parsecs; per frame we rebase
 *   `cell.points.position = cellCenterEqScene - invRot(virtualCamPos)` in Float64 so there is
 *   ZERO Float32 vertex jitter even 18,000 light-years away inside Omega Centauri!
 * - Hard LRU VRAM cap (`maxCells = 18`) with immediate `geometry.dispose()` on eviction.
 */

import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../config';
import { getDr4OctreeCellUrl, getDr4OctreeIndexUrl } from '../config/tilesetUrls';
import { Logger } from '../utils/logger';
import { decodeStarBinary } from './starPhysics';
import { STARS_CHANGED_EVENT } from './stars';
import { computeStreamedStarVisual } from './starStreamingCodec';
import type { FrameUpdateContext, ISimulationSubsystem } from './subsystem';

export interface OctreeCellMeta {
  id: string;
  name: string;
  kind: 'neighborhood' | 'cluster';
  file: string;
  count: number;
  bytes: number;
  centerPc: [number, number, number]; // J2000 Equatorial parsecs (x, y, z)
  radiusPc: number;
  activateDistPc: number;
  minMag: number;
  maxMag: number;
  ra?: number;
  dec?: number;
  distPc?: number;
}

interface OctreeIndexManifest {
  version: number;
  format: string;
  catalog: string;
  totalStars: number;
  totalBytes: number;
  cells: OctreeCellMeta[];
}

interface LoadedOctreeCell {
  meta: OctreeCellMeta;
  points: THREE.Points;
  /** Center in White Rabbit Equatorial scene coords (X=xEq, Y=zEq, Z=-yEq) */
  centerSceneX: number;
  centerSceneY: number;
  centerSceneZ: number;
  starCount: number;
  lastUsedFrame: number;
}

export interface StarOctreeTelemetry {
  enabled: boolean;
  active: boolean;
  indexLoaded: boolean;
  camDistLy: number;
  cellsLoaded: number;
  loadingCount: number;
  starsVisible: number;
  nearestCluster: string | null;
}

const MIN_INTERSTELLAR_LY = 2.5;
const FULL_FADE_INTERSTELLAR_LY = 35.0;
// Hold all 17 Solar Neighborhood cells (1 core + 8 mid + 8 far) + up to 11 clusters simultaneously
// so nearby clusters never evict a neighborhood octant and create a sharp quadrant seam!
const MAX_OCTREE_CELLS_LRU = 28;
const MAX_CONCURRENT_CELLS = 6;
const PC_TO_LY = 3.261563777;

interface LinkedStarManager {
  createLinkedStarMaterial?: (opts?: {
    exposureBoostUniform?: { value: number };
    telescopeMagGainUniform?: { value: number };
  }) => THREE.ShaderMaterial;
}

export class StarOctreeStreamer implements ISimulationSubsystem {
  readonly name = 'starOctreeStreamer';

  private readonly group: THREE.Group;
  private readonly starsRef: { value: THREE.Group | null };
  private neighborhoodMaterial: THREE.ShaderMaterial | null = null;
  private clusterMaterial: THREE.ShaderMaterial | null = null;
  private readonly neighborhoodExposureUniform = { value: 0.0 };
  private readonly clusterExposureUniform = { value: 0.0 };

  private indexManifest: OctreeIndexManifest | null = null;
  private indexFetchPromise: Promise<void> | null = null;
  private indexFailedUntilMs = 0;

  private readonly loadedCells = new Map<string, LoadedOctreeCell>();
  private readonly inFlight = new Map<string, AbortController>();
  private readonly failedUntil = new Map<string, number>();

  private frameCounter = 0;
  private lastCamDistLy = 0;
  private lastStarsVisible = 0;
  private lastNearestCluster: string | null = null;

  private readonly tempCamLocal = new THREE.Vector3();
  private readonly tempInvEuler = new THREE.Euler();

  constructor(backgroundScene: THREE.Scene, starsRef: { value: THREE.Group | null }) {
    this.starsRef = starsRef;
    this.group = new THREE.Group();
    this.group.name = 'GaiaDr4OctreeGroup';
    this.group.renderOrder = -1;
    this.group.visible = false;
    backgroundScene.add(this.group);
  }

  private ensureMaterials(): boolean {
    if (this.neighborhoodMaterial && this.clusterMaterial) return true;
    const mgr = this.starsRef.value?.userData?.manager as LinkedStarManager | undefined;
    if (!mgr?.createLinkedStarMaterial) return false;
    if (!this.neighborhoodMaterial) {
      this.neighborhoodMaterial = mgr.createLinkedStarMaterial({
        exposureBoostUniform: this.neighborhoodExposureUniform,
      });
    }
    if (!this.clusterMaterial) {
      this.clusterMaterial = mgr.createLinkedStarMaterial({
        exposureBoostUniform: this.clusterExposureUniform,
      });
    }
    return true;
  }

  private ensureIndexLoaded(): void {
    if (this.indexManifest || this.indexFetchPromise) return;
    if (performance.now() < this.indexFailedUntilMs) return;

    this.indexFetchPromise = fetch(getDr4OctreeIndexUrl())
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<OctreeIndexManifest>;
      })
      .then((manifest) => {
        this.indexManifest = manifest;
        Logger.log(
          `[GaiaDR4 Octree] Loaded octree_index.json (${manifest.cells.length} 3D cells, ${manifest.totalStars.toLocaleString()} stars)`
        );
      })
      .catch((err) => {
        this.indexFailedUntilMs = performance.now() + 20_000;
        Logger.warn('[GaiaDR4 Octree] octree_index.json unavailable:', err);
      })
      .finally(() => {
        this.indexFetchPromise = null;
      });
  }

  update(ctx: FrameUpdateContext): void {
    this.frameCounter++;
    const enabled = config.enableDr4Octree !== false;
    const virtualCam = ctx.virtualCamPos;
    if (!enabled || !virtualCam) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastStarsVisible = 0;
        this.lastNearestCluster = null;
        this.notifyChanged();
      }
      return;
    }

    const camDistPc = virtualCam.length() / PARSEC_TO_SCENE;
    const camDistLy = camDistPc * PC_TO_LY;
    this.lastCamDistLy = camDistLy;

    // 0 bytes / 0 ms inside Solar System (< 2 ly from Sun)
    if (camDistLy <= MIN_INTERSTELLAR_LY) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastStarsVisible = 0;
        this.lastNearestCluster = null;
        this.notifyChanged();
      }
      return;
    }

    if (!this.ensureMaterials()) return;

    // Align parent group rotation with universeGroup (Ecliptic / Equatorial tilt)
    if (ctx.universeRotation) {
      this.group.rotation.copy(ctx.universeRotation);
      this.tempInvEuler.set(
        -ctx.universeRotation.x,
        -ctx.universeRotation.y,
        -ctx.universeRotation.z,
        'ZYX'
      );
      this.tempCamLocal.copy(virtualCam).applyEuler(this.tempInvEuler);
    } else {
      this.group.rotation.set(0, 0, 0);
      this.tempCamLocal.copy(virtualCam);
    }

    this.group.visible = true;

    // Smooth logarithmic fade-in from 2.5 ly -> 35 ly (prevents abrupt star carpet pop-in at 2 ly)
    const logT = Math.max(
      0,
      Math.min(
        1,
        (Math.log(Math.max(camDistLy, MIN_INTERSTELLAR_LY)) - Math.log(MIN_INTERSTELLAR_LY)) /
          (Math.log(FULL_FADE_INTERSTELLAR_LY) - Math.log(MIN_INTERSTELLAR_LY))
      )
    );
    const fadeIn = logT * logT * (3 - 2 * logT);

    // Independent smooth logarithmic fade-out for Solar Neighborhood cells (110 pc -> 230 pc = 359 -> 750 ly),
    // reaching EXACT 0.000 well before the 250 pc (815 ly) cell unmount boundary -> ZERO sudden scroll-step drop!
    const outLogT = Math.max(
      0,
      Math.min(
        1,
        (Math.log(Math.max(camDistPc, 110.0)) - Math.log(110.0)) /
          (Math.log(230.0) - Math.log(110.0))
      )
    );
    const neighborhoodOuterFade = 1.0 - outLogT * outLogT * (3 - 2 * outLogT);
    this.neighborhoodExposureUniform.value = 0.34 * fadeIn * neighborhoodOuterFade;
    this.clusterExposureUniform.value = 0.72 * fadeIn;

    // Camera position in Equatorial J2000 parsecs (un-swizzle scene X=xEq, Y=zEq, Z=-yEq)
    const camSceneX = this.tempCamLocal.x;
    const camSceneY = this.tempCamLocal.y;
    const camSceneZ = this.tempCamLocal.z;
    const camPcX = camSceneX / PARSEC_TO_SCENE;
    const camPcY = -camSceneZ / PARSEC_TO_SCENE;
    const camPcZ = camSceneY / PARSEC_TO_SCENE;

    // Update Float64 camera-relative position of every loaded 3D cell every frame (zero jitter!)
    for (const cell of this.loadedCells.values()) {
      if (cell.points.visible) {
        cell.points.position.set(
          cell.centerSceneX - camSceneX,
          cell.centerSceneY - camSceneY,
          cell.centerSceneZ - camSceneZ
        );
      }
    }

    // Stream / evict cells every 12 frames (~200ms)
    if (this.frameCounter % 12 === 0) {
      this.ensureIndexLoaded();
      if (!this.indexManifest) return;

      const wanted: Array<{ meta: OctreeCellMeta; distPc: number }> = [];
      let nearestCluster: string | null = null;
      let nearestClusterDist = Infinity;

      for (const meta of this.indexManifest.cells) {
        // Hide Solar Neighborhood cells only AFTER their logarithmic fade reached exact 0.000 at 230 pc (750 ly),
        // preventing any abrupt single-frame drop while still preventing an artificial outer catalog bubble!
        if (meta.kind === 'neighborhood' && camDistPc > 250.0) {
          continue;
        }
        const dx = meta.centerPc[0] - camPcX;
        const dy = meta.centerPc[1] - camPcY;
        const dz = meta.centerPc[2] - camPcZ;
        const distPc = Math.hypot(dx, dy, dz);

        if (meta.kind === 'cluster' && distPc < nearestClusterDist && distPc <= meta.activateDistPc + meta.radiusPc) {
          nearestClusterDist = distPc;
          nearestCluster = meta.name;
        }

        const effectiveTrigger = meta.kind === 'neighborhood' ? 195.0 : meta.activateDistPc;
        if (distPc <= effectiveTrigger + meta.radiusPc) {
          wanted.push({ meta, distPc });
        }
      }

      wanted.sort((a, b) => a.distPc - b.distPc);
      this.lastNearestCluster = nearestCluster;

      const activeIds = new Set<string>();
      const cap = Math.min(wanted.length, MAX_OCTREE_CELLS_LRU);
      for (let i = 0; i < cap; i++) {
        const meta = wanted[i].meta;
        activeIds.add(meta.id);
        const existing = this.loadedCells.get(meta.id);
        if (existing) {
          existing.lastUsedFrame = this.frameCounter;
          existing.points.visible = true;
          existing.points.position.set(
            existing.centerSceneX - camSceneX,
            existing.centerSceneY - camSceneY,
            existing.centerSceneZ - camSceneZ
          );
        } else if (
          this.inFlight.size < MAX_CONCURRENT_CELLS &&
          !this.inFlight.has(meta.id) &&
          (this.failedUntil.get(meta.id) ?? 0) < performance.now()
        ) {
          this.fetchCell(meta, camSceneX, camSceneY, camSceneZ);
        }
      }

      let visStars = 0;
      for (const [id, cell] of this.loadedCells.entries()) {
        if (!activeIds.has(id)) {
          cell.points.visible = false;
        } else {
          visStars += cell.starCount;
        }
      }

      this.evictLru();
      if (visStars !== this.lastStarsVisible) {
        this.lastStarsVisible = visStars;
        this.notifyChanged();
      }
    }
  }

  private fetchCell(
    meta: OctreeCellMeta,
    camSceneX: number,
    camSceneY: number,
    camSceneZ: number
  ): void {
    const ac = new AbortController();
    this.inFlight.set(meta.id, ac);
    this.notifyChanged();

    fetch(getDr4OctreeCellUrl(meta.file), { signal: ac.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (ac.signal.aborted) return;
        if (!this.ensureMaterials()) return;
        const mat = meta.kind === 'cluster' ? this.clusterMaterial : this.neighborhoodMaterial;
        if (!mat) return;

        const decoded = decodeStarBinary(buf);
        const count = decoded.count;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const rgb: [number, number, number] = [1, 1, 1];

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const xRel = decoded.rawXYZ[i3];
          const yRel = decoded.rawXYZ[i3 + 1];
          const zRel = decoded.rawXYZ[i3 + 2];
          // Swizzle Equatorial -> White Rabbit scene (X=xEq, Y=zEq, Z=-yEq)
          positions[i3] = xRel * PARSEC_TO_SCENE;
          positions[i3 + 1] = zRel * PARSEC_TO_SCENE;
          positions[i3 + 2] = -yRel * PARSEC_TO_SCENE;

          // Keep Solar Neighborhood Gaia DR4 dwarfs delicate & hierarchically scaled so bright stars
          // stand out clearly against dark space instead of forming a dense wall of oversized yellow dwarfs.
          const rawMag = decoded.mags[i];
          const effectiveDisplayMag =
            meta.kind === 'cluster'
              ? Math.max(2.8, rawMag - 2.4)
              : Math.max(5.0, rawMag + 0.4);
          let starPtSize = computeStreamedStarVisual(effectiveDisplayMag, decoded.cis[i], rgb);

          if (meta.kind === 'neighborhood') {
            // Steep size & flux taper for faint K/M dwarfs (mag > 7.5): tiny crisp pinpoints, not chunky dots
            const dwarfT = Math.max(0, Math.min(1, (rawMag - 7.0) / 6.5));
            const sizeScale = 1.0 - dwarfT * 0.58; // 1.0x for bright stars -> 0.42x sub-pixel pinpoint for faint dwarfs
            const fluxScale = 1.0 - dwarfT * 0.68; // keeps bright foreground stars prominent & space velvety dark
            starPtSize = Math.max(0.38, starPtSize * sizeScale);

            const faintT = Math.max(0, Math.min(1, (rawMag - 5.5) / 5.5));
            const desat = 0.30 + faintT * 0.48; // 30% on mid stars -> 78% on faint M-dwarfs
            const lum = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114;
            colors[i3] = (rgb[0] + (lum - rgb[0]) * desat) * fluxScale;
            colors[i3 + 1] = (rgb[1] + (lum - rgb[1]) * desat) * fluxScale;
            colors[i3 + 2] = (rgb[2] + (lum - rgb[2]) * desat) * fluxScale;
          } else {
            colors[i3] = rgb[0];
            colors[i3 + 1] = rgb[1];
            colors[i3 + 2] = rgb[2];
          }
          sizes[i] = starPtSize;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.setAttribute('starSize', new THREE.Float32BufferAttribute(sizes, 1));
        geometry.setAttribute('starMag', new THREE.Float32BufferAttribute(decoded.mags, 1));

        const points = new THREE.Points(geometry, mat);
        points.name = `GaiaOctreeCell_${meta.id}`;
        points.frustumCulled = false;

        const centerSceneX = meta.centerPc[0] * PARSEC_TO_SCENE;
        const centerSceneY = meta.centerPc[2] * PARSEC_TO_SCENE;
        const centerSceneZ = -meta.centerPc[1] * PARSEC_TO_SCENE;
        points.position.set(
          centerSceneX - camSceneX,
          centerSceneY - camSceneY,
          centerSceneZ - camSceneZ
        );

        this.group.add(points);
        this.loadedCells.set(meta.id, {
          meta,
          points,
          centerSceneX,
          centerSceneY,
          centerSceneZ,
          starCount: count,
          lastUsedFrame: this.frameCounter,
        });
        this.evictLru();
        this.recomputeVisible();
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        this.failedUntil.set(meta.id, performance.now() + 20_000);
        Logger.warn(`[GaiaDR4 Octree] Failed to load cell ${meta.id}:`, err);
      })
      .finally(() => {
        this.inFlight.delete(meta.id);
        this.notifyChanged();
      });
  }

  private evictLru(): void {
    while (this.loadedCells.size > MAX_OCTREE_CELLS_LRU) {
      let oldestId: string | null = null;
      let oldestFrame = Infinity;
      for (const [id, c] of this.loadedCells.entries()) {
        if (c.lastUsedFrame < oldestFrame) {
          oldestFrame = c.lastUsedFrame;
          oldestId = id;
        }
      }
      if (!oldestId) break;
      const victim = this.loadedCells.get(oldestId);
      if (victim) {
        this.group.remove(victim.points);
        victim.points.geometry.dispose();
      }
      this.loadedCells.delete(oldestId);
    }
  }

  private recomputeVisible(): void {
    let vis = 0;
    for (const c of this.loadedCells.values()) {
      if (c.points.visible) vis += c.starCount;
    }
    this.lastStarsVisible = vis;
    this.notifyChanged();
  }

  private notifyChanged(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STARS_CHANGED_EVENT));
    }
  }

  getClusters(): OctreeCellMeta[] {
    if (!this.indexManifest) return [];
    return this.indexManifest.cells.filter((c) => c.kind === 'cluster');
  }

  getTelemetry(): StarOctreeTelemetry {
    return {
      enabled: config.enableDr4Octree !== false,
      active: this.group.visible,
      indexLoaded: this.indexManifest !== null,
      camDistLy: Number(this.lastCamDistLy.toFixed(2)),
      cellsLoaded: this.loadedCells.size,
      loadingCount: this.inFlight.size,
      starsVisible: this.lastStarsVisible,
      nearestCluster: this.lastNearestCluster,
    };
  }

  dispose(): void {
    for (const ac of this.inFlight.values()) ac.abort();
    this.inFlight.clear();
    for (const c of this.loadedCells.values()) {
      this.group.remove(c.points);
      c.points.geometry.dispose();
    }
    this.loadedCells.clear();
    this.neighborhoodMaterial?.dispose();
    this.neighborhoodMaterial = null;
    this.clusterMaterial?.dispose();
    this.clusterMaterial = null;
    this.group.parent?.remove(this.group);
  }
}
