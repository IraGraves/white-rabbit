/**
 * @file OrbitLineMaterial.ts
 * @description WebGPU + TSL orbital trail material built on `AlphaLine2NodeMaterial` (`Line2NodeMaterial`).
 * Features fading comet-tail or full 360-deg loop mode, glowing head, planet-disk proximity clearance,
 * sliding geocentric window mode, and linear-space HDR parity.
 */
import * as THREE from 'three';
import {
  abs,
  attribute,
  clamp,
  dot,
  exp,
  float,
  max,
  min,
  mix,
  positionGeometry,
  pow,
  smoothstep,
  uniform,
  varying,
  vec3,
  materialColor,
  materialOpacity,
} from 'three/tsl';
import { config } from '../config';
import { hdrActiveNode } from '../core/hdrPipeline';
import { AlphaLine2NodeMaterial, asLine2Material, type CompatLine2Material } from './tsl/line2Nodes';

/**
 * Shared TSL uniform driving orbital trail arc length (0.05 = short comet tail .. 1.0 = full closed loop)
 * across all planet, moon, dwarf planet, and relative orbit lines with 0 CPU traversal overhead.
 */
const sharedOrbitTrailFraction = uniform(config.orbitTrailLength);

export function setOrbitTrailLength(fraction: number): void {
  const clamped = Math.max(0.05, Math.min(1.0, fraction));
  config.orbitTrailLength = clamped;
  sharedOrbitTrailFraction.value = clamped;
}

interface OrbitLineParams {
  color: THREE.Color | number | string;
  linewidth?: number;
  resolution?: THREE.Vector2;
  opacity?: number;
}

export function createOrbitLineMaterial(params: OrbitLineParams): CompatLine2Material {
  const uTotalLength = uniform(1.0);
  const uCenterDistance = uniform(0.5);
  const uTrailLength = uniform(0.5);
  const uMode = uniform(0.0); // 0 = Loop (Helio), 1 = Sliding (Geo)
  const uDistanceOffset = uniform(0.0);
  const uHeadClearance = uniform(0.0);

  const material = new AlphaLine2NodeMaterial({
    color: params.color,
    linewidth: params.linewidth || 3,
    dashed: false,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    worldUnits: false,
    resolution: params.resolution,
    opacity: params.opacity ?? 0.8,
  });

  // Expose uniforms dictionary for existing per-frame callers (`material.uniforms.uCenterDistance.value = ...`)
  material.uniforms = {
    uTotalLength,
    uCenterDistance,
    uTrailLength,
    uTrailFraction: sharedOrbitTrailFraction,
    uMode,
    uDistanceOffset,
    uHeadClearance,
    uHdrActive: hdrActiveNode,
  };
  material.userData.shader = { uniforms: material.uniforms };

  // Compute exact interpolated line distance along each Line2 segment + uDistanceOffset
  const distStart = attribute('instanceDistanceStart', 'float');
  const distEnd = attribute('instanceDistanceEnd', 'float');
  const segT = clamp(positionGeometry.y, 0.0, 1.0);
  const vLineDistance = varying(mix(distStart, distEnd, segT).add(uDistanceOffset));

  const rawDist = vLineDistance.sub(uCenterDistance);
  const trailFrac = clamp(sharedOrbitTrailFraction, 0.05, 1.0);
  const safeTotal = max(uTotalLength, 0.0001);

  // Mode 0: Heliocentric closed loop wrapping
  const wrapped1 = rawDist.greaterThan(0.0).select(rawDist.sub(uTotalLength), rawDist);
  const loopDist = wrapped1.lessThan(uTotalLength.negate()).select(wrapped1.add(uTotalLength), wrapped1);
  const loopSpan = max(uTotalLength.mul(trailFrac), 0.0001);
  const loopFullProg = clamp(float(1.0).sub(abs(loopDist).div(safeTotal)), 0.0, 1.0);
  const loopFullAlpha = mix(float(0.22), float(1.0), pow(loopFullProg, 0.65));
  const loopArcProg = max(float(0.0), float(1.0).sub(abs(loopDist).div(loopSpan)));
  const loopArcAlpha = pow(loopArcProg, 0.72);
  const loopAlpha = loopDist
    .greaterThan(0.0)
    .select(float(0.0), trailFrac.greaterThanEqual(0.995).select(loopFullAlpha, loopArcAlpha));
  const loopDecay = float(10.0).div(loopSpan.add(0.0001)).add(0.05);
  const loopGlow = loopDist.lessThanEqual(0.0).select(exp(abs(loopDist).negate().mul(loopDecay)), float(0.0));

  // Mode 1: Geocentric sliding window (strict cutoff for future)
  const pastDist = abs(rawDist);
  const effTrail = max(uTrailLength.mul(trailFrac), 0.001);
  const geoFadeMetric = clamp(float(1.0).sub(pastDist.div(effTrail)), 0.0, 1.0);
  const geoAlpha = rawDist.greaterThan(0.0).select(float(0.0), pow(geoFadeMetric, 0.75));
  const geoGlowDecay = float(40.0).div(effTrail.add(1.0)).add(0.02);
  const geoGlow = rawDist.greaterThan(0.0).select(float(0.0), exp(pastDist.negate().mul(geoGlowDecay)));

  const isLoop = uMode.lessThan(0.5);
  const effDist = isLoop.select(loopDist, rawDist);
  const alphaFade = isLoop.select(loopAlpha, geoAlpha);
  const glow = max(float(0.0), isLoop.select(loopGlow, geoGlow));

  // Base alpha + head glow + planet-disk proximity clearance
  const baseAlpha = materialOpacity.mul(alphaFade).add(glow.mul(0.5));
  const clampedAlpha = min(baseAlpha, float(1.0));
  const clearFade = smoothstep(uHeadClearance.mul(0.65), uHeadClearance.mul(1.55), abs(effDist));
  const clearedAlpha = uHeadClearance
    .greaterThan(0.0001)
    .and(effDist.lessThanEqual(0.0))
    .select(clampedAlpha.mul(clearFade), clampedAlpha);

  // Subtle HDR/AgX luminance & tail parity
  const baseRgb = materialColor.add(vec3(0.5).mul(glow));
  const lum = dot(baseRgb, vec3(0.2126, 0.7152, 0.0722));
  const hdrRgb = mix(baseRgb, vec3(max(lum.mul(1.25), 0.28)), 0.36);
  const finalRgb = hdrActiveNode.greaterThan(0.5).select(hdrRgb, baseRgb);
  const finalAlpha = hdrActiveNode
    .greaterThan(0.5)
    .select(pow(clamp(clearedAlpha, 0.0, 1.0), 1.45), clearedAlpha);

  material.colorNode = finalRgb;
  material.opacityNode = finalAlpha;

  return asLine2Material(material);
}
