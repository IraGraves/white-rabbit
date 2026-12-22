/**
 * @file s2TerrainNodes.ts
 * @description Modular TSL node building blocks for White Rabbit's S2 planetary terrain engine:
 * - Multi-tap hot-swappable `TextureSlot` & boolean uniform shims
 * - Analytical quadratic S2 cube-face projection (`s2FaceUvToXyzAndDerivs`)
 * - 16-bit RG / 8-bit heightmap unpacking
 * - Deterministic periodic procedural terrain & Pike/Melosh lunar crater octaves
 * - NASA Blue Marble Earth water classifier (`tslEvalEarthWaterMask`)
 * - Fast 4-tap C2 Cubic B-Spline texture filter (Sigg & Hadwiger 2005)
 */
import * as THREE from 'three';
import {
  atan,
  clamp,
  cos,
  dot,
  exp2,
  float,
  floor,
  Fn,
  fract,
  If,
  length,
  Loop,
  max,
  min,
  mix,
  mod,
  pow,
  smoothstep,
  texture,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import { tslHash21, tslHash22, tslPeriodicValueNoise2D, type TslNode } from './commonNodes';

let _fallbackWhiteTex: THREE.DataTexture | null = null;
let _fallbackBlackTex: THREE.DataTexture | null = null;

export function getS2FallbackWhiteTex(): THREE.DataTexture {
  if (!_fallbackWhiteTex) {
    _fallbackWhiteTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
    _fallbackWhiteTex.needsUpdate = true;
  }
  return _fallbackWhiteTex;
}

export function getS2FallbackBlackTex(): THREE.DataTexture {
  if (!_fallbackBlackTex) {
    _fallbackBlackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    _fallbackBlackTex.needsUpdate = true;
  }
  return _fallbackBlackTex;
}

export interface TextureUniformSlot {
  sample: (uvNode: TslNode, lodNode?: TslNode) => TslNode;
  uniform: { value: THREE.Texture | null };
}

/**
 * Creates a multi-tap hot-swappable texture slot so updating `mat.uniforms.uX.value = newTex`
 * updates EVERY texture sample node sharing that slot with zero shader recompilation.
 */
export function createTextureSlot(
  initial: THREE.Texture | null | undefined,
  fallback: THREE.Texture
): TextureUniformSlot {
  let current: THREE.Texture | null = initial ?? null;
  const nodes: Array<ReturnType<typeof texture>> = [];

  return {
    sample: (uvNode: TslNode, lodNode?: TslNode) => {
      const eff = current ?? fallback;
      const n = lodNode !== undefined ? texture(eff, uvNode, lodNode) : texture(eff, uvNode);
      nodes.push(n);
      return n;
    },
    uniform: {
      get value(): THREE.Texture | null {
        return current;
      },
      set value(v: THREE.Texture | null) {
        if (current === v) return;
        current = v;
        const eff = v ?? fallback;
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].value = eff;
        }
      },
    },
  };
}

/** Wraps a float TSL uniform (0/1) behind a `{ value: boolean }` shim for WGSL compatibility. */
export function createBoolUniformSlot(initial: boolean): {
  node: TslNode;
  uniform: { value: boolean };
} {
  let current = Boolean(initial);
  const node = uniform(current ? 1.0 : 0.0);
  return {
    node,
    uniform: {
      get value(): boolean {
        return current;
      },
      set value(v: boolean) {
        current = Boolean(v);
        node.value = current ? 1.0 : 0.0;
      },
    },
  };
}

/** Unpacks normalized [0..1] elevation from 8-bit R or RG16 packed heightmaps. */
export const tslUnpackHeight = Fn(([color_immutable, encoding_immutable]: [TslNode, TslNode]) => {
  const c = color_immutable;
  const enc = float(encoding_immutable);
  const rg16 = c.r.mul(65280.0).add(c.g.mul(255.0)).div(65535.0);
  return enc.greaterThan(0.5).select(rg16, c.r);
});

