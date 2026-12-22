/**
 * @file line2Nodes.ts
 * @description WebGPU + TSL wide-line material (`AlphaLine2NodeMaterial`) extending Three.js r187's
 * `Line2NodeMaterial` for crisp hardware alpha-blended `Line2` trajectories, orbits, and axes
 * without the extra `viewportOpaqueMipTexture()` copy pass.
 */
import * as THREE from 'three';
import { Line2NodeMaterial, NodeMaterial, type NodeBuilder } from 'three/webgpu';
import { attribute, diffuseColor, If, positionGeometry, uv } from 'three/tsl';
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
   * Preserves `this.transparent` so `NodeMaterial.setupDiffuseColor()` keeps `material.opacityNode`
   * (instead of clobbering `diffuseColor.a = 1.0`), applies round Line2 endcaps & per-segment vertex
   * colors, and skips `Line2NodeMaterial`'s `viewportOpaqueMipTexture()` copy pass for true single-pass
   * hardware GPU `NormalBlending`.
   */
  override setupDiffuseColor(builder: NodeBuilder): void {
    NodeMaterial.prototype.setupDiffuseColor.call(this, builder);

    // Round endcaps matching Line2NodeMaterial's built-in SDF
    const vUv = uv();
    If(vUv.y.abs().greaterThan(1.0), () => {
      const a = vUv.x;
      const b = vUv.y.greaterThan(0.0).select(vUv.y.sub(1.0), vUv.y.add(1.0));
      a.mul(a).add(b.mul(b)).greaterThan(1.0).discard();
    });

    if (this.vertexColors === true && builder.geometry.hasAttribute('instanceColorStart')) {
      const instanceColorStart = attribute<'vec3'>('instanceColorStart', 'vec3');
      const instanceColorEnd = attribute<'vec3'>('instanceColorEnd', 'vec3');
      const instanceColor = positionGeometry.y
        .lessThan(0.5)
        .select(instanceColorStart, instanceColorEnd);
      diffuseColor.rgb.mulAssign(instanceColor);
    }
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
