import * as THREE from 'three';

export interface S2HeightmapMaterialUniforms {
  uHeightMap: { value: THREE.Texture | null };
  uColorMap: { value: THREE.Texture | null };
  uAlbedoMap: { value: THREE.Texture | null };
  uHasAlbedo: { value: boolean };
  uMinHeight: { value: number };
  uMaxHeight: { value: number };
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
  uMicroBumpStrength: { value: number }; // Subtle high-frequency micro-bump from albedo (0..0.6)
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
      uMicroBumpStrength: { value: params.uMicroBumpStrength?.value ?? 0.12 },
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
        uniform vec4 uTileParams; // [face, zoom, tx, ty]
        uniform float uMinHeight;
        uniform float uMaxHeight;
        uniform vec3 uRadii;
        uniform vec3 uSunDirWorld;
        uniform bool uDisableHeightmap;
        uniform int uHeightEncoding; // 0=Float/8-bit, 1=RG16
        uniform vec4 uSourceUvRect; // [subOffX, subOffY, invSub, sourceZoom]
        uniform float uProceduralStrength;

        varying vec2 vUv;
        varying vec3 vTangentU;
        varying vec3 vTangentV;
        varying vec3 vRadialDir;
        varying vec3 vViewSunDir;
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

        float unpackHeight(vec4 color) {
          if (uHeightEncoding == 1) {
            return (color.r * 65280.0 + color.g * 255.0) / 65535.0;
          }
          return color.r;
        }

        // Smooth C2 Cubic B-Spline heightmap upsampling for virtual landing sub-tiles (zoom > sourceZoom)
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

              float clusterNoise = procValueNoise(cell * 0.125, 5.0);
              float effDensity = density * (0.45 + 0.55 * smoothstep(-0.35, 0.55, clusterNoise));
              if (procHash21(c + vec2(19.3, 73.7)) > effDensity) continue;

              vec2 rnd = procHash22(c);
              vec2 center = off + vec2(0.18) + rnd * 0.64;
              float rRnd = procHash21(c + vec2(53.1, 91.7));
              float r = 0.10 + 0.30 * (rRnd * rRnd);
              float age = 0.42 + 0.58 * procHash21(c + vec2(131.7, 47.3));

              float ecc = 0.92 + 0.16 * procHash21(c + vec2(211.3, 17.9));
              vec2 diff = f - center;
              vec2 scaledDiff = vec2(diff.x * ecc, diff.y / ecc);
              float q = length(scaledDiff) / r;
              if (q >= 1.65) continue;

              float sizeScale = (r / 0.32) * age;
              float bowlBase = (q < 1.0) ? (1.0 - q * q) : 0.0;
              float bowl = -(bowlBase * sqrt(bowlBase));
              float rimDelta = (q - 1.06) / 0.28;
              float rim = 0.18 * exp(-rimDelta * rimDelta) * (1.0 - smoothstep(1.22, 1.65, q));
              h += (bowl + rim) * depthMeters * sizeScale;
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

