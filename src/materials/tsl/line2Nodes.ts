/**
 * @file line2Nodes.ts
 * @description WebGPU + TSL wide-line material (`AlphaLine2NodeMaterial`) extending Three.js r187's
 * `Line2NodeMaterial` for crisp hardware alpha-blended `Line2` trajectories, orbits, and axes
 * without the extra `viewportOpaqueMipTexture()` copy pass.
 */
import * as THREE from 'three';
import { Line2NodeMaterial, type NodeBuilder } from 'three/webgpu';
import type { LineMaterial as LegacyLineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

export interface AlphaLine2Params {
  color?: THREE.ColorRepresentation;
  linewidth?: number;
  opacity?: number;
  transparent?: boolean;
  depthWrite?: boolean;
  depthTest?: boolean;
  dashed?: boolean;
  worldUnits?: boolean;
  vertexColors?: boolean;
  blending?: THREE.Blending;
  resolution?: THREE.Vector2;
}

/**
 * Drop-in WebGPU/TSL replacement for legacy `LineMaterial` (`three/examples/jsm/lines/LineMaterial.js`).
 * Preserves `.resolution` compatibility for resize hooks and uses true single-pass GPU alpha blending.
 */
export class AlphaLine2NodeMaterial extends Line2NodeMaterial {
  /** Kept for compatibility with legacy `LineMaterial.resolution.set(w, h)` resize callbacks. */
  public resolution: THREE.Vector2;
  /** Uniform compatibility bag for callers updating `material.uniforms.uX.value`. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public uniforms: Record<string, { value: any }> = {};

  constructor(params: AlphaLine2Params = {}) {
    super({
      color: params.color ?? 0xffffff,
      linewidth: params.linewidth ?? 2,
      dashed: params.dashed ?? false,
      vertexColors: params.vertexColors ?? false,
      worldUnits: params.worldUnits ?? false,
      alphaToCoverage: false,
      opacity: params.opacity ?? 1.0,
      transparent: params.transparent ?? true,
      depthWrite: params.depthWrite ?? false,
      depthTest: params.depthTest ?? true,
    });
    this.blending = params.blending ?? THREE.NormalBlending;
    this.resolution = params.resolution ? params.resolution.clone() : new THREE.Vector2(1280, 720);
  }

  /**
   * Skips `Line2NodeMaterial`'s built-in `viewportOpaqueMipTexture()` copy path when transparent
   * so orbits and trajectories use crisp, zero-copy hardware GPU `NormalBlending`.
   */
  override setupDiffuseColor(builder: NodeBuilder): void {
    const wasTransparent = this.transparent;
    this.transparent = false;
    super.setupDiffuseColor(builder);
    this.transparent = wasTransparent;
  }
}

export type CompatLine2Material = AlphaLine2NodeMaterial & LegacyLineMaterial;

export function asLine2Material(mat: AlphaLine2NodeMaterial): CompatLine2Material {
  return mat as unknown as CompatLine2Material;
}

export type Line2MaterialCompat = CompatLine2Material;
export const Line2MaterialCompat = AlphaLine2NodeMaterial as unknown as new (
  params?: AlphaLine2Params
) => CompatLine2Material;

export function createSimpleLine2Material(params: AlphaLine2Params = {}): CompatLine2Material {
  return asLine2Material(new AlphaLine2NodeMaterial(params));
}
