/**
 * @file galactic/materials.ts
 * @description Procedural volumetric nebula, relativistic black hole, and star-cloud shader materials.
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  atan,
  Break,
  cameraPosition,
  clamp,
  Continue,
  cos,
  cross,
  Discard,
  dot,
  exp,
  float,
  Fn,
  If,
  length,
  Loop,
  max,
  min,
  mix,
  modelWorldMatrixInverse,
  normalize,
  normalWorld,
  positionLocal,
  positionWorld,
  pow,
  sin,
  smoothstep,
  sqrt,
  texture,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { createTslBillboardCloud } from '../../materials/tsl/billboardPoints';
import { tslFbm2D, tslFbm3D, tslStarPsf } from '../../materials/tsl/commonNodes';

export function createRadialGlowTexture(_innerRgba?: string, _midRgba?: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Single continuous C-infinity astrophysical corona / PSF falloff (zero Canvas2D stop kinks,
  // zero inner/outer Mach-band rings, and tiny triangular dithering to eliminate 8-bit banding).
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size * 0.5;
  const invHalf = 1 / half;
  const smoothstep01 = (e0: number, e1: number, x: number): number => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < size; y++) {
    const dy = (y + 0.5 - half) * invHalf;
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) * invHalf;
      const r = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;
      if (r >= 1.0) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }
      // Smooth monotonic optical PSF + C2 zero-slope outer fade to 0 at r = 1.0
      const edgeFade = 1.0 - smoothstep01(0.52, 1.0, r);
      const intensity = Math.exp(-3.45 * Math.pow(r, 1.42)) * edgeFade * edgeFade;
      // Deterministic hash-based triangular dither (+/- 0.5 LSB) eliminates concentric 8-bit steps
      const h1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const h2 = Math.sin(x * 39.346 + y * 11.135) * 24634.6345;
      const dither = ((h1 - Math.floor(h1)) + (h2 - Math.floor(h2)) - 1.0) * 0.5;
      const alpha = Math.max(0, Math.min(255, Math.round(intensity * 255 + dither)));
      // Pure white RGB so SpriteMaterial.color tints each star's exact spectral hue cleanly
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createStarSparkTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size * 0.5;
  const invHalf = 1 / half;
  const smoothstep01 = (e0: number, e1: number, x: number): number => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < size; y++) {
    const dy = (y + 0.5 - half) * invHalf;
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) * invHalf;
      const r = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;
      if (r >= 1.0) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }
      const edgeFade = 1.0 - smoothstep01(0.55, 1.0, r);
      const intensity = Math.exp(-4.6 * Math.pow(r, 1.35)) * edgeFade * edgeFade;
      const alpha = Math.max(0, Math.min(255, Math.round(intensity * 255)));
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function seededRand(seedInit: number): () => number {
  let s = seedInit >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Retained empty export for backward signature compatibility (volumetric box shaders are now TSL).
export const VOLUMETRIC_BOX_VERT = '';

export type UniformedNodeMaterial<U> = MeshBasicNodeMaterial & { uniforms: U };

/**
 * Raymarched Relativistic Black Hole (Sagittarius A*):
 * Event horizon shadow, gravitationally bent upper & lower photon-ring arcs,
 * swirling Doppler-beamed golden accretion plasma, and soft relativistic halo.
 */
