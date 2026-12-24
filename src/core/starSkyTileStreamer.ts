/**
 * @file starSkyTileStreamer.ts
 * @description Säule 2 — Hybrid S2 Sky-Tile & Live ESA Gaia DR4 Telescope Streamer (up to Mag 20 / 2B stars).
 *
 * - Zero cost (0 bytes, 0 ms) at normal wide FOV (> 26 deg).
 * - Stage 1 (FOV <= 25 deg): Streams pre-packed S2 Level-2/3 `WRST-SKY-v1` tiles from Cloudflare R2
 *   (`stars/dr4/sky/`, Mag 12.6 - 15.2, ~45M stars) into `skyBackdropGroup` at `DSO_SHELL_RADIUS`.
 * - Stage 2 (FOV <= 4.5 deg): Streams live ESA Gaia DR4 S2 Level-6/7 tiles (`Mag 15.2 - 20.0`) via
 *   our CORS-enabled, permanently R2-cached Cloudflare Worker `/gaia-cone`.
 * - Hard LRU VRAM caps (max 10 pre-packed tiles + 1.5M live stars) with immediate
 *   `geometry.dispose()` eviction, AbortController cancellation, and identical Moffat/Airy PSF +
 *   Looking Glass atmospheric extinction/Bortle/scintillation uniforms shared live from `StarManager`.
 */

import * as THREE from 'three';
import type { PointsNodeMaterial } from 'three/webgpu';
import { uniform } from 'three/tsl';
import { config } from '../config';
import { getCameraMode } from '../features/cameraNavigation';
import {
  getDr4SkyIndexUrl,
  getDr4SkyTileUrl,
  getGaiaConeTileUrl,
} from '../config/tilesetUrls';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';
import type { TslNode } from '../materials/tsl/commonNodes';
import { Logger } from '../utils/logger';
import { DSO_SHELL_RADIUS, raDecToSceneDir } from './deepSky';
import { computeTelescopeApertureResponse, type LinkedStarAttributes, STARS_CHANGED_EVENT } from './stars';
import {
  computeUnifiedStarVisual,
  countStarsUpToMag,
  decodeStarSkyBinary,
  s2CellBounds,
  s2CellKey,
  s2QueryConeCells,
} from './starStreamingCodec';
import type { FrameUpdateContext, ISimulationSubsystem } from './subsystem';

interface SkyIndexTileMeta {
  z: number;
  f: number;
  x: number;
  y: number;
  file: string;
  count: number;
  bytes: number;
  minMag: number;
  maxMag: number;
  // Precomputed center unit vector & bounding radius (populated on index load)
  cx?: number;
  cy?: number;
  cz?: number;
  radiusDeg?: number;
}

interface SkyIndexManifest {
  version: number;
  format: string;
  mode: string;
  minMag: number;
  maxMag: number;
  tileCount: number;
  totalStars: number;
  tiles: SkyIndexTileMeta[];
}

interface CachedSkyTile {
  key: string;
  isLive: boolean;
  points: THREE.Sprite;
  material: PointsNodeMaterial;
  ras: Float32Array;
  decs: Float32Array;
  mags: Float32Array;
  starCount: number;
  visibleCount: number;
  lastUsedFrame: number;
  maxMag: number;
}

export interface SkyTileCacheMetrics {
  prepackedHits: number;
  prepackedMisses: number;
  prepackedEvictions: number;
  prepackedAborts: number;
  prepackedRedownloads: number;
  liveHits: number;
  liveMisses: number;
  liveEvictions: number;
  liveAborts: number;
  liveRedownloads: number;
  liveBudgetRejects: number;
  prepackedGpuBytes: number;
  liveGpuBytes: number;
  totalGpuBytes: number;
  totalCpuMagsBytes: number;
}

export interface SkyTileStreamerTelemetry {
  enabled: boolean;
  liveConeEnabled: boolean;
  active: boolean;
  fovDeg: number;
  effectiveMagLimit: number;
  indexLoaded: boolean;
  prepackedTilesLoaded: number;
  liveTilesLoaded: number;
  prepackedWantedTiles: number;
  prepackedLoadedWantedTiles: number;
  prepackedCoverageRatio: number;
  liveWantedTiles: number;
  liveAdmittedTiles: number;
  liveLoadedWantedTiles: number;
  liveCoverageRatio: number;
  loadingCount: number;
  starsVisible: number;
  prepackedCatalogStarsLoaded: number;
  liveCatalogStarsLoaded: number;
  prepackedRenderInstances: number;
  liveRenderInstances: number;
  maxMagVisible: number;
  cache: SkyTileCacheMetrics;
}

