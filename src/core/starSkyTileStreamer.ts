/**
 * @file starSkyTileStreamer.ts
 * @description Säule 2 — Hybrid S2 Sky-Tile & Live ESA Gaia DR4 Telescope Streamer (up to Mag 20 / 2B stars).
 *
 * - Zero cost (0 bytes, 0 ms) at normal wide FOV (> 26 deg).
 * - Stage 1 (FOV <= 25 deg): Streams pre-packed S2 Level-2/3 `WRST-SKY-v1` tiles from Cloudflare R2
 *   (`stars/dr4/sky/`, Mag 12.6 - 15.2, ~45M stars) into `skyBackdropGroup` at `DSO_SHELL_RADIUS`.
 * - Stage 2 (FOV <= 4.5 deg): Streams live ESA Gaia DR4 S2 Level-6/7 tiles (`Mag 15.2 - 20.0`) via
 *   our CORS-enabled, permanently R2-cached Cloudflare Worker `/gaia-cone`.
 * - Hard LRU VRAM caps (max 10 pre-packed tiles + max 8 live cone tiles) with immediate
 *   `geometry.dispose()` eviction, AbortController cancellation, and identical Moffat/Airy PSF +
 *   Stellarium atmospheric extinction/Bortle/scintillation uniforms shared live from `StarManager`.
 */

import * as THREE from 'three';
import type { PointsNodeMaterial } from 'three/webgpu';
import { uniform } from 'three/tsl';
import { config } from '../config';
import {
  getDr4SkyIndexUrl,
  getDr4SkyTileUrl,
  getGaiaConeTileUrl,
} from '../config/tilesetUrls';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';
import type { TslNode } from '../materials/tsl/commonNodes';
import { Logger } from '../utils/logger';
import { DSO_SHELL_RADIUS, raDecToSceneDir } from './deepSky';
import { type LinkedStarAttributes, STARS_CHANGED_EVENT } from './stars';
import {
  computeStreamedStarVisual,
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
  mags: Float32Array;
  starCount: number;
  visibleCount: number;
  lastUsedFrame: number;
  maxMag: number;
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
  loadingCount: number;
  starsVisible: number;
  maxMagVisible: number;
}