export function createBlackHoleMaterial(): UniformedNodeMaterial<{ uTime: { value: number } }> {
  const uTime = uniform(0.0);
  const vLocalPos = varying(positionLocal, 'vBhLocalPos');
  const vLocalCam = varying(
    modelWorldMatrixInverse.mul(vec4(cameraPosition, 1.0)).xyz,
    'vBhLocalCam'
  );

  const colorNode = Fn(() => {
    const ro = vLocalCam;
    const rd = normalize(vLocalPos.sub(vLocalCam));

    // Intersect ray with bounding sphere r = 1.0
    const b = dot(ro, rd);
    const c = dot(ro, ro).sub(1.0);
    const disc = b.mul(b).sub(c);
    If(disc.lessThan(0.0), () => {
      Discard();
    });
    const sq = sqrt(max(disc, 0.0));
    const tNear = max(float(0.0), b.negate().sub(sq));
    const tFar = b.negate().add(sq);
    If(tFar.lessThanEqual(tNear), () => {
      Discard();
    });

    const pos = ro.add(rd.mul(tNear)).toVar();
    const vel = vec3(rd).toVar();
    const rs = float(0.16);
    const dt = tFar.sub(tNear).div(68.0);

    const accum = vec3(0.0).toVar();
    const alpha = float(0.0).toVar();
    const swallowed = float(0.0).toVar();

    Loop(68, () => {
      const r2 = dot(pos, pos);
      const r = sqrt(max(r2, 1e-5));
      If(r.lessThan(rs), () => {
        swallowed.assign(1.0);
        Break();
      });
      If(r.greaterThan(1.08).and(dot(pos, vel).greaterThan(0.0)), () => {
        Break();
      });

      // Approximate Schwarzschild geodesic light bending: a ~ -1.5 * rs * |L|^2 / r^5 * pos
      const L = cross(pos, vel);
      const L2 = dot(L, L);
      const accel = pos.negate().mul(rs.mul(1.45).mul(L2).div(max(r2.mul(r2).mul(r), 1e-4)));
      vel.assign(normalize(vel.add(accel.mul(dt))));

      const nextPos = pos.add(vel.mul(dt));

      // Accretion disk crossing or volumetric sampling near equatorial plane (y = 0)
      const diskThick = float(0.028).add(r.mul(0.02));
      const inDiskY = exp(pos.y.mul(pos.y).negate().div(diskThick.mul(diskThick)));
      const inDiskR = smoothstep(rs.mul(1.42), rs.mul(1.95), r).mul(
        float(1.0).sub(smoothstep(0.3, 0.92, r))
      );
      If(inDiskY.mul(inDiskR).greaterThan(0.005), () => {
        const ang = atan(pos.z, pos.x);
        const swirl = ang.add(uTime.mul(float(1.4).div(max(r, 0.18)))).sub(r.mul(7.5));
        const rings = float(0.55).add(sin(r.mul(38.0).sub(uTime.mul(2.0))).mul(0.45));
        const turb = tslFbm2D(vec2(r.mul(9.0), swirl.mul(1.6)));
        const density = inDiskY
          .mul(inDiskR)
          .mul(float(0.45).add(turb.mul(0.85)))
          .mul(float(0.65).add(rings.mul(0.35)));

        // Relativistic Doppler beaming (approaching side hotter & brighter)
        const tangVel = normalize(vec3(pos.z.negate(), 0.0, pos.x));
        const doppler = clamp(dot(tangVel, rd.negate()), -1.0, 1.0);
        const beam = pow(max(float(1.0).add(doppler.mul(0.42)), 0.01), 2.2);

        const temp = float(1.0).sub(smoothstep(rs.mul(1.6), 0.85, r));
        const hotCol = mix(vec3(1.0, 0.34, 0.08), vec3(1.0, 0.78, 0.36), temp).toVar();
        hotCol.assign(
          mix(hotCol, vec3(1.0, 0.97, 0.9), smoothstep(0.55, 1.0, temp.add(doppler.mul(0.3))))
        );

        accum.addAssign(
          hotCol.mul(density).mul(beam).mul(dt).mul(5.8).mul(float(1.0).sub(alpha))
        );
        alpha.assign(min(1.0, alpha.add(density.mul(dt).mul(2.8))));
      });

      // Sharp photon sphere glow right outside 1.5 * rs
      const dPhoton = r.sub(rs.mul(1.52)).div(0.032);
      const photonBand = exp(dPhoton.mul(dPhoton).negate());
      accum.addAssign(
        vec3(1.0, 0.84, 0.52).mul(photonBand).mul(dt).mul(1.35).mul(float(1.0).sub(alpha))
      );

      pos.assign(nextPos);
    });

    const outAlpha = float(0.0).toVar();
    If(swallowed.greaterThan(0.5), () => {
      outAlpha.assign(1.0);
    }).Else(() => {
      outAlpha.assign(clamp(alpha.add(length(accum).mul(0.65)), 0.0, 1.0));
    });

    const col = vec3(1.0).sub(exp(accum.mul(-1.35)));
    If(outAlpha.lessThan(0.008), () => {
      Discard();
    });
    return vec4(col, outAlpha);
  })();

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
  }) as UniformedNodeMaterial<{ uTime: { value: number } }>;
  mat.colorNode = colorNode;
  mat.uniforms = {
    uTime: uTime as unknown as { value: number },
  };
  return mat;
}