const PREPACKED_FOV_TRIGGER_DEG = 25.0;
const LIVE_CONE_FOV_TRIGGER_DEG = 4.5;
const MAX_PREPACKED_TILES_LRU = 10;
// 8 floats per instance (XYZ, RGB, diameter, magnitude) = 48 MB at capacity.
const MAX_LIVE_STARS = 1_500_000;
const MIN_LIVE_TILES_LRU = 24;
const MAX_CONCURRENT_PREPACKED = 3;
const MAX_CONCURRENT_LIVE = 2;
const LIVE_PAN_DEBOUNCE_MS = 260;

interface LinkedStarManager {
  createLinkedStarMaterial?: (opts?: {
    attributes?: LinkedStarAttributes;
    exposureBoostUniform?: TslNode;
    telescopeMagGainUniform?: TslNode;
  }) => PointsNodeMaterial;
}

export class StarSkyTileStreamer implements ISimulationSubsystem {
  readonly name = 'starSkyTileStreamer';

  private readonly group: THREE.Group;
  private readonly starsRef: { value: THREE.Group | null };
  private readonly exposureBoostUniform: TslNode & { value: number } = uniform(1.0);
  private readonly telescopeMagGainUniform: TslNode & { value: number } = uniform(0.0);

  private indexManifest: SkyIndexManifest | null = null;
  private indexFetchPromise: Promise<void> | null = null;
  private indexController: AbortController | null = null;
  private indexFailedUntilMs = 0;

  private readonly prepackedCache = new Map<string, CachedSkyTile>();
  private readonly liveCache = new Map<string, CachedSkyTile>();
  private prepackedWantedKeys = new Set<string>();
  private liveKeys = new Set<string>();
  private liveAdmittedKeys = new Set<string>();
  private readonly liveCounts = new Map<string, number>();
  private readonly inFlightPrepacked = new Map<string, AbortController>();
  private readonly inFlightLive = new Map<string, AbortController>();
  private readonly failedKeysUntil = new Map<string, number>();
  private readonly everLoadedPrepackedKeys = new Set<string>();
  private readonly everLoadedLiveKeys = new Set<string>();

  // Instrumented cache event counters
  private prepackedHits = 0;
  private prepackedMisses = 0;
  private prepackedEvictions = 0;
  private prepackedAborts = 0;
  private prepackedRedownloads = 0;
  private liveHits = 0;
  private liveMisses = 0;
  private liveEvictions = 0;
  private liveAborts = 0;
  private liveRedownloads = 0;
  private liveBudgetRejects = 0;

  // QA-only diagnostic stage visibility overrides (always true in normal rendering)
  private diagStage1Visible = true;
  private diagStage2Visible = true;

  private frameCounter = 0;
  private lastCamDirWorld = new THREE.Vector3(0, 0, -1);
  private lastZoomFov = 60;
  private lastLivePanMs = 0;
  private lastFovDeg = 60;
  private lastEffectiveMag = 6.0;
  private lastStarsVisible = 0;
  private lastMaxMagVisible = 0;

  // Scratch vectors (zero per-frame allocations)
  private readonly tempDirWorld = new THREE.Vector3();
  private readonly tempDirLocal = new THREE.Vector3();
  private readonly tempInvEuler = new THREE.Euler();

  constructor(skyBackdropGroup: THREE.Group, starsRef: { value: THREE.Group | null }) {
    this.starsRef = starsRef;
    this.group = new THREE.Group();
    this.group.name = 'GaiaDr4SkyTilesGroup';
    this.group.renderOrder = -1;
    this.group.visible = false;
    skyBackdropGroup.add(this.group);
  }

  private abortInFlightKey(map: Map<string, AbortController>, key: string, isLive: boolean): void {
    const ac = map.get(key);
    if (!ac) return;
    map.delete(key);
    if (!ac.signal.aborted) {
      ac.abort();
      if (isLive) this.liveAborts++;
      else this.prepackedAborts++;
    }
  }

  private abortAllLiveInFlight(): void {
    for (const key of [...this.inFlightLive.keys()]) {
      this.abortInFlightKey(this.inFlightLive, key, true);
    }
  }

  private getStarManager(): LinkedStarManager | null {
    const mgr = this.starsRef.value?.userData?.manager as LinkedStarManager | undefined;
    return mgr?.createLinkedStarMaterial ? mgr : null;
  }

