import * as THREE from 'three';

const SHARED_UNPACK_AND_PROCEDURAL_GLSL = `
        float unpackHeight(vec4 color) {
          if (uHeightEncoding == 1) {
            return (color.r * 65280.0 + color.g * 255.0) / 65535.0;
          }
          return color.r;
        }

        // Deterministic periodic procedural 3D landing terrain (mirrors CPU S2TerrainHeight.ts)
        #if defined(USE_LANDING_DETAIL) || defined(USE_EARTH_OCEAN)
        float procHash21(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        vec2 procHash22(vec2 p) {
          return vec2(procHash21(p), procHash21(p + vec2(127.1, 311.7)));
        }

        float procValueNoise(vec2 g, float seed) {
          vec2 i = floor(g);
          vec2 f = g - i;
          vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

          vec2 i0 = mod(i, 4096.0) + seed;
          vec2 i1 = mod(i + 1.0, 4096.0) + seed;

          float n00 = procHash21(vec2(i0.x, i0.y));
          float n10 = procHash21(vec2(i1.x, i0.y));
          float n01 = procHash21(vec2(i0.x, i1.y));
          float n11 = procHash21(vec2(i1.x, i1.y));

          return mix(mix(n00, n10, u.x), mix(n01, n11, u.x), u.y) * 2.0 - 1.0;
        }

        vec2 procGridCoord(float oct, float zoom, float tx, float ty, float uvX, float uvY) {
          float shift = oct - zoom;
          float scale = exp2(shift);
          vec2 base = (shift >= 0.0)
            ? vec2(mod(tx * scale, 4096.0), mod(ty * scale, 4096.0))
            : vec2(tx * scale, ty * scale);
          return base + vec2(uvX, uvY) * scale;
        }
        #endif

        #if defined(USE_LANDING_DETAIL) && defined(USE_PROC_CRATERS)
        float procCraterOctave(vec2 g, float seed, float depthMeters, float density) {
          vec2 i = floor(g);
          vec2 f = g - i;
          float h = 0.0;
          for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
              vec2 off = vec2(float(dx), float(dy));
              vec2 cell = mod(i + off, 4096.0);
              vec2 c = cell + seed;

              // Fast reject ~80%+ empty cells BEFORE regional cluster check
              float prob = procHash21(c + vec2(19.3, 73.7));
              if (prob > density) continue;

              // Cell-local 8x8 regional clustering (1 hash instead of 4-hash value noise -> fast D3D11 FXC compile, zero seams)
              float clusterVal = procHash21(floor(cell * 0.125) + vec2(5.0, 17.0));
              float effDensity = density * (0.45 + 0.55 * smoothstep(0.32, 0.78, clusterVal));
              if (prob > effDensity) continue;

              vec2 rnd = procHash22(c);
              vec2 center = off + vec2(0.18) + rnd * 0.64;
              float rRnd = procHash21(c + vec2(53.1, 91.7));
              float r = 0.10 + 0.30 * (rRnd * rRnd);
              float ageRaw = procHash21(c + vec2(131.7, 47.3));
              float age = 0.25 + 0.75 * (ageRaw * ageRaw);

              float ecc = 0.92 + 0.16 * procHash21(c + vec2(211.3, 17.9));
              vec2 diff = f - center;
              vec2 scaledDiff = vec2(diff.x * ecc, diff.y / ecc);
              float qRaw = length(scaledDiff) / r;
              if (qRaw >= 1.92) continue;

              float ang = atan(scaledDiff.y, scaledDiff.x);
              float ph1 = rnd.x * 6.2831853;
              float ph2 = rnd.y * 6.2831853;
              float wobble = (0.045 * cos(3.0 * ang + ph1) + 0.03 * cos(5.0 * ang - ph2)) * smoothstep(0.15, 0.75, qRaw);
              float q = qRaw * (1.0 + wobble);
              if (q >= 1.75) continue;

              // Physically authentic lunar simple-crater profile (Pike 1977 / Melosh 1989):
              // Clean parabolic inner bowl meeting a gently decaying concave ejecta apron via smooth-min.
              // Isotropic rocky irregularity comes from the multi-octave warped FBM & regolith detail map
              // (no polar ang/q coupling, avoiding any spiral/swirl artifacts inside crater bowls).
              float hRim = 0.13 * age * age;
              float bowl = (1.0 + hRim) * (q * q) - 1.0;
              float ejecta;
              if (q < 1.0) {
                ejecta = hRim - (4.0 * hRim) * (q - 1.0);
              } else {
                float tOut = clamp((q - 1.0) / 0.75, 0.0, 1.0);
                float omt = 1.0 - tOut;
                ejecta = hRim * omt * omt * omt;
              }
              float k = 0.07 + 0.26 * (1.0 - age);
              float s = clamp(0.5 + 0.5 * (ejecta - bowl) / k, 0.0, 1.0);
              float profile = mix(ejecta, bowl, s) - k * s * (1.0 - s);

              float sizeScale = (r / 0.32) * (0.45 + 0.55 * age);
              h += profile * depthMeters * sizeScale;
            }
          }
          return h;
        }
        #endif

        #ifdef USE_LANDING_DETAIL
        float procOctMask(float oct, float realSourceZoom) {
          return smoothstep(realSourceZoom + 6.0, realSourceZoom + 7.2, oct);
        }

        float evalProceduralLandingHeight(
          float zoom,
          float tx,
          float ty,
          float uvX,
          float uvY,
          float localDistMeters,
          float strength,
          float realSourceZoom,
          float radiusScale,
          float craterWeight
        ) {
          float eqDist = localDistMeters / max(radiusScale, 1e-4);
          if (strength <= 0.001 || eqDist >= 115000.0) return 0.0;

          float total = 0.0;
          vec2 warp = vec2(0.0);

          float wMeso = (1.0 - smoothstep(22000.0, 115000.0, eqDist)) * strength * procOctMask(13.0, realSourceZoom);
          if (wMeso > 0.0005) {
            vec2 g13 = procGridCoord(13.0, zoom, tx, ty, uvX, uvY);
            warp = vec2(procValueNoise(g13, 7.0), procValueNoise(g13, 19.0));
            float n13 = procValueNoise(g13 + warp * 0.55, 23.0);
            total += n13 * 13.5 * wMeso;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g13, 67.0, 24.0, 0.22) * wMeso * craterWeight;
            #endif
          }

          float wBroad = (1.0 - smoothstep(12000.0, 55000.0, eqDist)) * strength * procOctMask(14.0, realSourceZoom);
          if (wBroad > 0.0005) {
            vec2 g14 = procGridCoord(14.0, zoom, tx, ty, uvX, uvY);
            float n14 = procValueNoise(g14 + vec2(warp.y, -warp.x) * 0.65, 11.0);
            total += n14 * 6.8 * wBroad;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g14, 89.0, 14.0, 0.21) * wBroad * craterWeight;
            #endif
            warp = vec2(n14, procValueNoise(g14, 29.0));
          }

          float wMedCrater = (1.0 - smoothstep(6000.0, 32000.0, eqDist)) * strength * procOctMask(15.0, realSourceZoom);
          if (wMedCrater > 0.0005) {
            vec2 g15 = procGridCoord(15.0, zoom, tx, ty, uvX, uvY);
            float n15 = procValueNoise(g15 + warp * 0.6, 43.0);
            total += n15 * 3.1 * wMedCrater;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g15, 113.0, 6.2, 0.16) * wMedCrater * craterWeight;
            #endif
            warp.x = n15;
          }

          float wMid = (1.0 - smoothstep(2200.0, 16000.0, eqDist)) * strength * procOctMask(16.0, realSourceZoom);
          if (wMid > 0.0005) {
            vec2 g16 = procGridCoord(16.0, zoom, tx, ty, uvX, uvY);
            float n16 = procValueNoise(g16 + vec2(warp.y, warp.x) * 0.55, 37.0);
            total += n16 * 1.35 * wMid;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g16, 173.0, 2.5, 0.13) * wMid * craterWeight;
            #endif
          }

          float wSmallCrater = (1.0 - smoothstep(1200.0, 7500.0, eqDist)) * strength * procOctMask(17.0, realSourceZoom);
          if (wSmallCrater > 0.0005) {
            vec2 g17 = procGridCoord(17.0, zoom, tx, ty, uvX, uvY);
            float n17 = procValueNoise(g17 + vec2(warp.x, -warp.y) * 0.5, 53.0);
            total += n17 * 0.65 * wSmallCrater;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g17, 229.0, 1.15, 0.16) * wSmallCrater * craterWeight;
            #endif
            warp.y = n17;
          }

          float wFine = (1.0 - smoothstep(250.0, 3500.0, eqDist)) * strength * procOctMask(18.0, realSourceZoom);
          if (wFine > 0.0005) {
            vec2 g18 = procGridCoord(18.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g18 + warp * 0.45, 71.0) * 0.42 * wFine;
          }

          float wMicroCrater = (1.0 - smoothstep(200.0, 2200.0, eqDist)) * strength * procOctMask(19.0, realSourceZoom);
          if (wMicroCrater > 0.0005) {
            vec2 g19 = procGridCoord(19.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g19 + vec2(warp.y, warp.x) * 0.4, 97.0) * 0.16 * wMicroCrater;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g19, 353.0, 0.28, 0.20) * wMicroCrater * craterWeight;
            #endif
          }

          float wTouchdown = (1.0 - smoothstep(35.0, 450.0, eqDist)) * strength * procOctMask(20.0, realSourceZoom);
          if (wTouchdown > 0.0005) {
            vec2 g20 = procGridCoord(20.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g20, 137.0) * 0.06 * wTouchdown;
            #ifdef USE_PROC_CRATERS
            if (craterWeight > 0.001) total += procCraterOctave(g20, 509.0, 0.09, 0.20) * wTouchdown * craterWeight;
            #endif
          }

          return total * radiusScale;
        }
        #endif

        #ifdef USE_EARTH_OCEAN
        // Earth water classifier in linear RGB + ETOPO elevation:
        // In NASA Blue Marble NG, ALL oceans/seas (including shallow greenish-teal seas like the
        // English Channel, Irish Sea, North Sea & Biscay where G > B!) have near-zero Red (sRGB R <= 5)
        // and B/R >> 2, whereas ALL land (Netherlands, Death Valley, Qattara, dark forests) has R >= B (B/R < 0.85).
        // Relying on B/R + dark-sea rescue (instead of B/G) eliminates 100% of shallow-sea ETC1S black blocks!
        float evalEarthWaterMask(vec3 linRgb, float elevMeters) {
          float bSafe = max(linRgb.b, 0.0);
          float maxCh = max(linRgb.r, max(linRgb.g, bSafe));
          float blueOverRed = smoothstep(1.12, 1.85, bSafe / max(linRgb.r, 0.00025));
          float notBrightLand = smoothstep(0.14, 0.032, linRgb.r);
          float isBlueOrTealWater = blueOverRed * notBrightLand;
          // Rescue shallow turquoise/teal coastal shoals (e.g. Gulf of Gabes, Kerkennah, Bahamas, English Channel)
          // and silty coastal river plumes (Congo/Amazon mouths). Above sea level (+4m), require non-leaf-green
          // B/G so dark lowland rainforest stays dry; below sea level (<-2m), silty green water stays 100% water!
          float notForestGreen = smoothstep(0.45, 0.72, bSafe / max(linRgb.g, 0.00025));
          float landGreenGuard = mix(1.0, notForestGreen, smoothstep(-2.0, 4.0, elevMeters));
          float isTealShoal =
            smoothstep(0.88, 1.30, bSafe / max(linRgb.r, 0.00025)) *
            landGreenGuard *
            smoothstep(0.050, 0.014, linRgb.r) *
            smoothstep(12.0, -2.0, elevMeters);
          // Rescue ETC1S-quantized & sand-blended dark/shallow sea pixels right along bright desert coasts
          // (where bright sand Red bleeds into adjacent dark sea pixels). Dry below-sea-level basins on Earth
          // (Netherlands lin R ~0.07, Death Valley ~0.36, Qattara ~0.46, Caspian ~0.20) stay >2x brighter.
          float isShallowSea =
            smoothstep(0.032, 0.008, linRgb.r) *
            smoothstep(2.0, -5.0, elevMeters);
          float isDarkCoastWater =
            smoothstep(0.014, 0.0035, maxCh) *
            landGreenGuard *
            smoothstep(10.0, -2.0, elevMeters);
          float isDarkSea = max(max(isShallowSea, isDarkCoastWater), isTealShoal);
          // Wide regional elevation gate prevents steep coastal cliffs (Andes/Norway) in 1.85 km ETOPO
          // cells from carving blocky steps into the 500 m Blue Marble shoreline.
          float seaGate = smoothstep(180.0, 12.0, elevMeters);
          // Inland lakes (Victoria, Tanganyika, Malawi, Albert, Kivu, Baikal, Superior, Titicaca):
          // In Blue Marble NG every lake has near-zero Red (sRGB R <= 2, lin R < 0.0022) and dark maxCh
          // (< 0.010), whereas even the darkest Congo/Amazon rainforest has lin R >= 0.006 & maxCh >= 0.015.
          float isDarkInlandLake = smoothstep(0.0024, 0.0006, linRgb.r) * smoothstep(0.011, 0.0045, maxCh);
          float isBlueInlandLake =
            smoothstep(1.35, 2.20, bSafe / max(linRgb.r, 0.00025)) *
            smoothstep(0.040, 0.010, linRgb.r);
          float isDeepLake = max(isDarkInlandLake, isBlueInlandLake);
          return clamp(max(max(isBlueOrTealWater * seaGate, isDarkSea), isDeepLake), 0.0, 1.0);
        }
        #endif
`;

