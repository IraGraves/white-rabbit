import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { S2Geometry } from '../../../utils/S2Geometry';
import { ImplicitTiling, SubtreeParser } from '../ImplicitTiling';
import { type ISchedulable, RequestScheduler } from '../RequestScheduler';
import {
  gltfDirToS2FaceUv,
  PROCEDURAL_FADE_FAR_METERS,
  sampleProceduralLandingHeightMeters,
} from '../S2TerrainHeight';

describe('S2Geometry & gltfDirToS2FaceUv round-trip', () => {
  it('round-trips interior points across all 6 S2 cube faces with < 1e-6 error', () => {
    const samples = [0.05, 0.25, 0.5, 0.75, 0.95];
    for (let face = 0; face < 6; face++) {
      for (const u of samples) {
        for (const v of samples) {
          const dir = S2Geometry.faceUvToXyz(face, u, v, new THREE.Vector3()).normalize();
          const back = gltfDirToS2FaceUv(dir);
          expect(back.face).toBe(face);
          expect(back.u).toBeCloseTo(u, 5);
          expect(back.v).toBeCloseTo(v, 5);
        }
      }
    }
  });

  it('guards against zero-length vectors without returning NaN', () => {
    const res = gltfDirToS2FaceUv(new THREE.Vector3(0, 0, 0));
    expect(Number.isFinite(res.face)).toBe(true);
    expect(Number.isFinite(res.u)).toBe(true);
    expect(Number.isFinite(res.v)).toBe(true);
  });
});

describe('S2TerrainHeight procedural landing displacement', () => {
  it('returns exactly 0 above the far fade altitude or when strength is 0', () => {
    expect(
      sampleProceduralLandingHeightMeters(6, 12, 23, 0.4, 0.6, PROCEDURAL_FADE_FAR_METERS, 1.0)
    ).toBe(0);
    expect(sampleProceduralLandingHeightMeters(6, 12, 23, 0.4, 0.6, 500, 0.0)).toBe(0);
  });

  it('matches seamlessly to < 1e-5 m across adjacent tile borders', () => {
    for (const v of [0.1, 0.37, 0.62, 0.89]) {
      const rightEdge = sampleProceduralLandingHeightMeters(6, 17, 29, 1.0, v, 3500, 1.0);
      const leftEdge = sampleProceduralLandingHeightMeters(6, 18, 29, 0.0, v, 3500, 1.0);
      expect(Math.abs(rightEdge - leftEdge)).toBeLessThan(1e-5);
    }
    for (const u of [0.12, 0.44, 0.78]) {
      const topEdge = sampleProceduralLandingHeightMeters(6, 17, 29, u, 1.0, 1500, 1.0);
      const botEdge = sampleProceduralLandingHeightMeters(6, 17, 30, u, 0.0, 1500, 1.0);
      expect(Math.abs(topEdge - botEdge)).toBeLessThan(1e-5);
    }
  });

  it('matches seamlessly across LOD transitions (L6 <-> L7 <-> L9 <-> L11)', () => {
    const hL6 = sampleProceduralLandingHeightMeters(6, 10, 15, 0.75, 0.25, 2500, 1.0);
    // Child at L7: tx = 20 + 1 = 21 (u in [0.5, 1.0] -> local u = 0.5), ty = 30 + 0 = 30 (v in [0, 0.5] -> local v = 0.5)
    const hL7 = sampleProceduralLandingHeightMeters(7, 21, 30, 0.5, 0.5, 2500, 1.0);
    // Descendant at L9: (10*8 + 6 = 86, 15*8 + 2 = 122), local (0.0, 0.0)
    const hL9 = sampleProceduralLandingHeightMeters(9, 86, 122, 0.0, 0.0, 2500, 1.0);
    // Descendant at L11: (10*32 + 24 = 344, 15*32 + 8 = 488), local (0.0, 0.0)
    const hL11 = sampleProceduralLandingHeightMeters(11, 344, 488, 0.0, 0.0, 2500, 1.0);

    expect(Math.abs(hL6 - hL7)).toBeLessThan(1e-5);
    expect(Math.abs(hL6 - hL9)).toBeLessThan(1e-5);
    expect(Math.abs(hL6 - hL11)).toBeLessThan(1e-5);
  });

  it('suppresses coarse procedural octaves on high-res Z12 ROIs while keeping touchdown micro-relief', () => {
    // At 3,500 m altitude: global Z6 (realSourceZoom=6) has active procedural relief,
    // while Z12 2m NAC ROI (realSourceZoom=12) suppresses octaves 14..18 completely (= 0 m).
    let maxGlobal = 0;
    let maxRoiMidAlt = 0;
    let maxRoiTouchdown = 0;

    for (let i = 0; i < 16; i++) {
      const u = (i + 0.5) / 16;
      const v = ((i * 7) % 16 + 0.5) / 16;
      maxGlobal = Math.max(
        maxGlobal,
        Math.abs(sampleProceduralLandingHeightMeters(6, 48, 32, u, v, 3500, 1.0, 6.0))
      );
      maxRoiMidAlt = Math.max(
        maxRoiMidAlt,
        Math.abs(sampleProceduralLandingHeightMeters(12, 3102, 2084, u, v, 3500, 1.0, 12.0))
      );
      maxRoiTouchdown = Math.max(
        maxRoiTouchdown,
        Math.abs(sampleProceduralLandingHeightMeters(12, 3102, 2084, u, v, 50, 1.0, 12.0))
      );
    }

    expect(maxGlobal).toBeGreaterThan(0.1);
    expect(maxRoiMidAlt).toBe(0);
    expect(maxRoiTouchdown).toBeGreaterThan(0.001);
    expect(maxRoiTouchdown).toBeLessThan(0.5);
  });
});