const PREPACKED_FOV_TRIGGER_DEG = 25.0;
const LIVE_CONE_FOV_TRIGGER_DEG = 4.5;
const MAX_PREPACKED_TILES_LRU = 10;
const MAX_LIVE_TILES_LRU = 8;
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
  private indexFailedUntilMs = 0;

  private readonly prepackedCache = new Map<string, CachedSkyTile>();
  private readonly liveCache = new Map<string, CachedSkyTile>();
  private readonly inFlightPrepacked = new Map<string, AbortController>();
  private readonly inFlightLive = new Map<string, AbortController>();
  private readonly failedKeysUntil = new Map<string, number>();

  private frameCounter = 0;
  private lastCamDirWorld = new THREE.Vector3(0, 0, -1);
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

  private getStarManager(): LinkedStarManager | null {
    const mgr = this.starsRef.value?.userData?.manager as LinkedStarManager | undefined;
    return mgr?.createLinkedStarMaterial ? mgr : null;
  }

  private ensureIndexLoaded(): void {
    if (this.indexManifest || this.indexFetchPromise) return;
    const now = performance.now();
    if (now < this.indexFailedUntilMs) return;

    this.indexFetchPromise = fetch(getDr4SkyIndexUrl())
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SkyIndexManifest>;
      })
      .then((manifest) => {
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
        // Retry gracefully after 20s (e.g., if R2 upload is still in progress or user is offline)
        this.indexFailedUntilMs = performance.now() + 20_000;
        Logger.warn('[GaiaDR4 Sky] sky_index.json unavailable (live cone still works):', err);
      })
      .finally(() => {
        this.indexFetchPromise = null;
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

    // Telescope optical aperture gain: narrowing FOV from 25° -> 0.5° naturally pushes
    // limiting magnitude deeper from Mag 13.5 up to Mag 20.0 (just like Stellarium ocular zoom)
    const fovRatio = Math.max(1.0, 26.0 / Math.max(0.15, fovDeg));
    const telescopeGain = Math.min(7.8, 3.6 * Math.log10(fovRatio) + 1.6);
    const effectiveMag = Math.min(20.0, Math.max(config.magnitudeLimit, 12.6) + telescopeGain);
    this.lastEffectiveMag = effectiveMag;
    this.telescopeMagGainUniform.value = telescopeGain;
    // Telescopic aperture exposure lift: faint Mag 13-20 pinpoints brighten smoothly as FOV narrows
    this.exposureBoostUniform.value = Math.min(4.8, 1.15 + Math.max(0, (25.0 - fovDeg) / 24.0) * 3.2);

    // Compute camera pointing direction in J2000 Equatorial (xEq, yEq, zEq)
    cam.getWorldDirection(this.tempDirWorld);
    const movedCos = this.tempDirWorld.dot(this.lastCamDirWorld);
    const nowMs = performance.now();
    if (movedCos < 0.99985) {
      this.lastCamDirWorld.copy(this.tempDirWorld);
      this.lastLivePanMs = nowMs;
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
        this.updateLiveConeTiles(eqX, eqY, eqZ, fovDeg, coneHalfDeg, effectiveMag, panSettled);
      } else {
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
        cached.lastUsedFrame = this.frameCounter;
        const drawN = countStarsUpToMag(cached.mags, effectiveMag);
        cached.visibleCount = drawN;
        cached.points.count = drawN;
        cached.points.visible = drawN > 0;
      } else if (
        this.inFlightPrepacked.size < MAX_CONCURRENT_PREPACKED &&
        !this.inFlightPrepacked.has(key) &&
        (this.failedKeysUntil.get(key) ?? 0) < performance.now()
      ) {
        this.fetchSkyTile(key, getDr4SkyTileUrl(t.file), false, effectiveMag);
      }
    }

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
    const cells = s2QueryConeCells(eqX, eqY, eqZ, Math.min(coneHalfDeg, 2.6), level, 4);

    const activeKeys = new Set<string>();
    for (const c of cells) {
      const key = `live_${s2CellKey(c)}_m${Math.round(minMag * 10)}_${Math.round(maxMag * 10)}`;
      activeKeys.add(key);

      const cached = this.liveCache.get(key);
      if (cached) {
        cached.lastUsedFrame = this.frameCounter;
        const drawN = countStarsUpToMag(cached.mags, effectiveMag);
        cached.visibleCount = drawN;
        cached.points.count = drawN;
        cached.points.visible = drawN > 0;
      } else if (
        panSettled &&
        this.inFlightLive.size < MAX_CONCURRENT_LIVE &&
        !this.inFlightLive.has(key) &&
        (this.failedKeysUntil.get(key) ?? 0) < performance.now()
      ) {
        const url = getGaiaConeTileUrl(c.face, c.z, c.x, c.y, minMag, maxMag);
        this.fetchSkyTile(key, url, true, effectiveMag);
      }
    }

    for (const [key, tile] of this.liveCache.entries()) {
      if (!activeKeys.has(key)) {
        tile.points.visible = false;
        tile.visibleCount = 0;
      }
    }
    this.evictLru(this.liveCache, MAX_LIVE_TILES_LRU);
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

          sizes[i] = computeStreamedStarVisual(decoded.mags[i], decoded.cis[i], rgb);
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
        const points = createInstancedPointsSprite(mat, drawN, `GaiaSkyTile_${key}`);
        points.visible = drawN > 0;
        this.group.add(points);

        const cache = isLive ? this.liveCache : this.prepackedCache;
        cache.set(key, {
          key,
          isLive,
          points,
          material: mat,
          mags: decoded.mags,
          starCount: count,
          visibleCount: drawN,
          lastUsedFrame: this.frameCounter,
          maxMag: count > 0 ? decoded.mags[count - 1] : 0,
        });

        this.evictLru(cache, isLive ? MAX_LIVE_TILES_LRU : MAX_PREPACKED_TILES_LRU);
        this.recomputeVisibleTotals();
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        this.failedKeysUntil.set(key, performance.now() + 15_000);
        Logger.warn(`[GaiaDR4 Sky] Failed to load tile ${key}:`, err);
      })
      .finally(() => {
        mapInFlight.delete(key);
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
        this.group.remove(victim.points);
        victim.material.dispose();
      }
      cache.delete(oldestKey);
    }
  }

  private abortAllInFlight(): void {
    for (const ac of this.inFlightPrepacked.values()) ac.abort();
    for (const ac of this.inFlightLive.values()) ac.abort();
    this.inFlightPrepacked.clear();
    this.inFlightLive.clear();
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

  getTelemetry(): SkyTileStreamerTelemetry {
    return {
      enabled: config.enableDr4SkyStreaming !== false,
      liveConeEnabled: config.enableDr4LiveCone !== false,
      active: this.group.visible,
      fovDeg: Number(this.lastFovDeg.toFixed(2)),
      effectiveMagLimit: Number(this.lastEffectiveMag.toFixed(2)),
      indexLoaded: this.indexManifest !== null,
      prepackedTilesLoaded: this.prepackedCache.size,
      liveTilesLoaded: this.liveCache.size,
      loadingCount: this.inFlightPrepacked.size + this.inFlightLive.size,
      starsVisible: this.lastStarsVisible,
      maxMagVisible: Number(this.lastMaxMagVisible.toFixed(2)),
    };
  }

  dispose(): void {
    this.abortAllInFlight();
    for (const t of this.prepackedCache.values()) {
      this.group.remove(t.points);
      t.material.dispose();
    }
    for (const t of this.liveCache.values()) {
      this.group.remove(t.points);
      t.material.dispose();
    }
    this.prepackedCache.clear();
    this.liveCache.clear();
    this.group.parent?.remove(this.group);
  }
}
