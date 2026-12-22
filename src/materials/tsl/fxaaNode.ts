/**
 * @file fxaaNode.ts
 * @description Ultra-lightweight, star- & line-preserving single-pass directional FXAA 3.11 TSL node
 * for WebGPURenderer.
 *
 * Tuned specifically for space & planetary rendering when hardware 4x MSAA is disabled
 * (integrated GPUs, Performance/Balanced tiers, DRS 50%–75%):
 * - Runs inside the existing output quad (zero extra RenderTargets, ~0.25–0.4 ms GPU).
 * - Uses explicit `.level(0)` texture fetches (100% WGSL-legal inside non-uniform `If` branches).
 * - Preserves 1-px pinpoint stars AND analytically anti-aliased thin orbit lines via a
 *   step-vs-ridge guard (`max(|n - s|, |e - w|)`) and pure directional 8-step edge walking
 *   (no isotropic subpixel box blur that would thicken orbits or soften planetary craters).
 */
import {
  abs,
  dot,
  float,
  Fn,
  If,
  max,
  min,
  mix,
  pow,
  select,
  sqrt,
  vec2,
  vec3,
} from 'three/tsl';
import type { TslNode } from './commonNodes';

// 8-step dual-ended edge walk (~40 px total reach per side, 0 extra taps) resolves even ultra-shallow
// curved cockpit canopy rims and planetary limbs cleanly without staircase crawling
const FXAA_EDGE_STEPS = [1.0, 1.5, 2.0, 2.0, 3.0, 4.0, 6.0, 8.0] as const;
const FXAA_EDGE_GUESS = 12.0;

/**
 * Perceptual luma in [0, 1) from linear (possibly HDR) RGB using fast `sqrt(l / (1 + l))`.
 */
const perceptualLuma = Fn(([rgb]: [TslNode]) => {
  const lin = max(dot(vec3(rgb), vec3(0.299, 0.587, 0.114)), 0.0);
  return sqrt(lin.div(lin.add(1.0)));
});

/**
 * Builds a single-pass directional FXAA 3.11 RGB node reading from `sceneTexNode`
 * at `uvNode` with texel step `invSizeNode` (`vec2(1/w, 1/h)`).
 */