describe('ImplicitTiling Morton indexing & SubtreeParser', () => {
  it('computes expected quadtree Morton indices across levels', () => {
    expect(ImplicitTiling.getMortonIndex(0, 0, 0)).toBe(0);
    expect(ImplicitTiling.getMortonIndex(1, 0, 0)).toBe(1);
    expect(ImplicitTiling.getMortonIndex(1, 1, 0)).toBe(2);
    expect(ImplicitTiling.getMortonIndex(1, 0, 1)).toBe(3);
    expect(ImplicitTiling.getMortonIndex(1, 1, 1)).toBe(4);
    expect(ImplicitTiling.getMortonIndex(2, 0, 0)).toBe(5);
  });

  it('parses a minimal valid 3D Tiles 1.1 constant-availability subtree buffer', async () => {
    const jsonText = JSON.stringify({
      tileAvailability: { constant: 1 },
      contentAvailability: [{ constant: 1 }],
      childSubtreeAvailability: { constant: 0 },
    });
    const encoder = new TextEncoder();
    const rawJson = encoder.encode(jsonText);
    const padLen = (8 - (rawJson.byteLength % 8)) % 8;
    const jsonBytes = new Uint8Array(rawJson.byteLength + padLen);
    jsonBytes.set(rawJson);
    jsonBytes.fill(0x20, rawJson.byteLength);

    const buf = new ArrayBuffer(24 + jsonBytes.byteLength);
    const dv = new DataView(buf);
    dv.setUint32(0, 0x74627573, true); // 'subt'
    dv.setUint32(4, 1, true); // version 1
    dv.setBigUint64(8, BigInt(jsonBytes.byteLength), true);
    dv.setBigUint64(16, 0n, true);
    new Uint8Array(buf, 24).set(jsonBytes);

    const parser = new SubtreeParser();
    await parser.parse(buf);
    expect(parser.getTileAvailable(0)).toBe(true);
    expect(parser.getContentAvailable(4)).toBe(true);
    expect(parser.getChildSubtreeAvailable(0)).toBe(false);
  });

  it('parses sparse childSubtreeAvailability bitstreams accurately for ROI subtrees', async () => {
    // 16 child subtree slots (2 bytes, padded to 8 bytes): bits 3 and 11 set
    const binChunk = new Uint8Array(8);
    binChunk[0] = 1 << 3;
    binChunk[1] = 1 << (11 - 8);

    const jsonText = JSON.stringify({
      buffers: [{ byteLength: 8 }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 2 }],
      tileAvailability: { constant: 1 },
      contentAvailability: [{ constant: 1 }],
      childSubtreeAvailability: { bitstream: 0, availableCount: 2 },
    });
    const rawJson = new TextEncoder().encode(jsonText);
    const padLen = (8 - (rawJson.byteLength % 8)) % 8;
    const jsonBytes = new Uint8Array(rawJson.byteLength + padLen);
    jsonBytes.set(rawJson);
    jsonBytes.fill(0x20, rawJson.byteLength);

    const buf = new ArrayBuffer(24 + jsonBytes.byteLength + binChunk.byteLength);
    const dv = new DataView(buf);
    dv.setUint32(0, 0x74627573, true); // 'subt'
    dv.setUint32(4, 1, true);
    dv.setBigUint64(8, BigInt(jsonBytes.byteLength), true);
    dv.setBigUint64(16, BigInt(binChunk.byteLength), true);
    new Uint8Array(buf, 24).set(jsonBytes);
    new Uint8Array(buf, 24 + jsonBytes.byteLength).set(binChunk);

    const parser = new SubtreeParser();
    await parser.parse(buf);
    for (let i = 0; i < 16; i++) {
      expect(parser.getChildSubtreeAvailable(i)).toBe(i === 3 || i === 11);
    }
  });
});