/**
 * True 3D Volumetric Raymarched Planetary Nebula Shader:
 * Supports 3 physical morphologies:
 *   0 = Toroidal Ring / Barrel (M57 Ring Nebula)
 *   1 = Double Helical Ring (NGC 7293 Helix Nebula)
 *   2 = Bipolar Hourglass (M27 Dumbbell Nebula)
 */
export function createPlanetaryNebulaMaterial(
  mode: 0 | 1 | 2,
  innerHex: number,
  outerHex: number
): UniformedNodeMaterial<{
  uMode: { value: number };
  uInnerColor: { value: THREE.Color };
  uOuterColor: { value: THREE.Color };
  uTime: { value: number };
}> {
  const uMode = uniform(mode);
  const uInnerColor = uniform(new THREE.Color(innerHex));
  const uOuterColor = uniform(new THREE.Color(outerHex));
  const uTime = uniform(0.0);

  const vLocalPos = varying(positionLocal, 'vPnLocalPos');
  const vLocalCam = varying(
    modelWorldMatrixInverse.mul(vec4(cameraPosition, 1.0)).xyz,
    'vPnLocalCam'
  );

  const colorNode = Fn(() => {
    const ro = vLocalCam;
    const rd = normalize(vLocalPos.sub(vLocalCam));

    const b = dot(ro, rd);
    const c = dot(ro, ro).sub(1.0);
    const disc = b.mul(b).sub(c);
    If(disc.lessThan(0.0), () => {
      Discard();
    });
    const sq = sqrt(max(disc, 0.0));
    const tNear = max(float(0.0), b.negate().sub(sq));
    const tFar = b.negate().add(sq);
    If(tFar.lessThanEqual(tNear), () => {
      Discard();
    });

    const dt = tFar.sub(tNear).div(44.0);
    const accum = vec3(0.0).toVar();
    const totalA = float(0.0).toVar();

    Loop(44, ({ i }) => {
      const t = tNear.add(float(i).add(0.5).mul(dt));
      const p = ro.add(rd.mul(t));
      const r = length(p);
      If(r.greaterThan(0.98), () => {
        Continue();
      });

      const rho = length(p.xy);
      const z = p.z;
      const fil = tslFbm3D(p.mul(4.8).add(vec3(0.0, 0.0, uTime.mul(0.015))));
      const fine = tslFbm3D(p.mul(11.0));
      const density = float(0.0).toVar();
      const ionGrad = float(0.0).toVar();

      If(uMode.lessThan(0.5), () => {
        // M57 Ring Nebula: slightly prolate barrel torus with open poles + faint outer halo
        const ps = vec3(p.x.mul(1.05), p.y.mul(1.22), p.z.mul(0.92));
        const rs = length(ps);
        const dShell = rs.sub(0.58).div(0.145);
        const shell = exp(dShell.mul(dShell).negate());
        const polarPinch = smoothstep(0.08, 0.52, length(ps.xy));
        const innerFill = exp(rs.mul(rs).mul(-5.2)).mul(0.34);
        density.assign(
          shell
            .mul(float(0.35).add(polarPinch.mul(0.95)))
            .mul(float(0.45).add(fil.mul(0.95)))
            .add(innerFill.mul(float(0.7).add(fine.mul(0.4))))
        );
        ionGrad.assign(smoothstep(0.38, 0.72, rs.add(fil.sub(0.5).mul(0.14))));
      })
        .ElseIf(uMode.lessThan(1.5), () => {
          // NGC 7293 Helix Nebula: twin tilted interwoven rings + radial cometary knots
          const ang = atan(p.y, p.x);
          const dr1 = rho.sub(0.52).div(0.13);
          const dz1 = z.sub(sin(ang).mul(0.1)).div(0.19);
          const ring1 = exp(dr1.mul(dr1).negate()).mul(exp(dz1.mul(dz1).negate()));
          const dr2 = rho.sub(0.68).div(0.11);
          const dz2 = z.add(cos(ang).mul(0.14)).div(0.22);
          const ring2 = exp(dr2.mul(dr2).negate()).mul(exp(dz2.mul(dz2).negate()));
          const radialKnots = float(0.55).add(sin(ang.mul(26.0).add(fil.mul(6.0))).mul(0.45));
          const coreGas = exp(r.mul(r).mul(-6.5)).mul(0.42);
          density.assign(
            ring1
              .mul(1.1)
              .add(ring2.mul(0.85))
              .mul(float(0.4).add(fil.mul(radialKnots).mul(0.8)))
              .add(coreGas)
          );
          ionGrad.assign(smoothstep(0.32, 0.7, rho.add(fil.sub(0.5).mul(0.16))));
        })
        .Else(() => {
          // M27 Dumbbell Nebula: luminous bipolar hourglass + equatorial waist
          const waist = float(0.28).add(abs(z).mul(0.48));
          const dLobe = rho.sub(waist).div(0.22);
          const zLobe = z.div(0.64);
          const zLobe2 = zLobe.mul(zLobe);
          const lobe = exp(dLobe.mul(dLobe).negate()).mul(exp(zLobe2.mul(zLobe2).negate()));
          const dInner = rho.div(waist.add(0.08));
          const zInner = z.div(0.56);
          const innerLobe = exp(dInner.mul(dInner).negate())
            .mul(exp(zInner.mul(zInner).negate()))
            .mul(0.55);
          density.assign(
            lobe.mul(float(0.45).add(fil.mul(0.95))).add(innerLobe.mul(float(0.55).add(fine.mul(0.55))))
          );
          ionGrad.assign(smoothstep(0.28, 0.68, r.add(fil.sub(0.5).mul(0.22))));
        });

      density.mulAssign(float(1.0).sub(smoothstep(0.72, 0.98, r)));
      If(density.greaterThan(0.002), () => {
        const midCol = mix(uInnerColor, vec3(1.0, 0.82, 0.45), 0.45);
        const col = mix(uInnerColor, midCol, smoothstep(0.18, 0.58, ionGrad)).toVar();
        col.assign(mix(col, uOuterColor, smoothstep(0.52, 0.92, ionGrad)));
        const stepA = density.mul(dt).mul(2.4);
        accum.addAssign(col.mul(stepA).mul(float(1.0).sub(totalA.mul(0.55))));
        totalA.assign(min(1.0, totalA.add(stepA.mul(0.75))));
      });
    });

    const finalCol = vec3(1.0).sub(exp(accum.mul(-1.5)));
    const outA = clamp(max(totalA, length(finalCol).mul(0.75)), 0.0, 1.0);
    If(outA.lessThan(0.006), () => {
      Discard();
    });
    return vec4(finalCol, outA);
  })();

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  }) as UniformedNodeMaterial<{
    uMode: { value: number };
    uInnerColor: { value: THREE.Color };
    uOuterColor: { value: THREE.Color };
    uTime: { value: number };
  }>;
  mat.colorNode = colorNode;
  mat.uniforms = {
    uMode: uMode as unknown as { value: number },
    uInnerColor: uInnerColor as unknown as { value: THREE.Color },
    uOuterColor: uOuterColor as unknown as { value: THREE.Color },
    uTime: uTime as unknown as { value: number },
  };
  return mat;
}

