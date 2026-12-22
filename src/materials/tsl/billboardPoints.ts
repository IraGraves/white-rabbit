/**
 * @file billboardPoints.ts
 * @description WebGPU-native variable-size point cloud & starfield primitive built on Three.js r187
 * `PointsNodeMaterial` + instanced `THREE.Sprite` (`sprite.count = N`).
 *
 * Why this exists:
 * WebGPU (WGSL) only supports `point-list` primitives with a fixed 1×1 px size (`gl_PointSize`
 * does not exist in WGSL). Three.js r187 solves this natively via `PointsNodeMaterial` rendered
 * on an instanced `THREE.Sprite` (`sprite.count = N`), which expands each point into a crisp
 * camera-aligned quad with arbitrary CSS-pixel `sizeNode` (automatically DPR-scaled by Three.js!)
 * and full quad `uv()` in [0..1] (exact drop-in for `gl_PointCoord`) on BOTH WebGPU and WebGL2.
 */
import * as THREE from 'three';
import { PointsNodeMaterial } from 'three/webgpu';
import { float, instancedBufferAttribute, uv, vec3, vec4 } from 'three/tsl';
import { tslSoftDiscAlpha, tslStarPsf, type TslNode } from './commonNodes';

export interface TslBillboardCloudOptions {
  /** Number of points/stars in this cloud. */
  count: number;
  /** Optional raw Float32Array of XYZ positions (length = count * 3). */
  positions?: Float32Array;
  /** Optional custom TSL position node (overrides `positions`, e.g. GPU Kepler orbit). */
  positionNode?: TslNode;
  /** Optional raw Float32Array of RGB colors (length = count * 3). */
  colors?: Float32Array;
  /** Optional custom TSL color node (vec3 or vec4). */
  colorNode?: TslNode;
  /** Optional custom TSL opacity node (float). */
  opacityNode?: TslNode;
  /** Optional raw Float32Array of per-point sizes in CSS pixels (length = count). */
  sizes?: Float32Array;
  /** Optional custom TSL size node (float in CSS pixels; Three.js multiplies by screenDPR). */
  sizeNode?: TslNode;
  /** Uniform CSS pixel size fallback when neither `sizes` nor `sizeNode` is given. */
  size?: number;
  /** Size attenuation (false = screen-space CSS pixels, true = world-space perspective). Default false. */
  sizeAttenuation?: boolean;
  /** Built-in shape if `colorNode`/`opacityNode` don't specify a disc mask: 'star' | 'disc' | 'none'. */
  shape?: 'star' | 'disc' | 'none';
  /** Additive vs Normal blending (default AdditiveBlending). */
  blending?: THREE.Blending;
  transparent?: boolean;
  depthWrite?: boolean;
  depthTest?: boolean;
  name?: string;
}

export interface TslBillboardCloudResult {
  sprite: THREE.Sprite;
  material: PointsNodeMaterial;
  positionAttr?: THREE.InstancedBufferAttribute;
  colorAttr?: THREE.InstancedBufferAttribute;
  sizeAttr?: THREE.InstancedBufferAttribute;
  /** Updates active rendered point count (`sprite.count = n`) in O(1). */
  setCount: (count: number) => void;
}

/** Wraps a Float32Array in a THREE.InstancedBufferAttribute cleanly. */
export function makeInstancedAttr(
  array: Float32Array,
  itemSize: number,
  usage: THREE.Usage = THREE.StaticDrawUsage
): THREE.InstancedBufferAttribute {
  const attr = new THREE.InstancedBufferAttribute(array, itemSize);
  attr.setUsage(usage);
  return attr;
}

/**
 * Creates a WebGPU + WebGL2 compatible variable-pixel-size point/star cloud using
 * `PointsNodeMaterial` + instanced `THREE.Sprite`.
 */
export function createTslBillboardCloud(opts: TslBillboardCloudOptions): TslBillboardCloudResult {
  const mat = new PointsNodeMaterial({
    transparent: opts.transparent ?? true,
    depthWrite: opts.depthWrite ?? false,
    depthTest: opts.depthTest ?? true,
    blending: opts.blending ?? THREE.AdditiveBlending,
    sizeAttenuation: opts.sizeAttenuation ?? false,
  });

  let positionAttr: THREE.InstancedBufferAttribute | undefined;
  if (opts.positionNode) {
    mat.positionNode = opts.positionNode;
  } else if (opts.positions) {
    positionAttr = makeInstancedAttr(opts.positions, 3);
    mat.positionNode = instancedBufferAttribute(positionAttr);
  }

  let sizeAttr: THREE.InstancedBufferAttribute | undefined;
  if (opts.sizeNode) {
    mat.sizeNode = opts.sizeNode;
  } else if (opts.sizes) {
    sizeAttr = makeInstancedAttr(opts.sizes, 1);
    mat.sizeNode = instancedBufferAttribute(sizeAttr);
  } else {
    mat.sizeNode = float(opts.size ?? 3.0);
  }

  let colorAttr: THREE.InstancedBufferAttribute | undefined;
  const shape = opts.shape ?? 'disc';
  const baseRgb: TslNode = (() => {
    if (opts.colorNode) return opts.colorNode;
    if (opts.colors) {
      colorAttr = makeInstancedAttr(opts.colors, 3);
      return instancedBufferAttribute(colorAttr);
    }
    return vec3(1.0, 1.0, 1.0);
  })();

  if (opts.opacityNode) {
    mat.colorNode = baseRgb;
    mat.opacityNode = opts.opacityNode;
  } else if (shape === 'none') {
    mat.colorNode = baseRgb;
  } else {
    const mask = shape === 'star' ? tslStarPsf(uv()) : tslSoftDiscAlpha(uv(), float(0.15), float(1.0));
    mat.colorNode = vec4(baseRgb, mask);
  }

  const sprite = new THREE.Sprite(mat as unknown as THREE.SpriteMaterial);
  sprite.count = Math.max(0, opts.count);
  sprite.frustumCulled = false;
  if (opts.name) sprite.name = opts.name;

  return {
    sprite,
    material: mat,
    positionAttr,
    colorAttr,
    sizeAttr,
    setCount: (count: number) => {
      sprite.count = Math.max(0, count);
    },
  };
}

/**
 * Convenience helper to attach an instanced `PointsNodeMaterial` to a `THREE.Sprite` directly
 * when the caller constructs a custom `PointsNodeMaterial` with bespoke TSL nodes.
 */
export function createInstancedPointsSprite(
  material: PointsNodeMaterial,
  count: number,
  name?: string
): THREE.Sprite {
  const sprite = new THREE.Sprite(material as unknown as THREE.SpriteMaterial);
  sprite.count = Math.max(0, count);
  sprite.frustumCulled = false;
  if (name) sprite.name = name;
  return sprite;
}