export interface S2HeightmapMaterialUniforms {
  uHeightMap: { value: THREE.Texture | null };
  uColorMap: { value: THREE.Texture | null };
  uAlbedoMap: { value: THREE.Texture | null };
  uHasAlbedo: { value: boolean };
  uMinHeight: { value: number };
  uMaxHeight: { value: number };
  uHeightMapSize: { value: number }; // Padded heightmap dim (e.g. 259 for 256px inner, 131 for 128px inner)
  uDemUvExact: { value: boolean }; // true = exact 259 sub-pixel DEM (UV 1.5/259..257.5/259); false = legacy 260->259 Z0-6
  uRadii: { value: THREE.Vector3 };
  uTileParams: { value: THREE.Vector4 }; // [face, zoom, x, y]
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
  uColorUvTransform: { value: THREE.Vector2 }; // [scale, offset] for padded texture gutter
  uAlbedoUvTransform: { value: THREE.Vector2 }; // [scale, offset] for padded texture gutter
  uColorMapSize: { value: number }; // Color texture width in pixels (for bicubic smoothing)
  uAlbedoMapSize: { value: number }; // Albedo texture width in pixels (for micro-bump)
  uColorSmoothness: { value: number }; // 0 = raw bilinear, 1 = cubic B-spline, 2 = ETC1S de-block smooth
  uRoughness: { value: number }; // Oren-Nayar surface roughness (0..1, Moon ~0.95)
  uRegolithFactor: { value: number }; // Lommel-Seeliger regolith backscatter mix (0..1, Moon ~0.35)
  uReliefStrength: { value: number }; // Heightmap normal strength multiplier (1.0 = physically accurate)
  uNormalSharpness: { value: number }; // Blend 0=smooth 3x3 Scharr -> 1=crisp half-texel DEM normal (0.72 default)
  uMicroBumpStrength: { value: number }; // High-frequency micro-bump from 512px albedo (0..0.6)
  uSelfShadowStrength: { value: number }; // Heightmap raymarched crater self-shadowing (0..1)
  uDetailMap: { value: THREE.Texture | null }; // Seamless multi-octave regolith detail map (RG=normal, B=grain)
  uHasDetailMap: { value: boolean };
  uDetailStrength: { value: number }; // Procedural landing micro-detail strength (0..1.5)
  uSourceUvRect: { value: THREE.Vector4 }; // [subOffX, subOffY, invSub, sourceZoom] for virtual L7-11 sub-tiles
  uProceduralStrength: { value: number }; // 3D procedural landing terrain & micro-crater amplitude (0..2.0)
  uSurfaceMode: { value: number }; // 0 = cratered rock/regolith, 1 = Earth (ocean + craterless land), 2 = craterless volcanic/ice
  uTime: { value: number }; // Elapsed seconds for subtle ocean wave shimmer on Earth
  uNightLightsMap: { value: THREE.Texture | null }; // 8K HDR NASA Black Marble fallback (Earth z5)
  uHasNightLights: { value: boolean };
  uHasPerTileNightLights: { value: boolean }; // true when tileset carries per-tile 500m night lights in uAlbedoMap
  uNightLightsIntensity: { value: number };
  uCloudMap: { value: THREE.Texture | null }; // 8K NASA Blue Marble Clouds (grayscale + Lanczos4 mipmaps)
  uHasCloudMap: { value: boolean };
  uLiveCloudMap: { value: THREE.Texture | null }; // Mirrored 4K live geostationary satellite clouds (R2)
  uUseLiveClouds: { value: boolean };
  uCloudDrift: { value: number }; // Cloud longitude shift in [0..1), synced with S2AtmosphereLayer
  uCloudShadowStrength: { value: number }; // Cloud opacity weight [0..1] for parallax surface cloud shadows
  uSeasonsMap: { value: THREE.Texture | null }; // 4x3 12-month NASA Blue Marble Next Generation atlas (4096x2048)
  uHasSeasonsMap: { value: boolean };
  uSeasonMonth: { value: number }; // Continuous month [0..12): 0.0=Jan 15 .. 6.0=Jul 15 (base) .. 11.0=Dec 15
  uEclipseOccluder: { value: THREE.Vector4 }; // (posLocalX, posLocalY, posLocalZ, radiusMeters); w<=0 disables
  uEclipseSunDirLocal: { value: THREE.Vector3 }; // Unit Sun direction in planet-local meter frame
  uEclipseParams: { value: THREE.Vector3 }; // x = sunAngularRadiusRad, y = bloodMoonStrength, z = highlightMode (0..1)
  uCutawayEnabled: { value: number }; // 1.0 removes (+X, +Y, +Z) octant for Earth interior cutaway
}

export interface S2HeightmapMaterialOptions {
  /**
   * Include procedural 3D landing terrain, craters, bicubic heightmap upsampling, and deep-zoom
   * fractal UV domain warping. Disable for orbital tiles (Z0..Z4) so D3D11/ANGLE compiles in <50ms.
   */
  landingDetail?: boolean;
}

