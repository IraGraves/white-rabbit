import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { SKY_DOME_FRAG } from '../../features/lookingGlass/shaders';
import { LOOKING_GLASS_PRESETS } from '../../features/lookingGlass/presets';
import {
  earthAirmassYoung1994 as young, earthAirmassKastenYoung1989 as ky,
  earthPressureScale, earthExtinctionMag, earthAirmassToHorizonGradient, pogsonTransmission,
} from '../earthAtmosphereMath';
import { YOUNG_AIRMASS_GLSL } from '../earthAtmosphereShaders';
import { buildStarVertexShader } from '../stars';
import { StarSkyTileStreamer } from '../starSkyTileStreamer';
import { computeUnifiedStarVisual, s2CellBounds, s2CellKey, s2QueryConeCells } from '../starStreamingCodec';

describe('Terrestrial optical column', () => {
  it.each([NaN, Infinity, -Infinity])('uses neutral fallbacks for %s', invalid => {
    expect(young(invalid)).toBe(1);
    expect(ky(invalid)).toBe(1);
    expect(earthPressureScale(invalid, invalid)).toBe(1);
    expect(earthPressureScale(1000, invalid)).toBe(earthPressureScale(1000));
    expect(earthExtinctionMag(invalid)).toBe(0);
    expect(earthExtinctionMag(2, invalid)).toBe(0);
    expect(earthExtinctionMag(2, 1, invalid)).toBe(0);
    expect(pogsonTransmission(invalid)).toBe(1);
    expect(earthAirmassToHorizonGradient(invalid)).toBe(0);
  });

  // Independent Python evaluation in zenith angle z = 90 - h, expanded
  // polynomials from Young (1994) and Kasten & Young (1989), respectively.
  it.each([
    [0, 31.734862391357, 37.919608377836],
    [1, 23.458448486811, 26.310555068385],
    [2, 18.062943583615, 19.433245107572],
    [5, 10.058658384373, 10.305791327930],
    [10, 5.540701916591, 5.586035879851],
    [20, 2.895133544722, 2.903146648803],
    [30, 1.991730755836, 1.994292852529],
    [45, 1.412129966316, 1.412595252026],
    [60, 1.154108440502, 1.153992233364],
    [90, 1.000000363648, 0.999711991856],
  ])('matches both fits at %d degrees in their respective frames', (h, geometric, apparent) => {
    expect(young(h)).toBeCloseTo(geometric, 10);
    expect(ky(h)).toBeCloseTo(apparent, 10);
  });

  it('is stable at the horizon and decreases across the sampled sky', () => {
    for (const model of [young, ky]) {
      expect(model(-1)).toBe(model(0));
      expect(model(1e-9)).toBeCloseTo(model(0), 6);
      expect(model(91)).toBe(model(90));
      for (let i = 1; i <= 900; i++) expect(model(i / 10)).toBeLessThan(model((i - 1) / 10));
    }
    expect(earthAirmassToHorizonGradient(young(90))).toBeCloseTo(0, 9);
    expect(earthAirmassToHorizonGradient(young(15))).toBeCloseTo(0.58, 2);
    expect(earthAirmassToHorizonGradient(young(0))).toBe(1);
    expect(SKY_DOME_FRAG).toContain(YOUNG_AIRMASS_GLSL);
    expect(buildStarVertexShader(true)).toContain(YOUNG_AIRMASS_GLSL);
  });

  it('scales the column with site pressure and transmits 1% at five magnitudes', () => {
    const scale = (id: string) => earthPressureScale(LOOKING_GLASS_PRESETS.find(p => p.id === id)?.altMeters);
    expect(scale('berlin')).toBe(1);
    expect(scale('atacama')).toBeCloseTo(0.549, 3);
    expect(scale('maunakea')).toBeCloseTo(0.607, 3);
    expect(earthPressureScale(-20)).toBe(1);
    expect(earthPressureScale(5058, 506.625)).toBe(0.5);
    expect(earthExtinctionMag(2, scale('atacama'))).toBeCloseTo(0.11, 3);
    expect(earthExtinctionMag(1)).toBe(0);
    expect(earthExtinctionMag(1, 1, 0.2, false)).toBe(0.2);
    expect(pogsonTransmission(5)).toBeCloseTo(0.01, 12);
  });
});

it('decreases in size and intensity at every 0.01 Johnson V step outside saturation', () => {
  let size = Infinity;
  let intensity = Infinity;
  const rgb: [number, number, number] = [0, 0, 0];
  for (let i = -200; i <= 2200; i++) {
    const next = computeUnifiedStarVisual(i / 100, 0.65, rgb);
    const flux = Math.hypot(...rgb);
    expect(next).toBeLessThan(size);
    if (i > 200) expect(flux).toBeLessThan(intensity);
    else expect(flux).toBeLessThanOrEqual(intensity);
    size = next;
    intensity = flux;
  }
});