/** Quadratic S2 warping s -> u. */
export const tslS2StToUv = Fn(([s_immutable]: [TslNode]) => {
  const s = float(s_immutable);
  const hi = s.mul(s).mul(4.0).sub(1.0).div(3.0);
  const omt = float(1.0).sub(s);
  const lo = float(1.0).sub(omt.mul(omt).mul(4.0)).div(3.0);
  return s.greaterThanEqual(0.5).select(hi, lo);
});

/** Analytical derivative d(s2StToUv)/ds. */
export const tslS2StToUvDeriv = Fn(([s_immutable]: [TslNode]) => {
  const s = float(s_immutable);
  const hi = s.mul(8.0 / 3.0);
  const lo = float(1.0).sub(s).mul(8.0 / 3.0);
  return s.greaterThanEqual(0.5).select(hi, lo);
});

/**
 * Evaluates S2 cube-face projection + analytical tangents in GLTF Y-up frame:
 * ECEF(x, y, z) -> GLTF(x, z, -y).
 */
export function buildS2FaceProjection(faceNode: TslNode, uNode: TslNode, vNode: TslNode): {
  spherePos: TslNode;
  dsDu: TslNode;
  dsDv: TslNode;
} {
  const su = tslS2StToUv(uNode);
  const sv = tslS2StToUv(vNode);
  const dsu = tslS2StToUvDeriv(uNode);
  const dsv = tslS2StToUvDeriv(vNode);

  const f = floor(faceNode.add(0.5));

  const xyz = f
    .lessThan(0.5)
    .select(
      vec3(1.0, su, sv),
      f
        .lessThan(1.5)
        .select(
          vec3(su.negate(), 1.0, sv),
          f
            .lessThan(2.5)
            .select(
              vec3(su.negate(), sv.negate(), 1.0),
              f
                .lessThan(3.5)
                .select(
                  vec3(-1.0, sv.negate(), su.negate()),
                  f.lessThan(4.5).select(vec3(sv, -1.0, su.negate()), vec3(sv, su, -1.0))
                )
            )
        )
    );

  const dxyzDu = f
    .lessThan(0.5)
    .select(
      vec3(0.0, dsu, 0.0),
      f
        .lessThan(1.5)
        .select(
          vec3(dsu.negate(), 0.0, 0.0),
          f
            .lessThan(2.5)
            .select(
              vec3(dsu.negate(), 0.0, 0.0),
              f
                .lessThan(3.5)
                .select(
                  vec3(0.0, 0.0, dsu.negate()),
                  f.lessThan(4.5).select(vec3(0.0, 0.0, dsu.negate()), vec3(0.0, dsu, 0.0))
                )
            )
        )
    );

  const dxyzDv = f
    .lessThan(0.5)
    .select(
      vec3(0.0, 0.0, dsv),
      f
        .lessThan(1.5)
        .select(
          vec3(0.0, 0.0, dsv),
          f
            .lessThan(2.5)
            .select(
              vec3(0.0, dsv.negate(), 0.0),
              f
                .lessThan(3.5)
                .select(
                  vec3(0.0, dsv.negate(), 0.0),
                  f.lessThan(4.5).select(vec3(dsv, 0.0, 0.0), vec3(dsv, 0.0, 0.0))
                )
            )
        )
    );

  const r = length(xyz);
  const n = xyz.div(r);
  const dnDu = dxyzDu.sub(n.mul(dot(dxyzDu, n))).div(r);
  const dnDv = dxyzDv.sub(n.mul(dot(dxyzDv, n))).div(r);

  return {
    spherePos: vec3(n.x, n.z, n.y.negate()),
    dsDu: vec3(dnDu.x, dnDu.z, dnDu.y.negate()),
    dsDv: vec3(dnDv.x, dnDv.z, dnDv.y.negate()),
  };
}

