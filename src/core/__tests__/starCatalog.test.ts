import { describe, expect, it } from 'vitest';
import { getDeepStarChunkUrl } from '../../config/tilesetUrls';
import { raDecToSceneDir } from '../deepSky';
import {
  bolometricCorrection,
  bvToRGB,
  bvToTemperature,
  computeStarPhysics,
  decodeBase64ToBytes,
  decodeStarBinary,
  spectralTypeToBV,
  type StarMetaV2,
} from '../starPhysics';
import { buildStarVertexShader, STAR_FRAGMENT_SHADER } from '../stars';
import type { DeepSkyObjectData } from '../../types';

async function readAssetBytes(filename: string): Promise<Uint8Array> {
  const fsMod = 'node:fs';
  const urlMod = 'node:url';
  const fs = (await import(/* @vite-ignore */ fsMod)) as {
    readFileSync: (p: string) => Uint8Array;
  };
  const url = (await import(/* @vite-ignore */ urlMod)) as {
    fileURLToPath: (u: URL) => string;
  };
  const filePath = url.fileURLToPath(new URL(`../../../public/assets/${filename}`, import.meta.url));
  return fs.readFileSync(filePath);
}

async function readAssetJson<T>(filename: string): Promise<T> {
  const bytes = await readAssetBytes(filename);
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}