        float evalProceduralLandingHeight(
          float zoom,
          float tx,
          float ty,
          float uvX,
          float uvY,
          float localDistMeters,
          float strength
        ) {
          if (strength <= 0.001 || localDistMeters >= 75000.0) return 0.0;

          float total = 0.0;

          float wBroad = (1.0 - smoothstep(16000.0, 75000.0, localDistMeters)) * strength;
          if (wBroad > 0.0005) {
            vec2 g14 = procGridCoord(14.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoise(g14, 11.0) * 2.4 * wBroad;
            total += procCraterOctave(g14, 89.0, 4.5, 0.13) * wBroad;
          }

          float wMedCrater = (1.0 - smoothstep(8000.0, 38000.0, localDistMeters)) * strength;
          if (wMedCrater > 0.0005) {
            total += procCraterOctave(procGridCoord(15.0, zoom, tx, ty, uvX, uvY), 113.0, 2.8, 0.18) * wMedCrater;
          }

          float wMid = (1.0 - smoothstep(2500.0, 18000.0, localDistMeters)) * strength;
          if (wMid > 0.0005) {
            total += procValueNoise(procGridCoord(16.0, zoom, tx, ty, uvX, uvY), 37.0) * 0.85 * wMid;
          }

          float wSmallCrater = (1.0 - smoothstep(1800.0, 12000.0, localDistMeters)) * strength;
          if (wSmallCrater > 0.0005) {
            total += procCraterOctave(procGridCoord(17.0, zoom, tx, ty, uvX, uvY), 229.0, 0.95, 0.19) * wSmallCrater;
          }

          float wFine = (1.0 - smoothstep(250.0, 3500.0, localDistMeters)) * strength;
          if (wFine > 0.0005) {
            total += procValueNoise(procGridCoord(18.0, zoom, tx, ty, uvX, uvY), 71.0) * 0.25 * wFine;
          }

          float wMicroCrater = (1.0 - smoothstep(200.0, 2200.0, localDistMeters)) * strength;
          if (wMicroCrater > 0.0005) {
            total += procCraterOctave(procGridCoord(19.0, zoom, tx, ty, uvX, uvY), 353.0, 0.28, 0.21) * wMicroCrater;
          }

          return total;
        }

        void main() {
          vUv = uv;
          int face = int(uTileParams.x + 0.5);
          float zoom = uTileParams.y;
          float tx = uTileParams.z;
          float ty = uTileParams.w;

          float tileUVSize = 1.0 / pow(2.0, zoom);
          float hRange = uMaxHeight - uMinHeight;

          // 1. DISPLACEMENT (Real DEM + seamless C2 upsampling & staggered procedural 3D craters on close landing approach)
          float u = tx * tileUVSize + uv.x * tileUVSize;
          float v = ty * tileUVSize + uv.y * tileUVSize;
          vec3 spherePos;
          vec3 dsDu;
          vec3 dsDv;
          faceUvToXyzAndDerivs(face, u, v, spherePos, dsDu, dsDv);

          vec2 srcUv = uSourceUvRect.xy + vUv * uSourceUvRect.z;
          vec2 hUv = (vec2(srcUv.x, 1.0 - srcUv.y) * 256.0 + 1.5) / 259.0;

          float hNorm = 0.0;
          float h = 0.0;
          if (!uDisableHeightmap) {
            hNorm = unpackHeight(texture2D(uHeightMap, hUv));
            h = uMinHeight + hNorm * hRange;
          }

          float worldScale = length(modelViewMatrix[0].xyz);
          vec4 baseViewPos = modelViewMatrix * vec4(spherePos * (uRadii + h), 1.0);
          float baseLocalDist = length(baseViewPos.xyz) / max(worldScale, 1e-12);

          // Blend smoothly from bilinear DEM to C2 Cubic B-Spline identically on L6 and virtual L7+
          // so the L6 <-> L7 subdivision boundary has zero geometry snap.
          if (!uDisableHeightmap && zoom >= 5.5 && baseLocalDist < 90000.0) {
            float hBicubic = sampleHeightBicubic(uHeightMap, hUv, 259.0);
            float bicubicMix = 1.0 - smoothstep(35000.0, 85000.0, baseLocalDist);
            h = uMinHeight + mix(hNorm, hBicubic, bicubicMix) * hRange;
          }

          if (!uDisableHeightmap && uProceduralStrength > 0.001 && baseLocalDist < 75000.0) {
            h += evalProceduralLandingHeight(zoom, tx, ty, vUv.x, vUv.y, baseLocalDist, uProceduralStrength);
          }

          // Skirt vertices drop radially inward by 0.4% of tile arc width to seal any hairline crack
          float rAvg = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
          float skirtDrop = aSkirt * (tileUVSize * rAvg * 0.004);
          vec4 localPos = vec4(spherePos * (uRadii + h - skirtDrop), 1.0);
          vec4 vPosition = modelViewMatrix * localPos;
          vViewPosition = -vPosition.xyz;
          vLocalDist = length(vPosition.xyz) / max(worldScale, 1e-12);
          gl_Position = projectionMatrix * vPosition;
          #include <logdepthbuf_vertex>

          // 2. PASS EXACT ANALYTICAL S2 TANGENT BASIS TO FRAGMENT SHADER (meters per heightmap texel)
          float uStep = tileUVSize / 256.0;
          vec3 rEff = uRadii + h;
          vTangentU = normalMatrix * ((dsDu * uStep) * rEff);
          vTangentV = normalMatrix * ((dsDv * uStep) * rEff);
          vRadialDir = normalMatrix * spherePos;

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
        uniform float uMicroBumpStrength;
        uniform vec3 uRadii;
        uniform sampler2D uDetailMap;
        uniform bool uHasDetailMap;
        uniform float uDetailStrength;
        uniform vec4 uSourceUvRect;
        uniform float uProceduralStrength;

        varying vec3 vViewSunDir;
        varying vec2 vUv;
        varying vec3 vTangentU;
        varying vec3 vTangentV;
        varying vec3 vRadialDir;
        varying vec3 vViewPosition;
        varying float vLocalDist;

        float unpackHeight(vec4 color) {
          if (uHeightEncoding == 1) {
            return (color.r * 65280.0 + color.g * 255.0) / 65535.0;
          }
          return color.r;
        }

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
          if (smoothness <= 0.001) {
            return texture2D(tex, uv);
          }
          vec4 cubic = sampleBicubicBSpline(tex, uv, texSize);
          if (smoothness < 1.0) {
            return mix(texture2D(tex, uv), cubic, smoothness);
          }
          float extra = min(smoothness - 1.0, 2.0);
          float r = extra * 1.25 / texSize;
          vec4 ring = (
            texture2D(tex, uv + vec2( r,  r)) +
            texture2D(tex, uv + vec2(-r,  r)) +
            texture2D(tex, uv + vec2( r, -r)) +
            texture2D(tex, uv + vec2(-r, -r)) +
            texture2D(tex, uv + vec2( r * 1.414, 0.0)) +
            texture2D(tex, uv + vec2(-r * 1.414, 0.0)) +
            texture2D(tex, uv + vec2(0.0,  r * 1.414)) +
            texture2D(tex, uv + vec2(0.0, -r * 1.414))
          ) * 0.125;
          return mix(cubic, ring, min(extra * 0.65, 0.8));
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

        // Exact fragment-shader mirror of procedural 3D landing height (for crisp 3D crater normals)
        float procHash21F(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        vec2 procHash22F(vec2 p) {
          return vec2(procHash21F(p), procHash21F(p + vec2(127.1, 311.7)));
        }

        float procValueNoiseF(vec2 g, float seed) {
          vec2 i = floor(g);
          vec2 f = g - i;
          vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

          vec2 i0 = mod(i, 4096.0) + seed;
          vec2 i1 = mod(i + 1.0, 4096.0) + seed;

          float n00 = procHash21F(vec2(i0.x, i0.y));
          float n10 = procHash21F(vec2(i1.x, i0.y));
          float n01 = procHash21F(vec2(i0.x, i1.y));
          float n11 = procHash21F(vec2(i1.x, i1.y));

          return mix(mix(n00, n10, u.x), mix(n01, n11, u.x), u.y) * 2.0 - 1.0;
        }

        float procCraterOctaveF(vec2 g, float seed, float depthMeters, float density) {
          vec2 i = floor(g);
          vec2 f = g - i;
          float h = 0.0;
          for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
              vec2 off = vec2(float(dx), float(dy));
              vec2 cell = mod(i + off, 4096.0);
              vec2 c = cell + seed;

              float clusterNoise = procValueNoiseF(cell * 0.125, 5.0);
              float effDensity = density * (0.45 + 0.55 * smoothstep(-0.35, 0.55, clusterNoise));
              if (procHash21F(c + vec2(19.3, 73.7)) > effDensity) continue;

              vec2 rnd = procHash22F(c);
              vec2 center = off + vec2(0.18) + rnd * 0.64;
              float rRnd = procHash21F(c + vec2(53.1, 91.7));
              float r = 0.10 + 0.30 * (rRnd * rRnd);
              float age = 0.42 + 0.58 * procHash21F(c + vec2(131.7, 47.3));

              float ecc = 0.92 + 0.16 * procHash21F(c + vec2(211.3, 17.9));
              vec2 diff = f - center;
              vec2 scaledDiff = vec2(diff.x * ecc, diff.y / ecc);
              float q = length(scaledDiff) / r;
              if (q >= 1.65) continue;

              float sizeScale = (r / 0.32) * age;
              float bowlBase = (q < 1.0) ? (1.0 - q * q) : 0.0;
              float bowl = -(bowlBase * sqrt(bowlBase));
              float rimDelta = (q - 1.06) / 0.28;
              float rim = 0.18 * exp(-rimDelta * rimDelta) * (1.0 - smoothstep(1.22, 1.65, q));
              h += (bowl + rim) * depthMeters * sizeScale;
            }
          }
          return h;
        }

        vec2 procGridCoordF(float oct, float zoom, float tx, float ty, float uvX, float uvY) {
          float shift = oct - zoom;
          float scale = exp2(shift);
          vec2 base = (shift >= 0.0)
            ? vec2(mod(tx * scale, 4096.0), mod(ty * scale, 4096.0))
            : vec2(tx * scale, ty * scale);
          return base + vec2(uvX, uvY) * scale;
        }

        float evalProceduralLandingHeightF(
          float zoom,
          float tx,
          float ty,
          float uvX,
          float uvY,
          float localDistMeters,
          float strength
        ) {
          if (strength <= 0.001 || localDistMeters >= 75000.0) return 0.0;

          float total = 0.0;

          float wBroad = (1.0 - smoothstep(16000.0, 75000.0, localDistMeters)) * strength;
          if (wBroad > 0.0005) {
            vec2 g14 = procGridCoordF(14.0, zoom, tx, ty, uvX, uvY);
            total += procValueNoiseF(g14, 11.0) * 2.4 * wBroad;
            total += procCraterOctaveF(g14, 89.0, 4.5, 0.13) * wBroad;
          }

          float wMedCrater = (1.0 - smoothstep(8000.0, 38000.0, localDistMeters)) * strength;
          if (wMedCrater > 0.0005) {
            total += procCraterOctaveF(procGridCoordF(15.0, zoom, tx, ty, uvX, uvY), 113.0, 2.8, 0.18) * wMedCrater;
          }

          float wMid = (1.0 - smoothstep(2500.0, 18000.0, localDistMeters)) * strength;
          if (wMid > 0.0005) {
            total += procValueNoiseF(procGridCoordF(16.0, zoom, tx, ty, uvX, uvY), 37.0) * 0.85 * wMid;
          }

          float wSmallCrater = (1.0 - smoothstep(1800.0, 12000.0, localDistMeters)) * strength;
          if (wSmallCrater > 0.0005) {
            total += procCraterOctaveF(procGridCoordF(17.0, zoom, tx, ty, uvX, uvY), 229.0, 0.95, 0.19) * wSmallCrater;
          }

          float wFine = (1.0 - smoothstep(250.0, 3500.0, localDistMeters)) * strength;
          if (wFine > 0.0005) {
            total += procValueNoiseF(procGridCoordF(18.0, zoom, tx, ty, uvX, uvY), 71.0) * 0.25 * wFine;
          }

          float wMicroCrater = (1.0 - smoothstep(200.0, 2200.0, localDistMeters)) * strength;
          if (wMicroCrater > 0.0005) {
            total += procCraterOctaveF(procGridCoordF(19.0, zoom, tx, ty, uvX, uvY), 353.0, 0.28, 0.21) * wMicroCrater;
          }

          return total;
        }

        void main() {
          #include <logdepthbuf_fragment>

          // Map tile-local vUv into Level-6 source tile UV space (identity for real tiles zoom <= 6)
          vec2 srcUv = uSourceUvRect.xy + vUv * uSourceUvRect.z;

          // 1. PER-FRAGMENT 3x3 SCHARR NORMALS ON EXACT ANALYTICAL S2 TANGENTS (+ 3D PROCEDURAL CRATER NORMALS)
          vec3 normal;
          if (uDisableHeightmap) {
            normal = normalize(cross(vTangentU, vTangentV));
          } else {
            vec2 hUv = (vec2(srcUv.x, 1.0 - srcUv.y) * 256.0 + 1.5) / 259.0;
            float ts = 1.0 / 259.0;
            float hRange = uMaxHeight - uMinHeight;

            // Note: +u is +ts in hUv.x; +v (higher vUv.y) is -ts in hUv.y
            float h_mu_pv = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts, -ts)));
            float h_0_pv  = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0, -ts)));
            float h_pu_pv = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts, -ts)));

            float h_mu_0  = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts, 0.0)));
            float h_pu_0  = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts, 0.0)));

            float h_mu_mv = unpackHeight(texture2D(uHeightMap, hUv + vec2(-ts,  ts)));
            float h_0_mv  = unpackHeight(texture2D(uHeightMap, hUv + vec2(0.0,  ts)));
            float h_pu_mv = unpackHeight(texture2D(uHeightMap, hUv + vec2( ts,  ts)));

            // Scale base DEM slope by uSourceUvRect.z so it matches this virtual tile's tangent step size
            float du = ((3.0 * h_pu_mv + 10.0 * h_pu_0 + 3.0 * h_pu_pv) -
                        (3.0 * h_mu_mv + 10.0 * h_mu_0 + 3.0 * h_mu_pv)) * (hRange / 32.0) * uSourceUvRect.z;
            float dv = ((3.0 * h_mu_pv + 10.0 * h_0_pv + 3.0 * h_pu_pv) -
                        (3.0 * h_mu_mv + 10.0 * h_0_mv + 3.0 * h_pu_mv)) * (hRange / 32.0) * uSourceUvRect.z;

            // Add exact zoom-invariant physical slopes from 3D procedural hills & micro-craters on close landing approach
            if (uProceduralStrength > 0.001 && vLocalDist < 75000.0) {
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
              float epsU = stepTexU / 256.0;
              float epsV = stepTexV / 256.0;

              float hp_pu = evalProceduralLandingHeightF(zoom, tx, ty, vUv.x + epsU, vUv.y, vLocalDist, uProceduralStrength);
              float hp_mu = evalProceduralLandingHeightF(zoom, tx, ty, vUv.x - epsU, vUv.y, vLocalDist, uProceduralStrength);
              float hp_pv = evalProceduralLandingHeightF(zoom, tx, ty, vUv.x, vUv.y + epsV, vLocalDist, uProceduralStrength);
              float hp_mv = evalProceduralLandingHeightF(zoom, tx, ty, vUv.x, vUv.y - epsV, vLocalDist, uProceduralStrength);
              du += (hp_pu - hp_mu) / (2.0 * stepTexU);
              dv += (hp_pv - hp_mv) / (2.0 * stepTexV);
            }

            vec3 dPu = vTangentU + vRadialDir * (du * uReliefStrength);
            vec3 dPv = vTangentV + vRadialDir * (dv * uReliefStrength);
            normal = normalize(cross(dPu, dPv));
          }

          // Face-specific UV transformation for polar faces (in source tile UV space)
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

          // 2. COLOR & ALBEDO PAN-SHARPENING (+ OPTIONAL ALBEDO MICRO-BUMP)
          // When a dedicated high-res albedo layer exists (e.g. Moon 8k color + 100m albedo),
          // apply full color smoothing to remove low-res color blocks; when color itself is the
          // primary high-res surface map (e.g. Mars 512px Tianwen-1), keep smoothing gentle so detail stays crisp.
          vec2 colorUv = texUv * uColorUvTransform.x + uColorUvTransform.y;
          float effSmooth = uHasAlbedo ? uColorSmoothness : min(uColorSmoothness * 0.25, 0.75);
          vec4 texColor = sampleColorSmooth(uColorMap, colorUv, uColorMapSize, effSmooth);
          vec3 finalColor = texColor.rgb;

          if (uHasAlbedo) {
            vec2 albedoUv = texUv * uAlbedoUvTransform.x + uAlbedoUvTransform.y;
            const vec3 W = vec3(0.299, 0.587, 0.114);

            if (uEnablePanSharpening) {
              vec4 albedo = texture2D(uAlbedoMap, albedoUv);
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

            // Subtle high-frequency micro-bump from high-res albedo gradient
            if (uMicroBumpStrength > 0.001) {
              float aStep = 1.0 / max(uAlbedoMapSize, 64.0);
              float a_pu = dot(texture2D(uAlbedoMap, albedoUv + vec2( aStep, 0.0)).rgb, W);
              float a_mu = dot(texture2D(uAlbedoMap, albedoUv + vec2(-aStep, 0.0)).rgb, W);
              float a_pv = dot(texture2D(uAlbedoMap, albedoUv + vec2(0.0, -aStep)).rgb, W);
              float a_mv = dot(texture2D(uAlbedoMap, albedoUv + vec2(0.0,  aStep)).rgb, W);

              float dAu = (a_pu - a_mu) * uMicroBumpStrength;
              float dAv = (a_pv - a_mv) * uMicroBumpStrength;
              normal = normalize(normal - normalize(vTangentU) * dAu - normalize(vTangentV) * dAv);
            }
          }

          // 2b. ALTITUDE-ADAPTIVE MULTI-OCTAVE PROCEDURAL REGOLITH MICRO-DETAIL (Level 7 -> 10+ landing)
          if (uHasDetailMap && uDetailStrength > 0.001) {
            float viewDist = vLocalDist;
            float planetR = (uRadii.x + uRadii.y + uRadii.z) / 3.0;
            float relDist = viewDist / max(planetR, 1.0);
            // Invisible from orbit (pure satellite imagery); ramps in smoothly as albedo texels approach screen resolution
            float detailFade = 1.0 - smoothstep(0.015, 0.14, relDist);

            if (detailFade > 0.001) {
              float zoom = uTileParams.y;
              float faceArc = planetR * 1.5707963;
              float logFreq = clamp(log2(faceArc / max(viewDist * 0.18, 1.5)), 8.0, 20.0);

              float octIdx = floor(logFreq * 0.5);
              float octFrac = fract(logFreq * 0.5);
              float octA = octIdx * 2.0;
              float octB = octA + 2.0;
              float octC = octA + 4.0;

              // Smooth 3-octave bell cascade (zero popping across octave transitions)
              float wA = (1.0 - octFrac) * 0.5;
              float wB = 0.5;
              float wC = octFrac * 0.5;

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

              float effDetail = detailFade * uDetailStrength;
              normal = normalize(normal + detailNorm * (0.42 * effDetail));
              finalColor *= clamp(1.0 + detailGrain * (0.24 * effDetail), 0.72, 1.32);
            }
          }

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
          float geomNdotL = dot(normalize(vRadialDir), lightDir);
          float terminatorMask = smoothstep(-0.08, 0.04, geomNdotL);

          float diffuse = mix(orenNayar, lommelSeeliger, uRegolithFactor) * terminatorMask * uSunIntensity;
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