it('rejects invalid S2 levels and bounds full-sky traversal', () => {
  for (const level of [NaN, Infinity, -1, 1.5, 13]) {
    expect(s2QueryConeCells(1, 0, 0, 1, level)).toEqual([]);
  }
  expect(() => s2QueryConeCells(1, 0, 0, 180, 12)).toThrow(/node budget/);
});

it.each([2, 3, 6, 7])('covers exhaustive leaf caps at level %d', level => {
  const axes = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 0, 1], [0, 0, -1], [-1, -1, -1]];
  const queries = axes.flatMap(axis => [0.05, 2.6, 10, 30].map(radius => {
    const [a, b, c] = axis.map(v => v / Math.hypot(...axis));
    const cells = s2QueryConeCells(a, b, c, radius, level);
    const keys = new Set(cells.map(s2CellKey));
    expect(keys.size).toBe(cells.length);
    expect(cells.every((v, i) => !i || cells[i - 1].angDistDeg <= v.angDistDeg)).toBe(true);
    expect(s2QueryConeCells(a, b, c, radius, level, 4)).toEqual(cells.slice(0, 4));
    return { a, b, c, radius, keys };
  }));
  // No parent pruning. Compare every leaf against each cap by dot product.
  for (let face = 0; face < 6; face++) {
    for (let x = 0; x < 2 ** level; x++) {
      for (let y = 0; y < 2 ** level; y++) {
        const { cx, cy, cz, radiusDeg } = s2CellBounds(face, level, x, y);
        for (const q of queries) {
          if (q.a * cx + q.b * cy + q.c * cz >= Math.cos((q.radius + radiusDeg) * Math.PI / 180)) {
            const key = s2CellKey({ face, z: level, x, y });
            if (!q.keys.has(key)) throw new Error(`Missing ${key} at ${q.radius} degrees`);
          }
        }
      }
    }
  }
});

// Exercise cache policy without allocating GPU buffers or making network requests.
type StreamerHarness = {
  liveCache: StarSkyTileStreamer['liveCache'];
  liveKeys: StarSkyTileStreamer['liveKeys'];
  trimLiveCache: StarSkyTileStreamer['trimLiveCache'];
  updateLiveConeTiles: StarSkyTileStreamer['updateLiveConeTiles'];
  dispose: StarSkyTileStreamer['dispose'];
};

function makeStreamer(): StreamerHarness {
  return new StarSkyTileStreamer(new THREE.Group(), { value: null }) as unknown as StreamerHarness;
}

it('keeps visible tiles first, limits live instances and disposes both resources on eviction', () => {
  const streamer = makeStreamer();
  const cache = streamer.liveCache;
  const add = (key: string, starCount: number) => {
    const points = new THREE.Sprite();
    points.geometry = points.geometry.clone();
    const geometry = vi.spyOn(points.geometry, 'dispose');
    const material = vi.spyOn(points.material, 'dispose');
    cache.set(key, { key, points, material: points.material, starCount, lastUsedFrame: cache.size } as unknown as Parameters<typeof cache.set>[1]);
    return { geometry, material };
  };
  const old = add('old', 1);
  for (let i = 0; i < 24; i++) add(String(i), 1);
  streamer.trimLiveCache();
  expect(cache.size).toBe(24);
  expect(old.geometry).toHaveBeenCalledOnce();
  expect(old.material).toHaveBeenCalledOnce();
  streamer.liveKeys = new Set(cache.keys());
  streamer.liveKeys.add('extra');
  add('extra', 1);
  streamer.trimLiveCache();
  expect(cache.size).toBe(25);
  streamer.liveKeys = new Set(['near', 'far']);
  add('near', 1_500_000);
  add('far', 1);
  streamer.trimLiveCache();
  expect([...cache.keys()]).toEqual(['near']);
  streamer.dispose();
});

it('schedules a complete live cone with debounce, two requests and cancellation', () => {
  const streamer = makeStreamer();
  const request = vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
  try {
    streamer.updateLiveConeTiles(1, 0, 0.014, 4, 2.6, 20, false);
    expect(request).not.toHaveBeenCalled();
    expect(streamer.liveKeys.size).toBe(s2QueryConeCells(1, 0, 0.014, 2.6, 6).length);
    expect(streamer.liveKeys.size).toBeGreaterThan(24);
    streamer.updateLiveConeTiles(1, 0, 0.014, 4, 2.6, 20, true);
    expect(request).toHaveBeenCalledTimes(2);
    streamer.updateLiveConeTiles(-1, 0, 0.014, 4, 2.6, 20, false);
    for (const [, init] of request.mock.calls) expect(init?.signal?.aborted).toBe(true);
  } finally {
    streamer.dispose();
    request.mockRestore();
  }
});