/** Deterministic tile-seamless procedural grid coordinate (mirrors CPU S2TerrainHeight.ts). */
export const tslProcGridCoord = Fn(
  ([oct, zoom, tx, ty, uvX, uvY]: [TslNode, TslNode, TslNode, TslNode, TslNode, TslNode]) => {
    const shift = float(oct).sub(zoom);
    const scale = exp2(shift);
    const basePos = vec2(mod(tx.mul(scale), 4096.0), mod(ty.mul(scale), 4096.0));
    const baseNeg = vec2(tx.mul(scale), ty.mul(scale));
    const base = shift.greaterThanEqual(0.0).select(basePos, baseNeg);
    return base.add(vec2(uvX, uvY).mul(scale));
  }
);

/** Pike 1977 / Melosh 1989 lunar simple-crater octave (3x3 cell neighborhood). */
export const tslProcCraterOctave = Fn(
  ([g_immutable, seed_immutable, depthMeters_immutable, density_immutable]: [
    TslNode,
    TslNode,
    TslNode,
    TslNode,
  ]) => {
    const g = vec2(g_immutable);
    const seed = float(seed_immutable);
    const depthMeters = float(depthMeters_immutable);
    const density = float(density_immutable);
    const i = floor(g);
    const f = g.sub(i);
    const h = float(0.0).toVar();

    Loop({ start: -1, end: 2, type: 'int' }, ({ i: dy }) => {
      Loop({ start: -1, end: 2, type: 'int' }, ({ i: dx }) => {
        const off = vec2(float(dx), float(dy));
        const cell = mod(i.add(off), 4096.0);
        const c = cell.add(seed);
        const prob = tslHash21(c.add(vec2(19.3, 73.7)));
        If(prob.lessThanEqual(density), () => {
          const clusterVal = tslHash21(floor(cell.mul(0.125)).add(vec2(5.0, 17.0)));
          const effDensity = density.mul(float(0.45).add(smoothstep(0.32, 0.78, clusterVal).mul(0.55)));
          If(prob.lessThanEqual(effDensity), () => {
            const rnd = tslHash22(c);
            const center = off.add(0.18).add(rnd.mul(0.64));
            const rRnd = tslHash21(c.add(vec2(53.1, 91.7)));
            const r = float(0.1).add(rRnd.mul(rRnd).mul(0.3));
            const ageRaw = tslHash21(c.add(vec2(131.7, 47.3)));
            const age = float(0.25).add(ageRaw.mul(ageRaw).mul(0.75));
            const ecc = float(0.92).add(tslHash21(c.add(vec2(211.3, 17.9))).mul(0.16));
            const diff = f.sub(center);
            const scaledDiff = vec2(diff.x.mul(ecc), diff.y.div(ecc));
            const qRaw = length(scaledDiff).div(r);
            If(qRaw.lessThan(1.92), () => {
              const ang = atan(scaledDiff.y, scaledDiff.x);
              const ph1 = rnd.x.mul(6.2831853);
              const ph2 = rnd.y.mul(6.2831853);
              const wobble = cos(ang.mul(3.0).add(ph1))
                .mul(0.045)
                .add(cos(ang.mul(5.0).sub(ph2)).mul(0.03))
                .mul(smoothstep(0.15, 0.75, qRaw));
              const q = qRaw.mul(float(1.0).add(wobble));
              If(q.lessThan(1.75), () => {
                const hRim = age.mul(age).mul(0.13);
                const bowl = float(1.0).add(hRim).mul(q.mul(q)).sub(1.0);
                const tOut = clamp(q.sub(1.0).div(0.75), 0.0, 1.0);
                const omt = float(1.0).sub(tOut);
                const ejectaOut = hRim.mul(omt).mul(omt).mul(omt);
                const ejectaIn = hRim.sub(hRim.mul(4.0).mul(q.sub(1.0)));
                const ejecta = q.lessThan(1.0).select(ejectaIn, ejectaOut);
                const k = float(0.07).add(float(1.0).sub(age).mul(0.26));
                const s = clamp(float(0.5).add(ejecta.sub(bowl).mul(0.5).div(k)), 0.0, 1.0);
                const profile = mix(ejecta, bowl, s).sub(k.mul(s).mul(float(1.0).sub(s)));
                const sizeScale = r.div(0.32).mul(float(0.45).add(age.mul(0.55)));
                h.addAssign(profile.mul(depthMeters).mul(sizeScale));
              });
            });
          });
        });
      });
    });

    return h;
  }
);

