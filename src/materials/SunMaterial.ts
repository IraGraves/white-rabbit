/**
 * @file SunMaterial.ts
 * @description Photorealistic SDO-grade solar photosphere TSL shader (`MeshBasicNodeMaterial`)
 * with 3D spherical boiling granulation, supergranulation, active sunspot/faculae belts,
 * physical Eddington/Claret limb darkening, chromospheric rim, and HDR solar boost.
 * Fully compatible with TextureManager `.map` hot-swapping and 7/8 cutaway geometry swaps.
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  clamp,
  dot,
  float,
  mix,
  normalView,
  normalize,
  positionLocal,
  positionViewDirection,
  pow,
  smoothstep,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { hdrSunBoostNode } from '../core/hdrPipeline';
import { tslFbm3D, tslValueNoise3D } from './tsl/commonNodes';

export interface SunCustomUniforms {
  uTime: { value: number };
  uRealTime?: { value: number };
  uCloseup?: { value: number };
}

/**
 * Creates the upgraded solar photosphere TSL NodeMaterial.
 * Links the caller's `customUniforms` object via getters/setters to live TSL uniforms so
 * per-frame updates (`customUniforms.uTime.value = ...`) require zero caller changes.
 */
export function createSunMaterial(customUniforms: SunCustomUniforms): THREE.MeshBasicMaterial {
  const uTimeNode = uniform(customUniforms.uTime.value ?? 0);
  const uRealTimeNode = uniform(customUniforms.uRealTime?.value ?? 0);
  const uCloseupNode = uniform(customUniforms.uCloseup?.value ?? 0);

  // Bind caller's mutable uniform holders directly to our TSL UniformNodes
  customUniforms.uTime = uTimeNode as unknown as { value: number };
  customUniforms.uRealTime = uRealTimeNode as unknown as { value: number };
  customUniforms.uCloseup = uCloseupNode as unknown as { value: number };

  // Fallback 1x1 warm solar texture until TextureManager streams the 4K NASA sun.jpg
  const dummyData = new Uint8Array([255, 200, 70, 255]);
  const dummyTexture = new THREE.DataTexture(dummyData, 1, 1, THREE.RGBAFormat);
  dummyTexture.colorSpace = THREE.SRGBColorSpace;
  dummyTexture.needsUpdate = true;

  const sp = normalize(positionLocal);
  const flowT = uRealTimeNode.mul(0.065).add(uTimeNode.mul(0.015));

  // Domain-warped 3D convection plasma (zero polar pinching or meridian seam)
  const warp = vec3(
    tslValueNoise3D(sp.mul(7.5).add(vec3(flowT, flowT.mul(-0.4), 0.0))).sub(0.5),
    tslValueNoise3D(sp.mul(7.5).add(vec3(0.0, flowT.mul(0.8), flowT.mul(-0.5)))).sub(0.5),
    tslValueNoise3D(sp.mul(7.5).add(vec3(flowT.mul(-0.6), 0.0, flowT.mul(0.7)))).sub(0.5)
  );

  const distortedUv = uv().add(vec2(warp.x, warp.y).mul(float(0.0045).add(uCloseupNode.mul(0.0025))));
  const sunTexNode = texture(dummyTexture, distortedUv);

  // Multi-scale 3D solar granulation
  const superGran = tslFbm3D(
    sp.mul(11.0).add(warp.mul(1.15)).add(vec3(flowT.mul(0.35), 0.0, flowT.mul(-0.25)))
  );
  const fineGran = tslFbm3D(
    sp.mul(38.0).add(warp.mul(1.8)).sub(vec3(flowT.mul(0.9), flowT.mul(0.5), 0.0))
  );
  const microCells = tslValueNoise3D(
    sp.mul(92.0).add(vec3(flowT.mul(1.8), flowT.mul(-1.2), flowT.mul(0.7)))
  );

  // Active sunspot belts (~8 deg to 30 deg solar latitude) with dark umbra & blazing faculae
  const absLat = abs(sp.y);
  const beltMask = smoothstep(0.06, 0.2, absLat).mul(float(1.0).sub(smoothstep(0.42, 0.58, absLat)));
  const activeField = tslFbm3D(sp.mul(5.2).add(vec3(0.0, 2.1, 0.0)).add(warp.mul(0.45)));
  const spotMask = smoothstep(0.7, 0.8, activeField).mul(beltMask);
  const umbraMask = smoothstep(0.75, 0.83, activeField).mul(beltMask);
  const faculaeMask = smoothstep(0.61, 0.72, activeField).mul(float(1.0).sub(spotMask)).mul(beltMask);

  // Physical Eddington/Claret solar limb darkening
  const mu = clamp(abs(dot(normalize(normalView), normalize(positionViewDirection))), 0.0, 1.0);
  const limbDark = float(0.34).add(pow(mu, 0.52).mul(0.66));

  const sampledRgb = sunTexNode.rgb;
  const texLum = dot(sampledRgb, vec3(0.299, 0.587, 0.114));
  const detailGain = mix(float(0.28), float(0.56), uCloseupNode);
  const granDelta = superGran
    .sub(0.5)
    .mul(0.42)
    .add(fineGran.sub(0.5).mul(detailGain))
    .add(microCells.sub(0.5).mul(0.18).mul(uCloseupNode));

  const baseHeat = clamp(texLum.mul(0.88).add(0.16).add(granDelta), 0.0, 1.35);
  const heatSpot = mix(baseHeat, baseHeat.mul(0.46), spotMask.mul(float(0.45).add(uCloseupNode.mul(0.4))));
  const heatUmbra = mix(heatSpot, float(0.14), umbraMask.mul(float(0.55).add(uCloseupNode.mul(0.35))));
  const heat = heatUmbra.add(
    faculaeMask.mul(float(0.18).add(uCloseupNode.mul(0.24))).mul(float(1.15).sub(mu.mul(0.55)))
  );

  // Blackbody solar photosphere ramp (linear-friendly vibrant warm palette)
  const colUmbra = vec3(0.42, 0.1, 0.02);
  const colLimb = vec3(0.95, 0.34, 0.04);
  const colGold = vec3(1.0, 0.74, 0.22);
  const colCore = vec3(1.0, 0.96, 0.82);

  const temp = clamp(heat.mul(limbDark).mul(1.12), 0.0, 1.25);
  const lowMix = mix(colUmbra, colLimb, clamp(temp.div(0.35), 0.0, 1.0));
  const midMix = mix(colLimb, colGold, clamp(temp.sub(0.35).div(0.43), 0.0, 1.0));
  const highMix = mix(colGold, colCore, clamp(temp.sub(0.78).div(0.36), 0.0, 1.0));
  const rampRgb = temp.lessThan(0.35).select(lowMix, temp.lessThan(0.78).select(midMix, highMix));

  const blendedRgb = mix(sampledRgb.mul(limbDark).mul(1.18), rampRgb, 0.68);
  const chromoRim = pow(float(1.0).sub(mu), 4.8);
  const solarRgb = blendedRgb
    .add(vec3(1.0, 0.28, 0.06).mul(chromoRim).mul(float(0.55).add(uCloseupNode.mul(0.45))))
    .mul(hdrSunBoostNode);

  const material = new MeshBasicNodeMaterial({
    color: 0xffffff,
    side: THREE.FrontSide,
  });
  material.colorNode = vec4(solarRgb, 1.0);

  // Intercept TextureManager's `material.map = loadedTexture` assignment to hot-swap `sunTexNode.value`
  let currentMap: THREE.Texture | null = dummyTexture;
  Object.defineProperty(material, 'map', {
    configurable: true,
    enumerable: true,
    get: () => currentMap,
    set: (tex: THREE.Texture | null) => {
      currentMap = tex;
      if (tex) {
        sunTexNode.value = tex;
      }
    },
  });

  return material as unknown as THREE.MeshBasicMaterial;
}