/**
 * Volumetric 3D Diffuse Emission Nebula / Supernova Remnant core shader:
 * Combines 3D raymarched ionized gas + dark dust absorption pockets so even without
 * textures (M8 Lagoon, NGC 3372 Carina) or from extreme side angles on M42/M1/M16,
 * the nebula feels genuinely deep and 3-dimensional!
 */
export function createDiffuseNebulaVolumeMaterial(
  primaryHex: number,
  secondaryHex: number,
  coreHex: number,
  seedOffset: number,
  isSupernova: boolean
): UniformedNodeMaterial<{
  uPrimary: { value: THREE.Color };
  uSecondary: { value: THREE.Color };
  uCore: { value: THREE.Color };
  uSeed: { value: number };
  uIsSnr: { value: number };
}> {
  const uPrimary = uniform(new THREE.Color(primaryHex));
  const uSecondary = uniform(new THREE.Color(secondaryHex));
  const uCore = uniform(new THREE.Color(coreHex));
  const uSeed = uniform(seedOffset);
  const uIsSnr = uniform(isSupernova ? 1.0 : 0.0);

  const vLocalPos = varying(positionLocal, 'vDnLocalPos');
  const vLocalCam = varying(
    modelWorldMatrixInverse.mul(vec4(cameraPosition, 1.0)).xyz,
    'vDnLocalCam'
  );

  const colorNode = Fn(() => {
    const ro = vLocalCam;
    const rd = normalize(vLocalPos.sub(vLocalCam));
    const b = dot(ro, rd);
    const c = dot(ro, ro).sub(1.0);
    const disc = b.mul(b).sub(c);
    If(disc.lessThan(0.0), () => {
      Discard();
    });
    const sq = sqrt(max(disc, 0.0));
    const tNear = max(float(0.0), b.negate().sub(sq));
    const tFar = b.negate().add(sq);
    If(tFar.lessThanEqual(tNear), () => {
      Discard();
    });

    const dt = tFar.sub(tNear).div(36.0);
    const accum = vec3(0.0).toVar();
    const totalA = float(0.0).toVar();
    const seedVec = vec3(uSeed.mul(3.1), uSeed.mul(1.7), uSeed.mul(-2.3));

    Loop(36, ({ i }) => {
      const t = tNear.add(float(i).add(0.5).mul(dt));
      const p = ro.add(rd.mul(t));
      const r = length(p);
      If(r.greaterThan(0.98), () => {
        Continue();
      });

      const n1 = tslFbm3D(p.mul(3.4).add(seedVec));
      const n2 = tslFbm3D(p.mul(7.2).sub(seedVec.mul(0.5)));
      const radial = float(1.0).sub(smoothstep(0.12, 0.96, r));
      const density = float(0.0).toVar();
      const col = uPrimary.rgb.toVar();

      If(uIsSnr.greaterThan(0.5), () => {
        // Supernova remnant: filamentary web shell + blue synchrotron interior
        const filWeb = pow(max(float(1.0).sub(abs(n2.mul(2.0).sub(1.0))), 0.0), 3.0);
        const dShell = r.sub(0.58).div(0.24);
        const shell = exp(dShell.mul(dShell).negate());
        const synch = exp(r.mul(r).mul(-4.2)).mul(float(0.65).add(n1.mul(0.55)));
        density.assign(shell.mul(filWeb).mul(1.45).add(synch.mul(0.65)));
        col.assign(mix(uSecondary, uPrimary, smoothstep(0.28, 0.72, r.add(filWeb.sub(0.4).mul(0.4)))));
        col.assign(mix(col, uCore, synch.mul(0.55)));
      }).Else(() => {
        // Sculpted billowing H-II cloud with dark dust veins & hot illuminated core
        const cloud = smoothstep(0.32, 0.78, n1.mul(0.72).add(n2.mul(0.42))).mul(radial);
        const darkDust = smoothstep(0.58, 0.8, tslFbm3D(p.mul(4.5).add(seedVec).add(vec3(4.2))));
        const coreGlow = exp(r.mul(r).mul(-5.5)).mul(float(0.6).add(n2.mul(0.5)));
        density.assign(cloud.mul(float(1.0).sub(darkDust.mul(0.65))).add(coreGlow.mul(0.55)).mul(radial));
        col.assign(mix(uPrimary, uSecondary, smoothstep(0.35, 0.75, n2)));
        col.assign(mix(col, uCore, clamp(coreGlow.mul(0.9), 0.0, 1.0)));
      });

      If(density.greaterThan(0.003), () => {
        const stepA = density.mul(dt).mul(1.9);
        accum.addAssign(col.mul(stepA).mul(float(1.0).sub(totalA.mul(0.45))));
        totalA.assign(min(1.0, totalA.add(stepA.mul(0.7))));
      });
    });

    const finalCol = vec3(1.0).sub(exp(accum.mul(-1.3)));
    const outA = clamp(max(totalA, length(finalCol).mul(0.65)), 0.0, 1.0);
    If(outA.lessThan(0.005), () => {
      Discard();
    });
    return vec4(finalCol, outA.mul(0.85));
  })();

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  }) as UniformedNodeMaterial<{
    uPrimary: { value: THREE.Color };
    uSecondary: { value: THREE.Color };
    uCore: { value: THREE.Color };
    uSeed: { value: number };
    uIsSnr: { value: number };
  }>;
  mat.colorNode = colorNode;
  mat.uniforms = {
    uPrimary: uPrimary as unknown as { value: THREE.Color },
    uSecondary: uSecondary as unknown as { value: THREE.Color },
    uCore: uCore as unknown as { value: THREE.Color },
    uSeed: uSeed as unknown as { value: number },
    uIsSnr: uIsSnr as unknown as { value: number },
  };
  return mat;
}

