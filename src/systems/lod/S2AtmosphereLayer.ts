import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  abs,
  Break,
  clamp,
  cross,
  dot,
  exp,
  float,
  Fn,
  fract,
  length,
  Loop,
  max,
  min,
  mix,
  normalLocal,
  normalize,
  positionLocal,
  pow,
  screenCoordinate,
  sin,
  smoothstep,
  sqrt,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
  Discard,
  If,
} from 'three/tsl';
import { isMotionLodActive } from '../../core/qualityProfile';
import { RENDER_ORDER } from '../../core/renderLayers';
import type { S2PlanetId } from '../../config/tilesetUrls';
import { tslValueNoise3D } from '../../materials/tsl/commonNodes';
import { createTextureSlot, type TextureUniformSlot } from '../../materials/tsl/s2TerrainNodes';

export interface S2AtmospherePreset {
  dayColor: [number, number, number];
  sunsetColor: [number, number, number];
  /** Physical Rayleigh scattering coefficients beta_R (in units of 1 / planetRadius) */
  betaRayleigh: [number, number, number];
  /** Physical Mie aerosol scattering coefficient beta_M (in units of 1 / planetRadius) */
  betaMie: [number, number, number];
  /** Optional chromatic forward-scatter Mie tint (e.g. Mars fine iron-oxide dust scatters blue light forward at sunset!) */
  betaMieForward?: [number, number, number];
  /** Stratospheric ozone Chappuis absorption (deepens Earth's twilight cobalt/indigo) */
  betaOzone: [number, number, number];
  /** Rayleigh exponential scale height normalized to planet radius (Earth: ~8.5 km / 6371 km) */
  scaleHeightR: number;
  /** Mie aerosol exponential scale height normalized to planet radius (Earth: ~1.8 km / 6371 km) */
  scaleHeightM: number;
  /** Mie Henyey-Greenstein forward-scattering asymmetry g (0..0.95) */
  mieG: number;
  intensity: number;
  haloScale: number;
  hasClouds: boolean;
  cloudOpacity: number;
  cloudAltitudeScale: number;
}

