/**
 * @file S2HeightmapMaterial.ts
 * @description WebGPU + TSL planetary S2 heightmap terrain material (`MeshBasicNodeMaterial`).
 *
 * Preserves 100% of White Rabbit's planetary realism & uniform API:
 * - Analytical S2 quadratic cube-face projection + exact Gram-Schmidt cube-edge tangent continuity
 * - 16-bit RG / 8-bit DEM vertex displacement + skirt sealing + cutaway skirt suppression
 * - Per-fragment hybrid 3x3 Scharr + half-texel DEM normals + 8-step heightmap crater self-shadowing
 * - Oren-Nayar + Lommel-Seeliger lunar regolith lighting + camera headlamp + analytical eclipse/Blood Moon
 * - Procedural 3D landing terrain & Pike/Melosh craters + multi-octave regolith micro-detail
 * - Earth oceans (Beer-Lambert + LEO waves + sun glint + Fresnel sky reflection), 12-month NASA BMNG
 *   seasonal snowpack/vegetation, parallax cloud shadows, and 500m/8K NASA Black Marble city lights!
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  asin,
  atan,
  attribute,
  cameraViewMatrix,
  clamp,
  cross,
  dot,
  exp,
  exp2,
  float,
  floor,
  Fn,
  fract,
  fwidth,
  If,
  length,
  log2,
  Loop,
  max,
  min,
  mix,
  mod,
  modelViewMatrix,
  normalize,
  pow,
  smoothstep,
  sqrt,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
  Discard,
} from 'three/tsl';
import { tslPeriodicValueNoise2D, type TslNode } from './tsl/commonNodes';
import {
  buildProceduralLandingHeight,
  buildS2FaceProjection,
  createBoolUniformSlot,
  createTextureSlot,
  getS2FallbackBlackTex,
  getS2FallbackWhiteTex,
  sampleSlotBicubicBSpline,
  tslEvalEarthWaterMask,
  tslProcGridCoord,
  tslUnpackHeight,
} from './tsl/s2TerrainNodes';

export interface S2HeightmapMaterialUniforms {
  uHeightMap: { value: THREE.Texture | null };
  uColorMap: { value: THREE.Texture | null };
  uAlbedoMap: { value: THREE.Texture | null };
  uHasAlbedo: { value: boolean };
  uMinHeight: { value: number };
  uMaxHeight: { value: number };
  uHeightMapSize: { value: number };
  uDemUvExact: { value: boolean };
  uRadii: { value: THREE.Vector3 };
  uTileParams: { value: THREE.Vector4 };
  uSunDirWorld: { value: THREE.Vector3 };
  uSunIntensity: { value: number };
  uAmbientIntensity: { value: number };
  uHeadlampIntensity: { value: number };
  uHeadlampColor: { value: THREE.Color };
  uOpacity: { value: number };
  uDisableHeightmap: { value: boolean };
  uHeightEncoding: { value: number };
  uShowNormals: { value: boolean };
  uColorByLevel: { value: boolean };
  uLevelColor: { value: THREE.Color };
  uEnablePanSharpening: { value: boolean };
  uPolarUvMode: { value: number };
  uColorUvTransform: { value: THREE.Vector2 };
  uAlbedoUvTransform: { value: THREE.Vector2 };
  uColorMapSize: { value: number };
  uAlbedoMapSize: { value: number };
  uColorSmoothness: { value: number };
  uRoughness: { value: number };
  uRegolithFactor: { value: number };
  uReliefStrength: { value: number };
  uNormalSharpness: { value: number };
  uMicroBumpStrength: { value: number };
  uSelfShadowStrength: { value: number };
  uDetailMap: { value: THREE.Texture | null };
  uHasDetailMap: { value: boolean };
  uDetailStrength: { value: number };
  uSourceUvRect: { value: THREE.Vector4 };
  uProceduralStrength: { value: number };
  uSurfaceMode: { value: number };
  uTime: { value: number };
  uNightLightsMap: { value: THREE.Texture | null };
  uHasNightLights: { value: boolean };
  uHasPerTileNightLights: { value: boolean };
  uNightLightsIntensity: { value: number };
  uCloudMap: { value: THREE.Texture | null };
  uHasCloudMap: { value: boolean };
  uLiveCloudMap: { value: THREE.Texture | null };
  uUseLiveClouds: { value: boolean };
  uCloudDrift: { value: number };
  uCloudShadowStrength: { value: number };
  uSeasonsMap: { value: THREE.Texture | null };
  uHasSeasonsMap: { value: boolean };
  uSeasonMonth: { value: number };
  uEclipseOccluder: { value: THREE.Vector4 };
  uEclipseSunDirLocal: { value: THREE.Vector3 };
  uEclipseParams: { value: THREE.Vector3 };
  uCutawayEnabled: { value: number };
}

export interface S2HeightmapMaterialOptions {
  landingDetail?: boolean;
}

const PI = Math.PI;

export class S2HeightmapMaterial extends MeshBasicNodeMaterial {
  public uniforms: S2HeightmapMaterialUniforms;

  constructor(
    params: Partial<S2HeightmapMaterialUniforms> = {},
    options: S2HeightmapMaterialOptions = {}
  ) {
    super({
      side: THREE.FrontSide,
      transparent: false,
      depthWrite: true,
      depthTest: true,
    });

    const whiteTex = getS2FallbackWhiteTex();
    const blackTex = getS2FallbackBlackTex();

    // Hot-swappable multi-tap texture slots
    const heightSlot = createTextureSlot(params.uHeightMap?.value, blackTex);
    const colorSlot = createTextureSlot(params.uColorMap?.value, whiteTex);
    const albedoSlot = createTextureSlot(params.uAlbedoMap?.value, whiteTex);
    const detailSlot = createTextureSlot(params.uDetailMap?.value, whiteTex);
    const nightLightsSlot = createTextureSlot(params.uNightLightsMap?.value, blackTex);
    const cloudSlot = createTextureSlot(params.uCloudMap?.value, blackTex);
    const liveCloudSlot = createTextureSlot(params.uLiveCloudMap?.value, blackTex);
    const seasonsSlot = createTextureSlot(params.uSeasonsMap?.value, whiteTex);

    // Boolean uniform shims
    const bHasAlbedo = createBoolUniformSlot(params.uHasAlbedo?.value ?? false);
    const bDemUvExact = createBoolUniformSlot(params.uDemUvExact?.value ?? true);
    const bDisableHeightmap = createBoolUniformSlot(params.uDisableHeightmap?.value ?? false);
    const bShowNormals = createBoolUniformSlot(params.uShowNormals?.value ?? false);
    const bColorByLevel = createBoolUniformSlot(params.uColorByLevel?.value ?? false);
    const bEnablePanSharpening = createBoolUniformSlot(params.uEnablePanSharpening?.value ?? true);
    const bHasDetailMap = createBoolUniformSlot(params.uHasDetailMap?.value ?? false);
    const bHasNightLights = createBoolUniformSlot(params.uHasNightLights?.value ?? false);
    const bHasPerTileNightLights = createBoolUniformSlot(params.uHasPerTileNightLights?.value ?? false);
    const bHasCloudMap = createBoolUniformSlot(params.uHasCloudMap?.value ?? false);
    const bUseLiveClouds = createBoolUniformSlot(params.uUseLiveClouds?.value ?? false);
    const bHasSeasonsMap = createBoolUniformSlot(params.uHasSeasonsMap?.value ?? false);

    // Numeric / Vector / Color TSL uniforms
    const uMinHeight = uniform(params.uMinHeight?.value ?? 0);
    const uMaxHeight = uniform(params.uMaxHeight?.value ?? 0);
    const uHeightMapSize = uniform(params.uHeightMapSize?.value ?? 259.0);
    const uRadii = uniform(params.uRadii?.value ? params.uRadii.value.clone() : new THREE.Vector3(1737400, 1737400, 1737400));
    const uTileParams = uniform(params.uTileParams?.value ? params.uTileParams.value.clone() : new THREE.Vector4(0, 0, 0, 0));
    const uSunDirWorld = uniform(
      params.uSunDirWorld?.value ? params.uSunDirWorld.value.clone() : new THREE.Vector3(1, 1, 1).normalize()
    );
    const uSunIntensity = uniform(params.uSunIntensity?.value ?? 2.2);
    const uAmbientIntensity = uniform(params.uAmbientIntensity?.value ?? 0.008);
    const uHeadlampIntensity = uniform(params.uHeadlampIntensity?.value ?? 0.0);
    const uHeadlampColor = uniform(
      params.uHeadlampColor?.value ? params.uHeadlampColor.value.clone() : new THREE.Color(0xf4f8ff)
    );
    const uOpacity = uniform(params.uOpacity?.value ?? 1.0);
    const uHeightEncoding = uniform(params.uHeightEncoding?.value ?? 0);
    const uLevelColor = uniform(
      params.uLevelColor?.value ? params.uLevelColor.value.clone() : new THREE.Color(1, 1, 1)
    );
    const uPolarUvMode = uniform(params.uPolarUvMode?.value ?? 0);
    const uColorUvTransform = uniform(
      params.uColorUvTransform?.value ? params.uColorUvTransform.value.clone() : new THREE.Vector2(1.0, 0.0)
    );
    const uAlbedoUvTransform = uniform(
      params.uAlbedoUvTransform?.value ? params.uAlbedoUvTransform.value.clone() : new THREE.Vector2(1.0, 0.0)
    );
    const uColorMapSize = uniform(params.uColorMapSize?.value ?? 256.0);
    const uAlbedoMapSize = uniform(params.uAlbedoMapSize?.value ?? 1024.0);
    const uColorSmoothness = uniform(params.uColorSmoothness?.value ?? 2.0);
    const uRoughness = uniform(params.uRoughness?.value ?? 0.95);
    const uRegolithFactor = uniform(params.uRegolithFactor?.value ?? 0.35);
    const uReliefStrength = uniform(params.uReliefStrength?.value ?? 1.0);
    const uNormalSharpness = uniform(params.uNormalSharpness?.value ?? 0.88);
    const uMicroBumpStrength = uniform(params.uMicroBumpStrength?.value ?? 0.34);
    const uSelfShadowStrength = uniform(params.uSelfShadowStrength?.value ?? 0.85);
    const uDetailStrength = uniform(params.uDetailStrength?.value ?? 0.75);
    const uSourceUvRect = uniform(
      params.uSourceUvRect?.value ? params.uSourceUvRect.value.clone() : new THREE.Vector4(0.0, 0.0, 1.0, 0.0)
    );
    const uProceduralStrength = uniform(params.uProceduralStrength?.value ?? 1.0);
    const uSurfaceMode = uniform(params.uSurfaceMode?.value ?? 0);
    const uTime = uniform(params.uTime?.value ?? 0.0);
    const uNightLightsIntensity = uniform(params.uNightLightsIntensity?.value ?? 1.0);
    const uCloudDrift = uniform(params.uCloudDrift?.value ?? 0.0);
    const uCloudShadowStrength = uniform(params.uCloudShadowStrength?.value ?? 0.88);
    const uSeasonMonth = uniform(params.uSeasonMonth?.value ?? 6.0);
    const uEclipseOccluder = uniform(
      params.uEclipseOccluder?.value ? params.uEclipseOccluder.value.clone() : new THREE.Vector4(0, 0, 0, 0)
    );
    const uEclipseSunDirLocal = uniform(
      params.uEclipseSunDirLocal?.value ? params.uEclipseSunDirLocal.value.clone() : new THREE.Vector3(1, 0, 0)
    );
    const uEclipseParams = uniform(
      params.uEclipseParams?.value ? params.uEclipseParams.value.clone() : new THREE.Vector3(0.00465, 0.0, 0.0)
    );
    const uCutawayEnabled = uniform(params.uCutawayEnabled?.value ?? 0.0);

    // Expose 100% compatible `.uniforms` dictionary for S2Tileset / S2Tile / S2BodyGlobe
    this.uniforms = {
      uHeightMap: heightSlot.uniform,
      uColorMap: colorSlot.uniform,
      uAlbedoMap: albedoSlot.uniform,
      uHasAlbedo: bHasAlbedo.uniform,
      uMinHeight: uMinHeight as unknown as { value: number },
      uMaxHeight: uMaxHeight as unknown as { value: number },
      uHeightMapSize: uHeightMapSize as unknown as { value: number },
      uDemUvExact: bDemUvExact.uniform,
      uRadii: uRadii as unknown as { value: THREE.Vector3 },
      uTileParams: uTileParams as unknown as { value: THREE.Vector4 },
      uSunDirWorld: uSunDirWorld as unknown as { value: THREE.Vector3 },
      uSunIntensity: uSunIntensity as unknown as { value: number },
      uAmbientIntensity: uAmbientIntensity as unknown as { value: number },
      uHeadlampIntensity: uHeadlampIntensity as unknown as { value: number },
      uHeadlampColor: uHeadlampColor as unknown as { value: THREE.Color },
      uOpacity: uOpacity as unknown as { value: number },
      uDisableHeightmap: bDisableHeightmap.uniform,
      uHeightEncoding: uHeightEncoding as unknown as { value: number },
      uShowNormals: bShowNormals.uniform,
      uColorByLevel: bColorByLevel.uniform,
      uLevelColor: uLevelColor as unknown as { value: THREE.Color },
      uEnablePanSharpening: bEnablePanSharpening.uniform,
      uPolarUvMode: uPolarUvMode as unknown as { value: number },
      uColorUvTransform: uColorUvTransform as unknown as { value: THREE.Vector2 },
      uAlbedoUvTransform: uAlbedoUvTransform as unknown as { value: THREE.Vector2 },
      uColorMapSize: uColorMapSize as unknown as { value: number },
      uAlbedoMapSize: uAlbedoMapSize as unknown as { value: number },
      uColorSmoothness: uColorSmoothness as unknown as { value: number },
      uRoughness: uRoughness as unknown as { value: number },
      uRegolithFactor: uRegolithFactor as unknown as { value: number },
      uReliefStrength: uReliefStrength as unknown as { value: number },
      uNormalSharpness: uNormalSharpness as unknown as { value: number },
      uMicroBumpStrength: uMicroBumpStrength as unknown as { value: number },
      uSelfShadowStrength: uSelfShadowStrength as unknown as { value: number },
      uDetailMap: detailSlot.uniform,
      uHasDetailMap: bHasDetailMap.uniform,
      uDetailStrength: uDetailStrength as unknown as { value: number },
      uSourceUvRect: uSourceUvRect as unknown as { value: THREE.Vector4 },
      uProceduralStrength: uProceduralStrength as unknown as { value: number },
      uSurfaceMode: uSurfaceMode as unknown as { value: number },
      uTime: uTime as unknown as { value: number },
      uNightLightsMap: nightLightsSlot.uniform,
      uHasNightLights: bHasNightLights.uniform,
      uHasPerTileNightLights: bHasPerTileNightLights.uniform,
      uNightLightsIntensity: uNightLightsIntensity as unknown as { value: number },
      uCloudMap: cloudSlot.uniform,
      uHasCloudMap: bHasCloudMap.uniform,
      uLiveCloudMap: liveCloudSlot.uniform,
      uUseLiveClouds: bUseLiveClouds.uniform,
      uCloudDrift: uCloudDrift as unknown as { value: number },
      uCloudShadowStrength: uCloudShadowStrength as unknown as { value: number },
      uSeasonsMap: seasonsSlot.uniform,
      uHasSeasonsMap: bHasSeasonsMap.uniform,
      uSeasonMonth: uSeasonMonth as unknown as { value: number },
      uEclipseOccluder: uEclipseOccluder as unknown as { value: THREE.Vector4 },
      uEclipseSunDirLocal: uEclipseSunDirLocal as unknown as { value: THREE.Vector3 },
      uEclipseParams: uEclipseParams as unknown as { value: THREE.Vector3 },
      uCutawayEnabled: uCutawayEnabled as unknown as { value: number },
    };

    const isEarthOcean = (params.uSurfaceMode?.value ?? 0) === 1;
    const landingDetail = options.landingDetail ?? true;
    const includeProcCraters = landingDetail && (params.uSurfaceMode?.value ?? 0) === 0;
    const useLunarAlbedo = Boolean(params.uHasAlbedo?.value) && !isEarthOcean;

    // ==================== VERTEX STAGE ====================
    const vUvIn = uv();
    const aSkirt = attribute('aSkirt', 'float');
    const face = uTileParams.x;
    const zoom = uTileParams.y;
    const tx = uTileParams.z;
    const ty = uTileParams.w;

    const tileUVSize = float(1.0).div(exp2(zoom));
    const hRange = uMaxHeight.sub(uMinHeight);
    const hDim = max(uHeightMapSize, 4.0);
    const hSpan = max(hDim.sub(3.0), 1.0);
    const realSourceZoom = uSourceUvRect.w;
    const isIntPaddedDem = bDemUvExact.node.lessThan(0.5).and(realSourceZoom.lessThanEqual(6.5));
    const hInner = isIntPaddedDem.select(hSpan.mul(hDim.div(hDim.add(1.0))), hSpan);

    const uFace = tx.mul(tileUVSize).add(vUvIn.x.mul(tileUVSize));
    const vFace = ty.mul(tileUVSize).add(vUvIn.y.mul(tileUVSize));
    const { spherePos, dsDu, dsDv } = buildS2FaceProjection(face, uFace, vFace);

    const srcUvV = uSourceUvRect.xy.add(vUvIn.mul(uSourceUvRect.z));
    const flipSrcUvV = vec2(srcUvV.x, float(1.0).sub(srcUvV.y));
    const hUvV = isIntPaddedDem.select(
      flipSrcUvV.mul(hDim.sub(4.0)).add(2.5).div(hDim),
      flipSrcUvV.mul(hSpan).add(1.5).div(hDim)
    );

    const hVert = Fn(() => {
      const hNormRaw = bDisableHeightmap.node
        .greaterThan(0.5)
        .select(float(0.0), tslUnpackHeight(heightSlot.sample(hUvV, float(0.0)), uHeightEncoding));
      const h = uMinHeight.add(hNormRaw.mul(hRange)).toVar();
      If(bDisableHeightmap.node.greaterThan(0.5), () => {
        h.assign(0.0);
      });

      const wScale = max(length(modelViewMatrix.mul(vec4(1.0, 0.0, 0.0, 0.0)).xyz), 1e-12);
      const bViewPos = modelViewMatrix.mul(vec4(spherePos.mul(uRadii.add(h)), 1.0));
      const bLocalDist = length(bViewPos.xyz).div(wScale);
      const rAvgL = uRadii.x.add(uRadii.y).add(uRadii.z).div(3.0);
      const radScale = max(rAvgL.div(1737400.0), 1e-4);

      const wm = float(0.0).toVar();
      if (isEarthOcean) {
        If(bDisableHeightmap.node.lessThan(0.5), () => {
          const colorUvV = flipSrcUvV.mul(uColorUvTransform.x).add(uColorUvTransform.y);
          const cV = colorSlot.sample(colorUvV, float(0.0)).rgb;
          wm.assign(tslEvalEarthWaterMask(cV, h));
          h.assign(mix(h, max(h, 0.0), wm));
        });
      }

      if (landingDetail) {
        const procMaxDistV = realSourceZoom.greaterThan(6.5).select(float(55000.0), float(115000.0));
        If(
          bDisableHeightmap.node
            .lessThan(0.5)
            .and(uProceduralStrength.greaterThan(0.001))
            .and(bLocalDist.lessThan(radScale.mul(procMaxDistV)))
            .and(wm.lessThan(0.99)),
          () => {
            const procRoiGate = bHasAlbedo.node
              .greaterThan(0.5)
              .and(realSourceZoom.greaterThan(6.5))
              .select(
                albedoSlot.sample(flipSrcUvV.mul(uAlbedoUvTransform.x).add(uAlbedoUvTransform.y), float(0.0)).a,
                float(0.0)
              );
            const effSrcZoom = mix(realSourceZoom, float(6.0), procRoiGate);
            const craterWeightV = uSurfaceMode
              .lessThan(0.5)
              .select(bHasAlbedo.node.greaterThan(0.5).select(float(1.0), float(0.52)), float(0.0));
            h.addAssign(
              buildProceduralLandingHeight(
                includeProcCraters,
                zoom,
                tx,
                ty,
                vUvIn.x,
                vUvIn.y,
                bLocalDist,
                uProceduralStrength,
                effSrcZoom,
                radScale,
                craterWeightV
              ).mul(float(1.0).sub(wm))
            );
          }
        );
      }
      return h;
    })();

    const worldScale = max(length(modelViewMatrix.mul(vec4(1.0, 0.0, 0.0, 0.0)).xyz), 1e-12);
    const rAvg = uRadii.x.add(uRadii.y).add(uRadii.z).div(3.0);
    const radiusScale = max(rAvg.div(1737400.0), 1e-4);

    // Skirt drop + cutaway skirt suppression so cutaway walls never Z-fight
    const cutawaySkirtMask = uCutawayEnabled
      .greaterThan(0.5)
      .and(spherePos.x.greaterThan(-0.002))
      .and(spherePos.y.greaterThan(-0.002))
      .and(spherePos.z.greaterThan(-0.002))
      .select(float(0.0), float(1.0));
    const skirtDrop = aSkirt.mul(cutawaySkirtMask).mul(max(tileUVSize.mul(rAvg).mul(0.012), radiusScale.mul(8.0)));
    const displacedLocalPos = spherePos.mul(uRadii.add(hVert).sub(skirtDrop));
    this.positionNode = displacedLocalPos;

    // Explicit varyings computed in vertex stage
    const mvCol0 = normalize(modelViewMatrix.mul(vec4(1.0, 0.0, 0.0, 0.0)).xyz);
    const mvCol1 = normalize(modelViewMatrix.mul(vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    const mvCol2 = normalize(modelViewMatrix.mul(vec4(0.0, 0.0, 1.0, 0.0)).xyz);
    const mvRotMul = (v: TslNode) => mvCol0.mul(v.x).add(mvCol1.mul(v.y)).add(mvCol2.mul(v.z));

    const uStep = tileUVSize.div(hInner);
    const rEff = uRadii.add(hVert);
    const vViewPos = modelViewMatrix.mul(vec4(displacedLocalPos, 1.0));

    const vUv = varying(vec2(vUvIn));
    const vFaceUv = varying(vec2(uFace, vFace));
    const vSpherePos = varying(vec3(spherePos));
    const vLocalSurfacePos = varying(vec3(spherePos.mul(rEff)));
    const vSkirt = varying(float(aSkirt));
    const vViewPosition = varying(vec3(vViewPos.xyz.negate()));
    const vLocalDist = varying(float(length(vViewPos.xyz).div(worldScale)));
    const vTangentU = varying(vec3(mvRotMul(dsDu.mul(uStep).mul(rEff))));
    const vTangentV = varying(vec3(mvRotMul(dsDv.mul(uStep).mul(rEff))));
    const vRadialDir = varying(vec3(mvRotMul(spherePos)));
    const vViewSunDir = varying(vec3(cameraViewMatrix.mul(vec4(uSunDirWorld, 0.0)).xyz));

    // ==================== FRAGMENT STAGE ====================
    this.colorNode = Fn(() => {
      const srcUv = uSourceUvRect.xy.add(vUv.mul(uSourceUvRect.z));
      const texUv = vec2(srcUv.x, float(1.0).sub(srcUv.y));
      const detailUv = vec2(vUv.x, float(1.0).sub(vUv.y));

      const albedoUv = texUv.mul(uAlbedoUvTransform.x).add(uAlbedoUvTransform.y);
      const albedoSample = bHasAlbedo.node.greaterThan(0.5).select(albedoSlot.sample(albedoUv), vec4(1.0));

      // 1. PER-FRAGMENT HYBRID DEM NORMALS (3x3 Scharr + Half-Texel Unsharp + S2 Cube-Edge Gram-Schmidt)
      const fHDim = max(uHeightMapSize, 4.0);
      const fHSpan = max(fHDim.sub(3.0), 1.0);
      const fRealSourceZoom = uSourceUvRect.w;
      const fIsIntPaddedDem = bDemUvExact.node.lessThan(0.5).and(fRealSourceZoom.lessThanEqual(6.5));
      const fHInner = fIsIntPaddedDem.select(fHSpan.mul(fHDim.div(fHDim.add(1.0))), fHSpan);
      const fHUv = fIsIntPaddedDem.select(
        texUv.mul(fHDim.sub(4.0)).add(2.5).div(fHDim),
        texUv.mul(fHSpan).add(1.5).div(fHDim)
      );
      const fTs = float(1.0).div(fHDim);
      const fHRange = uMaxHeight.sub(uMinHeight);

      const normal = normalize(cross(vTangentU, vTangentV)).toVar();
      const fBaseHeightMeters = float(0.0).toVar();
      const fCurvContrast = float(1.0).toVar();

      If(bDisableHeightmap.node.lessThan(0.5), () => {
        const hCenterNorm = tslUnpackHeight(heightSlot.sample(fHUv), uHeightEncoding);
        fBaseHeightMeters.assign(uMinHeight.add(hCenterNorm.mul(fHRange)));

        const h_mu_pv = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(fTs.negate(), fTs.negate()))), uHeightEncoding);
        const h_0_pv = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(0.0, fTs.negate()))), uHeightEncoding);
        const h_pu_pv = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(fTs, fTs.negate()))), uHeightEncoding);
        const h_mu_0 = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(fTs.negate(), 0.0))), uHeightEncoding);
        const h_pu_0 = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(fTs, 0.0))), uHeightEncoding);
        const h_mu_mv = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(fTs.negate(), fTs))), uHeightEncoding);
        const h_0_mv = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(0.0, fTs))), uHeightEncoding);
        const h_pu_mv = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(fTs, fTs))), uHeightEncoding);

        const duScharr = h_pu_mv
          .mul(3.0)
          .add(h_pu_0.mul(10.0))
          .add(h_pu_pv.mul(3.0))
          .sub(h_mu_mv.mul(3.0).add(h_mu_0.mul(10.0)).add(h_mu_pv.mul(3.0)))
          .mul(fHRange.div(32.0))
          .mul(uSourceUvRect.z);
        const dvScharr = h_mu_pv
          .mul(3.0)
          .add(h_0_pv.mul(10.0))
          .add(h_pu_pv.mul(3.0))
          .sub(h_mu_mv.mul(3.0).add(h_0_mv.mul(10.0)).add(h_pu_mv.mul(3.0)))
          .mul(fHRange.div(32.0))
          .mul(uSourceUvRect.z);

        const du = duScharr.toVar();
        const dv = dvScharr.toVar();
        const srcTileUvSizeF = float(1.0).div(exp2(fRealSourceZoom));
        const faceTexelUvF = srcTileUvSizeF.div(fHInner);
        const faceEdgeC = min(min(vFaceUv.x, float(1.0).sub(vFaceUv.x)), min(vFaceUv.y, float(1.0).sub(vFaceUv.y)));
        const curvEdgeAtten = smoothstep(0.0, faceTexelUvF.mul(2.0), faceEdgeC);

        If(uNormalSharpness.greaterThan(0.001), () => {
          const hs = fTs.mul(0.5);
          const h_pu_h = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(hs, 0.0))), uHeightEncoding);
          const h_mu_h = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(hs.negate(), 0.0))), uHeightEncoding);
          const h_pv_h = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(0.0, hs.negate()))), uHeightEncoding);
          const h_mv_h = tslUnpackHeight(heightSlot.sample(fHUv.add(vec2(0.0, hs))), uHeightEncoding);
          const duHalf = h_pu_h.sub(h_mu_h).mul(fHRange).mul(uSourceUvRect.z);
          const dvHalf = h_pv_h.sub(h_mv_h).mul(fHRange).mul(uSourceUvRect.z);
          const sharp = clamp(uNormalSharpness, 0.0, 1.0);
          const unsharp = sharp.mul(0.52).mul(curvEdgeAtten);
          du.assign(mix(duScharr, duHalf, sharp).add(duHalf.sub(duScharr).mul(unsharp)));
          dv.assign(mix(dvScharr, dvHalf, sharp).add(dvHalf.sub(dvScharr).mul(unsharp)));
        });

        // Gram-Schmidt S2 Cube-Face Boundary Continuity
        const wFaceU = clamp(float(1.0).sub(min(vFaceUv.x, float(1.0).sub(vFaceUv.x)).div(faceTexelUvF)), 0.0, 1.0);
        const wFaceV = clamp(float(1.0).sub(min(vFaceUv.y, float(1.0).sub(vFaceUv.y)).div(faceTexelUvF)), 0.0, 1.0);
        const uu = max(dot(vTangentU, vTangentU), 1e-12);
        const vv = max(dot(vTangentV, vTangentV), 1e-12);
        const tanVPerp = vTangentV.sub(vTangentU.mul(dot(vTangentV, vTangentU).div(uu)));
        const tanUPerp = vTangentU.sub(vTangentV.mul(dot(vTangentU, vTangentV).div(vv)));
        const effTanU = mix(vTangentU, tanUPerp, wFaceU);
        const effTanV = mix(vTangentV, tanVPerp, wFaceV);

        if (landingDetail) {
          const fragRadiusScale = max(uRadii.x.add(uRadii.y).add(uRadii.z).div(3.0).div(1737400.0), 1e-4);
          // Z7 worlds (like Mars 200m DEM) have zero octave-13 contribution; skip 3x procedural loops above ~107 km!
          const procMaxDistF = fRealSourceZoom.greaterThan(6.5).select(float(55000.0), float(115000.0));
          If(uProceduralStrength.greaterThan(0.001).and(vLocalDist.lessThan(fragRadiusScale.mul(procMaxDistF))), () => {
            const radialLen = max(length(vRadialDir), 1e-12);
            const texelMetersU = max(length(vTangentU).div(radialLen), fragRadiusScale.mul(0.01));
            const texelMetersV = max(length(vTangentV).div(radialLen), fragRadiusScale.mul(0.01));
            const stepMeters = clamp(vLocalDist.mul(0.0005), fragRadiusScale.mul(0.35), fragRadiusScale.mul(16.0));
            const stepTexU = stepMeters.div(texelMetersU);
            const stepTexV = stepMeters.div(texelMetersV);
            const epsU = stepTexU.div(fHInner);
            const epsV = stepTexV.div(fHInner);

            const procRoiGateF = bHasAlbedo.node
              .greaterThan(0.5)
              .and(fRealSourceZoom.greaterThan(6.5))
              .select(albedoSample.a, float(0.0));
            const effSrcZoomF = mix(fRealSourceZoom, float(6.0), procRoiGateF);
            const craterWeightF = uSurfaceMode
              .lessThan(0.5)
              .select(bHasAlbedo.node.greaterThan(0.5).select(float(1.0), float(0.52)), float(0.0));
            If(effSrcZoomF.lessThan(11.5).or(vLocalDist.lessThan(fragRadiusScale.mul(2200.0))), () => {
              const hp0 = buildProceduralLandingHeight(
                includeProcCraters,
                uTileParams.y,
                uTileParams.z,
                uTileParams.w,
                vUv.x,
                vUv.y,
                vLocalDist,
                uProceduralStrength,
                effSrcZoomF,
                fragRadiusScale,
                craterWeightF
              );
              const hpU = buildProceduralLandingHeight(
                includeProcCraters,
                uTileParams.y,
                uTileParams.z,
                uTileParams.w,
                vUv.x.add(epsU),
                vUv.y,
                vLocalDist,
                uProceduralStrength,
                effSrcZoomF,
                fragRadiusScale,
                craterWeightF
              );
              const hpV = buildProceduralLandingHeight(
                includeProcCraters,
                uTileParams.y,
                uTileParams.z,
                uTileParams.w,
                vUv.x,
                vUv.y.add(epsV),
                vLocalDist,
                uProceduralStrength,
                effSrcZoomF,
                fragRadiusScale,
                craterWeightF
              );
              du.addAssign(hpU.sub(hp0).div(stepTexU));
              dv.addAssign(hpV.sub(hp0).div(stepTexV));
            });
          });
        }

        const dPu = effTanU.add(vRadialDir.mul(du.mul(uReliefStrength)));
        const dPv = effTanV.add(vRadialDir.mul(dv.mul(uReliefStrength)));
        normal.assign(normalize(cross(dPu, dPv)));

        const radialLenC = max(length(vRadialDir), 1e-12);
        const srcTexelMeters = max(
          length(vTangentU).add(length(vTangentV)).mul(0.5).div(radialLenC.mul(max(uSourceUvRect.z, 1e-4))),
          1.0
        );
        const laplacianM = hCenterNorm.sub(h_pu_0.add(h_mu_0).add(h_0_pv).add(h_0_mv).mul(0.25)).mul(fHRange);
        const curvNorm = clamp(laplacianM.div(max(srcTexelMeters.mul(0.2), 1.5)), -1.0, 1.0);
        fCurvContrast.assign(float(1.0).add(curvNorm.mul(0.22).mul(curvEdgeAtten)));
      });

      // 2. COLOR & WATER MASK
      const W = vec3(0.2126, 0.7152, 0.0722);
      const colorUv = texUv.mul(uColorUvTransform.x).add(uColorUvTransform.y);
      const zoomOversample = float(1.0).div(max(uSourceUvRect.z, 1e-4));

      const waterMask = float(0.0).toVar();
      if (isEarthOcean) {
        const texSz = max(uColorMapSize, 64.0);
        const step4 = float(4.0).div(texSz);
        const bc4 = colorUv.mul(texSz).div(4.0).sub(0.5);
        const i4 = floor(bc4);
        const f4 = fract(bc4);
        const s4 = f4.mul(f4).mul(vec2(3.0).sub(f4.mul(2.0)));
        const uv00 = i4.add(0.5).mul(step4);

        const b00 = tslEvalEarthWaterMask(colorSlot.sample(uv00).rgb, fBaseHeightMeters);
        const b10 = tslEvalEarthWaterMask(colorSlot.sample(uv00.add(vec2(step4, 0.0))).rgb, fBaseHeightMeters);
        const b01 = tslEvalEarthWaterMask(colorSlot.sample(uv00.add(vec2(0.0, step4))).rgb, fBaseHeightMeters);
        const b11 = tslEvalEarthWaterMask(colorSlot.sample(uv00.add(vec2(step4, step4))).rgb, fBaseHeightMeters);
        const maskBlock = mix(mix(b00, b10, s4.x), mix(b01, b11, s4.x), s4.y);

        const linRgbCenter = colorSlot.sample(colorUv).rgb;
        const maskFine = tslEvalEarthWaterMask(linRgbCenter, fBaseHeightMeters);
        const coarseWeight = smoothstep(1.1, 4.0, zoomOversample);
        const maskAvg = mix(maskFine, maskBlock, coarseWeight);

        const lum1x1 = dot(linRgbCenter, W);
        const lumWater = smoothstep(0.062, 0.014, lum1x1);
        const nearCoastSea = smoothstep(0.02, 0.25, max(maskBlock, maskFine)).mul(smoothstep(35.0, 2.0, fBaseHeightMeters));
        const inCoastBand = smoothstep(0.02, 0.35, maskAvg).mul(float(1.0).sub(smoothstep(0.65, 0.98, maskAvg)));
        const combinedMask = max(mix(maskAvg, lumWater, inCoastBand.mul(0.62).mul(coarseWeight)), lumWater.mul(nearCoastSea));
        waterMask.assign(smoothstep(0.2, 0.72, combinedMask));
      }

      // Color sampling (bilinear -> C2 cubic B-spline smooth)
      const isLunarAlbedo = bHasAlbedo.node.greaterThan(0.5).and(uSurfaceMode.lessThan(0.5));
      const effSmooth = isLunarAlbedo.select(uColorSmoothness, min(uColorSmoothness.mul(0.25), 0.75));
      const rawColor = colorSlot.sample(colorUv);
      const finalColor = rawColor.rgb.toVar();
      If(effSmooth.greaterThan(0.001), () => {
        const cubicCol = sampleSlotBicubicBSpline(colorSlot, colorUv, max(uColorMapSize, 64.0)).rgb;
        finalColor.assign(mix(rawColor.rgb, cubicCol, min(effSmooth, 1.0)));
      });

      if (isEarthOcean) {
        If(waterMask.greaterThan(0.001), () => {
          const shoreRim = smoothstep(0.02, 0.4, waterMask).mul(float(1.0).sub(smoothstep(0.4, 0.85, waterMask)));
          finalColor.mulAssign(float(1.0).add(shoreRim.mul(0.85)));
        });
      }

      if (useLunarAlbedo) {
        If(bEnablePanSharpening.node.greaterThan(0.5), () => {
          const lumC = dot(finalColor, W);
          const lumA = dot(albedoSample.rgb, W);
          const closeBlend = float(1.0).sub(smoothstep(5000.0, 45000.0, vLocalDist));
          finalColor.assign(mix(finalColor, vec3(lumC), closeBlend.mul(0.45)));
          const detailedLuma = pow(max(lumA, 0.0), 0.55);
          const ratio = clamp(mix(float(1.0), detailedLuma.div(max(lumC, 0.002)), mix(float(0.65), float(0.85), closeBlend)), 0.5, 2.2);
          finalColor.mulAssign(ratio);
        });
        If(uMicroBumpStrength.greaterThan(0.001), () => {
          const aStep = float(0.65).div(max(uAlbedoMapSize, 64.0));
          const aPu = dot(albedoSlot.sample(albedoUv.add(vec2(aStep, 0.0))).rgb, W);
          const aMu = dot(albedoSlot.sample(albedoUv.add(vec2(aStep.negate(), 0.0))).rgb, W);
          const aPv = dot(albedoSlot.sample(albedoUv.add(vec2(0.0, aStep.negate()))).rgb, W);
          const aMv = dot(albedoSlot.sample(albedoUv.add(vec2(0.0, aStep))).rgb, W);
          const srcTileUvSizeA = float(1.0).div(exp2(fRealSourceZoom));
          const faceTexelUvA = srcTileUvSizeA.div(max(uAlbedoMapSize.sub(8.0), 64.0));
          const faceEdgeMin = min(min(vFaceUv.x, float(1.0).sub(vFaceUv.x)), min(vFaceUv.y, float(1.0).sub(vFaceUv.y)));
          const tileEdgeMinA = min(min(srcUv.x, float(1.0).sub(srcUv.x)), min(srcUv.y, float(1.0).sub(srcUv.y)));
          const edgeAtten = smoothstep(0.0, faceTexelUvA.mul(2.0), faceEdgeMin).mul(
            smoothstep(0.0, float(1.5).div(max(uAlbedoMapSize, 64.0)), tileEdgeMinA)
          );
          const dAu = aPu.sub(aMu).mul(uMicroBumpStrength).mul(edgeAtten);
          const dAv = aPv.sub(aMv).mul(uMicroBumpStrength).mul(edgeAtten);
          normal.assign(normalize(normal.sub(normalize(vTangentU).mul(dAu)).sub(normalize(vTangentV).mul(dAv))));
          const lumCenterA = dot(albedoSample.rgb, W);
          const lumAvgA = aPu.add(aMu).add(aPv).add(aMv).mul(0.25);
          finalColor.mulAssign(float(1.0).add(clamp(lumCenterA.sub(lumAvgA).mul(1.45).mul(edgeAtten), -0.18, 0.22)));
        });
      } else {
        const landWeight = isEarthOcean ? smoothstep(0.35, 0.0, waterMask) : float(1.0).sub(waterMask);
        If(uMicroBumpStrength.greaterThan(0.001).and(landWeight.greaterThan(0.01)), () => {
          const cStep = float(0.65).div(max(uColorMapSize, 64.0));
          const cPu = dot(colorSlot.sample(colorUv.add(vec2(cStep, 0.0)), float(0.0)).rgb, W);
          const cMu = dot(colorSlot.sample(colorUv.add(vec2(cStep.negate(), 0.0)), float(0.0)).rgb, W);
          const cPv = dot(colorSlot.sample(colorUv.add(vec2(0.0, cStep.negate())), float(0.0)).rgb, W);
          const cMv = dot(colorSlot.sample(colorUv.add(vec2(0.0, cStep)), float(0.0)).rgb, W);
          const srcTileUvSizeC = float(1.0).div(exp2(fRealSourceZoom));
          const faceTexelUvC = srcTileUvSizeC.div(max(uColorMapSize.sub(8.0), 64.0));
          const faceEdgeMin = min(min(vFaceUv.x, float(1.0).sub(vFaceUv.x)), min(vFaceUv.y, float(1.0).sub(vFaceUv.y)));
          const tileEdgeMinC = min(min(srcUv.x, float(1.0).sub(srcUv.x)), min(srcUv.y, float(1.0).sub(srcUv.y)));
          const edgeAtten = smoothstep(0.0, faceTexelUvC.mul(2.0), faceEdgeMin)
            .mul(smoothstep(0.0, float(1.5).div(max(uColorMapSize, 64.0)), tileEdgeMinC))
            .mul(landWeight);
          const oversampleAtten = float(1.0).sub(smoothstep(5.0, 22.0, zoomOversample).mul(0.42));
          const dCu = cPu.sub(cMu).mul(uMicroBumpStrength).mul(edgeAtten).mul(oversampleAtten);
          const dCv = cPv.sub(cMv).mul(uMicroBumpStrength).mul(edgeAtten).mul(oversampleAtten);
          normal.assign(normalize(normal.sub(normalize(vTangentU).mul(dCu)).sub(normalize(vTangentV).mul(dCv))));
          const lumCenterC = dot(rawColor.rgb, W);
          const lumAvgC = cPu.add(cMu).add(cPv).add(cMv).mul(0.25);
          finalColor.mulAssign(
            float(1.0).add(clamp(lumCenterC.sub(lumAvgC).mul(1.55).mul(edgeAtten).mul(oversampleAtten), -0.18, 0.24))
          );
        });
      }

      // 2b. ALTITUDE-ADAPTIVE MULTI-OCTAVE PROCEDURAL REGOLITH DETAIL
      const rHat = normalize(vRadialDir);
      If(bHasDetailMap.node.greaterThan(0.5).and(uDetailStrength.greaterThan(0.001)).and(waterMask.lessThan(0.99)), () => {
        const planetR = uRadii.x.add(uRadii.y).add(uRadii.z).div(3.0);
        const relDist = vLocalDist.div(max(planetR, 1.0));
        const ndr = clamp(dot(normal, rHat), -1.0, 1.0);
        const wallSlope = sqrt(max(0.0, float(1.0).sub(ndr.mul(ndr))));
        const slopeBoost = smoothstep(0.14, 0.42, wallSlope);
        const detailResScale = exp2(clamp(uSourceUvRect.w.sub(6.0), 0.0, 4.0).negate());
        const baseFade = float(1.0).sub(smoothstep(detailResScale.mul(0.018), detailResScale.mul(0.15), relDist));
        const wallFade = float(1.0).sub(smoothstep(detailResScale.mul(0.03), detailResScale.mul(0.22), relDist)).mul(slopeBoost);
        const detailFade = max(baseFade, wallFade.mul(0.75)).mul(float(1.0).sub(waterMask));
        If(detailFade.greaterThan(0.001), () => {
          const faceArc = planetR.mul(1.5707963);
          const freqMult = useLunarAlbedo ? float(0.44) : float(0.22);
          const logFreq = clamp(log2(faceArc.div(max(vLocalDist.mul(freqMult), 1.8))), 8.0, 22.0);
          const octIdx = floor(logFreq.mul(0.5));
          const octFrac = fract(logFreq.mul(0.5));
          const octA = octIdx.mul(2.0);
          const octB = octA.add(2.0);
          const tU = normalize(vTangentU);
          const tV = normalize(vTangentV);

          const scaleA = exp2(clamp(octA.sub(uTileParams.y), 0.0, 12.0));
          const scaleB = exp2(clamp(octB.sub(uTileParams.y), 0.0, 12.0));
          const dA = detailSlot.sample(detailUv.mul(scaleA), float(0.0)).rgb.mul(2.0).sub(1.0);
          const pB = detailUv.mul(scaleB);
          const dB = detailSlot.sample(vec2(pB.y, pB.x.negate()), float(0.0)).rgb.mul(2.0).sub(1.0);

          const wA = float(1.0).sub(octFrac).mul(0.62);
          const wB = float(0.42).add(octFrac.mul(0.22));
          const nA = tU.mul(dA.x).add(tV.mul(dA.y)).negate();
          const nB = tU.mul(dB.y.negate()).add(tV.mul(dB.x)).negate();
          const detailNorm = nA.mul(wA).add(nB.mul(wB));
          const detailGrain = dA.z.mul(wA).add(dB.z.mul(wB));

          const modeScale = isEarthOcean ? float(0.72) : float(1.0);
          const effDetail = detailFade.mul(uDetailStrength).mul(modeScale).mul(float(1.0).add(slopeBoost.mul(0.3)));
          normal.assign(normalize(normal.add(detailNorm.mul(effDetail.mul(0.21)))));
          finalColor.mulAssign(clamp(float(1.0).add(detailGrain.mul(effDetail.mul(0.12))), 0.8, 1.24));
        });
      });

      finalColor.mulAssign(mix(fCurvContrast, float(1.0), waterMask));

      // 2c. EARTH 12-MONTH SEASONAL CYCLE + OCEAN SHADING
      const earthSp = normalize(vSpherePos);
      const earthEqU = atan(earthSp.z.negate(), earthSp.x).mul(0.5 / PI).add(0.5);
      const earthEqV = float(0.5).sub(asin(clamp(earthSp.y, -1.0, 1.0)).div(PI));

      if (isEarthOcean) {
        const sampleSeason = (mIdx: TslNode) => {
          const col = mod(mIdx, 4.0);
          const row = floor(mIdx.mul(0.25));
          const px = vec2(col.mul(1024.0).add(4.5).add(earthEqU.mul(1015.0)), row.mul(512.0).add(4.5).add(earthEqV.mul(503.0)));
          return vec3(seasonsSlot.sample(px.div(vec2(4096.0, 2048.0)), float(0.0)).rgb);
        };

        If(bHasSeasonsMap.node.greaterThan(0.5).and(waterMask.lessThan(0.99)), () => {
          const sm = mod(uSeasonMonth, 12.0);
          const distFromJuly = min(abs(sm.sub(6.0)), float(12.0).sub(abs(sm.sub(6.0))));
          If(distFromJuly.greaterThan(0.005), () => {
            const m0 = floor(sm);
            const m1 = mod(m0.add(1.0), 12.0);
            const mf = sm.sub(m0);
            const cTarget = vec3(mix(sampleSeason(m0), sampleSeason(m1), mf));
            const cBase = vec3(sampleSeason(float(6.0)));

            const lumBase = dot(cBase, W);
            const lumTarget = dot(cTarget, W);
            const validAtlasLand = smoothstep(0.004, 0.014, max(lumBase, lumTarget));
            const colorRatio = clamp(cTarget.div(max(cBase, vec3(0.016))), vec3(0.38), vec3(2.65));
            const vegShifted = finalColor.mul(colorRatio);

            const maxT = max(cTarget.r, max(cTarget.g, cTarget.b));
            const minT = min(cTarget.r, min(cTarget.g, cTarget.b));
            const satTarget = maxT.sub(minT).div(max(maxT, 0.01));
            const snowCover = smoothstep(0.055, 0.34, lumTarget.sub(lumBase)).mul(
              float(1.0).sub(smoothstep(0.18, 0.44, satTarget))
            );
            const fineLandLuma = dot(finalColor, W);
            const snowRelief = clamp(float(0.74).add(smoothstep(0.005, 0.06, fineLandLuma).mul(0.36)), 0.7, 1.08);
            const snowAlbedo = max(cTarget, vec3(0.24, 0.27, 0.32)).mul(snowRelief);
            const seasonalLand = mix(vegShifted, snowAlbedo, snowCover).toVar();

            const maxB = max(cBase.r, max(cBase.g, cBase.b));
            const minB = min(cBase.r, min(cBase.g, cBase.b));
            const satBase = maxB.sub(minB).div(max(maxB, 0.01));
            const meltCover = smoothstep(0.08, 0.36, lumBase.sub(lumTarget)).mul(
              float(1.0).sub(smoothstep(0.18, 0.44, satBase))
            );
            If(meltCover.greaterThan(0.001), () => {
              const meltedAlbedo = cTarget.mul(clamp(fineLandLuma.div(max(lumBase, 0.04)), 0.58, 1.42));
              seasonalLand.assign(mix(seasonalLand, meltedAlbedo, meltCover));
            });

            const seasonDistFade = smoothstep(550000.0, 2200000.0, vLocalDist);
            const landWeightS = float(1.0).sub(waterMask).mul(validAtlasLand).mul(seasonDistFade);
            finalColor.assign(mix(finalColor, seasonalLand, landWeightS));
          });
        });

        // Earth Ocean Beer-Lambert absorption + LEO ocean swells
        If(waterMask.greaterThan(0.001), () => {
          const depthM = max(0.0, fBaseHeightMeters.negate());
          const shallow = exp(depthM.div(-28.0));
          const shallowTint = vec3(0.008, 0.042, 0.068);
          const deepOcean = mix(finalColor.mul(vec3(0.76, 0.88, 1.08)), vec3(0.0035, 0.015, 0.052), 0.48);
          const oceanAlbedo = mix(deepOcean, mix(deepOcean, shallowTint, 0.28), shallow);
          finalColor.assign(mix(finalColor, oceanAlbedo, waterMask));

          const waveAmp = smoothstep(700000.0, 35000.0, vLocalDist).mul(0.028);
          const waterNormal = rHat.toVar();
          If(waveAmp.greaterThan(0.0002), () => {
            const wpA = tslProcGridCoord(float(15.0), uTileParams.y, uTileParams.z, uTileParams.w, vUv.x, vUv.y).add(
              vec2(uTime.mul(0.04), uTime.mul(-0.03))
            );
            const wpB = tslProcGridCoord(float(17.0), uTileParams.y, uTileParams.z, uTileParams.w, vUv.x, vUv.y).add(
              vec2(uTime.mul(-0.07), uTime.mul(0.05))
            );
            const wx = tslPeriodicValueNoise2D(wpA, float(3.0))
              .mul(0.65)
              .add(tslPeriodicValueNoise2D(wpB, float(17.0)).mul(0.35));
            const wy = tslPeriodicValueNoise2D(wpA.add(vec2(11.3, 5.7)), float(9.0))
              .mul(0.65)
              .add(tslPeriodicValueNoise2D(wpB.add(vec2(4.1, 9.2)), float(23.0)).mul(0.35));
            const faceEdgeW = min(min(vFaceUv.x, float(1.0).sub(vFaceUv.x)), min(vFaceUv.y, float(1.0).sub(vFaceUv.y)));
            const edgeAttenW = smoothstep(0.0, 0.002, faceEdgeW);
            waterNormal.assign(
              normalize(rHat.add(normalize(vTangentU).mul(wx).add(normalize(vTangentV).mul(wy)).mul(waveAmp.mul(edgeAttenW))))
            );
          });
          normal.assign(normalize(mix(normal, waterNormal, waterMask)));
        });
      }

      const shadedBaseColor = bColorByLevel.node
        .greaterThan(0.5)
        .select(mix(finalColor, uLevelColor, 0.65), finalColor);

      // 3. PHYSICAL LIGHTING (Oren-Nayar + Lommel-Seeliger)
      const lightDir = normalize(vViewSunDir);
      const viewDir = normalize(vViewPosition);
      const NdotL = max(dot(normal, lightDir), 0.0);
      const NdotV = max(dot(normal, viewDir), 0.0);

      const sigma2 = uRoughness.mul(uRoughness);
      const A = float(1.0).sub(sigma2.div(sigma2.add(0.33)).mul(0.5));
      const B = sigma2.div(sigma2.add(0.09)).mul(0.45);
      const Lperp = lightDir.sub(normal.mul(NdotL));
      const Vperp = viewDir.sub(normal.mul(NdotV));
      const lenL2 = dot(Lperp, Lperp);
      const lenV2 = dot(Vperp, Vperp);
      const cosPhi = lenL2
        .greaterThan(1e-6)
        .and(lenV2.greaterThan(1e-6))
        .select(max(0.0, dot(Lperp.div(sqrt(max(lenL2, 1e-6))), Vperp.div(sqrt(max(lenV2, 1e-6))))), float(0.0));
      const minDot = min(NdotL, NdotV);
      const maxDot = max(NdotL, NdotV);
      const sinAlpha = sqrt(max(0.0, float(1.0).sub(minDot.mul(minDot))));
      const tanBeta = sqrt(max(0.0, float(1.0).sub(maxDot.mul(maxDot)))).div(max(maxDot, 0.001));
      const orenNayar = NdotL.mul(A.add(B.mul(cosPhi).mul(sinAlpha).mul(tanBeta)));
      // Physical Lommel-Seeliger + Hapke shadow-hiding opposition surge for porous airless regolith (Moon, Mercury)
      const phaseCos = clamp(dot(lightDir, viewDir), -0.999, 0.999);
      const halfTanPhase = sqrt(max(float(1.0).sub(phaseCos), 0.0).div(max(float(1.0).add(phaseCos), 0.002)));
      const hapkeSurge = float(1.0).div(float(1.0).add(halfTanPhase.div(0.16)));
      const lommelSeeliger = NdotL.greaterThan(0.0).select(
        NdotL
          .mul(1.86)
          .div(max(NdotL.add(NdotV), 0.085))
          .mul(float(0.90).add(hapkeSurge.mul(0.28))),
        float(0.0)
      );

      const geomNdotL = dot(rHat, lightDir);
      // Airless regolith worlds (Moon, Mercury) get a knife-sharp ~1.8° solar-disc terminator,
      // while atmospheric worlds (Earth, Mars, Venus) keep a soft Rayleigh/Mie twilight wrap.
      const airlessT = smoothstep(0.22, 0.52, uRegolithFactor);
      const termLo = mix(float(-0.08), float(-0.015), airlessT);
      const termHi = mix(float(0.04), float(0.018), airlessT);
      const terminatorMask = smoothstep(termLo, termHi, geomNdotL);

      // 3b. 8-STEP TANGENT-SPACE HEIGHTMAP CRATER SELF-SHADOWING
      const selfShadow = float(1.0).toVar();
      If(
        bDisableHeightmap.node
          .lessThan(0.5)
          .and(uSelfShadowStrength.greaterThan(0.001))
          .and(waterMask.lessThan(0.95))
          .and(NdotL.greaterThan(0.002))
          .and(geomNdotL.greaterThan(0.005))
          .and(geomNdotL.lessThan(0.72)),
        () => {
          const radialLenS = max(length(vRadialDir), 1e-12);
          const tUsrc = vTangentU.div(max(uSourceUvRect.z, 1e-4));
          const tVsrc = vTangentV.div(max(uSourceUvRect.z, 1e-4));
          const uuS = dot(tUsrc, tUsrc);
          const vvS = dot(tVsrc, tVsrc);
          const uvS = dot(tUsrc, tVsrc);
          const detS = max(uuS.mul(vvS).sub(uvS.mul(uvS)), 1e-12);
          const lTan = lightDir.sub(rHat.mul(geomNdotL));
          const luS = dot(lTan, tUsrc);
          const lvS = dot(lTan, tVsrc);
          const rayTexDir = vec2(vvS.mul(luS).sub(uvS.mul(lvS)).div(detS), uuS.mul(lvS).sub(uvS.mul(luS)).div(detS));
          const rayLen = max(length(rayTexDir), 1e-12);
          const texSpeed = max(rayLen.mul(radialLenS), 1e-9);
          const rayDirNorm = rayTexDir.div(rayLen);
          const stepDirUv = vec2(rayDirNorm.x, rayDirNorm.y.negate()).mul(fTs);
          const dhPerTexel = geomNdotL.div(texSpeed);

          const dEdgeU = min(srcUv.x, float(1.0).sub(srcUv.x)).mul(fHInner);
          const dEdgeV = min(srcUv.y, float(1.0).sub(srcUv.y)).mul(fHInner);
          const maxSymTex = min(dEdgeU.div(max(abs(rayDirNorm.x), 1e-4)), dEdgeV.div(max(abs(rayDirNorm.y), 1e-4)));

          const maxOcc = float(0.0).toVar();
          const dTex = float(0.9).toVar();
          const minUv = fTs.mul(1.5);
          const maxUv = float(1.0).sub(minUv);
          Loop(8, () => {
            const sUv = fHUv.add(stepDirUv.mul(dTex));
            If(
              sUv.x.greaterThanEqual(minUv).and(sUv.x.lessThanEqual(maxUv)).and(sUv.y.greaterThanEqual(minUv)).and(sUv.y.lessThanEqual(maxUv)),
              () => {
                const symWeight = smoothstep(dTex.mul(0.55), dTex.mul(1.35).add(1.0), maxSymTex);
                If(symWeight.greaterThan(0.001), () => {
                  const hSample = uMinHeight.add(tslUnpackHeight(heightSlot.sample(sUv, float(0.0)), uHeightEncoding).mul(fHRange));
                  const hRay = fBaseHeightMeters.add(dhPerTexel.mul(dTex));
                  const penumbra = float(7.0).add(dTex.mul(5.0));
                  const occ = clamp(hSample.sub(hRay).sub(3.0).div(penumbra), 0.0, 1.0).mul(symWeight);
                  maxOcc.assign(max(maxOcc, occ));
                });
              }
            );
            dTex.mulAssign(1.46);
          });
          const elevFade = float(1.0).sub(smoothstep(0.55, 0.72, geomNdotL));
          selfShadow.assign(float(1.0).sub(clamp(maxOcc, 0.0, 1.0).mul(clamp(uSelfShadowStrength, 0.0, 1.0)).mul(elevFade)));
        }
      );

      // 3b2. ANALYTICAL PHYSICAL ECLIPSE SHADOW + BLOOD MOON
      const eclipseFactor = float(1.0).toVar();
      const bloodMoonGlow = float(0.0).toVar();
      const eclipseHighlightOverlay = vec3(0.0).toVar();
      If(uEclipseOccluder.w.greaterThan(0.0).and(geomNdotL.greaterThan(-0.05)), () => {
        const toOcc = uEclipseOccluder.xyz.sub(vLocalSurfacePos);
        const tProj = dot(toOcc, uEclipseSunDirLocal);
        If(tProj.greaterThan(0.0), () => {
          const perp2 = max(dot(toOcc, toOcc).sub(tProj.mul(tProj)), 0.0);
          const sepAng = sqrt(perp2).div(tProj);
          const occAng = uEclipseOccluder.w.div(tProj);
          const sunAng = max(uEclipseParams.x, 1e-5);
          const outerAng = sunAng.add(occAng);
          const hl = clamp(uEclipseParams.z, 0.0, 1.0);
          If(sepAng.lessThan(outerAng.mul(1.04)), () => {
            const innerAng = abs(occAng.sub(sunAng));
            const pen = clamp(sepAng.sub(innerAng).div(max(outerAng.sub(innerAng), 1e-6)), 0.0, 1.0);
            const penSmooth = pen.mul(pen).mul(float(3.0).sub(pen.mul(2.0)));
            const coreVis = occAng
              .greaterThanEqual(sunAng)
              .select(float(0.0), clamp(float(1.0).sub(occAng.mul(occAng).div(sunAng.mul(sunAng))), 0.0, 1.0));
            eclipseFactor.assign(mix(coreVis, float(1.0), penSmooth));

            If(hl.greaterThan(0.01).and(uEclipseParams.y.lessThan(0.5)), () => {
              const boostedShadow = pow(clamp(eclipseFactor, 0.0, 1.0), 2.1);
              const coreSpot = float(1.0).sub(smoothstep(max(innerAng, outerAng.mul(0.08)), outerAng.mul(0.24), sepAng));
              eclipseFactor.assign(mix(eclipseFactor, boostedShadow.mul(float(1.0).sub(coreSpot.mul(0.72))), hl));
              const umbraRing = float(1.0).sub(
                smoothstep(0.0, max(outerAng.mul(0.032), 0.00025), abs(sepAng.sub(max(innerAng, outerAng.mul(0.1)))))
              );
              const penRing = float(1.0).sub(smoothstep(0.0, max(outerAng.mul(0.022), 0.00022), abs(sepAng.sub(outerAng))));
              eclipseHighlightOverlay.assign(
                vec3(1.0, 0.62, 0.14)
                  .mul(umbraRing.mul(1.15))
                  .add(vec3(0.22, 0.78, 1.0).mul(penRing.mul(0.42)))
                  .mul(hl)
                  .mul(terminatorMask)
              );
            });

            If(uEclipseParams.y.greaterThan(0.01), () => {
              bloodMoonGlow.assign(
                float(1.0).sub(eclipseFactor).mul(smoothstep(occAng.mul(1.08), occAng.mul(0.45), sepAng)).mul(uEclipseParams.y)
              );
            });
          });
        });
      });

      // 3b3. EARTH PARALLAX CLOUD SHADOWS
      const cloudShadow = float(1.0).toVar();
      if (isEarthOcean) {
        If(bHasCloudMap.node.greaterThan(0.5).and(uCloudShadowStrength.greaterThan(0.005)).and(geomNdotL.greaterThan(0.01)), () => {
          const sunCosC = max(dot(earthSp, uEclipseSunDirLocal), 0.24);
          const cloudHitSp = normalize(earthSp.add(uEclipseSunDirLocal.mul(float(0.0032).div(sunCosC))));
          const baseHitU = atan(cloudHitSp.z.negate(), cloudHitSp.x).mul(0.5 / PI).add(0.5);
          const shadowU = baseHitU.add(uCloudDrift);
          const shadowV = float(0.5).sub(asin(clamp(cloudHitSp.y, -1.0, 1.0)).div(PI));
          const cloudDens = cloudSlot.sample(vec2(shadowU, clamp(shadowV, 0.001, 0.999)), float(0.0)).r.toVar();
          If(bUseLiveClouds.node.greaterThan(0.5), () => {
            const polarBlendC = smoothstep(0.82, 0.91, abs(cloudHitSp.y));
            If(polarBlendC.lessThan(0.999), () => {
              const rawLiveS = liveCloudSlot.sample(vec2(baseHitU, clamp(float(1.0).sub(shadowV), 0.001, 0.999)), float(0.0)).r;
              const liveDens = pow(clamp(rawLiveS.sub(0.3).div(0.7), 0.0, 1.0), 3.0).mul(0.82);
              cloudDens.assign(mix(liveDens, cloudDens, polarBlendC));
            });
          });
          const shadowMask = smoothstep(0.055, 0.86, cloudDens);
          const cloudShadowFade = smoothstep(0.01, 0.14, geomNdotL);
          cloudShadow.assign(float(1.0).sub(shadowMask.mul(clamp(uCloudShadowStrength, 0.0, 1.0)).mul(0.54).mul(cloudShadowFade)));
        });
      }

      const effRegolith = uRegolithFactor.mul(float(1.0).sub(waterMask));
      const effSelfShadow = mix(selfShadow, float(1.0), waterMask);
      const diffuse = mix(orenNayar, lommelSeeliger, effRegolith)
        .mul(terminatorMask)
        .mul(effSelfShadow)
        .mul(eclipseFactor)
        .mul(cloudShadow)
        .mul(uSunIntensity);
      const ambient = isEarthOcean
        ? uAmbientIntensity.mul(
            mix(mix(float(0.18), float(1.0), smoothstep(0.05, 0.25, uAmbientIntensity)), float(1.0), smoothstep(-0.18, 0.1, geomNdotL))
          )
        : uAmbientIntensity;

      const litColor = shadedBaseColor.mul(diffuse.add(ambient)).add(eclipseHighlightOverlay).toVar();

      If(uHeadlampIntensity.greaterThan(0.001), () => {
        const hNdotV = max(dot(normal, viewDir), 0.0);
        litColor.addAssign(shadedBaseColor.mul(uHeadlampColor).mul(pow(hNdotV.mul(0.78).add(0.22), 1.15).mul(uHeadlampIntensity)));
      });

      If(bloodMoonGlow.greaterThan(0.001), () => {
        litColor.addAssign(shadedBaseColor.mul(vec3(0.11, 0.022, 0.006)).mul(bloodMoonGlow.mul(NdotL).mul(terminatorMask).mul(uSunIntensity)));
      });

      // 3c & 3d. EARTH OCEAN SUN GLINT + TERMINATOR HARMONY + BLACK MARBLE NIGHT LIGHTS
      if (isEarthOcean) {
        const oceanSunElev = smoothstep(0.02, 0.38, geomNdotL);
        If(waterMask.greaterThan(0.001), () => {
          const halfVec = normalize(lightDir.add(viewDir));
          const NdotH = max(dot(normal, halfVec), 0.0);
          const glintDistFade = smoothstep(uRadii.x.mul(82.0), uRadii.x.mul(22.0), vLocalDist);
          const glint = pow(NdotH, 110.0)
            .mul(0.24)
            .add(pow(NdotH, 24.0).mul(0.042))
            .mul(glintDistFade)
            .mul(terminatorMask)
            .mul(eclipseFactor)
            .mul(mix(float(0.12), float(1.0), cloudShadow))
            .mul(uSunIntensity);
          const waterFresnel = float(0.02).add(pow(float(1.0).sub(NdotV), 5.0).mul(0.98));
          const skyReflect = vec3(0.08, 0.3, 0.85)
            .mul(waterFresnel)
            .mul(oceanSunElev.mul(0.11).mul(mix(float(0.22), float(1.0), eclipseFactor)).mul(mix(float(0.55), float(1.0), cloudShadow)).mul(uSunIntensity));
          litColor.addAssign(vec3(1.0, 0.96, 0.9).mul(glint).add(skyReflect).mul(waterMask));
        });

        // Night lights (per-tile 500m Black Marble or 8K global KTX2 fallback)
        const hasTileNight = bHasAlbedo.node.greaterThan(0.5);
        const useGlobalNight = bHasAlbedo.node
          .lessThan(0.5)
          .and(bHasPerTileNightLights.node.lessThan(0.5))
          .and(bHasNightLights.node.greaterThan(0.5));
        const aTexSzNight = max(uAlbedoMapSize, 64.0);
        const nightTpp = max(fwidth(albedoUv.x), fwidth(albedoUv.y)).mul(aTexSzNight);
        If(uNightLightsIntensity.greaterThan(0.001).and(geomNdotL.lessThan(0.06)).and(hasTileNight.or(useGlobalNight)), () => {
          const nightTex = vec3(0.0).toVar();
          If(hasTileNight, () => {
            const magFade = float(1.0).sub(smoothstep(0.55, 1.65, nightTpp));
            const rawNight = albedoSlot.sample(albedoUv, float(0.0)).rgb;
            nightTex.assign(rawNight);
            If(magFade.greaterThan(0.005), () => {
              const nightCubic = sampleSlotBicubicBSpline(albedoSlot, albedoUv, aTexSzNight).rgb;
              nightTex.assign(mix(rawNight, nightCubic, magFade));
            });
          }).Else(() => {
            nightTex.assign(nightLightsSlot.sample(vec2(earthEqU, clamp(earthEqV, 0.001, 0.999)), float(0.0)).rgb);
          });

          const cityCore = pow(max(nightTex.r, 0.0), 1.65);
          const cityGlow = pow(max(nightTex.g, 0.0), 1.55);
          const cityPeak = nightTex.b;
          const coreNight = smoothstep(0.03, -0.14, geomNdotL);
          const fullNight = smoothstep(-0.02, -0.2, geomNdotL);
          const eyeAdapt = mix(float(1.0), float(1.45), smoothstep(2600000.0, 650000.0, vLocalDist));
          const surfaceNightFade = smoothstep(3500.0, 35000.0, vLocalDist);
          const amberCol = mix(vec3(1.0, 0.38, 0.08), vec3(1.0, 0.66, 0.24), smoothstep(0.05, 0.78, cityCore));
          const horizonAtten = mix(float(0.06), float(1.0), smoothstep(0.03, 0.45, NdotV));
          const horizonTint = mix(vec3(1.0, 0.56, 0.28), vec3(1.0), smoothstep(0.02, 0.42, NdotV));

          const cityEmit = amberCol
            .mul(cityCore.mul(0.28).mul(fullNight))
            .add(vec3(1.0, 0.86, 0.62).mul(cityPeak.mul(0.26).mul(coreNight)))
            .add(vec3(0.9, 0.38, 0.09).mul(cityGlow.mul(0.032).mul(fullNight)))
            .mul(horizonAtten)
            .mul(horizonTint)
            .mul(eyeAdapt)
            .mul(surfaceNightFade)
            .mul(uNightLightsIntensity);
          litColor.addAssign(cityEmit);
        });
      }

      // Planetary Cutaway Discard placed AFTER all texture samples & derivatives so WGSL control flow stays 100% uniform!
      If(uCutawayEnabled.greaterThan(0.5), () => {
        If(
          vSpherePos.x.greaterThan(0.0).and(vSpherePos.y.greaterThan(0.0)).and(vSpherePos.z.greaterThan(0.0)),
          () => {
            Discard();
          }
        );
        If(
          vSkirt
            .greaterThan(0.001)
            .and(vSpherePos.x.greaterThan(-0.002))
            .and(vSpherePos.y.greaterThan(-0.002))
            .and(vSpherePos.z.greaterThan(-0.002)),
          () => {
            Discard();
          }
        );
      });

      const finalOut = bShowNormals.node
        .greaterThan(0.5)
        .select(vec4(normal.mul(0.5).add(0.5), 1.0), vec4(litColor, uOpacity));
      return finalOut;
    })();
  }
}
