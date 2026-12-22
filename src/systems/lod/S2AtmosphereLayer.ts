import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  clamp,
  cross,
  dot,
  float,
  Fn,
  fract,
  length,
  max,
  min,
  mix,
  normalLocal,
  normalView,
  normalize,
  positionLocal,
  positionViewDirection,
  pow,
  screenCoordinate,
  sin,
  smoothstep,
  sqrt,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
  Discard,
  If,
} from 'three/tsl';
import { getActiveQualitySettings } from '../../core/qualityProfile';
import { RENDER_ORDER } from '../../core/renderLayers';
import type { S2PlanetId } from '../../config/tilesetUrls';
import { tslValueNoise3D } from '../../materials/tsl/commonNodes';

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
    dayColor: [0.055, 0.26, 1.0], // Deep linear Rayleigh azure-blue (resists AgX white-wash!)
    sunsetColor: [0.09, 0.2, 0.56], // Authentic deep twilight indigo along terminator
    intensity: 0.58,
    haloScale: 1.022, // Crisp Apollo/Himawari-8 thin blue horizon line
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
 * Shared photorealistic Cloud Deck + Rayleigh Atmosphere Halo for S2 planetary globes (WebGPU + TSL).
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
  private cloudMat: MeshBasicNodeMaterial | null = null;
  private haloMesh: THREE.Mesh;
  private haloMat: MeshBasicNodeMaterial;
  private limbMesh: THREE.Mesh;
  private limbMat: MeshBasicNodeMaterial;
  private sharedGeo: THREE.SphereGeometry;

  // Live TSL uniform nodes for zero-allocation per-frame updates
  private cloudTexNode: ReturnType<typeof texture> | null = null;
  private liveCloudTexNode: ReturnType<typeof texture> | null = null;
  private readonly uCloudIsKtx2 = uniform(0.0);
  private readonly uUseLiveClouds = uniform(0.0);
  private readonly uSunDirLocal = uniform(new THREE.Vector3(1, 0, 0));
  private readonly uSunIntensity = uniform(2.0);
  private readonly uAmbientIntensity = uniform(0.015);
  private readonly uCloudOpacity = uniform(0.88);
  private readonly uDrift = uniform(0.0);
  private readonly uCloseFade = uniform(1.0);
  private readonly uCloudRadii = uniform(new THREE.Vector3(6378137, 6356752, 6378137));
  private readonly uEclipseOccluder = uniform(new THREE.Vector4(0, 0, 0, 0));
  private readonly uEclipseSunAngRad = uniform(0.00465);
  private readonly uEclipseHighlight = uniform(0.0);
  private readonly uCutawayEnabled = uniform(0.0);
  private readonly uFastClouds = uniform(0.0);

  private readonly uAtmoIntensity = uniform(0.44);
  private readonly uNightAirglow = uniform(0.0);
  private readonly isEarth: boolean;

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
    this.uCloudOpacity.value = preset.cloudOpacity;
    this.uAtmoIntensity.value = preset.intensity;
    this.isEarth = planetId === 'earth';
    this.uNightAirglow.value = 0.0;

    this.group = new THREE.Group();
    this.group.name = `s2-atmosphere-${planetId}`;
    this.sharedGeo = new THREE.SphereGeometry(1.0, 96, 64);

    // 1. Cloud Deck (Earth)
    if (preset.hasClouds) {
      const cloudTex = getSharedCloudTexture();
      const sp = normalize(positionLocal);
      const vUv = uv();
      const vCoord = mix(vUv.y, float(1.0).sub(vUv.y), this.uCloudIsKtx2);
      const cuv = vec2(vUv.x.add(this.uDrift), clamp(vCoord, 0.001, 0.999));
      const liveUv = vec2(vUv.x, clamp(vUv.y, 0.001, 0.999));

      const cloudSample = texture(cloudTex, cuv);
      const liveSample = texture(cloudTex, liveUv);
      this.cloudTexNode = cloudSample;
      this.liveCloudTexNode = liveSample;

      // Convert live thermal-IR into natural visible-light cloud optical thickness
      const normIr = clamp(liveSample.r.sub(0.3).div(0.7), 0.0, 1.0);
      const liveCloud = pow(normIr, 3.0).mul(0.82);
      const polarBlend = smoothstep(0.82, 0.91, abs(sp.y));
      const baseCloud = this.uUseLiveClouds
        .greaterThan(0.5)
        .and(polarBlend.lessThan(0.999))
        .select(mix(liveCloud, cloudSample.r, polarBlend), cloudSample.r);

      // Subtle 3D spherical wispy turbulence (skipped in Performance mode)
      const wispDrift = mix(this.uDrift, float(0.0), this.uUseLiveClouds);
      const wisp = tslValueNoise3D(sp.mul(56.0).add(vec3(wispDrift.mul(14.0), wispDrift.mul(4.0), 0.0)))
        .mul(0.62)
        .add(tslValueNoise3D(sp.mul(132.0).sub(vec3(wispDrift.mul(26.0), 0.0, wispDrift.mul(6.0)))).mul(0.38));
      const wispAmp = mix(float(0.22), float(0.13), this.uCloudIsKtx2);
      const cloudWithWisp = clamp(
        baseCloud.add(wisp.sub(0.5).mul(wispAmp).mul(smoothstep(0.06, 0.52, baseCloud))),
        0.0,
        1.0
      );
      const cloudRaw = this.uFastClouds.lessThan(0.5).select(cloudWithWisp, baseCloud);
      const cloud = smoothstep(0.045, 0.92, cloudRaw);
      const alpha = cloud.mul(this.uCloudOpacity).mul(this.uCloseFade);

      const n = normalize(normalLocal);
      const sunDir = normalize(this.uSunDirLocal);
      const NdotL = dot(n, sunDir);
      const dayTerm = smoothstep(-0.2, 0.26, NdotL);
      const lit = max(NdotL, 0.0);

      // 3D Cloud-Top Relief & Directional Self-Shadowing
      const eastRaw = vec3(sp.z, float(0.0), sp.x.negate());
      const cosLat = length(eastRaw);
      const tanEast = cosLat.greaterThan(1e-4).select(eastRaw.div(max(cosLat, 1e-4)), vec3(0.0, 0.0, -1.0));
      const tanNorth = normalize(cross(sp, tanEast));
      const sunE = dot(sunDir, tanEast);
      const sunN = dot(sunDir, tanNorth);
      const vSignNasa = mix(float(1.0), float(-1.0), this.uCloudIsKtx2);
      const uScale = float(0.5).div(max(cosLat, 0.3));
      const sunUvNasaRaw = vec2(sunE.mul(uScale), sunN.mul(vSignNasa));
      const sunUvLen = max(length(sunUvNasaRaw), 0.01);
      const sunUvNasa = sunUvNasaRaw.div(sunUvLen);
      const stepBase = mix(float(0.0012), float(0.00058), this.uCloudIsKtx2);

      const h0 = pow(max(baseCloud, 0.0), 0.82);
      const h1 = pow(max(texture(cloudTex, cuv.add(sunUvNasa.mul(stepBase))).r, 0.0), 0.82);
      const h2 = pow(max(texture(cloudTex, cuv.add(sunUvNasa.mul(stepBase.mul(2.5)))).r, 0.0), 0.82);
      const reliefFade = smoothstep(-0.08, 0.16, NdotL);
      const lowSunRelief = mix(float(1.55), float(0.6), smoothstep(0.06, 0.72, lit)).mul(reliefFade);
      const reliefEnabled = this.uFastClouds.lessThan(0.5).and(reliefFade.greaterThan(0.001));
      const selfOcc = reliefEnabled.select(
        clamp(max(h1.sub(h0), 0.0).mul(1.1).add(max(h2.sub(h0), 0.0).mul(0.7)).mul(lowSunRelief), 0.0, 0.62),
        float(0.0)
      );
      const sunwardBoost = reliefEnabled.select(
        clamp(max(h0.sub(h1), 0.0).mul(0.62).mul(lowSunRelief), 0.0, 0.24),
        float(0.0)
      );

      // Analytical Moon eclipse shadow across Earth's cloud deck
      const cloudPosM = positionLocal.mul(this.uCloudRadii);
      const toOcc = this.uEclipseOccluder.xyz.sub(cloudPosM);
      const tProj = dot(toOcc, sunDir);
      const perp2 = max(dot(toOcc, toOcc).sub(tProj.mul(tProj)), 0.0);
      const sepAng = sqrt(perp2).div(max(tProj, 1e-4));
      const occAng = this.uEclipseOccluder.w.div(max(tProj, 1e-4));
      const sunAng = max(this.uEclipseSunAngRad, 1e-5);
      const outerAng = sunAng.add(occAng);
      const innerAng = abs(occAng.sub(sunAng));
      const pen = clamp(sepAng.sub(innerAng).div(max(outerAng.sub(innerAng), 1e-6)), 0.0, 1.0);
      const penSmooth = pen.mul(pen).mul(float(3.0).sub(pen.mul(2.0)));
      const coreVis = occAng
        .greaterThanEqual(sunAng)
        .select(float(0.0), clamp(float(1.0).sub(occAng.mul(occAng).div(sunAng.mul(sunAng))), 0.0, 1.0));
      const rawEclipse = sepAng.lessThan(outerAng).select(mix(coreVis, float(1.0), penSmooth), float(1.0));
      const coreSpot = float(1.0).sub(smoothstep(max(innerAng, outerAng.mul(0.08)), outerAng.mul(0.24), sepAng));
      const hiEclipse = mix(
        rawEclipse,
        pow(rawEclipse, 2.1).mul(float(1.0).sub(coreSpot.mul(0.72))),
        this.uEclipseHighlight
      );
      const cloudEclipse = this.uEclipseOccluder.w
        .greaterThan(0.0)
        .and(NdotL.greaterThan(-0.05))
        .and(tProj.greaterThan(0.0))
        .select(hiEclipse, float(1.0));

      // Continuous C2-smooth atmospheric twilight wrap
      const wrapLit = clamp(NdotL.add(0.12).div(1.12), 0.0, 1.0);
      const wrapEase = wrapLit.mul(wrapLit).mul(float(3.0).sub(wrapLit.mul(2.0)));
      const solarCurve = mix(wrapEase.mul(wrapEase), pow(wrapLit, 1.05), smoothstep(0.04, 0.42, wrapLit));

      const twilight = smoothstep(-0.1, 0.06, NdotL).mul(float(1.0).sub(smoothstep(0.06, 0.34, NdotL)));
      const cloudCol = mix(vec3(0.96, 0.98, 1.0), vec3(0.94, 0.85, 0.76), twilight.mul(0.3));
      const shadedCloudCol = mix(cloudCol, cloudCol.mul(vec3(0.76, 0.84, 0.98)), selfOcc.mul(0.72));

      const reliefLit = float(1.0).sub(selfOcc.mul(0.5)).add(sunwardBoost.mul(float(0.55).add(cloud.mul(0.45))));
      const diffuse = solarCurve.mul(reliefLit).mul(cloudEclipse).mul(this.uSunIntensity);
      const nightTint = vec3(0.025, 0.04, 0.075).mul(this.uAmbientIntensity.mul(0.22));
      const dither = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453))
        .sub(0.5)
        .div(255.0);
      const finalRgb = max(
        shadedCloudCol.mul(diffuse).add(mix(nightTint, shadedCloudCol.mul(this.uAmbientIntensity.mul(0.55)), dayTerm)).add(dither),
        vec3(0.0)
      );

      // WebGPURenderer blends SDR and HDR in linear space -> identical cloud opacity without HDR pow() thinning
      const effAlpha = clamp(alpha.mul(mix(float(0.32), float(1.0), dayTerm)), 0.0, 1.0);

      this.cloudMat = new MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
      });
      this.cloudMat.colorNode = Fn(() => {
        If(
          this.uCutawayEnabled
            .greaterThan(0.5)
            .and(sp.x.greaterThan(0.0))
            .and(sp.y.greaterThan(0.0))
            .and(sp.z.greaterThan(0.0)),
          () => {
            Discard();
          }
        );
        If(alpha.lessThan(0.004), () => {
          Discard();
        });
        return vec4(finalRgb, effAlpha);
      })();

      this.cloudMesh = new THREE.Mesh(this.sharedGeo, this.cloudMat);
      this.cloudMesh.renderOrder = RENDER_ORDER.S2_CLOUDS;
      this.cloudMesh.frustumCulled = false;
      this.group.add(this.cloudMesh);
    }

    const uDayColor = uniform(new THREE.Color(...preset.dayColor));
    const uSunsetColor = uniform(new THREE.Color(...preset.sunsetColor));
    const nLocal = normalize(normalLocal);
    const nView = normalize(normalView);
    const vDir = normalize(positionViewDirection);
    const sunDirAtmo = normalize(this.uSunDirLocal);
    const NdotLAtmo = dot(nLocal, sunDirAtmo);

    // 2. Inner Rayleigh Limb Scattering Shell (FrontSide)
    {
      const rim = pow(float(1.0).sub(max(dot(nView, vDir), 0.0)), 3.6);
      const sunlit = smoothstep(-0.08, 0.3, NdotLAtmo);
      const twilight = smoothstep(-0.1, 0.04, NdotLAtmo).mul(float(1.0).sub(smoothstep(0.04, 0.28, NdotLAtmo)));
      const col = mix(uDayColor, uSunsetColor, twilight.mul(0.42));
      const strength = rim
        .mul(sunlit)
        .mul(this.uAtmoIntensity)
        .mul(min(this.uSunIntensity, 2.2))
        .mul(0.42);

      this.limbMat = new MeshBasicNodeMaterial({
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
      });
      this.limbMat.colorNode = Fn(() => {
        If(
          this.uCutawayEnabled
            .greaterThan(0.5)
            .and(nLocal.x.greaterThan(0.0))
            .and(nLocal.y.greaterThan(0.0))
            .and(nLocal.z.greaterThan(0.0)),
          () => {
            Discard();
          }
        );
        If(strength.lessThan(0.002), () => {
          Discard();
        });
        return vec4(col.mul(strength), 1.0);
      })();

      this.limbMesh = new THREE.Mesh(this.sharedGeo, this.limbMat);
      this.limbMesh.renderOrder = RENDER_ORDER.S2_ATMOSPHERE_LIMB;
      this.limbMesh.frustumCulled = false;
      this.group.add(this.limbMesh);
    }

    // 3. Outer Atmospheric Horizon Halo (BackSide)
    {
      // Three.js r187 TSL normalView automatically negates normals on BackSide, so dot(nView, vDir) >= 0.
      // Normalize by the exact horizon-tangent cosine so the outer halo peaks right at the planet's limb
      // (r = 1.0) and decays smoothly to zero at the outer atmosphere shell (r = haloScale).
      const edgeMax = Math.sqrt(Math.max(1e-4, 1.0 - 1.0 / (preset.haloScale * preset.haloScale)));
      const edge = clamp(abs(dot(nView, vDir)), 0.0, 1.0);
      const normEdge = clamp(edge.div(edgeMax), 0.0, 1.0);
      const halo = pow(normEdge, 2.8).mul(smoothstep(0.0, 0.14, normEdge));
      const sunlit = smoothstep(-0.1, 0.28, NdotLAtmo);
      const twilight = smoothstep(-0.12, 0.04, NdotLAtmo).mul(float(1.0).sub(smoothstep(0.04, 0.28, NdotLAtmo)));
      const col = mix(uDayColor, uSunsetColor, twilight.mul(0.38));

      // Whisper-faint ISS 557.7 nm oxygen airglow band (~95 km), strictly gated to close night-side LEO
      const nightLimb = float(1.0).sub(smoothstep(-0.18, 0.02, NdotLAtmo));
      const airglowBand = smoothstep(0.06, 0.46, normEdge).mul(float(1.0).sub(smoothstep(0.68, 0.98, normEdge)));
      const airglowAdd = vec3(0.05, 0.28, 0.19).mul(airglowBand.mul(nightLimb).mul(this.uNightAirglow).mul(0.028));
      const outCol = col
        .mul(halo.mul(sunlit).mul(this.uAtmoIntensity).mul(min(this.uSunIntensity, 2.2)).mul(0.52))
        .add(airglowAdd);

      this.haloMat = new MeshBasicNodeMaterial({
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      });
      this.haloMat.colorNode = Fn(() => {
        If(
          this.uCutawayEnabled
            .greaterThan(0.5)
            .and(nLocal.x.greaterThan(0.0))
            .and(nLocal.y.greaterThan(0.0))
            .and(nLocal.z.greaterThan(0.0)),
          () => {
            Discard();
          }
        );
        If(max(outCol.r, max(outCol.g, outCol.b)).lessThan(0.0018), () => {
          Discard();
        });
        return vec4(outCol, 1.0);
      })();

      this.haloMesh = new THREE.Mesh(this.sharedGeo, this.haloMat);
      this.haloMesh.renderOrder = RENDER_ORDER.S2_ATMOSPHERE_HALO;
      this.haloMesh.frustumCulled = false;
      this.group.add(this.haloMesh);
    }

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
      this.uCloudRadii.value.copy(radii).multiplyScalar(this.preset.cloudAltitudeScale);
    }
    this.limbMesh.scale.copy(radii).multiplyScalar(1.0026);
    this.haloMesh.scale.copy(radii).multiplyScalar(this.preset.haloScale);
  }

  public setCloudTexture(tex: THREE.Texture | null, isKtx2: boolean = true): void {
    if (!this.cloudTexNode) return;
    const nextTex = tex ?? getSharedCloudTexture();
    const nextIsKtx2 = tex ? (isKtx2 ? 1.0 : 0.0) : 0.0;
    if (this.cloudTexNode.value !== nextTex) {
      this.cloudTexNode.value = nextTex;
    }
    this.uCloudIsKtx2.value = nextIsKtx2;
  }

  public setLiveCloudTexture(tex: THREE.Texture | null, enabled: boolean): void {
    if (!this.liveCloudTexNode) return;
    if (tex && this.liveCloudTexNode.value !== tex) {
      this.liveCloudTexNode.value = tex;
    }
    this.uUseLiveClouds.value = enabled && tex ? 1.0 : 0.0;
  }

  public setEclipseOccluder(
    occluderLocal: THREE.Vector4,
    sunAngRad: number,
    highlight: number = 0.0
  ): void {
    this.uEclipseOccluder.value.copy(occluderLocal);
    this.uEclipseSunAngRad.value = sunAngRad;
    this.uEclipseHighlight.value = highlight;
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

    this.localSunDir.copy(sunDirWorld).transformDirection(this.invWorldMatrix).normalize();
    this.uSunDirLocal.value.copy(this.localSunDir);
    this.uSunIntensity.value = sunIntensity;
    this.uAmbientIntensity.value = ambientIntensity;
    this.uCutawayEnabled.value = this.cutawayEnabled ? 1.0 : 0.0;

    this.localCamPos.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(this.invWorldMatrix);
    const meanR = (this.radii.x + this.radii.y + this.radii.z) / 3.0;
    const camAlt = this.localCamPos.length() - meanR;
    const cloudAlt = meanR * (this.preset.cloudAltitudeScale - 1.0);

    if (this.cloudMesh && this.cloudMat) {
      const showClouds = this.cloudsEnabled && this.cloudOpacity > 0.005;
      this.cloudMesh.visible = showClouds;
      if (showClouds) {
        const closeFade = THREE.MathUtils.smoothstep(camAlt, cloudAlt * 3.6, cloudAlt * 13.0);
        this.uCloudOpacity.value = this.cloudOpacity * this.revealFade;
        const rawDrift =
          explicitCloudDriftCycles !== undefined
            ? explicitCloudDriftCycles
            : elapsedSeconds * this.cloudDriftSpeed;
        this.uDrift.value = ((rawDrift % 1.0) + 1.0) % 1.0;
        this.uCloseFade.value = closeFade;
        this.uFastClouds.value = getActiveQualitySettings().fastEarthClouds ? 1.0 : 0.0;
      }
    }

    const showAtmo = this.atmosphereEnabled && this.atmosphereIntensity > 0.005;
    this.limbMesh.visible = showAtmo;
    this.haloMesh.visible = showAtmo;
    if (showAtmo) {
      const altFade = THREE.MathUtils.smoothstep(camAlt, meanR * 0.004, meanR * 0.04);
      this.uAtmoIntensity.value = this.atmosphereIntensity * altFade * this.revealFade;
      if (this.isEarth) {
        const camLen = this.localCamPos.length();
        const camSunDot = camLen > 1e-6 ? this.localCamPos.dot(this.localSunDir) / camLen : 1.0;
        const nightCamFactor = 1.0 - THREE.MathUtils.smoothstep(camSunDot, -0.25, 0.08);
        const leoProxFactor = 1.0 - THREE.MathUtils.smoothstep(camAlt, meanR * 0.14, meanR * 0.42);
        this.uNightAirglow.value = nightCamFactor * leoProxFactor * altFade * this.revealFade;
      } else {
        this.uNightAirglow.value = 0.0;
      }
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