describe('Star Catalog v2 (AT-HYG v4.0 + HYG v4.4 + IAU WGSN)', () => {
  it('computes accurate Stefan-Boltzmann astrophysics for iconic stars', () => {
    // Sun-like (G2V): M_V = 4.83 at 10 pc -> T ~ 5780 K, R ~ 1.0 R_sun, M ~ 1.0 M_sun
    const sun = computeStarPhysics(4.83, 10.0, 0.65, 'G2V');
    expect(sun.temperature).toBeGreaterThan(5600);
    expect(sun.temperature).toBeLessThan(6000);
    expect(sun.radius).toBeGreaterThan(0.9);
    expect(sun.radius).toBeLessThan(1.15);
    expect(sun.mass).toBeGreaterThan(0.85);
    expect(sun.mass).toBeLessThan(1.15);

    // Sirius (A0m): mag -1.44, dist 2.637 pc, ci 0.009 -> T ~ 9900 K, R ~ 1.5-2.1 R_sun
    const sirius = computeStarPhysics(-1.44, 2.637, 0.009, 'A0m...');
    expect(sirius.temperature).toBeGreaterThan(9000);
    expect(sirius.temperature).toBeLessThan(11000);
    expect(sirius.radius).toBeGreaterThan(1.3);
    expect(sirius.radius).toBeLessThan(2.3);

    // Betelgeuse (M2Ia supergiant): mag 0.45, dist 152.7 pc, ci 1.50 -> giant radius > 250 R_sun
    const betelgeuse = computeStarPhysics(0.45, 152.7, 1.5, 'M2IA');
    expect(betelgeuse.temperature).toBeGreaterThan(3400);
    expect(betelgeuse.temperature).toBeLessThan(4300);
    expect(betelgeuse.radius).toBeGreaterThan(250);
    expect(betelgeuse.mass).toBeGreaterThan(8);

    // Proxima Centauri (M5Ve red dwarf): mag 11.19, dist 1.302 pc, ci 2.10 -> tiny dwarf
    const proxima = computeStarPhysics(11.187, 1.302, 2.099, 'M5Ve');
    expect(proxima.temperature).toBeLessThan(3400);
    expect(proxima.radius).toBeGreaterThan(0.05);
    expect(proxima.radius).toBeLessThan(0.3);
    expect(proxima.mass).toBeLessThan(0.3);
  });

  it('maps spectral types and B-V indices to physically consistent colors', () => {
    expect(spectralTypeToBV('A0V')).toBeCloseTo(-0.02, 1);
    expect(spectralTypeToBV('G2 V')).toBeGreaterThan(0.6);
    expect(spectralTypeToBV('M2IA')).toBeGreaterThan(1.5);

    const [rBlue, , bBlue] = bvToRGB(-0.2);
    expect(bBlue).toBeGreaterThan(rBlue);
    const [rRed, , bRed] = bvToRGB(1.6);
    expect(rRed).toBeGreaterThan(bRed);

    expect(bvToTemperature(0.65)).toBeCloseTo(5780, -2);
    expect(bolometricCorrection(5778)).toBeLessThan(0);
    expect(bolometricCorrection(3000)).toBeLessThan(-1.5);
  });

  it('decodes all 5 generated WRST v2 binary chunks with monotonic magnitude sort', async () => {
    let totalStars = 0;
    for (let id = 0; id < 5; id++) {
      const buf = await readAssetBytes(`stars_data_${id}.bin`);
      const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
      const decoded = decodeStarBinary(ab);

      expect(decoded.version).toBe(2);
      expect(decoded.count).toBeGreaterThan(5000);
      totalStars += decoded.count;

      // Verify strict ascending magnitude sort (required by setDrawRange binary search)
      let sortViolations = 0;
      for (let i = 1; i < decoded.count; i++) {
        if (decoded.mags[i] < decoded.mags[i - 1]) sortViolations++;
      }
      expect(sortViolations).toBe(0);

      // Spot-check finite coordinates
      expect(Number.isFinite(decoded.rawXYZ[0])).toBe(true);
      expect(Number.isFinite(decoded.rawXYZ[(decoded.count - 1) * 3])).toBe(true);
    }

    // AT-HYG v4.0 mag 11 catalog should exceed 850k stars
    expect(totalStars).toBeGreaterThan(850_000);
  });

  it('contains all 748 asterism stars and key IAU named stars in Chunk 0', async () => {
    const meta0 = await readAssetJson<StarMetaV2>('stars_meta_0.json');
    const asterisms = await readAssetJson<Record<string, number[][]>>('asterisms_lines_all.json');

    expect(meta0.v).toBe(2);
    const conBytes = decodeBase64ToBytes(meta0.conB64);
    expect(conBytes.length).toBe(meta0.count);

    const hrIds = new Set<number>();
    const names = new Set<string>();
    for (const row of meta0.named) {
      if (row[1]) hrIds.add(row[1] as number);
      if (row[2]) names.add(row[2] as string);
    }

    // 100% of asterism vertices present in Chunk 0
    for (const segments of Object.values(asterisms)) {
      for (const seg of segments) {
        for (const id of seg) {
          expect(hrIds.has(id)).toBe(true);
        }
      }
    }

    // Official IAU named & iconic nearby stars
    expect(names.size).toBeGreaterThanOrEqual(600);
    for (const iconic of ['Sirius', 'Polaris', 'Betelgeuse', 'Rigel', 'Vega', 'Proxima Centauri']) {
      expect(names.has(iconic)).toBe(true);
    }
  });

  it('includes 3D Gaia DR3 space velocities on Chunks 0-2 for GPU proper motion (Paket C)', async () => {
    const buf0 = await readAssetBytes('stars_data_0.bin');
    const dec0 = decodeStarBinary(
      buf0.buffer.slice(buf0.byteOffset, buf0.byteOffset + buf0.byteLength) as ArrayBuffer
    );
    expect(dec0.velocitiesKmS).toBeDefined();
    expect(dec0.velocitiesKmS?.length).toBe(dec0.count * 3);

    // Sirius is index 0 (brightest star, ~17.6 km/s space speed)
    const vSirius = Math.hypot(
      dec0.velocitiesKmS![0],
      dec0.velocitiesKmS![1],
      dec0.velocitiesKmS![2]
    );
    expect(vSirius).toBeGreaterThan(10);
    expect(vSirius).toBeLessThan(30);

    // Deep Chunk 3 stays lean 16 B/star without velocity payload
    const buf3 = await readAssetBytes('stars_data_3.bin');
    const dec3 = decodeStarBinary(
      buf3.buffer.slice(buf3.byteOffset, buf3.byteOffset + buf3.byteLength) as ArrayBuffer
    );
    expect(dec3.velocitiesKmS).toBeUndefined();
  });

  it('validates Messier 110 + Galactic landmarks DSO catalog and J2000 projection (Paket B)', async () => {
    const dsos = await readAssetJson<DeepSkyObjectData[]>('deep_sky_objects.json');
    expect(dsos.length).toBe(114);

    const byId = new Map(dsos.map((d) => [d.id, d]));
    expect(byId.get('M31')?.name).toBe('Andromeda Galaxy');
    expect(byId.get('M42')?.category).toBe('nebula');
    expect(byId.get('Sgr A*')?.category).toBe('core');
    expect(byId.get('LMC')?.category).toBe('galaxy');

    // Verify Sgr A* projects onto Galactic Center (l=0, b=0) under the Milky Way IAU matrix
    const sgr = byId.get('Sgr A*')!;
    const [sx, sy, sz] = raDecToSceneDir(sgr.ra, sgr.dec);
    expect(Math.hypot(sx, sy, sz)).toBeCloseTo(1.0, 5);
    // Un-swizzle back to equatorial: eq = (sx, -sz, sy)
    const eq = [sx, -sz, sy];
    const galX = -0.0548755604 * eq[0] - 0.8734370902 * eq[1] - 0.4838350155 * eq[2];
    const galY = 0.4941094279 * eq[0] - 0.44482963 * eq[1] + 0.7469822445 * eq[2];
    const galZ = -0.867666149 * eq[0] - 0.1980763734 * eq[1] + 0.4559837762 * eq[2];
    expect(galX).toBeGreaterThan(0.999);
    expect(Math.abs(galY)).toBeLessThan(0.01);
    expect(Math.abs(galZ)).toBeLessThan(0.01);
  });

  it('registers Deep Gaia DR3 R2 chunks (5..8) exceeding 4.5M total 3D stars', async () => {
    const manifest = await readAssetJson<{
      totalStars: number;
      baseStars: number;
      deepGaiaStars: number;
      chunks: Array<{ id: number; count: number; remote?: boolean }>;
    }>('stars_manifest.json');

    expect(manifest.baseStars).toBeGreaterThan(850_000);
    expect(manifest.deepGaiaStars).toBeGreaterThan(3_500_000);
    expect(manifest.totalStars).toBeGreaterThan(4_500_000);

    const remoteChunks = manifest.chunks.filter((c) => c.remote);
    expect(remoteChunks.map((c) => c.id)).toEqual([5, 6, 7, 8]);
    for (const c of remoteChunks) {
      expect(c.count).toBeGreaterThan(500_000);
    }

    expect(getDeepStarChunkUrl('stars_data_5.bin')).toMatch(/\/stars\/stars_data_5\.bin$/);
  });

  it('enforces analytical erf sub-pixel PSF in star shaders to eliminate rotation flicker', () => {
    const vert = buildStarVertexShader(true);
    expect(vert).toContain('varying float vDesiredPt;');
    expect(vert).toContain('varying float vRenderPt;');
    expect(vert).toMatch(/float renderPt = (?:clamp\()?max\(desiredPt(?:\s*\*\s*quadMargin)?,\s*5\.\d+\)/);
    expect(STAR_FRAGMENT_SHADER).toContain('wrErfBox2D(pPx, sigmaCoreBox)');
    expect(STAR_FRAGMENT_SHADER).toContain('wrErfBox2D(pPx, sigmaHaloBox)');
    expect(STAR_FRAGMENT_SHADER).toContain('edgeFade = 1.0 - smoothstep(0.16, 0.25, r2Quad);');
  });

  it('prevents synthetic chunk-0 star IDs from colliding with Yale HR IDs used by asterisms', async () => {
    const meta = await readAssetJson<{
      count: number;
      named: Array<[number, number, ...unknown[]]>;
    }>('stars_meta_0.json');
    const asterisms = await readAssetJson<Record<string, number[][]>>('asterisms_lines_all.json');

    const idMap = new Map<number, number>();
    const syntheticIds = Array.from({ length: meta.count }, (_, i) => 1_000_000 + i);
    const realHr = new Map<number, number>();
    for (const row of meta.named) {
      const [idx, hr] = row;
      if (hr > 0) {
        syntheticIds[idx] = hr;
        realHr.set(hr, idx);
      }
    }
    for (let i = 0; i < syntheticIds.length; i++) {
      const key = syntheticIds[i];
      if (key > 0 && key < 100_000 && !idMap.has(key)) {
        idMap.set(key, i);
      }
    }

    let mismatched = 0;
    for (const strips of Object.values(asterisms)) {
      for (const strip of strips) {
        for (const hr of strip) {
          if (realHr.has(hr) && idMap.get(hr) !== realHr.get(hr)) {
            mismatched++;
          }
        }
      }
    }
    expect(mismatched).toBe(0);
  });
});