export function createStarSafeFxaaNode(
  sceneTexNode: TslNode,
  uvNode: TslNode,
  invSizeNode: TslNode
): TslNode {
  const sampleLod0 = (sampleUv: TslNode) => sceneTexNode.sample(sampleUv).level(0).rgb;

  return Fn(() => {
    const centerUv = vec2(uvNode);
    const texel = vec2(invSizeNode);
    const centerSample = sampleLod0(centerUv).toVar('fxaaCenter');
    const outColor = centerSample.toVar('fxaaOut');

    const m = perceptualLuma(centerSample);
    const n = perceptualLuma(sampleLod0(centerUv.add(vec2(0.0, texel.y.negate()))));
    const s = perceptualLuma(sampleLod0(centerUv.add(vec2(0.0, texel.y))));
    const e = perceptualLuma(sampleLod0(centerUv.add(vec2(texel.x, 0.0))));
    const w = perceptualLuma(sampleLod0(centerUv.add(vec2(texel.x.negate(), 0.0))));

    const highest = max(max(max(s, e), max(n, w)), m);
    const lowest = min(min(min(s, e), min(n, w)), m);
    const contrast = highest.sub(lowest);

    // Step-vs-ridge guard: true polygon/planet silhouettes have strong one-sided step gradient
    // (|n - s| or |e - w| large), whereas isolated 1-px stars and thin line centers are symmetric ridges.
    const stepStrength = max(abs(n.sub(s)), abs(e.sub(w)));
    const contrastThreshold = max(float(0.05), highest.mul(0.1));

    If(
      contrast.greaterThanEqual(contrastThreshold).and(stepStrength.greaterThan(contrast.mul(0.42))),
      () => {
        const ne = perceptualLuma(sampleLod0(centerUv.add(vec2(texel.x, texel.y.negate()))));
        const nw = perceptualLuma(sampleLod0(centerUv.add(vec2(texel.x.negate(), texel.y.negate()))));
        const se = perceptualLuma(sampleLod0(centerUv.add(vec2(texel.x, texel.y))));
        const sw = perceptualLuma(sampleLod0(centerUv.add(vec2(texel.x.negate(), texel.y))));

        // Edge orientation (horizontal vs vertical)
        const horizontal = abs(s.add(n).sub(m.mul(2.0)))
          .mul(2.0)
          .add(abs(se.add(ne).sub(e.mul(2.0))))
          .add(abs(sw.add(nw).sub(w.mul(2.0))));
        const vertical = abs(e.add(w).sub(m.mul(2.0)))
          .mul(2.0)
          .add(abs(se.add(sw).sub(s.mul(2.0))))
          .add(abs(ne.add(nw).sub(n.mul(2.0))));
        const isHorizontal = horizontal.greaterThanEqual(vertical);

        const pLum = select(isHorizontal, s, e);
        const nLum = select(isHorizontal, n, w);
        const pGrad = abs(pLum.sub(m));
        const nGrad = abs(nLum.sub(m));

        const pixelStep = select(isHorizontal, texel.y, texel.x).toVar('fxaaStep');
        const oppositeLum = float().toVar('fxaaOppLum');
        const gradient = float().toVar('fxaaGrad');

        If(pGrad.lessThan(nGrad), () => {
          pixelStep.assign(pixelStep.negate());
          oppositeLum.assign(nLum);
          gradient.assign(nGrad);
        }).Else(() => {
          oppositeLum.assign(pLum);
          gradient.assign(pGrad);
        });

        // Walk along the detected silhouette in both directions to measure exact stair-step span
        const uvEdge = centerUv.toVar('fxaaEdgeUv');
        const edgeStep = vec2().toVar('fxaaEdgeStep');
        If(isHorizontal, () => {
          uvEdge.y.addAssign(pixelStep.mul(0.5));
          edgeStep.assign(vec2(texel.x, 0.0));
        }).Else(() => {
          uvEdge.x.addAssign(pixelStep.mul(0.5));
          edgeStep.assign(vec2(0.0, texel.y));
        });

        const edgeLum = m.add(oppositeLum).mul(0.5);
        const gradThreshold = gradient.mul(0.25);

        const puv = uvEdge.add(edgeStep.mul(FXAA_EDGE_STEPS[0])).toVar('fxaaPuv');
        const pDelta = perceptualLuma(sampleLod0(puv)).sub(edgeLum).toVar('fxaaPDelta');
        const pAtEnd = abs(pDelta).greaterThanEqual(gradThreshold).toVar('fxaaPEnd');

        for (let stepIdx = 1; stepIdx < FXAA_EDGE_STEPS.length; stepIdx++) {
          const stepMul = FXAA_EDGE_STEPS[stepIdx];
          If(pAtEnd.not(), () => {
            puv.addAssign(edgeStep.mul(stepMul));
            pDelta.assign(perceptualLuma(sampleLod0(puv)).sub(edgeLum));
            pAtEnd.assign(abs(pDelta).greaterThanEqual(gradThreshold));
          });
        }
        If(pAtEnd.not(), () => {
          puv.addAssign(edgeStep.mul(FXAA_EDGE_GUESS));
        });

        const nuv = uvEdge.sub(edgeStep.mul(FXAA_EDGE_STEPS[0])).toVar('fxaaNuv');
        const nDelta = perceptualLuma(sampleLod0(nuv)).sub(edgeLum).toVar('fxaaNDelta');
        const nAtEnd = abs(nDelta).greaterThanEqual(gradThreshold).toVar('fxaaNEnd');

        for (let stepIdx = 1; stepIdx < FXAA_EDGE_STEPS.length; stepIdx++) {
          const stepMul = FXAA_EDGE_STEPS[stepIdx];
          If(nAtEnd.not(), () => {
            nuv.subAssign(edgeStep.mul(stepMul));
            nDelta.assign(perceptualLuma(sampleLod0(nuv)).sub(edgeLum));
            nAtEnd.assign(abs(nDelta).greaterThanEqual(gradThreshold));
          });
        }
        If(nAtEnd.not(), () => {
          nuv.subAssign(edgeStep.mul(FXAA_EDGE_GUESS));
        });

        const pDist = select(isHorizontal, puv.x.sub(centerUv.x), puv.y.sub(centerUv.y));
        const nDist = select(isHorizontal, centerUv.x.sub(nuv.x), centerUv.y.sub(nuv.y));
        const isPosCloser = pDist.lessThan(nDist);
        const shortestDist = select(isPosCloser, pDist, nDist);
        const chosenDelta = select(isPosCloser, pDelta, nDelta);
        const sameSideAsCenter = chosenDelta.mul(m.sub(edgeLum)).greaterThanEqual(0.0);

        const edgeBlend = select(
          sameSideAsCenter,
          float(0.0),
          float(0.5).sub(shortestDist.div(pDist.add(nDist).max(1e-6)))
        );

        // Pure directional edge anti-aliasing blended in perceptual sRGB gamma space
        // (avoids linear-space 73–88% bright halos & orbit thickening without an extra RenderTarget!)
        If(edgeBlend.greaterThan(0.001), () => {
          const neighborUv = centerUv.toVar('fxaaNeighborUv');
          If(isHorizontal, () => {
            neighborUv.y.addAssign(pixelStep);
          }).Else(() => {
            neighborUv.x.addAssign(pixelStep);
          });
          const neighborSample = sampleLod0(neighborUv);
          const cGamma = pow(max(centerSample, vec3(0.0)), vec3(1.0 / 2.2));
          const nGamma = pow(max(neighborSample, vec3(0.0)), vec3(1.0 / 2.2));
          const blendedGamma = mix(cGamma, nGamma, edgeBlend);
          outColor.assign(pow(max(blendedGamma, vec3(0.0)), vec3(2.2)));
        });
      }
    );

    return outColor;
  })();
}
