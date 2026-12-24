import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader';
import type { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

import { S2Tile, TILE_STATE } from './S2Tile';
import { TileFrame } from './TileFrame';
import { RequestScheduler } from './RequestScheduler';
import { gltfDirToS2FaceUv, sampleProceduralLandingHeightMeters } from './S2TerrainHeight';
import { resetS2ShaderCache } from '../../materials/S2ShaderCache';
import { textureManager } from '../../managers/TextureManager';
import { getActiveQualitySettings, isMotionLodActive } from '../qualityProfile';
import { getCameraMode } from '../../features/cameraNavigation';
import { asThreeRenderer, type AppRenderer } from '../rendererTypes';

interface SharedS2RendererPool {
  dracoLoader: DRACOLoader;
  ktx2Loader: KTX2Loader;
  templateGeometry: THREE.BufferGeometry | null;
  virtualTemplateGeometry: THREE.BufferGeometry | null;
  earthTemplateGeometry: THREE.BufferGeometry | null;
  detailMap: THREE.Texture | null;
  detailMapLoading: boolean;
  detailListeners: Array<(tex: THREE.Texture) => void>;
  nightLightsMap: THREE.Texture | null;
  nightLightsLoading: boolean;
  nightLightsListeners: Array<(tex: THREE.Texture) => void>;
  earthCloudMap: THREE.Texture | null;
  earthCloudLoading: boolean;
  earthCloudListeners: Array<(tex: THREE.Texture) => void>;
  earthLiveCloudMap: THREE.Texture | null;
  earthLiveCloudLoading: boolean;
  earthLiveCloudListeners: Array<(tex: THREE.Texture) => void>;
  earthSeasonsMap: THREE.Texture | null;
  earthSeasonsLoading: boolean;
  earthSeasonsListeners: Array<(tex: THREE.Texture) => void>;
}

const sharedRendererPools = new WeakMap<AppRenderer, SharedS2RendererPool>();

function getSharedRendererPool(renderer: AppRenderer): SharedS2RendererPool {
  let pool = sharedRendererPools.get(renderer);
  if (!pool) {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');

    // Reuse TextureManager's shared Basis WASM worker pool (capped at 6 workers) instead of spawning
    // a duplicate 12-worker pool, cutting Basis transcoder RAM nearly in half.
    const ktx2Loader = textureManager.ktx2Loader;
    ktx2Loader.setTranscoderPath('/basis/');
    ktx2Loader.detectSupport(asThreeRenderer(renderer));

    pool = {
      dracoLoader,
      ktx2Loader,
      templateGeometry: null,
      virtualTemplateGeometry: null,
      earthTemplateGeometry: null,
      detailMap: null,
      detailMapLoading: false,
      detailListeners: [],
      nightLightsMap: null,
      nightLightsLoading: false,
      nightLightsListeners: [],
      earthCloudMap: null,
      earthCloudLoading: false,
      earthCloudListeners: [],
      earthLiveCloudMap: null,
      earthLiveCloudLoading: false,
      earthLiveCloudListeners: [],
      earthSeasonsMap: null,
      earthSeasonsLoading: false,
      earthSeasonsListeners: [],
    };
    sharedRendererPools.set(renderer, pool);
  }
  return pool;
}

function resetSharedRendererGpuResources(renderer: AppRenderer): void {
  const pool = sharedRendererPools.get(renderer);
  if (pool) {
    // Drop old GPU references after context loss without calling .dispose() on dead handles
    pool.templateGeometry = null;
    pool.virtualTemplateGeometry = null;
    pool.earthTemplateGeometry = null;
    pool.detailMap = null;
    pool.detailMapLoading = false;
    pool.detailListeners = [];
    pool.nightLightsMap = null;
    pool.nightLightsLoading = false;
    pool.nightLightsListeners = [];
    pool.earthCloudMap = null;
    pool.earthCloudLoading = false;
    pool.earthCloudListeners = [];
    pool.earthLiveCloudMap = null;
    pool.earthLiveCloudLoading = false;
    pool.earthLiveCloudListeners = [];
    pool.earthSeasonsMap = null;
    pool.earthSeasonsLoading = false;
    pool.earthSeasonsListeners = [];
    pool.ktx2Loader.detectSupport(asThreeRenderer(renderer));
  }
  resetS2ShaderCache(renderer);
}

export class S2Tileset {
  public rootTiles: S2Tile[] = [];
  public baseUrl: string;
  public cacheVersion: string = '';
  public scene: THREE.Object3D;
  public camera: THREE.Camera;
  public sunDirection: THREE.Vector3 = new THREE.Vector3(1, 1, 1).normalize();
  public sunIntensity: number = 2.2;
  public ambientIntensity: number = 0.008;
  public headlampIntensity: number = 0.0;
  public headlampColor: THREE.Color = new THREE.Color(0xf4f8ff);
  public shading = {
    roughness: 0.95,
    regolithFactor: 0.35,
    reliefStrength: 1.0,
    normalSharpness: 0.88,
    microBumpStrength: 0.34,
    selfShadowStrength: 0.85,
    detailStrength: 0.75,
    surfaceMode: 0, // 0 = cratered rock/regolith, 1 = Earth (ocean + craterless land), 2 = craterless volcanic/ice
  };
  /** Quality-tier-resolved effective shader LOD parameters (skips heavy self-shadow & 3x crater loops on Performance tier). */
  public effectiveNormalSharpness: number = 0.88;
  public effectiveSelfShadowStrength: number = 0.85;
  public effectiveProceduralStrength: number = 1.0;
  public elapsedTime: number = 0;

  // Virtual procedural landing sub-tiles (L7..L11) for close surface approach & landing
  public virtualLanding = {
    enabled: true,
    maxZoom: 11,
    displacementStrength: 1.0,
  };

  private virtualBuildsThisFrame: number = 0;
  private readonly maxVirtualBuildsPerFrame: number = 24;

  // Dirty-tracking version for shared shader uniforms (sun, shading, debug flags)
  // so S2Tile.update() skips ~17 redundant uniform writes per tile on unchanged frames.
  public uniformVersion: number = 1;
  private lastUniformSig: string = '';

  public detailMap: THREE.Texture | null = null;
  public nightLightsMap: THREE.Texture | null = null;
  public hasPerTileNightLights: boolean = false;
  public nightLightsIntensity: number = 1.0;
  public earthCloudMap: THREE.Texture | null = null;
  public earthLiveCloudMap: THREE.Texture | null = null;
  public useLiveClouds: boolean = false;
  public cloudDriftCycles: number = 0.0;
  public cloudShadowStrength: number = 0.88;
  public earthSeasonsMap: THREE.Texture | null = null;
  public seasonMonth: number = 6.0; // Continuous month [0..12): 0.0=Jan 15, 6.0=Jul 15 (matches world.200407 base)
  public seasonsEnabled: boolean = true;
  public cutawayEnabled: boolean = false;
  public eclipseOccluder: THREE.Vector4 = new THREE.Vector4(0, 0, 0, 0);
  public eclipseSunDirLocal: THREE.Vector3 = new THREE.Vector3(1, 0, 0);
  public eclipseParams: THREE.Vector3 = new THREE.Vector3(0.00465, 0.0, 0.0);
  private tilesetJsonLoaded: boolean = false;

  public scheduler: RequestScheduler;

  // Loaders
  private renderer: AppRenderer;
  private gltfLoader: GLTFLoader;
  private dracoLoader: DRACOLoader;
  private ktx2Loader: KTX2Loader;
  private disposed: boolean = false;
  private paused: boolean = false;
  private pausedMaxZoom: number = 0;
  // Per-face real max zoom & subtree depth read dynamically from tileset.json (defaults Z0..6, subtree=5)
  public faceMaxZoom: number[] = [6, 6, 6, 6, 6, 6];
  public faceSubtreeLevels: number[] = [5, 5, 5, 5, 5, 5];

  // Config
  // geometricError in tileset.json is ~81.6x texel size; SSE=38 maintains >2.1x physical-pixel
  // supersampling (crisp L6 on Earth <1500 km and L7 on Mars <800 km) while preventing mid-orbit
  // 500+ tile over-subdivision at 2,500-3,500 km altitude.
  public maxScreenSpaceError: number = 38;
  public maxScreenSpaceErrorHysteresis: number = 1.2; // 20% leeway
  /** Smooth reveal crossfade opacity (0..1) controlled by S2BodyGlobe when transitioning from proxy sphere. */
  public revealOpacity: number = 1.0;

  // Stats
  public stats = {
    loaded: 0,
    visible: 0,
    refined: 0, // Hidden parents
    memory: 0,
    culledHorizon: 0,
    culledFrustum: 0,
    culledSSE: 0, // Leaf by error
  };

  public tileFormat: 'standard' | 'proprietary_heightmap' = 'standard';
  public demUvExact: boolean = false;
  public tileCacheQuery: string = '';
  public templateGeometry: THREE.BufferGeometry | null = null;
  public virtualTemplateGeometry: THREE.BufferGeometry | null = null;
  public earthTemplateGeometry: THREE.BufferGeometry | null = null;
  private currentAltitudeMeters: number = Number.POSITIVE_INFINITY;

  // Optimization: Reusable objects (all culling runs in planet-local meter space)
  private frustum: THREE.Frustum = new THREE.Frustum();
  private guardFrustum: THREE.Frustum = new THREE.Frustum(); // Slightly larger for pre-fetching
  private projScreenMatrix: THREE.Matrix4 = new THREE.Matrix4();
  private guardProjMatrix: THREE.Matrix4 = new THREE.Matrix4();
  private guardViewProjMatrix: THREE.Matrix4 = new THREE.Matrix4();
  private invWorldMatrix: THREE.Matrix4 = new THREE.Matrix4();
  private localViewMatrix: THREE.Matrix4 = new THREE.Matrix4();
  private localCamPos: THREE.Vector3 = new THREE.Vector3();
  private tempVec3: THREE.Vector3 = new THREE.Vector3();
  private tempClosestPoint: THREE.Vector3 = new THREE.Vector3();

  public debug = {
    showBoundingBoxes: false,
    wireframe: false,
    globalContentScale: 1.0,
    colorByLevel: false,
    showNormals: false,
    showOccPoints: false,
    consoleOutput: false,
    enableHorizonCulling: true,
    horizonCullSafetyFactor: 1.05,
    disableHeightmap: false,
    enablePanSharpening: true,
    colorSmoothness: 2.0, // 0 = raw bilinear, 1 = cubic B-spline, 2 = smooth ETC1S de-blocking
    polarUvMode: 0, // 0-7: Different UV transformations for polar faces
    cacheBust: false, // Disabled by default so browser HTTP cache speeds up revisiting tiles
  };

  public persistence = {
    priorityLoadLevel: 0,
    cancellationThreshold: 0,
    unloadThreshold: 2,
  };

  // Planetary ellipsoid radii in GLTF Y-up scene frame: (Rx_eq, Rz_polar, Ry_eq)
  // Populated dynamically from tileset.json asset.extras.ellipsoidRadii (defaults to Moon).
  public ellipsoidRadii: THREE.Vector3 = new THREE.Vector3(1738140, 1735970, 1738140);
  public meanRadius: number = 1737400;
  public onLoaded?: (tileset: S2Tileset) => void;

  public performance = {
    maxActiveDownloads: 16,
    maxCacheSize:
      typeof window !== 'undefined' &&
      (window.innerWidth <= 768 ||
        ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4)
        ? 320
        : 800,
    unloadTimeFrames: 360, // ~6 seconds @ 60fps
    guardFrustumRatio: 1.25, // 25% wider frustum: preloads surrounding L2/L4/L5/L6 ring without flooding 100+ off-screen tiles
  };

  // Per-frame cache of patch priority scores (L5 quadrants for L6 tiles) so quadrants finish cleanly
  private patchScoreCache: Map<S2Tile, number> = new Map();

  constructor(
    scene: THREE.Object3D,
    camera: THREE.Camera,
    baseUrl: string,
    renderer: AppRenderer,
    cacheVersion = ''
  ) {
    this.scene = scene;
    this.camera = camera;
    this.baseUrl = baseUrl;
    this.cacheVersion = cacheVersion;
    this.renderer = renderer;

    this.scheduler = new RequestScheduler(this.performance.maxActiveDownloads);

    // Reuse shared per-renderer KTX2/DRACO WASM worker pools so switching planets never
    // tears down and respawns up to 12 Basis transcoder workers or reloads shared GPU assets.
    const pool = getSharedRendererPool(renderer);
    this.gltfLoader = new GLTFLoader();
    this.dracoLoader = pool.dracoLoader;
    this.ktx2Loader = pool.ktx2Loader;
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
    this.gltfLoader.setKTX2Loader(this.ktx2Loader);

    // Register custom extension to handle heightmap textures without errors
    // This prevents GLTFLoader from trying to decode our raw binary heightmap as an image
    // Note: register() exists at runtime but isn't in @types/three, so we cast to any
    (this.gltfLoader as any).register((parser: any) => {
      return {
        name: 'S2_heightmap_extension',
        loadTexture: async (textureIndex: number): Promise<THREE.Texture | null> => {
          const json = parser.json;
          const textureDef = json.textures?.[textureIndex];
          if (!textureDef) return null;

          const source = json.images?.[textureDef.source];
          if (!source) return null;

          // Check if this is our custom heightmap format (raw or deflate-compressed)
          if (
            source.mimeType === 'image/x-s2-heightmap' ||
            source.mimeType === 'image/x-s2-heightmap-deflate'
          ) {
            // Return a 1x1 dummy texture - the actual heightmap is loaded
            // separately in S2Tile.handleLoadedGltf via buffer access
            const dummyTexture = new THREE.DataTexture(
              new Uint8Array([0, 0, 0, 255]),
              1,
              1,
              THREE.RGBAFormat
            );
            dummyTexture.needsUpdate = true;
            return dummyTexture;
          }

          // Return null to let default loader handle standard textures
          return null;
        },
      };
    });

    this.loadDetailTexture();
    this.loadTileset();
  }

  private loadDetailTexture() {
    const pool = getSharedRendererPool(this.renderer);
    if (pool.detailMap) {
      this.detailMap = pool.detailMap;
      return;
    }

    const onReady = (tex: THREE.Texture) => {
      if (!this.disposed) {
        this.detailMap = tex;
      }
    };
    pool.detailListeners.push(onReady);

    if (pool.detailMapLoading) return;
    pool.detailMapLoading = true;

    const loader = new THREE.TextureLoader();
    loader.load(
      '/assets/textures/regolith_detail.webp',
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.anisotropy = 8;
        tex.colorSpace = THREE.NoColorSpace;
        tex.needsUpdate = true;
        pool.detailMap = tex;
        pool.detailMapLoading = false;
        const listeners = pool.detailListeners.splice(0);
        for (const fn of listeners) fn(tex);
      },
      undefined,
      (err) => {
        pool.detailMapLoading = false;
        pool.detailListeners.length = 0;
        console.warn('S2Tileset: Optional regolith detail texture unavailable', err);
      }
    );
  }

  private ensureNightLightsTexture() {
    if (this.nightLightsMap || this.disposed) return;
    const pool = getSharedRendererPool(this.renderer);
    if (pool.nightLightsMap) {
      this.nightLightsMap = pool.nightLightsMap;
      return;
    }

    const onReady = (tex: THREE.Texture) => {
      if (!this.disposed) {
        this.nightLightsMap = tex;
      }
    };
    if (!pool.nightLightsListeners.includes(onReady)) {
      pool.nightLightsListeners.push(onReady);
    }

    if (pool.nightLightsLoading) return;
    pool.nightLightsLoading = true;

    pool.ktx2Loader.load(
      '/assets/textures/highres/earth_lights_8k.ktx2',
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 8;
        tex.colorSpace = THREE.NoColorSpace;
        tex.flipY = false;
        tex.needsUpdate = true;
        pool.nightLightsMap = tex;
        pool.nightLightsLoading = false;
        const listeners = pool.nightLightsListeners.splice(0);
        for (const fn of listeners) fn(tex);
      },
      undefined,
      (err) => {
        pool.nightLightsLoading = false;
        pool.nightLightsListeners.length = 0;
        console.warn('S2Tileset: Optional 8K Earth night-lights KTX2 unavailable', err);
      }
    );
  }

  private ensureEarthCloudTexture() {
    if (this.earthCloudMap || this.disposed) return;
    const pool = getSharedRendererPool(this.renderer);
    if (pool.earthCloudMap) {
      this.earthCloudMap = pool.earthCloudMap;
      return;
    }

    const onReady = (tex: THREE.Texture) => {
      if (!this.disposed) {
        this.earthCloudMap = tex;
      }
    };
    if (!pool.earthCloudListeners.includes(onReady)) {
      pool.earthCloudListeners.push(onReady);
    }

    if (pool.earthCloudLoading) return;
    pool.earthCloudLoading = true;

    pool.ktx2Loader.load(
      '/assets/textures/highres/earth_clouds_8k.ktx2',
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 8;
        tex.colorSpace = THREE.NoColorSpace;
        tex.flipY = false;
        tex.needsUpdate = true;
        pool.earthCloudMap = tex;
        pool.earthCloudLoading = false;
        const listeners = pool.earthCloudListeners.splice(0);
        for (const fn of listeners) fn(tex);
      },
      undefined,
      (err) => {
        pool.earthCloudLoading = false;
        pool.earthCloudListeners.length = 0;
        console.warn('S2Tileset: Optional 8K Earth clouds KTX2 unavailable', err);
      }
    );
  }

  private ensureEarthLiveCloudTexture() {
    if (this.earthLiveCloudMap || this.disposed) return;
    const pool = getSharedRendererPool(this.renderer);
    if (pool.earthLiveCloudMap) {
      this.earthLiveCloudMap = pool.earthLiveCloudMap;
      return;
    }

    const onReady = (tex: THREE.Texture) => {
      if (!this.disposed) {
        this.earthLiveCloudMap = tex;
      }
    };
    if (!pool.earthLiveCloudListeners.includes(onReady)) {
      pool.earthLiveCloudListeners.push(onReady);
    }

    if (pool.earthLiveCloudLoading) return;
    pool.earthLiveCloudLoading = true;

    // Served from our own Cloudflare R2 mirror (refreshed every 3h by Cron Worker);
    // cache-bucketed per 30 min so browser CDN stays fast while picking up fresh passes automatically.
    const cacheBucket = Math.floor(Date.now() / (30 * 60 * 1000));
    const url = `https://tiles.whiterabbit.vision/live/earth_clouds_live.jpg?t=${cacheBucket}`;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      url,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.anisotropy = 8;
        tex.colorSpace = THREE.NoColorSpace;
        tex.flipY = true;
        tex.needsUpdate = true;
        pool.earthLiveCloudMap = tex;
        pool.earthLiveCloudLoading = false;
        const listeners = pool.earthLiveCloudListeners.splice(0);
        for (const fn of listeners) fn(tex);
      },
      undefined,
      (err) => {
        pool.earthLiveCloudLoading = false;
        pool.earthLiveCloudListeners.length = 0;
        console.warn('S2Tileset: Live mirrored Earth clouds unavailable, keeping NASA 8K clouds', err);
      }
    );
  }

  private ensureEarthSeasonsTexture() {
    if (this.earthSeasonsMap || this.disposed) return;
    const pool = getSharedRendererPool(this.renderer);
    if (pool.earthSeasonsMap) {
      this.earthSeasonsMap = pool.earthSeasonsMap;
      return;
    }

    const onReady = (tex: THREE.Texture) => {
      if (!this.disposed) {
        this.earthSeasonsMap = tex;
      }
    };
    if (!pool.earthSeasonsListeners.includes(onReady)) {
      pool.earthSeasonsListeners.push(onReady);
    }

    if (pool.earthSeasonsLoading) return;
    pool.earthSeasonsLoading = true;

    pool.ktx2Loader.load(
      '/assets/textures/highres/earth_seasons_12m.ktx2',
      (tex) => {
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.flipY = false;
        tex.needsUpdate = true;
        pool.earthSeasonsMap = tex;
        pool.earthSeasonsLoading = false;
        const listeners = pool.earthSeasonsListeners.splice(0);
        for (const fn of listeners) fn(tex);
      },
      undefined,
      (err) => {
        pool.earthSeasonsLoading = false;
        pool.earthSeasonsListeners.length = 0;
        console.warn('S2Tileset: Optional 12-month Earth seasons KTX2 unavailable', err);
      }
    );
  }

  private async loadTileset() {
    try {
      const manifestUrl = this.cacheVersion
        ? `${this.baseUrl}/tileset.json?v=${this.cacheVersion}`
        : `${this.baseUrl}/tileset.json`;
      const response = await fetch(manifestUrl);
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || contentType.includes('text/html')) {
        // Tileset not yet built or deployed -> stay silently on the fallback sphere
        return;
      }
      const json = await response.json();
      if (this.disposed) return;
      this.tilesetJsonLoaded = true;
      if (json.asset?.extras?.hasPerTileNightLights) {
        this.hasPerTileNightLights = true;
      }

      // Read planetary ellipsoid radii from tileset.json (ECEF [Rx, Ry, Rz] -> GLTF Y-up [Rx, Rz, Ry])
      const rawRadii = json.asset?.extras?.ellipsoidRadii;
      if (Array.isArray(rawRadii) && rawRadii.length === 3) {
        const [rx, ry, rz] = rawRadii.map(Number);
        if (rx > 1000 && ry > 1000 && rz > 1000) {
          this.ellipsoidRadii.set(rx, rz, ry);
          this.meanRadius = (rx + ry + rz) / 3.0;
        }
      }

      // Check for proprietary format & exact 259-px DEM sub-pixel layout in extras
      this.demUvExact = json.asset?.extras?.demUvLayout === 'exact_259';
      const buildStamp = json.asset?.extras?.buildStamp;
      this.tileCacheQuery = buildStamp
        ? `?v=${buildStamp}`
        : this.demUvExact
          ? '?v=exact259'
          : '';
      if (json.asset?.extras?.tileFormat === 'proprietary_heightmap') {
        this.tileFormat = 'proprietary_heightmap';
        // Reuse shared template geometry (128x128 quads + outer edge skirts) per renderer
        const pool = getSharedRendererPool(this.renderer);
        if (!pool.templateGeometry) {
          pool.templateGeometry = S2Tileset.createTemplateGeometryWithSkirts(128);
        }
        if (!pool.virtualTemplateGeometry) {
          pool.virtualTemplateGeometry = S2Tileset.createTemplateGeometryWithSkirts(64);
        }
        if (!pool.earthTemplateGeometry) {
          pool.earthTemplateGeometry = S2Tileset.createTemplateGeometryWithSkirts(32);
        }
        this.templateGeometry = pool.templateGeometry;
        this.virtualTemplateGeometry = pool.virtualTemplateGeometry;
        this.earthTemplateGeometry = pool.earthTemplateGeometry;
      }

      const children = json.root.children as any[];
      if (!children || children.length === 0) {
        console.error('Invalid tileset.json: No children found');
        return;
      }

      for (const child of children) {
        // Identify Face from URI (content/{face}/...)
        const uri = child.content.uri as string;
        const faceMatch = uri.match(/content\/(\d)\//);
        if (!faceMatch) continue;
        const face = parseInt(faceMatch[1]);

        // Read per-face real zoom depth & subtreeLevels dynamically so Z4/Z5/Z6/Z7 planets all work seamlessly
        const implicit = child.implicitTiling;
        if (implicit) {
          if (typeof implicit.availableLevels === 'number' && implicit.availableLevels >= 1) {
            this.faceMaxZoom[face] = implicit.availableLevels - 1;
          }
          if (typeof implicit.subtreeLevels === 'number' && implicit.subtreeLevels >= 1) {
            this.faceSubtreeLevels[face] = implicit.subtreeLevels;
          }
        }

        const error = child.geometricError;

        // Read Heights from Region [W, S, E, N, min, max]
        let minH = -10000;
        let maxH = 10000;
        if (child.boundingVolume?.region?.length >= 6) {
          minH = child.boundingVolume.region[4];
          maxH = child.boundingVolume.region[5];
        }

        // Read OccPoint from Extras and Swizzle to Scene Coordinates (Y-up)
        let occPoint: THREE.Vector3 | null = null;
        if (child.extras?.occPoint) {
          const [ex, ey, ez] = child.extras.occPoint;
          // console.log(`[Debug Roots] Face ${face} JSON occPoint: [${ex}, ${ey}, ${ez}]`);
          // S2Geometry Swizzle: x->x, y->-z, z->y  (Wait, S2Geometry was x, z, -y)
          // let x = 0, y = 0, z = 0; -> target.set(x, z, -y)
          // So Scene X = ECEF X
          // Scene Y = ECEF Z
          // Scene Z = -ECEF Y
          occPoint = new THREE.Vector3(ex, ez, -ey);
        } else {
          console.warn(`[Debug Roots] Face ${face} MISSING occPoint in extras!`);
        }

        const rootTile = new S2Tile(this, null, face, 0, 0, 0, error, minH, maxH, occPoint);
        // If occPoint was missing, S2Tile might calculate a default, but we expect it in JSON now.
        rootTile.isSubtreeRoot = true;

        this.rootTiles.push(rootTile);
      }

      // Sort roots by face index just to be deterministic
      this.rootTiles.sort((a, b) => a.face - b.face);

      // Immediately prefetch all 6 tiny root subtrees in parallel (saves a full startup round-trip)
      for (const root of this.rootTiles) {
        root.loadSubtree();
      }

      this.onLoaded?.(this);
    } catch (e) {
      // Missing/unavailable tileset -> stay gracefully on fallback sphere without spamming errors
      console.warn(`S2Tileset unavailable at ${this.baseUrl}:`, e);
    }
  }

  /**
   * Builds a shared (segments x segments) unit plane with outward-facing edge skirts.
   * Each vertex carries `aSkirt` (0 for surface vertices, 1 for skirt rim vertices)
   * so S2HeightmapMaterial can drop skirt vertices radially inward to seal LOD/corner cracks.
   */
  private static createTemplateGeometryWithSkirts(segments: number): THREE.BufferGeometry {
    const base = new THREE.PlaneGeometry(1, 1, segments, segments);
    const gridW = segments + 1;
    const baseVertCount = gridW * gridW;
    const skirtVertCount = 4 * gridW;
    const totalVerts = baseVertCount + skirtVertCount;

    const srcPos = base.attributes.position.array as Float32Array;
    const srcUv = base.attributes.uv.array as Float32Array;
    const srcIndex = base.index!.array;

    const positions = new Float32Array(totalVerts * 3);
    const uvs = new Float32Array(totalVerts * 2);
    const skirts = new Float32Array(totalVerts); // 0.0 for surface, 1.0 for skirt rim

    positions.set(srcPos, 0);
    uvs.set(srcUv, 0);

    const skirtTriIndices: number[] = [];
    let nextVert = baseVertCount;

    const addEdgeSkirt = (edgeIndices: number[], flipWinding: boolean) => {
      const startSkirt = nextVert;
      for (let i = 0; i < edgeIndices.length; i++) {
        const srcIdx = edgeIndices[i];
        positions[nextVert * 3] = srcPos[srcIdx * 3];
        positions[nextVert * 3 + 1] = srcPos[srcIdx * 3 + 1];
        positions[nextVert * 3 + 2] = srcPos[srcIdx * 3 + 2];
        uvs[nextVert * 2] = srcUv[srcIdx * 2];
        uvs[nextVert * 2 + 1] = srcUv[srcIdx * 2 + 1];
        skirts[nextVert] = 1.0;
        nextVert++;
      }

      for (let i = 0; i < edgeIndices.length - 1; i++) {
        const a = edgeIndices[i];
        const b = edgeIndices[i + 1];
        const sa = startSkirt + i;
        const sb = startSkirt + i + 1;
        if (!flipWinding) {
          skirtTriIndices.push(a, b, sa, b, sb, sa);
        } else {
          skirtTriIndices.push(a, sa, b, b, sa, sb);
        }
      }
    };

    const topEdge: number[] = [];
    const bottomEdge: number[] = [];
    const leftEdge: number[] = [];
    const rightEdge: number[] = [];

    for (let i = 0; i < gridW; i++) {
      topEdge.push(i); // iy = 0, ix = 0..segments
      bottomEdge.push(segments * gridW + i); // iy = segments, ix = 0..segments
      leftEdge.push(i * gridW); // ix = 0, iy = 0..segments
      rightEdge.push(i * gridW + segments); // ix = segments, iy = 0..segments
    }

    // Verified outward CCW windings for FrontSide rendering
    addEdgeSkirt(topEdge, false);
    addEdgeSkirt(bottomEdge, true);
    addEdgeSkirt(leftEdge, true);
    addEdgeSkirt(rightEdge, false);

    const indices = new Uint32Array(srcIndex.length + skirtTriIndices.length);
    indices.set(srcIndex, 0);
    indices.set(skirtTriIndices, srcIndex.length);

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.setAttribute('aSkirt', new THREE.BufferAttribute(skirts, 1));
    geom.setIndex(new THREE.BufferAttribute(indices, 1));
    base.dispose();
    return geom;
  }

  public handleContextRestore() {
    console.warn('S2Tileset: WebGL Context Restored. Clearing state...');
    this.scheduler.clear();

    // Drop all old references. We cannot safely dispose() them because
    // they reference the OLD context, and trying to delete them in the NEW context
    // might throw INVALID_OPERATION or be undefined.
    // The browser automatically wipes VRAM on context loss, so we just need
    // to clear our JS references.
    this.rootTiles = [];
    this.lruCache.clear();
    this.detailMap = null;
    this.nightLightsMap = null;
    this.earthCloudMap = null;
    this.earthLiveCloudMap = null;
    this.earthSeasonsMap = null;
    this.templateGeometry = null;
    this.virtualTemplateGeometry = null;
    this.earthTemplateGeometry = null;
    resetSharedRendererGpuResources(this.renderer);
    this.stats.loaded = 0;
    this.stats.visible = 0;
    this.stats.memory = 0;

    // Restart
    this.loadDetailTexture();
    this.loadTileset();
  }

  public frameCount: number = 0;
  private lruCache: Set<S2Tile> = new Set();

  public update() {
    if (this.disposed) return;
    this.paused = false;
    this.frameCount++;
    this.virtualBuildsThisFrame = 0;
    this.patchScoreCache.clear();

    // Reset frame stats (loaded and memory are persistent)
    this.stats.visible = 0;
    this.stats.refined = 0;
    this.stats.culledHorizon = 0;
    this.stats.culledFrustum = 0;
    this.stats.culledSSE = 0;

    this.elapsedTime = performance.now() * 0.001;

    // Live-sync S2 LOD, cache budget & bicubic smoothness with Graphics Quality + Motion-Adaptive LOD
    const qSettings = getActiveQualitySettings();
    const motionLod = isMotionLodActive();
    const isPerfTier = qSettings.tier === 'performance';
    this.maxScreenSpaceError = motionLod
      ? Math.round(qSettings.s2SseThreshold * 1.28)
      : qSettings.s2SseThreshold;
    this.performance.maxCacheSize = qSettings.s2MaxCacheSize;
    this.debug.colorSmoothness = motionLod ? 0.0 : qSettings.s2ColorSmoothness;
    // Performance tier skips 8-step heightmap self-shadow raymarching, 4 extra half-texel normal taps,
    // and 3x/pixel procedural landing crater loops (~60-75% GPU fragment speedup during Mars/Moon low-orbit zoom!)
    this.effectiveNormalSharpness = isPerfTier ? 0.0 : this.shading.normalSharpness;
    this.effectiveSelfShadowStrength = isPerfTier ? 0.0 : this.shading.selfShadowStrength;
    this.effectiveProceduralStrength =
      !isPerfTier && this.virtualLanding.enabled ? this.virtualLanding.displacementStrength : 0.0;

    // On-demand load Earth-only global KTX2 layers (8K clouds + 12-month seasons + optional live clouds & 8K night fallback)
    if (this.shading.surfaceMode === 1) {
      if (!this.earthCloudMap) {
        this.ensureEarthCloudTexture();
      }
      if (this.useLiveClouds && !this.earthLiveCloudMap) {
        this.ensureEarthLiveCloudTexture();
      }
      if (!this.earthSeasonsMap) {
        this.ensureEarthSeasonsTexture();
      }
      if (this.tilesetJsonLoaded && !this.hasPerTileNightLights && !this.nightLightsMap) {
        this.ensureNightLightsTexture();
      }
    }

    // Compute planet-local camera pose and view-projection matrices (update ancestors only,
    // avoiding forced recursive updateMatrixWorld across hundreds of static tile meshes!).
    this.scene.updateWorldMatrix(true, false);
    this.camera.updateWorldMatrix(true, false);
    this.invWorldMatrix.copy(this.scene.matrixWorld).invert();
    // Always keep planet-local Sun direction synced for Earth cloud-shadow parallax & eclipses
    this.eclipseSunDirLocal.copy(this.sunDirection).transformDirection(this.invWorldMatrix).normalize();

    // Refresh uniformVersion only when shared sun/shading/debug uniforms actually change
    const uSig =
      `${this.sunDirection.x.toFixed(5)},${this.sunDirection.y.toFixed(5)},${this.sunDirection.z.toFixed(5)}|` +
      `${this.sunIntensity}|${this.ambientIntensity}|${this.headlampIntensity.toFixed(3)}|${this.headlampColor.getHexString()}|${this.debug.disableHeightmap}|${this.debug.colorSmoothness}|` +
      `${this.debug.enablePanSharpening}|${this.debug.polarUvMode}|${this.debug.showNormals}|${this.debug.showOccPoints}|` +
      `${this.debug.colorByLevel}|${this.shading.roughness}|${this.shading.regolithFactor}|${this.shading.reliefStrength}|` +
      `${this.effectiveNormalSharpness}|${this.shading.microBumpStrength}|${this.effectiveSelfShadowStrength}|${this.effectiveProceduralStrength}|${this.shading.detailStrength}|${this.shading.surfaceMode}|${this.detailMap ? 1 : 0}|${this.nightLightsMap ? 1 : 0}|${this.hasPerTileNightLights ? 1 : 0}|${this.nightLightsIntensity}|` +
      `${this.earthCloudMap ? 1 : 0}|${this.useLiveClouds && this.earthLiveCloudMap ? 1 : 0}|${this.cloudShadowStrength.toFixed(3)}|${this.earthSeasonsMap ? 1 : 0}|${this.seasonsEnabled ? this.seasonMonth.toFixed(3) : '6.000'}|` +
      `${this.eclipseSunDirLocal.x.toFixed(4)},${this.eclipseSunDirLocal.y.toFixed(4)},${this.eclipseSunDirLocal.z.toFixed(4)}|` +
      `${this.eclipseOccluder.w > 0 ? `${this.eclipseOccluder.x.toFixed(0)},${this.eclipseOccluder.y.toFixed(0)},${this.eclipseOccluder.z.toFixed(0)},${this.eclipseOccluder.w.toFixed(0)}|${this.eclipseParams.x.toFixed(5)},${this.eclipseParams.y.toFixed(2)},${this.eclipseParams.z.toFixed(2)}` : '0'}|` +
      `${this.virtualLanding.enabled ? this.virtualLanding.displacementStrength : 0}|${this.cutawayEnabled ? 1 : 0}|${this.revealOpacity.toFixed(3)}`;
    if (uSig !== this.lastUniformSig) {
      this.lastUniformSig = uSig;
      this.uniformVersion++;
    }

    this.localCamPos
      .setFromMatrixPosition(this.camera.matrixWorld)
      .applyMatrix4(this.invWorldMatrix);
    this.currentAltitudeMeters = Math.max(0, this.localCamPos.length() - this.meanRadius);
    this.localViewMatrix.multiplyMatrices(this.camera.matrixWorldInverse, this.scene.matrixWorld);

    // Update Frustum in planet-local space (Once per frame)
    this.projScreenMatrix.multiplyMatrices(this.camera.projectionMatrix, this.localViewMatrix);
    this.frustum.setFromProjectionMatrix(this.projScreenMatrix);

    // Update Guard Frustum (Scaled Projection in planet-local space, zero per-frame allocations)
    const ratio = this.performance.guardFrustumRatio;
    this.guardProjMatrix.copy(this.camera.projectionMatrix);
    if (ratio !== 1.0) {
      this.guardProjMatrix.elements[0] /= ratio;
      this.guardProjMatrix.elements[5] /= ratio;
    }
    this.guardViewProjMatrix.multiplyMatrices(this.guardProjMatrix, this.localViewMatrix);
    this.guardFrustum.setFromProjectionMatrix(this.guardViewProjMatrix);

    // Traverse all 6 faces before dispatching any downloads so all visible roots
    // and center-of-screen tiles compete fairly from Frame 1 (eliminates missing faces!)
    this.scheduler.beginBatch();
    for (const root of this.rootTiles) {
      this.traverse(root, 0, true, -1);
    }
    this.scheduler.flush();

    if (this.frameCount % 120 === 0) {
      // console.log(
      //   `[S2Tileset Status] Frame: ${this.frameCount}, Loaded: ${this.stats.loaded}, Visible: ${this.stats.visible}, ActiveReq: ${this.scheduler.stats.active}, QueuedReq: ${this.scheduler.stats.queued}`
      // );
    }

    // Cleanup LRU (every 30 frames approx)
    if (this.frameCount % 30 === 0) {
      this.cleanup();
    }
  }

  private cleanup() {
    const tilesToRemove: S2Tile[] = [];
    const threshold = this.frameCount - this.performance.unloadTimeFrames;

    const hasLoadedVirtualDescendants = (t: S2Tile): boolean => {
      for (const c of t.children) {
        if (c.isVirtual && (c.state === TILE_STATE.LOADED || hasLoadedVirtualDescendants(c))) {
          return true;
        }
      }
      return false;
    };

    // 1. Time-based Cleanup
    for (const tile of this.lruCache) {
      if (tile.zoom <= this.persistence.unloadThreshold) continue;

      // Safety: Never unload a tile that was visited in the last few seconds
      // OR a tile that is currently marked as visible
      // OR a real Level-6 source tile whose GPU textures are still borrowed by loaded virtual children.
      const isStillVisible = tile.sceneObject && tile.sceneObject.visible;
      if (isStillVisible) continue;
      if (!tile.isVirtual && hasLoadedVirtualDescendants(tile)) continue;

      if (tile.lastVisitedFrame < threshold) {
        tilesToRemove.push(tile);
      }
    }

    // 2. Size-based Cleanup (Hard Limit)
    const effectiveCacheSize = this.stats.loaded - tilesToRemove.length;
    let overLimit = effectiveCacheSize - this.performance.maxCacheSize;

    if (overLimit > 0) {
      const removeSet = new Set(tilesToRemove);
      for (const tile of this.lruCache) {
        if (overLimit <= 0) break;
        if (removeSet.has(tile)) continue;
        if (tile.zoom <= this.persistence.unloadThreshold) continue;

        if (tile.sceneObject && tile.sceneObject.visible) continue;
        if (!tile.isVirtual && hasLoadedVirtualDescendants(tile)) continue;

        // Protection: Never unload a tile that was visited in the current frame (including guard tiles)
        // as this would cause immediate reloading (thrashing).
        if (tile.lastVisitedFrame >= this.frameCount) continue;

        tilesToRemove.push(tile);
        removeSet.add(tile);
        overLimit--;
      }
    }

    for (const tile of tilesToRemove) {
      this.scheduler.cancel(tile);

      // BUG FIX: Only decrement loaded count if the tile was actually loaded.
      // LRU contains Unloaded/Loading tiles too.
      if (tile.state === TILE_STATE.LOADED) {
        this.stats.loaded--;
      }

      tile.dispose();
      this.lruCache.delete(tile);
    }
  }

  public hasInitialCoverage(): boolean {
    if (this.rootTiles.length < 6) return false;
    let hasVisibleRoot = false;
    for (const root of this.rootTiles) {
      if (this.isHorizonOccluded(root) || !this.isInFrustum(root, this.frustum)) {
        continue;
      }
      hasVisibleRoot = true;
      if (!this.isBranchReady(root)) {
        return false;
      }
    }
    return hasVisibleRoot;
  }

  public setAllTilesVisible(visible: boolean) {
    for (const root of this.rootTiles) {
      this.setTileVisible(root, visible, true);
    }
  }

  public pauseAndTrimFineTiles(maxRetainedZoom = this.persistence.unloadThreshold) {
    this.paused = true;
    this.pausedMaxZoom = maxRetainedZoom;
    this.scheduler.beginBatch();
    this.scheduler.flush();
    for (const root of this.rootTiles) {
      this.setTileVisible(root, false, true);
    }

    // Walk full tile tree (catches BOTH lruCache tiles AND any virtual/in-flight tiles outside lruCache)
    let remainingLoaded = 0;
    const walkTrim = (tile: S2Tile) => {
      for (const child of tile.children) {
        walkTrim(child);
      }
      if (tile.zoom > maxRetainedZoom) {
        this.scheduler.cancel(tile);
        tile.dispose();
        this.lruCache.delete(tile);
      } else if (tile.state === TILE_STATE.LOADED) {
        remainingLoaded++;
      }
    };
    for (const root of this.rootTiles) {
      walkTrim(root);
    }
    // Also sweep any orphaned lruCache entries just in case
    for (const tile of Array.from(this.lruCache)) {
      if (tile.zoom > maxRetainedZoom) {
        this.scheduler.cancel(tile);
        tile.dispose();
        this.lruCache.delete(tile);
      }
    }
    this.stats.loaded = remainingLoaded;
  }

  /** Trims an inactive planet's tileset down to its 6 tiny L0 root tiles (~12 textures vs ~120+). */
  public pauseAndTrimToRoot() {
    this.pauseAndTrimFineTiles(0);
  }

  /** Releases all GPU textures & tile buffers for an evicted inactive planet (reloads cleanly on revisit). */
  public unloadAllTiles() {
    this.pauseAndTrimFineTiles(-1);
  }

  /**
   * Samples exact surface elevation (in meters above mean ellipsoid radius) at a planet-local
   * unit direction (GLTF Y-up frame), combining the deepest loaded DEM heightmap with the
   * exact CPU/GPU-matched procedural 3D landing displacement.
   */
  public sampleSurfaceHeightMeters(
    localDir: THREE.Vector3,
    localDistMeters: number = 0,
    camLenMeters?: number,
    rEllipsoidMeters?: number
  ): number | null {
    if (this.rootTiles.length < 6) return null;
    const { face, u, v } = gltfDirToS2FaceUv(localDir);
    let current: S2Tile | undefined = this.rootTiles.find((r) => r.face === face);
    if (!current) return null;

    const maxRealZ = this.faceMaxZoom[face] ?? 6;
    let bestLoaded: S2Tile | null =
      !current.isVirtual && current.heightData ? current : null;

    while (current && current.children.length > 0) {
      const nextZoom = current.zoom + 1;
      if (nextZoom > maxRealZ) break;
      const factor = 2 ** nextZoom;
      const targetX = Math.min(factor - 1, Math.floor(u * factor));
      const targetY = Math.min(factor - 1, Math.floor(v * factor));
      const next: S2Tile | undefined = current.children.find(
        (c) => !c.isVirtual && c.x === targetX && c.y === targetY
      );
      if (!next) break;
      current = next;
      if (next.heightData) {
        bestLoaded = next;
      }
    }

    if (!bestLoaded) return null;
    const scale = 2 ** bestLoaded.zoom;
    const uLocal = Math.max(0, Math.min(1, u * scale - bestLoaded.x));
    const vLocal = Math.max(0, Math.min(1, v * scale - bestLoaded.y));

    const baseH = bestLoaded.sampleBaseHeightMeters(uLocal, vLocal);
    if (baseH === null) return null;

    // Match vertex shader `baseLocalDist` against the DEM-displaced vertex (critical on Mars Olympus Mons/Hellas!)
    const effectiveDist =
      camLenMeters !== undefined && rEllipsoidMeters !== undefined
        ? Math.max(0, camLenMeters - (rEllipsoidMeters + baseH))
        : Math.max(0, localDistMeters - baseH);

    const procStrength = this.virtualLanding.enabled
      ? this.virtualLanding.displacementStrength
      : 0.0;
    const procH = sampleProceduralLandingHeightMeters(
      bestLoaded.zoom,
      bestLoaded.x,
      bestLoaded.y,
      uLocal,
      vLocal,
      effectiveDist,
      procStrength,
      bestLoaded.zoom,
      this.meanRadius / 1737400.0
    );
    return baseH + procH;
  }

  public dispose() {
    this.disposed = true;
    this.scheduler.clear();
    for (const root of this.rootTiles) {
      this.disposeRecursive(root);
    }
    this.rootTiles = [];
    this.lruCache.clear();
    // Keep shared per-renderer detailMap, nightLightsMap, earthCloudMap, earthSeasonsMap, templateGeometry,
    // KTX2Loader & DRACOLoader alive so subsequent planet switches / S2BodyGlobe instances stay hot.
    this.detailMap = null;
    this.nightLightsMap = null;
    this.earthCloudMap = null;
    this.earthLiveCloudMap = null;
    this.earthSeasonsMap = null;
    this.templateGeometry = null;
    this.virtualTemplateGeometry = null;
    this.earthTemplateGeometry = null;
    this.stats.loaded = 0;
    this.stats.visible = 0;
  }

  private disposeRecursive(tile: S2Tile) {
    for (const child of tile.children) {
      this.disposeRecursive(child);
    }
    tile.dispose();
  }

  private computeCenterBoost(tile: S2Tile): number {
    this.tempVec3.copy(tile.obb.center).applyMatrix4(this.projScreenMatrix);
    const ndcDist = Math.hypot(this.tempVec3.x, this.tempVec3.y);
    return 1.0 + 0.5 * Math.max(0.0, 1.0 - Math.min(1.0, ndcDist));
  }

  /**
   * Computes an edge-proximity priority in (0.05 .. maxBand] for off-screen guard-band tiles
   * so tiles immediately bordering the viewport always preload ahead of far-corner guard tiles.
   */
  private computeGuardPriority(tile: S2Tile, maxBand: number = 0.49): number {
    this.tempVec3.copy(tile.obb.center).applyMatrix4(this.projScreenMatrix);
    const ndcDist = Math.hypot(this.tempVec3.x, this.tempVec3.y);
    const prox = 1.0 / (1.0 + Math.max(0.0, ndcDist - 0.8));
    return Math.max(0.05, Math.min(maxBand, maxBand * prox));
  }

  /**
   * Eagerly uploads decoded tile textures to VRAM when a tile finishes loading so swapping
   * multiple tiles onto screen in the same frame never causes a GPU upload hitch.
   */
  public preUploadTextures(...textures: Array<THREE.Texture | null | undefined>) {
    for (const tex of textures) {
      if (tex) {
        this.renderer.initTexture(tex);
      }
    }
  }

  /**
   * Computes a per-frame priority bonus for fine leaf tiles (zoom >= 5) grouped by their
   * immediate L5 quadrant (2x2 L6 tiles) or L4 patch. Grouping L6 by L5 lets each 4-tile
   * quadrant flip crisp 4x faster without waiting for all 16 tiles of an L4 block.
   */
  private computePatchPriorityBonus(tile: S2Tile): number {
    if (tile.zoom < 5) return 0;

    const targetPatchZoom = tile.zoom >= 6 ? 5 : 4;
    let patchRoot: S2Tile | null = tile.parent;
    while (patchRoot && patchRoot.zoom > targetPatchZoom) {
      patchRoot = patchRoot.parent;
    }
    if (!patchRoot) return 0;

    const cached = this.patchScoreCache.get(patchRoot);
    if (cached !== undefined) return cached;

    let visibleTotal = 0;
    let visibleLoaded = 0;

    const countLeaves = (node: S2Tile) => {
      if (this.isHorizonOccluded(node) || !this.isInFrustum(node, this.frustum)) return;
      if (node.children.length === 0) {
        visibleTotal++;
        if (node.state === TILE_STATE.LOADED && node.sceneObject) {
          visibleLoaded++;
        }
        return;
      }
      for (const c of node.children) {
        countLeaves(c);
      }
    };
    countLeaves(patchRoot);

    const completionRatio = visibleTotal > 0 ? visibleLoaded / visibleTotal : 0;
    const centerTier = Math.round(this.computeCenterBoost(patchRoot) * 20) * 10_000; // 200k..300k
    const completionBonus = Math.round(completionRatio * 400_000); // 0..400k
    const score = centerTier + completionBonus;
    this.patchScoreCache.set(patchRoot, score);
    return score;
  }

  /**
   * Gates virtual procedural landing sub-tiles (zoom >= faceMaxZoom) to the altitude band where
   * sub-tile geometry actually adds visible detail:
   * - Earth (surfaceMode=1) has no procedural craters and streams real Auto-HD Sentinel-2/Esri tiles
   *   below ~560 km, so virtual subdivision is disabled above 45 km and capped to +1 level below 45 km
   *   (eliminates 450+ redundant virtual meshes / 16M triangles in Low Earth Orbit at 400-600 km!).
   * - Cratered / rocky worlds enable virtual landing sub-tiles once inside the procedural landing
   *   displacement envelope (~115 km * radiusScale, e.g. <115 km on Moon, <224 km on Mars).
   */
  private canVirtualRefineTile(tile: S2Tile): boolean {
    if (!this.virtualLanding.enabled || this.tileFormat !== 'proprietary_heightmap') {
      return false;
    }
    const maxRealZ = this.faceMaxZoom[tile.face] ?? 6;
    if (this.shading.surfaceMode === 1) {
      return this.currentAltitudeMeters < 45_000 && tile.zoom < maxRealZ + 1;
    }
    const radiusScale = Math.max(this.meanRadius / 1_737_400.0, 0.05);
    const maxVirtualAlt = 115_000 * radiusScale;
    if (this.currentAltitudeMeters >= maxVirtualAlt) {
      return false;
    }
    const sourceZoom =
      tile.isVirtual && tile.virtualSourceTile ? tile.virtualSourceTile.zoom : tile.zoom;
    const maxVirtualZ = Math.max(this.virtualLanding.maxZoom, sourceZoom + 5);
    return tile.zoom < maxVirtualZ;
  }

  /**
   * Returns true if this tile branch can render seamlessly on screen (zero holes):
   * - Off-screen / horizon-culled tiles never block on-screen refinement!
   * - Skipped intermediate levels report ready as soon as their visible descendants are loaded!
   */
  private isBranchReady(tile: S2Tile): boolean {
    if (this.isHorizonOccluded(tile)) return true;
    if (!this.isInFrustum(tile, this.frustum)) return true;
    if (!tile.checkContentAvailability()) return true;

    const sse = this.computeScreenSpaceError(tile);
    const threshold = tile.isCurrentlyRefined
      ? this.maxScreenSpaceError / this.maxScreenSpaceErrorHysteresis
      : this.maxScreenSpaceError;
    const maxRealZ = this.faceMaxZoom[tile.face] ?? 6;
    const allowVirtualHere =
      tile.isVirtual || tile.zoom >= maxRealZ ? this.canVirtualRefineTile(tile) : true;
    const shouldRefine = sse > threshold && allowVirtualHere;

    if (!shouldRefine) {
      if (tile.state === TILE_STATE.LOADED && !!tile.sceneObject) {
        return true;
      }
      // When zooming out onto an unloaded leaf (e.g. L3/L4/L5), keep rendering its already-loaded
      // finer children instead of collapsing the entire parent quad back to a blurry coarse ancestor!
      if (tile.children.length > 0 && tile.children.every((c) => this.isBranchReady(c))) {
        return true;
      }
      return false;
    }

    // If children exist and all visible children are ready (even through skipped levels), this branch is ready
    if (tile.children.length > 0 && tile.children.every((c) => this.isBranchReady(c))) {
      return true;
    }

    return tile.state === TILE_STATE.LOADED && !!tile.sceneObject;
  }

  private traverse(
    tile: S2Tile,
    depth: number = 0,
    visibleAllowed: boolean = true,
    loadedAncestorZoom: number = -1
  ): boolean {
    const wasRefined = tile.isCurrentlyRefined;
    tile.isCurrentlyRefined = false;

    // Refresh LRU state for ANY tile we visit in the current frame
    tile.lastVisitedFrame = this.frameCount;
    this.lruCache.delete(tile);
    this.lruCache.add(tile);

    // Subtree Readiness (eagerly start loading child subtrees when approaching boundary)
    if (tile.isSubtreeRoot && !tile.subtreeParser) {
      tile.loadSubtree();
    }

    if (depth > 100) {
      console.warn('S2Tileset: Max recursion depth reached');
      return true;
    }

    // Horizon Culling (cleanly culled -> returns true so it never blocks parent from refining visible siblings!)
    if (this.isHorizonOccluded(tile)) {
      this.setTileVisible(tile, false, true);
      this.stats.culledHorizon++;
      if (tile.zoom > this.persistence.cancellationThreshold) this.scheduler.cancel(tile);
      return true;
    }

    // Frustum Culling (cleanly culled -> returns true so it never blocks parent from refining visible siblings!)
    const inFrustum = this.isInFrustum(tile, this.frustum);
    const inGuard = inFrustum || this.isInFrustum(tile, this.guardFrustum);

    if (!inGuard) {
      this.setTileVisible(tile, false, true);
      this.stats.culledFrustum++;
      if (tile.zoom > this.persistence.cancellationThreshold) this.scheduler.cancel(tile);
      return true;
    }

    // Screen Space Error
    const sse = this.computeScreenSpaceError(tile);
    const threshold = wasRefined
      ? this.maxScreenSpaceError / this.maxScreenSpaceErrorHysteresis
      : this.maxScreenSpaceError;
    const maxRealZ = this.faceMaxZoom[tile.face] ?? 6;
    const allowVirtualHere =
      tile.isVirtual || tile.zoom >= maxRealZ ? this.canVirtualRefineTile(tile) : true;
    const shouldRefine = sse > threshold && allowVirtualHere;

    const tileLoaded = tile.state === TILE_STATE.LOADED && !!tile.sceneObject;
    const nextLoadedAncestorZoom = tileLoaded
      ? Math.max(loadedAncestorZoom, tile.zoom)
      : loadedAncestorZoom;

    if (!shouldRefine) {
      if (tileLoaded) {
        const rendered = this.renderTile(tile, visibleAllowed, sse);
        // Always hide all descendants recursively when this tile renders as a leaf
        for (const child of tile.children) {
          this.setTileVisible(child, false, true);
          if (!this.isInFrustum(child, this.guardFrustum) || this.isHorizonOccluded(child)) {
            this.scheduler.cancel(child);
          }
        }
        if (!rendered) {
          this.stats.culledSSE++;
        }
        return true;
      } else {
        if (tile.isVirtual) {
          if (inFrustum && this.virtualBuildsThisFrame < this.maxVirtualBuildsPerFrame) {
            if (tile.buildVirtualSceneObject()) {
              this.virtualBuildsThisFrame++;
              const rendered = this.renderTile(tile, visibleAllowed, sse);
              if (!rendered) this.stats.culledSSE++;
              return true;
            }
          }
          return !inFrustum;
        }

        // Schedule exact target leaf directly!
        // In the off-screen guard band, wait until L4 ancestor is loaded before prefetching deep L6 leaves
        // so coarse bridge tiles (L2/L4/L5) always preload first and never cause pan collapses.
        const allowGuardLeaf = inFrustum || tile.zoom <= 5 || loadedAncestorZoom >= 4;
        const priority = inFrustum
          ? (tile.zoom === 0 ? 10_000_000 : 1_000_000) +
            this.computePatchPriorityBonus(tile) +
            sse * this.computeCenterBoost(tile)
          : this.computeGuardPriority(tile, tile.zoom <= 5 ? 0.92 : 0.49);
        // Auto-retry transiently failed tiles (e.g. cellular drop on a train) after a 4s cooldown
        if (tile.state === TILE_STATE.FAILED && performance.now() - tile.lastFailedTime > 4000) {
          tile.state = TILE_STATE.UNLOADED;
        }
        if (
          allowGuardLeaf &&
          (tile.state === TILE_STATE.UNLOADED || tile.state === TILE_STATE.LOADING) &&
          tile.checkContentAvailability()
        ) {
          this.scheduler.schedule(tile, priority);
        }

        // If zooming out into an unloaded leaf whose finer children are ALREADY loaded in VRAM,
        // keep displaying those crisp children while this coarser leaf loads instead of snapping back
        // to a blurry 2-3 levels coarser ancestor (eliminates 1-notch blurry/sharp oscillation!).
        if (tile.children.length > 0) {
          const childrenReady =
            !visibleAllowed || tile.children.every((c) => this.isBranchReady(c));
          if (childrenReady) {
            let allChildrenCovered = true;
            for (const child of tile.children) {
              const childCovered = this.traverse(
                child,
                depth + 1,
                visibleAllowed,
                nextLoadedAncestorZoom
              );
              if (visibleAllowed && !childCovered) {
                allChildrenCovered = false;
              }
            }
            if (visibleAllowed && allChildrenCovered) {
              tile.isCurrentlyRefined = true;
              return true;
            }
          }
        }

        // Only block parent refinement if this unloaded/failed leaf is actually visible on-screen
        // (never hide a loaded parent behind a missing/failed tile -> zero see-through holes!)
        return !inFrustum;
      }
    } else {
      // Needs refinement
      const hasSubtreeReady = this.isSubtreeReady(tile);
      if (tile.children.length === 0 && hasSubtreeReady) {
        this.createChildren(tile);
      }

      // Smooth Progressive Bridge Policy (L0 -> L1 -> L2 -> L3 -> L4 -> L5 -> L6 -> L7):
      // Every zoom level refines smoothly step-by-step (4 children per quad instead of waiting for
      // 16-64 grandchildren across skipped levels), eliminating blurry plateaus & 2-level jumps!
      const isMaxZoomLeaf = hasSubtreeReady && tile.children.length === 0;
      if (tile.isVirtual) {
        // Build virtual landing sub-tiles synchronously on-demand (zero network/VRAM overhead)
        if (
          !tileLoaded &&
          inFrustum &&
          this.virtualBuildsThisFrame < this.maxVirtualBuildsPerFrame
        ) {
          if (tile.buildVirtualSceneObject()) {
            this.virtualBuildsThisFrame++;
          }
        }
      } else if (
        (tile.state === TILE_STATE.UNLOADED || tile.state === TILE_STATE.LOADING) &&
        tile.checkContentAvailability()
      ) {
        if (tile.zoom === 0) {
          const p0 = inFrustum
            ? 10_000_000 + sse * this.computeCenterBoost(tile)
            : this.computeGuardPriority(tile, 0.99);
          this.scheduler.schedule(tile, p0);
        } else if (isMaxZoomLeaf) {
          if (inFrustum || loadedAncestorZoom >= 4) {
            const pLeaf = inFrustum
              ? 1_000_000 +
                this.computePatchPriorityBonus(tile) +
                sse * this.computeCenterBoost(tile)
              : this.computeGuardPriority(tile, 0.49);
            this.scheduler.schedule(tile, pLeaf);
          }
        } else if (tile.zoom === 1 && loadedAncestorZoom < 1) {
          const p1 = inFrustum
            ? 6_500_000 + sse * this.computeCenterBoost(tile)
            : this.computeGuardPriority(tile, 0.985);
          this.scheduler.schedule(tile, p1);
        } else if (tile.zoom === 2 && loadedAncestorZoom < 2) {
          const p2 = inFrustum
            ? 5_000_000 + sse * this.computeCenterBoost(tile)
            : this.computeGuardPriority(tile, 0.98);
          this.scheduler.schedule(tile, p2);
        } else if (tile.zoom === 3 && loadedAncestorZoom < 3) {
          const p3 = inFrustum
            ? 3_800_000 + sse * this.computeCenterBoost(tile)
            : this.computeGuardPriority(tile, 0.97);
          this.scheduler.schedule(tile, p3);
        } else if (tile.zoom === 4 && loadedAncestorZoom < 4) {
          const p4 = inFrustum
            ? 3_000_000 + sse * this.computeCenterBoost(tile)
            : this.computeGuardPriority(tile, 0.96);
          this.scheduler.schedule(tile, p4);
        } else if (tile.zoom === 5 && loadedAncestorZoom < 5) {
          const p5 = inFrustum
            ? 2_200_000 + sse * this.computeCenterBoost(tile)
            : this.computeGuardPriority(tile, 0.92);
          this.scheduler.schedule(tile, p5);
        } else if (tile.zoom === 6 && loadedAncestorZoom < 6) {
          const p6 = inFrustum
            ? 1_800_000 + sse * this.computeCenterBoost(tile)
            : this.computeGuardPriority(tile, 0.75);
          this.scheduler.schedule(tile, p6);
        } else if (tile.zoom === 8 && loadedAncestorZoom < 8 && inFrustum) {
          this.scheduler.schedule(tile, 1_500_000 + sse * this.computeCenterBoost(tile));
        } else if (tile.zoom === 10 && loadedAncestorZoom < 10 && inFrustum) {
          this.scheduler.schedule(tile, 1_300_000 + sse * this.computeCenterBoost(tile));
        } else if (!hasSubtreeReady && loadedAncestorZoom < 0 && inFrustum) {
          this.scheduler.schedule(tile, 2_000_000 + sse * this.computeCenterBoost(tile));
        }
      }

      if (tile.children.length > 0) {
        // Only require ON-SCREEN (inFrustum) children/descendants to be ready — never block on off-screen guard tiles!
        let readyToRefine = true;
        if (visibleAllowed) {
          for (const child of tile.children) {
            if (!this.isBranchReady(child)) {
              readyToRefine = false;
              break;
            }
          }
        }

        const passVisibility = visibleAllowed && readyToRefine;
        let allChildrenCovered = true;

        for (const child of tile.children) {
          const childCovered = this.traverse(
            child,
            depth + 1,
            passVisibility,
            nextLoadedAncestorZoom
          );
          if (passVisibility && !childCovered) {
            allChildrenCovered = false;
          }
        }

        if (passVisibility && allChildrenCovered) {
          this.setTileVisible(tile, false, false); // NOT RECURSIVE: allow children to show
          tile.isCurrentlyRefined = true;
          if (tileLoaded) {
            this.stats.refined++;
          }
          return true;
        } else {
          // Only render this tile if it is actually loaded (never force-schedule skipped intermediates!)
          if (tileLoaded) {
            this.renderTile(tile, visibleAllowed, 0);
          }

          // Strict XOR visibility: if this branch is not cleanly refined, hide ALL descendants
          // (even through skipped intermediate levels where tileLoaded === false).
          for (const child of tile.children) {
            this.setTileVisible(child, false, true);
          }

          return tileLoaded || !inFrustum;
        }
      } else {
        if (tileLoaded) {
          this.renderTile(tile, visibleAllowed, 0);
        }
        return tileLoaded || !inFrustum;
      }
    }
  }

  /**
   * Checks if the subtree containing this tile's children is ready.
   * This ensures metadata (occPoint, minHeight, maxHeight) is available
   * before we create child tiles.
   */
  private isSubtreeReady(tile: S2Tile): boolean {
    if (tile.isVirtual) {
      return this.canVirtualRefineTile(tile);
    }
    const maxRealZ = this.faceMaxZoom[tile.face] ?? 6;
    // Virtual procedural landing sub-tiles (zoom >= maxRealZ) do not use external .subtree files
    if (tile.zoom >= maxRealZ) {
      return this.canVirtualRefineTile(tile);
    }
    // Walk up to find the subtree root that would contain this tile's children
    let current: S2Tile | null = tile;
    while (current) {
      if (current.isSubtreeRoot) {
        return !!current.subtreeParser;
      }
      current = current.parent;
    }
    return true;
  }

  private createVirtualChild(
    parent: S2Tile,
    sourceTile: S2Tile,
    nextZoom: number,
    x: number,
    y: number,
    nextErr: number
  ): S2Tile {
    const child = new S2Tile(
      this,
      parent,
      parent.face,
      nextZoom,
      x,
      y,
      nextErr,
      sourceTile.minHeight - 20,
      sourceTile.maxHeight + 20,
      null
    );
    child.isVirtual = true;
    child.virtualSourceTile = sourceTile;
    return child;
  }

  private createChildren(tile: S2Tile) {
    const nextZoom = tile.zoom + 1;
    const startX = tile.x * 2;
    const startY = tile.y * 2;
    const nextErr = tile.geometricError / 2;

    const maxRealZ = this.faceMaxZoom[tile.face] ?? 6;
    const canVirtual =
      this.virtualLanding.enabled && this.tileFormat === 'proprietary_heightmap';

    // 1. Already virtual OR at/beyond faceMaxZoom -> pure virtual landing subdivision
    if (tile.isVirtual || tile.zoom >= maxRealZ) {
      if (!this.canVirtualRefineTile(tile)) return;
      const sourceTile = tile.isVirtual ? tile.virtualSourceTile : tile;
      if (!sourceTile || sourceTile.state !== TILE_STATE.LOADED || !sourceTile.sceneObject) {
        return;
      }
      for (let i = 0; i < 4; i++) {
        const x = startX + (i % 2);
        const y = startY + Math.floor(i / 2);
        tile.children.push(this.createVirtualChild(tile, sourceTile, nextZoom, x, y, nextErr));
      }
      return;
    }

    // 2. Check real child availability across all 4 quadrants (supports sparse Z7..Z12 ROIs!)
    const subtreeLevels = this.faceSubtreeLevels[tile.face] ?? 5;
    const isNewSubtree = nextZoom % subtreeLevels === 0;
    const availFlags: boolean[] = [false, false, false, false];
    let availCount = 0;

    for (let i = 0; i < 4; i++) {
      const x = startX + (i % 2);
      const y = startY + Math.floor(i / 2);
      const avail = isNewSubtree
        ? tile.checkNewSubtreeAvailability(x, y, nextZoom)
        : tile.checkChildAvailability(x, y, nextZoom);
      availFlags[i] = avail;
      if (avail) availCount++;
    }

    // 2a. Real leaf tile in a sparse tileset (e.g., global Z6 outside an ROI, or Z10/Z11 ROI leaf)
    if (availCount === 0) {
      if (!canVirtual) return;
      if (tile.state !== TILE_STATE.LOADED || !tile.sceneObject) {
        // Leave children empty so traverse() treats this real leaf as isMaxZoomLeaf and loads it first!
        return;
      }
      const maxVirtualZ = Math.max(this.virtualLanding.maxZoom, tile.zoom + 5);
      if (tile.zoom >= maxVirtualZ) return;
      for (let i = 0; i < 4; i++) {
        const x = startX + (i % 2);
        const y = startY + Math.floor(i / 2);
        tile.children.push(this.createVirtualChild(tile, tile, nextZoom, x, y, nextErr));
      }
      return;
    }

    // 2b. Partial ROI boundary quad (1..3 real children + 1..3 non-ROI siblings):
    // Wait until this parent tile is loaded so non-ROI siblings can seamlessly inherit its DEM/albedo virtually.
    if (availCount < 4) {
      if (!canVirtual || tile.state !== TILE_STATE.LOADED || !tile.sceneObject) {
        return;
      }
    }

    // 3. Populate 4 children (all real, or hybrid real + virtual on ROI boundary)
    for (let i = 0; i < 4; i++) {
      const x = startX + (i % 2);
      const y = startY + Math.floor(i / 2);

      if (availFlags[i]) {
        // Child subtree roots (e.g. L5, L10) carry their own metadata in their own .subtree file,
        // not in the parent's property table (avoids out-of-range PropertyTable warnings).
        const meta = isNewSubtree ? null : tile.getChildMetadata(x, y, nextZoom);
        let minH = -10000;
        let maxH = 10000;
        let occPoint: THREE.Vector3 | null = null;

        if (meta) {
          if (meta.minHeight !== undefined) minH = meta.minHeight;
          if (meta.maxHeight !== undefined) maxH = meta.maxHeight;
          if (meta.occPoint) occPoint = meta.occPoint;
        }

        const child = new S2Tile(
          this,
          tile,
          tile.face,
          nextZoom,
          x,
          y,
          nextErr,
          minH,
          maxH,
          occPoint
        );

        if (isNewSubtree) {
          child.isSubtreeRoot = true;
        }
        tile.children.push(child);
      } else {
        tile.children.push(this.createVirtualChild(tile, tile, nextZoom, x, y, nextErr));
      }
    }
  }

  private renderTile(tile: S2Tile, visibleAllowed: boolean = true, priority: number = 0): boolean {
    if (!tile.checkContentAvailability()) {
      return false;
    }

    if (tile.state === TILE_STATE.UNLOADED) {
      this.scheduler.schedule(tile, priority);
      return false;
    }

    if (tile.state === TILE_STATE.LOADED) {
      this.setTileVisible(tile, visibleAllowed, !visibleAllowed);

      // Set render order: higher zoom = rendered later (on top of parents)
      if (tile.sceneObject) {
        tile.sceneObject.renderOrder = tile.zoom;
      }

      if (visibleAllowed) {
        this.stats.visible++;
        if (this.stats.visible > 5000) {
          throw new Error('S2Tileset Loop runaway: >5000 visible tiles');
        }
        tile.update();
        return true;
      }
      return false;
    }

    return false;
  }

  private setTileVisible(tile: S2Tile, visible: boolean, recursive: boolean = false) {
    // RECURSIVE HIDE MUST RUN EVEN WHEN tile.sceneObject IS NULL (skipped intermediate LODs!)
    // Otherwise hiding a parent stops at a skipped intermediate and leaves fine descendants overlapping!
    if (!visible && recursive) {
      for (const child of tile.children) {
        this.setTileVisible(child, false, true);
      }
    }

    if (tile.sceneObject) {
      if (tile.sceneObject.visible !== visible) {
        tile.sceneObject.visible = visible;
      }

      const wireframe = this.debug.wireframe;
      if (tile.lastWireframe !== wireframe) {
        tile.lastWireframe = wireframe;
        tile.sceneObject.traverse((obj: THREE.Object3D) => {
          if ((obj as THREE.Mesh).isMesh && (obj as THREE.Mesh).material) {
            const mesh = obj as THREE.Mesh;
            const material = mesh.material;
            if (Array.isArray(material)) {
              material.forEach((m) => {
                (m as THREE.MeshStandardMaterial).wireframe = wireframe;
              });
            } else {
              (material as THREE.MeshStandardMaterial).wireframe = wireframe;
            }
          }
        });
      }

      if (visible && !tile.sceneObject.parent) {
        this.scene.add(tile.sceneObject);
      } else if (!visible && tile.sceneObject.parent) {
        this.scene.remove(tile.sceneObject);
      }
    }

    if (this.debug.showBoundingBoxes && visible) {
      if (!tile.userData.debugFrame) {
        const frame = new TileFrame(tile);
        this.scene.add(frame);
        tile.userData.debugFrame = frame;
      }
    } else {
      if (tile.userData.debugFrame) {
        this.scene.remove(tile.userData.debugFrame);
        tile.userData.debugFrame.dispose?.();
        tile.userData.debugFrame = undefined;
      }
    }
  }

  public findTile(
    face: number,
    zoom: number,
    x: number,
    y: number
  ): { tile: S2Tile | null; closest?: S2Tile; reason?: string } {
    const search = (tiles: S2Tile[]): S2Tile | null => {
      for (const t of tiles) {
        if (t.face === face && t.zoom === zoom && t.x === x && t.y === y) return t;
        const res = search(t.children);
        if (res) return res;
      }
      return null;
    };

    const tile = search(this.rootTiles);
    if (tile) return { tile };

    // If not found, find the deepest existing parent
    let current: S2Tile | undefined = this.rootTiles.find((t) => t.face === face);
    if (!current) return { tile: null, reason: 'Face root not loaded' };

    for (let z = current.zoom; z < zoom; z++) {
      if (this.isHorizonOccluded(current!))
        return { tile: null, closest: current, reason: `Clipped at L${z} (Horizon)` };
      if (!this.isInFrustum(current!, this.frustum))
        return { tile: null, closest: current, reason: `Clipped at L${z} (Frustum)` };

      const sse = this.computeScreenSpaceError(current!);
      const threshold = current!.isCurrentlyRefined
        ? this.maxScreenSpaceError / this.maxScreenSpaceErrorHysteresis
        : this.maxScreenSpaceError;

      const shouldRefine = sse > threshold;

      if (!shouldRefine)
        return { tile: null, closest: current, reason: `Stopped at L${z} (SSE Met)` };

      const shift = zoom - z - 1;
      const targetChildX = (x >> shift) & 1;
      const targetChildY = (y >> shift) & 1;

      // Find the specific child that leads to the target
      const child: S2Tile | undefined = current!.children.find((c) => {
        // This is a bit complex, let's use the local quadtree index
        const localX = c.x % 2;
        const localY = c.y % 2;
        return localX === targetChildX && localY === targetChildY;
      });

      if (!child)
        return {
          tile: null,
          closest: current,
          reason: `Not created at L${z + 1} (Refinement Pending)`,
        };
      current = child;
    }

    return { tile: null, closest: current, reason: 'Traversed but not found' };
  }

  public getTileStatus(tile: S2Tile) {
    const R = this.meanRadius;
    const distCamSq = this.localCamPos.lengthSq();
    const distCam = Math.sqrt(distCamSq);
    const distOcc = tile.occPoint ? tile.occPoint.length() : 0;

    const angleCam = Math.acos(R / Math.max(R, distCam));
    const angleOcc = tile.occPoint ? Math.acos(Math.min(1.0, R / Math.max(0.1, distOcc))) : 0;
    const limitAngle = angleCam + angleOcc;

    const dot = tile.occPoint ? this.localCamPos.dot(tile.occPoint) : 0;
    const cosTheta = distCam * distOcc > 0 ? dot / (distCam * distOcc) : 0;
    const theta = Math.acos(Math.min(1.0, Math.max(-1.0, cosTheta)));

    const inFrustum = this.isInFrustum(tile, this.frustum);
    const horizonCulled = this.isHorizonOccluded(tile);
    const sse = this.computeScreenSpaceError(tile);
    const threshold = tile.isCurrentlyRefined
      ? this.maxScreenSpaceError / this.maxScreenSpaceErrorHysteresis
      : this.maxScreenSpaceError;

    const sseMet = sse <= threshold;

    let reason = 'Visible / Active';
    if (horizonCulled) reason = 'HORIZON';
    else if (!inFrustum) reason = 'FRUSTUM';
    else if (sseMet) reason = 'SSE MET (STOP)';
    else if (tile.state === TILE_STATE.LOADING) reason = 'LOADING...';
    else if (tile.state === TILE_STATE.FAILED) reason = 'FAILED (CHECK 404/NETWORK)';
    else if (tile.state === TILE_STATE.UNLOADED) reason = 'UNLOADED (WAITING)';

    return {
      id: `${tile.face}/${tile.zoom}/${tile.x}/${tile.y}`,
      frustumCulled: !inFrustum,
      horizonCulled,
      sse: sse.toFixed(2),
      sseThreshold: this.maxScreenSpaceError,
      sseMet,
      reason,
      distCam: distCam.toFixed(0),
      distOcc: distOcc.toFixed(0),
      angleCamDeg: ((angleCam * 180) / Math.PI).toFixed(2),
      angleOccDeg: ((angleOcc * 180) / Math.PI).toFixed(2),
      limitAngleDeg: ((limitAngle * 180) / Math.PI).toFixed(2),
      thetaDeg: ((theta * 180) / Math.PI).toFixed(2),
      isLoaded: tile.state === TILE_STATE.LOADED,
      hasMesh: !!tile.sceneObject,
      numChildren: tile.children.length,
      sceneVisible: tile.sceneObject ? tile.sceneObject.visible : false,
      isRefined: tile.children.some((c) => c.sceneObject !== null || c.children.length > 0),
    };
  }

  private isHorizonOccluded(tile: S2Tile): boolean {
    if (!this.debug.enableHorizonCulling) return false;
    if (!tile.occPoint || !tile.useHorizonCulling) return false;

    // Exact Cesium Unit-Ellipsoid Horizon Culling:
    // Normalizing by each ellipsoid semi-axis makes horizon culling exact for strongly oblate
    // or triaxial worlds (Vesta 286x279x223 km, Phobos 13x11.4x9.1 km) while keeping a safe
    // topography margin so deep basins (Rheasilvia, South Pole-Aitken, Hellas) never over-cull.
    const rxRaw = Math.max(this.ellipsoidRadii.x, 100.0);
    const ryRaw = Math.max(this.ellipsoidRadii.y, 100.0);
    const rzRaw = Math.max(this.ellipsoidRadii.z, 100.0);
    const minAxis = Math.min(rxRaw, ryRaw, rzRaw);
    const reliefMargin = Math.min(0.08, 12000.0 / minAxis);
    const invRx = 1.0 / (rxRaw * (1.0 - reliefMargin));
    const invRy = 1.0 / (ryRaw * (1.0 - reliefMargin));
    const invRz = 1.0 / (rzRaw * (1.0 - reliefMargin));

    // Scaled camera & occlusion point in unit-ellipsoid space (horizon sphere has radius R = 1.0)
    const cx = this.localCamPos.x * invRx;
    const cy = this.localCamPos.y * invRy;
    const cz = this.localCamPos.z * invRz;
    const distCamSq = cx * cx + cy * cy + cz * cz;
    if (distCamSq <= 1.0) return false;

    const ox = tile.occPoint.x * invRx;
    const oy = tile.occPoint.y * invRy;
    const oz = tile.occPoint.z * invRz;
    const distOccSq = ox * ox + oy * oy + oz * oz;
    if (distOccSq <= 1e-12) return false;

    const distCam = Math.sqrt(distCamSq);
    const distOcc = Math.sqrt(distOccSq);
    if (Number.isNaN(distCam) || Number.isNaN(distOcc)) return false;

    const angleCam = Math.acos(1.0 / distCam);
    const angleOcc = Math.acos(Math.min(1.0, 1.0 / distOcc));

    // Conservative angular bounding radius in unit-ellipsoid space (uses smallest axis divisor)
    const invMin = 1.0 / (minAxis * (1.0 - reliefMargin));
    const tileRadiusUnit = tile.obb.halfSize.length() * invMin;
    const safetyFactor = this.debug.horizonCullSafetyFactor;
    const angleSize = Math.asin(Math.min(1.0, tileRadiusUnit / distOcc)) * safetyFactor;

    const limitAngle = angleCam + angleOcc + angleSize;
    if (Number.isNaN(limitAngle) || limitAngle >= Math.PI) return false;

    const dot = cx * ox + cy * oy + cz * oz;
    const cosTheta = dot / (distCam * distOcc);

    return cosTheta < Math.cos(limitAngle);
  }

  private isInFrustum(tile: S2Tile, frustum: THREE.Frustum): boolean {
    const planes = frustum.planes;
    const center = tile.obb.center;
    const halfSize = tile.obb.halfSize;
    const e = tile.obb.rotation.elements;
    const x0 = e[0], x1 = e[1], x2 = e[2];
    const y0 = e[3], y1 = e[4], y2 = e[5];
    const z0 = e[6], z1 = e[7], z2 = e[8];

    for (let i = 0; i < 6; i++) {
      const plane = planes[i];
      const n = plane.normal;
      const r =
        Math.abs((n.x * x0 + n.y * x1 + n.z * x2) * halfSize.x) +
        Math.abs((n.x * y0 + n.y * y1 + n.z * y2) * halfSize.y) +
        Math.abs((n.x * z0 + n.y * z1 + n.z * z2) * halfSize.z);
      const d = plane.distanceToPoint(center);
      // 12% conservative OBB padding prevents grazing-angle foreground tiles in Surface Mode
      // from being clipped at the bottom frustum edge due to patch curvature / terrain relief.
      if (d + r * 1.12 < 0) return false;
    }
    return true;
  }

  private computeScreenSpaceError(tile: S2Tile): number {
    tile.obb.clampPoint(this.localCamPos, this.tempClosestPoint);
    const distance = this.tempClosestPoint.distanceTo(this.localCamPos);
    if (distance <= 0) return 999999;
    if (!(this.camera instanceof THREE.PerspectiveCamera)) return 0;

    // Prevent double-penalizing S2 LOD when Performance mode scales framebuffer DPR below 1.0:
    // qualityProfile.s2SseThreshold already adapts tile density per tier, so flooring height at
    // cssHeight keeps facing planetary tiles crisp instead of compounding DPR * SSE penalties.
    const dpr = Math.min(this.renderer.getPixelRatio() || 1, 2);
    const cssHeight = this.renderer.domElement.clientHeight || window.innerHeight || 900;
    const height = Math.max(cssHeight, this.renderer.domElement.height || cssHeight * dpr);
    // LG-6 Perf Fix: In Surface / Looking Glass mode, floor SSE effective FOV at 22° so zooming
    // the astronomical telescope to 0.5° on the Moon/stars does not trigger a 132x S2 ground-terrain
    // LOD explosion underneath the observer's feet (real frustum culling remains unchanged!).
    const sseFovDeg = getCameraMode() === 'surface' ? Math.max(22.0, this.camera.fov) : this.camera.fov;
    let sse =
      (tile.geometricError * height) /
      (2 * distance * Math.tan(THREE.MathUtils.degToRad(sseFovDeg) / 2));

    // Center-priority sharpness + gentle foveated peripheral weighting:
    // Guarantees the facing tile directly in front of the camera refines at least as sharply as
    // limb/terminator tiles, while still tapering oblique far-edge tiles on ultrawide displays.
    if (tile.zoom >= 1) {
      this.tempVec3.copy(tile.obb.center).applyMatrix4(this.projScreenMatrix);
      const ndcDist = Math.hypot(this.tempVec3.x, this.tempVec3.y);
      if (ndcDist < 0.55) {
        const centerT = 1.0 - ndcDist / 0.55;
        sse *= 1.0 + 0.18 * centerT;
      } else if (tile.zoom >= 3) {
        const edgeT = Math.min(1.0, (ndcDist - 0.55) / 0.85);
        sse *= 1.0 - 0.38 * edgeT;
      }
    }
    return sse;
  }

  public async fetchTileBuffer(url: string, signal?: AbortSignal): Promise<ArrayBuffer> {
    if (signal?.aborted) {
      throw new Error('Aborted');
    }

    let requestUrl = url;
    if (this.cacheVersion) {
      requestUrl += `${requestUrl.includes('?') ? '&' : '?'}v=${this.cacheVersion}`;
    }
    if (this.debug.cacheBust) {
      requestUrl += `${requestUrl.includes('?') ? '&' : '?'}t=${Date.now()}`;
    }

    // Use native fetch with AbortSignal so cancelled tiles truly abort in-flight HTTP downloads
    // instead of saturating network sockets and KTX2 worker threads.
    const response = await fetch(requestUrl, { signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading ${requestUrl}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    if (signal?.aborted) {
      throw new Error('Aborted');
    }
    return arrayBuffer;
  }

  public parseGltfBuffer(arrayBuffer: ArrayBuffer, signal?: AbortSignal): Promise<GLTF> {
    return new Promise((resolve, reject) => {
      const onAbort = () => reject(new Error('Aborted'));
      if (signal?.aborted) return onAbort();
      signal?.addEventListener('abort', onAbort, { once: true });

      (this.gltfLoader as any).parse(
        arrayBuffer,
        '',
        (gltf: GLTF) => {
          signal?.removeEventListener('abort', onAbort);
          resolve(gltf);
        },
        (err: unknown) => {
          signal?.removeEventListener('abort', onAbort);
          reject(err);
        }
      );
    });
  }

  public transcodeKtx2(
    buffer: ArrayBuffer,
    signal?: AbortSignal
  ): Promise<THREE.CompressedTexture> {
    return new Promise((resolve, reject) => {
      const onAbort = () => reject(new Error('Aborted'));
      if (signal?.aborted) return onAbort();
      signal?.addEventListener('abort', onAbort, { once: true });

      this.ktx2Loader.parse(
        buffer,
        (texture: THREE.CompressedTexture) => {
          signal?.removeEventListener('abort', onAbort);
          if (signal?.aborted) {
            texture.dispose();
            reject(new Error('Aborted'));
            return;
          }
          resolve(texture);
        },
        (err: unknown) => {
          signal?.removeEventListener('abort', onAbort);
          reject(err);
        }
      );
    });
  }

  public async loadTileContent(url: string, signal?: AbortSignal): Promise<GLTF> {
    const arrayBuffer = await this.fetchTileBuffer(url, signal);
    return this.parseGltfBuffer(arrayBuffer, signal);
  }

  public onTileLoaded(tile: S2Tile) {
    // Drop any in-flight async tiles whose Basis/glTF decode completed AFTER this planet deactivated!
    if (this.disposed || (this.paused && tile.zoom > this.pausedMaxZoom)) {
      tile.dispose();
      this.lruCache.delete(tile);
      return;
    }
    this.stats.loaded++;
    if (this.debug.consoleOutput) {
      console.log('Loaded tile', tile.id);
    }
  }

  public checkSeams() {
    console.log('--- Seam Check Started (Brute Force Closest Edge) ---');
    const loadedTiles = Array.from(this.lruCache).filter(
      (t) => t.state === TILE_STATE.LOADED && t.sceneObject
    );
    console.log(`Checking ${loadedTiles.length} loaded tiles...`);

    const tilesByKey: Record<string, S2Tile> = {};
    loadedTiles.forEach((t) => {
      tilesByKey[`${t.face}_${t.zoom}_${t.x}_${t.y}`] = t;
    });

    let maxGlobalError = 0;
    let errorsFound = 0;

    // S2 Math helpers (mirroring shader logic)
    const s2StToUv = (s: number): number => {
      if (s >= 0.5) return (1.0 / 3.0) * (4.0 * s * s - 1.0);
      return (1.0 / 3.0) * (1.0 - 4.0 * (1.0 - s) * (1.0 - s));
    };

    const faceUvToXyz = (face: number, u: number, v: number): THREE.Vector3 => {
      const su = s2StToUv(u);
      const sv = s2StToUv(v);
      let xyz: THREE.Vector3;
      if (face === 0) xyz = new THREE.Vector3(1.0, su, sv);
      else if (face === 1) xyz = new THREE.Vector3(-su, 1.0, sv);
      else if (face === 2) xyz = new THREE.Vector3(-su, -sv, 1.0);
      else if (face === 3) xyz = new THREE.Vector3(-1.0, -sv, -su);
      else if (face === 4) xyz = new THREE.Vector3(sv, -1.0, -su);
      else xyz = new THREE.Vector3(sv, su, -1.0); // face 5
      const r = xyz.length();
      // Apply GLTF swizzle: ECEF(x,y,z) -> GLTF(x, z, -y)
      return new THREE.Vector3(xyz.x / r, xyz.z / r, -xyz.y / r);
    };

    // Get edge vertices for proprietary tiles (reads from DataTexture)
    const getProprietaryEdgeVerts = (
      tile: S2Tile,
      edge: 'left' | 'right' | 'top' | 'bottom'
    ): { pos: THREE.Vector3[]; minR: number; maxR: number; avgR: number } => {
      const mesh = tile.sceneObject as THREE.Mesh;
      if (!mesh?.material) return { pos: [], minR: 0, maxR: 0, avgR: 0 };

      const mat = mesh.material as THREE.ShaderMaterial;
      const uniforms = mat.uniforms;
      if (!uniforms?.uHeightMap?.value || !uniforms?.uTileParams?.value) {
        return { pos: [], minR: 0, maxR: 0, avgR: 0 };
      }

      const heightMap = uniforms.uHeightMap.value as THREE.DataTexture;
      const tileParams = uniforms.uTileParams.value as THREE.Vector4;
      const minHeight = uniforms.uMinHeight?.value ?? 0;
      const maxHeight = uniforms.uMaxHeight?.value ?? 10000;
      const radii = uniforms.uRadii?.value ?? this.ellipsoidRadii;

      const face = Math.floor(tileParams.x);
      const zoom = tileParams.y;
      const tx = tileParams.z;
      const ty = tileParams.w;
      const tileUVSize = 1.0 / Math.pow(2.0, zoom);
      const hRange = maxHeight - minHeight;

      // Read heightmap texture data
      const texData = heightMap.image?.data as Float32Array | null;
      const dim = heightMap.image?.width ?? 259;
      if (!texData) return { pos: [], minR: 0, maxR: 0, avgR: 0 };

      const positions: THREE.Vector3[] = [];
      let minR = Infinity,
        maxR = -Infinity,
        sumR = 0;
      const numSamples = 32; // Sample along edge

      for (let i = 0; i <= numSamples; i++) {
        const t = i / numSamples;
        let uvX = 0,
          uvY = 0;

        // UV coordinates (0-1) for the tile edge
        if (edge === 'left') {
          uvX = 0;
          uvY = t;
        } else if (edge === 'right') {
          uvX = 1;
          uvY = t;
        } else if (edge === 'top') {
          uvX = t;
          uvY = 0;
        } else {
          uvX = t;
          uvY = 1;
        } // bottom

        // Compute global face UV
        const u = tx * tileUVSize + uvX * tileUVSize;
        const v = ty * tileUVSize + uvY * tileUVSize;

        // Sample heightmap (matching shader: (uv * 256 + 1.5) / 259)
        // Flip Y for texture lookup
        const hUvX = (uvX * 256 + 1.5) / 259;
        const hUvY = ((1 - uvY) * 256 + 1.5) / 259;
        const pixX = Math.floor(hUvX * dim);
        const pixY = Math.floor(hUvY * dim);
        const pixIdx = pixY * dim + pixX;

        const hNorm = texData[pixIdx] ?? 0.5;
        const h = minHeight + hNorm * hRange;

        // Compute world position
        const spherePos = faceUvToXyz(face, u, v);
        const worldPos = new THREE.Vector3(
          spherePos.x * (radii.x + h),
          spherePos.y * (radii.y + h),
          spherePos.z * (radii.z + h)
        );

        positions.push(worldPos);
        const r = worldPos.length();
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        sumR += r;
      }

      return {
        pos: positions,
        minR,
        maxR,
        avgR: positions.length > 0 ? sumR / positions.length : 0,
      };
    };

    // Check if tile uses proprietary heightmap material
    const isProprietary = (tile: S2Tile): boolean => {
      const mesh = tile.sceneObject as THREE.Mesh;
      if (!mesh?.material) return false;
      const mat = mesh.material as THREE.ShaderMaterial;
      return !!mat.uniforms?.uHeightMap?.value;
    };

    const checkPair = (t1: S2Tile, t2: S2Tile, axis: 'H' | 'V') => {
      // Force matrix update to ensure world coordinates are fresh
      t1.sceneObject!.updateMatrixWorld(true);
      t2.sceneObject!.updateMatrixWorld(true);

      // 1. Collect Edge Vertices
      const getEdgeVerts = (
        tile: S2Tile,
        uTarget: number,
        vTarget: number,
        uCmp: 'eq' | 'ignore'
      ): { pos: THREE.Vector3[]; minR: number; maxR: number; avgR: number } => {
        const bucketMap: Record<string, { pos: THREE.Vector3; r: number; edgeDist: number }> = {};
        let minR = Infinity;
        let maxR = -Infinity;
        let sumR = 0;

        tile.sceneObject!.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const posAttr = mesh.geometry.attributes.position;
            const uvAttr = mesh.geometry.attributes.uv;
            if (!uvAttr) return;

            for (let i = 0; i < posAttr.count; i++) {
              const u = uvAttr.getX(i);
              const v = uvAttr.getY(i);

              const margin = 0.001;
              let edgeDist = 0;
              let bucketKey = '';
              let isCandidate = false;

              // uCmp and vCmp are used to determine if we are checking vertical or horizontal seams
              if (uCmp === 'eq') {
                isCandidate = Math.abs(u - uTarget) < margin;
                edgeDist = Math.abs(u - uTarget);
                bucketKey = Math.round(v * 1000).toString();
              } else {
                isCandidate = Math.abs(v - vTarget) < margin;
                edgeDist = Math.abs(v - vTarget);
                bucketKey = Math.round(u * 1000).toString();
              }

              if (isCandidate) {
                const vLocal = new THREE.Vector3().fromBufferAttribute(posAttr, i);
                const vWorld = vLocal.clone().applyMatrix4(mesh.matrixWorld);
                const r = vWorld.length();

                const existing = bucketMap[bucketKey];
                if (
                  !existing ||
                  edgeDist < existing.edgeDist - 0.0001 ||
                  (Math.abs(edgeDist - existing.edgeDist) < 0.0001 && r > existing.r)
                ) {
                  bucketMap[bucketKey] = { pos: vWorld.clone(), r, edgeDist };
                }
              }
            }
          }
        });

        const verts = Object.values(bucketMap);
        verts.forEach((v) => {
          if (v.r < minR) minR = v.r;
          if (v.r > maxR) maxR = v.r;
          sumR += v.r;
        });

        return {
          pos: verts.map((v) => v.pos),
          minR,
          maxR,
          avgR: verts.length > 0 ? sumR / verts.length : 0,
        };
      };

      let v1Info = { pos: [] as THREE.Vector3[], avgR: 0, minR: 0, maxR: 0 };
      let v2Info = { pos: [] as THREE.Vector3[], avgR: 0, minR: 0, maxR: 0 };

      const t1Prop = isProprietary(t1);
      const t2Prop = isProprietary(t2);

      if (axis === 'H') {
        // Horizontal seam: t1's right edge <-> t2's left edge
        if (t1Prop) {
          v1Info = getProprietaryEdgeVerts(t1, 'right');
        } else {
          v1Info = getEdgeVerts(t1, 1.0, -1, 'eq');
        }
        if (t2Prop) {
          v2Info = getProprietaryEdgeVerts(t2, 'left');
        } else {
          v2Info = getEdgeVerts(t2, 0.0, -1, 'eq');
        }
      } else {
        // Vertical seam: t1's bottom edge <-> t2's top edge
        if (t1Prop) {
          v1Info = getProprietaryEdgeVerts(t1, 'bottom');
        } else {
          v1Info = getEdgeVerts(t1, -1, 0.0, 'ignore');
        }
        if (t2Prop) {
          v2Info = getProprietaryEdgeVerts(t2, 'top');
        } else {
          v2Info = getEdgeVerts(t2, -1, 1.0, 'ignore');
        }
      }

      const v1 = v1Info.pos;
      const v2 = v2Info.pos;

      if (v1.length === 0 || v2.length === 0) {
        // console.log(`[${t1.id} <-> ${t2.id}] No edge vertices found (v1=${v1.length}, v2=${v2.length})`);
        return;
      }
      errorsFound++; // Increment even if no "error" (gap) to show progress

      // 2. Brute Force Match with Breakdown
      let maxDistLocal = 0;
      let totalDist = 0;
      let totalHeightDist = 0;
      let totalLateralDist = 0;

      for (const p1 of v1) {
        let minDistSq = Infinity;
        let bestP2: THREE.Vector3 | null = null;
        for (const p2 of v2) {
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dz = p1.z - p2.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < minDistSq) {
            minDistSq = d2;
            bestP2 = p2;
          }
        }

        if (bestP2) {
          const d = Math.sqrt(minDistSq);
          if (d > maxDistLocal) maxDistLocal = d;
          totalDist += d;

          const r1 = p1.length();
          const r2 = bestP2.length();
          const hDist = Math.abs(r1 - r2);
          totalHeightDist += hDist;

          const latDist = Math.sqrt(Math.max(0, d * d - hDist * hDist));
          totalLateralDist += latDist;
        }
      }

      const count = v1.length;
      const avgDist = totalDist / count;
      const avgH = totalHeightDist / count;
      const avgLat = totalLateralDist / count;
      const avgR = (v1Info.avgR + v2Info.avgR) / 2;

      console.log(
        `Seam ${t1.id} <-> ${t2.id} (${axis}): Max=${maxDistLocal.toFixed(2)}, Avg=${avgDist.toFixed(2)} [H=${avgH.toFixed(2)}, Lat=${avgLat.toFixed(2)}] (n=${count}, Rad=${avgR.toFixed(0)})`
      );
      console.log(
        `  R1: [${v1Info.minR.toFixed(0)} - ${v1Info.maxR.toFixed(0)}], R2: [${v2Info.minR.toFixed(0)} - ${v2Info.maxR.toFixed(0)}]`
      );

      if (maxDistLocal > maxGlobalError) maxGlobalError = maxDistLocal;
      errorsFound++;
    };

    for (const t of loadedTiles) {
      const keyRight = `${t.face}_${t.zoom}_${t.x + 1}_${t.y}`;
      if (tilesByKey[keyRight]) checkPair(t, tilesByKey[keyRight], 'H');

      const keyUp = `${t.face}_${t.zoom}_${t.x}_${t.y + 1}`;
      if (tilesByKey[keyUp]) checkPair(t, tilesByKey[keyUp], 'V');
    }

    console.log(`--- Seam Check Complete ---`);
    console.log(`Checked ${errorsFound} seams. Max Global Gap: ${maxGlobalError.toFixed(5)} m`);
  }

  public logHeightmapStats() {
    console.log('--- Heightmap Pixel Analysis ---');
    const loadedTiles = Array.from(this.lruCache).filter(
      (t) => t.state === TILE_STATE.LOADED && t.sceneObject
    );
    // Find Face 5, Zoom 3 tiles (known problematic area)
    const targetTiles = loadedTiles.filter((t) => t.face === 5 && t.zoom === 3).slice(0, 2);

    if (targetTiles.length === 0) {
      console.log('No F5/L3 tiles found to analyze.');
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    targetTiles.forEach((tile) => {
      const mesh = tile.sceneObject as THREE.Mesh;
      const mat = mesh.material as any;
      const map = mat.uniforms.uHeightMap.value as THREE.Texture;

      if (!map || !map.image) {
        console.log(`Tile ${tile.id}: No image data.`);
        return;
      }

      console.log(`\nTile ${tile.id}:`);
      console.log(
        `  MinH: ${tile.minHeight.toFixed(2)}, MaxH: ${tile.maxHeight.toFixed(2)}, Range: ${(tile.maxHeight - tile.minHeight).toFixed(2)}`
      );

      const img = map.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap;
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const w = img.width;
      const h = img.height;
      const center = ctx.getImageData(Math.floor(w / 2), Math.floor(h / 2), 1, 1).data;
      const topLeft = ctx.getImageData(0, 0, 1, 1).data;
      const topRight = ctx.getImageData(w - 1, 0, 1, 1).data;
      const botLeft = ctx.getImageData(0, h - 1, 1, 1).data;
      const botRight = ctx.getImageData(w - 1, h - 1, 1, 1).data;

      console.log(`  Texture: ${w}x${h}, Format: ${map.format}, Type: ${map.type}`);
      console.log(
        `  Sample [Center]: R=${center[0]}, G=${center[1]}, B=${center[2]}, A=${center[3]}`
      );
      console.log(`  Sample [0,0]:    R=${topLeft[0]}`);
      console.log(`  Sample [${w - 1},0]:  R=${topRight[0]}`);
      console.log(`  Sample [0,${h - 1}]:  R=${botLeft[0]}`);
      console.log(`  Sample [${w - 1},${h - 1}]: R=${botRight[0]}`);
    });
    console.log('--------------------------------');
  }
}
