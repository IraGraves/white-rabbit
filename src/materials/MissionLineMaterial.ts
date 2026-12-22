/**
 * @file MissionLineMaterial.ts
 * @description WebGPU + TSL mission trajectory line material built on `AlphaLine2NodeMaterial`.
 *
 * Mission trajectories are pre-rebased on CPU in Float64 into camera-relative, reference-plane-
 * rotated world coordinates (`updates.ts`), so this material intentionally bypasses `modelViewMatrix`
 * (avoiding double application of `universeGroup.matrixWorld` and Float32 catastrophic cancellation)
 * and transforms `instanceStart` / `instanceEnd` directly via `uViewRotationMatrix` with safe
 * near-plane clipping (`uNearClip`) and crisp solid-past / screen-space-dotted-future styling.
 */
import * as THREE from 'three';
import {
  abs,
  attribute,
  cameraProjectionMatrix,
  Discard,
  dot,
  float,
  Fn,
  fract,
  If,
  instanceIndex,
  materialColor,
  materialLineWidth,
  materialOpacity,
  positionGeometry,
  positionLocal,
  screenCoordinate,
  screenDPR,
  smoothstep,
  uniform,
  uv,
  varyingProperty,
  vec2,
  vec4,
  viewport,
} from 'three/tsl';
import {
  AlphaLine2NodeMaterial,
  asLine2Material,
  type AlphaLine2Params,
  type CompatLine2Material,
} from './tsl/line2Nodes';

interface MissionLineParams {
  color: THREE.Color | number | string;
  linewidth?: number;
  resolution?: THREE.Vector2;
}

/**
 * Specialized `AlphaLine2NodeMaterial` that overrides `setupPosition` so `Line2NodeMaterial`'s
 * built-in `mvpLine` (which multiplies by `modelViewMatrix` and round-trips through
 * `modelWorldMatrixInverse * cameraProjectionMatrixInverse`) is skipped completely in favor of
 * our direct Float64-rebased `vertexNode`.
 */
class MissionLineNodeMaterial extends AlphaLine2NodeMaterial {
  constructor(params: AlphaLine2Params = {}) {
    super(params);
  }

  override setupPosition() {
    return positionLocal;
  }
}

export function createMissionLineMaterial(params: MissionLineParams): CompatLine2Material {
  const uViewRotationMatrix = uniform(new THREE.Matrix4());
  const uNearClip = uniform(-2.5e-7);
  const uProbeSegmentIndex = uniform(1e9);
  const uProbeScreenPx = uniform(new THREE.Vector2(0, 0));
  const uDpr = uniform(typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1);

  const material = new MissionLineNodeMaterial({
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

  // Explicit varyings assigned inside vertexNode after safe near-plane clipping
  const vIsFuture = varyingProperty('float', 'vMissionIsFuture');
  const vScreenDir = varyingProperty('vec2', 'vMissionScreenDir');

  material.vertexNode = Fn(() => {
    const instStart = attribute('instanceStart', 'vec3');
    const instEnd = attribute('instanceEnd', 'vec3');

    // Buffer already contains Float64 camera-relative rotated coordinates; apply pure view rotation only.
    const start = vec4(uViewRotationMatrix.mul(vec4(instStart, 1.0))).toVar('missionStart');
    const end = vec4(uViewRotationMatrix.mul(vec4(instEnd, 1.0))).toVar('missionEnd');

    // Safe perspective near-plane trimming prevents Float32 collapse & segment flickering on extreme
    // far/near camera ratios (1e14 / 1e-10) when focused within meters of a spacecraft.
    const perspective = cameraProjectionMatrix.mul(vec4(0.0, 0.0, 1.0, 0.0)).w.lessThan(-0.5);
    const isCulled = float(0.0).toVar('missionCulled');

    If(perspective, () => {
      const nearZ = uNearClip;
      If(start.z.greaterThanEqual(nearZ).and(end.z.greaterThanEqual(nearZ)), () => {
        isCulled.assign(1.0);
      })
        .ElseIf(start.z.lessThan(nearZ).and(end.z.greaterThanEqual(nearZ)), () => {
          const denom = end.z.sub(start.z).max(1e-18);
          const alpha = nearZ.sub(start.z).div(denom).clamp(0.0, 1.0);
          end.xyz.assign(start.xyz.add(end.xyz.sub(start.xyz).mul(alpha)));
          end.z.assign(nearZ);
        })
        .ElseIf(end.z.lessThan(nearZ).and(start.z.greaterThanEqual(nearZ)), () => {
          const denom = start.z.sub(end.z).max(1e-18);
          const alpha = nearZ.sub(end.z).div(denom).clamp(0.0, 1.0);
          start.xyz.assign(end.xyz.add(start.xyz.sub(end.xyz).mul(alpha)));
          start.z.assign(nearZ);
        });
    });

    // Clip & NDC space (automatically respects WebGPU Reverse-Z via cameraProjectionMatrix)
    const clipStart = cameraProjectionMatrix.mul(start);
    const clipEnd = cameraProjectionMatrix.mul(end);

    const ndcStart = clipStart.xyz.div(clipStart.w.max(1e-12));
    const ndcEnd = clipEnd.xyz.div(clipEnd.w.max(1e-12));

    const aspect = viewport.z.div(viewport.w.max(1.0));
    const rawDir = ndcEnd.xy.sub(ndcStart.xy).toVar('missionRawDir');
    rawDir.x.mulAssign(aspect);
    const dirLen = rawDir.length();
    const dir = dirLen.greaterThan(1e-7).select(rawDir.div(dirLen), vec2(1.0, 0.0)).toVar('missionDir');

    // Emit Past/Future flag and WebGPU top-down screen-space tangent direction (Y flipped vs NDC)
    vIsFuture.assign(float(instanceIndex).greaterThanEqual(uProbeSegmentIndex).select(float(1.0), float(0.0)));
    vScreenDir.assign(vec2(dir.x, dir.y.negate()));

    // Expand screen-space fat-line quad
    const offset = vec2(dir.y, dir.x.negate()).toVar('missionOffset');

    // Undo aspect ratio adjustment
    dir.x.divAssign(aspect);
    offset.x.divAssign(aspect);

    // Sign flip across ribbon width
    offset.assign(positionGeometry.x.lessThan(0.0).select(offset.negate(), offset));

    // Endcaps
    If(positionGeometry.y.lessThan(0.0), () => {
      offset.subAssign(dir);
    }).ElseIf(positionGeometry.y.greaterThan(1.0), () => {
      offset.addAssign(dir);
    });

    // Convert linewidth (CSS px) to clip-space offset
    offset.mulAssign(materialLineWidth);
    offset.divAssign(viewport.w.div(screenDPR).max(1.0));

    const clip = positionGeometry.y.lessThan(0.5).select(clipStart, clipEnd).toVar('missionClip');
    offset.mulAssign(clip.w);
    clip.addAssign(vec4(offset, 0.0, 0.0));

    // Cull segments completely behind the safe near plane outside the clip frustum
    If(isCulled.greaterThan(0.5), () => {
      clip.assign(vec4(2.0, 2.0, 2.0, 1.0));
    });

    return clip;
  })();

  material.colorNode = materialColor;
  material.opacityNode = Fn(() => {
    const outAlpha = materialOpacity.toVar();
    If(vIsFuture.greaterThan(0.5), () => {
      // Discard round endcaps on dotted future segments so consecutive dots never double-overlap
      If(uv().y.abs().greaterThan(1.0), () => {
        Discard();
      });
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