const ATMOSPHERE_PRESETS: Partial<Record<S2PlanetId, S2AtmospherePreset>> = {
  earth: {
    dayColor: [0.055, 0.26, 1.0],
    sunsetColor: [0.09, 0.2, 0.56],
    // Crisp, saturated Earth Rayleigh azure-blue (minimal red/Mie wash -> vibrant oceans & clean indigo terminator)
    betaRayleigh: [16.0, 68.0, 238.0],
    betaMie: [7.0, 7.5, 9.0],
    betaOzone: [0.6, 1.0, 0.05],
    scaleHeightR: 0.00165, // ~10.5 km visual Rayleigh scale height
    scaleHeightM: 0.00032, // ~2.0 km tropospheric haze
    mieG: 0.78,
    intensity: 1.02,
    haloScale: 1.0175, // ~111 km top-of-atmosphere
    hasClouds: true,
    cloudOpacity: 0.88,
    cloudAltitudeScale: 1.0032,
  },
  mars: {
    dayColor: [0.88, 0.62, 0.44],
    sunsetColor: [0.46, 0.6, 0.84],
    // Realistic thin ~6 mbar Martian CO2 atmosphere (~0.6% Earth surface pressure):
    // warm butterscotch/apricot iron-oxide dust along the lower limb with only a whisper-thin
    // pale-blue upper Rayleigh shimmer and subtle cool-blue Mie forward scattering at the terminator.
    betaRayleigh: [13.0, 19.0, 30.0],
    betaMie: [56.0, 34.0, 20.0],
    betaMieForward: [18.0, 28.0, 44.0],
    betaOzone: [0.0, 0.0, 0.0],
    scaleHeightR: 0.0023,
    scaleHeightM: 0.0016,
    mieG: 0.72,
    intensity: 0.32,
    haloScale: 1.015,
    hasClouds: false,
    cloudOpacity: 0.0,
    cloudAltitudeScale: 1.004,
  },
  venus: {
    dayColor: [0.96, 0.84, 0.58],
    sunsetColor: [0.92, 0.56, 0.24],
    betaRayleigh: [44.0, 48.0, 46.0],
    betaMie: [52.0, 40.0, 20.0],
    betaOzone: [0.0, 0.0, 0.0],
    scaleHeightR: 0.0032,
    scaleHeightM: 0.0022,
    mieG: 0.62,
    intensity: 0.68,
    haloScale: 1.026,
    hasClouds: false,
    cloudOpacity: 0.0,
    cloudAltitudeScale: 1.006,
  },
  titan: {
    dayColor: [0.92, 0.66, 0.24], // Cassini golden-amber tholin & nitrogen haze
    sunsetColor: [0.76, 0.36, 0.12],
    betaRayleigh: [28.0, 38.0, 62.0],
    betaMie: [78.0, 46.0, 12.0],
    betaOzone: [0.0, 0.0, 0.0],
    scaleHeightR: 0.0055,
    scaleHeightM: 0.0048,
    mieG: 0.72,
    intensity: 0.78,
    haloScale: 1.038,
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
  private sharedGeo: THREE.SphereGeometry;

  // Live TSL uniform nodes for zero-allocation per-frame updates
  private cloudTexSlot: TextureUniformSlot | null = null;
  private liveCloudTexSlot: TextureUniformSlot | null = null;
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

  private readonly uAtmoIntensity = uniform(0.82);
  private readonly uCamLocalNorm = uniform(new THREE.Vector3(0, 0, 3));
  private readonly uActiveSteps = uniform(12.0);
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
      const cloudSlot = createTextureSlot(cloudTex, cloudTex);
      const liveCloudSlot = createTextureSlot(cloudTex, cloudTex);
      this.cloudTexSlot = cloudSlot;
      this.liveCloudTexSlot = liveCloudSlot;

      const sp = normalize(positionLocal);
      const vUv = uv();
      const vCoord = mix(vUv.y, float(1.0).sub(vUv.y), this.uCloudIsKtx2);
      const cuv = vec2(vUv.x.add(this.uDrift), clamp(vCoord, 0.001, 0.999));
      const liveUv = vec2(vUv.x, clamp(vUv.y, 0.001, 0.999));
      const polarBlend = smoothstep(0.82, 0.91, abs(sp.y));

      const evalCloudDensity = (
        cuvSample: ReturnType<typeof vec2>,
        liveUvSample: ReturnType<typeof vec2>
      ) => {
        const cSample = cloudSlot.sample(cuvSample);
        const lSample = liveCloudSlot.sample(liveUvSample);
        // Convert live thermal-IR into natural visible-light cloud optical thickness
        const normIr = clamp(lSample.r.sub(0.3).div(0.7), 0.0, 1.0);
        const liveDensity = pow(normIr, 2.85).mul(0.84);
        return this.uUseLiveClouds
          .greaterThan(0.5)
          .and(polarBlend.lessThan(0.999))
          .select(mix(liveDensity, cSample.r, polarBlend), cSample.r);
      };

      const baseCloud = evalCloudDensity(cuv, liveUv);

      // 3-octave spherical wispy cumulus/cirrus micro-detail (skipped only during active motion LOD)
      // Bridges the resolution gap between global 2K-8K cloud maps and high-res S2 mountain terrain below.
      const wispDrift = mix(this.uDrift, float(0.0), this.uUseLiveClouds);
      const wisp1 = tslValueNoise3D(sp.mul(58.0).add(vec3(wispDrift.mul(14.0), wispDrift.mul(4.0), 0.0)));
      const wisp2 = tslValueNoise3D(sp.mul(145.0).sub(vec3(wispDrift.mul(26.0), 0.0, wispDrift.mul(6.0))));
      const wisp3 = tslValueNoise3D(sp.mul(320.0).add(vec3(wispDrift.mul(42.0), wispDrift.mul(11.0), wispDrift.mul(7.0))));
      const wisp = wisp1.mul(0.48).add(wisp2.mul(0.32)).add(wisp3.mul(0.2));
      const baseWispAmp = mix(float(0.24), float(0.18), this.uCloudIsKtx2);
      const wispAmp = mix(baseWispAmp, float(0.26), this.uUseLiveClouds);
      const edgeWeight = smoothstep(0.05, 0.44, baseCloud).mul(
        float(1.0).sub(smoothstep(0.74, 0.98, baseCloud).mul(0.45))
      );
      const cloudWithWisp = clamp(baseCloud.add(wisp.sub(0.5).mul(wispAmp).mul(edgeWeight)), 0.0, 1.0);
      const cloudRaw = this.uFastClouds.lessThan(0.5).select(cloudWithWisp, baseCloud);
      const cloud = smoothstep(0.055, 0.89, cloudRaw);
      const alpha = cloud.mul(this.uCloudOpacity).mul(this.uCloseFade);

      const n = normalize(normalLocal);
      const sunDir = normalize(this.uSunDirLocal);
      const NdotL = dot(n, sunDir);
      const dayTerm = smoothstep(-0.2, 0.26, NdotL);
      const lit = max(NdotL, 0.0);

      // 3D Cloud-Top Relief & Directional Self-Shadowing (bound to active 8K KTX2 / Live cloud TextureSlots!)
      const eastRaw = vec3(sp.z, float(0.0), sp.x.negate());
      const cosLat = length(eastRaw);
      const tanEast = cosLat.greaterThan(1e-4).select(eastRaw.div(max(cosLat, 1e-4)), vec3(0.0, 0.0, -1.0));
      const tanNorth = normalize(cross(sp, tanEast));
      const sunE = dot(sunDir, tanEast);
      const sunN = dot(sunDir, tanNorth);
      const vSignNasa = mix(float(1.0), float(-1.0), this.uCloudIsKtx2);
      const uScale = float(0.5).div(max(cosLat, 0.3));
      const sunUvNasaRaw = vec2(sunE.mul(uScale), sunN.mul(vSignNasa));
      const sunUvNasa = sunUvNasaRaw.div(max(length(sunUvNasaRaw), 0.01));
      const sunUvLiveRaw = vec2(sunE.mul(uScale), sunN);
      const sunUvLive = sunUvLiveRaw.div(max(length(sunUvLiveRaw), 0.01));
      const stepBase = mix(mix(float(0.0011), float(0.00056), this.uCloudIsKtx2), float(0.00105), this.uUseLiveClouds);

      const d1 = evalCloudDensity(
        vec2(cuv.x.add(sunUvNasa.x.mul(stepBase)), clamp(cuv.y.add(sunUvNasa.y.mul(stepBase)), 0.001, 0.999)),
        vec2(liveUv.x.add(sunUvLive.x.mul(stepBase)), clamp(liveUv.y.add(sunUvLive.y.mul(stepBase)), 0.001, 0.999))
      );
      const d2 = evalCloudDensity(
        vec2(
          cuv.x.add(sunUvNasa.x.mul(stepBase.mul(2.4))),
          clamp(cuv.y.add(sunUvNasa.y.mul(stepBase.mul(2.4))), 0.001, 0.999)
        ),
        vec2(
          liveUv.x.add(sunUvLive.x.mul(stepBase.mul(2.4))),
          clamp(liveUv.y.add(sunUvLive.y.mul(stepBase.mul(2.4))), 0.001, 0.999)
        )
      );
      const h0 = pow(max(mix(baseCloud, cloudWithWisp, 0.35), 0.0), 0.82);
      const h1 = pow(max(d1, 0.0), 0.82);
      const h2 = pow(max(d2, 0.0), 0.82);
      const reliefFade = smoothstep(-0.08, 0.16, NdotL);
      const lowSunRelief = mix(float(1.65), float(0.68), smoothstep(0.06, 0.72, lit)).mul(reliefFade);
      const reliefEnabled = this.uFastClouds.lessThan(0.5).and(reliefFade.greaterThan(0.001));
      const selfOcc = reliefEnabled.select(
        clamp(max(h1.sub(h0), 0.0).mul(1.15).add(max(h2.sub(h0), 0.0).mul(0.75)).mul(lowSunRelief), 0.0, 0.64),
        float(0.0)
      );
      const sunwardBoost = reliefEnabled.select(
        clamp(max(h0.sub(h1), 0.0).mul(0.68).mul(lowSunRelief), 0.0, 0.28),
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

    // 2. Unified 1-Pass Physical Rayleigh + Mie + Ozone Atmospheric Raymarcher (FrontSide)
    // Eliminates the old 2-shell "onion-skin" seam completely: smoothly integrates aerial perspective
    // across the planet disk AND the exponentially decaying outer horizon glow + physical sunset terminator!
    {
      const rAtmo = float(preset.haloScale);
      const rAtmo2 = float(preset.haloScale * preset.haloScale);
      const rPlanet2 = float(0.9996 * 0.9996);
      const hR = float(preset.scaleHeightR);
      const hM = float(preset.scaleHeightM);
      const betaR = vec3(...preset.betaRayleigh);
      const betaM = vec3(...preset.betaMie);
      const betaMForward = vec3(...(preset.betaMieForward ?? preset.betaMie));
      const betaO = vec3(...preset.betaOzone);
      const gMie = float(preset.mieG);
      const gMie2 = float(preset.mieG * preset.mieG);

      this.haloMat = new MeshBasicNodeMaterial({
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
      });

      this.haloMat.colorNode = Fn(() => {
        // Project interpolated vertex position onto exact analytical outer sphere (zero polygonal faceting at LEO!)
        const unitP = normalize(positionLocal);
        const ro = this.uCamLocalNorm;
        const entryPt = unitP.mul(rAtmo);
        const rd = normalize(entryPt.sub(ro));
        const sunDir = normalize(this.uSunDirLocal);

        // Numerically stable closest-approach ray-sphere intersection (full Float32 precision up to 1e6 km!)
        const b = dot(ro, rd);
        const perp = ro.sub(rd.mul(b));
        const perp2 = dot(perp, perp);

        const discA = rAtmo2.sub(perp2);
        If(discA.lessThanEqual(0.0), () => {
          Discard();
        });
        const sqA = sqrt(max(discA, 0.0));
        const tStart = max(float(0.0), b.negate().sub(sqA));
        const tAtmoEnd = b.negate().add(sqA);
        If(tAtmoEnd.lessThanEqual(tStart), () => {
          Discard();
        });

        // Intersect with solid planet surface: on-disk rays stop at ground, off-limb rays traverse full chord
        const discP = rPlanet2.sub(perp2);
        const hitPlanet = discP.greaterThan(0.0).and(b.lessThan(0.0));
        const tSurf = b.negate().sub(sqrt(max(discP, 0.0)));
        const tEnd = hitPlanet.select(min(tAtmoEnd, max(tStart, tSurf)), tAtmoEnd);

        // Cutaway check at the dominant scattering anchor (ground hit or tangent midpoint)
        const cutAnchor = normalize(ro.add(rd.mul(hitPlanet.select(tEnd, tStart.add(tEnd).mul(0.5)))));
        If(
          this.uCutawayEnabled
            .greaterThan(0.5)
            .and(cutAnchor.x.greaterThan(0.0))
            .and(cutAnchor.y.greaterThan(0.0))
            .and(cutAnchor.z.greaterThan(0.0)),
          () => {
            Discard();
          }
        );

        const rayLen = max(tEnd.sub(tStart), 0.0);
        If(rayLen.lessThan(1e-5), () => {
          Discard();
        });

        // Physical Rayleigh + Henyey-Greenstein Mie phase functions
        const cosTheta = dot(rd, sunDir);
        const phaseR = float(0.0596831).mul(float(1.0).add(cosTheta.mul(cosTheta))); // 3/(16*pi)*(1+cos^2)
        const denomM = max(float(1.0).add(gMie2).sub(gMie.mul(2.0).mul(cosTheta)), 0.02);
        const phaseM = float(0.0795775)
          .mul(float(1.0).sub(gMie2))
          .div(pow(denomM, 1.5)); // (1-g^2)/(4*pi*(1+g^2-2g*cos)^1.5)

        const STEPS = 12;
        const activeSteps = clamp(this.uActiveSteps, 6.0, 12.0);
        const dt = rayLen.div(activeSteps);
        const optDepthR = float(0.0).toVar();
        const optDepthM = float(0.0).toVar();
        const optDepthO = float(0.0).toVar();
        const scatterR = vec3(0.0).toVar();
        const scatterM = vec3(0.0).toVar();

        Loop(STEPS, ({ i }) => {
          If(float(i).greaterThanEqual(activeSteps), () => {
            Break();
          });
          const t = tStart.add(float(i).add(0.5).mul(dt));
          const p = ro.add(rd.mul(t));
          const pLen = length(p);
          const h = max(pLen.sub(1.0), 0.0);
          const up = p.div(max(pLen, 1e-4));

          const dR = exp(h.negate().div(hR));
          const dM = exp(h.negate().div(hM));
          // Ozone Chappuis layer peaking around ~25 km (h ≈ 0.0039)
          const oArg = h.sub(0.0039).div(0.0024);
          const dO = exp(oArg.mul(oArg).negate());

          // Accumulate view-ray optical depth (midpoint rule)
          const halfDt = dt.mul(0.5);
          const midOptR = optDepthR.add(dR.mul(halfDt));
          const midOptM = optDepthM.add(dM.mul(halfDt));
          const midOptO = optDepthO.add(dO.mul(halfDt));
          optDepthR.addAssign(dR.mul(dt));
          optDepthM.addAssign(dM.mul(dt));
          optDepthO.addAssign(dO.mul(dt));

          // Analytical solar zenith & smooth Earth-shadow penumbra
          const muS = dot(up, sunDir);
          const sin2S = max(float(1.0).sub(muS.mul(muS)), 0.0);
          const rMinSun = pLen.mul(sqrt(sin2S));
          const sunShadow = muS.lessThan(0.0).select(smoothstep(0.997, 1.0015, rMinSun), float(1.0));
          // Smooth twilight falloff prevents artificial muddy brown-red terminator bands when viewed from orbit;
          // authentic warm sunset glow still emerges naturally at true backlit forward-scatter angles (cosTheta > 0.6).
          const forwardSun = smoothstep(0.55, 0.96, cosTheta);
          const maxAirmassR = mix(float(7.5), float(26.0), forwardSun);
          const maxAirmassM = mix(float(9.0), float(32.0), forwardSun);
          const chR = min(float(1.0).div(max(muS.add(0.14), 0.032)), maxAirmassR);
          const chM = min(float(1.0).div(max(muS.add(0.12), 0.028)), maxAirmassM);
          const sunOptR = dR.mul(hR).mul(chR);
          const sunOptM = dM.mul(hM).mul(chM);
          const sunOptO = dO.mul(float(0.0032)).mul(chR);

          const totalTau = betaR
            .mul(midOptR.add(sunOptR))
            .add(betaM.mul(1.08).mul(midOptM.add(sunOptM)))
            .add(betaO.mul(midOptO.add(sunOptO)));
          const twilightFade = smoothstep(-0.06, 0.22, muS);
          const trans = exp(totalTau.negate()).mul(sunShadow).mul(mix(twilightFade, float(1.0), forwardSun));

          scatterR.addAssign(trans.mul(dR).mul(dt));
          scatterM.addAssign(trans.mul(dM).mul(dt));
        });

        const sunScale = min(this.uSunIntensity, 2.2).mul(this.uAtmoIntensity).mul(3.15);
        const effBetaM = mix(betaM, betaMForward, smoothstep(0.42, 0.92, cosTheta));
        const inScatter = scatterR
          .mul(betaR)
          .mul(phaseR)
          .add(scatterM.mul(effBetaM).mul(phaseM).mul(0.32))
          .mul(sunScale);

        // Zero milky veil in the center of the globe (preserves crisp, vibrant oceans & continents),
        // smoothly rising into full Rayleigh aerial perspective as the view curves toward the horizon limb!
        const rMinRay = sqrt(max(perp2, 0.0));
        const limbRamp = pow(smoothstep(0.76, 0.998, rMinRay), 2.1);
        const diskClarity = hitPlanet.select(limbRamp, float(1.0));
        const outCol = inScatter.mul(diskClarity).toVar();

        // Whisper-faint ISS 557.7 nm oxygen airglow band (~92 km), strictly gated to close night-side LEO off-limb
        If(this.uNightAirglow.greaterThan(0.001).and(hitPlanet.not()), () => {
          const midPt = normalize(ro.add(rd.mul(tStart.add(tEnd).mul(0.5))));
          const nightMask = float(1.0).sub(smoothstep(-0.14, 0.02, dot(midPt, sunDir)));
          const hMin = max(rMinRay.sub(1.0), 0.0);
          const agArg = hMin.sub(0.0142).div(0.0017);
          const agBand = exp(agArg.mul(agArg).negate());
          outCol.addAssign(vec3(0.05, 0.28, 0.19).mul(agBand.mul(nightMask).mul(this.uNightAirglow).mul(0.026)));
        });

        If(max(outCol.r, max(outCol.g, outCol.b)).lessThan(0.0012), () => {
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
    this.haloMesh.scale.copy(radii).multiplyScalar(this.preset.haloScale);
  }

  public setCloudTexture(tex: THREE.Texture | null, isKtx2: boolean = true): void {
    if (!this.cloudTexSlot) return;
    const nextTex = tex ?? getSharedCloudTexture();
    const nextIsKtx2 = tex ? (isKtx2 ? 1.0 : 0.0) : 0.0;
    if (this.cloudTexSlot.uniform.value !== nextTex) {
      this.cloudTexSlot.uniform.value = nextTex;
    }
    this.uCloudIsKtx2.value = nextIsKtx2;
  }

  public setLiveCloudTexture(tex: THREE.Texture | null, enabled: boolean): void {
    if (!this.liveCloudTexSlot) return;
    if (tex && this.liveCloudTexSlot.uniform.value !== tex) {
      this.liveCloudTexSlot.uniform.value = tex;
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
        // Enable fast clouds only while actively moving on iGPU/DRS; at rest, always render full
        // 3-octave wispy detail + 3D cloud-top relief so clouds match the sharpness of S2 mountains.
        this.uFastClouds.value = isMotionLodActive() ? 1.0 : 0.0;
      }
    }

    const showAtmo = this.atmosphereEnabled && this.atmosphereIntensity > 0.005;
    // Motion-Adaptive LOD: 7 raymarch steps during camera motion on iGPU/DRS, full 12 steps at rest
    this.uActiveSteps.value = isMotionLodActive() ? 7.0 : 12.0;
    // Update normalized camera position in unit-ellipsoid frame (planet surface = 1.0, outer atmo = haloScale)
    this.uCamLocalNorm.value.set(
      this.localCamPos.x / Math.max(this.radii.x, 1),
      this.localCamPos.y / Math.max(this.radii.y, 1),
      this.localCamPos.z / Math.max(this.radii.z, 1)
    );
    const camNormR = this.uCamLocalNorm.value.length();
    // Fade smoothly to 0 just before the camera enters the FrontSide outer shell so it never clips
    const shellMargin = this.preset.haloScale - 1.0;
    const altFade = THREE.MathUtils.smoothstep(
      camNormR - 1.0,
      shellMargin + 0.0018,
      shellMargin + 0.022
    );
    this.haloMesh.visible = showAtmo && altFade > 0.002;
    if (this.haloMesh.visible) {
      this.uAtmoIntensity.value = this.atmosphereIntensity * altFade * this.revealFade;
      if (this.isEarth) {
        const camSunDot = camNormR > 1e-6 ? this.uCamLocalNorm.value.dot(this.localSunDir) / camNormR : 1.0;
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
    this.haloMat.dispose();
  }
}