/**
 * Evaluates multi-octave procedural landing height (meters) for close planetary surface descent.
 */
export function buildProceduralLandingHeight(
  includeCraters: boolean,
  zoom: TslNode,
  tx: TslNode,
  ty: TslNode,
  uvX: TslNode,
  uvY: TslNode,
  localDistMeters: TslNode,
  strength: TslNode,
  realSourceZoom: TslNode,
  radiusScale: TslNode,
  craterWeight: TslNode
): TslNode {
  const eqDist = localDistMeters.div(max(radiusScale, 1e-4));
  const total = float(0.0).toVar();
  const warp = vec2(0.0).toVar();

  const octMask = (oct: number) => smoothstep(realSourceZoom.add(6.0), realSourceZoom.add(7.2), float(oct));

  If(strength.greaterThan(0.001).and(eqDist.lessThan(115000.0)), () => {
    const wMeso = float(1.0).sub(smoothstep(22000.0, 115000.0, eqDist)).mul(strength).mul(octMask(13));
    If(wMeso.greaterThan(0.0005), () => {
      const g13 = tslProcGridCoord(float(13.0), zoom, tx, ty, uvX, uvY);
      warp.assign(vec2(tslPeriodicValueNoise2D(g13, float(7.0)), tslPeriodicValueNoise2D(g13, float(19.0))));
      total.addAssign(tslPeriodicValueNoise2D(g13.add(warp.mul(0.55)), float(23.0)).mul(13.5).mul(wMeso));
      if (includeCraters) {
        If(craterWeight.greaterThan(0.001), () => {
          total.addAssign(tslProcCraterOctave(g13, float(67.0), float(24.0), float(0.22)).mul(wMeso).mul(craterWeight));
        });
      }
    });

    const wBroad = float(1.0).sub(smoothstep(12000.0, 55000.0, eqDist)).mul(strength).mul(octMask(14));
    If(wBroad.greaterThan(0.0005), () => {
      const g14 = tslProcGridCoord(float(14.0), zoom, tx, ty, uvX, uvY);
      const n14 = tslPeriodicValueNoise2D(g14.add(vec2(warp.y, warp.x.negate()).mul(0.65)), float(11.0));
      total.addAssign(n14.mul(6.8).mul(wBroad));
      if (includeCraters) {
        If(craterWeight.greaterThan(0.001), () => {
          total.addAssign(tslProcCraterOctave(g14, float(89.0), float(14.0), float(0.21)).mul(wBroad).mul(craterWeight));
        });
      }
      warp.assign(vec2(n14, tslPeriodicValueNoise2D(g14, float(29.0))));
    });

    const wMed = float(1.0).sub(smoothstep(6000.0, 32000.0, eqDist)).mul(strength).mul(octMask(15));
    If(wMed.greaterThan(0.0005), () => {
      const g15 = tslProcGridCoord(float(15.0), zoom, tx, ty, uvX, uvY);
      const n15 = tslPeriodicValueNoise2D(g15.add(warp.mul(0.6)), float(43.0));
      total.addAssign(n15.mul(3.1).mul(wMed));
      if (includeCraters) {
        If(craterWeight.greaterThan(0.001), () => {
          total.addAssign(tslProcCraterOctave(g15, float(113.0), float(6.2), float(0.16)).mul(wMed).mul(craterWeight));
        });
      }
      warp.x.assign(n15);
    });

    const wMid = float(1.0).sub(smoothstep(2200.0, 16000.0, eqDist)).mul(strength).mul(octMask(16));
    If(wMid.greaterThan(0.0005), () => {
      const g16 = tslProcGridCoord(float(16.0), zoom, tx, ty, uvX, uvY);
      total.addAssign(
        tslPeriodicValueNoise2D(g16.add(vec2(warp.y, warp.x).mul(0.55)), float(37.0)).mul(1.35).mul(wMid)
      );
      if (includeCraters) {
        If(craterWeight.greaterThan(0.001), () => {
          total.addAssign(tslProcCraterOctave(g16, float(173.0), float(2.5), float(0.13)).mul(wMid).mul(craterWeight));
        });
      }
    });

    const wSmall = float(1.0).sub(smoothstep(1200.0, 7500.0, eqDist)).mul(strength).mul(octMask(17));
    If(wSmall.greaterThan(0.0005), () => {
      const g17 = tslProcGridCoord(float(17.0), zoom, tx, ty, uvX, uvY);
      const n17 = tslPeriodicValueNoise2D(g17.add(vec2(warp.x, warp.y.negate()).mul(0.5)), float(53.0));
      total.addAssign(n17.mul(0.65).mul(wSmall));
      if (includeCraters) {
        If(craterWeight.greaterThan(0.001), () => {
          total.addAssign(tslProcCraterOctave(g17, float(229.0), float(1.15), float(0.16)).mul(wSmall).mul(craterWeight));
        });
      }
      warp.y.assign(n17);
    });

    const wFine = float(1.0).sub(smoothstep(250.0, 3500.0, eqDist)).mul(strength).mul(octMask(18));
    If(wFine.greaterThan(0.0005), () => {
      const g18 = tslProcGridCoord(float(18.0), zoom, tx, ty, uvX, uvY);
      total.addAssign(tslPeriodicValueNoise2D(g18.add(warp.mul(0.45)), float(71.0)).mul(0.42).mul(wFine));
    });

    const wMicro = float(1.0).sub(smoothstep(200.0, 2200.0, eqDist)).mul(strength).mul(octMask(19));
    If(wMicro.greaterThan(0.0005), () => {
      const g19 = tslProcGridCoord(float(19.0), zoom, tx, ty, uvX, uvY);
      total.addAssign(
        tslPeriodicValueNoise2D(g19.add(vec2(warp.y, warp.x).mul(0.4)), float(97.0)).mul(0.16).mul(wMicro)
      );
      if (includeCraters) {
        If(craterWeight.greaterThan(0.001), () => {
          total.addAssign(tslProcCraterOctave(g19, float(353.0), float(0.28), float(0.2)).mul(wMicro).mul(craterWeight));
        });
      }
    });

    const wTouch = float(1.0).sub(smoothstep(35.0, 450.0, eqDist)).mul(strength).mul(octMask(20));
    If(wTouch.greaterThan(0.0005), () => {
      const g20 = tslProcGridCoord(float(20.0), zoom, tx, ty, uvX, uvY);
      total.addAssign(tslPeriodicValueNoise2D(g20, float(137.0)).mul(0.06).mul(wTouch));
      if (includeCraters) {
        If(craterWeight.greaterThan(0.001), () => {
          total.addAssign(tslProcCraterOctave(g20, float(509.0), float(0.09), float(0.2)).mul(wTouch).mul(craterWeight));
        });
      }
    });
  });

  return total.mul(radiusScale);
}

