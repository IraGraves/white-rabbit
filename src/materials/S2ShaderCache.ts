import * as THREE from 'three';
import type { AppRenderer } from '../core/rendererTypes';
import { S2AtmosphereLayer } from '../systems/lod/S2AtmosphereLayer';
import { S2HeightmapMaterial } from './S2HeightmapMaterial';

export interface S2ShaderVariantSpec {
  id: string;
  surfaceMode: 0 | 1 | 2;
  hasAlbedo: boolean;
  landingDetail: boolean;
}

const ORBITAL_VARIANTS: readonly S2ShaderVariantSpec[] = [
  { id: 'orbital_albedo_rock', surfaceMode: 0, hasAlbedo: true, landingDetail: false }, // Moon
  { id: 'orbital_rock', surfaceMode: 0, hasAlbedo: false, landingDetail: false }, // Mars, Mercury, Ceres, Vesta, moons
  { id: 'orbital_earth', surfaceMode: 1, hasAlbedo: false, landingDetail: false }, // Earth
  { id: 'orbital_smooth', surfaceMode: 2, hasAlbedo: false, landingDetail: false }, // Venus, Io, Europa
];

const LANDING_VARIANTS: readonly S2ShaderVariantSpec[] = [
  { id: 'landing_albedo_rock', surfaceMode: 0, hasAlbedo: true, landingDetail: true }, // Moon close-up
  { id: 'landing_rock', surfaceMode: 0, hasAlbedo: false, landingDetail: true }, // Mars, Mercury, Ceres, moons close-up
  { id: 'landing_earth', surfaceMode: 1, hasAlbedo: false, landingDetail: true }, // Earth close-up
  { id: 'landing_smooth', surfaceMode: 2, hasAlbedo: false, landingDetail: true }, // Venus, Io, Europa close-up
];

interface RendererShaderCacheState {
  anchorScene: THREE.Scene;
  dummyGeo: THREE.BufferGeometry;
  dummyTex: THREE.DataTexture;
  atmosphereAnchor: S2AtmosphereLayer | null;
  compiledIds: Set<string>;
  started: boolean;
  generation: number;
  orbitalDone: boolean;
  landingDone: boolean;
  totalCompileMs: number;
}

const rendererCaches = new WeakMap<AppRenderer, RendererShaderCacheState>();

function createDummyTileGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const uvs = new Float32Array([0, 0, 1, 0, 0, 1]);
  const skirts = new Float32Array([0, 0, 0]);
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute('aSkirt', new THREE.BufferAttribute(skirts, 1));
  return geom;
}