  private ensureIndexLoaded(): void {
    if (this.indexManifest || this.indexFetchPromise) return;
    const now = performance.now();
    if (now < this.indexFailedUntilMs) return;

    this.indexController = new AbortController();
    const { signal } = this.indexController;
    this.indexFetchPromise = fetch(getDr4SkyIndexUrl(), { signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SkyIndexManifest>;
      })
      .then((manifest) => {
        if (signal.aborted) return;
        for (const t of manifest.tiles) {
          const b = s2CellBounds(t.f, t.z, t.x, t.y);
          t.cx = b.cx;
          t.cy = b.cy;
          t.cz = b.cz;
          t.radiusDeg = b.radiusDeg;
        }
        this.indexManifest = manifest;
        Logger.log(
          `[GaiaDR4 Sky] Loaded sky_index.json (${manifest.tileCount} tiles, ${manifest.totalStars.toLocaleString()} stars, V=${manifest.minMag}..${manifest.maxMag})`
        );
      })
      .catch((err) => {
        if (signal.aborted) return;
        // Retry gracefully after 20s (e.g., if R2 upload is still in progress or user is offline)
        this.indexFailedUntilMs = performance.now() + 20_000;
        Logger.warn('[GaiaDR4 Sky] sky_index.json unavailable (live cone still works):', err);
      })
      .finally(() => {
        this.indexFetchPromise = null;
        this.indexController = null;
      });
  }

  update(ctx: FrameUpdateContext): void {
    this.frameCounter++;
    const enabled = config.enableDr4SkyStreaming !== false;
    const cam = ctx.camera as THREE.PerspectiveCamera;
    const fovDeg = typeof cam.fov === 'number' && Number.isFinite(cam.fov) ? cam.fov : 60;
    this.lastFovDeg = fovDeg;

    if (!enabled || fovDeg > PREPACKED_FOV_TRIGGER_DEG + 1.0) {
      if (this.group.visible) {
        this.group.visible = false;
        this.lastStarsVisible = 0;
        this.lastMaxMagVisible = 0;
        this.abortAllInFlight();
        this.notifyChanged();
      }
      return;
    }

    if (!this.getStarManager()) return;

    this.group.visible = true;

    // LG-2B: Unified optical aperture response identical to StarManager (Base Catalog)
    const { telescopeMagGain, exposureBoost } = computeTelescopeApertureResponse(fovDeg);
    const effectiveMag = Math.min(20.0, Math.max(config.magnitudeLimit, 12.6) + telescopeMagGain);
    this.lastEffectiveMag = effectiveMag;
    this.telescopeMagGainUniform.value = telescopeMagGain;
    this.exposureBoostUniform.value = exposureBoost;

    // Compute camera pointing direction in J2000 Equatorial (xEq, yEq, zEq)
    cam.getWorldDirection(this.tempDirWorld);
    const movedCos = this.tempDirWorld.dot(this.lastCamDirWorld);
    const nowMs = performance.now();
    // LG-6 Perf Fix: In Surface / Looking Glass mode, treat continuous wheel FOV zoom like panning
    // so Stage 2 live Gaia DR4 does not fire repeated main-thread decodes & GPU uploads mid-zoom!
    const fovChanged =
      getCameraMode() === 'surface' &&
      Math.abs(fovDeg - this.lastZoomFov) / Math.max(fovDeg, 0.1) > 0.035;
    if (movedCos < 0.99985 || fovChanged) {
      this.lastCamDirWorld.copy(this.tempDirWorld);
      this.lastZoomFov = fovDeg;
      this.lastLivePanMs = nowMs;
      this.abortAllLiveInFlight();
    }

    // Undo universeGroup rotation to get Equatorial scene direction (X=xEq, Y=zEq, Z=-yEq)
    this.tempDirLocal.copy(this.tempDirWorld);
    if (ctx.universeRotation) {
      this.tempInvEuler.set(
        -ctx.universeRotation.x,
        -ctx.universeRotation.y,
        -ctx.universeRotation.z,
        'ZYX'
      );
      this.tempDirLocal.applyEuler(this.tempInvEuler);
    }
    this.tempDirLocal.normalize();
    // Un-swizzle Three.js scene (x, y, z) -> ICRS Equatorial (xEq=x, yEq=-z, zEq=y)
    const eqX = this.tempDirLocal.x;
    const eqY = -this.tempDirLocal.z;
    const eqZ = this.tempDirLocal.y;

    // Only run tile visibility/streaming queries every 8 frames (~130ms) for near-zero CPU cost
    if (this.frameCounter % 8 === 0) {
      for (const [key, until] of this.failedKeysUntil) {
        if (until <= nowMs) this.failedKeysUntil.delete(key);
      }
      const coneHalfDeg = Math.max(0.6, fovDeg * 0.78);

      // Stage 1: Pre-packed S2 L2/L3 Sky Tiles from R2 (Mag 12.6 - 15.2)
      this.ensureIndexLoaded();
      if (this.indexManifest) {
        this.updatePrepackedTiles(eqX, eqY, eqZ, coneHalfDeg, effectiveMag);
      }

      // Stage 2: Live ESA Gaia DR4 Cone Proxy (Mag 15.2 - 20.0) when zoomed to telescope FOV <= 4.5 deg
      const liveEnabled = config.enableDr4LiveCone !== false;
      if (liveEnabled && fovDeg <= LIVE_CONE_FOV_TRIGGER_DEG) {
        const panSettled = nowMs - this.lastLivePanMs >= LIVE_PAN_DEBOUNCE_MS;
        const aspect = Number.isFinite(cam.aspect) && cam.aspect > 0 ? cam.aspect : 1;
        const halfDiagDeg = Math.hypot(fovDeg * 0.5, fovDeg * 0.5 * aspect);
        this.updateLiveConeTiles(eqX, eqY, eqZ, fovDeg, Math.max(0.6, halfDiagDeg), effectiveMag, panSettled);
      } else {
        this.liveKeys.clear();
        this.liveAdmittedKeys.clear();
        this.liveCounts.clear();
        this.abortAllLiveInFlight();
        this.trimLiveCache();
        for (const tile of this.liveCache.values()) {
          tile.points.visible = false;
        }
      }

      this.recomputeVisibleTotals();
    }
  }