/** Earth linear RGB + ETOPO elevation ocean & inland lake classifier. */
export const tslEvalEarthWaterMask = Fn(([linRgb_immutable, elevMeters_immutable]: [TslNode, TslNode]) => {
  const linRgb = vec3(linRgb_immutable);
  const elevMeters = float(elevMeters_immutable);
  const bSafe = max(linRgb.b, 0.0);
  const maxCh = max(linRgb.r, max(linRgb.g, bSafe));
  const blueOverRed = smoothstep(1.12, 1.85, bSafe.div(max(linRgb.r, 0.00025)));
  const notBrightLand = smoothstep(0.14, 0.032, linRgb.r);
  const isBlueOrTealWater = blueOverRed.mul(notBrightLand);

  const notForestGreen = smoothstep(0.45, 0.72, bSafe.div(max(linRgb.g, 0.00025)));
  const landGreenGuard = mix(float(1.0), notForestGreen, smoothstep(-2.0, 4.0, elevMeters));
  const isTealShoal = smoothstep(0.88, 1.3, bSafe.div(max(linRgb.r, 0.00025)))
    .mul(landGreenGuard)
    .mul(smoothstep(0.05, 0.014, linRgb.r))
    .mul(smoothstep(12.0, -2.0, elevMeters));

  const isShallowSea = smoothstep(0.032, 0.008, linRgb.r).mul(smoothstep(2.0, -5.0, elevMeters));
  const isDarkCoastWater = smoothstep(0.014, 0.0035, maxCh)
    .mul(landGreenGuard)
    .mul(smoothstep(10.0, -2.0, elevMeters));
  const isDarkSea = max(max(isShallowSea, isDarkCoastWater), isTealShoal);
  const seaGate = smoothstep(180.0, 12.0, elevMeters);

  const isDarkInlandLake = smoothstep(0.0024, 0.0006, linRgb.r).mul(smoothstep(0.011, 0.0045, maxCh));
  const isBlueInlandLake = smoothstep(1.35, 2.2, bSafe.div(max(linRgb.r, 0.00025))).mul(
    smoothstep(0.04, 0.01, linRgb.r)
  );
  const isDeepLake = max(isDarkInlandLake, isBlueInlandLake);

  return clamp(max(max(isBlueOrTealWater.mul(seaGate), isDarkSea), isDeepLake), 0.0, 1.0);
});