function createDummyTexture(): THREE.DataTexture {
  const tex = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

function getOrCreateCacheState(renderer: AppRenderer): RendererShaderCacheState {
  let state = rendererCaches.get(renderer);
  if (!state) {
    state = {
      anchorScene: new THREE.Scene(),
      dummyGeo: createDummyTileGeometry(),
      dummyTex: createDummyTexture(),
      atmosphereAnchor: null,
      compiledIds: new Set<string>(),
      started: false,
      generation: 1,
      orbitalDone: false,
      landingDone: false,
      totalCompileMs: 0,
    };
    rendererCaches.set(renderer, state);
  }
  return state;
}

function nextAnimationFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function compileBatchAsync(
  renderer: AppRenderer,
  batchRoot: THREE.Object3D,
  camera: THREE.Camera,
  targetScene?: THREE.Scene | null
): Promise<number> {
  const t0 = performance.now();
  const compileAsyncFn = (
    renderer as unknown as {
      compileAsync?: (
        scene: THREE.Object3D,
        camera: THREE.Camera,
        targetScene?: THREE.Scene | null
      ) => Promise<THREE.Object3D>;
    }
  ).compileAsync;

  if (typeof compileAsyncFn === 'function') {
    await compileAsyncFn.call(renderer, batchRoot, camera, targetScene ?? undefined);
  } else {
    renderer.compile(batchRoot, camera, targetScene ?? undefined);
  }
  return performance.now() - t0;
}

export interface WarmupS2ShadersOptions {
  /** Preferred surface mode to warm first (e.g. currently active planet). */
  prioritySurfaceMode?: 0 | 1 | 2;
  /** Whether the currently active planet uses a separate albedo texture (e.g. Moon). */
  priorityHasAlbedo?: boolean;
  /** Delay before starting Stage 2 (heavier landing-detail shaders) so initial orbit renders unblocked. */
  landingDelayMs?: number;
  /** Whether to pre-warm Stage 2 landing shaders in the background (default: true). */
  includeLanding?: boolean;
}

function orderVariants(
  variants: readonly S2ShaderVariantSpec[],
  prioritySurfaceMode?: 0 | 1 | 2,
  priorityHasAlbedo?: boolean
): S2ShaderVariantSpec[] {
  if (prioritySurfaceMode === undefined) return [...variants];
  return [...variants].sort((a, b) => {
    const scoreA =
      (a.surfaceMode === prioritySurfaceMode ? 2 : 0) +
      (priorityHasAlbedo !== undefined && a.hasAlbedo === priorityHasAlbedo ? 1 : 0);
    const scoreB =
      (b.surfaceMode === prioritySurfaceMode ? 2 : 0) +
      (priorityHasAlbedo !== undefined && b.hasAlbedo === priorityHasAlbedo ? 1 : 0);
    return scoreB - scoreA;
  });
}

/**
 * Asynchronously pre-compiles all S2 planetary shaders (orbital, atmosphere, and close-landing
 * variants) using Three.js `compileAsync` (`KHR_parallel_shader_compile`) and pins lightweight
 * anchor meshes per `WebGLRenderer` so `S2Tileset.dispose()` never evicts compiled GPU programs.
 */
export function warmupS2Shaders(
  renderer: AppRenderer,
  camera: THREE.Camera,
  targetScene?: THREE.Scene | null,
  options: WarmupS2ShadersOptions = {}
): Promise<void> {
  const state = getOrCreateCacheState(renderer);
  if (state.started) {
    return Promise.resolve();
  }
  state.started = true;
  const gen = state.generation;

  const {
    prioritySurfaceMode,
    priorityHasAlbedo,
    landingDelayMs = 900,
    includeLanding = true,
  } = options;

  const warmVariant = async (spec: S2ShaderVariantSpec): Promise<void> => {
    if (state.generation !== gen || state.compiledIds.has(spec.id)) return;

    const mat = new S2HeightmapMaterial(
      {
        uHeightMap: { value: state.dummyTex },
        uColorMap: { value: state.dummyTex },
        uAlbedoMap: { value: spec.hasAlbedo ? state.dummyTex : null },
        uHasAlbedo: { value: spec.hasAlbedo },
        uDetailMap: { value: state.dummyTex },
        uHasDetailMap: { value: true },
        uSurfaceMode: { value: spec.surfaceMode },
        uNightLightsMap: { value: spec.surfaceMode === 1 ? state.dummyTex : null },
        uHasNightLights: { value: false },
      },
      { landingDetail: spec.landingDetail }
    );

    const mesh = new THREE.Mesh(state.dummyGeo, mat);
    mesh.name = `s2_shader_anchor_${spec.id}`;
    mesh.frustumCulled = false;

    // Compile each variant in its own mini-batch so parallel compile never stalls a frame,
    // then keep the mesh inside anchorScene so Three.js WebGLPrograms keeps usedTimes >= 1 forever.
    const batch = new THREE.Scene();
    batch.add(mesh);

    try {
      const elapsed = await compileBatchAsync(renderer, batch, camera, targetScene);
      if (state.generation !== gen) {
        mat.dispose();
        return;
      }
      state.anchorScene.add(mesh);
      state.compiledIds.add(spec.id);
      state.totalCompileMs += elapsed;
    } catch (err) {
      mat.dispose();
      console.warn(`[S2ShaderCache] Warmup failed for ${spec.id}:`, err);
    }
  };

  const warmAtmosphere = async (): Promise<void> => {
    if (state.generation !== gen || state.compiledIds.has('atmosphere')) return;
    try {
      const atmo = new S2AtmosphereLayer('earth');
      const batch = new THREE.Scene();
      batch.add(atmo.group);
      const elapsed = await compileBatchAsync(renderer, batch, camera, targetScene);
      if (state.generation !== gen) {
        atmo.dispose();
        return;
      }
      state.atmosphereAnchor = atmo;
      state.anchorScene.add(atmo.group);
      state.compiledIds.add('atmosphere');
      state.totalCompileMs += elapsed;
    } catch (err) {
      console.warn('[S2ShaderCache] Atmosphere warmup failed:', err);
    }
  };

  return (async () => {
    // Let the very first frame paint before queuing background shader compilations
    await nextAnimationFrame();
    if (state.generation !== gen) return;

    // Stage 1: Lightweight orbital shaders + atmosphere (fast, makes all 20 planet switches instant)
    const orbitalList = orderVariants(ORBITAL_VARIANTS, prioritySurfaceMode, priorityHasAlbedo);
    for (const spec of orbitalList) {
      if (state.generation !== gen) return;
      await warmVariant(spec);
      await nextAnimationFrame();
    }
    await warmAtmosphere();
    if (state.generation !== gen) return;
    state.orbitalDone = true;

    if (!includeLanding) return;

    // Stage 2: Heavier close-landing shaders (deferred so initial planet orbit loads at full speed)
    if (landingDelayMs > 0) {
      await waitMs(landingDelayMs);
    }
    if (state.generation !== gen) return;

    const landingList = orderVariants(LANDING_VARIANTS, prioritySurfaceMode, priorityHasAlbedo);
    for (const spec of landingList) {
      if (state.generation !== gen) return;
      await warmVariant(spec);
      await nextAnimationFrame();
      await nextAnimationFrame();
    }
    if (state.generation === gen) {
      state.landingDone = true;
    }
  })();
}

/**
 * Drops stale anchor references after a WebGL context loss/restore so programs
 * can be cleanly re-compiled in the new context.
 */
export function resetS2ShaderCache(renderer: AppRenderer): void {
  const existing = rendererCaches.get(renderer);
  if (existing) {
    existing.generation++;
  }
  rendererCaches.delete(renderer);
}

export function getS2ShaderCacheStats(renderer: AppRenderer): {
  started: boolean;
  orbitalDone: boolean;
  landingDone: boolean;
  compiledCount: number;
  compiledIds: string[];
  totalCompileMs: number;
} {
  const state = rendererCaches.get(renderer);
  if (!state) {
    return {
      started: false,
      orbitalDone: false,
      landingDone: false,
      compiledCount: 0,
      compiledIds: [],
      totalCompileMs: 0,
    };
  }
  return {
    started: state.started,
    orbitalDone: state.orbitalDone,
    landingDone: state.landingDone,
    compiledCount: state.compiledIds.size,
    compiledIds: Array.from(state.compiledIds),
    totalCompileMs: Math.round(state.totalCompileMs),
  };
}