  private updatePrepackedTiles(
    eqX: number,
    eqY: number,
    eqZ: number,
    coneHalfDeg: number,
    effectiveMag: number
  ): void {
    const manifest = this.indexManifest;
    if (!manifest) return;

    const candidates: Array<{ tile: SkyIndexTileMeta; angDeg: number }> = [];
    for (let i = 0; i < manifest.tiles.length; i++) {
      const t = manifest.tiles[i];
      const dot = Math.max(-1, Math.min(1, eqX * (t.cx ?? 0) + eqY * (t.cy ?? 0) + eqZ * (t.cz ?? 0)));
      const angDeg = (Math.acos(dot) * 180) / Math.PI;
      if (angDeg <= coneHalfDeg + (t.radiusDeg ?? 18) * 1.05) {
        candidates.push({ tile: t, angDeg });
      }
    }
    candidates.sort((a, b) => a.angDeg - b.angDeg);

    const activeKeys = new Set<string>();
    const maxWanted = Math.min(candidates.length, 6);
    for (let i = 0; i < maxWanted; i++) {
      const t = candidates[i].tile;
      const key = t.file;
      activeKeys.add(key);

      const cached = this.prepackedCache.get(key);
      if (cached) {
        this.prepackedHits++;
        cached.lastUsedFrame = this.frameCounter;
        const drawN = countStarsUpToMag(cached.mags, effectiveMag);
        cached.visibleCount = this.diagStage1Visible ? drawN : 0;
        cached.points.count = drawN;
        cached.points.visible = this.diagStage1Visible && drawN > 0;
      } else if (
        this.inFlightPrepacked.size < MAX_CONCURRENT_PREPACKED &&
        !this.inFlightPrepacked.has(key) &&
        (this.failedKeysUntil.get(key) ?? 0) < performance.now()
      ) {
        this.prepackedMisses++;
        if (this.everLoadedPrepackedKeys.has(key)) this.prepackedRedownloads++;
        this.fetchSkyTile(key, getDr4SkyTileUrl(t.file), false, effectiveMag);
      }
    }
    this.prepackedWantedKeys = activeKeys;

    for (const [key, tile] of this.prepackedCache.entries()) {
      if (!activeKeys.has(key)) {
        tile.points.visible = false;
        tile.visibleCount = 0;
      }
    }
    this.evictLru(this.prepackedCache, MAX_PREPACKED_TILES_LRU);
  }

