import * as THREE from 'three';
import { hdrActiveUniform } from '../../core/hdrPipeline';
import { getActiveQualitySettings } from '../../core/qualityProfile';
import { RENDER_ORDER } from '../../core/renderLayers';
import type { S2PlanetId } from '../../config/tilesetUrls';

export interface S2AtmospherePreset {
  dayColor: [number, number, number];
  sunsetColor: [number, number, number];
  intensity: number;
  haloScale: number;
  hasClouds: boolean;
  cloudOpacity: number;
  cloudAltitudeScale: number;
}

const ATMOSPHERE_PRESETS: Partial<Record<S2PlanetId, S2AtmospherePreset>> = {
  earth: {
    dayColor: [0.16, 0.40, 0.95], // Pure Rayleigh azure-blue (avoids ACES turquoise shift!)
    sunsetColor: [0.16, 0.26, 0.54], // Authentic deep twilight indigo along terminator (no cartoon red band)
    intensity: 0.44,
    haloScale: 1.018, // Crisp Apollo/Himawari-8 thin blue horizon line
    hasClouds: true,
    cloudOpacity: 0.88,
    cloudAltitudeScale: 1.0032,
  },
  mars: {
    dayColor: [0.88, 0.56, 0.36],
    sunsetColor: [0.44, 0.56, 0.82], // Authentic Martian dusty-blue twilight scatter
    intensity: 0.42,
    haloScale: 1.028,
    hasClouds: false,
    cloudOpacity: 0.0,
    cloudAltitudeScale: 1.004,
  },
  venus: {
    dayColor: [0.96, 0.84, 0.58],
    sunsetColor: [0.92, 0.56, 0.24],
    intensity: 0.55,
    haloScale: 1.032,
    hasClouds: false,
    cloudOpacity: 0.0,
    cloudAltitudeScale: 1.006,
  },
  titan: {
    dayColor: [0.92, 0.66, 0.24], // Cassini golden-amber tholin & nitrogen haze
    sunsetColor: [0.76, 0.36, 0.12],
    intensity: 0.62,
    haloScale: 1.045,
    hasClouds: false,
    cloudOpacity: 0.0,
    cloudAltitudeScale: 1.01,
  },
};

export function getS2AtmospherePreset(planetId: S2PlanetId): S2AtmospherePreset | null {
  return ATMOSPHERE_PRESETS[planetId] ?? null;
}

let sharedCloudTexture: THREE.Texture | null = null;

function getSharedCloudTexture(): THREE.Texture {
  if (sharedCloudTexture) return sharedCloudTexture;
  const loader = new THREE.TextureLoader();
  const tex = loader.load('/assets/textures/midres/earth_clouds.webp');
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  sharedCloudTexture = tex;
  return tex;
}

/**
 * Shared photorealistic Cloud Deck + Rayleigh Atmosphere Halo for S2 planetary globes.
 *
 * Operates in planet-local physical meters (Y-up GLTF ellipsoid frame) so it attaches identically
 * to both `S2BodyGlobe` (Main Simulation) and `s2-viewer` (S2 Custom Viewer).
 */
export class S2AtmosphereLayer {
  public readonly group: THREE.Group;
  public readonly preset: S2AtmospherePreset;

  public cloudsEnabled: boolean;
  public cloudOpacity: number;
  public cloudDriftSpeed: number = 0.00022;
  public atmosphereEnabled: boolean = true;
  public atmosphereIntensity: number;
  public cutawayEnabled: boolean = false;
  /** Smooth 0..1 reveal multiplier synced with S2BodyGlobe proxy -> S2 crossfade. */
  public revealFade: number = 1.0;

  private cloudMesh: THREE.Mesh | null = null;
  private cloudMat: THREE.ShaderMaterial | null = null;
  private haloMesh: THREE.Mesh;
  private haloMat: THREE.ShaderMaterial;
  private limbMesh: THREE.Mesh;
  private limbMat: THREE.ShaderMaterial;
  private sharedGeo: THREE.SphereGeometry;

