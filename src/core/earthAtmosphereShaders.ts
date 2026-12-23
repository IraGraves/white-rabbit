import type { TslNode } from '../materials/tsl/commonNodes';

// Young (1994), as in earthAtmosphereMath. Both callers supply clamped sin(h_true).
export function youngAirmassNode(c: TslNode): TslNode {
  const numerator = c.mul(1.002432).add(0.148386).mul(c).add(0.0096467);
  const denominator = c.add(0.149864).mul(c).add(0.0102963).mul(c).add(0.000303978);
  return numerator.div(denominator);
}

export const YOUNG_AIRMASS_GLSL = /* glsl */ `
  float youngAirmass(float c) {
    return ((1.002432 * c + 0.148386) * c + 0.0096467)
         / (((c + 0.149864) * c + 0.0102963) * c + 0.000303978);
  }
`;