  private updateLiveConeTiles(
    eqX: number,
    eqY: number,
    eqZ: number,
    fovDeg: number,
    coneHalfDeg: number,
    effectiveMag: number,
    panSettled: boolean
  ): void {
    const level = fovDeg <= 1.8 ? 7 : 6;
    const minMag = this.indexManifest ? Math.max(12.8, this.indexManifest.maxMag) : 12.8;
    const maxMag = 20.0;
    const cells = s2QueryConeCells(eqX, eqY, eqZ, Math.min(coneHalfDeg, level === 6 ? 4.6 : 2.4), level);
    const requests = cells.map(c => ({
      c, key: `live_${s2CellKey(c)}_m${Math.round(minMag * 10)}_${Math.round(maxMag * 10)}`,
    }));
    this.liveKeys = new Set(requests.map(r => r.key));
    for (const key of [...this.inFlightLive.keys()]) {
      if (!this.liveKeys.has(key)) {
        this.abortInFlightKey(this.inFlightLive, key, true);
      }
    }
    for (const key of this.liveCounts.keys()) {
      if (!this.liveKeys.has(key)) this.liveCounts.delete(key);
    }
    const admitted = this.trimLiveCache();
    this.liveAdmittedKeys = admitted;
    for (const { c, key } of requests) {
      if (!admitted.has(key)) continue;
      const cached = this.liveCache.get(key);
      if (cached) {
        this.liveHits++;
        cached.lastUsedFrame = this.frameCounter;
        const drawN = countStarsUpToMag(cached.mags, effectiveMag);
        cached.visibleCount = this.diagStage2Visible ? drawN : 0;
        cached.points.count = drawN;
        cached.points.visible = this.diagStage2Visible && drawN > 0;
      } else if (
        panSettled &&
        this.inFlightLive.size < MAX_CONCURRENT_LIVE &&
        !this.inFlightLive.has(key) &&
        (this.failedKeysUntil.get(key) ?? 0) < performance.now()
      ) {
        this.liveMisses++;
        if (this.everLoadedLiveKeys.has(key)) this.liveRedownloads++;
        const url = getGaiaConeTileUrl(c.face, c.z, c.x, c.y, minMag, maxMag);
        this.fetchSkyTile(key, url, true, effectiveMag);
      }
    }

    for (const [key, tile] of this.liveCache) {
      if (!this.liveKeys.has(key)) {
        tile.points.visible = false;
        tile.visibleCount = 0;
      }
    }
  }

  // Reserve space nearest-first, then retain off-screen tiles in MRU order.
  // Remember sizes of active evictions to avoid repeatedly fetching rejected tiles.
  private trimLiveCache(): Set<string> {
    let remaining = MAX_LIVE_STARS;
    const keep = new Set<string>();
    for (const key of this.liveKeys) {
      const count = this.liveCounts.get(key) ?? this.liveCache.get(key)?.starCount ?? 0;
      if (count > remaining) continue;
      remaining -= count;
      keep.add(key);
    }
    const limit = Math.max(MIN_LIVE_TILES_LRU, this.liveKeys.size);
    const recent = [...this.liveCache.values()].sort((a, b) => b.lastUsedFrame - a.lastUsedFrame);
    for (const tile of recent) {
      if (keep.has(tile.key)) continue;
      if (!this.liveKeys.has(tile.key) && keep.size < limit && tile.starCount <= remaining) {
        keep.add(tile.key);
        remaining -= tile.starCount;
      } else {
        if (this.liveKeys.has(tile.key)) this.liveCounts.set(tile.key, tile.starCount);
        this.disposeTile(tile);
        this.liveCache.delete(tile.key);
        this.liveEvictions++;
      }
    }
    return keep;
  }

  private disposeTile(tile: CachedSkyTile): void {
    this.group.remove(tile.points);
    tile.points.geometry.dispose();
    tile.material.dispose();
  }

