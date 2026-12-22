/**
 * @file MissionLineMaterial.ts
 * @description WebGPU + TSL mission trajectory line material built on `AlphaLine2NodeMaterial`.
 * Supports crisp solid past trajectory vs. screen-space dotted future trajectory split at
 * `uProbeSegmentIndex`.
 */
import * as THREE from 'three';
import {
  abs,
  dot,
  float,
  Fn,
  fract,
  instanceIndex,
  materialColor,
  materialOpacity,
  normalize,
  screenCoordinate,
  smoothstep,
  uniform,
  varying,
  vec2,
  vec4,
  Discard,
  If,
  attribute,
  cameraProjectionMatrix,
} from 'three/tsl';
import { AlphaLine2NodeMaterial, asLine2Material, type CompatLine2Material } from './tsl/line2Nodes';

interface MissionLineParams {
  color: THREE.Color | number | string;
  linewidth?: number;
  resolution?: THREE.Vector2;
}

export function createMissionLineMaterial(params: MissionLineParams): CompatLine2Material {
  const uViewRotationMatrix = uniform(new THREE.Matrix4());
  const uNearClip = uniform(-2.5e-7);
  const uProbeSegmentIndex = uniform(1e9);
  const uProbeScreenPx = uniform(new THREE.Vector2(0, 0));
  const uDpr = uniform(typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1);

  const material = new AlphaLine2NodeMaterial({
    color: params.color,
    linewidth: params.linewidth || 1.5,
    dashed: false,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    worldUnits: false,
    resolution: params.resolution,
  });

  material.uniforms = {
    uViewRotationMatrix,
    uNearClip,
    uProbeSegmentIndex,
    uProbeScreenPx,
    uDpr,
  };

  // Compute Past/Future split and screen-space segment direction for crisp dotted future arc
  const vIsFuture = varying(float(instanceIndex).greaterThanEqual(uProbeSegmentIndex).select(float(1.0), float(0.0)));
  const instStart = attribute('instanceStart', 'vec3');
  const instEnd = attribute('instanceEnd', 'vec3');
  const clipStart = vec4(cameraProjectionMatrix.mul(uViewRotationMatrix.mul(vec4(instStart, 1.0))));
  const clipEnd = vec4(cameraProjectionMatrix.mul(uViewRotationMatrix.mul(vec4(instEnd, 1.0))));
  const ndcDir = clipEnd.xy.div(clipEnd.w.max(1e-6)).sub(clipStart.xy.div(clipStart.w.max(1e-6)));
  const vScreenDir = varying(normalize(ndcDir.add(vec2(1e-7, 0.0))));

  material.colorNode = materialColor;
  material.opacityNode = Fn(() => {
    const outAlpha = materialOpacity.toVar();
    If(vIsFuture.greaterThan(0.5), () => {
      const along = dot(screenCoordinate.xy.sub(uProbeScreenPx), vScreenDir);
      const period = float(10.5).mul(uDpr);
      const phase = fract(along.div(period));
      const distFromCenter = abs(phase.sub(0.5));
      const dashMask = float(1.0).sub(smoothstep(0.16, 0.25, distFromCenter));
      If(dashMask.lessThan(0.02), () => {
        Discard();
      });
      outAlpha.mulAssign(dashMask.mul(0.72));
    });
    return outAlpha;
  })();

  return asLine2Material(material);
}