  private radii: THREE.Vector3 = new THREE.Vector3(6378137, 6356752, 6378137);
  private invWorldMatrix: THREE.Matrix4 = new THREE.Matrix4();
  private localCamPos: THREE.Vector3 = new THREE.Vector3();
  private localSunDir: THREE.Vector3 = new THREE.Vector3(1, 0, 0);

  constructor(planetId: S2PlanetId, ellipsoidRadii?: THREE.Vector3) {
    const preset = getS2AtmospherePreset(planetId);
    if (!preset) {
      throw new Error(`No atmosphere preset defined for ${planetId}`);
    }
    this.preset = preset;
    this.cloudsEnabled = preset.hasClouds;
    this.cloudOpacity = preset.cloudOpacity;
    this.atmosphereIntensity = preset.intensity;

    this.group = new THREE.Group();
    this.group.name = `s2-atmosphere-${planetId}`;

    this.sharedGeo = new THREE.SphereGeometry(1.0, 96, 64);

    // 1. Cloud Deck (Earth)
    if (preset.hasClouds) {
      const cloudTex = getSharedCloudTexture();
      this.cloudMat = new THREE.ShaderMaterial({
        uniforms: {
          uCloudMap: { value: cloudTex },
          uCloudIsKtx2: { value: 0.0 },
          uLiveCloudMap: { value: cloudTex },
          uUseLiveClouds: { value: 0.0 },
          uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
          uSunIntensity: { value: 2.0 },
          uAmbientIntensity: { value: 0.015 },
          uOpacity: { value: preset.cloudOpacity },
          uDrift: { value: 0.0 },
          uCloseFade: { value: 1.0 },
          uCloudRadii: { value: new THREE.Vector3(6378137, 6356752, 6378137) },
          uEclipseOccluder: { value: new THREE.Vector4(0, 0, 0, 0) },
          uEclipseSunAngRad: { value: 0.00465 },
          uEclipseHighlight: { value: 0.0 },
          uCutawayEnabled: { value: 0.0 },
          uFastClouds: { value: 0.0 },
          uHdrActive: hdrActiveUniform,
        },
        vertexShader: `
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 vUv;
          varying vec3 vNormalLocal;
          varying vec3 vPosLocal;
          void main() {
            vUv = uv;
            vNormalLocal = normalize(normal);
            vPosLocal = position;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
            #include <logdepthbuf_vertex>
          }
        `,
        fragmentShader: `
          precision highp float;
          #include <common>
          #include <logdepthbuf_pars_fragment>

          uniform sampler2D uCloudMap;
          uniform float uCloudIsKtx2;
          uniform sampler2D uLiveCloudMap;
          uniform float uUseLiveClouds;
          uniform vec3 uSunDirLocal;
          uniform float uSunIntensity;
          uniform float uAmbientIntensity;
          uniform float uOpacity;
          uniform float uDrift;
          uniform float uCloseFade;
          uniform vec3 uCloudRadii;
          uniform vec4 uEclipseOccluder;
          uniform float uEclipseSunAngRad;
          uniform float uEclipseHighlight;
          uniform float uCutawayEnabled;
          uniform float uFastClouds;
          uniform float uHdrActive;

          varying vec2 vUv;
          varying vec3 vNormalLocal;
          varying vec3 vPosLocal;

          float hash31(vec3 p) {
            p = fract(p * 0.1031);
            p += dot(p, p.yzx + 33.33);
            return fract((p.x + p.y) * p.z);
          }

          float noise3(vec3 p) {
            vec3 i = floor(p);
            vec3 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
            float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
            float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
            float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
            float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
            float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
            float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
            float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
            float nx00 = mix(n000, n100, f.x);
            float nx10 = mix(n010, n110, f.x);
            float nx01 = mix(n001, n101, f.x);
            float nx11 = mix(n011, n111, f.x);
            return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
          }

          // Fast 4-tap C2 Cubic B-Spline texture filter on 8192x4096 clouds: eliminates bilinear diamonds
          // in Low Earth Orbit while letting hardware RepeatWrapping handle horizontal wrap seamlessly!
          vec3 sampleCloudBicubic(vec2 uv) {
            vec2 texSz = vec2(8192.0, 4096.0);
            vec2 tc = uv * texSz - 0.5;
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
            vec2 uv0 = (tcBase + 0.5 + t0) / texSz;
            vec2 uv1 = (tcBase + 0.5 + t1) / texSz;
            vec3 c00 = texture2D(uCloudMap, vec2(uv0.x, clamp(uv0.y, 0.001, 0.999)), -4.0).rgb;
            vec3 c10 = texture2D(uCloudMap, vec2(uv1.x, clamp(uv0.y, 0.001, 0.999)), -4.0).rgb;
            vec3 c01 = texture2D(uCloudMap, vec2(uv0.x, clamp(uv1.y, 0.001, 0.999)), -4.0).rgb;
            vec3 c11 = texture2D(uCloudMap, vec2(uv1.x, clamp(uv1.y, 0.001, 0.999)), -4.0).rgb;
            return (c00 * s0.x + c10 * s1.x) * s0.y + (c01 * s0.x + c11 * s1.x) * s1.y;
          }

          float sampleLiveCloudClean(vec2 uv, float lodBias) {
            // Rely on hardware RepeatWrapping for uv.x (NEVER fract() -> avoids 1-px mipmap seam line!)
            vec2 wUv = vec2(uv.x, clamp(uv.y, 0.001, 0.999));
            float rawIr = texture2D(uLiveCloudMap, wUv, lodBias).r;
            // Convert compressed thermal-IR brightness temperature into natural visible-light optical thickness
            // (matches NASA MODIS visible cloud translucency ~0.22 mean without chalk-white clipping!)
            float normIr = clamp((rawIr - 0.30) / 0.70, 0.0, 1.0);
            return pow(normIr, 3.0) * 0.82;
          }

          float sampleCloudHeightAt(vec2 nasaUv, vec2 liveUv, float polarBlend) {
            vec2 wNasa = vec2(nasaUv.x, clamp(nasaUv.y, 0.001, 0.999));
            // Mipmap LOD bias +1.4 gives a hardware-smoothed cloud-top relief heightfield in 1 tap
            float hNasa = texture2D(uCloudMap, wNasa, 1.4).r;
            float h = hNasa;
            if (uUseLiveClouds > 0.5 && polarBlend < 0.999) {
              float hLive = sampleLiveCloudClean(liveUv, 1.2);
              h = mix(hLive, hNasa, polarBlend);
            }
            return pow(max(h, 0.0), 0.82);
          }

          void main() {
            #include <logdepthbuf_fragment>
            vec3 sp = normalize(vPosLocal);
            if (uCutawayEnabled > 0.5 && sp.x > 0.0 && sp.y > 0.0 && sp.z > 0.0) discard;
            // KTX2 textures use flipY=false (+90N at v=0); WebP fallback uses flipY=true (+90N at v=1)
            float vCoord = mix(vUv.y, 1.0 - vUv.y, uCloudIsKtx2);
            // Continuous unwrapped U (hardware RepeatWrapping wraps seamlessly with zero meridian seam!)
            vec2 cuv = vec2(vUv.x + uDrift, vCoord);
            vec3 cTex = texture2D(uCloudMap, cuv).rgb;
            // Blend into C2 Cubic B-Spline ONLY when magnifying in Low Earth Orbit (skipped in Performance mode)
            if (uCloudIsKtx2 > 0.5 && uFastClouds < 0.5) {
              float texelsPerPx = fwidth(cuv.x) * 8192.0;
              float bicubicWeight = 1.0 - smoothstep(0.75, 1.85, texelsPerPx);
              if (bicubicWeight > 0.005) {
                cTex = mix(cTex, sampleCloudBicubic(cuv), bicubicWeight);
              }
            }
            float baseCloud = cTex.r;
            // Geostationary live satellites cover +/-60 deg cleanly; blend seamlessly into NASA 8K polar clouds above +/-56 deg
            float polarBlend = smoothstep(0.82, 0.91, abs(sp.y));
            vec2 liveUv = vec2(vUv.x, vUv.y);
            if (uUseLiveClouds > 0.5 && polarBlend < 0.999) {
              float liveCloud = sampleLiveCloudClean(liveUv, 0.0);
              baseCloud = mix(liveCloud, baseCloud, polarBlend);
            }
            float baseHeight = uFastClouds < 0.5 ? sampleCloudHeightAt(cuv, liveUv, polarBlend) : baseCloud;

            // Subtle 3D spherical wispy turbulence (skipped in Performance mode to save 16 hash31/px!)
            float cloud = baseCloud;
            if (uFastClouds < 0.5) {
              float wispDrift = mix(uDrift, 0.0, uUseLiveClouds);
              float wisp =
                noise3(sp * 56.0 + vec3(wispDrift * 14.0, wispDrift * 4.0, 0.0)) * 0.62 +
                noise3(sp * 132.0 - vec3(wispDrift * 26.0, 0.0, wispDrift * 6.0)) * 0.38;
              float wispAmp = mix(0.22, 0.13, uCloudIsKtx2);
              cloud = clamp(baseCloud + (wisp - 0.5) * wispAmp * smoothstep(0.06, 0.52, baseCloud), 0.0, 1.0);
            }
            cloud = smoothstep(0.045, 0.92, cloud);

            float alpha = cloud * uOpacity * uCloseFade;
            if (alpha < 0.004) discard;

            vec3 n = normalize(vNormalLocal);
            vec3 sunDir = normalize(uSunDirLocal);
            float NdotL = dot(n, sunDir);
            float dayTerm = smoothstep(-0.20, 0.26, NdotL);
            float lit = max(NdotL, 0.0);

            // 3D Cloud-Top Relief & Directional Self-Shadowing (skipped in Performance mode)
            float sunwardBoost = 0.0;
            float selfOcc = 0.0;
            float reliefFade = smoothstep(-0.08, 0.16, NdotL);
            if (uFastClouds < 0.5 && reliefFade > 0.001) {
              vec3 eastRaw = vec3(sp.z, 0.0, -sp.x);
              float cosLat = length(eastRaw);
              vec3 tanEast = (cosLat > 1e-4) ? (eastRaw / cosLat) : vec3(0.0, 0.0, -1.0);
              vec3 tanNorth = normalize(cross(sp, tanEast));
              float sunE = dot(sunDir, tanEast);
              float sunN = dot(sunDir, tanNorth);
              // Northward motion decreases v in KTX2 (v=0 at North Pole) and increases v in JPEG/WebP (v=1 at North Pole)
              float vSignNasa = mix(1.0, -1.0, uCloudIsKtx2);
              float uScale = 0.5 / max(cosLat, 0.30);
              vec2 sunUvNasa = vec2(sunE * uScale, sunN * vSignNasa);
              vec2 sunUvLive = vec2(sunE * uScale, sunN);
              float sunUvLen = length(sunUvNasa);
              if (sunUvLen > 0.01) {
                sunUvNasa /= sunUvLen;
                sunUvLive /= max(length(sunUvLive), 0.01);
                float stepBase = mix(0.0012, 0.00058, uCloudIsKtx2);
                float h1 = sampleCloudHeightAt(cuv + sunUvNasa * stepBase, liveUv + sunUvLive * stepBase, polarBlend);
                float h2 = sampleCloudHeightAt(cuv + sunUvNasa * (stepBase * 2.5), liveUv + sunUvLive * (stepBase * 2.5), polarBlend);
                float lowSunRelief = mix(1.55, 0.60, smoothstep(0.06, 0.72, lit)) * reliefFade;
                selfOcc = clamp((max(h1 - baseHeight, 0.0) * 1.10 + max(h2 - baseHeight, 0.0) * 0.70) * lowSunRelief, 0.0, 0.62);
                sunwardBoost = clamp(max(baseHeight - h1, 0.0) * 0.62 * lowSunRelief, 0.0, 0.24);
              }
            }

            // Analytical Moon eclipse shadow across Earth's cloud deck (exact match with S2 surface shadow!)
            float cloudEclipse = 1.0;
            if (uEclipseOccluder.w > 0.0 && NdotL > -0.05) {
              vec3 cloudPosM = vPosLocal * uCloudRadii;
              vec3 toOcc = uEclipseOccluder.xyz - cloudPosM;
              float tProj = dot(toOcc, sunDir);
              if (tProj > 0.0) {
                float perp2 = max(dot(toOcc, toOcc) - tProj * tProj, 0.0);
                float sepAng = sqrt(perp2) / tProj;
                float occAng = uEclipseOccluder.w / tProj;
                float sunAng = max(uEclipseSunAngRad, 1e-5);
                float outerAng = sunAng + occAng;
                if (sepAng < outerAng) {
                  float innerAng = abs(occAng - sunAng);
                  float pen = clamp((sepAng - innerAng) / max(outerAng - innerAng, 1e-6), 0.0, 1.0);
                  float penSmooth = pen * pen * (3.0 - 2.0 * pen);
                  float coreVis = (occAng >= sunAng)
                    ? 0.0
                    : clamp(1.0 - (occAng * occAng) / (sunAng * sunAng), 0.0, 1.0);
                  cloudEclipse = mix(coreVis, 1.0, penSmooth);
                  if (uEclipseHighlight > 0.01) {
                    float coreSpot = 1.0 - smoothstep(max(innerAng, outerAng * 0.08), outerAng * 0.24, sepAng);
                    cloudEclipse = mix(cloudEclipse, pow(cloudEclipse, 2.1) * (1.0 - 0.72 * coreSpot), uEclipseHighlight);
                  }
                }
              }
            }

            // Continuous C2-smooth atmospheric twilight wrap (zero kink at NdotL=0, zero dark-grey shelf!)
            float wrapLit = clamp((NdotL + 0.12) / 1.12, 0.0, 1.0);
            float wrapEase = wrapLit * wrapLit * (3.0 - 2.0 * wrapLit);
            float solarCurve = mix(wrapEase * wrapEase, pow(wrapLit, 1.05), smoothstep(0.04, 0.42, wrapLit));

            // Subtle photographic dusk warmth on grazing high-altitude cloud tops + cool sky-blue self-shadows
            float twilight = smoothstep(-0.10, 0.06, NdotL) * (1.0 - smoothstep(0.06, 0.34, NdotL));
            vec3 cloudCol = mix(vec3(0.96, 0.98, 1.0), vec3(0.94, 0.85, 0.76), twilight * 0.30);
            vec3 shadedCloudCol = mix(cloudCol, cloudCol * vec3(0.76, 0.84, 0.98), selfOcc * 0.72);

            // Soft forward scatter + 3D relief self-shading on day side, smoothly melting into subtle night veil
            float reliefLit = (1.0 - selfOcc * 0.50) + sunwardBoost * (0.55 + 0.45 * cloud);
            float diffuse = solarCurve * reliefLit * cloudEclipse * uSunIntensity;
            vec3 nightTint = vec3(0.025, 0.04, 0.075) * (uAmbientIntensity * 0.22);
            vec3 finalRgb = shadedCloudCol * diffuse + mix(nightTint, shadedCloudCol * (uAmbientIntensity * 0.55), dayTerm);
            float effAlpha = alpha * mix(0.32, 1.0, dayTerm);
            // Compensate linear-space alpha blending in RGBA16F HDR (where linear a=0.25 over dark ocean
            // displays as sRGB 0.56 -> 2x thicker wisps!) so cloud coverage matches SDR 1:1.
            if (uHdrActive > 0.5) {
              effAlpha = pow(clamp(effAlpha, 0.0, 1.0), 1.85);
            }

            // Subtle 8-bit display anti-banding dither across smooth twilight gradients
            float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
            finalRgb = max(finalRgb + dither, vec3(0.0));

            gl_FragColor = vec4(finalRgb, effAlpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
      });
      this.cloudMesh = new THREE.Mesh(this.sharedGeo, this.cloudMat);
      this.cloudMesh.renderOrder = RENDER_ORDER.S2_CLOUDS;
      this.cloudMesh.frustumCulled = false;
      this.group.add(this.cloudMesh);
    }

    // 2. Inner Rayleigh Limb Scattering Shell (FrontSide)
    this.limbMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
        uDayColor: { value: new THREE.Color(...preset.dayColor) },
        uSunsetColor: { value: new THREE.Color(...preset.sunsetColor) },
        uIntensity: { value: preset.intensity },
        uSunIntensity: { value: 2.0 },
        uNightAirglow: { value: planetId === 'earth' ? 1.0 : 0.0 },
        uCutawayEnabled: { value: 0.0 },
        uHdrActive: hdrActiveUniform,
      },
      vertexShader: `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;
        void main() {
          vNormalLocal = normalize(normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform vec3 uSunDirLocal;
        uniform vec3 uDayColor;
        uniform vec3 uSunsetColor;
        uniform float uIntensity;
        uniform float uSunIntensity;
        uniform float uCutawayEnabled;
        uniform float uHdrActive;

        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;

        void main() {
          #include <logdepthbuf_fragment>
          if (uCutawayEnabled > 0.5 && vNormalLocal.x > 0.0 && vNormalLocal.y > 0.0 && vNormalLocal.z > 0.0) discard;
          vec3 nV = normalize(vNormalView);
          vec3 vD = normalize(vViewDir);
          float rim = pow(1.0 - max(dot(nV, vD), 0.0), 4.8);

          float NdotL = dot(normalize(vNormalLocal), normalize(uSunDirLocal));
          float sunlit = smoothstep(-0.08, 0.30, NdotL);
          float twilight = smoothstep(-0.10, 0.04, NdotL) * (1.0 - smoothstep(0.04, 0.28, NdotL));

          vec3 col = mix(uDayColor, uSunsetColor, twilight * 0.45);
          // In SDR, AdditiveBlending adds sRGB-encoded values; in Linear RGBA16F HDR, compensate linear strength
          // so Earth's Rayleigh blue atmospheric rim matches SDR vibrancy seamlessly.
          float hdrComp = mix(1.0, 2.35, uHdrActive);
          float strength = rim * sunlit * uIntensity * min(uSunIntensity, 2.2) * 0.22 * hdrComp;
          if (strength < 0.002) discard;

          gl_FragColor = vec4(col * strength, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    this.limbMesh = new THREE.Mesh(this.sharedGeo, this.limbMat);
    this.limbMesh.renderOrder = RENDER_ORDER.S2_ATMOSPHERE_LIMB;
    this.limbMesh.frustumCulled = false;
    this.group.add(this.limbMesh);

    // 3. Outer Atmospheric Horizon Halo (BackSide)
    this.haloMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDirLocal: { value: new THREE.Vector3(1, 0, 0) },
        uDayColor: { value: new THREE.Color(...preset.dayColor) },
        uSunsetColor: { value: new THREE.Color(...preset.sunsetColor) },
        uIntensity: { value: preset.intensity },
        uSunIntensity: { value: 2.0 },
        uNightAirglow: { value: planetId === 'earth' ? 1.0 : 0.0 },
        uCutawayEnabled: { value: 0.0 },
        uHdrActive: hdrActiveUniform,
      },
      vertexShader: `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;
        void main() {
          vNormalLocal = normalize(normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: `
        precision highp float;
        #include <common>
        #include <logdepthbuf_pars_fragment>

        uniform vec3 uSunDirLocal;
        uniform vec3 uDayColor;
        uniform vec3 uSunsetColor;
        uniform float uIntensity;
        uniform float uSunIntensity;
        uniform float uNightAirglow;
        uniform float uCutawayEnabled;
        uniform float uHdrActive;

        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vNormalLocal;

        void main() {
          #include <logdepthbuf_fragment>
          if (uCutawayEnabled > 0.5 && vNormalLocal.x > 0.0 && vNormalLocal.y > 0.0 && vNormalLocal.z > 0.0) discard;
          // BackSide shell: normal faces outward, so -dot(nV, vD) peaks near the inner planet edge and fades smoothly to 0 at outer rim
          float edge = clamp(-dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
          float halo = pow(edge, 6.8) * smoothstep(0.0, 0.28, edge);

          float NdotL = dot(normalize(vNormalLocal), normalize(uSunDirLocal));
          float sunlit = smoothstep(-0.10, 0.28, NdotL);
          float twilight = smoothstep(-0.12, 0.04, NdotL) * (1.0 - smoothstep(0.04, 0.28, NdotL));

          vec3 col = mix(uDayColor, uSunsetColor, twilight * 0.40);
          float hdrComp = mix(1.0, 1.95, uHdrActive);
          vec3 outCol = col * (halo * sunlit * uIntensity * min(uSunIntensity, 2.2) * 0.46 * hdrComp);

          // Ultra-delicate ISS upper-atmosphere oxygen airglow (557.7 nm) kissing Earth's night limb
          if (uNightAirglow > 0.01) {
            float nightLimb = 1.0 - smoothstep(-0.18, 0.04, NdotL);
            float thinAirglow = pow(edge, 11.0) * smoothstep(0.0, 0.22, edge);
            vec3 airglowCol = vec3(0.08, 0.28, 0.22);
            outCol += airglowCol * (thinAirglow * nightLimb * uNightAirglow * 0.09);
          }

          if (max(outCol.r, max(outCol.g, outCol.b)) < 0.0018) discard;

          gl_FragColor = vec4(outCol, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    });
    this.haloMesh = new THREE.Mesh(this.sharedGeo, this.haloMat);
    this.haloMesh.renderOrder = RENDER_ORDER.S2_ATMOSPHERE_HALO;
    this.haloMesh.frustumCulled = false;
    this.group.add(this.haloMesh);

    if (ellipsoidRadii) {
      this.setEllipsoidRadii(ellipsoidRadii);
    } else {
      this.setEllipsoidRadii(this.radii);
    }
  }

  public setEllipsoidRadii(radii: THREE.Vector3): void {
    this.radii.copy(radii);
    if (this.cloudMesh) {
      this.cloudMesh.scale.copy(radii).multiplyScalar(this.preset.cloudAltitudeScale);
      if (this.cloudMat) {
        this.cloudMat.uniforms.uCloudRadii.value
          .copy(radii)
          .multiplyScalar(this.preset.cloudAltitudeScale);
      }
    }
    this.limbMesh.scale.copy(radii).multiplyScalar(1.0026);
    this.haloMesh.scale.copy(radii).multiplyScalar(this.preset.haloScale);
  }

  public setCloudTexture(tex: THREE.Texture | null, isKtx2: boolean = true): void {
    if (!this.cloudMat) return;
    const nextTex = tex ?? getSharedCloudTexture();
    const nextIsKtx2 = tex ? (isKtx2 ? 1.0 : 0.0) : 0.0;
    if (this.cloudMat.uniforms.uCloudMap.value !== nextTex) {
      this.cloudMat.uniforms.uCloudMap.value = nextTex;
    }
    this.cloudMat.uniforms.uCloudIsKtx2.value = nextIsKtx2;
  }

  public setLiveCloudTexture(tex: THREE.Texture | null, enabled: boolean): void {
    if (!this.cloudMat) return;
    if (tex && this.cloudMat.uniforms.uLiveCloudMap.value !== tex) {
      this.cloudMat.uniforms.uLiveCloudMap.value = tex;
    }
    this.cloudMat.uniforms.uUseLiveClouds.value = enabled && tex ? 1.0 : 0.0;
  }

  public setEclipseOccluder(
    occluderLocal: THREE.Vector4,
    sunAngRad: number,
    highlight: number = 0.0
  ): void {
    if (this.cloudMat) {
      this.cloudMat.uniforms.uEclipseOccluder.value.copy(occluderLocal);
      this.cloudMat.uniforms.uEclipseSunAngRad.value = sunAngRad;
      this.cloudMat.uniforms.uEclipseHighlight.value = highlight;
    }
  }

  public update(
    camera: THREE.Camera,
    sunDirWorld: THREE.Vector3,
    sunIntensity: number,
    ambientIntensity: number,
    elapsedSeconds: number,
    explicitCloudDriftCycles?: number
  ): void {
    this.group.updateWorldMatrix(true, false);
    this.invWorldMatrix.copy(this.group.matrixWorld).invert();

    // Transform world sun direction into planet-local space (ignoring translation & uniform scale)
    this.localSunDir.copy(sunDirWorld).transformDirection(this.invWorldMatrix).normalize();

    // Compute local camera altitude above planet surface so clouds fade cleanly when diving beneath them
    this.localCamPos.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(this.invWorldMatrix);
    const meanR = (this.radii.x + this.radii.y + this.radii.z) / 3.0;
    const camAlt = this.localCamPos.length() - meanR;
    const cloudAlt = meanR * (this.preset.cloudAltitudeScale - 1.0);

    if (this.cloudMesh && this.cloudMat) {
      const showClouds = this.cloudsEnabled && this.cloudOpacity > 0.005;
      this.cloudMesh.visible = showClouds;
      if (showClouds) {
        // Part clouds smoothly between ~260 km and ~75 km altitude as camera descends toward
        // Auto-HD ground imagery so close-up views aren't veiled by magnified orbital cloud wisps.
        const closeFade = THREE.MathUtils.smoothstep(camAlt, cloudAlt * 3.6, cloudAlt * 13.0);
        this.cloudMat.uniforms.uSunDirLocal.value.copy(this.localSunDir);
        this.cloudMat.uniforms.uSunIntensity.value = sunIntensity;
        this.cloudMat.uniforms.uAmbientIntensity.value = ambientIntensity;
        this.cloudMat.uniforms.uOpacity.value = this.cloudOpacity * this.revealFade;
        const rawDrift =
          explicitCloudDriftCycles !== undefined
            ? explicitCloudDriftCycles
            : elapsedSeconds * this.cloudDriftSpeed;
        this.cloudMat.uniforms.uDrift.value = ((rawDrift % 1.0) + 1.0) % 1.0;
        this.cloudMat.uniforms.uCloseFade.value = closeFade;
        this.cloudMat.uniforms.uCutawayEnabled.value = this.cutawayEnabled ? 1.0 : 0.0;
        this.cloudMat.uniforms.uFastClouds.value = getActiveQualitySettings().fastEarthClouds
          ? 1.0
          : 0.0;
      }
    }

    const showAtmo = this.atmosphereEnabled && this.atmosphereIntensity > 0.005;
    this.limbMesh.visible = showAtmo;
    this.haloMesh.visible = showAtmo;
    if (showAtmo) {
      // Gently fade outer halo when deep inside atmosphere near ground
      const altFade = THREE.MathUtils.smoothstep(camAlt, meanR * 0.004, meanR * 0.04);
      const effIntensity = this.atmosphereIntensity * altFade * this.revealFade;
      this.limbMat.uniforms.uSunDirLocal.value.copy(this.localSunDir);
      this.limbMat.uniforms.uIntensity.value = effIntensity;
      this.limbMat.uniforms.uSunIntensity.value = sunIntensity;
      this.limbMat.uniforms.uCutawayEnabled.value = this.cutawayEnabled ? 1.0 : 0.0;

      this.haloMat.uniforms.uSunDirLocal.value.copy(this.localSunDir);
      this.haloMat.uniforms.uIntensity.value = effIntensity;
      this.haloMat.uniforms.uSunIntensity.value = sunIntensity;
      this.haloMat.uniforms.uCutawayEnabled.value = this.cutawayEnabled ? 1.0 : 0.0;
    }
  }

  public dispose(): void {
    if (this.group.parent) {
      this.group.parent.remove(this.group);
    }
    this.sharedGeo.dispose();
    this.cloudMat?.dispose();
    this.limbMat.dispose();
    this.haloMat.dispose();
  }
}