/**
 * Multi-angle Hubble/ESO photograph slice shader: gently fades when viewed edge-on
 * so crossed 3D Hubble image slices never show sharp flat card edges!
 */
export function createNebulaPhotoSliceMaterial(
  tex: THREE.Texture,
  opacity: number
): UniformedNodeMaterial<{ uMap: { value: THREE.Texture }; uOpacity: { value: number } }> {
  const uOpacity = uniform(opacity);
  const texNode = texture(tex, uv());
  const vFacing = varying(
    abs(dot(normalize(normalWorld), normalize(cameraPosition.sub(positionWorld)))),
    'vNebSliceFacing'
  );

  const colorNode = Fn(() => {
    const sample = texNode;
    const angleFade = smoothstep(0.08, 0.45, vFacing);
    const a = sample.a.mul(uOpacity).mul(angleFade);
    If(a.lessThan(0.004), () => {
      Discard();
    });
    return vec4(sample.rgb.mul(a), a);
  })();

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }) as UniformedNodeMaterial<{ uMap: { value: THREE.Texture }; uOpacity: { value: number } }>;
  mat.colorNode = colorNode;
  mat.uniforms = {
    uMap: {
      get value() {
        return texNode.value;
      },
      set value(v: THREE.Texture) {
        texNode.value = v;
      },
    },
    uOpacity: uOpacity as unknown as { value: number },
  };
  return mat;
}

