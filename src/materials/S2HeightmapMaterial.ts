import * as THREE from 'three';

const SHARED_UNPACK_AND_PROCEDURAL_GLSL = `
        float unpackHeight(vec4 color) {
          if (uHeightEncoding == 1) {
            return (color.r * 65280.0 + color.g * 255.0) / 65535.0;
          }
          return color.r;
        }

        // Deterministic periodic procedural 3D landing terrain (mirrors CPU S2TerrainHeight.ts)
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

        float procCraterOctave(vec2 g, float seed, float depthMeters, float density) {
          vec2 i = floor(g);
          vec2 f = g - i;
          float h = 0.0;
          for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
              vec2 off = vec2(float(dx), float(dy));
              vec2 cell = mod(i + off, 4096.0);
              vec2 c = cell + seed;

              // Fast reject ~80%+ empty cells BEFORE evaluating 4-hash regional cluster noise (0.000m diff!)
              float prob = procHash21(c + vec2(19.3, 73.7));
              if (prob > density) continue;

              float clusterNoise = procValueNoise(cell * 0.125, 5.0);
              float effDensity = density * (0.45 + 0.55 * smoothstep(-0.35, 0.55, clusterNoise));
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
              // Parabolic inner bowl meeting a gently decaying concave ejecta apron via smooth-min (ZERO donut rings).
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

        vec2 procGridCoord(float oct, float zoom, float tx, float ty, float uvX, float uvY) {
          float shift = oct - zoom;
          float scale = exp2(shift);
          vec2 base = (shift >= 0.0)
            ? vec2(mod(tx * scale, 4096.0), mod(ty * scale, 4096.0))
            : vec2(tx * scale, ty * scale);
          return base + vec2(uvX, uvY) * scale;
        }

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
          float realSourceZoom
        ) {
          if (strength <= 0.001 || localDistMeters >= 115000.0) return 0.0;

          float total = 0.0;
          vec2 warp = vec2(0.0);

          float wMeso = (1.0 - smoothstep(22000.0, 115000.0, localDistMeters)) * strength * procOctMask(13.0, realSourceZoom);
          if (wMeso > 0.0005) {
            vec2 g13 = procGridCoord(13.0, zoom, tx, ty, uvX, uvY);
            warp = vec2(procValueNoise(g13, 7.0), procValueNoise(g13, 19.0));
            float n13 = procValueNoise(g13 + warp * 0.55, 23.0);
            total += n13 * 13.5 * wMeso;
            total += procCraterOctave(g13, 67.0, 24.0, 0.22) * wMeso;
          }

          float wBroad = (1.0 - smoothstep(12000.0, 55000.0, localDistMeters)) * strength * procOctMask(14.0, realSourceZoom);
          if (wBroad > 0.0005) {
            vec2 g14 = procGridCoord(14.0, zoom, tx, ty, uvX, uvY);
            float n14 = procValueNoise(g14 + vec2(warp.y, -warp.x) * 0.65, 11.0);
            total += n14 * 6.8 * wBroad;
            total += procCraterOctave(g14, 89.0, 14.0, 0.21) * wBroad;
            warp = vec2(n14, procValueNoise(g14, 29.0));
          }

          float wMedCrater = (1.0 - smoothstep(6000.0, 32000.0, localDistMeters)) * strength * procOctMask(15.0, realSourceZoom);
          if (wMedCrater > 0.0005) {
            vec2 g15 = procGridCoord(15.0, zoom, tx, ty, uvX, uvY);
            float n15 = procValueNoise(g15 + warp * 0.6, 43.0);
            total += n15 * 3.1 * wMedCrater;
            total += procCraterOctave(g15, 113.0, 6.2, 0.16) * wMedCrater;
            warp.x = n15;
          }

          float wMid = (1.0 - smoothstep(2200.0, 16000.0, localDistMeters)) * strength * procOctMask(16.0, realSourceZoom);
          if (wMid > 0.0005) {
            vec2 g16 = procGridCoord(16.0, zoom, tx, ty, uvX, uvY);
            float n16 = procValueNoise(g16 + vec2(warp.y, warp.x) * 0.55, 37.0);
            total += n16 * 1.35 * wMid;
            total += procCraterOctave(g16, 173.0, 2.5, 0.13) * wMid;
          }

          float wSmallCrater = (1.0 - smoothstep(1200.0, 7500.0, localDistMeters)) * strength * procOctMask(17.0, realSourceZoom);
          if (wSmallCrater > 0.0005) {
            vec2 g17 = procGridCoord(17.0, zoom, tx, ty, uvX, uvY);
            float n17 = procValueNoise(g17 + vec2(warp.x, -warp.y) * 0.5, 53.0);
            total += n17 * 0.65 * wSmallCrater;
            total += procCraterOctave(g17, 229.0, 1.15, 0.16) * wSmallCrater;
            warp.y = n17;
          }

          float wFine = (1.0 - smoothstep(250.0, 3500.0, localDistMeters)) * strength * procOctMask(18.0, realSourceZoom);
          if (wFine > 0.0005) {
            vec2 g18 = procGridCoord(18.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g18 + warp * 0.45, 71.0) * 0.42 * wFine;
          }

          float wMicroCrater = (1.0 - smoothstep(200.0, 2200.0, localDistMeters)) * strength * procOctMask(19.0, realSourceZoom);
          if (wMicroCrater > 0.0005) {
            vec2 g19 = procGridCoord(19.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g19 + vec2(warp.y, warp.x) * 0.4, 97.0) * 0.16 * wMicroCrater;
            total += procCraterOctave(g19, 353.0, 0.28, 0.20) * wMicroCrater;
          }

          float wTouchdown = (1.0 - smoothstep(35.0, 450.0, localDistMeters)) * strength * procOctMask(20.0, realSourceZoom);
          if (wTouchdown > 0.0005) {
            vec2 g20 = procGridCoord(20.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g20, 137.0) * 0.06 * wTouchdown;
            total += procCraterOctave(g20, 509.0, 0.09, 0.20) * wTouchdown;
          }

          return total;
        }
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
}

export class S2HeightmapMaterial extends THREE.ShaderMaterial {
  constructor(params: Partial<S2HeightmapMaterialUniforms> = {}) {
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
    };

    super({
      uniforms: uniforms as any,
      vertexShader: `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute float aSkirt;
        uniform sampler2D uHeightMap;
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

          varying vec3 vViewSunDir;
          varying vec2 vUv;
          varying vec2 vFaceUv;
          varying vec3 vTangentU;
          varying vec3 vTangentV;
          varying vec3 vRadialDir;
          varying vec3 vViewPosition;
          varying float vLocalDist;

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

          // Blend smoothly from bilinear DEM to C2 Cubic B-Spline scaled by real DEM resolution.
          // On sparse Z7..Z12 ROI tiles, uAlbedoMap.a carries the per-pixel procedural gate
          // (1.0 outside ROI -> 0.0 inside NAC ROI; RGB non-ROI tiles read 1.0 automatically).
          float procRoiGate = 1.0;
          if (uHasAlbedo && realSourceZoom > 6.5) {
            vec2 albUvV = vec2(srcUv.x, 1.0 - srcUv.y) * uAlbedoUvTransform.x + uAlbedoUvTransform.y;
            procRoiGate = texture2D(uAlbedoMap, albUvV).a;
          }
          float effectiveSourceZoom = mix(realSourceZoom, 6.0, procRoiGate);
          float resScale = exp2(clamp(6.0 - effectiveSourceZoom, -8.0, 4.0));
          if (!uDisableHeightmap && zoom >= 5.5 && baseLocalDist < 90000.0 * resScale) {
            float hBicubic = sampleHeightBicubic(uHeightMap, hUv, hDim);
            float bicubicMix = 1.0 - smoothstep(35000.0 * resScale, 85000.0 * resScale, baseLocalDist);
            // Fade out 4x4 bicubic near S2 cube-face borders (0 or 1) so the outer tap never
            // crosses the bent grid kink into the adjacent cube face's gutter.
            float srcTileUvSize = 1.0 / pow(2.0, realSourceZoom);
            float faceTexelUv = srcTileUvSize / hInner;
            float faceEdgeDist = min(min(u, 1.0 - u), min(v, 1.0 - v));
            bicubicMix *= smoothstep(0.5 * faceTexelUv, 2.0 * faceTexelUv, faceEdgeDist);
            h = uMinHeight + mix(hNorm, hBicubic, bicubicMix) * hRange;
          }

          if (!uDisableHeightmap && uProceduralStrength > 0.001 && baseLocalDist < 115000.0) {
            h += evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y, baseLocalDist, uProceduralStrength, effectiveSourceZoom);
          }

          // Skirt vertices drop radially inward (1.2% of tile arc width, min 8 m) to seal
          // any hairline crack even across Z10<->Z12 LOD transitions on steep 3 km cliffs (Mons Hadley / Tycho)
          float rAvg = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
          float skirtDrop = aSkirt * max(tileUVSize * rAvg * 0.012, 8.0);
          vec4 localPos = vec4(spherePos * (uRadii + h - skirtDrop), 1.0);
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

        varying vec3 vViewSunDir;
        varying vec2 vUv;
        varying vec2 vFaceUv;
        varying vec3 vTangentU;
        varying vec3 vTangentV;
        varying vec3 vRadialDir;
        varying vec3 vViewPosition;
        varying float vLocalDist;

        ${SHARED_UNPACK_AND_PROCEDURAL_GLSL}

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
            if (uProceduralStrength > 0.001 && vLocalDist < 115000.0) {
              float zoom = uTileParams.y;
              float tx = uTileParams.z;
              float ty = uTileParams.w;

              // Compute physical meters per tile-texel (scale-invariant via vRadialDir) so finite-difference
              // normals match seamlessly across L6, L7, L8..L11 with zero subdivision pop!
              float radialLen = max(length(vRadialDir), 1e-12);
              float texelMetersU = max(length(vTangentU) / radialLen, 0.01);
              float texelMetersV = max(length(vTangentV) / radialLen, 0.01);
              float stepMeters = clamp(vLocalDist * 0.0005, 0.35, 16.0);
              float stepTexU = stepMeters / texelMetersU;
              float stepTexV = stepMeters / texelMetersV;
              float epsU = stepTexU / hInner;
              float epsV = stepTexV / hInner;

              float realSourceZoom = uSourceUvRect.w;
              float procRoiGateF = (uHasAlbedo && realSourceZoom > 6.5) ? albedoSample.a : 1.0;
              float effectiveSourceZoom = mix(realSourceZoom, 6.0, procRoiGateF);
              // Early-out 4-tap finite difference on mid-altitude high-res ROI flights where all bands are 0
              if (effectiveSourceZoom < 11.5 || vLocalDist < 2200.0) {
                float hp_pu = evalProceduralLandingHeight(zoom, tx, ty, vUv.x + epsU, vUv.y, vLocalDist, uProceduralStrength, effectiveSourceZoom);
                float hp_mu = evalProceduralLandingHeight(zoom, tx, ty, vUv.x - epsU, vUv.y, vLocalDist, uProceduralStrength, effectiveSourceZoom);
                float hp_pv = evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y + epsV, vLocalDist, uProceduralStrength, effectiveSourceZoom);
                float hp_mv = evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y - epsV, vLocalDist, uProceduralStrength, effectiveSourceZoom);
                du += (hp_pu - hp_mu) / (2.0 * stepTexU);
                dv += (hp_pv - hp_mv) / (2.0 * stepTexV);
                // Feed meso-scale procedural elevation into shadow base height (0 extra ALU!) so cast
                // DEM shadow edges break raggedly & sharply along rocky ridges instead of soft pillows
                fBaseHeightMeters += 0.25 * (hp_pu + hp_mu + hp_pv + hp_mv);
              }
            }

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

          // 2. COLOR & ALBEDO PAN-SHARPENING (+ OPTIONAL ALBEDO MICRO-BUMP)
          // When a dedicated high-res albedo layer exists (e.g. Moon 8k color + 100m albedo),
          // apply full color smoothing to remove low-res color blocks; when color itself is the
          // primary high-res surface map (e.g. Mars 512px Tianwen-1), keep smoothing gentle so detail stays crisp.
          vec2 colorUv = texUv * uColorUvTransform.x + uColorUvTransform.y;
          float effSmooth = uHasAlbedo ? uColorSmoothness : min(uColorSmoothness * 0.25, 0.75);
          vec4 texColor = sampleColorSmooth(uColorMap, colorUv, uColorMapSize, effSmooth);
          vec3 finalColor = texColor.rgb;

          if (uHasAlbedo) {
            const vec3 W = vec3(0.2126, 0.7152, 0.0722);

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

              // Attenuate right on S2 cube-face boundaries where tangent axes bend
              float faceEdgeMin = min(min(vFaceUv.x, 1.0 - vFaceUv.x), min(vFaceUv.y, 1.0 - vFaceUv.y));
              float edgeAtten = smoothstep(0.0, 0.0004, faceEdgeMin);
              float dAu = (a_pu - a_mu) * uMicroBumpStrength * edgeAtten;
              float dAv = (a_pv - a_mv) * uMicroBumpStrength * edgeAtten;
              normal = normalize(normal - normalize(vTangentU) * dAu - normalize(vTangentV) * dAv);

              // Subtle real-albedo unsharp mask (0 extra texture fetches!): sharpens crater-wall terraces & rays
              float lumCenterA = dot(albedoSample.rgb, W);
              float lumAvgA = 0.25 * (a_pu + a_mu + a_pv + a_mv);
              float aSharp = clamp((lumCenterA - lumAvgA) * 1.45 * edgeAtten, -0.18, 0.22);
              finalColor *= (1.0 + aSharp);
            }
          }

          // 2b. ALTITUDE-ADAPTIVE MULTI-OCTAVE PROCEDURAL REGOLITH MICRO-DETAIL (Level 7 -> 10+ landing)
          // Slope-boosted on steep crater walls (>10 deg) so upscaled Z6 crater rims get realistic rocky
          // talus/scree texture at 40-120 km altitude while keeping flat maria clean and natural.
          if (uHasDetailMap && uDetailStrength > 0.001) {
            float viewDist = vLocalDist;
            float planetR = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
            float relDist = viewDist / max(planetR, 1.0);
            vec3 rHatD = normalize(vRadialDir);
            float wallSlope = sqrt(max(0.0, 1.0 - pow(clamp(dot(normal, rHatD), -1.0, 1.0), 2.0)));
            float slopeBoost = smoothstep(0.14, 0.42, wallSlope);

            // Base detail ramps in smoothly as albedo texels approach screen resolution;
            // steep crater walls ramp in slightly earlier to eliminate smooth bilinear "clay" walls.
            float baseFade = 1.0 - smoothstep(0.018, 0.15, relDist);
            float wallFade = (1.0 - smoothstep(0.03, 0.22, relDist)) * slopeBoost;
            float detailFade = max(baseFade, wallFade * 0.75);

            if (detailFade > 0.001) {
              float zoom = uTileParams.y;
              float faceArc = planetR * 1.5707963;
              // Match screen-space pixel scale so high-frequency micro-craters in uDetailMap never alias
              // into isolated sharp pinprick dots on top of broader terrain
              float logFreq = clamp(log2(faceArc / max(viewDist * 0.44, 2.5)), 8.0, 20.0);

              float octIdx = floor(logFreq * 0.5);
              float octFrac = fract(logFreq * 0.5);
              float octA = octIdx * 2.0;
              float octB = octA + 2.0;
              float octC = octA + 4.0;

              // Broader-weighted 3-octave bell cascade (emphasizes rocky grain over pinprick dots)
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

              float effDetail = detailFade * uDetailStrength * (1.0 + 0.25 * slopeBoost);
              normal = normalize(normal + detailNorm * (0.21 * effDetail));
              finalColor *= clamp(1.0 + detailGrain * (0.11 * effDetail), 0.88, 1.14);
            }
          }

          // Apply subtle DEM curvature rim contrast & cavity AO
          finalColor *= fCurvContrast;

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
          vec3 rHat = normalize(vRadialDir);
          float geomNdotL = dot(rHat, lightDir);
          float terminatorMask = smoothstep(-0.08, 0.04, geomNdotL);

          // 3b. PHYSICAL HEIGHTMAP CRATER SELF-SHADOWING (8-step tangent-space raymarch)
          // Early-outs at zero cost on night side, back-facing slopes, or high noon sun (>46 deg).
          float selfShadow = 1.0;
          if (!uDisableHeightmap && uSelfShadowStrength > 0.001 && NdotL > 0.002 && geomNdotL > 0.005 && geomNdotL < 0.72) {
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

          float diffuse = mix(orenNayar, lommelSeeliger, uRegolithFactor) * terminatorMask * selfShadow * uSunIntensity;
          float ambient = uAmbientIntensity;

          gl_FragColor = vec4(color.rgb * (diffuse + ambient), uOpacity);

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