export class S2HeightmapMaterial extends THREE.ShaderMaterial {
  constructor(
    params: Partial<S2HeightmapMaterialUniforms> = {},
    options: S2HeightmapMaterialOptions = {}
  ) {
    const uniforms: S2HeightmapMaterialUniforms = {
      uHeightMap: { value: params.uHeightMap?.value ?? null },
      uColorMap: { value: params.uColorMap?.value ?? null },
      uAlbedoMap: { value: params.uAlbedoMap?.value ?? null },
      uHasAlbedo: { value: params.uHasAlbedo?.value ?? false },
      uMinHeight: { value: params.uMinHeight?.value ?? 0 },
      uMaxHeight: { value: params.uMaxHeight?.value ?? 0 },
      uHeightMapSize: { value: params.uHeightMapSize?.value ?? 259.0 },
      uDemUvExact: { value: params.uDemUvExact?.value ?? true },
      uRadii: { value: params.uRadii?.value ?? new THREE.Vector3(1737400, 1737400, 1737400) },
      uTileParams: { value: params.uTileParams?.value ?? new THREE.Vector4(0, 0, 0, 0) },
      uSunDirWorld: {
        value: params.uSunDirWorld?.value ?? new THREE.Vector3(1, 1, 1).normalize(),
      },
      uSunIntensity: { value: params.uSunIntensity?.value ?? 2.2 },
      uAmbientIntensity: { value: params.uAmbientIntensity?.value ?? 0.008 },
      uHeadlampIntensity: { value: params.uHeadlampIntensity?.value ?? 0.0 },
      uHeadlampColor: { value: params.uHeadlampColor?.value ?? new THREE.Color(0xf4f8ff) },
      uOpacity: { value: params.uOpacity?.value ?? 1.0 },
      uDisableHeightmap: { value: params.uDisableHeightmap?.value ?? false },
      uHeightEncoding: { value: params.uHeightEncoding?.value ?? 0 },
      uShowNormals: { value: params.uShowNormals?.value ?? false },
      uColorByLevel: { value: params.uColorByLevel?.value ?? false },
      uLevelColor: { value: params.uLevelColor?.value ?? new THREE.Color(1, 1, 1) },
      uEnablePanSharpening: { value: params.uEnablePanSharpening?.value ?? true },
      uPolarUvMode: { value: params.uPolarUvMode?.value ?? 0 },
      uColorUvTransform: { value: params.uColorUvTransform?.value ?? new THREE.Vector2(1.0, 0.0) },
      uAlbedoUvTransform: { value: params.uAlbedoUvTransform?.value ?? new THREE.Vector2(1.0, 0.0) },
      uColorMapSize: { value: params.uColorMapSize?.value ?? 256.0 },
      uAlbedoMapSize: { value: params.uAlbedoMapSize?.value ?? 1024.0 },
      uColorSmoothness: { value: params.uColorSmoothness?.value ?? 2.0 },
      uRoughness: { value: params.uRoughness?.value ?? 0.95 },
      uRegolithFactor: { value: params.uRegolithFactor?.value ?? 0.35 },
      uReliefStrength: { value: params.uReliefStrength?.value ?? 1.0 },
      uNormalSharpness: { value: params.uNormalSharpness?.value ?? 0.88 },
      uMicroBumpStrength: { value: params.uMicroBumpStrength?.value ?? 0.34 },
      uSelfShadowStrength: { value: params.uSelfShadowStrength?.value ?? 0.85 },
      uDetailMap: { value: params.uDetailMap?.value ?? null },
      uHasDetailMap: { value: params.uHasDetailMap?.value ?? false },
      uDetailStrength: { value: params.uDetailStrength?.value ?? 0.75 },
      uSourceUvRect: {
        value: params.uSourceUvRect?.value ?? new THREE.Vector4(0.0, 0.0, 1.0, 0.0),
      },
      uProceduralStrength: { value: params.uProceduralStrength?.value ?? 1.0 },
      uSurfaceMode: { value: params.uSurfaceMode?.value ?? 0 },
      uTime: { value: params.uTime?.value ?? 0.0 },
      uNightLightsMap: { value: params.uNightLightsMap?.value ?? null },
      uHasNightLights: { value: params.uHasNightLights?.value ?? false },
      uHasPerTileNightLights: { value: params.uHasPerTileNightLights?.value ?? false },
      uNightLightsIntensity: { value: params.uNightLightsIntensity?.value ?? 1.0 },
      uCloudMap: { value: params.uCloudMap?.value ?? null },
      uHasCloudMap: { value: params.uHasCloudMap?.value ?? false },
      uLiveCloudMap: { value: params.uLiveCloudMap?.value ?? null },
      uUseLiveClouds: { value: params.uUseLiveClouds?.value ?? false },
      uCloudDrift: { value: params.uCloudDrift?.value ?? 0.0 },
      uCloudShadowStrength: { value: params.uCloudShadowStrength?.value ?? 0.88 },
      uSeasonsMap: { value: params.uSeasonsMap?.value ?? null },
      uHasSeasonsMap: { value: params.uHasSeasonsMap?.value ?? false },
      uSeasonMonth: { value: params.uSeasonMonth?.value ?? 6.0 },
      uEclipseOccluder: { value: params.uEclipseOccluder?.value ?? new THREE.Vector4(0, 0, 0, 0) },
      uEclipseSunDirLocal: {
        value: params.uEclipseSunDirLocal?.value ?? new THREE.Vector3(1, 0, 0),
      },
      uEclipseParams: { value: params.uEclipseParams?.value ?? new THREE.Vector3(0.00465, 0.0, 0.0) },
      uCutawayEnabled: { value: params.uCutawayEnabled?.value ?? 0.0 },
    };

    const landingDetail = options.landingDetail ?? true;
    const defines: Record<string, number> = {};
    if (uniforms.uSurfaceMode.value === 1) defines.USE_EARTH_OCEAN = 1;
    if (landingDetail) defines.USE_LANDING_DETAIL = 1;
    if (landingDetail && uniforms.uSurfaceMode.value === 0) defines.USE_PROC_CRATERS = 1;
    // Only enable lunar albedo pan-sharpening on non-Earth bodies; on Earth uAlbedoMap carries per-tile 500m night lights!
    if (uniforms.uHasAlbedo.value && uniforms.uSurfaceMode.value !== 1) defines.USE_HAS_ALBEDO = 1;

    super({
      defines,
      uniforms: uniforms as any,
      vertexShader: `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute float aSkirt;
        uniform sampler2D uHeightMap;
        uniform sampler2D uColorMap;
        uniform vec2 uColorUvTransform;
        uniform sampler2D uAlbedoMap;
        uniform bool uHasAlbedo;
        uniform vec2 uAlbedoUvTransform;
        uniform vec4 uTileParams; // [face, zoom, tx, ty]
        uniform float uMinHeight;
        uniform float uMaxHeight;
        uniform float uHeightMapSize;
        uniform bool uDemUvExact;
        uniform vec3 uRadii;
        uniform vec3 uSunDirWorld;
        uniform bool uDisableHeightmap;
        uniform int uHeightEncoding; // 0=Float/8-bit, 1=RG16
        uniform vec4 uSourceUvRect; // [subOffX, subOffY, invSub, sourceZoom]
        uniform float uProceduralStrength;
        uniform int uSurfaceMode;
        uniform float uCutawayEnabled;

          varying vec3 vViewSunDir;
          varying vec2 vUv;
          varying vec2 vFaceUv;
          varying vec3 vTangentU;
          varying vec3 vTangentV;
          varying vec3 vRadialDir;
          varying vec3 vViewPosition;
          varying float vLocalDist;
          varying vec3 vLocalSurfacePos;
          varying vec3 vSpherePos;
          varying float vSkirt;

        // Quadratic S2 Warping & analytical derivative d(s2StToUv)/ds
        float s2StToUv(float s) {
          if (s >= 0.5) return (1.0 / 3.0) * (4.0 * s * s - 1.0);
          return (1.0 / 3.0) * (1.0 - 4.0 * (1.0 - s) * (1.0 - s));
        }

        float s2StToUvDeriv(float s) {
          if (s >= 0.5) return (8.0 / 3.0) * s;
          return (8.0 / 3.0) * (1.0 - s);
        }

        void faceUvToXyzAndDerivs(int face, float u, float v, out vec3 sOut, out vec3 dsDuOut, out vec3 dsDvOut) {
          float su = s2StToUv(u);
          float sv = s2StToUv(v);
          float dsu = s2StToUvDeriv(u);
          float dsv = s2StToUvDeriv(v);

          vec3 xyz;
          vec3 dxyzDu;
          vec3 dxyzDv;
          if (face == 0) {
            xyz = vec3(1.0, su, sv);
            dxyzDu = vec3(0.0, dsu, 0.0);
            dxyzDv = vec3(0.0, 0.0, dsv);
          } else if (face == 1) {
            xyz = vec3(-su, 1.0, sv);
            dxyzDu = vec3(-dsu, 0.0, 0.0);
            dxyzDv = vec3(0.0, 0.0, dsv);
          } else if (face == 2) {
            xyz = vec3(-su, -sv, 1.0);
            dxyzDu = vec3(-dsu, 0.0, 0.0);
            dxyzDv = vec3(0.0, -dsv, 0.0);
          } else if (face == 3) {
            xyz = vec3(-1.0, -sv, -su);
            dxyzDu = vec3(0.0, 0.0, -dsu);
            dxyzDv = vec3(0.0, -dsv, 0.0);
          } else if (face == 4) {
            xyz = vec3(sv, -1.0, -su);
            dxyzDu = vec3(0.0, 0.0, -dsu);
            dxyzDv = vec3(dsv, 0.0, 0.0);
          } else {
            xyz = vec3(sv, su, -1.0);
            dxyzDu = vec3(0.0, dsu, 0.0);
            dxyzDv = vec3(dsv, 0.0, 0.0);
          }

          float r = length(xyz);
          vec3 n = xyz / r;
          vec3 dnDu = (dxyzDu - n * dot(dxyzDu, n)) / r;
          vec3 dnDv = (dxyzDv - n * dot(dxyzDv, n)) / r;

          // Proper-rotation swizzle ECEF(x, y, z) -> GLTF(x, z, -y)
          sOut = vec3(n.x, n.z, -n.y);
          dsDuOut = vec3(dnDu.x, dnDu.z, -dnDu.y);
          dsDvOut = vec3(dnDv.x, dnDv.z, -dnDv.y);
        }

        ${SHARED_UNPACK_AND_PROCEDURAL_GLSL}

        // Smooth C2 Cubic B-Spline heightmap upsampling for virtual landing sub-tiles
        #ifdef USE_LANDING_DETAIL
        float sampleHeightBicubic(sampler2D tex, vec2 uv, float texSize) {
          vec2 tc = uv * texSize - 0.5;
          vec2 f = fract(tc);
          vec2 tcBase = tc - f;
          vec2 f2 = f * f;
          vec2 f3 = f2 * f;

          vec2 w0 = (1.0 / 6.0) * (1.0 - f) * (1.0 - f) * (1.0 - f);
          vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
          vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
          vec2 w3 = (1.0 / 6.0) * f3;

          vec2 s0 = w0 + w1;
          vec2 s1 = w2 + w3;
          vec2 t0 = -1.0 + w1 / s0;
          vec2 t1 =  1.0 + w3 / s1;

          vec2 uv0 = (tcBase + 0.5 + t0) / texSize;
          vec2 uv1 = (tcBase + 0.5 + t1) / texSize;

          float h00 = unpackHeight(texture2D(tex, vec2(uv0.x, uv0.y)));
          float h10 = unpackHeight(texture2D(tex, vec2(uv1.x, uv0.y)));
          float h01 = unpackHeight(texture2D(tex, vec2(uv0.x, uv1.y)));
          float h11 = unpackHeight(texture2D(tex, vec2(uv1.x, uv1.y)));

          return (h00 * s0.x + h10 * s1.x) * s0.y + (h01 * s0.x + h11 * s1.x) * s1.y;
        }
        #endif

        void main() {
          vUv = uv;
          int face = int(uTileParams.x + 0.5);
          float zoom = uTileParams.y;
          float tx = uTileParams.z;
          float ty = uTileParams.w;

          float tileUVSize = 1.0 / pow(2.0, zoom);
          float hRange = uMaxHeight - uMinHeight;
          float hDim = max(uHeightMapSize, 4.0);
          float hSpan = max(hDim - 3.0, 1.0);
          float realSourceZoom = uSourceUvRect.w;
          // Exact sub-pixel DEMs (demUvLayout="exact_259" and all Z7-Z12 ROIs) map [0..1] to pixel 1..257 (UV 1.5/259..257.5/259);
          // legacy pre-fix Z0-Z6 tiles resampled an integer-rounded 260-px DEM window into 259 texels (UV 2.5/259..257.5/259).
          bool isIntPaddedDem = !uDemUvExact && realSourceZoom <= 6.5;
          float hInner = isIntPaddedDem ? (hSpan * (hDim / (hDim + 1.0))) : hSpan;

          // 1. DISPLACEMENT (Real DEM + seamless C2 upsampling & staggered procedural 3D craters on close landing approach)
          float u = tx * tileUVSize + uv.x * tileUVSize;
          float v = ty * tileUVSize + uv.y * tileUVSize;
          vFaceUv = vec2(u, v);
          vec3 spherePos;
          vec3 dsDu;
          vec3 dsDv;
          faceUvToXyzAndDerivs(face, u, v, spherePos, dsDu, dsDv);

          vec2 srcUv = uSourceUvRect.xy + vUv * uSourceUvRect.z;
          vec2 hUv = isIntPaddedDem
            ? (vec2(srcUv.x, 1.0 - srcUv.y) * (hDim - 4.0) + 2.5) / hDim
            : (vec2(srcUv.x, 1.0 - srcUv.y) * hSpan + 1.5) / hDim;

          float hNorm = 0.0;
          float h = 0.0;
          if (!uDisableHeightmap) {
            hNorm = unpackHeight(texture2D(uHeightMap, hUv));
            h = uMinHeight + hNorm * hRange;
          }

          float worldScale = length(modelViewMatrix[0].xyz);
          vec4 baseViewPos = modelViewMatrix * vec4(spherePos * (uRadii + h), 1.0);
          float baseLocalDist = length(baseViewPos.xyz) / max(worldScale, 1e-12);

          float rAvg = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
          float radiusScale = max(rAvg / 1737400.0, 1e-4);
          #ifdef USE_LANDING_DETAIL
          // Blend smoothly from bilinear DEM to C2 Cubic B-Spline scaled by real DEM resolution.
          // On sparse Z7..Z12 lunar NAC ROIs (uHasAlbedo == true), uAlbedoMap.a carries the per-pixel
          // procedural gate (0.0 inside ROI -> 1.0 outside ROI). On global Z7+ non-albedo worlds
          // (e.g. Mars Z7), realSourceZoom applies directly across the entire globe (gate = 0.0).
          float procRoiGate = 0.0;
          if (uHasAlbedo && realSourceZoom > 6.5) {
            vec2 albUvV = vec2(srcUv.x, 1.0 - srcUv.y) * uAlbedoUvTransform.x + uAlbedoUvTransform.y;
            procRoiGate = texture2D(uAlbedoMap, albUvV).a;
          }
          float effectiveSourceZoom = mix(realSourceZoom, 6.0, procRoiGate);
          float resScale = exp2(clamp(6.0 - effectiveSourceZoom, -8.0, 4.0));
          if (!uDisableHeightmap && zoom >= 5.5 && baseLocalDist < 90000.0 * resScale * radiusScale) {
            float hBicubic = sampleHeightBicubic(uHeightMap, hUv, hDim);
            float bicubicMix = 1.0 - smoothstep(35000.0 * resScale * radiusScale, 85000.0 * resScale * radiusScale, baseLocalDist);
            // Fade out 4x4 bicubic near S2 cube-face borders (0 or 1) so the outer tap never
            // crosses the bent grid kink into the adjacent cube face's gutter.
            float srcTileUvSize = 1.0 / pow(2.0, realSourceZoom);
            float faceTexelUv = srcTileUvSize / hInner;
            float faceEdgeDist = min(min(u, 1.0 - u), min(v, 1.0 - v));
            bicubicMix *= smoothstep(0.5 * faceTexelUv, 2.0 * faceTexelUv, faceEdgeDist);
            h = uMinHeight + mix(hNorm, hBicubic, bicubicMix) * hRange;
          }
          #endif

          float vWaterMask = 0.0;
          #ifdef USE_EARTH_OCEAN
          if (!uDisableHeightmap) {
            vec2 colorUvV = vec2(srcUv.x, 1.0 - srcUv.y) * uColorUvTransform.x + uColorUvTransform.y;
            vec3 cV = texture2D(uColorMap, colorUvV).rgb;
            vWaterMask = evalEarthWaterMask(cV, h);
            // Flatten negative ocean bathymetry up to 0m sea level, while keeping high-altitude
            // inland lakes (Victoria +1135m, Titicaca +3812m) at their true elevation!
            h = mix(h, max(h, 0.0), vWaterMask);
          }
          #endif

          #ifdef USE_LANDING_DETAIL
          if (!uDisableHeightmap && uProceduralStrength > 0.001 && baseLocalDist < 115000.0 * radiusScale && vWaterMask < 0.99) {
            // Airless Moon gets full sharp lunar crater depth (1.0); weathered/non-albedo worlds (e.g. Mars)
            // get softer wind-eroded craters (0.52) blended into organic rocky terrain instead of punch-out holes.
            float craterWeightV = (uSurfaceMode == 0) ? (uHasAlbedo ? 1.0 : 0.52) : 0.0;
            h += evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y, baseLocalDist, uProceduralStrength, effectiveSourceZoom, radiusScale, craterWeightV) * (1.0 - vWaterMask);
          }
          #endif

          // Skirt vertices drop radially inward (1.2% of tile arc width, scaled cleanly to body size) to seal
          // any hairline crack even across Z10<->Z12 LOD transitions on steep cliffs.
          // When the 1/8 interior cutaway is active, suppress skirts along the 3 cutaway planes
          // (x=0, y=0, z=0) so radial skirts never lie coplanar & Z-fight with the cutaway walls.
          float cutawaySkirtMask =
            (uCutawayEnabled > 0.5 && spherePos.x > -0.002 && spherePos.y > -0.002 && spherePos.z > -0.002)
              ? 0.0
              : 1.0;
          float skirtDrop = aSkirt * cutawaySkirtMask * max(tileUVSize * rAvg * 0.012, 8.0 * radiusScale);
          vec4 localPos = vec4(spherePos * (uRadii + h - skirtDrop), 1.0);
          vLocalSurfacePos = spherePos * (uRadii + h);
          vSkirt = aSkirt;
          vec4 vPosition = modelViewMatrix * localPos;
          vViewPosition = -vPosition.xyz;
          vLocalDist = length(vPosition.xyz) / max(worldScale, 1e-12);
          gl_Position = projectionMatrix * vPosition;
          #include <logdepthbuf_vertex>

          // 2. PASS EXACT ANALYTICAL S2 TANGENT BASIS TO FRAGMENT SHADER (meters per heightmap texel)
          // Extract pure unit-scale view-space rotation (column-normalized mat3(modelViewMatrix)) instead of
          // Three.js normalMatrix: in Main Sim where S2 globes are scaled by ~1e-9 (meters -> AU scene units),
          // normalMatrix has magnitude ~1e9, causing cross(dPu, dPv) and detS (~1e51) to overflow float32!
          mat3 mvRot = mat3(
            normalize(modelViewMatrix[0].xyz),
            normalize(modelViewMatrix[1].xyz),
            normalize(modelViewMatrix[2].xyz)
          );
          float uStep = tileUVSize / hInner;
          vec3 rEff = uRadii + h;
          vTangentU = mvRot * ((dsDu * uStep) * rEff);
          vTangentV = mvRot * ((dsDv * uStep) * rEff);
          vRadialDir = mvRot * spherePos;
          vSpherePos = spherePos;

          vViewSunDir = (viewMatrix * vec4(uSunDirWorld, 0.0)).xyz;
        }
      `,
      fragmentShader: `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D uHeightMap;
        uniform sampler2D uColorMap;
        uniform sampler2D uAlbedoMap;
        uniform bool uHasAlbedo;
        uniform float uMinHeight;
        uniform float uMaxHeight;
        uniform float uHeightMapSize;
        uniform bool uDemUvExact;
        uniform bool uDisableHeightmap;
        uniform int uHeightEncoding;
        uniform vec4 uTileParams; // [face, zoom, tx, ty]
        uniform float uPolarUvMode; // 0-8: UV transformations for polar faces
        uniform float uSunIntensity;
        uniform float uAmbientIntensity;
        uniform float uHeadlampIntensity;
        uniform vec3 uHeadlampColor;
        uniform float uOpacity;
        uniform bool uShowNormals;
        uniform bool uColorByLevel;
        uniform vec3 uLevelColor;
        uniform bool uEnablePanSharpening;
        uniform vec2 uColorUvTransform;
        uniform vec2 uAlbedoUvTransform;
        uniform float uColorMapSize;
        uniform float uAlbedoMapSize;
        uniform float uColorSmoothness;
        uniform float uRoughness;
        uniform float uRegolithFactor;
        uniform float uReliefStrength;
        uniform float uNormalSharpness;
        uniform float uMicroBumpStrength;
        uniform float uSelfShadowStrength;
        uniform vec3 uRadii;
        uniform sampler2D uDetailMap;
        uniform bool uHasDetailMap;
        uniform float uDetailStrength;
        uniform vec4 uSourceUvRect;
        uniform float uProceduralStrength;
        uniform int uSurfaceMode;
        uniform float uTime;
        uniform vec4 uEclipseOccluder;
        uniform vec3 uEclipseSunDirLocal;
        uniform vec3 uEclipseParams;
        uniform float uCutawayEnabled;
        #ifdef USE_EARTH_OCEAN
        uniform sampler2D uNightLightsMap;
        uniform bool uHasNightLights;
        uniform bool uHasPerTileNightLights;
        uniform float uNightLightsIntensity;
        uniform sampler2D uCloudMap;
        uniform bool uHasCloudMap;
        uniform sampler2D uLiveCloudMap;
        uniform bool uUseLiveClouds;
        uniform float uCloudDrift;
        uniform float uCloudShadowStrength;
        uniform sampler2D uSeasonsMap;
        uniform bool uHasSeasonsMap;
        uniform float uSeasonMonth;
        #endif

        varying vec3 vViewSunDir;
        varying vec2 vUv;
        varying vec2 vFaceUv;
        varying vec3 vTangentU;
        varying vec3 vTangentV;
        varying vec3 vRadialDir;
        varying vec3 vViewPosition;
        varying float vLocalDist;
        varying vec3 vLocalSurfacePos;
        varying vec3 vSpherePos;
        varying float vSkirt;

        ${SHARED_UNPACK_AND_PROCEDURAL_GLSL}

        #ifdef USE_EARTH_OCEAN
        // Samples a single month cell (mIdx in 0..11) from the 4x3 padded 4096x2048 NASA BMNG seasonal atlas.
        // Each 1024x512 cell has a 4-px periodic/clamped gutter (inner 1016x504) -> zero seam or cross-month bleed!
        vec3 sampleEarthSeason(float mIdx, float eqU, float eqV) {
          float col = mod(mIdx, 4.0);
          float row = floor(mIdx * 0.25);
          vec2 px = vec2(col * 1024.0 + 4.5 + eqU * 1015.0, row * 512.0 + 4.5 + eqV * 503.0);
          return texture2D(uSeasonsMap, px / vec2(4096.0, 2048.0)).rgb;
        }
        #endif

        // Fast 4-tap GPU Cubic B-Spline texture filter (Sigg & Hadwiger 2005)
        vec4 sampleBicubicBSpline(sampler2D tex, vec2 uv, float texSize) {
          vec2 tc = uv * texSize - 0.5;
          vec2 f = fract(tc);
          vec2 tcBase = tc - f;

          vec2 f2 = f * f;
          vec2 f3 = f2 * f;

          vec2 w0 = (1.0 / 6.0) * (1.0 - f) * (1.0 - f) * (1.0 - f);
          vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
          vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
          vec2 w3 = (1.0 / 6.0) * f3;

          vec2 s0 = w0 + w1;
          vec2 s1 = w2 + w3;
          vec2 t0 = -1.0 + w1 / s0;
          vec2 t1 =  1.0 + w3 / s1;

          vec2 uv0 = (tcBase + 0.5 + t0) / texSize;
          vec2 uv1 = (tcBase + 0.5 + t1) / texSize;

          vec4 c00 = texture2D(tex, vec2(uv0.x, uv0.y));
          vec4 c10 = texture2D(tex, vec2(uv1.x, uv0.y));
          vec4 c01 = texture2D(tex, vec2(uv0.x, uv1.y));
          vec4 c11 = texture2D(tex, vec2(uv1.x, uv1.y));

          return (c00 * s0.x + c10 * s1.x) * s0.y + (c01 * s0.x + c11 * s1.x) * s1.y;
        }

        // Smooth color sampling:
        // 0.0      -> standard hardware bilinear
        // 0.0..1.0 -> blend toward C2 Cubic B-Spline
        // 1.0..3.0 -> wider shift-invariant de-blocking filter (melts 4x4 ETC1S blocks inside 4px gutter)
        vec4 sampleColorSmooth(sampler2D tex, vec2 uv, float texSize, float smoothness) {
          vec4 result = texture2D(tex, uv);
          if (smoothness > 0.001) {
            vec4 cubic = sampleBicubicBSpline(tex, uv, texSize);
            if (smoothness < 1.0) {
              result = mix(result, cubic, smoothness);
            } else {
              float extra = min(smoothness - 1.0, 2.0);
              float r = extra * 1.25 / texSize;
              // 4 diagonal hardware-bilinear taps match an 8-tap ring at 33% lower texture bandwidth
              vec4 ring = (
                texture2D(tex, uv + vec2( r,  r)) +
                texture2D(tex, uv + vec2(-r,  r)) +
                texture2D(tex, uv + vec2( r, -r)) +
                texture2D(tex, uv + vec2(-r, -r))
              ) * 0.25;
              result = mix(cubic, ring, min(extra * 0.65, 0.8));
            }
          }
          return result;
        }

        // Seamless power-of-2 detail octave sample (RG = tangent normal XY, B = zero-mean grain).
        // Because scale = 2^(oct - zoom) is an exact integer >= 4 across every tile,
        // both unrotated and 90-deg-rotated UVs match seamlessly across all tile and LOD borders
        // while preserving full float32 precision down to centimeter landing altitudes.
        void sampleRegolithOctave(
          vec2 baseUv,
          float oct,
          float zoom,
          float parity,
          vec3 tU,
          vec3 tV,
          out vec3 nPerturb,
          out float grain
        ) {
          float scale = exp2(clamp(oct - zoom, 0.0, 12.0));
          vec2 p = baseUv * scale;
          bool rot90 = parity > 0.5;
          vec2 uv = rot90 ? vec2(p.y, -p.x) : p;
          vec3 d = texture2D(uDetailMap, uv).rgb * 2.0 - 1.0;

          // Match tangent-space derivative rotation exactly so sunlight stays physically aligned
          float du = rot90 ? -d.y : d.x;
          float dv = rot90 ?  d.x : d.y;
          nPerturb = -(tU * du + tV * dv);
          grain = d.z;
        }

        void main() {
          #include <logdepthbuf_fragment>
          if (uCutawayEnabled > 0.5) {
            if (vSpherePos.x > 0.0 && vSpherePos.y > 0.0 && vSpherePos.z > 0.0) {
              discard;
            }
            if (vSkirt > 0.001 && vSpherePos.x > -0.002 && vSpherePos.y > -0.002 && vSpherePos.z > -0.002) {
              discard;
            }
          }

          // Map tile-local vUv into real source tile UV space (identity for real tiles)
          vec2 srcUv = uSourceUvRect.xy + vUv * uSourceUvRect.z;

          // Face-specific UV transformation for polar faces (computed once for albedo + color)
          int face = int(uTileParams.x + 0.5);
          int polarMode = int(uPolarUvMode + 0.5);
          vec2 texUv = vec2(srcUv.x, 1.0 - srcUv.y);
          vec2 detailUv = vec2(vUv.x, 1.0 - vUv.y);

          if (face == 2 || face == 5) {
            if (polarMode == 0) texUv = vec2(srcUv.x, 1.0 - srcUv.y);
            else if (polarMode == 1) texUv = vec2(srcUv.x, srcUv.y);
            else if (polarMode == 2) texUv = vec2(1.0 - srcUv.x, srcUv.y);
            else if (polarMode == 3) texUv = vec2(1.0 - srcUv.x, 1.0 - srcUv.y);
            else if (polarMode == 4) texUv = vec2(srcUv.y, srcUv.x);
            else if (polarMode == 5) texUv = vec2(1.0 - srcUv.y, srcUv.x);
            else if (polarMode == 6) texUv = vec2(srcUv.y, 1.0 - srcUv.x);
            else if (polarMode == 7) texUv = vec2(1.0 - srcUv.y, 1.0 - srcUv.x);
            else if (polarMode == 8) {
              gl_FragColor = vec4(vUv.x, vUv.y, 0.0, 1.0);
              return;
            }
          }

          // Fetch albedo once (shared by ROI procedural gate + pan-sharpening to avoid duplicate fetch)
          vec2 albedoUv = texUv * uAlbedoUvTransform.x + uAlbedoUvTransform.y;
          vec4 albedoSample = uHasAlbedo ? texture2D(uAlbedoMap, albedoUv) : vec4(1.0);

          // 1. PER-FRAGMENT CRISP HYBRID DEM NORMALS (Half-Texel + 3x3 Scharr) + S2 CUBE-EDGE CONTINUITY
          vec3 normal;
          float fHDim = max(uHeightMapSize, 4.0);
          float fHSpan = max(fHDim - 3.0, 1.0);
          float fRealSourceZoom = uSourceUvRect.w;
          bool fIsIntPaddedDem = !uDemUvExact && fRealSourceZoom <= 6.5;
          float fHInner = fIsIntPaddedDem ? (fHSpan * (fHDim / (fHDim + 1.0))) : fHSpan;
          vec2 fHUv = fIsIntPaddedDem
            ? (vec2(srcUv.x, 1.0 - srcUv.y) * (fHDim - 4.0) + 2.5) / fHDim
            : (vec2(srcUv.x, 1.0 - srcUv.y) * fHSpan + 1.5) / fHDim;
          float fTs = 1.0 / fHDim;
          float fHRange = uMaxHeight - uMinHeight;
          float fBaseHeightMeters = 0.0;
          float fCurvContrast = 1.0;

          if (uDisableHeightmap) {
            normal = normalize(cross(vTangentU, vTangentV));
          } else {
            float hDim = fHDim;
            float hInner = fHInner;
            float realSourceZoomF = fRealSourceZoom;
            vec2 hUv = fHUv;
            float ts = fTs;
            float hRange = fHRange;
            float hCenterNorm = unpackHeight(texture2D(uHeightMap, hUv));
            fBaseHeightMeters = uMinHeight + hCenterNorm * hRange;

            // Note: +u is +ts in hUv.x; +v (higher vUv.y) is -ts in hUv.y
            float h_mu_pv = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts, -ts)));
            float h_0_pv  = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0, -ts)));
            float h_pu_pv = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts, -ts)));

            float h_mu_0  = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts, 0.0)));
            float h_pu_0  = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts, 0.0)));

            float h_mu_mv = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts,  ts)));
            float h_0_mv  = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0,  ts)));
            float h_pu_mv = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts,  ts)));

            // Smooth 3x3 Scharr slope (2-texel span)
            float duScharr = ((3.0 * h_pu_mv + 10.0 * h_pu_0 + 3.0 * h_pu_pv) -
                              (3.0 * h_mu_mv + 10.0 * h_mu_0 + 3.0 * h_mu_pv)) * (hRange / 32.0) * uSourceUvRect.z;
            float dvScharr = ((3.0 * h_mu_pv + 10.0 * h_0_pv + 3.0 * h_pu_pv) -
                              (3.0 * h_mu_mv + 10.0 * h_0_mv + 3.0 * h_pu_mv)) * (hRange / 32.0) * uSourceUvRect.z;

            // Tight Half-Texel central difference (+/-0.5 texel = 1-texel span) + zero-fetch DEM Slope Unsharp Mask:
            // (duHalf - duScharr) isolates real high-frequency crater rims, terrace steps & central peaks directly
            // from LOLA/MOLA elevation data while staying 0 on flat plains!
            float du = duScharr;
            float dv = dvScharr;
            float srcTileUvSizeF = 1.0 / pow(2.0, realSourceZoomF);
            float faceTexelUvF = srcTileUvSizeF / hInner;
            float faceEdgeC = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
            float curvEdgeAtten = smoothstep(0.0, 2.0 * faceTexelUvF, faceEdgeC);
            if (uNormalSharpness > 0.001) {
              float hs = 0.5 * ts;
              float h_pu_h = unpackHeight(texture2D(uHeightMap, hUv + vec2( hs, 0.0)));
              float h_mu_h = unpackHeight(texture2D(uHeightMap, hUv + vec2(-hs, 0.0)));
              float h_pv_h = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0, -hs)));
              float h_mv_h = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0,  hs)));
              float duHalf = (h_pu_h - h_mu_h) * hRange * uSourceUvRect.z;
              float dvHalf = (h_pv_h - h_mv_h) * hRange * uSourceUvRect.z;
              float sharp = clamp(uNormalSharpness, 0.0, 1.0);
              float unsharp = sharp * 0.52 * curvEdgeAtten;
              du = mix(duScharr, duHalf, sharp) + (duHalf - duScharr) * unsharp;
              dv = mix(dvScharr, dvHalf, sharp) + (dvHalf - dvScharr) * unsharp;
            }

            // S2 CUBE-FACE BOUNDARY CONTINUITY (Exact Gram-Schmidt Identity):
            // Across any S2 cube-face edge (vFaceUv.x or .y near 0 or 1), the two faces' cross-edge
            // tangents bend symmetrically: T_vA = T_perp + k*T_u and T_vB = T_perp - k*T_u, so the
            // centered height difference across the shared gutter lies strictly along T_perp = 0.5*(T_vA + T_vB)!
            // Orthogonalizing the cross-edge tangent to the edge tangent within ~1.2 source texels of
            // each cube-face edge makes dPu, dPv, and normal 100% mathematically identical on both faces
            // with ZERO extra texture fetches and ZERO curvature lag across crater rims.
            float wFaceU = clamp(1.0 - min(vFaceUv.x, 1.0 - vFaceUv.x) / faceTexelUvF, 0.0, 1.0);
            float wFaceV = clamp(1.0 - min(vFaceUv.y, 1.0 - vFaceUv.y) / faceTexelUvF, 0.0, 1.0);
            vec3 effTanU = vTangentU;
            vec3 effTanV = vTangentV;
            if (wFaceV > 0.001) {
              float uu = max(dot(vTangentU, vTangentU), 1e-12);
              vec3 tanVPerp = vTangentV - vTangentU * (dot(vTangentV, vTangentU) / uu);
              effTanV = mix(vTangentV, tanVPerp, wFaceV);
            }
            if (wFaceU > 0.001) {
              float vv = max(dot(vTangentV, vTangentV), 1e-12);
              vec3 tanUPerp = vTangentU - vTangentV * (dot(vTangentU, vTangentV) / vv);
              effTanU = mix(vTangentU, tanUPerp, wFaceU);
            }

            // Add exact zoom-invariant physical slopes from 3D procedural hills & micro-craters on close landing approach
            #ifdef USE_LANDING_DETAIL
            float fragRadiusScale = max(((uRadii.x + uRadii.y + uRadii.z) / 3.0) / 1737400.0, 1e-4);
            if (uProceduralStrength > 0.001 && vLocalDist < 115000.0 * fragRadiusScale) {
              float zoom = uTileParams.y;
              float tx = uTileParams.z;
              float ty = uTileParams.w;

              // Compute physical meters per tile-texel (scale-invariant via vRadialDir) so finite-difference
              // normals match seamlessly across L6, L7, L8..L11 with zero subdivision pop!
              float radialLen = max(length(vRadialDir), 1e-12);
              float texelMetersU = max(length(vTangentU) / radialLen, 0.01 * fragRadiusScale);
              float texelMetersV = max(length(vTangentV) / radialLen, 0.01 * fragRadiusScale);
              float stepMeters = clamp(vLocalDist * 0.0005, 0.35 * fragRadiusScale, 16.0 * fragRadiusScale);
              float stepTexU = stepMeters / texelMetersU;
              float stepTexV = stepMeters / texelMetersV;
              float epsU = stepTexU / hInner;
              float epsV = stepTexV / hInner;

              float realSourceZoom = uSourceUvRect.w;
              float procRoiGateF = (uHasAlbedo && realSourceZoom > 6.5) ? albedoSample.a : 0.0;
              float effectiveSourceZoom = mix(realSourceZoom, 6.0, procRoiGateF);
              float craterWeightF = (uSurfaceMode == 0) ? (uHasAlbedo ? 1.0 : 0.52) : 0.0;
              // 3-tap forward difference (25% smaller FXC IR & faster fragment cost than 4-tap central diff)
              if (effectiveSourceZoom < 11.5 || vLocalDist < 2200.0 * fragRadiusScale) {
                float hp_0  = evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y, vLocalDist, uProceduralStrength, effectiveSourceZoom, fragRadiusScale, craterWeightF);
                float hp_pu = evalProceduralLandingHeight(zoom, tx, ty, vUv.x + epsU, vUv.y, vLocalDist, uProceduralStrength, effectiveSourceZoom, fragRadiusScale, craterWeightF);
                float hp_pv = evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y + epsV, vLocalDist, uProceduralStrength, effectiveSourceZoom, fragRadiusScale, craterWeightF);
                du += (hp_pu - hp_0) / stepTexU;
                dv += (hp_pv - hp_0) / stepTexV;
                // Note: do NOT add procedural crater depth into fBaseHeightMeters for uHeightMap-only
                // raymarch selfShadow, because uHeightMap doesn't contain procedural bowls (which would
                // cast false shadows across sunlit crater floors).
              }
            }
            #endif

            vec3 dPu = effTanU + vRadialDir * (du * uReliefStrength);
            vec3 dPv = effTanV + vRadialDir * (dv * uReliefStrength);
            normal = normalize(cross(dPu, dPv));

            // Subtle zoom-invariant Crater Rim Curvature & Cavity AO (0 extra texture fetches!):
            // Convex crater rims catch slightly more light; concave wall toes / bowl floors darken slightly.
            float radialLenC = max(length(vRadialDir), 1e-12);
            float srcTexelMeters = max(
              0.5 * (length(vTangentU) + length(vTangentV)) / (radialLenC * max(uSourceUvRect.z, 1e-4)),
              1.0
            );
            float laplacianM = (hCenterNorm - 0.25 * (h_pu_0 + h_mu_0 + h_0_pv + h_0_mv)) * hRange;
            float curvNorm = clamp(laplacianM / max(srcTexelMeters * 0.20, 1.5), -1.0, 1.0);
            fCurvContrast = 1.0 + curvNorm * 0.22 * curvEdgeAtten;
          }

          // 2. COLOR & ALBEDO PAN-SHARPENING (+ LUMINANCE MICRO-BUMP & ZOOM-ADAPTIVE CHROMA DE-BLOCKING)
          const vec3 W = vec3(0.2126, 0.7152, 0.0722);
          vec2 colorUv = texUv * uColorUvTransform.x + uColorUvTransform.y;
          float zoomOversample = 1.0 / max(uSourceUvRect.z, 1e-4);
          bool isLunarAlbedo = uHasAlbedo && (uSurfaceMode == 0);
          float effSmooth = isLunarAlbedo ? uColorSmoothness : min(uColorSmoothness * 0.25, 0.75);

          // Compute Earth water mask FIRST on unwarped colorUv so coastlines stay geographically exact!
          // Uses a compact 4-tap (2x2) C1 Hermite filter on 4x4 ETC1S block centers + full-res 1x1
          // luminance pinning: identical silky-smooth shorelines with 5x faster D3D11/ANGLE shader compile!
          float waterMask = 0.0;
          #ifdef USE_EARTH_OCEAN
          {
            float texSz = max(uColorMapSize, 64.0);
            float step4 = 4.0 / texSz;
            vec2 bc4 = (colorUv * texSz) / 4.0 - 0.5;
            vec2 i4 = floor(bc4);
            vec2 f4 = fract(bc4);
            vec2 s4 = f4 * f4 * (3.0 - 2.0 * f4); // C1 smoothstep Hermite weights
            vec2 uv00 = (i4 + 0.5) * step4;

            float b00 = evalEarthWaterMask(texture2D(uColorMap, uv00).rgb, fBaseHeightMeters);
            float b10 = evalEarthWaterMask(texture2D(uColorMap, uv00 + vec2(step4, 0.0)).rgb, fBaseHeightMeters);
            float b01 = evalEarthWaterMask(texture2D(uColorMap, uv00 + vec2(0.0, step4)).rgb, fBaseHeightMeters);
            float b11 = evalEarthWaterMask(texture2D(uColorMap, uv00 + vec2(step4, step4)).rgb, fBaseHeightMeters);
            float maskBlock = mix(mix(b00, b10, s4.x), mix(b01, b11, s4.x), s4.y);

            vec3 linRgbCenter = texture2D(uColorMap, colorUv).rgb;
            float maskFine = evalEarthWaterMask(linRgbCenter, fBaseHeightMeters);
            float coarseWeight = smoothstep(1.1, 4.0, zoomOversample);
            float maskAvg = mix(maskFine, maskBlock, coarseWeight);

            // Pin shoreline cleanly using full-res 1x1 luminance AND eliminate dark ocean-contaminated
            // shoreline fringes (where bright desert sand bleeds Red into dark ocean pixels in ETC1S/bilinear).
            float lum1x1 = dot(linRgbCenter, W);
            float lumWater = smoothstep(0.062, 0.014, lum1x1);
            float nearCoastSea = smoothstep(0.02, 0.25, max(maskBlock, maskFine)) * smoothstep(35.0, 2.0, fBaseHeightMeters);
            float inCoastBand = smoothstep(0.02, 0.35, maskAvg) * (1.0 - smoothstep(0.65, 0.98, maskAvg));
            float combinedMask = mix(maskAvg, lumWater, inCoastBand * 0.62 * coarseWeight);
            // Any dark pixel (lum < ~0.045) immediately adjacent to sea at coastal elevation is ocean,
            // preventing pitch-black jagged outlines around desert coastlines & islands (e.g. Kerkennah/Djerba).
            combinedMask = max(combinedMask, lumWater * nearCoastSea);

            float coastWobble = 0.0;
            if (zoomOversample > 2.0 && inCoastBand > 0.01) {
              vec2 cw1 = procGridCoord(12.0, uTileParams.y, uTileParams.z, uTileParams.w, vUv.x, vUv.y);
              coastWobble = procValueNoise(cw1, 41.0) * 0.04 * smoothstep(2.0, 8.0, zoomOversample);
            }
            waterMask = smoothstep(0.20, 0.72, combinedMask + coastWobble);
          }
          #endif

          // Mid-frequency Fractal UV Domain Warping on deep virtual zoom (L7-L11, non-albedo worlds & Earth land):
          // Organically breaks up blurry coarse biome/geology color borders into natural fractal edges using
          // real neighboring terrain colors so color transitions match the crispness of the micro-detail!
          vec2 sampleColorUv = colorUv;
          float midFbm = 0.0;
          #if defined(USE_LANDING_DETAIL) && !defined(USE_HAS_ALBEDO)
          if (zoomOversample > 1.35 && waterMask < 0.02) {
            float warpFade = smoothstep(1.35, 5.5, zoomOversample);
            float faceEdgeW = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
            float tileEdgeW = min(min(srcUv.x, 1.0 - srcUv.x), min(srcUv.y, 1.0 - srcUv.y));
            float safeWarp = warpFade * smoothstep(0.0, 0.0025, faceEdgeW) * smoothstep(0.0, 0.015, tileEdgeW);
            #ifdef USE_EARTH_OCEAN
            safeWarp *= (1.0 - smoothstep(0.0, 0.02, waterMask));
            #endif
            if (safeWarp > 0.001) {
              float zWarp = uTileParams.y;
              float txW = uTileParams.z;
              float tyW = uTileParams.w;
              float baseOct = uSourceUvRect.w + 7.0;
              vec2 gW1 = procGridCoord(baseOct, zWarp, txW, tyW, vUv.x, vUv.y);
              vec2 gW2 = procGridCoord(baseOct + 2.0, zWarp, txW, tyW, vUv.x, vUv.y);
              float wx1 = procValueNoise(gW1, 13.0);
              float wy1 = procValueNoise(gW1, 29.0);
              float wx2 = procValueNoise(gW2 + vec2(wx1, wy1) * 0.45, 57.0);
              float wy2 = procValueNoise(gW2 + vec2(-wy1, wx1) * 0.45, 83.0);
              vec2 warpVec = vec2(wx1 * 0.68 + wx2 * 0.32, wy1 * 0.68 + wy2 * 0.32);
              midFbm = wx2 * 0.6 + wy1 * 0.4;
              float maxDispUv = 0.95 / max(uColorMapSize, 64.0);
              sampleColorUv = clamp(
                colorUv + warpVec * (maxDispUv * safeWarp),
                vec2(uColorUvTransform.y),
                vec2(uColorUvTransform.y + uColorUvTransform.x)
              );
            }
          }
          #endif

          vec4 texColor = sampleColorSmooth(uColorMap, sampleColorUv, uColorMapSize, effSmooth);
          vec3 finalColor = texColor.rgb;
          #ifdef USE_EARTH_OCEAN
          if (waterMask > 0.001) {
            float shoreRim = smoothstep(0.02, 0.40, waterMask) * (1.0 - smoothstep(0.40, 0.85, waterMask));
            finalColor *= (1.0 + shoreRim * 0.85);
          }
          #endif

          #ifdef USE_HAS_ALBEDO
            if (uEnablePanSharpening) {
              vec4 albedo = albedoSample;
              float lumC = dot(finalColor, W);
              float lumA = dot(albedo.rgb, W);

              // At ultra-close landing altitudes (<45 km), gently suppress upscaled 8K ETC1S chroma blotches
              // and lean more on the high-res linear albedo to keep L6 parent borders clean.
              float closeBlend = 1.0 - smoothstep(5000.0, 45000.0, vLocalDist);
              finalColor = mix(finalColor, vec3(lumC), closeBlend * 0.45);

              // Albedo is linear reflectance (0..1); compress dynamic range gently and transfer detail to color
              float detailedLuma = pow(max(lumA, 0.0), 0.55);
              float ratio = detailedLuma / max(lumC, 0.002);
              float panMix = mix(0.65, 0.85, closeBlend);
              ratio = mix(1.0, ratio, panMix);
              ratio = clamp(ratio, 0.5, 2.2);
              finalColor *= ratio;
            }

            // High-frequency micro-bump + zero-fetch Unsharp Mask from 512px LRO WAC albedo (2x sharper than DEM!)
            if (uMicroBumpStrength > 0.001) {
              float aStep = 0.65 / max(uAlbedoMapSize, 64.0);
              float a_pu = dot(texture2D(uAlbedoMap, albedoUv + vec2( aStep, 0.0)).rgb, W);
              float a_mu = dot(texture2D(uAlbedoMap, albedoUv + vec2(-aStep, 0.0)).rgb, W);
              float a_pv = dot(texture2D(uAlbedoMap, albedoUv + vec2(0.0, -aStep)).rgb, W);
              float a_mv = dot(texture2D(uAlbedoMap, albedoUv + vec2(0.0,  aStep)).rgb, W);

              // Attenuate right on S2 cube-face boundaries (~2 source texels) AND tile borders (~1.5 color texels)
              // so independent 4x4 KTX2/ETC1S block borders never get amplified into a faint hairline seam!
              float srcTileUvSizeA = 1.0 / pow(2.0, fRealSourceZoom);
              float faceTexelUvA = srcTileUvSizeA / max(uAlbedoMapSize - 8.0, 64.0);
              float faceEdgeMin = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float tileEdgeMinA = min(min(srcUv.x, 1.0 - srcUv.x), min(srcUv.y, 1.0 - srcUv.y));
              float edgeAtten =
                smoothstep(0.0, 2.0 * faceTexelUvA, faceEdgeMin) *
                smoothstep(0.0, 1.5 / max(uAlbedoMapSize, 64.0), tileEdgeMinA);
              float dAu = (a_pu - a_mu) * uMicroBumpStrength * edgeAtten;
              float dAv = (a_pv - a_mv) * uMicroBumpStrength * edgeAtten;
              normal = normalize(normal - normalize(vTangentU) * dAu - normalize(vTangentV) * dAv);

              // Subtle real-albedo unsharp mask (0 extra texture fetches!): sharpens crater-wall terraces & rays
              float lumCenterA = dot(albedoSample.rgb, W);
              float lumAvgA = 0.25 * (a_pu + a_mu + a_pv + a_mv);
              float aSharp = clamp((lumCenterA - lumAvgA) * 1.45 * edgeAtten, -0.18, 0.22);
              finalColor *= (1.0 + aSharp);
            }
          #else
            // Non-Moon planetary bodies:
            // 1. Zoom-adaptive Chroma De-Blocking melts 4x4 ETC1S color blotches on close virtual zoom (L7-L11)
            //    while keeping luminance structure razor-sharp!
            if (zoomOversample > 1.25 && uColorSmoothness > 0.25) {
              float chromaBlend = smoothstep(1.25, 4.5, zoomOversample) * 0.88;
              float rC = clamp(log2(zoomOversample) * 1.15, 0.8, 3.2) / max(uColorMapSize, 64.0);
              vec3 cRing = (
                texture2D(uColorMap, sampleColorUv + vec2( rC,  rC)).rgb +
                texture2D(uColorMap, sampleColorUv + vec2(-rC,  rC)).rgb +
                texture2D(uColorMap, sampleColorUv + vec2( rC, -rC)).rgb +
                texture2D(uColorMap, sampleColorUv + vec2(-rC, -rC)).rgb
              ) * 0.25;
              float lumSharp = dot(finalColor, W);
              float lumRing = dot(cRing, W);
              vec3 chromaSharp = finalColor - vec3(lumSharp);
              vec3 chromaSmooth = cRing - vec3(lumRing);
              finalColor = max(vec3(0.0), vec3(lumSharp) + mix(chromaSharp, chromaSmooth, chromaBlend));
            }

            // 2. High-frequency Luminance Micro-Bump + Unsharp Mask from 512px uColorMap (brings Mars,
            //    Mercury, Ceres, Vesta, Phobos & all moons up to lunar crispness!)
            // On Earth, fade micro-bump cleanly out before the shoreline so land-vs-water contrast never
            // creates an artificial embossed rim along beaches.
            float landWeight = (uSurfaceMode == 1) ? smoothstep(0.35, 0.0, waterMask) : (1.0 - waterMask);
            if (uMicroBumpStrength > 0.001 && landWeight > 0.01) {
              float cStep = 0.65 / max(uColorMapSize, 64.0);
              float c_pu = dot(texture2D(uColorMap, sampleColorUv + vec2( cStep, 0.0)).rgb, W);
              float c_mu = dot(texture2D(uColorMap, sampleColorUv + vec2(-cStep, 0.0)).rgb, W);
              float c_pv = dot(texture2D(uColorMap, sampleColorUv + vec2(0.0, -cStep)).rgb, W);
              float c_mv = dot(texture2D(uColorMap, sampleColorUv + vec2(0.0,  cStep)).rgb, W);

              // Attenuate cleanly within ~2 source texels of S2 cube-face boundaries (avoiding wide
              // 26-texel blur bands at Z7) and ~1.5 texels of each tile border so ETC1S 4x4 block edges
              // are never amplified by micro-bump/unsharp-mask into a faint hairline tile seam!
              float srcTileUvSizeC = 1.0 / pow(2.0, fRealSourceZoom);
              float faceTexelUvC = srcTileUvSizeC / max(uColorMapSize - 8.0, 64.0);
              float faceEdgeMin = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float tileEdgeMinC = min(min(srcUv.x, 1.0 - srcUv.x), min(srcUv.y, 1.0 - srcUv.y));
              float edgeAtten =
                smoothstep(0.0, 2.0 * faceTexelUvC, faceEdgeMin) *
                smoothstep(0.0, 1.5 / max(uColorMapSize, 64.0), tileEdgeMinC) *
                landWeight;
              // Gently soften color micro-bump only at deep virtual oversampling so real L6/L5 details stay razor-sharp
              float oversampleAtten = 1.0 - smoothstep(5.0, 22.0, zoomOversample) * 0.42;
              float dCu = (c_pu - c_mu) * uMicroBumpStrength * edgeAtten * oversampleAtten;
              float dCv = (c_pv - c_mv) * uMicroBumpStrength * edgeAtten * oversampleAtten;
              normal = normalize(normal - normalize(vTangentU) * dCu - normalize(vTangentV) * dCv);

              float lumCenterC = dot(texColor.rgb, W);
              float lumAvgC = 0.25 * (c_pu + c_mu + c_pv + c_mv);
              float cSharp = clamp((lumCenterC - lumAvgC) * 1.55 * edgeAtten * oversampleAtten, -0.18, 0.24);
              finalColor *= (1.0 + cSharp);
            }
          #endif

          // 2b. ALTITUDE-ADAPTIVE MULTI-OCTAVE PROCEDURAL MICRO-DETAIL (masked off Earth oceans!)
          if (uHasDetailMap && uDetailStrength > 0.001 && waterMask < 0.99) {
            float viewDist = vLocalDist;
            float planetR = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
            float relDist = viewDist / max(planetR, 1.0);
            vec3 rHatD = normalize(vRadialDir);
            float wallSlope = sqrt(max(0.0, 1.0 - pow(clamp(dot(normal, rHatD), -1.0, 1.0), 2.0)));
            float slopeBoost = smoothstep(0.14, 0.42, wallSlope);

            // Base detail ramps in smoothly as imagery texels approach screen resolution;
            // scale fade distance for global Z7+ worlds so real 81m/px imagery stays pristine twice as close.
            float detailResScale = exp2(-clamp(uSourceUvRect.w - 6.0, 0.0, 4.0));
            float baseFade = 1.0 - smoothstep(0.018 * detailResScale, 0.15 * detailResScale, relDist);
            float wallFade = (1.0 - smoothstep(0.03 * detailResScale, 0.22 * detailResScale, relDist)) * slopeBoost;
            float detailFade = max(baseFade, wallFade * 0.75) * (1.0 - waterMask);

            if (detailFade > 0.001) {
              float zoom = uTileParams.y;
              float faceArc = planetR * 1.5707963;
              // For non-albedo rocky worlds & Earth land, match crisp pixel-scale detail (~2.2x finer)
              // so L7-L11 virtual views stay razor-crisp instead of clamping to coarse tile scale!
              float freqDistMult = (!isLunarAlbedo && uSurfaceMode <= 1) ? 0.18 : 0.44;
              float logFreq = clamp(log2(faceArc / max(viewDist * freqDistMult, 1.8)), 8.0, 22.0);

              float octIdx = floor(logFreq * 0.5);
              float octFrac = fract(logFreq * 0.5);
              float octA = octIdx * 2.0;
              float octB = octA + 2.0;
              float octC = octA + 4.0;

              float wA = (1.0 - octFrac) * 0.58;
              float wB = 0.42;
              float wC = octFrac * 0.22;

              float pA = mod(octIdx, 2.0);
              float pB = 1.0 - pA;
              float pC = pA;

              vec3 tU = normalize(vTangentU);
              vec3 tV = normalize(vTangentV);

              vec3 nA; float gA;
              vec3 nB; float gB;
              vec3 nC; float gC;

              sampleRegolithOctave(detailUv, octA, zoom, pA, tU, tV, nA, gA);
              sampleRegolithOctave(detailUv, octB, zoom, pB, tU, tV, nB, gB);
              sampleRegolithOctave(detailUv, octC, zoom, pC, tU, tV, nC, gC);

              vec3 detailNorm = nA * wA + nB * wB + nC * wC;
              float detailGrain = gA * wA + gB * wB + gC * wC;

              // Craterless volcanic/ice worlds (Io, Europa, Venus) use subtler grain weighting;
              // rocky worlds & Earth land blend fine micro-relief smoothly with the domain-warped color.
              float modeScale = (uSurfaceMode == 0) ? 1.0 : ((uSurfaceMode == 1) ? 0.72 : 0.65);
              float virtualCrisp = (!isLunarAlbedo && uSurfaceMode <= 1)
                ? mix(1.0, (uSurfaceMode == 1) ? 1.18 : 1.45, smoothstep(1.3, 5.5, zoomOversample))
                : 1.0;
              float effDetail = detailFade * uDetailStrength * modeScale * virtualCrisp * (1.0 + 0.30 * slopeBoost);
              float normGain = (!isLunarAlbedo && uSurfaceMode <= 1) ? ((uSurfaceMode == 1) ? 0.16 : 0.28) : 0.21;
              float grainGain = (!isLunarAlbedo && uSurfaceMode <= 1) ? ((uSurfaceMode == 1) ? 0.11 : 0.17) : 0.11;
              normal = normalize(normal + detailNorm * (normGain * effDetail));
              // Couple fine grain with mid-frequency fBm soil/biome variation so detail never looks
              // like flat grey noise pasted over smooth color blobs!
              float combinedGrain = detailGrain * (grainGain * effDetail) + midFbm * (0.065 * detailFade);
              finalColor *= clamp(1.0 + combinedGrain, 0.80, 1.24);
              // Subtle natural chroma richness in micro-shadows on Earth land (avoids washed-out grey grain)
              if (uSurfaceMode == 1) {
                float lumG = dot(finalColor, W);
                float satLift = clamp(1.0 - combinedGrain * 0.85, 0.90, 1.14);
                finalColor = max(vec3(0.0), mix(vec3(lumG), finalColor, satLift));
              }
            }
          }

          // Apply subtle DEM curvature rim contrast & cavity AO (suppressed on Earth ocean!)
          finalColor *= mix(fCurvContrast, 1.0, waterMask);

          // 2c. EARTH 12-MONTH NASA BLUE MARBLE SEASONAL CYCLE (Snowpack, Tundra & Vegetation Greening)
          // Transfers real monthly MODIS color & winter snow cover onto our crisp 500m July base (world.200407)
          // while preserving 100% of 500m coastlines, rivers, conifer forests & alpine ridges!
          #ifdef USE_EARTH_OCEAN
          vec3 earthSp = normalize(vSpherePos);
          // GLTF(x, y, z) = ECEF(x, z, -y) -> lon = atan(-z, x), lat = asin(y)
          float earthEqU = atan(-earthSp.z, earthSp.x) * (0.5 / PI) + 0.5;
          // KTX2 flipY=false: row 0 (+90N) sits at v=0.0, South Pole (-90S) at v=1.0
          float earthEqV = 0.5 - asin(clamp(earthSp.y, -1.0, 1.0)) / PI;

          if (uHasSeasonsMap && waterMask < 0.99) {
            float sm = mod(uSeasonMonth, 12.0);
            float distFromJuly = min(abs(sm - 6.0), 12.0 - abs(sm - 6.0));
            if (distFromJuly > 0.005) {
              float m0 = floor(sm);
              float m1 = mod(m0 + 1.0, 12.0);
              float mf = sm - m0;
              vec3 cTarget = mix(
                sampleEarthSeason(m0, earthEqU, earthEqV),
                sampleEarthSeason(m1, earthEqU, earthEqV),
                mf
              );
              vec3 cBase = sampleEarthSeason(6.0, earthEqU, earthEqV);

              float lumBase = dot(cBase, W);
              float lumTarget = dot(cTarget, W);
              // Ignore coarse-atlas ocean texels along narrow islands/peninsulas so 500m coasts stay pristine
              float validAtlasLand = smoothstep(0.004, 0.014, max(lumBase, lumTarget));

              // 1. Vegetation / soil seasonal hue & brightness shift (preserves 100% of 500m land detail)
              vec3 safeBase = max(cBase, vec3(0.016));
              vec3 colorRatio = clamp(cTarget / safeBase, vec3(0.38), vec3(2.65));
              vec3 vegShifted = finalColor * colorRatio;

              // 2. Winter snowpack accumulation (neutral-bright increase over dark forests/tundra)
              float maxT = max(cTarget.r, max(cTarget.g, cTarget.b));
              float minT = min(cTarget.r, min(cTarget.g, cTarget.b));
              float satTarget = (maxT - minT) / max(maxT, 0.01);
              float snowCover =
                smoothstep(0.055, 0.34, lumTarget - lumBase) *
                (1.0 - smoothstep(0.18, 0.44, satTarget));
              // Modulate winter snow with 500m underlying canopy/ridge texture so boreal forests & peaks stay crisp
              float fineLandLuma = dot(finalColor, W);
              float snowRelief = clamp(0.74 + 0.36 * smoothstep(0.005, 0.060, fineLandLuma), 0.70, 1.08);
              vec3 snowAlbedo = max(cTarget, vec3(0.24, 0.27, 0.32)) * snowRelief;
              vec3 seasonalLand = mix(vegShifted, snowAlbedo, snowCover);

              // 3. Southern-hemisphere summer snowmelt (where July had winter snow in Andes/Patagonia/NZ)
              float maxB = max(cBase.r, max(cBase.g, cBase.b));
              float minB = min(cBase.r, min(cBase.g, cBase.b));
              float satBase = (maxB - minB) / max(maxB, 0.01);
              float meltCover =
                smoothstep(0.08, 0.36, lumBase - lumTarget) *
                (1.0 - smoothstep(0.18, 0.44, satBase));
              if (meltCover > 0.001) {
                vec3 meltedAlbedo = cTarget * clamp(fineLandLuma / max(lumBase, 0.04), 0.58, 1.42);
                seasonalLand = mix(seasonalLand, meltedAlbedo, meltCover);
              }

              // Smoothly dissolve the coarse (~40 km/px) monthly seasonal snow atlas between 2,200 km and 550 km
              // BEFORE Auto-HD satellite tiles begin (~560 km), preventing blurry winter patches or a cloud-like
              // snow fade when zooming down into mountain terrain!
              float seasonDistFade = smoothstep(550000.0, 2200000.0, vLocalDist);
              float landWeightS = (1.0 - waterMask) * validAtlasLand * seasonDistFade;
              finalColor = mix(finalColor, seasonalLand, landWeightS);
            }
          }
          #endif

          // Earth ocean surface: replace underwater seabed normals with smooth spherical ocean + fine waves
          vec3 rHat = normalize(vRadialDir);
          #ifdef USE_EARTH_OCEAN
          if (waterMask > 0.001) {
            // Physical Beer-Lambert optical absorption in seawater: sunlight only subtly illuminates
            // very shallow coastal waters/reefs (0..~30 m) and decays smoothly & exponentially long
            // before the ~200 m continental-shelf drop-off (no sharp artificial shelf outline from orbit!).
            float depthM = max(0.0, -fBaseHeightMeters);
            float shallow = exp(-depthM / 28.0);
            vec3 shallowTint = vec3(0.008, 0.042, 0.068);
            vec3 deepOcean = mix(finalColor * vec3(0.76, 0.88, 1.08), vec3(0.0035, 0.015, 0.052), 0.48);
            vec3 oceanAlbedo = mix(deepOcean, mix(deepOcean, shallowTint, 0.28), shallow);
            finalColor = mix(finalColor, oceanAlbedo, waterMask);

            // Seamless orbital-to-LEO ocean ripples: pure smooth spherical water from high orbit (zero LOD seams),
            // fading in continuous tile-coherent wave swells as camera descends into Low Earth Orbit (<700 km).
            float waveAmp = smoothstep(700000.0, 35000.0, vLocalDist) * 0.028;
            vec3 waterNormal = rHat;
            if (waveAmp > 0.0002) {
              vec3 tUw = normalize(vTangentU);
              vec3 tVw = normalize(vTangentV);
              float wZoom = uTileParams.y;
              float wTx = uTileParams.z;
              float wTy = uTileParams.w;
              vec2 wpA = procGridCoord(15.0, wZoom, wTx, wTy, vUv.x, vUv.y) + vec2(uTime * 0.04, -uTime * 0.03);
              vec2 wpB = procGridCoord(17.0, wZoom, wTx, wTy, vUv.x, vUv.y) + vec2(-uTime * 0.07, uTime * 0.05);
              float wx = procValueNoise(wpA, 3.0) * 0.65 + procValueNoise(wpB, 17.0) * 0.35;
              float wy = procValueNoise(wpA + vec2(11.3, 5.7), 9.0) * 0.65 + procValueNoise(wpB + vec2(4.1, 9.2), 23.0) * 0.35;
              float faceEdgeW = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float edgeAttenW = smoothstep(0.0, 0.002, faceEdgeW);
              waterNormal = normalize(rHat + (tUw * wx + tVw * wy) * (waveAmp * edgeAttenW));
            }
            normal = normalize(mix(normal, waterNormal, waterMask));
          }
          #endif

          // Show Normals Debug Mode (after micro-bump so debug reflects exact shading normal)
          if (uShowNormals) {
            gl_FragColor = vec4(normal * 0.5 + 0.5, 1.0);
            return;
          }

          vec4 color = vec4(finalColor, texColor.a);
          if (uColorByLevel) {
            color.rgb = mix(color.rgb, uLevelColor, 0.65);
          }

          // 3. PHYSICAL LUNAR REGOLITH LIGHTING (Oren-Nayar + Lommel-Seeliger backscatter)
          vec3 lightDir = normalize(vViewSunDir);
          vec3 viewDir = normalize(vViewPosition);

          float NdotL = max(dot(normal, lightDir), 0.0);
          float NdotV = max(dot(normal, viewDir), 0.0);

          // Oren-Nayar rough diffuse (dusty regolith / rocky planets)
          float sigma2 = uRoughness * uRoughness;
          float A = 1.0 - 0.5 * (sigma2 / (sigma2 + 0.33));
          float B = 0.45 * (sigma2 / (sigma2 + 0.09));

          vec3 L_perp = lightDir - normal * NdotL;
          vec3 V_perp = viewDir - normal * NdotV;
          float lenL2 = dot(L_perp, L_perp);
          float lenV2 = dot(V_perp, V_perp);
          float cosPhi = (lenL2 > 1e-6 && lenV2 > 1e-6)
            ? max(0.0, dot(L_perp * inversesqrt(lenL2), V_perp * inversesqrt(lenV2)))
            : 0.0;

          float minDot = min(NdotL, NdotV);
          float maxDot = max(NdotL, NdotV);
          float sinAlpha = sqrt(max(0.0, 1.0 - minDot * minDot));
          float tanBeta = sqrt(max(0.0, 1.0 - maxDot * maxDot)) / max(maxDot, 0.001);
          float orenNayar = NdotL * (A + B * cosPhi * sinAlpha * tanBeta);

          // Lommel-Seeliger backscatter (authentic bright full-disk lunar regolith + sharp terminator)
          float lommelSeeliger = (NdotL > 0.0) ? (2.0 * NdotL / max(NdotL + NdotV, 0.08)) : 0.0;

          // Smooth horizon self-shadow attenuation using geometric sphere normal so steep craters on the night side stay dark
          float geomNdotL = dot(rHat, lightDir);
          float terminatorMask = smoothstep(-0.08, 0.04, geomNdotL);

          // 3b. PHYSICAL HEIGHTMAP CRATER SELF-SHADOWING (8-step tangent-space raymarch; skipped on Earth oceans!)
          float selfShadow = 1.0;
          if (!uDisableHeightmap && uSelfShadowStrength > 0.001 && waterMask < 0.95 && NdotL > 0.002 && geomNdotL > 0.005 && geomNdotL < 0.72) {
            float radialLenS = max(length(vRadialDir), 1e-12);
            // Scale tile-space tangents into source-heightmap texel steps (for virtual L7-L11 sub-tiles)
            vec3 tUsrc = vTangentU / max(uSourceUvRect.z, 1e-4);
            vec3 tVsrc = vTangentV / max(uSourceUvRect.z, 1e-4);
            float uuS = dot(tUsrc, tUsrc);
            float vvS = dot(tVsrc, tVsrc);
            float uvS = dot(tUsrc, tVsrc);
            float detS = max(uuS * vvS - uvS * uvS, 1e-12);
            vec3 lTan = lightDir - rHat * geomNdotL;
            float luS = dot(lTan, tUsrc);
            float lvS = dot(lTan, tVsrc);
            // Source heightmap texels moved per unit of lightDir (note: +v is -hUv.y)
            vec2 rayTexDir = vec2(
              (vvS * luS - uvS * lvS) / detS,
              (uuS * lvS - uvS * luS) / detS
            );
            float texSpeed = max(length(rayTexDir) * radialLenS, 1e-9);
            vec2 rayDirNorm = rayTexDir / max(length(rayTexDir), 1e-12);
            vec2 stepDirUv = vec2(rayDirNorm.x, -rayDirNorm.y) * fTs;
            float dhPerTexel = geomNdotL / texSpeed; // meters of ray climb per 1 source heightmap texel

            // Symmetric Z6-tile-border reach limit:
            // Both sides of any shared tile boundary have identical distance (dEdgeU, dEdgeV) to that edge.
            // Smoothly tapering long raymarch steps that would cross out of the tile's own heightmap ensures
            // selfShadow is 100% C0-continuous across every tile boundary (zero straight shadow cutoffs!).
            float dEdgeU = min(srcUv.x, 1.0 - srcUv.x) * fHInner;
            float dEdgeV = min(srcUv.y, 1.0 - srcUv.y) * fHInner;
            float maxSymU = dEdgeU / max(abs(rayDirNorm.x), 1e-4);
            float maxSymV = dEdgeV / max(abs(rayDirNorm.y), 1e-4);
            float maxSymTex = min(maxSymU, maxSymV);

            // 8 exponentially spaced steps covering 0.9 .. 12.5 source heightmap texels (~150 m .. 2 km at Z6)
            float maxOcc = 0.0;
            float dTex = 0.9;
            float minUv = 1.5 * fTs;
            float maxUv = 1.0 - 1.5 * fTs;
            for (int si = 0; si < 8; si++) {
              vec2 sUv = fHUv + stepDirUv * dTex;
              if (sUv.x < minUv || sUv.x > maxUv || sUv.y < minUv || sUv.y > maxUv) break;
              float symWeight = smoothstep(dTex * 0.55, dTex * 1.35 + 1.0, maxSymTex);
              if (symWeight > 0.001) {
                float hSample = uMinHeight + unpackHeight(texture2D(uHeightMap, sUv)) * fHRange;
                float hRay = fBaseHeightMeters + dhPerTexel * dTex;
                float penumbra = 7.0 + dTex * 5.0;
                float occ = clamp((hSample - hRay - 3.0) / penumbra, 0.0, 1.0) * symWeight;
                maxOcc = max(maxOcc, occ);
              }
              dTex *= 1.46;
            }
            // Gently fade out near high sun so transition at 46 deg is invisible
            float elevFade = 1.0 - smoothstep(0.55, 0.72, geomNdotL);
            selfShadow = 1.0 - clamp(maxOcc, 0.0, 1.0) * clamp(uSelfShadowStrength, 0.0, 1.0) * elevFade;
          }

          // 3b2. ANALYTICAL PHYSICAL ECLIPSE SHADOW (Umbra / Antumbra / Penumbra + Highlight Overlay)
          // Casts exact real-time Moon shadow on Earth (solar eclipses) & Earth shadow on Moon (Blood Moon)!
          float eclipseFactor = 1.0;
          float bloodMoonGlow = 0.0;
          vec3 eclipseHighlightOverlay = vec3(0.0);
          if (uEclipseOccluder.w > 0.0 && geomNdotL > -0.05) {
            vec3 toOcc = uEclipseOccluder.xyz - vLocalSurfacePos;
            float tProj = dot(toOcc, uEclipseSunDirLocal);
            if (tProj > 0.0) {
              float perp2 = max(dot(toOcc, toOcc) - tProj * tProj, 0.0);
              float sepAng = sqrt(perp2) / tProj;
              float occAng = uEclipseOccluder.w / tProj;
              float sunAng = max(uEclipseParams.x, 1e-5);
              float outerAng = sunAng + occAng;
              float hl = clamp(uEclipseParams.z, 0.0, 1.0);
              if (sepAng < outerAng * 1.04) {
                float innerAng = abs(occAng - sunAng);
                float pen = clamp((sepAng - innerAng) / max(outerAng - innerAng, 1e-6), 0.0, 1.0);
                float penSmooth = pen * pen * (3.0 - 2.0 * pen);
                float coreVis = (occAng >= sunAng)
                  ? 0.0
                  : clamp(1.0 - (occAng * occAng) / (sunAng * sunAng), 0.0, 1.0);
                eclipseFactor = mix(coreVis, 1.0, penSmooth);

                // Highlight Mode: amplify shadow visibility + crisp scientific umbra/penumbra rings!
                if (hl > 0.01 && uEclipseParams.y < 0.5) {
                  float boostedShadow = pow(clamp(eclipseFactor, 0.0, 1.0), 2.1);
                  // Deepen core shadow spot so even annular/thin paths stand out dramatically from orbit
                  float coreSpot = 1.0 - smoothstep(max(innerAng, outerAng * 0.08), outerAng * 0.24, sepAng);
                  eclipseFactor = mix(eclipseFactor, boostedShadow * (1.0 - 0.72 * coreSpot), hl);

                  // Crisp warm golden-amber ring marking the exact totality / annularity core
                  float umbraRingR = max(innerAng, outerAng * 0.10);
                  float umbraRingW = max(outerAng * 0.032, 0.00025);
                  float umbraRing = 1.0 - smoothstep(0.0, umbraRingW, abs(sepAng - umbraRingR));
                  // Subtle outer cyan penumbra boundary ring
                  float penRingW = max(outerAng * 0.022, 0.00022);
                  float penRing = 1.0 - smoothstep(0.0, penRingW, abs(sepAng - outerAng));
                  eclipseHighlightOverlay =
                    (vec3(1.0, 0.62, 0.14) * (umbraRing * 1.15) + vec3(0.22, 0.78, 1.0) * (penRing * 0.42)) *
                    hl * terminatorMask;
                }

                if (uEclipseParams.y > 0.01) {
                  bloodMoonGlow = (1.0 - eclipseFactor) * smoothstep(occAng * 1.08, occAng * 0.45, sepAng) * uEclipseParams.y;
                }
              }
            }
          }

          // 3b3. EARTH PARALLAX CLOUD SHADOWS (cast by 8K NASA or live satellite cloud deck onto continents & oceans!)
          float cloudShadow = 1.0;
          #ifdef USE_EARTH_OCEAN
          if (uHasCloudMap && uCloudShadowStrength > 0.005 && geomNdotL > 0.01) {
            // Project ray from surface up to cloud deck altitude (1.0032 R) along local Sun direction
            float sunCosC = max(dot(earthSp, uEclipseSunDirLocal), 0.24);
            vec3 cloudHitSp = normalize(earthSp + uEclipseSunDirLocal * (0.0032 / sunCosC));
            float baseHitU = atan(-cloudHitSp.z, cloudHitSp.x) * (0.5 / PI) + 0.5;
            // Rely on hardware RepeatWrapping for uCloudDrift (no extra fract() wrap seam across globe!)
            float shadowU = baseHitU + uCloudDrift;
            float shadowV = 0.5 - asin(clamp(cloudHitSp.y, -1.0, 1.0)) / PI;
            float wrapJumpC = step(0.35, fwidth(baseHitU));
            // Hardware Lanczos4 mipmap LOD bias +2.0 gives a silky-soft cloud shadow penumbra in 1 tap!
            float cloudDens = texture2D(uCloudMap, vec2(shadowU, shadowV), mix(2.0, -5.0, wrapJumpC)).r;
            if (uUseLiveClouds) {
              float polarBlendC = smoothstep(0.82, 0.91, abs(cloudHitSp.y));
              if (polarBlendC < 0.999) {
                // Live JPEG has flipY=true (+90N at v=1.0), so invert shadowV
                float rawLiveS = texture2D(uLiveCloudMap, vec2(baseHitU, 1.0 - shadowV), mix(1.6, -5.0, wrapJumpC)).r;
                float normLiveS = clamp((rawLiveS - 0.30) / 0.70, 0.0, 1.0);
                float liveDens = pow(normLiveS, 3.0) * 0.82;
                cloudDens = mix(liveDens, cloudDens, polarBlendC);
              }
            }
            float shadowMask = smoothstep(0.055, 0.86, cloudDens);
            float cloudShadowFade = smoothstep(0.01, 0.14, geomNdotL);
            cloudShadow = 1.0 - shadowMask * clamp(uCloudShadowStrength, 0.0, 1.0) * 0.54 * cloudShadowFade;
          }
          #endif

          float effRegolith = uRegolithFactor * (1.0 - waterMask);
          float effSelfShadow = mix(selfShadow, 1.0, waterMask);
          float diffuse = mix(orenNayar, lommelSeeliger, effRegolith) * terminatorMask * effSelfShadow * eclipseFactor * cloudShadow * uSunIntensity;
          float ambient = uAmbientIntensity;
          #ifdef USE_EARTH_OCEAN
          // Keep Earth's unlit night side authentically deep dark at default ambient,
          // while allowing explicit ambient boosts (e.g. Planetarium Tour lighting) to reveal dark terrain.
          float nightKeep = mix(0.18, 1.0, smoothstep(0.05, 0.25, uAmbientIntensity));
          ambient *= mix(nightKeep, 1.0, smoothstep(-0.18, 0.10, geomNdotL));
          #endif

          vec3 litColor = color.rgb * (diffuse + ambient) + eclipseHighlightOverlay;
          if (uHeadlampIntensity > 0.001) {
            // Soft camera-aligned Planetarium Headlamp: sculpts 3D terrain relief even on pitch-black night sides & shadowed polar craters
            float hNdotV = max(dot(normal, viewDir), 0.0);
            float headlampDiffuse = pow(hNdotV * 0.78 + 0.22, 1.15) * uHeadlampIntensity;
            litColor += color.rgb * uHeadlampColor * headlampDiffuse;
          }
          if (bloodMoonGlow > 0.001) {
            // Refracted solar light through Earth's atmosphere during total lunar eclipse (copper-red Blood Moon)
            litColor += color.rgb * vec3(0.11, 0.022, 0.006) * (bloodMoonGlow * NdotL * terminatorMask * uSunIntensity);
          }

          // 3c. EARTH PHYSICAL OCEAN SUN GLINT + FRESNEL SKY REFLECTION + SUBTLE AERIAL RAYLEIGH HAZE
          #ifdef USE_EARTH_OCEAN
          {
            float sunlit = smoothstep(-0.06, 0.20, geomNdotL);
            float fresnel = pow(1.0 - clamp(dot(rHat, viewDir), 0.0, 1.0), 4.8);

            if (waterMask > 0.001) {
              vec3 halfVec = normalize(lightDir + viewDir);
              float NdotH = max(dot(normal, halfVec), 0.0);
              // Subtle photographic DSCOVR/Apollo ocean sun glint (never a blinding white blob)
              // with smooth distance fade-in so glint never pops on abruptly at the S2 activation boundary!
              float glintDistFade = smoothstep(82.0 * uRadii.x, 22.0 * uRadii.x, vLocalDist);
              float specTight = pow(NdotH, 110.0) * 0.24;
              float specBroad = pow(NdotH, 24.0) * 0.042;
              float glint = (specTight + specBroad) * glintDistFade * terminatorMask * eclipseFactor * mix(0.12, 1.0, cloudShadow) * uSunIntensity;
              vec3 sunGlintColor = vec3(1.0, 0.96, 0.90) * glint;

              // Schlick Fresnel reflection of Earth's sunlit Rayleigh blue sky at grazing angles
              float waterFresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);
              vec3 skyReflect = vec3(0.14, 0.34, 0.76) * waterFresnel * (0.14 * sunlit * mix(0.22, 1.0, eclipseFactor) * mix(0.55, 1.0, cloudShadow) * uSunIntensity);
              litColor += (sunGlintColor + skyReflect) * waterMask;
            }

            // Subtle realistic Rayleigh aerial perspective on sunlit Earth limb (pure sky-blue, no terminator stripe)
            float limbSun = smoothstep(0.02, 0.36, geomNdotL);
            vec3 limbColor = vec3(0.16, 0.38, 0.92);
            litColor += limbColor * (fresnel * 0.045 * limbSun * uSunIntensity);

            // 3d. EARTH NIGHT SIDE: 500m PER-TILE NASA BLACK MARBLE (uAlbedoMap) OR 8K GLOBAL FALLBACK
            bool hasTileNight = uHasAlbedo;
            bool useGlobalNight = !hasTileNight && !uHasPerTileNightLights && uHasNightLights;
            if (uNightLightsIntensity > 0.001 && geomNdotL < 0.06 && (hasTileNight || useGlobalNight)) {
              vec3 nightTex;
              float nightTexelsPerPx = 2.0;
              if (hasTileNight) {
                float aTexSz = max(uAlbedoMapSize, 64.0);
                nightTexelsPerPx = max(fwidth(albedoUv.x), fwidth(albedoUv.y)) * aTexSz;
                // Trigger organic domain warp + C2 Cubic B-Spline whenever 500m VIIRS texels magnify on screen
                // (works across ALL zoom levels Z0..Z11, eliminating square villages & blocky edges!)
                float magFade = 1.0 - smoothstep(0.55, 1.65, nightTexelsPerPx);
                vec2 sampleNightUv = albedoUv;
                if (magFade > 0.005) {
                  float nZoom = uTileParams.y;
                  float nTx = uTileParams.z;
                  float nTy = uTileParams.w;
                  vec2 wG1 = procGridCoord(13.0, nZoom, nTx, nTy, vUv.x, vUv.y);
                  vec2 wG2 = procGridCoord(14.0, nZoom, nTx, nTy, vUv.x, vUv.y);
                  vec2 wG2d = vec2(wG2.x + wG2.y, wG2.x - wG2.y);
                  vec2 nWarp = vec2(
                    procValueNoise(wG1, 13.0) * 0.65 + procValueNoise(wG2d, 29.0) * 0.35,
                    procValueNoise(wG1, 41.0) * 0.65 + procValueNoise(wG2d, 59.0) * 0.35
                  );
                  float warpAmp = (1.15 / aTexSz) * smoothstep(0.05, 0.85, magFade);
                  sampleNightUv = clamp(
                    albedoUv + nWarp * warpAmp,
                    vec2(uAlbedoUvTransform.y),
                    vec2(uAlbedoUvTransform.y + uAlbedoUvTransform.x)
                  );
                }
                nightTex = texture2D(uAlbedoMap, sampleNightUv).rgb;
                if (magFade > 0.005) {
                  vec3 nightCubic = sampleBicubicBSpline(uAlbedoMap, sampleNightUv, aTexSz).rgb;
                  nightTex = mix(nightTex, nightCubic, magFade);
                }
              } else {
                // Fallback for earth_z5 tilesets without per-tile night lights: 8K global Black Marble KTX2
                // Cancel coarse-mip spike across the 1-pixel +/-180 deg anti-meridian wrap column
                float wrapJump = step(0.35, fwidth(earthEqU));
                vec2 nightUv = vec2(earthEqU, earthEqV);
                nightTexelsPerPx = fwidth(earthEqU) * 8192.0;
                nightTex = texture2D(uNightLightsMap, nightUv, -5.0 * wrapJump).rgb;

                // In Low Earth Orbit (<1600 km), blend smoothly into 4-tap C2 Cubic B-Spline
                // upsampling (8192x4096) to melt bilinear texel squares into organic urban footprints!
                float bicubicNightFade = smoothstep(1700000.0, 750000.0, vLocalDist) * (1.0 - wrapJump);
                if (bicubicNightFade > 0.005) {
                  vec2 nSize = vec2(8192.0, 4096.0);
                  vec2 tc = nightUv * nSize - 0.5;
                  vec2 f = fract(tc);
                  vec2 tcBase = tc - f;
                  vec2 f2 = f * f;
                  vec2 f3 = f2 * f;
                  vec2 w0 = (1.0 / 6.0) * (1.0 - f) * (1.0 - f) * (1.0 - f);
                  vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
                  vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
                  vec2 w3 = (1.0 / 6.0) * f3;
                  vec2 s0 = w0 + w1;
                  vec2 s1 = w2 + w3;
                  vec2 t0 = -1.0 + w1 / s0;
                  vec2 t1 =  1.0 + w3 / s1;
                  vec2 uv0 = (tcBase + 0.5 + t0) / nSize;
                  vec2 uv1 = (tcBase + 0.5 + t1) / nSize;
                  vec3 nc00 = texture2D(uNightLightsMap, vec2(uv0.x, uv0.y)).rgb;
                  vec3 nc10 = texture2D(uNightLightsMap, vec2(uv1.x, uv0.y)).rgb;
                  vec3 nc01 = texture2D(uNightLightsMap, vec2(uv0.x, uv1.y)).rgb;
                  vec3 nc11 = texture2D(uNightLightsMap, vec2(uv1.x, uv1.y)).rgb;
                  vec3 nightCubic = (nc00 * s0.x + nc10 * s1.x) * s0.y + (nc01 * s0.x + nc11 * s1.x) * s1.y;
                  nightTex = mix(nightTex, nightCubic, bicubicNightFade);
                }
              }

              float cityCore = pow(nightTex.r, 1.65);
              float cityGlow = pow(nightTex.g, 1.55);
              float cityPeak = nightTex.b;

              // ISS-grade multi-scale urban street-grid & pinpoint synthesis when zooming into cities:
              // Activates smoothly whenever 500m VIIRS pixels magnify beyond screen resolution (below ~600 km),
              // transforming flat cream blobs & square towns into dark roof blocks, glowing arterial boulevards,
              // and sparkling sodium/LED streetlamp pinpoints (while preserving smooth atmospheric cityGlow!).
              float distLeoFade = hasTileNight
                ? smoothstep(550000.0, 95000.0, vLocalDist)
                : smoothstep(1600000.0, 260000.0, vLocalDist);
              float magLeoFade = 1.0 - smoothstep(0.28, 1.05, nightTexelsPerPx);
              float leoFade = max(distLeoFade, magLeoFade * 0.85);
              if (leoFade > 0.002 && (cityCore > 0.003 || cityPeak > 0.003)) {
                float cZoom = uTileParams.y;
                float cTx = uTileParams.z;
                float cTy = uTileParams.w;
                // Physically scaled for Earth's 10,000 km S2 face:
                //   oct 13 (~1.2 km): major boulevards, ring roads & dark city parks
                //   oct 15 (~300 m):  neighborhood avenues & dark rooftop blocks
                //   oct 17 (~75 m):   crisp sparkling streetlamp & intersection clusters
                vec2 cpAve = procGridCoord(13.0, cZoom, cTx, cTy, vUv.x, vUv.y);
                vec2 cpStr = procGridCoord(15.0, cZoom, cTx, cTy, vUv.x, vUv.y);
                vec2 cpLmp = procGridCoord(17.0, cZoom, cTx, cTy, vUv.x, vUv.y);
                // Exact integer lattice rotations (45 deg & 26.5 deg) preserve 100% seamless S2 tile borders!
                vec2 cpAveDiag = vec2(cpAve.x + cpAve.y, cpAve.x - cpAve.y);
                vec2 cpStrSkew = vec2(2.0 * cpStr.x + cpStr.y, cpStr.x - 2.0 * cpStr.y);
                vec2 cpLmpDiag = vec2(cpLmp.x + cpLmp.y, cpLmp.x - cpLmp.y);

                // Gently curve arterial avenues so street webs look organic rather than rigid checkerboards
                vec2 aveWarp = vec2(procValueNoise(cpAve * 0.5, 7.0), procValueNoise(cpAve * 0.5, 11.0)) * 0.42;
                float nAveA = procValueNoise(cpAve + aveWarp, 19.0);
                float nAveB = procValueNoise(cpAveDiag + aveWarp * 0.85, 23.0);
                float nStrA = procValueNoise(cpStr + aveWarp * 1.4, 31.0);
                float nStrB = procValueNoise(cpStrSkew, 47.0);
                float nLmp  = procValueNoise(cpLmpDiag, 61.0) * 0.5 + 0.5;
                float nLmp2 = procValueNoise(cpLmp, 79.0) * 0.5 + 0.5;

                // Dark unlit parks / industrial zones / river corridors inside dense metro cores
                float darkParks = smoothstep(-0.35, 0.25, procValueNoise(cpAve * 0.85, 97.0));
                // Glowing arterial highways / boulevards (sharp, distinct golden veins)
                float artery = max(pow(1.0 - abs(nAveA), 6.5), pow(1.0 - abs(nAveB), 7.5));
                // Neighborhood street web separating dark unlit rooftops
                float streets = max(pow(1.0 - abs(nStrA), 4.8), pow(1.0 - abs(nStrB), 5.2)) * 0.72;
                // Crisp pinpoint streetlamp & commercial intersection sparkles
                float lamps = pow(clamp(nLmp * 0.52 + nLmp2 * 0.48, 0.0, 1.0), 4.2) * 3.2;

                // Carve authentic dark gaps between glowing roads while making arteries & pinpoints blaze!
                float roadField = (0.06 + 1.15 * artery + 0.82 * streets) * mix(0.28, 1.0, darkParks) + 0.95 * lamps;
                float urbanMask = clamp(roadField, 0.04, 2.85);
                float coreMask = clamp(0.08 + 1.25 * artery + 0.58 * streets * darkParks + 1.15 * lamps, 0.05, 2.75);

                // Keep warm atmospheric urban skyglow halo smooth underneath the crisp road web
                cityGlow = max(cityGlow, cityCore * 0.52 * leoFade);
                cityCore *= mix(1.0, urbanMask, leoFade * 0.92);
                cityPeak *= mix(1.0, coreMask, leoFade * 0.90);
              }

              // Physical astronomical twilight fade: downtown megacity cores emerge softly in late dusk,
              // suburban highways & skyglow emerge into true astronomical night
              float coreNight = smoothstep(0.03, -0.14, geomNdotL);
              float fullNight = smoothstep(-0.02, -0.20, geomNdotL);

              // Subtle, photographic sodium-amber -> warm-gold ramp (clearly dimmer than sunlit clouds;
              // gently dark-adapts up when descending into Low Earth Orbit over the night hemisphere,
              // then fades out cleanly below ~35 km so Surface / Stellarium Sky View has a realistic dark night ground)
              float eyeAdapt = mix(1.0, 1.45, smoothstep(2600000.0, 650000.0, vLocalDist));
              float surfaceNightFade = smoothstep(3500.0, 35000.0, vLocalDist);
              vec3 amberCol = mix(vec3(1.0, 0.38, 0.08), vec3(1.0, 0.66, 0.24), smoothstep(0.05, 0.78, cityCore));
              vec3 peakCol = vec3(1.0, 0.86, 0.62);
              vec3 glowCol = vec3(0.90, 0.38, 0.09);

              // Subtle atmospheric extinction & reddening of city lights seen near the grazing Earth limb
              float horizonAtten = mix(0.50, 1.0, smoothstep(0.0, 0.42, NdotV));
              vec3 horizonTint = mix(vec3(1.0, 0.72, 0.48), vec3(1.0), smoothstep(0.0, 0.36, NdotV));

              vec3 cityEmit =
                (amberCol * (cityCore * 0.28 * fullNight) +
                 peakCol * (cityPeak * 0.26 * coreNight) +
                 glowCol * (cityGlow * 0.032 * fullNight)) *
                horizonAtten * horizonTint * eyeAdapt * surfaceNightFade * uNightLightsIntensity;

              litColor += cityEmit;
            }
          }
          #endif

          gl_FragColor = vec4(litColor, uOpacity);

          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      side: THREE.FrontSide,
      transparent: false,
      depthWrite: true,
      depthTest: true,
    });
  }
}