export function buildStarCloudPoints(
  count: number,
  radius: number,
  seed: number,
  mode: 'globular' | 'open' | 'trapezium' | 'double',
  primaryHex: number,
  secondaryHex: number,
  sparkTex: THREE.CanvasTexture | null
): THREE.Sprite {
  const rand = seededRand(seed);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const cWhite = new THREE.Color(0xffffff);
  const tmpC = new THREE.Color();

  for (let i = 0; i < count; i++) {
    let x = 0,
      y = 0,
      z = 0;
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const sinT = Math.sqrt(Math.max(0, 1 - u * u));

    if (mode === 'globular') {
      // King-like dense core + extended spherical halo
      const t = rand();
      const r = radius * (t < 0.45 ? Math.pow(rand(), 1.9) * 0.34 : 0.25 + Math.pow(rand(), 1.4) * 0.75);
      x = r * sinT * Math.cos(phi);
      y = r * sinT * Math.sin(phi);
      z = r * u;
    } else if (mode === 'double') {
      const side = i % 2 === 0 ? -0.34 * radius : 0.34 * radius;
      const r = radius * 0.46 * Math.pow(rand(), 1.35);
      x = side + r * sinT * Math.cos(phi);
      y = (i % 2 === 0 ? 0.05 : -0.05) * radius + r * sinT * Math.sin(phi);
      z = r * u;
    } else if (mode === 'trapezium') {
      const r = radius * (i < 6 ? 0.06 + rand() * 0.08 : Math.pow(rand(), 1.45) * 0.62);
      x = r * sinT * Math.cos(phi);
      y = r * sinT * Math.sin(phi);
      z = r * u;
    } else {
      // Open cluster (Pleiades): bright inner Seven Sisters + broader 3D cluster
      const r = radius * (i < 10 ? 0.08 + rand() * 0.32 : Math.pow(rand(), 1.15) * 0.88);
      x = r * sinT * Math.cos(phi);
      y = r * sinT * Math.sin(phi);
      z = r * u;
    }

    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;

    const mixT = rand();
    if (mixT < 0.14) {
      tmpC.copy(c2);
    } else if (mixT < 0.45) {
      tmpC.copy(cWhite);
    } else {
      tmpC.copy(c1).lerp(cWhite, rand() * 0.45);
    }
    const bright = i < 10 && (mode === 'open' || mode === 'trapezium') ? 1.0 : 0.45 + 0.55 * Math.pow(rand(), 1.4);
    col[i * 3] = tmpC.r * bright;
    col[i * 3 + 1] = tmpC.g * bright;
    col[i * 3 + 2] = tmpC.b * bright;
  }

  const maskNode = sparkTex ? texture(sparkTex, uv()).a.mul(0.95) : tslStarPsf(uv()).mul(0.95);
  const { sprite, material } = createTslBillboardCloud({
    count,
    positions: pos,
    colors: col,
    size: mode === 'globular' ? 3.2 : 4.2,
    sizeAttenuation: false,
    opacityNode: maskNode,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  material.alphaToCoverage = false;
  return sprite;
}