describe('RequestScheduler priority, guard caps & abort lifecycle', () => {
  function makeMockTile(id: string, zoom = 6) {
    let resolveLoad!: () => void;
    const abortLoad = vi.fn();
    const loadContent = vi.fn(
      () =>
        new Promise<void>((res) => {
          resolveLoad = res;
        })
    );
    const tile: ISchedulable = { id, zoom, loadContent, abortLoad };
    return { tile, resolve: () => resolveLoad(), abortLoad, loadContent };
  }

  it('dispatches highest priority tiles first and gives urgent bridges express overflow slots', () => {
    const scheduler = new RequestScheduler(2);
    const t1 = makeMockTile('l6_a', 6);
    const t2 = makeMockTile('l6_b', 6);
    const bridge = makeMockTile('l2_bridge', 2);

    scheduler.beginBatch();
    scheduler.schedule(t1.tile, 1_000_000);
    scheduler.schedule(t2.tile, 1_000_001);
    scheduler.flush();

    expect(scheduler.stats.active).toBe(2);

    // Urgent bridge (>= 3M) gets an express overflow slot even while 2 L6 tiles are in flight
    scheduler.beginBatch();
    scheduler.schedule(t1.tile, 1_000_000);
    scheduler.schedule(t2.tile, 1_000_001);
    scheduler.schedule(bridge.tile, 5_000_000);
    scheduler.flush();

    expect(bridge.loadContent).toHaveBeenCalledTimes(1);
    expect(scheduler.stats.active).toBe(3);
  });

  it('aborts all active downloads when clear() is called', () => {
    const scheduler = new RequestScheduler(4);
    const t1 = makeMockTile('l6_1', 6);
    const t2 = makeMockTile('l6_2', 6);

    scheduler.beginBatch();
    scheduler.schedule(t1.tile, 1_000_000);
    scheduler.schedule(t2.tile, 1_000_000);
    scheduler.flush();
    expect(scheduler.stats.active).toBe(2);

    scheduler.clear();
    expect(t1.abortLoad).toHaveBeenCalledTimes(1);
    expect(t2.abortLoad).toHaveBeenCalledTimes(1);
    expect(scheduler.stats.active).toBe(0);
    expect(scheduler.stats.queued).toBe(0);
  });

  it('aborts superseded fine tiles on flush while keeping coarse bridge tiles alive', () => {
    const scheduler = new RequestScheduler(4);
    const coarse = makeMockTile('l2_keep', 2);
    const fine = makeMockTile('l10_drop', 10);

    scheduler.beginBatch();
    scheduler.schedule(coarse.tile, 5_000_000);
    scheduler.schedule(fine.tile, 1_000_000);
    scheduler.flush();
    expect(scheduler.stats.active).toBe(2);

    // Next frame: neither tile is scheduled -> fine tile (zoom 10 > 2) must abort, coarse tile stays
    scheduler.beginBatch();
    scheduler.flush();
    expect(fine.abortLoad).toHaveBeenCalledTimes(1);
    expect(coarse.abortLoad).toHaveBeenCalledTimes(0);
    expect(scheduler.stats.active).toBe(1);
  });
});