  private fetchSkyTile(key: string, url: string, isLive: boolean, effectiveMag: number): void {
    const mapInFlight = isLive ? this.inFlightLive : this.inFlightPrepacked;
    const ac = new AbortController();
    mapInFlight.set(key, ac);
    this.notifyChanged();

    fetch(url, { signal: ac.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (ac.signal.aborted) return;
        const mgr = this.getStarManager();
        if (!mgr?.createLinkedStarMaterial) return;

        const decoded = decodeStarSkyBinary(buf);
        const count = decoded.count;
        if (isLive) {
          this.liveCounts.set(key, count);
          if (!this.trimLiveCache().has(key)) {
            this.liveBudgetRejects++;
            this.recomputeVisibleTotals();
            return;
          }
        }
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const rgb: [number, number, number] = [1, 1, 1];

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const [dx, dy, dz] = raDecToSceneDir(decoded.ras[i], decoded.decs[i]);
          positions[i3] = dx * DSO_SHELL_RADIUS;
          positions[i3 + 1] = dy * DSO_SHELL_RADIUS;
          positions[i3 + 2] = dz * DSO_SHELL_RADIUS;

          sizes[i] = computeUnifiedStarVisual(decoded.mags[i], decoded.cis[i], rgb);
          colors[i3] = rgb[0];
          colors[i3 + 1] = rgb[1];
          colors[i3 + 2] = rgb[2];
        }

        const posAttr = makeInstancedAttr(positions, 3);
        const colAttr = makeInstancedAttr(colors, 3);
        const sizeAttr = makeInstancedAttr(sizes, 1);
        const magAttr = makeInstancedAttr(decoded.mags, 1);

        const mat = mgr.createLinkedStarMaterial({
          attributes: {
            position: posAttr,
            color: colAttr,
            starSize: sizeAttr,
            starMag: magAttr,
          },
          exposureBoostUniform: this.exposureBoostUniform,
          telescopeMagGainUniform: this.telescopeMagGainUniform,
        });

        const drawN = countStarsUpToMag(decoded.mags, effectiveMag);
        const stageAllowed = isLive ? this.diagStage2Visible : this.diagStage1Visible;
        const points = createInstancedPointsSprite(mat, drawN, `GaiaSkyTile_${key}`);
        // Three shares a quad across sprites. Give this tile its own disposal lifetime.
        points.geometry = points.geometry.clone();
        points.visible = stageAllowed && drawN > 0;
        this.group.add(points);

        const cache = isLive ? this.liveCache : this.prepackedCache;
        cache.set(key, {
          key,
          isLive,
          points,
          material: mat,
          ras: decoded.ras,
          decs: decoded.decs,
          mags: decoded.mags,
          starCount: count,
          visibleCount: stageAllowed ? drawN : 0,
          lastUsedFrame: this.frameCounter,
          maxMag: count > 0 ? decoded.mags[count - 1] : 0,
        });
        if (isLive) this.everLoadedLiveKeys.add(key);
        else this.everLoadedPrepackedKeys.add(key);

        if (!isLive) this.evictLru(cache, MAX_PREPACKED_TILES_LRU);
        this.recomputeVisibleTotals();
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        this.failedKeysUntil.set(key, performance.now() + 15_000);
        Logger.warn(`[GaiaDR4 Sky] Failed to load tile ${key}:`, err);
      })
      .finally(() => {
        if (mapInFlight.get(key) === ac) mapInFlight.delete(key);
        this.notifyChanged();
      });
  }

  private evictLru(cache: Map<string, CachedSkyTile>, maxEntries: number): void {
    while (cache.size > maxEntries) {
      let oldestKey: string | null = null;
      let oldestFrame = Infinity;
      for (const [k, v] of cache.entries()) {
        if (v.lastUsedFrame < oldestFrame) {
          oldestFrame = v.lastUsedFrame;
          oldestKey = k;
        }
      }
      if (!oldestKey) break;
      const victim = cache.get(oldestKey);
      if (victim) {
        this.disposeTile(victim);
        if (victim.isLive) this.liveEvictions++;
        else this.prepackedEvictions++;
      }
      cache.delete(oldestKey);
    }
  }

  private abortAllInFlight(): void {
    for (const key of [...this.inFlightPrepacked.keys()]) {
      this.abortInFlightKey(this.inFlightPrepacked, key, false);
    }
    this.abortAllLiveInFlight();
  }

  private recomputeVisibleTotals(): void {
    let vis = 0;
    let maxM = 0;
    for (const t of this.prepackedCache.values()) {
      if (t.points.visible && t.visibleCount > 0) {
        vis += t.visibleCount;
        const m = t.mags[Math.min(t.visibleCount - 1, t.mags.length - 1)] ?? 0;
        if (m > maxM) maxM = m;
      }
    }
    for (const t of this.liveCache.values()) {
      if (t.points.visible && t.visibleCount > 0) {
        vis += t.visibleCount;
        const m = t.mags[Math.min(t.visibleCount - 1, t.mags.length - 1)] ?? 0;
        if (m > maxM) maxM = m;
      }
    }
    if (vis !== this.lastStarsVisible || Math.abs(maxM - this.lastMaxMagVisible) > 0.1) {
      this.lastStarsVisible = vis;
      this.lastMaxMagVisible = maxM;
      this.notifyChanged();
    }
  }

  private notifyChanged(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STARS_CHANGED_EVENT));
    }
  }

  resetTelemetryCounters(): void {
    this.prepackedHits = 0;
    this.prepackedMisses = 0;
    this.prepackedEvictions = 0;
    this.prepackedAborts = 0;
    this.prepackedRedownloads = 0;
    this.liveHits = 0;
    this.liveMisses = 0;
    this.liveEvictions = 0;
    this.liveAborts = 0;
    this.liveRedownloads = 0;
    this.liveBudgetRejects = 0;
  }

  setDiagnosticStageVisibility(stage1Visible: boolean, stage2Visible: boolean): void {
    this.diagStage1Visible = stage1Visible;
    this.diagStage2Visible = stage2Visible;
    for (const t of this.prepackedCache.values()) {
      const drawN = countStarsUpToMag(t.mags, this.lastEffectiveMag);
      const isWanted = this.prepackedWantedKeys.has(t.key);
      t.points.visible = stage1Visible && isWanted && drawN > 0;
      t.visibleCount = t.points.visible ? drawN : 0;
    }
    for (const t of this.liveCache.values()) {
      const drawN = countStarsUpToMag(t.mags, this.lastEffectiveMag);
      const isWanted = this.liveKeys.has(t.key);
      t.points.visible = stage2Visible && isWanted && drawN > 0;
      t.visibleCount = t.points.visible ? drawN : 0;
    }
    this.recomputeVisibleTotals();
  }

  /**
   * Computes an exact 5-level star count breakdown for the currently loaded Stage-1 and Stage-2
   * tiles: loaded catalog entries, active render instances, stars inside the camera frustum,
   * and stars above the atmospheric/Bortle visibility threshold (vAtmoAtten >= 0.004).
   */
  getDiagnosticFrustumBreakdown(
    camera: THREE.PerspectiveCamera,
    universeRotation: THREE.Euler | null,
    opts?: { atmoStrength?: number; bortle?: number; skyZenith?: [number, number, number]; pressureScale?: number }
  ): Record<string, unknown> {
    camera.updateMatrixWorld();
    const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const rotMat = new THREE.Matrix4();
    if (universeRotation) rotMat.makeRotationFromEuler(universeRotation);
    const mvp = new THREE.Matrix4().multiplyMatrices(vp, rotMat);
    const e = mvp.elements;

    const atmoStrength = opts?.atmoStrength ?? 0;
    const bortle = opts?.bortle ?? 1;
    const pressureScale = opts?.pressureScale ?? 1;
    const zVec = opts?.skyZenith ?? [0, 1, 0];
    const zLen = Math.hypot(zVec[0], zVec[1], zVec[2]) || 1;
    const zx = zVec[0] / zLen;
    const zy = zVec[1] / zLen;
    const zz = zVec[2] / zLen;
    const bortleT = Math.max(0, Math.min(1, (bortle - 1.0) / 8.0));
    const limMag = (9.8 + (3.3 - 9.8) * bortleT) + this.telescopeMagGainUniform.value;
    const bortleWeight = atmoStrength * Math.max(0, Math.min(1, bortleT / 0.15));

    const evalCache = (cache: Map<string, CachedSkyTile>) => {
      let loadedCatalogEntries = 0;
      let renderInstances = 0;
      let inFrustum = 0;
      let aboveThreshold = 0;
      for (const t of cache.values()) {
        loadedCatalogEntries += t.starCount;
        if (!t.points.visible || t.visibleCount <= 0) continue;
        const n = t.visibleCount;
        renderInstances += n;
        for (let i = 0; i < n; i++) {
          const [dx, dy, dz] = raDecToSceneDir(t.ras[i], t.decs[i]);
          const px = dx * DSO_SHELL_RADIUS;
          const py = dy * DSO_SHELL_RADIUS;
          const pz = dz * DSO_SHELL_RADIUS;
          const w = e[3] * px + e[7] * py + e[11] * pz + e[15];
          if (w <= 0) continue;
          const ndcX = (e[0] * px + e[4] * py + e[8] * pz + e[12]) / w;
          const ndcY = (e[1] * px + e[5] * py + e[9] * pz + e[13]) / w;
          if (ndcX < -1 || ndcX > 1 || ndcY < -1 || ndcY > 1) continue;
          inFrustum++;

          if (atmoStrength <= 0.005) {
            aboveThreshold++;
          } else {
            const sinAlt = dx * zx + dy * zy + dz * zz;
            if (sinAlt <= -0.03) continue;
            const h = Math.max(0, Math.min(1, sinAlt));
            // Young (1994) geometric airmass
            const am = (1.002432 * h * h + 0.148386 * h + 0.0096467) /
              (h * h * h + 0.149864 * h * h + 0.0102963 * h + 0.000303978);
            const extMag = (am - 1.0) * pressureScale * atmoStrength * 0.20;
            const horizonSmooth = Math.max(0, Math.min(1, (sinAlt + 0.03) / 0.045));
            const hS = horizonSmooth * horizonSmooth * (3 - 2 * horizonSmooth);
            const extFactor = Math.exp(-0.9210340372 * extMag) * hS;
            const mEff = t.mags[i] + extMag * 0.5;
            const bfT = Math.max(0, Math.min(1, (mEff - (limMag - 0.8)) / 1.7));
            const bortleFade = 1.0 - bfT * bfT * (3 - 2 * bfT);
            const bortleFactor = 1.0 + (bortleFade - 1.0) * bortleWeight;
            if (extFactor * bortleFactor >= 0.004) aboveThreshold++;
          }
        }
      }
      return { loadedCatalogEntries, renderInstances, inFrustum, aboveThreshold };
    };

    return {
      stage1: evalCache(this.prepackedCache),
      stage2: evalCache(this.liveCache),
      effectiveMagLimit: Number(this.lastEffectiveMag.toFixed(2)),
      telescopeMagGain: Number(this.telescopeMagGainUniform.value.toFixed(2)),
      exposureBoost: Number(this.exposureBoostUniform.value.toFixed(2)),
      bortleLimMag: Number(limMag.toFixed(2)),
    };
  }

  getTelemetry(): SkyTileStreamerTelemetry {
    let prepackedCatalogStarsLoaded = 0;
    let prepackedRenderInstances = 0;
    for (const t of this.prepackedCache.values()) {
      prepackedCatalogStarsLoaded += t.starCount;
      if (t.points.visible) prepackedRenderInstances += t.visibleCount;
    }
    let liveCatalogStarsLoaded = 0;
    let liveRenderInstances = 0;
    for (const t of this.liveCache.values()) {
      liveCatalogStarsLoaded += t.starCount;
      if (t.points.visible) liveRenderInstances += t.visibleCount;
    }
    let prepackedLoadedWantedTiles = 0;
    for (const k of this.prepackedWantedKeys) {
      if (this.prepackedCache.has(k)) prepackedLoadedWantedTiles++;
    }
    let liveLoadedWantedTiles = 0;
    for (const k of this.liveKeys) {
      if (this.liveCache.has(k)) liveLoadedWantedTiles++;
    }
    const prepackedGpuBytes = prepackedCatalogStarsLoaded * 32;
    const liveGpuBytes = liveCatalogStarsLoaded * 32;
    const totalCpuMagsBytes = (prepackedCatalogStarsLoaded + liveCatalogStarsLoaded) * 12;

    return {
      enabled: config.enableDr4SkyStreaming !== false,
      liveConeEnabled: config.enableDr4LiveCone !== false,
      active: this.group.visible,
      fovDeg: Number(this.lastFovDeg.toFixed(2)),
      effectiveMagLimit: Number(this.lastEffectiveMag.toFixed(2)),
      indexLoaded: this.indexManifest !== null,
      prepackedTilesLoaded: this.prepackedCache.size,
      liveTilesLoaded: this.liveCache.size,
      prepackedWantedTiles: this.prepackedWantedKeys.size,
      prepackedLoadedWantedTiles,
      prepackedCoverageRatio: this.prepackedWantedKeys.size > 0
        ? Number((prepackedLoadedWantedTiles / this.prepackedWantedKeys.size).toFixed(4))
        : 1,
      liveWantedTiles: this.liveKeys.size,
      liveAdmittedTiles: this.liveAdmittedKeys.size,
      liveLoadedWantedTiles,
      liveCoverageRatio: this.liveKeys.size > 0
        ? Number((liveLoadedWantedTiles / this.liveKeys.size).toFixed(4))
        : 1,
      loadingCount: this.inFlightPrepacked.size + this.inFlightLive.size,
      starsVisible: this.lastStarsVisible,
      prepackedCatalogStarsLoaded,
      liveCatalogStarsLoaded,
      prepackedRenderInstances,
      liveRenderInstances,
      maxMagVisible: Number(this.lastMaxMagVisible.toFixed(2)),
      cache: {
        prepackedHits: this.prepackedHits,
        prepackedMisses: this.prepackedMisses,
        prepackedEvictions: this.prepackedEvictions,
        prepackedAborts: this.prepackedAborts,
        prepackedRedownloads: this.prepackedRedownloads,
        liveHits: this.liveHits,
        liveMisses: this.liveMisses,
        liveEvictions: this.liveEvictions,
        liveAborts: this.liveAborts,
        liveRedownloads: this.liveRedownloads,
        liveBudgetRejects: this.liveBudgetRejects,
        prepackedGpuBytes,
        liveGpuBytes,
        totalGpuBytes: prepackedGpuBytes + liveGpuBytes,
        totalCpuMagsBytes,
      },
    };
  }

  dispose(): void {
    this.indexController?.abort();
    this.failedKeysUntil.clear();
    this.abortAllInFlight();
    for (const t of this.prepackedCache.values()) {
      this.disposeTile(t);
    }
    for (const t of this.liveCache.values()) {
      this.disposeTile(t);
    }
    this.prepackedCache.clear();
    this.liveCache.clear();
    this.liveCounts.clear();
    this.liveKeys.clear();
    this.group.parent?.remove(this.group);
  }
}