/** 4-tap C2 Cubic B-Spline filter (Sigg & Hadwiger 2005) on a TextureUniformSlot. */
export function sampleSlotBicubicBSpline(slot: TextureUniformSlot, uvNode: TslNode, texSizeNode: TslNode): TslNode {
  const tc = uvNode.mul(texSizeNode).sub(0.5);
  const f = fract(tc);
  const tcBase = tc.sub(f);
  const f2 = f.mul(f);
  const f3 = f2.mul(f);
  const omf = vec2(1.0).sub(f);

  const w0 = omf.mul(omf).mul(omf).mul(1.0 / 6.0);
  const w1 = f3.mul(3.0).sub(f2.mul(6.0)).add(4.0).mul(1.0 / 6.0);
  const w2 = f3.mul(-3.0).add(f2.mul(3.0)).add(f.mul(3.0)).add(1.0).mul(1.0 / 6.0);
  const w3 = f3.mul(1.0 / 6.0);

  const s0 = w0.add(w1);
  const s1 = w2.add(w3);
  const t0 = vec2(-1.0).add(w1.div(s0));
  const t1 = vec2(1.0).add(w3.div(s1));

  const uv0 = tcBase.add(0.5).add(t0).div(texSizeNode);
  const uv1 = tcBase.add(0.5).add(t1).div(texSizeNode);

  const c00 = slot.sample(vec2(uv0.x, uv0.y));
  const c10 = slot.sample(vec2(uv1.x, uv0.y));
  const c01 = slot.sample(vec2(uv0.x, uv1.y));
  const c11 = slot.sample(vec2(uv1.x, uv1.y));

  const s0v = vec2(s0);
  const s1v = vec2(s1);
  return c00.mul(s0v.x).add(c10.mul(s1v.x)).mul(s0v.y).add(c01.mul(s0v.x).add(c11.mul(s1v.x)).mul(s1v.y));
}

export { min, pow };
