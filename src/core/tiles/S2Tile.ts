import * as THREE from 'three';
import { S2Geometry } from '../../utils/S2Geometry';
import { S2Tileset } from './S2Tileset';
import { ImplicitTiling, SubtreeParser } from './ImplicitTiling';
import { OBB } from 'three/examples/jsm/math/OBB.js';
import { S2HeightmapMaterial } from '../../materials/S2HeightmapMaterial';

export const TILE_STATE = {
  UNLOADED: 0,
  LOADING: 1,
  LOADED: 2,
  FAILED: 3,
} as const;

export type TileState = (typeof TILE_STATE)[keyof typeof TILE_STATE];

export class S2Tile {
  private static readonly HITBOX_GEO = new THREE.BoxGeometry(1, 1, 1);
  private static readonly HITBOX_MAT = new THREE.MeshBasicMaterial({
    visible: false,
  });
  private static readonly TEXT_DECODER = new TextDecoder('utf-8');

  public tileset: S2Tileset;
  public parent: S2Tile | null;

  // S2 Coordinates
  public face: number;
  public zoom: number;
  public x: number;
  public y: number;

  // Metrics
  public boundingBox: THREE.Box3;
  public obb: OBB;
  public geometricError: number;
  public occPoint: THREE.Vector3;
  public minHeight: number;
  public maxHeight: number;

  // State
  public state: TileState = TILE_STATE.UNLOADED;
  public sceneObject: THREE.Object3D | null = null;
  public isCurrentlyRefined: boolean = false; // True if children were rendered in the last frame
  public children: S2Tile[] = [];

  // User Data for generic storage (e.g. debug frames)
  public userData: Record<string, any> = {};

  // Implicit Tiling Info
  public mortonIndex: number;
  public lastVisitedFrame: number = 0;
  public subtreeParser: SubtreeParser | null = null;
  public loadedFrame: number = -1; // Frame count when tile finished loading
  public isSubtreeRoot: boolean = false;
  // Virtual procedural landing sub-tile (zoom > 6, borrows L6 GPU textures with zero network/VRAM overhead)
  public isVirtual: boolean = false;
  public virtualSourceTile: S2Tile | null = null;
  public lastFailedTime: number = 0;
  // Cached CPU heightmap array for O(1) landing altitude / terrain collision queries
  public heightData: Float32Array | null = null;
  public heightDim: number = 0;
  // Fallback Flag
  public useHorizonCulling: boolean = true;
  private isFallbackOccPoint = false;
  private subtreeLoading: boolean = false; // Prevent redundant fetches
  private abortController: AbortController | null = null;
  private lastShowNormals: boolean = false;
  private lastShowOcc: boolean = false;
  private lastColorByLevel: boolean = false;
  private lastUniformVersion: number = -1;
  public lastWireframe: boolean = false;

  constructor(
    tileset: S2Tileset,
    parent: S2Tile | null,
    face: number,
    zoom: number,
    x: number,
    y: number,
    geometricError: number,
    minH: number = -10000,
    maxH: number = 10000,
    occPoint: THREE.Vector3 | null = null
  ) {
    this.tileset = tileset;
    this.parent = parent;
    this.face = face;
    this.zoom = zoom;
    this.x = x;
    this.y = y;
    this.geometricError = geometricError;
    this.maxHeight = maxH;
    this.minHeight = minH;

    // Calculate Bounds
    // Synchronize with tileset planetary ellipsoid radii
    const planetRadii = this.tileset.ellipsoidRadii;
    this.boundingBox = S2Geometry.getTileBounds(face, x, y, zoom, minH, maxH, planetRadii);
    this.obb = S2Geometry.getTileOBB(face, x, y, zoom, minH, maxH, planetRadii);

    // Compute Morton Index relative to the parent subtree root?
    // Actually, for global Implicit Tiling, we normally have subtrees.
    // For now, let's just track x/y.
    this.mortonIndex = 0; // Placeholder, used by Subtree logic

    // Initialize occPoint
    if (occPoint && occPoint.lengthSq() > 1.0) {
      this.occPoint = occPoint;
      this.useHorizonCulling = true;
      this.isFallbackOccPoint = false;
    } else {
      // Fallback: Use center of OBB projected to Surface Radius + MaxHeight
      const safeHeight = Math.max(0, this.maxHeight);
      /* console.warn(
        `[${this.id}] Missing OccPoint! Using Fallback (Surface + MaxHeight=${safeHeight}).`
      ); */
      const dir = this.obb.center.clone().normalize();
      const surfacePoint = dir.clone().multiply(planetRadii);
      this.occPoint = surfacePoint.addScaledVector(dir, safeHeight);
      this.useHorizonCulling = true;
      this.isFallbackOccPoint = true;
    }
  }

  public get id(): string {
    return `${this.face}_${this.zoom}_${this.x}_${this.y}`;
  }

  // --- Implicit Tiling Methods ---

  public loadSubtree(): Promise<void> {
    // Only if this is a subtree root
    // For now, hardcode subtreeLevels = 5
    // So levels 0, 5, 10... are roots.
    // Construct URI. tileset.json says "subtrees/face0_{level}_{x}_{y}.subtree"

    const url = `${this.tileset.baseUrl}/subtrees/face${this.face}_${this.zoom}_${this.x}_${this.y}.subtree${this.tileset.tileCacheQuery}`;

    if (this.subtreeLoading || this.subtreeParser) return Promise.resolve();
    this.subtreeLoading = true;

    return fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load subtree ${url}`);
        return res.arrayBuffer();
      })
      .then(async (buffer) => {
        const parser = new SubtreeParser();
        await parser.parse(buffer);
        this.subtreeParser = parser;

        // Refresh own metadata if available (index 0 in property table)
        const myMeta = this.subtreeParser.getTileMetadata(0);
        if (myMeta) {
          if (myMeta.minHeight !== undefined) {
            const radii = this.tileset.ellipsoidRadii;
            const hMin = myMeta.minHeight;
            const hMax = myMeta.maxHeight;

            // Fix: Only overwrite occPoint if the subtree data is valid (non-zero)
            if (myMeta.occPoint && myMeta.occPoint.lengthSq() > 1.0) {
              this.occPoint = myMeta.occPoint;
              this.useHorizonCulling = true;
              this.isFallbackOccPoint = false;
            } else if (myMeta.occPoint) {
              console.warn(`[${this.id}] Ignoring Zero-length OccPoint from Subtree`);
            }

            this.minHeight = hMin;
            this.maxHeight = hMax;

            this.boundingBox = S2Geometry.getTileBounds(
              this.face,
              this.x,
              this.y,
              this.zoom,
              this.minHeight,
              this.maxHeight,
              radii
            );
            this.obb = S2Geometry.getTileOBB(
              this.face,
              this.x,
              this.y,
              this.zoom,
              hMin,
              hMax,
              radii
            );
          }
        }

        this.subtreeLoading = false;
      })
      .catch((err) => {
        this.subtreeLoading = false;
        console.error(`[${this.id}] Failed to load subtree`, err);
      });
  }

  public checkChildAvailability(childX: number, childY: number, childLevel: number): boolean {
    if (!this.subtreeParser && this.parent) {
      return this.parent.checkChildAvailability(childX, childY, childLevel);
    }

    if (this.subtreeParser) {
      const relLevel = childLevel - this.zoom;

      // Calculate local coordinates relative to this subtree root
      const factor = 2 ** relLevel;
      const rootCornerX = this.x * factor;
      const rootCornerY = this.y * factor;

      const localX = childX - rootCornerX;
      const localY = childY - rootCornerY;

      const index = ImplicitTiling.getMortonIndex(relLevel, localX, localY);
      return this.subtreeParser.getTileAvailable(index);
    }

    return false; // Default fail
  }

  public checkContentAvailability(): boolean {
    if (this.isVirtual) return true;
    let root: S2Tile | null = this;
    while (root && !root.subtreeParser) {
      if (root.isSubtreeRoot && !root.subtreeParser) {
        // This is a subtree root but parser not loaded yet.
        // We should arguably return FALSE until loaded to avoid 404s,
        // OR return TRUE to allow speculative loading (but risking 404s).
        // Given the user issue "fantasy tiles", safest is to wait for subtree?
        // BUT: If key tiles (Level 0) don't render, nothing shows.
        // Let's stick to default TRUE (allow) if parser missing, but log it.
        // console.log(`[${this.id}] Ancestor ${root.id} parser not ready. allowing.`);
        break;
      }
      root = root.parent;
    }

    if (root && root.subtreeParser) {
      const relLevel = this.zoom - root.zoom;
      const factor = 2 ** relLevel;
      const rootCornerX = root.x * factor;
      const rootCornerY = root.y * factor;

      const localX = this.x - rootCornerX;
      const localY = this.y - rootCornerY;

      const index = ImplicitTiling.getMortonIndex(relLevel, localX, localY);
      const available = root.subtreeParser.getContentAvailable(index);

      return available;
    }

    // Default allow if no subtree logic found
    return true;
  }

  public checkNewSubtreeAvailability(childX: number, childY: number, childLevel: number): boolean {
    let root: S2Tile | null = this;
    while (root && !root.subtreeParser) {
      if (root.isSubtreeRoot && !root.subtreeParser) {
        return false; // Parser not ready, assume false safely
      }
      root = root.parent;
    }

    if (root && root.subtreeParser) {
      const relLevel = childLevel - root.zoom;
      // "Child Subtree" info is at the relLevel = subtreeLevels.
      // E.g. if subtreeLevels = 2, children are at level 2 relative to root.
      // We assume correct level is passed.

      // Local coordinates relative to subtree root
      const factor = 2 ** relLevel;
      const rootCornerX = root.x * factor;
      const rootCornerY = root.y * factor;

      const localX = childX - rootCornerX;
      const localY = childY - rootCornerY;

      // For child subtree availability, the index is just the Morton code at this level
      // No pyramid offset needed.
      const index = ImplicitTiling.morton2D(localX, localY);
      return root.subtreeParser.getChildSubtreeAvailable(index);
    }

    return false;
  }

  public getChildMetadata(childX: number, childY: number, childLevel: number): any {
    let root: S2Tile | null = this;
    while (root && !root.subtreeParser) {
      if (root.isSubtreeRoot && !root.subtreeParser) {
        return null; // Parser not ready
      }
      root = root.parent;
    }

    if (root && root.subtreeParser) {
      const relLevel = childLevel - root.zoom;
      const factor = 2 ** relLevel;
      const rootCornerX = root.x * factor;
      const rootCornerY = root.y * factor;

      const localX = childX - rootCornerX;
      const localY = childY - rootCornerY;

      const index = ImplicitTiling.getMortonIndex(relLevel, localX, localY);
      const meta = root.subtreeParser.getTileMetadata(index);

      /* if (!meta || !meta.occPoint) {
        console.warn(`[getChildMetadata] Failed for ${childLevel}_${childX}_${childY}:`, {
          root: root.id,
          relLevel,
          localX,
          localY,
          index,
          hasMeta: !!meta,
          count: (root.subtreeParser as any).tileMetadataTable?.count,
        });
      } */

      return meta;
    }
    return null;
  }

  public async loadContent(): Promise<void> {
    if (this.state !== TILE_STATE.UNLOADED) return;
    this.state = TILE_STATE.LOADING;

    const controller = new AbortController();
    this.abortController = controller;
    const signal = controller.signal;

    try {
      const url = this.getContentUrl();
      const arrayBuffer = await this.tileset.fetchTileBuffer(url, signal);

      if (signal.aborted || this.abortController !== controller) {
        if (this.abortController === controller) {
          this.state = TILE_STATE.UNLOADED;
        }
        return;
      }

      // Fast-path for proprietary heightmap + KTX2 GLBs:
      // Bypasses GLTFLoader scene/material overhead and transcodes Color KTX2,
      // Albedo KTX2, and Deflate Heightmap 100% in parallel.
      if (this.tileset.tileFormat === 'proprietary_heightmap' && this.tileset.templateGeometry) {
        const handled = await this.tryHandleProprietaryGlbDirect(arrayBuffer, controller);
        if (handled) return;
        if (signal.aborted || this.abortController !== controller) {
          if (this.abortController === controller) {
            this.state = TILE_STATE.UNLOADED;
          }
          return;
        }
      }

      const gltf = await this.tileset.parseGltfBuffer(arrayBuffer, signal);

      if (signal.aborted || this.abortController !== controller) {
        if (this.abortController === controller) {
          this.state = TILE_STATE.UNLOADED;
        }
        return;
      }

      await this.handleLoadedGltf(gltf, controller);
    } catch (err: any) {
      if (this.abortController !== controller) {
        // Stale aborted load unwinding after a newer load already started — never clobber new state
        return;
      }
      if (
        (err instanceof Error && (err.name === 'AbortError' || err.message === 'Aborted')) ||
        signal.aborted
      ) {
        this.state = TILE_STATE.UNLOADED;
        return;
      }

      console.error(`Failed to load tile ${this.id}`, err);
      this.state = TILE_STATE.FAILED;
      this.lastFailedTime = performance.now();
    } finally {
      if (this.abortController === controller) {
        this.abortController = null;
      }
    }
  }

  private async decodeHeightmapBuffer(
    buffer: ArrayBuffer,
    mimeType: string,
    byteOffset: number = 0,
    byteLength: number = buffer.byteLength - byteOffset
  ): Promise<THREE.DataTexture | null> {
    let dim = 0;
    let float32: Float32Array | null = null;

    if (mimeType === 'image/x-s2-heightmap-deflate') {
      // 12-byte header: <HBBHHI (magic=0x3253, ver=1, method=1, dim, maxCode, compLen)
      const view = new DataView(buffer, byteOffset, byteLength);
      const magic = view.getUint16(0, true);
      const version = view.getUint8(2);
      const method = view.getUint8(3);
      dim = view.getUint16(4, true);
      const maxCode = Math.max(1, view.getUint16(6, true));
      const compLen = view.getUint32(8, true);

      if (magic !== 0x3253 || version !== 1 || (method !== 1 && method !== 2) || dim < 2) {
        throw new Error(
          `Unsupported compressed heightmap header: magic=0x${magic.toString(16)} v=${version} m=${method} dim=${dim}`
        );
      }

      const compressedSlice = new Uint8Array(buffer, byteOffset + 12, compLen);
      const ds = new DecompressionStream('deflate');
      const writer = ds.writable.getWriter();
      const writePromise = writer.write(compressedSlice).then(() => writer.close());
      const decompressedBuf = await new Response(ds.readable).arrayBuffer();
      await writePromise;

      const n = dim * dim;
      const raw = new Uint8Array(decompressedBuf);
      if (raw.byteLength < n * 2) {
        throw new Error(
          `Decompressed heightmap too small: got ${raw.byteLength}, expected ${n * 2}`
        );
      }

      // Unshuffle (hi plane + lo plane) -> un-ZigZag -> reverse 2D avg (method=1) or LOCO-I/MED (method=2)
      // Row 0 & Col 0 hoisted out of inner loop + split MED/AVG loops for optimal V8 JIT speed.
      const grid = new Uint16Array(n);
      const invMax = 1.0 / maxCode;
      float32 = new Float32Array(n);

      // Row 0
      {
        const zz0 = (raw[0] << 8) | raw[n];
        const v0 = ((zz0 >>> 1) ^ -(zz0 & 1)) & 0xffff;
        grid[0] = v0;
        float32[0] = v0 * invMax;
        for (let c = 1; c < dim; c++) {
          const zz = (raw[c] << 8) | raw[n + c];
          const diff = (zz >>> 1) ^ -(zz & 1);
          const val = (grid[c - 1] + diff) & 0xffff;
          grid[c] = val;
          float32[c] = val * invMax;
        }
      }

      if (method === 2) {
        // LOCO-I / MED predictor
        for (let r = 1; r < dim; r++) {
          const rowOff = r * dim;
          const upOff = rowOff - dim;
          const zzC0 = (raw[rowOff] << 8) | raw[n + rowOff];
          const vC0 = (grid[upOff] + ((zzC0 >>> 1) ^ -(zzC0 & 1))) & 0xffff;
          grid[rowOff] = vC0;
          float32[rowOff] = vC0 * invMax;

          let left = vC0;
          let ul = grid[upOff];
          for (let c = 1; c < dim; c++) {
            const k = rowOff + c;
            const up = grid[upOff + c];
            const zz = (raw[k] << 8) | raw[n + k];
            const diff = (zz >>> 1) ^ -(zz & 1);
            const mx = left > up ? left : up;
            const mn = left < up ? left : up;
            const pred = ul >= mx ? mn : ul <= mn ? mx : left + up - ul;
            const val = (pred + diff) & 0xffff;
            grid[k] = val;
            float32[k] = val * invMax;
            left = val;
            ul = up;
          }
        }
      } else {
        // 2D average predictor
        for (let r = 1; r < dim; r++) {
          const rowOff = r * dim;
          const upOff = rowOff - dim;
          const zzC0 = (raw[rowOff] << 8) | raw[n + rowOff];
          const vC0 = (grid[upOff] + ((zzC0 >>> 1) ^ -(zzC0 & 1))) & 0xffff;
          grid[rowOff] = vC0;
          float32[rowOff] = vC0 * invMax;

          let left = vC0;
          for (let c = 1; c < dim; c++) {
            const k = rowOff + c;
            const zz = (raw[k] << 8) | raw[n + k];
            const diff = (zz >>> 1) ^ -(zz & 1);
            const val = (((left + grid[upOff + c]) >>> 1) + diff) & 0xffff;
            grid[k] = val;
            float32[k] = val * invMax;
            left = val;
          }
        }
      }
    } else {
      // Legacy uncompressed Uint16 heightmap
      const totalShorts = Math.floor(byteLength / 2);
      dim = Math.floor(Math.sqrt(totalShorts));
      const requiredShorts = dim * dim;

      if (totalShorts >= requiredShorts && totalShorts <= requiredShorts + 2) {
        const uint16 = new Uint16Array(buffer, byteOffset, requiredShorts);
        float32 = new Float32Array(requiredShorts);
        for (let k = 0; k < requiredShorts; k++) {
          float32[k] = uint16[k] / 65535.0;
        }
      } else {
        console.error(
          `[S2Tile] Non-square height buffer: ${totalShorts} shorts (Dim=${dim}, Req=${requiredShorts})`
        );
      }
    }

    if (!float32 || dim <= 0) return null;

    const heightMap = new THREE.DataTexture(float32, dim, dim, THREE.RedFormat, THREE.FloatType);
    heightMap.wrapS = THREE.ClampToEdgeWrapping;
    heightMap.wrapT = THREE.ClampToEdgeWrapping;
    heightMap.minFilter = THREE.LinearFilter;
    heightMap.magFilter = THREE.LinearFilter;
    heightMap.needsUpdate = true;
    this.heightData = float32;
    this.heightDim = dim;
    return heightMap;
  }

  /**
   * Samples exact DEM base elevation (in meters) at tile-local UV (uLocal, vLocal in [0, 1])
   * from this real tile's cached CPU heightmap array.
   */
  public sampleBaseHeightMeters(uLocal: number, vLocal: number): number | null {
    if (!this.heightData || this.heightDim < 4) return null;
    const dim = this.heightDim;
    const span = dim - 3; // 256 for 259x259 padded heightmap
    // Match S2HeightmapMaterial: exact_259 tiles (and all Z7-Z12 ROIs) use pixel 1..257 (UV 1.5/259..257.5/259);
    // legacy pre-fix Z0-Z6 tiles resampled 260->259 (UV 2.5/259..257.5/259).
    const isIntPadded = !this.tileset.demUvExact && this.zoom <= 6;
    const uvX = isIntPadded ? (uLocal * (dim - 4.0) + 2.5) / dim : (uLocal * span + 1.5) / dim;
    const uvY = isIntPadded
      ? ((1.0 - vLocal) * (dim - 4.0) + 2.5) / dim
      : ((1.0 - vLocal) * span + 1.5) / dim;
    const fx = Math.max(0, Math.min(dim - 1.001, uvX * dim - 0.5));
    const fy = Math.max(0, Math.min(dim - 1.001, uvY * dim - 0.5));
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(dim - 1, x0 + 1);
    const y1 = Math.min(dim - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;

    const h00 = this.heightData[y0 * dim + x0];
    const h10 = this.heightData[y0 * dim + x1];
    const h01 = this.heightData[y1 * dim + x0];
    const h11 = this.heightData[y1 * dim + x1];
    const hNorm = (h00 + (h10 - h00) * tx) * (1 - ty) + (h01 + (h11 - h01) * tx) * ty;
    return this.minHeight + hNorm * (this.maxHeight - this.minHeight);
  }

  /**
   * Synchronously constructs a lightweight virtual procedural landing sub-tile (zoom > 6)
   * by borrowing its real Level-6 ancestor's GPU textures with a sub-tile UV remap.
   */
  public buildVirtualSceneObject(): boolean {
    if (!this.isVirtual || this.state === TILE_STATE.LOADED) return false;
    const src = this.virtualSourceTile;
    if (!src || src.state !== TILE_STATE.LOADED || !src.sceneObject || !this.tileset.templateGeometry) {
      return false;
    }

    const srcMat = (src.sceneObject as THREE.Mesh).material as S2HeightmapMaterial | undefined;
    if (!srcMat?.uniforms) return false;

    const dz = this.zoom - src.zoom;
    const invSub = 1.0 / 2 ** dz;
    const subOffX = (this.x - (src.x << dz)) * invSub;
    const subOffY = (this.y - (src.y << dz)) * invSub;

    this.minHeight = src.minHeight;
    this.maxHeight = src.maxHeight;

    const planetRadii = this.tileset.ellipsoidRadii;
    this.boundingBox = S2Geometry.getTileBounds(
      this.face,
      this.x,
      this.y,
      this.zoom,
      this.minHeight - 20,
      this.maxHeight + 20,
      planetRadii
    );
    this.obb = S2Geometry.getTileOBB(
      this.face,
      this.x,
      this.y,
      this.zoom,
      this.minHeight - 20,
      this.maxHeight + 20,
      planetRadii
    );
    const dir = this.obb.center.clone().normalize();
    const surfacePoint = dir.clone().multiply(planetRadii);
    this.occPoint = surfacePoint.addScaledVector(dir, Math.max(0, this.maxHeight + 20));

    const material = new S2HeightmapMaterial(
      {
        uHeightMap: { value: srcMat.uniforms.uHeightMap.value },
        uColorMap: { value: srcMat.uniforms.uColorMap.value },
        uAlbedoMap: { value: srcMat.uniforms.uAlbedoMap.value },
        uHasAlbedo: { value: srcMat.uniforms.uHasAlbedo.value },
        uMinHeight: { value: src.minHeight },
        uMaxHeight: { value: src.maxHeight },
        uHeightMapSize: { value: srcMat.uniforms.uHeightMapSize?.value ?? 259.0 },
        uDemUvExact: { value: this.tileset.demUvExact },
        uHeightEncoding: { value: srcMat.uniforms.uHeightEncoding.value },
        uEnablePanSharpening: { value: this.tileset.debug.enablePanSharpening },
        uPolarUvMode: { value: this.tileset.debug.polarUvMode },
        uColorUvTransform: { value: srcMat.uniforms.uColorUvTransform.value.clone() },
        uAlbedoUvTransform: { value: srcMat.uniforms.uAlbedoUvTransform.value.clone() },
        uColorMapSize: { value: srcMat.uniforms.uColorMapSize.value },
        uAlbedoMapSize: { value: srcMat.uniforms.uAlbedoMapSize.value },
        uColorSmoothness: { value: this.tileset.debug.colorSmoothness },
        uRoughness: { value: this.tileset.shading.roughness },
        uRegolithFactor: { value: this.tileset.shading.regolithFactor },
        uReliefStrength: { value: this.tileset.shading.reliefStrength },
        uNormalSharpness: { value: this.tileset.shading.normalSharpness },
        uMicroBumpStrength: { value: this.tileset.shading.microBumpStrength },
        uSelfShadowStrength: { value: this.tileset.shading.selfShadowStrength },
        uDetailMap: { value: this.tileset.detailMap },
        uHasDetailMap: { value: !!this.tileset.detailMap },
        uDetailStrength: { value: this.tileset.shading.detailStrength },
        uSurfaceMode: { value: this.tileset.shading.surfaceMode },
        uTime: { value: this.tileset.elapsedTime },
        uNightLightsMap: { value: this.tileset.nightLightsMap },
        uHasNightLights: { value: !!this.tileset.nightLightsMap },
        uHasPerTileNightLights: { value: this.tileset.hasPerTileNightLights },
        uNightLightsIntensity: { value: this.tileset.nightLightsIntensity },
        uCloudMap: { value: this.tileset.earthCloudMap },
        uHasCloudMap: { value: !!this.tileset.earthCloudMap },
        uLiveCloudMap: { value: this.tileset.earthLiveCloudMap },
        uUseLiveClouds: { value: this.tileset.useLiveClouds && !!this.tileset.earthLiveCloudMap },
        uCloudDrift: { value: this.tileset.cloudDriftCycles },
        uCloudShadowStrength: { value: this.tileset.cloudShadowStrength },
        uSeasonsMap: { value: this.tileset.earthSeasonsMap },
        uHasSeasonsMap: { value: !!this.tileset.earthSeasonsMap },
        uSeasonMonth: { value: this.tileset.seasonsEnabled ? this.tileset.seasonMonth : 6.0 },
        uEclipseOccluder: { value: this.tileset.eclipseOccluder.clone() },
        uEclipseSunDirLocal: { value: this.tileset.eclipseSunDirLocal.clone() },
        uEclipseParams: { value: this.tileset.eclipseParams.clone() },
        uCutawayEnabled: { value: this.tileset.cutawayEnabled ? 1.0 : 0.0 },
        uSourceUvRect: { value: new THREE.Vector4(subOffX, subOffY, invSub, src.zoom) },
        uProceduralStrength: {
          value: this.tileset.virtualLanding.enabled
            ? this.tileset.virtualLanding.displacementStrength
            : 0.0,
        },
        uRadii: { value: this.tileset.ellipsoidRadii.clone() },
        uTileParams: { value: new THREE.Vector4(this.face, this.zoom, this.x, this.y) },
      },
      { landingDetail: this.tileset.shading.surfaceMode !== 1 }
    );

    const mesh = new THREE.Mesh(
      this.tileset.virtualTemplateGeometry ?? this.tileset.templateGeometry,
      material
    );
    mesh.frustumCulled = false;
    this.sceneObject = mesh;

    if (this.obb) {
      const hitBox = new THREE.Mesh(S2Tile.HITBOX_GEO, S2Tile.HITBOX_MAT);
      hitBox.userData.tile = this;
      hitBox.position.copy(this.obb.center);
      hitBox.scale.set(this.obb.halfSize.x * 2, this.obb.halfSize.y * 2, this.obb.halfSize.z * 2);
      const rot4 = new THREE.Matrix4().setFromMatrix3(this.obb.rotation);
      hitBox.setRotationFromMatrix(rot4);
      mesh.add(hitBox);
      mesh.userData.hitBox = hitBox;
    }

    this.sceneObject.userData.tile = this;
    this.lastUniformVersion = -1;
    this.state = TILE_STATE.LOADED;
    this.loadedFrame = this.tileset.frameCount;
    this.tileset.onTileLoaded(this);
    this.updateDebugVisuals(true);
    return true;
  }

  private async tryHandleProprietaryGlbDirect(
    arrayBuffer: ArrayBuffer,
    controller: AbortController
  ): Promise<boolean> {
    if (arrayBuffer.byteLength < 28) return false;
    const header = new DataView(arrayBuffer);
    if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2) {
      return false;
    }

    // Chunk 0: JSON
    const jsonLen = header.getUint32(12, true);
    const jsonType = header.getUint32(16, true);
    if (jsonType !== 0x4e4f534a || 20 + jsonLen > arrayBuffer.byteLength) return false;

    const binHeaderOff = 20 + jsonLen;
    if (binHeaderOff + 8 > arrayBuffer.byteLength) return false;
    const binLen = header.getUint32(binHeaderOff, true);
    const binType = header.getUint32(binHeaderOff + 4, true);
    if (binType !== 0x004e4942) return false;
    const binStart = binHeaderOff + 8;
    if (binStart + binLen > arrayBuffer.byteLength) return false;

    const jsonStr = S2Tile.TEXT_DECODER.decode(new Uint8Array(arrayBuffer, 20, jsonLen));
    const json = JSON.parse(jsonStr);
    const images: any[] | undefined = json.images;
    const bufferViews: any[] | undefined = json.bufferViews;
    if (!Array.isArray(images) || !Array.isArray(bufferViews)) return false;

    let colorImg: any = null;
    let albedoImg: any = null;
    let heightImg: any = null;
    const ktxImages: any[] = [];

    for (const img of images) {
      if (
        (img.mimeType === 'image/x-s2-heightmap-deflate' ||
          img.mimeType === 'image/x-s2-heightmap') &&
        img.bufferView !== undefined
      ) {
        heightImg = img;
      } else if (img.mimeType === 'image/ktx2' && img.bufferView !== undefined) {
        ktxImages.push(img);
        const name = (img.name || '').toLowerCase();
        if (name === 'color') colorImg = img;
        else if (name === 'albedo') albedoImg = img;
      }
    }

    if (!colorImg && ktxImages.length >= 1) colorImg = ktxImages[0];
    if (!albedoImg && ktxImages.length >= 2) {
      albedoImg = ktxImages.find((img) => img !== colorImg) ?? null;
    }

    // Fall back to GLTFLoader if heightmap or KTX2 color is missing (e.g. PNG/WebP legacy tiles)
    if (!heightImg || !colorImg) return false;

    const sliceBv = (bvIndex: number): ArrayBuffer | null => {
      const bv = bufferViews[bvIndex];
      if (!bv || bv.byteLength === undefined) return null;
      const off = binStart + (bv.byteOffset ?? 0);
      return arrayBuffer.slice(off, off + bv.byteLength);
    };

    const colorBuf = sliceBv(colorImg.bufferView);
    const albedoBuf = albedoImg ? sliceBv(albedoImg.bufferView) : null;
    const heightBv = bufferViews[heightImg.bufferView];
    if (!colorBuf || !heightBv) return false;

    const signal = controller.signal;
    const heightOff = binStart + (heightBv.byteOffset ?? 0);
    const heightLen = heightBv.byteLength as number;

    // Transcode Color KTX2, Albedo KTX2, and Deflate Heightmap 100% in parallel!
    const [colorMap, albedoMap, heightMap] = await Promise.all([
      this.tileset.transcodeKtx2(colorBuf, signal),
      albedoBuf ? this.tileset.transcodeKtx2(albedoBuf, signal) : Promise.resolve(null),
      this.decodeHeightmapBuffer(arrayBuffer, heightImg.mimeType, heightOff, heightLen),
    ]);

    if (signal.aborted || this.abortController !== controller) {
      heightMap?.dispose();
      colorMap?.dispose();
      albedoMap?.dispose();
      return true;
    }

    if (!heightMap) {
      colorMap?.dispose();
      albedoMap?.dispose();
      return false;
    }

    // Ensure colorMap stays sRGB and albedoMap stays linear reflectance
    colorMap.colorSpace = THREE.SRGBColorSpace;

    const parserExtras = json.extras;
    if (parserExtras) {
      if (!this.userData.extras) this.userData.extras = {};
      Object.assign(this.userData.extras, parserExtras);
    }

    this.applyElevationMetadata(parserExtras);
    this.buildProprietarySceneObject(heightMap, colorMap, albedoMap, parserExtras);
    return true;
  }

  private applyElevationMetadata(parserExtras: any): { minH: number; maxH: number } {
    const parentMeta = this.isSubtreeRoot
      ? this.subtreeParser?.getTileMetadata(0) ?? null
      : this.parent
        ? this.parent.getChildMetadata(this.x, this.y, this.zoom)
        : null;
    let minH = parentMeta?.minHeight;
    let maxH = parentMeta?.maxHeight;

    if (parserExtras?.minHeight !== undefined) minH = parserExtras.minHeight;
    if (parserExtras?.maxHeight !== undefined) maxH = parserExtras.maxHeight;

    if (minH !== undefined) this.minHeight = minH;
    if (maxH !== undefined) this.maxHeight = maxH;

    const planetRadii = this.tileset.ellipsoidRadii;
    this.boundingBox = S2Geometry.getTileBounds(
      this.face,
      this.x,
      this.y,
      this.zoom,
      this.minHeight,
      this.maxHeight,
      planetRadii
    );
    this.obb = S2Geometry.getTileOBB(
      this.face,
      this.x,
      this.y,
      this.zoom,
      this.minHeight,
      this.maxHeight,
      planetRadii
    );

    if (parserExtras?.occPoint !== undefined) {
      const p = parserExtras.occPoint;
      if (Array.isArray(p) && p.length === 3) {
        const gltfOcc = new THREE.Vector3(p[0], p[2], -p[1]);
        if (this.isFallbackOccPoint && gltfOcc.lengthSq() > 1.0) {
          this.occPoint = gltfOcc;
          this.useHorizonCulling = true;
          this.isFallbackOccPoint = false;
        }
      }
    }

    if (this.isFallbackOccPoint) {
      const dir = this.obb.center.clone().normalize();
      const surfacePoint = dir.clone().multiply(planetRadii);
      this.occPoint = surfacePoint.addScaledVector(dir, Math.max(0, this.maxHeight));
    }

    return { minH: minH ?? -10000, maxH: maxH ?? 10000 };
  }

  private buildProprietarySceneObject(
    heightMap: THREE.Texture | null,
    colorMap: THREE.Texture | null,
    albedoMap: THREE.Texture | null,
    parserExtras: any
  ) {
    for (const tex of [colorMap, albedoMap]) {
      if (tex) {
        const hasMips = Array.isArray((tex as any).mipmaps) && (tex as any).mipmaps.length > 1;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = hasMips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        if (hasMips) {
          tex.anisotropy = 4;
        }
        tex.needsUpdate = true;
      }
    }
    if (albedoMap) {
      albedoMap.colorSpace = THREE.NoColorSpace;
      albedoMap.needsUpdate = true;
      if (this.tileset.shading.surfaceMode === 1 && !this.tileset.hasPerTileNightLights) {
        this.tileset.hasPerTileNightLights = true;
      }
    }

    // Eagerly upload decoded textures to VRAM immediately so group swaps never stall a frame
    this.tileset.preUploadTextures(heightMap, colorMap, albedoMap);

    const encoding = 0;
    const texPadding = Number(parserExtras?.texturePadding ?? 0);
    const getTexSize = (tex: THREE.Texture | null, fallbackSize: number): number => {
      const img = tex?.image as { width?: number } | undefined;
      const mip0 = (tex as unknown as { mipmaps?: Array<{ width?: number }> })?.mipmaps?.[0];
      return img?.width || mip0?.width || fallbackSize;
    };
    const getUvTransform = (tex: THREE.Texture | null, fallbackSize: number): THREE.Vector2 => {
      if (!texPadding || texPadding <= 0) return new THREE.Vector2(1.0, 0.0);
      const size = getTexSize(tex, fallbackSize);
      if (size <= 2 * texPadding) return new THREE.Vector2(1.0, 0.0);
      return new THREE.Vector2((size - 2 * texPadding) / size, texPadding / size);
    };

    const heightMapSize = getTexSize(heightMap, 259);
    const colorMapSize = getTexSize(colorMap, 256);
    const albedoMapSize = getTexSize(albedoMap, 1024);
    const colorUvTransform = getUvTransform(colorMap, 256);
    const albedoUvTransform = getUvTransform(albedoMap, 1024);

    const material = new S2HeightmapMaterial(
      {
        uHeightMap: { value: heightMap },
        uColorMap: { value: colorMap },
        uAlbedoMap: { value: albedoMap },
        uHasAlbedo: { value: !!albedoMap },
        uMinHeight: { value: this.minHeight },
        uMaxHeight: { value: this.maxHeight },
        uHeightMapSize: { value: heightMapSize },
        uDemUvExact: { value: this.tileset.demUvExact },
        uHeightEncoding: { value: encoding },
        uEnablePanSharpening: { value: this.tileset.debug.enablePanSharpening },
        uPolarUvMode: { value: this.tileset.debug.polarUvMode },
        uColorUvTransform: { value: colorUvTransform },
        uAlbedoUvTransform: { value: albedoUvTransform },
        uColorMapSize: { value: colorMapSize },
        uAlbedoMapSize: { value: albedoMapSize },
        uColorSmoothness: { value: this.tileset.debug.colorSmoothness },
        uRoughness: { value: this.tileset.shading.roughness },
        uRegolithFactor: { value: this.tileset.shading.regolithFactor },
        uReliefStrength: { value: this.tileset.shading.reliefStrength },
        uNormalSharpness: { value: this.tileset.shading.normalSharpness },
        uMicroBumpStrength: { value: this.tileset.shading.microBumpStrength },
        uSelfShadowStrength: { value: this.tileset.shading.selfShadowStrength },
        uDetailMap: { value: this.tileset.detailMap },
        uHasDetailMap: { value: !!this.tileset.detailMap },
        uDetailStrength: { value: this.tileset.shading.detailStrength },
        uSurfaceMode: { value: this.tileset.shading.surfaceMode },
        uTime: { value: this.tileset.elapsedTime },
        uNightLightsMap: { value: this.tileset.nightLightsMap },
        uHasNightLights: { value: !!this.tileset.nightLightsMap },
        uHasPerTileNightLights: { value: this.tileset.hasPerTileNightLights },
        uNightLightsIntensity: { value: this.tileset.nightLightsIntensity },
        uCloudMap: { value: this.tileset.earthCloudMap },
        uHasCloudMap: { value: !!this.tileset.earthCloudMap },
        uLiveCloudMap: { value: this.tileset.earthLiveCloudMap },
        uUseLiveClouds: { value: this.tileset.useLiveClouds && !!this.tileset.earthLiveCloudMap },
        uCloudDrift: { value: this.tileset.cloudDriftCycles },
        uCloudShadowStrength: { value: this.tileset.cloudShadowStrength },
        uSeasonsMap: { value: this.tileset.earthSeasonsMap },
        uHasSeasonsMap: { value: !!this.tileset.earthSeasonsMap },
        uSeasonMonth: { value: this.tileset.seasonsEnabled ? this.tileset.seasonMonth : 6.0 },
        uEclipseOccluder: { value: this.tileset.eclipseOccluder.clone() },
        uEclipseSunDirLocal: { value: this.tileset.eclipseSunDirLocal.clone() },
        uEclipseParams: { value: this.tileset.eclipseParams.clone() },
        uCutawayEnabled: { value: this.tileset.cutawayEnabled ? 1.0 : 0.0 },
        uSourceUvRect: { value: new THREE.Vector4(0.0, 0.0, 1.0, this.zoom) },
        uProceduralStrength: {
          value: this.tileset.virtualLanding.enabled
            ? this.tileset.virtualLanding.displacementStrength
            : 0.0,
        },
        uRadii: { value: this.tileset.ellipsoidRadii.clone() },
        uTileParams: { value: new THREE.Vector4(this.face, this.zoom, this.x, this.y) },
      },
      { landingDetail: this.zoom >= 5 && this.tileset.shading.surfaceMode !== 1 }
    );

    // Earth's 6371 km radius has <46 cm spherical sagitta on a 32x32 grid (all lighting, normals &
    // relief are per-pixel from the full 259x259 DEM!), cutting LEO triangle throughput by 4x (~1.2M vs 5.1M tris).
    const tileGeo =
      this.tileset.shading.surfaceMode === 1 && this.tileset.earthTemplateGeometry
        ? this.tileset.earthTemplateGeometry
        : this.tileset.templateGeometry!;
    const mesh = new THREE.Mesh(tileGeo, material);
    mesh.frustumCulled = false;
    this.sceneObject = mesh;

    if (this.obb) {
      const hitBox = new THREE.Mesh(S2Tile.HITBOX_GEO, S2Tile.HITBOX_MAT);
      hitBox.userData.tile = this;
      hitBox.position.copy(this.obb.center);
      hitBox.scale.set(this.obb.halfSize.x * 2, this.obb.halfSize.y * 2, this.obb.halfSize.z * 2);
      const rot4 = new THREE.Matrix4().setFromMatrix3(this.obb.rotation);
      hitBox.setRotationFromMatrix(rot4);
      mesh.add(hitBox);
      mesh.userData.hitBox = hitBox;
    }

    this.sceneObject.userData.tile = this;
    this.lastUniformVersion = -1;
    this.state = TILE_STATE.LOADED;
    this.loadedFrame = this.tileset.frameCount;
    this.tileset.onTileLoaded(this);
    this.updateDebugVisuals(true);
  }

  private async handleLoadedGltf(gltf: any, controller: AbortController) {
    // console.log(`[${this.id}] handleLoadedGltf START`);
    // Try to find extensions in standard places
    const extensions = gltf.parser?.json?.extensionsUsed || gltf.userData?.extensionsUsed;
    if (extensions) {
      // console.log(`[${this.id}] Extensions Used:`, extensions);
    }

    const object = gltf.scene;

    // Check for proprietary format in material or mesh extras
    let isProprietary = this.tileset.tileFormat === 'proprietary_heightmap';
    let heightMap: THREE.Texture | null = null;
    let colorMap: THREE.Texture | null = null;

    // Get Metadata from own subtree root or parent subtree (Fallback)
    const parentMeta = this.isSubtreeRoot
      ? this.subtreeParser?.getTileMetadata(0) ?? null
      : this.parent
        ? this.parent.getChildMetadata(this.x, this.y, this.zoom)
        : null;
    let minH = parentMeta?.minHeight;
    let maxH = parentMeta?.maxHeight;

    // Elevation extras from GLB (highest priority) - Root Extras
    const parserExtras = gltf.parser?.json?.extras;
    if (parserExtras?.minHeight !== undefined) minH = parserExtras.minHeight;
    if (parserExtras?.maxHeight !== undefined) maxH = parserExtras.maxHeight;

    // Correct heights from extras
    if (minH !== undefined) this.minHeight = minH;
    if (maxH !== undefined) this.maxHeight = maxH;

    // Update Bounds based on new heights
    const planetRadii = this.tileset.ellipsoidRadii;
    this.boundingBox = S2Geometry.getTileBounds(
      this.face,
      this.x,
      this.y,
      this.zoom,
      this.minHeight,
      this.maxHeight,
      planetRadii
    );
    this.obb = S2Geometry.getTileOBB(
      this.face,
      this.x,
      this.y,
      this.zoom,
      this.minHeight,
      this.maxHeight,
      planetRadii
    );

    if (parserExtras?.occPoint !== undefined) {
      const p = parserExtras.occPoint;
      if (Array.isArray(p) && p.length === 3) {
        const gltfOcc = new THREE.Vector3(p[0], p[2], -p[1]);
        // Always prefer baked GLB extras over heuristic fallback
        if (this.isFallbackOccPoint && gltfOcc.lengthSq() > 1.0) {
          this.occPoint = gltfOcc;
          this.useHorizonCulling = true;
          this.isFallbackOccPoint = false;
          console.log(`[${this.id}] Recovered OccPoint from GLB Extras:`, this.occPoint);
        }
      }
    }

    // Refresh fallback occPoint if heights changed significantly and we are still in fallback mode
    if (this.isFallbackOccPoint) {
      const dir = this.obb.center.clone().normalize();
      const surfacePoint = dir.clone().multiply(planetRadii);
      this.occPoint = surfacePoint.addScaledVector(dir, Math.max(0, this.maxHeight));
    }

    // Start Albedo KTX2 transcode immediately in parallel with Heightmap decompression!
    let albedoPromise: Promise<THREE.Texture | null> = Promise.resolve(null);
    const allTex = gltf.parser?.json?.textures;
    let albedoIndex = -1;
    if (allTex && Array.isArray(allTex)) {
      if (this.tileset.debug.consoleOutput && (this.zoom === 0 || this.zoom === 1)) {
        console.log(
          `[S2Tile] Inspecting Textures for ${this.id}:`,
          allTex.map((t: any) => t.name)
        );
      }

      if (this.tileset.debug.consoleOutput && this.zoom === 0) {
        console.groupCollapsed(`[S2Tile] Deep Debug ${this.id}`);
        console.log('Textures:', gltf.parser?.json?.textures);
        console.log('Images:', gltf.parser?.json?.images);
        console.groupEnd();
      }

      // Pass 1: Look for exact 'albedo' (separate pan-sharpening detail layer)
      for (let i = 0; i < allTex.length; i++) {
        const name = (allTex[i].name || '').toLowerCase();
        if (name === 'albedo') {
          albedoIndex = i;
          break;
        }
      }

      // Pass 2: Fallback for unnamed multi-texture GLBs (Index 0 = Color, Index 1 = Albedo).
      // For single-texture planets (e.g. Mars with full-res RGB color only), leave albedoMap null
      // so colorMap stays in SRGBColorSpace and is not self-pan-sharpened.
      if (albedoIndex === -1 && allTex.length > 0) {
        const candidates: number[] = [];

        for (let i = 0; i < allTex.length; i++) {
          let srcIdx = allTex[i].source;
          if (srcIdx === undefined && allTex[i].extensions?.KHR_texture_basisu) {
            srcIdx = allTex[i].extensions.KHR_texture_basisu.source;
          }
          if (srcIdx !== undefined) {
            const imgDef = gltf.parser?.json?.images?.[srcIdx];
            if (
              imgDef &&
              imgDef.mimeType !== 'image/x-s2-heightmap' &&
              imgDef.mimeType !== 'image/x-s2-heightmap-deflate'
            ) {
              candidates.push(i);
            }
          }
        }

        if (candidates.length >= 2) {
          albedoIndex = candidates[1];
        }
      }

      if (albedoIndex >= 0) {
        albedoPromise = gltf.parser.getDependency('texture', albedoIndex).catch((e: any) => {
          console.error(`[S2Tile] Failed to load albedo dependency for ${this.id}`, e);
          return null;
        });
      }
    }

    // BINARY HEIGHT MAPPING via Image/Texture (Standard/Robust)
    // We look for an image with our custom mimeType "image/x-s2-heightmap" or "image/x-s2-heightmap-deflate".

    const parserImages = gltf.parser?.json?.images;
    if (parserImages && Array.isArray(parserImages)) {
      for (let i = 0; i < parserImages.length; i++) {
        const imgDef = parserImages[i];
        if (
          (imgDef.mimeType === 'image/x-s2-heightmap' ||
            imgDef.mimeType === 'image/x-s2-heightmap-deflate') &&
          imgDef.bufferView !== undefined
        ) {
          try {
            const buffer: ArrayBuffer = await gltf.parser.getDependency(
              'bufferView',
              imgDef.bufferView
            );

            heightMap = await this.decodeHeightmapBuffer(buffer, imgDef.mimeType);
            if (heightMap) {
              isProprietary = true;
              break; // Found it
            }
          } catch (e) {
            console.error(`[S2Tile] Failed to load height buffer from Image ${i}`, e);
          }
        }
      }
    }

    // Legacy Fallback (Attribute Logic Removed)

    // Search for proprietary markers and textures in the GLTF (Legacy/Color fallbacks)
    object.traverse((child: any) => {
      if (child.isMesh) {
        if (
          child.userData?.extras?.proprietary_format === 's2_heightmap_v1' ||
          child.material?.userData?.extras?.proprietary_format === 's2_heightmap_v1'
        ) {
          isProprietary = true;
        }

        // Save Extras to UserData
        if (gltf.parser?.json?.extras) {
          if (!this.userData.extras) this.userData.extras = {};
          Object.assign(this.userData.extras, gltf.parser.json.extras);
        }

        const mat = child.material;
        if (mat) {
          // Only perform legacy assignments if we didn't find a binary buffer heightmap
          if (!heightMap && mat.emissiveMap) heightMap = mat.emissiveMap;
          if (mat.map) colorMap = mat.map;

          if (mat.userData?.extras?.height_encoding) {
            // Keep this for legacy RG16 support if needed, but we override for Binary
          }
        }
      }
    });

    // Await parallel Albedo KTX2 transcode (already started before heightmap decompression)
    const albedoMap: THREE.Texture | null = await albedoPromise;

    // If this load was aborted or superseded while decoding heightmap/KTX2, release GPU textures and bail cleanly
    if (controller.signal.aborted || this.abortController !== controller) {
      (heightMap as THREE.Texture | null)?.dispose();
      (colorMap as THREE.Texture | null)?.dispose();
      albedoMap?.dispose();
      return;
    }
    if (albedoMap && this.tileset.debug.consoleOutput && (this.zoom === 0 || this.zoom === 1)) {
      const img = albedoMap?.image as { width?: number; height?: number; src?: string } | undefined;
      console.log(`[S2Tile] Loaded ALBEDO (Index ${albedoIndex}) for ${this.id}`, {
        valid: !!albedoMap,
        image: img ? { width: img.width, height: img.height, src: typeof img.src } : 'MISSING',
        format: albedoMap?.format,
        type: albedoMap?.type,
      });
    }

    if (isProprietary && this.tileset.templateGeometry) {
      if (this.tileset.debug.consoleOutput && albedoMap && (this.zoom === 0 || this.zoom === 1)) {
        console.log(`[S2Tile] Assigning uHasAlbedo=TRUE to shader for ${this.id}`);
      }

      // Enforce ClampToEdge on tile surface textures to prevent edge-wrap seams.
      // Use trilinear mipmap filtering + anisotropy when embedded KTX2 mipmaps exist.
      // Treat albedo as linear reflectance data (NoColorSpace) so dark lunar regolith isn't double-darkened by sRGB decode.
      for (const tex of [colorMap, albedoMap]) {
        if (tex) {
          const hasMips = Array.isArray((tex as any).mipmaps) && (tex as any).mipmaps.length > 1;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.minFilter = hasMips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          if (hasMips) {
            tex.anisotropy = 4;
          }
          tex.needsUpdate = true;
        }
      }
      if (albedoMap) {
        albedoMap.colorSpace = THREE.NoColorSpace;
        albedoMap.needsUpdate = true;
      }
      // console.log(`[S2Tile] Applying Proprietary Heightmap to ${this.id}`);

      // const encoding = this.userData.extras?.height_encoding === 'rg16' ? 1 : 0;
      // Force 0 for Float Texture (or Legacy)
      const encoding = 0;

      // Compute inner UV remap [scale, offset] when GLB embeds padded texture gutters (e.g. 4px KTX2 block border)
      const texPadding = Number(parserExtras?.texturePadding ?? 0);
      const getTexSize = (tex: THREE.Texture | null, fallbackSize: number): number => {
        const img = tex?.image as { width?: number } | undefined;
        const mip0 = (tex as unknown as { mipmaps?: Array<{ width?: number }> })?.mipmaps?.[0];
        return img?.width || mip0?.width || fallbackSize;
      };
      const getUvTransform = (tex: THREE.Texture | null, fallbackSize: number): THREE.Vector2 => {
        if (!texPadding || texPadding <= 0) return new THREE.Vector2(1.0, 0.0);
        const size = getTexSize(tex, fallbackSize);
        if (size <= 2 * texPadding) return new THREE.Vector2(1.0, 0.0);
        return new THREE.Vector2((size - 2 * texPadding) / size, texPadding / size);
      };

      const colorMapSize = getTexSize(colorMap, 256);
      const albedoMapSize = getTexSize(albedoMap, 1024);
      const colorUvTransform = getUvTransform(colorMap, 256);
      const albedoUvTransform = getUvTransform(albedoMap, 1024);

      const material = new S2HeightmapMaterial(
        {
          uHeightMap: { value: heightMap },
          uColorMap: { value: colorMap },
          uAlbedoMap: { value: albedoMap },
          uHasAlbedo: { value: !!albedoMap },
          uMinHeight: { value: minH ?? -10000 },
          uMaxHeight: { value: maxH ?? 10000 },
          uDemUvExact: { value: this.tileset.demUvExact },
          uHeightEncoding: { value: encoding },
          uColorUvTransform: { value: colorUvTransform },
          uAlbedoUvTransform: { value: albedoUvTransform },
          uColorMapSize: { value: colorMapSize },
          uAlbedoMapSize: { value: albedoMapSize },
          uColorSmoothness: { value: this.tileset.debug.colorSmoothness },
          uRoughness: { value: this.tileset.shading.roughness },
          uRegolithFactor: { value: this.tileset.shading.regolithFactor },
          uReliefStrength: { value: this.tileset.shading.reliefStrength },
          uNormalSharpness: { value: this.tileset.shading.normalSharpness },
          uMicroBumpStrength: { value: this.tileset.shading.microBumpStrength },
          uSelfShadowStrength: { value: this.tileset.shading.selfShadowStrength },
          uDetailMap: { value: this.tileset.detailMap },
          uHasDetailMap: { value: !!this.tileset.detailMap },
          uDetailStrength: { value: this.tileset.shading.detailStrength },
          uSurfaceMode: { value: this.tileset.shading.surfaceMode },
          uTime: { value: this.tileset.elapsedTime },
          uNightLightsMap: { value: this.tileset.nightLightsMap },
          uHasNightLights: { value: !!this.tileset.nightLightsMap },
          uHasPerTileNightLights: { value: this.tileset.hasPerTileNightLights },
          uNightLightsIntensity: { value: this.tileset.nightLightsIntensity },
          uCloudMap: { value: this.tileset.earthCloudMap },
          uHasCloudMap: { value: !!this.tileset.earthCloudMap },
          uLiveCloudMap: { value: this.tileset.earthLiveCloudMap },
          uUseLiveClouds: { value: this.tileset.useLiveClouds && !!this.tileset.earthLiveCloudMap },
          uCloudDrift: { value: this.tileset.cloudDriftCycles },
          uCloudShadowStrength: { value: this.tileset.cloudShadowStrength },
          uSeasonsMap: { value: this.tileset.earthSeasonsMap },
          uHasSeasonsMap: { value: !!this.tileset.earthSeasonsMap },
          uSeasonMonth: { value: this.tileset.seasonsEnabled ? this.tileset.seasonMonth : 6.0 },
          uEclipseOccluder: { value: this.tileset.eclipseOccluder.clone() },
          uEclipseSunDirLocal: { value: this.tileset.eclipseSunDirLocal.clone() },
          uEclipseParams: { value: this.tileset.eclipseParams.clone() },
        uCutawayEnabled: { value: this.tileset.cutawayEnabled ? 1.0 : 0.0 },
          // Swizzle Radii for GLTF Y-up scene (X=Eq, Y=Polar, Z=Eq in GLTF space? NO.)
          // ECEF(X, Y, Z) -> GLTF(X, Z, -Y).
          // Radius X (Eq) matches GLTF X.
          // Radius Y (Eq) matches GLTF -Z.
          // Radius Z (Polar) matches GLTF Y.
          // So we pass (Rx, Rz, Ry) to the shader, which calculates spherePos in (x, z, -y) frame.
          // Wait, spherePos * uRadii.
          // spherePos.x is X_eq. uRadii.x should be R_eq.
          // spherePos.y is Z_eq (from North Pole). uRadii.y should be R_polar.
          // spherePos.z is -Y_eq. uRadii.z should be R_eq.
          // Radii Vector: (1738140, 1735970, 1738140)
          uRadii: { value: this.tileset.ellipsoidRadii.clone() },
          uTileParams: { value: new THREE.Vector4(this.face, this.zoom, this.x, this.y) },
        },
        { landingDetail: this.zoom >= 5 }
      );

      const mesh = new THREE.Mesh(this.tileset.templateGeometry, material);
      mesh.frustumCulled = false; // Vertex displacement in shader, bounds handled by OBB

      this.sceneObject = mesh;

      // Raycasting Proxy (HitBox)
      // Since the main mesh is displaced in shader, the CPU geometry is only a 1x1 quad at origin.
      // We add a simplified OBB Box mesh for raycasting interactions.
      if (this.obb) {
        const hitBox = new THREE.Mesh(S2Tile.HITBOX_GEO, S2Tile.HITBOX_MAT);
        hitBox.userData.tile = this;

        // Apply OBB Transform
        hitBox.position.copy(this.obb.center);
        hitBox.scale.set(this.obb.halfSize.x * 2, this.obb.halfSize.y * 2, this.obb.halfSize.z * 2);

        // Rotation (Matrix3 -> Matrix4)
        const rot4 = new THREE.Matrix4().setFromMatrix3(this.obb.rotation);
        hitBox.setRotationFromMatrix(rot4); // Or quaternion

        mesh.add(hitBox);
        mesh.userData.hitBox = hitBox; // Reference
      }
    } else {
      // Apply Global Scale
      const scale = this.tileset.debug.globalContentScale ?? 1.0;
      object.scale.set(scale, scale, scale);

      object.updateMatrix();
      object.updateMatrixWorld(true);

      this.sceneObject = object;
    }

    if (this.sceneObject) {
      this.sceneObject.userData.tile = this;
      this.state = TILE_STATE.LOADED;

      // WARMUP: Record frame count when loaded to enforce a delay before rendering.
      // This helps avoid artifacts (black/wrong texture) while the texture uploads to GPU.
      this.loadedFrame = this.tileset.frameCount;

      // Force DoubleSide and Apply Debug Color (if not proprietary)
      if (!isProprietary) {
        this.sceneObject.traverse((child: any) => {
          if (child.isMesh && child.material) {
            child.material.side = THREE.DoubleSide;
            // ... debug color logic ...
          }
        });
      }
    }

    this.tileset.onTileLoaded(this);
    this.updateDebugVisuals(true);
  }

  private static getLevelHexColor(zoom: number): number {
    const palette = [
      0xff4444, 0x44ff44, 0x4488ff, 0xffff44, 0xff44ff, 0x44ffff, 0xff8844, 0x88ff44, 0x44ffaa,
      0xaa66ff, 0xff66aa, 0x66ccff,
    ];
    return palette[zoom] ?? 0xffffff;
  }

  public updateDebugVisuals(force: boolean = false) {
    const showNormals = this.tileset.debug.showNormals;
    const showOcc = this.tileset.debug.showOccPoints;
    const colorByLevel = this.tileset.debug.colorByLevel;

    // Debug for Level 0 to 2
    if (this.zoom <= 2 && showOcc) {
      console.log(
        `[Debug LowLvl] ${this.id} updateDebugVisuals. Force=${force}, Show=${showOcc}, Last=${this.lastShowOcc}, OccPoint=${this.occPoint ? JSON.stringify(this.occPoint) : 'null'}`
      );
    }

    if (
      !force &&
      showNormals === this.lastShowNormals &&
      showOcc === this.lastShowOcc &&
      colorByLevel === this.lastColorByLevel
    ) {
      return;
    }

    this.lastShowNormals = showNormals;
    this.lastShowOcc = showOcc;
    this.lastColorByLevel = colorByLevel;

    if (this.sceneObject) {
      const hitBox = (this.sceneObject as any).userData?.hitBox;
      this.sceneObject.traverse((child: any) => {
        if (child.isMesh && child.material) {
          // Skip hitbox meshes - they're invisible raycast helpers
          if (hitBox && child === hitBox) {
            return;
          }

          // Check if this is a proprietary S2HeightmapMaterial (has shader uniforms)
          const mat = child.material;
          if (mat.uniforms && mat.uniforms.uShowNormals !== undefined) {
            // Proprietary mode: toggle uniforms instead of swapping materials
            mat.uniforms.uShowNormals.value = showNormals;
            if (mat.uniforms.uColorByLevel !== undefined) {
              mat.uniforms.uColorByLevel.value = colorByLevel;
            }
            if (mat.uniforms.uLevelColor !== undefined) {
              mat.uniforms.uLevelColor.value.setHex(S2Tile.getLevelHexColor(this.zoom));
            }
            // Update polar UV mode for face-specific texture corrections
            if (mat.uniforms.uPolarUvMode !== undefined) {
              mat.uniforms.uPolarUvMode.value = this.tileset.debug.polarUvMode;
            }
          } else {
            // Standard mode: swap material as before
            // Initialize user data storage for original material
            if (!child.userData.originalMaterial) {
              child.userData.originalMaterial = child.material;
            }

            if (showNormals) {
              if (!child.userData.normalMaterial) {
                child.userData.normalMaterial = new THREE.MeshNormalMaterial({
                  side: THREE.DoubleSide,
                  flatShading: false,
                });
              }
              child.material = child.userData.normalMaterial;
            } else {
              child.material = child.userData.originalMaterial;
            }

            // Apply Color by Level safely to standard materials that expose .color
            const activeMats = Array.isArray(child.material) ? child.material : [child.material];
            for (const m of activeMats) {
              if (m && m.color && typeof m.color.setHex === 'function') {
                if (!m.userData.originalColor) {
                  m.userData.originalColor = m.color.clone();
                }
                if (colorByLevel) {
                  m.color.setHex(S2Tile.getLevelHexColor(this.zoom));
                } else {
                  m.color.copy(m.userData.originalColor);
                }
              }
            }
          }
        }
      });
    }

    // Occlusion Point Visualization
    if (showOcc) {
      if (!this.userData.occHelper && this.occPoint) {
        console.warn(`[Debug] VISIBLE: creating OccHelper Sphere for ${this.id}`);

        // Use a SPHERE instead of Arrow to be absolutely sure it's visible
        const radius = this.occPoint.length() * 0.02; // 2% radius
        const geo = new THREE.SphereGeometry(radius, 8, 8);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff0000, wireframe: true });
        const mesh = new THREE.Mesh(geo, mat);

        mesh.position.copy(this.occPoint);

        this.tileset.scene.add(mesh);
        this.userData.occHelper = mesh;
      }
    } else {
      if (this.userData.occHelper) {
        this.tileset.scene.remove(this.userData.occHelper);
        const helper = this.userData.occHelper;
        if (helper.geometry) helper.geometry.dispose();
        if (helper.material) helper.material.dispose();
        this.userData.occHelper = undefined;
      }
    }
  }

  public abortLoad() {
    if (this.state === TILE_STATE.LOADING) {
      if (this.abortController) {
        this.abortController.abort();
        this.abortController = null;
      }
      this.state = TILE_STATE.UNLOADED;
    }
  }

  public dispose(): void {
    this.abortLoad(); // Ensure no pending loads finish after disposal
    if (this.sceneObject) {
      // Clean up Three.js resources (never dispose shared templateGeometry or HITBOX_GEO/HITBOX_MAT!)
      this.sceneObject.traverse((obj: any) => {
        if (
          obj.geometry &&
          obj.geometry !== this.tileset.templateGeometry &&
          obj.geometry !== this.tileset.virtualTemplateGeometry &&
          obj.geometry !== this.tileset.earthTemplateGeometry &&
          obj.geometry !== S2Tile.HITBOX_GEO
        ) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m: any) => {
            if (m === S2Tile.HITBOX_MAT) return;
            // Virtual sub-tiles borrow GPU textures from their real Level-6 ancestor: NEVER dispose borrowed textures!
            if (!this.isVirtual && m.uniforms) {
              m.uniforms.uHeightMap?.value?.dispose?.();
              m.uniforms.uColorMap?.value?.dispose?.();
              m.uniforms.uAlbedoMap?.value?.dispose?.();
            }
            m.dispose();
          });
        }
      });
      if (this.sceneObject.parent) {
        this.sceneObject.parent.remove(this.sceneObject);
      }
      this.sceneObject = null;
    }

    // Also dispose debug frame (TileFrame is a THREE.Group with its own dispose()!)
    if (this.userData.debugFrame) {
      if (this.userData.debugFrame.parent) {
        this.userData.debugFrame.parent.remove(this.userData.debugFrame);
      }
      this.userData.debugFrame.dispose?.();
      this.userData.debugFrame = undefined;
    }

    // Dispose occHelper sphere if it was attached to tileset.scene
    if (this.userData.occHelper) {
      if (this.userData.occHelper.parent) {
        this.userData.occHelper.parent.remove(this.userData.occHelper);
      }
      this.userData.occHelper.geometry?.dispose?.();
      this.userData.occHelper.material?.dispose?.();
      this.userData.occHelper = undefined;
    }

    // Release cached CPU heightmap array (~268 KB per tile)
    this.heightData = null;
    this.heightDim = 0;

    this.state = TILE_STATE.UNLOADED;
  }

  public update(): void {
    if (!this.sceneObject) {
      return;
    }
    const version = this.tileset.uniformVersion;
    if (this.lastUniformVersion === version) {
      // Animate subtle ocean ripples & cloud-shadow drift on Earth without busting uniformVersion for rocky worlds
      if (this.tileset.shading.surfaceMode === 1) {
        const mat = (this.sceneObject as THREE.Mesh).material as any;
        if (mat?.uniforms?.uTime) {
          mat.uniforms.uTime.value = this.tileset.elapsedTime;
        }
        if (mat?.uniforms?.uCloudDrift) {
          mat.uniforms.uCloudDrift.value = this.tileset.cloudDriftCycles;
        }
      }
      return;
    }
    this.lastUniformVersion = version;

    // Only sync debug visuals and uniforms when tileset state actually changed
    this.updateDebugVisuals();

    if (this.sceneObject && (this.sceneObject as THREE.Mesh).material) {
      const mat = (this.sceneObject as THREE.Mesh).material as any;
      if (mat.uniforms) {
        if (mat.uniforms.uSunDirWorld) {
          mat.uniforms.uSunDirWorld.value.copy(this.tileset.sunDirection);
        }
        if (mat.uniforms.uSunIntensity) {
          mat.uniforms.uSunIntensity.value = this.tileset.sunIntensity;
        }
        if (mat.uniforms.uAmbientIntensity) {
          mat.uniforms.uAmbientIntensity.value = this.tileset.ambientIntensity;
        }
        if (mat.uniforms.uHeadlampIntensity) {
          mat.uniforms.uHeadlampIntensity.value = this.tileset.headlampIntensity;
        }
        if (mat.uniforms.uHeadlampColor) {
          mat.uniforms.uHeadlampColor.value.copy(this.tileset.headlampColor);
        }
        const revealOp = this.tileset.revealOpacity;
        const isFading = revealOp < 0.999;
        if (mat.uniforms.uOpacity) {
          mat.uniforms.uOpacity.value = revealOp;
        }
        if (mat.transparent !== isFading) {
          mat.transparent = isFading;
          mat.depthWrite = !isFading;
          mat.polygonOffset = isFading;
          if (isFading) {
            mat.polygonOffsetFactor = -2;
            mat.polygonOffsetUnits = -4;
          }
          mat.needsUpdate = true;
        }
        const wantOrder = isFading ? 1 : 0;
        if (this.sceneObject.renderOrder !== wantOrder) {
          this.sceneObject.renderOrder = wantOrder;
        }
        if (mat.uniforms.uDisableHeightmap) {
          mat.uniforms.uDisableHeightmap.value = this.tileset.debug.disableHeightmap;
        }
        if (mat.uniforms.uColorSmoothness) {
          mat.uniforms.uColorSmoothness.value = this.tileset.debug.colorSmoothness;
        }
        if (mat.uniforms.uEnablePanSharpening) {
          mat.uniforms.uEnablePanSharpening.value = this.tileset.debug.enablePanSharpening;
        }
        if (mat.uniforms.uPolarUvMode) {
          mat.uniforms.uPolarUvMode.value = this.tileset.debug.polarUvMode;
        }
        if (mat.uniforms.uRoughness) {
          mat.uniforms.uRoughness.value = this.tileset.shading.roughness;
        }
        if (mat.uniforms.uRegolithFactor) {
          mat.uniforms.uRegolithFactor.value = this.tileset.shading.regolithFactor;
        }
        if (mat.uniforms.uReliefStrength) {
          mat.uniforms.uReliefStrength.value = this.tileset.shading.reliefStrength;
        }
        if (mat.uniforms.uNormalSharpness) {
          mat.uniforms.uNormalSharpness.value = this.tileset.shading.normalSharpness;
        }
        if (mat.uniforms.uMicroBumpStrength) {
          mat.uniforms.uMicroBumpStrength.value = this.tileset.shading.microBumpStrength;
        }
        if (mat.uniforms.uSelfShadowStrength) {
          mat.uniforms.uSelfShadowStrength.value = this.tileset.shading.selfShadowStrength;
        }
        if (mat.uniforms.uDetailMap && mat.uniforms.uDetailMap.value !== this.tileset.detailMap) {
          mat.uniforms.uDetailMap.value = this.tileset.detailMap;
        }
        if (mat.uniforms.uHasDetailMap) {
          mat.uniforms.uHasDetailMap.value = !!this.tileset.detailMap;
        }
        if (mat.uniforms.uDetailStrength) {
          mat.uniforms.uDetailStrength.value = this.tileset.shading.detailStrength;
        }
        if (mat.uniforms.uSurfaceMode) {
          mat.uniforms.uSurfaceMode.value = this.tileset.shading.surfaceMode;
        }
        if (mat.uniforms.uTime) {
          mat.uniforms.uTime.value = this.tileset.elapsedTime;
        }
        if (
          mat.uniforms.uNightLightsMap &&
          mat.uniforms.uNightLightsMap.value !== this.tileset.nightLightsMap
        ) {
          mat.uniforms.uNightLightsMap.value = this.tileset.nightLightsMap;
        }
        if (mat.uniforms.uHasNightLights) {
          mat.uniforms.uHasNightLights.value = !!this.tileset.nightLightsMap;
        }
        if (mat.uniforms.uHasPerTileNightLights) {
          mat.uniforms.uHasPerTileNightLights.value = this.tileset.hasPerTileNightLights;
        }
        if (mat.uniforms.uNightLightsIntensity) {
          mat.uniforms.uNightLightsIntensity.value = this.tileset.nightLightsIntensity;
        }
        if (mat.uniforms.uCloudMap && mat.uniforms.uCloudMap.value !== this.tileset.earthCloudMap) {
          mat.uniforms.uCloudMap.value = this.tileset.earthCloudMap;
        }
        if (mat.uniforms.uHasCloudMap) {
          mat.uniforms.uHasCloudMap.value = !!this.tileset.earthCloudMap;
        }
        if (
          mat.uniforms.uLiveCloudMap &&
          mat.uniforms.uLiveCloudMap.value !== this.tileset.earthLiveCloudMap
        ) {
          mat.uniforms.uLiveCloudMap.value = this.tileset.earthLiveCloudMap;
        }
        if (mat.uniforms.uUseLiveClouds) {
          mat.uniforms.uUseLiveClouds.value =
            this.tileset.useLiveClouds && !!this.tileset.earthLiveCloudMap;
        }
        if (mat.uniforms.uCloudDrift) {
          mat.uniforms.uCloudDrift.value = this.tileset.cloudDriftCycles;
        }
        if (mat.uniforms.uCloudShadowStrength) {
          mat.uniforms.uCloudShadowStrength.value = this.tileset.cloudShadowStrength;
        }
        if (
          mat.uniforms.uSeasonsMap &&
          mat.uniforms.uSeasonsMap.value !== this.tileset.earthSeasonsMap
        ) {
          mat.uniforms.uSeasonsMap.value = this.tileset.earthSeasonsMap;
        }
        if (mat.uniforms.uHasSeasonsMap) {
          mat.uniforms.uHasSeasonsMap.value = !!this.tileset.earthSeasonsMap;
        }
        if (mat.uniforms.uSeasonMonth) {
          mat.uniforms.uSeasonMonth.value = this.tileset.seasonsEnabled
            ? this.tileset.seasonMonth
            : 6.0;
        }
        if (mat.uniforms.uCutawayEnabled) {
          mat.uniforms.uCutawayEnabled.value = this.tileset.cutawayEnabled ? 1.0 : 0.0;
        }
        if (mat.uniforms.uEclipseOccluder) {
          mat.uniforms.uEclipseOccluder.value.copy(this.tileset.eclipseOccluder);
        }
        if (mat.uniforms.uEclipseSunDirLocal) {
          mat.uniforms.uEclipseSunDirLocal.value.copy(this.tileset.eclipseSunDirLocal);
        }
        if (mat.uniforms.uEclipseParams) {
          mat.uniforms.uEclipseParams.value.copy(this.tileset.eclipseParams);
        }
        if (mat.uniforms.uProceduralStrength) {
          mat.uniforms.uProceduralStrength.value = this.tileset.virtualLanding.enabled
            ? this.tileset.virtualLanding.displacementStrength
            : 0.0;
        }
        if (mat.uniforms.uHeightEncoding) {
          // Check userData from GLTF extras
          const encoding = this.userData.extras?.height_encoding === 'rg16' ? 1 : 0;
          mat.uniforms.uHeightEncoding.value = encoding;
        }
      }
    }
  }

  private getContentUrl(): string {
    // Construct URL based on pattern: content/{face}/{level}_{x}_{y}.glb
    // Cache-busting is applied centrally in S2Tileset.loadTileContent when debug.cacheBust is enabled.
    return `${this.tileset.baseUrl}/content/${this.face}/${this.zoom}_${this.x}_${this.y}.glb${this.tileset.tileCacheQuery}`;
  }
}
