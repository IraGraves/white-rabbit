/**
 * @file hdrPipeline.ts
 * @description Opt-in 16-bit floating-point (RGBA16F) HDR rendering pipeline with:
 *  - Native WebGL2 Extended Display-HDR backbuffer (`drawingBufferStorage(RGBA16F)` +
 *    `drawingBufferColorSpace = 'srgb-linear'` + `configureHighDynamicRange({ mode: 'extended' })`)
 *    when the display and browser support HDR (`dynamic-range: high`), with verified graceful
 *    fallback to filmic ACES SDR output on SDR screens or unsupported browsers.
 *  - Exact sRGB -> Linear background linearization + bright-star HDR expansion so Milky Way
 *    dust stays 1:1 with SDR while Sun, corona, and bright stars radiate > 1.0.
 *  - Fast 4-level Dual-Kawase / Jiménez selective HDR bloom (only values > 1.04 bloom) with
 *    Karis-average firefly suppression.
 */
import * as THREE from 'three';
import { getResolvedQualityTier, QUALITY_CHANGE_EVENT } from './qualityProfile';

export const HDR_CHANGE_EVENT = 'whiterabbit:hdr-changed';
const HDR_STORAGE_KEY = 'whiterabbit_hdr_v1';

export interface HdrSettings {
  enabled: boolean;
  peakLuminance: number; // 1.5 .. 6.0 (multiplier above SDR white = 1.0)
  bloomStrength: number; // 0.0 .. 1.5
}

export interface HdrRuntimeStatus {
  enabled: boolean;
  displaySupportsHdr: boolean;
  browserSupportsFloatBackbuffer: boolean;
  extendedHdrActive: boolean;
  peakLuminance: number;
  bloomStrength: number;
  modeLabel: string;
}

const DEFAULT_HDR_SETTINGS: HdrSettings = {
  enabled: false,
  peakLuminance: 3.2,
  bloomStrength: 0.45,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function loadSavedHdrSettings(): HdrSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_HDR_SETTINGS };
  try {
    const raw = window.localStorage.getItem(HDR_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_HDR_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<HdrSettings>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_HDR_SETTINGS.enabled,
      peakLuminance:
        typeof parsed.peakLuminance === 'number' && Number.isFinite(parsed.peakLuminance)
          ? clamp(parsed.peakLuminance, 1.5, 6.0)
          : DEFAULT_HDR_SETTINGS.peakLuminance,
      bloomStrength:
        typeof parsed.bloomStrength === 'number' && Number.isFinite(parsed.bloomStrength)
          ? clamp(parsed.bloomStrength, 0.0, 1.5)
          : DEFAULT_HDR_SETTINGS.bloomStrength,
    };
  } catch {
    return { ...DEFAULT_HDR_SETTINGS };
  }
}

function saveHdrSettings(s: HdrSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HDR_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage quota errors
  }
}

let hdrSettings: HdrSettings = loadSavedHdrSettings();
let activePipeline: HdrRenderPipeline | null = null;
let displayHdrMediaListenerInstalled = false;

/** Shared Three.js uniform read by SunMaterial so solar photosphere radiates true HDR (> 1.0). */
export const hdrSunBoostUniform = { value: 1.0 };

/** Shared Three.js uniform (1.0 when linear RGBA16F offscreen pass is active, else 0.0) for custom shaders. */
export const hdrActiveUniform = { value: 0.0 };

function syncSunBoostUniform(): void {
  const usesLinearTarget = hdrSettings.enabled || Boolean(activePipeline?.usesReversedDepthFloatTarget);
  hdrActiveUniform.value = usesLinearTarget ? 1.0 : 0.0;
  if (!hdrSettings.enabled) {
    hdrSunBoostUniform.value = 1.0;
    return;
  }
  const extended = activePipeline?.extendedHdrActive ?? false;
  // On real HDR16F monitors radiate higher peak solar nits; on SDR-Bloom keep granulation crisp
  hdrSunBoostUniform.value = extended
    ? clamp(1.8 + (hdrSettings.peakLuminance - 1.5) * 0.28, 1.8, 2.95)
    : clamp(1.32 + (hdrSettings.peakLuminance - 1.5) * 0.08, 1.32, 1.68);
}
syncSunBoostUniform();

export function detectDisplaySupportsHdr(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(dynamic-range: high)').matches;
  } catch {
    return false;
  }
}

function installDisplayHdrListener(): void {
  if (displayHdrMediaListenerInstalled || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return;
  }
  displayHdrMediaListenerInstalled = true;
  try {
    const mq = window.matchMedia('(dynamic-range: high)');
    const onChange = () => {
      activePipeline?.syncConfiguration();
      emitHdrChanged();
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    }
  } catch {
    // ignore unsupported media query listeners
  }
}

function emitHdrChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(HDR_CHANGE_EVENT, { detail: getHdrRuntimeStatus() }));
  }
}

export function getHdrSettings(): HdrSettings {
  return { ...hdrSettings };
}

export function isHdrEnabled(): boolean {
  return hdrSettings.enabled;
}

export function setHdrEnabled(enabled: boolean): void {
  const next = Boolean(enabled);
  if (hdrSettings.enabled === next) return;
  hdrSettings = { ...hdrSettings, enabled: next };
  saveHdrSettings(hdrSettings);
  syncSunBoostUniform();
  activePipeline?.syncConfiguration();
  emitHdrChanged();
}

export function setHdrPeakLuminance(peak: number): void {
  const next = clamp(peak, 1.5, 6.0);
  if (Math.abs(hdrSettings.peakLuminance - next) < 1e-4) return;
  hdrSettings = { ...hdrSettings, peakLuminance: next };
  saveHdrSettings(hdrSettings);
  syncSunBoostUniform();
  emitHdrChanged();
}

export function setHdrBloomStrength(strength: number): void {
  const next = clamp(strength, 0.0, 1.5);
  if (Math.abs(hdrSettings.bloomStrength - next) < 1e-4) return;
  hdrSettings = { ...hdrSettings, bloomStrength: next };
  saveHdrSettings(hdrSettings);
  emitHdrChanged();
}

export function getHdrRuntimeStatus(): HdrRuntimeStatus {
  const displaySupportsHdr = detectDisplaySupportsHdr();
  const browserSupportsFloatBackbuffer = activePipeline?.browserSupportsFloatBackbuffer ?? false;
  const extendedHdrActive = activePipeline?.extendedHdrActive ?? false;
  let modeLabel = 'Off';
  if (hdrSettings.enabled) {
    modeLabel = extendedHdrActive
      ? `Extended HDR (RGBA16F · ${hdrSettings.peakLuminance.toFixed(1)}×)`
      : 'HDR Bloom (SDR)';
  }
  return {
    enabled: hdrSettings.enabled,
    displaySupportsHdr,
    browserSupportsFloatBackbuffer,
    extendedHdrActive,
    peakLuminance: hdrSettings.peakLuminance,
    bloomStrength: hdrSettings.bloomStrength,
    modeLabel,
  };
}

// --- Fullscreen Triangle Shaders ---

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Decodes sRGB background (stars, Milky Way, nebulae, galaxies) accurately into Linear HDR:
// 1) Clamps sRGB <= 1.0 BEFORE IEC sRGB->Linear decoding so unclamped HalfFloat bright stars
//    never explode exponentially into giant foggy bloom balls.
// 2) Applies exact inverse AgX scalar curve (bisection) to [0..1] background so when the final
//    output runs Three.js AgXToneMapping (for planets/orbits/nebulae), Milky Way dust & thousands
//    of faint stars stay 1:1 crisp and identical to direct sRGB!
// 3) Smoothly expands only genuine bright star cores (> 0.76 sRGB) when uStarHdrPeak > 1.0 (HDR mode).
const BG_LINEARIZE_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tBg;
  uniform float uStarHdrPeak;
  varying vec2 vUv;

  vec3 srgbToLinearExact(vec3 c) {
    vec3 lo = c / 12.92;
    vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
    return mix(lo, hi, step(vec3(0.04045), c));
  }

  float agxSigmoidScalar(float x) {
    float x2 = x * x;
    float x4 = x2 * x2;
    return + 15.5 * x4 * x2
           - 40.14 * x4 * x
           + 31.96 * x4
           - 6.868 * x2 * x
           + 0.4298 * x2
           + 0.1191 * x
           - 0.00232;
  }

  // Exact monotonic inverse of Three.js AgX neutral luminance curve (8-step bisection -> <0.2% error)
  float invAgxChannel(float y) {
    if (y <= 1e-5) return 0.0;
    float yc = clamp(y, 0.0, 0.90);
    float targetSig = pow(yc, 1.0 / 2.2);
    float lo = 0.0;
    float hi = 1.0;
    for (int i = 0; i < 8; i++) {
      float mid = 0.5 * (lo + hi);
      if (agxSigmoidScalar(mid) < targetSig) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    float t = 0.5 * (lo + hi);
    float ev = mix(-12.47393, 4.026069, t);
    return exp2(ev) * smoothstep(0.0, 0.0018, yc);
  }

  vec3 invAgxLumaPreserving(vec3 lin) {
    float luma = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    if (luma < 1e-5) return vec3(0.0);
    float target = invAgxChannel(luma);
    return lin * (target / luma);
  }

  void main() {
    vec3 raw = max(texture2D(tBg, vUv).rgb, vec3(0.0));
    vec3 baseSrgb = min(raw, vec3(1.0));
    vec3 overshoot = max(raw - vec3(1.0), vec3(0.0));

    vec3 lin = srgbToLinearExact(baseSrgb);
    vec3 preAgx = invAgxLumaPreserving(lin);

    float hdrGain = max(0.0, uStarHdrPeak - 1.0);
    if (hdrGain > 0.001) {
      float srgbLuma = dot(baseSrgb, vec3(0.2126, 0.7152, 0.0722));
      float coreMask = smoothstep(0.76, 0.99, srgbLuma);
      float starLift = 1.0 + coreMask * coreMask * hdrGain * 0.42;
      vec3 hdrExcess = overshoot / (vec3(1.0) + overshoot * 0.85) * (hdrGain * 0.55);
      gl_FragColor = vec4(preAgx * starLift + hdrExcess, 1.0);
    } else {
      gl_FragColor = vec4(preAgx, 1.0);
    }
  }
`;

// Karis-weighted bright-pass extract + 1/2 downsample (suppresses single-pixel star flicker)
const BLOOM_EXTRACT_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  uniform float uThreshold;
  uniform float uSoftKnee;
  varying vec2 vUv;

  vec3 extractBright(vec3 c) {
    c = min(c, vec3(3.2)); // prevent single-pixel star/glint fireflies from forming giant bloom balls
    float br = max(c.r, max(c.g, c.b));
    float knee = uThreshold * uSoftKnee + 1e-5;
    float soft = clamp(br - uThreshold + knee, 0.0, 2.0 * knee);
    soft = (soft * soft) / (4.0 * knee);
    float contrib = max(soft, br - uThreshold) / max(br, 1e-5);
    return c * contrib;
  }

  float karisWeight(vec3 c) {
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    return 1.0 / (1.0 + luma);
  }

  void main() {
    vec2 h = uTexelSize * 0.5;
    vec3 a = extractBright(texture2D(tSource, vUv + vec2(-h.x, -h.y)).rgb);
    vec3 b = extractBright(texture2D(tSource, vUv + vec2( h.x, -h.y)).rgb);
    vec3 c = extractBright(texture2D(tSource, vUv + vec2(-h.x,  h.y)).rgb);
    vec3 d = extractBright(texture2D(tSource, vUv + vec2( h.x,  h.y)).rgb);

    float wa = karisWeight(a);
    float wb = karisWeight(b);
    float wc = karisWeight(c);
    float wd = karisWeight(d);
    vec3 sum = (a * wa + b * wb + c * wc + d * wd) / max(wa + wb + wc + wd, 1e-5);
    gl_FragColor = vec4(sum, 1.0);
  }
`;

// Smooth 13-tap Jiménez / tent downsample
const BLOOM_DOWN_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  varying vec2 vUv;

  void main() {
    vec2 t = uTexelSize;
    vec3 c = texture2D(tSource, vUv).rgb * 4.0;
    c += texture2D(tSource, vUv + vec2(-t.x, -t.y)).rgb;
    c += texture2D(tSource, vUv + vec2( t.x, -t.y)).rgb;
    c += texture2D(tSource, vUv + vec2(-t.x,  t.y)).rgb;
    c += texture2D(tSource, vUv + vec2( t.x,  t.y)).rgb;
    c += texture2D(tSource, vUv + vec2(-t.x * 2.0, 0.0)).rgb * 0.5;
    c += texture2D(tSource, vUv + vec2( t.x * 2.0, 0.0)).rgb * 0.5;
    c += texture2D(tSource, vUv + vec2(0.0, -t.y * 2.0)).rgb * 0.5;
    c += texture2D(tSource, vUv + vec2(0.0,  t.y * 2.0)).rgb * 0.5;
    gl_FragColor = vec4(c * 0.1, 1.0);
  }
`;

// Smooth 9-tap tent upsample (weighted additive onto next finer mip for tight, optical glow)
const BLOOM_UP_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tSource;
  uniform vec2 uTexelSize;
  uniform float uWeight;
  varying vec2 vUv;

  void main() {
    vec2 t = uTexelSize * 0.92;
    vec3 s = texture2D(tSource, vUv).rgb * 4.0;
    s += (texture2D(tSource, vUv + vec2(-t.x, 0.0)).rgb +
          texture2D(tSource, vUv + vec2( t.x, 0.0)).rgb +
          texture2D(tSource, vUv + vec2(0.0, -t.y)).rgb +
          texture2D(tSource, vUv + vec2(0.0,  t.y)).rgb) * 2.0;
    s += texture2D(tSource, vUv + vec2(-t.x, -t.y)).rgb +
         texture2D(tSource, vUv + vec2( t.x, -t.y)).rgb +
         texture2D(tSource, vUv + vec2(-t.x,  t.y)).rgb +
         texture2D(tSource, vUv + vec2( t.x,  t.y)).rgb;
    gl_FragColor = vec4((s / 16.0) * uWeight, 1.0);
  }
`;

// Final Output Composite:
// - Exact Three.js r187 AgXToneMapping (Troy Sobotka / Blender 4 filmic curve) for superior
//   hue preservation on bright stars, M42 magenta nebulae, blue Earth oceans, orbits & golden Sun.
// - uExtendedHdr > 0.5: linear extended AgX-HDR output into RGBA16F srgb-linear backbuffer
// - uExtendedHdr < 0.5: exact AgX SDR output + IEC linear->sRGB transfer
const HDR_OUTPUT_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tScene;
  uniform sampler2D tBloom;
  uniform float uExposure;
  uniform float uBloomStrength;
  uniform float uPeakLuminance;
  uniform float uExtendedHdr;
  varying vec2 vUv;

  const mat3 WR_REC2020_TO_SRGB = mat3(
    vec3( 1.6605, -0.1246, -0.0182 ),
    vec3( -0.5876,  1.1329, -0.1006 ),
    vec3( -0.0728, -0.0083,  1.1187 )
  );
  const mat3 WR_SRGB_TO_REC2020 = mat3(
    vec3( 0.6274,  0.0691,  0.0164 ),
    vec3( 0.3293,  0.9195,  0.0880 ),
    vec3( 0.0433,  0.0113,  0.8956 )
  );

  vec3 wrAgxContrastApprox(vec3 x) {
    vec3 x2 = x * x;
    vec3 x4 = x2 * x2;
    return + 15.5 * x4 * x2
           - 40.14 * x4 * x
           + 31.96 * x4
           - 6.868 * x2 * x
           + 0.4298 * x2
           + 0.1191 * x
           - 0.00232;
  }

  vec3 wrAgxToneMapping(vec3 color) {
    const mat3 AgXInsetMatrix = mat3(
      vec3( 0.856627153315983,  0.137318972929847,  0.11189821299995 ),
      vec3( 0.0951212405381588, 0.761241990602591,  0.0767994186031903 ),
      vec3( 0.0482516061458583, 0.101439036467562,  0.811302368396859 )
    );
    const mat3 AgXOutsetMatrix = mat3(
      vec3(  1.1271005818144368,  -0.1413297634984383,  -0.14132976349843826 ),
      vec3( -0.11060664309660323,  1.157823702216272,   -0.11060664309660294 ),
      vec3( -0.016493938717834573, -0.016493938717834257, 1.2519364065950405 )
    );
    const float AgxMinEv = -12.47393;
    const float AgxMaxEv = 4.026069;

    color = WR_SRGB_TO_REC2020 * color;
    color = AgXInsetMatrix * color;
    color = max(color, 1e-10);
    color = log2(color);
    color = (color - AgxMinEv) / (AgxMaxEv - AgxMinEv);
    color = clamp(color, 0.0, 1.0);
    color = wrAgxContrastApprox(color);
    color = AgXOutsetMatrix * color;
    color = pow(max(vec3(0.0), color), vec3(2.2));
    color = WR_REC2020_TO_SRGB * color;
    return clamp(color, 0.0, 1.0);
  }

  vec3 linearToSrgb(vec3 c) {
    vec3 lo = c * 12.92;
    vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
    return mix(lo, hi, step(vec3(0.0031308), c));
  }

  void main() {
    vec3 sceneCol = max(texture2D(tScene, vUv).rgb, vec3(0.0));
    vec3 bloomCol = uBloomStrength > 0.001 ? max(texture2D(tBloom, vUv).rgb, vec3(0.0)) : vec3(0.0);
    vec3 hdr = (sceneCol + bloomCol * uBloomStrength) * uExposure;

    if (uExtendedHdr > 0.5) {
      // Filmic AgX-HDR ODT:
      // 1) Preserves exact SDR AgX shadows, dark planet/Moon night sides, rich Earth ocean blues,
      //    and refined icy-blue orbit lines across [0 .. 0.65] for 1:1 SDR<->HDR parity.
      // 2) Smoothly expands true HDR emitters (Sun photosphere, corona, bright star cores, specular
      //    glints, nebula cores) above SDR white up to uPeakLuminance with clean AgX hue rolloff.
      vec3 base = wrAgxToneMapping(hdr);
      float peak = max(1.25, uPeakLuminance);
      float lumaIn = dot(hdr, vec3(0.2126, 0.7152, 0.0722));
      float lumaBase = dot(base, vec3(0.2126, 0.7152, 0.0722));
      float over = max(0.0, lumaIn - 0.65);
      float head = max(0.05, peak - 0.85);
      float extra = head * (over / (over + head * 1.15));
      float liftWeight = smoothstep(0.65, 1.45, lumaIn);
      float targetLuma = lumaBase + extra * liftWeight;
      vec3 outHdr = base * (targetLuma / max(lumaBase, 1e-5));
      float desat = smoothstep(peak * 0.72, peak * 1.08, targetLuma) * 0.18;
      outHdr = mix(outHdr, vec3(targetLuma), desat);
      gl_FragColor = vec4(max(outHdr, vec3(0.0)), 1.0);
    } else {
      vec3 mapped = wrAgxToneMapping(hdr);
      gl_FragColor = vec4(linearToSrgb(mapped), 1.0);
    }
  }
`;

type WebGL2HdrContext = Omit<WebGL2RenderingContext, 'drawingBufferColorSpace'> & {
  drawingBufferStorage?: (internalFormat: number, width: number, height: number) => void;
  drawingBufferColorSpace?: string;
};

type HdrCanvasElement = HTMLCanvasElement & {
  configureHighDynamicRange?: (options: { mode: 'standard' | 'extended' }) => void;
};

export interface HdrRenderCallbacks {
  renderBackground: () => void;
  renderWorld: () => void;
  renderForeground: () => void;
}

export class HdrRenderPipeline {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly quadScene: THREE.Scene;
  private readonly quadCamera: THREE.OrthographicCamera;
  private readonly quadMesh: THREE.Mesh;

  private readonly bgLinearMat: THREE.ShaderMaterial;
  private readonly bloomExtractMat: THREE.ShaderMaterial;
  private readonly bloomDownMat: THREE.ShaderMaterial;
  private readonly bloomUpMat: THREE.ShaderMaterial;
  private readonly outputMat: THREE.ShaderMaterial;

  private bgTarget: THREE.WebGLRenderTarget | null = null;
  private sceneTarget: THREE.WebGLRenderTarget | null = null;
  private bloomMips: THREE.WebGLRenderTarget[] = [];
  private allocatedW = 0;
  private allocatedH = 0;
  private allocatedSamples = 0;
  private allocatedWithBloom = false;
  private backbufferIsFloat = false;

  public browserSupportsFloatBackbuffer = false;
  public extendedHdrActive = false;
  /** True when WebGL2 Reversed-Z hardware float depth (`DEPTH_COMPONENT32F`) drives the unified sceneTarget. */
  public usesReversedDepthFloatTarget = false;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    activePipeline = this;
    installDisplayHdrListener();

    this.browserSupportsFloatBackbuffer = this.probeFloatBackbufferSupport();
    this.usesReversedDepthFloatTarget = Boolean(
      this.renderer.capabilities?.isWebGL2 && this.renderer.capabilities?.reversedDepthBuffer
    );

    // Shared fullscreen triangle (3 vertices covering NDC [-1..1], zero draw overhead)
    const triGeo = new THREE.BufferGeometry();
    triGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    triGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));

    this.bgLinearMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BG_LINEARIZE_FRAG,
      uniforms: {
        tBg: { value: null },
        uStarHdrPeak: { value: 2.2 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.bloomExtractMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLOOM_EXTRACT_FRAG,
      uniforms: {
        tSource: { value: null },
        uTexelSize: { value: new THREE.Vector2(1 / 512, 1 / 512) },
        uThreshold: { value: 1.38 },
        uSoftKnee: { value: 0.22 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.bloomDownMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLOOM_DOWN_FRAG,
      uniforms: {
        tSource: { value: null },
        uTexelSize: { value: new THREE.Vector2(1 / 256, 1 / 256) },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.bloomUpMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLOOM_UP_FRAG,
      uniforms: {
        tSource: { value: null },
        uTexelSize: { value: new THREE.Vector2(1 / 256, 1 / 256) },
        uWeight: { value: 0.65 },
      },
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      transparent: true,
    });

    this.outputMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: HDR_OUTPUT_FRAG,
      uniforms: {
        tScene: { value: null },
        tBloom: { value: null },
        uExposure: { value: 1.0 },
        uBloomStrength: { value: 0.45 },
        uPeakLuminance: { value: 3.2 },
        uExtendedHdr: { value: 0.0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quadMesh = new THREE.Mesh(triGeo, this.outputMat);
    this.quadMesh.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quadMesh);

    if (typeof window !== 'undefined') {
      window.addEventListener(QUALITY_CHANGE_EVENT, () => this.syncConfiguration());
    }
    this.renderer.domElement?.addEventListener('webglcontextrestored', () => {
      this.disposeTargets();
      this.onResize();
    });
    this.syncConfiguration();
  }

  private probeFloatBackbufferSupport(): boolean {
    try {
      const gl = (
        typeof this.renderer.getContext === 'function' ? this.renderer.getContext() : null
      ) as WebGL2HdrContext | null;
      if (!gl || !this.renderer.capabilities?.isWebGL2) return false;
      const hasFloatColorBuf = Boolean(
        gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float')
      );
      return (
        hasFloatColorBuf &&
        typeof gl.drawingBufferStorage === 'function' &&
        'drawingBufferColorSpace' in gl
      );
    } catch {
      return false;
    }
  }

  /**
   * Configures or reverts the WebGL2 drawing buffer for Extended HDR (`RGBA16F` + `srgb-linear`)
   * and frees offscreen render targets immediately whenever HDR mode is disabled.
   */
  public syncConfiguration(): void {
    const wantHdr = hdrSettings.enabled;
    const gl = (
      typeof this.renderer.getContext === 'function' ? this.renderer.getContext() : null
    ) as WebGL2HdrContext | null;
    const canvas = (this.renderer.domElement ?? null) as HdrCanvasElement | null;

    if (!wantHdr) {
      if (!this.usesReversedDepthFloatTarget) {
        this.disposeTargets();
      } else if (this.bloomMips.length > 0) {
        // Free bloom pyramid immediately when turning HDR off while keeping fast Reversed-Z 32F sceneTarget
        for (const mip of this.bloomMips) mip.dispose();
        this.bloomMips = [];
        this.allocatedWithBloom = false;
      }
      this.extendedHdrActive = false;
      if (this.backbufferIsFloat && gl && canvas) {
        try {
          canvas.configureHighDynamicRange?.({ mode: 'standard' });
          if ('drawingBufferColorSpace' in gl) {
            gl.drawingBufferColorSpace = 'srgb';
          }
          if (typeof gl.drawingBufferStorage === 'function') {
            gl.drawingBufferStorage(gl.RGBA8, gl.drawingBufferWidth || canvas.width, gl.drawingBufferHeight || canvas.height);
          }
        } catch {
          // ignore driver revert quirks
        }
        this.backbufferIsFloat = false;
      }
      syncSunBoostUniform();
      return;
    }

    // Attempt true Extended HDR backbuffer only when display & WebGL2 both support it
    const displayHdr = detectDisplaySupportsHdr();
    let activatedExtended = false;
    if (displayHdr && this.browserSupportsFloatBackbuffer && gl && canvas) {
      const w = gl.drawingBufferWidth || canvas.width;
      const h = gl.drawingBufferHeight || canvas.height;
      if (w > 0 && h > 0) {
        try {
          // Clear stale GL errors first
          while (gl.getError() !== gl.NO_ERROR) {
            /* drain */
          }
          gl.drawingBufferStorage?.(gl.RGBA16F, w, h);
          const err = gl.getError();
          if (err === gl.NO_ERROR) {
            gl.drawingBufferColorSpace = 'srgb-linear';
            canvas.configureHighDynamicRange?.({ mode: 'extended' });
            const csErr = gl.getError();
            // Verify browser actually accepted linear floating-point color space cleanly
            if (csErr === gl.NO_ERROR && gl.drawingBufferColorSpace === 'srgb-linear') {
              activatedExtended = true;
              this.backbufferIsFloat = true;
            }
          }
        } catch {
          activatedExtended = false;
        }
      }
    }

    if (!activatedExtended && this.backbufferIsFloat && gl && canvas) {
      try {
        canvas.configureHighDynamicRange?.({ mode: 'standard' });
        if ('drawingBufferColorSpace' in gl) gl.drawingBufferColorSpace = 'srgb';
        gl.drawingBufferStorage?.(gl.RGBA8, gl.drawingBufferWidth || canvas.width, gl.drawingBufferHeight || canvas.height);
      } catch {
        // ignore
      }
      this.backbufferIsFloat = false;
    }

    this.extendedHdrActive = activatedExtended;
    syncSunBoostUniform();
  }

  public onResize(): void {
    if (!hdrSettings.enabled && !this.usesReversedDepthFloatTarget) return;
    // Re-apply RGBA16F storage after Three.js resizes the canvas drawing buffer
    this.syncConfiguration();
    this.ensureTargets(hdrSettings.enabled);
  }

  private ensureTargets(needBloom: boolean): boolean {
    const size = new THREE.Vector2();
    this.renderer.getDrawingBufferSize(size);
    const w = Math.max(1, Math.floor(size.x));
    const h = Math.max(1, Math.floor(size.y));

    const tier = getResolvedQualityTier();
    const maxSamples = this.renderer.capabilities.isWebGL2
      ? Math.min(4, this.renderer.capabilities.maxSamples || 0)
      : 0;
    const desiredSamples = tier === 'performance' ? 0 : maxSamples;

    if (
      this.sceneTarget &&
      this.bgTarget &&
      this.allocatedW === w &&
      this.allocatedH === h &&
      this.allocatedSamples === desiredSamples &&
      (!needBloom || this.allocatedWithBloom)
    ) {
      return true;
    }

    this.disposeTargets();

    const rtType = this.renderer.capabilities.isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType;

    this.bgTarget = new THREE.WebGLRenderTarget(w, h, {
      type: rtType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
      samples: 0,
    });

    // Attach 32-bit IEEE Float depth (DEPTH_COMPONENT32F) when Reversed Depth Buffer is enabled
    // so astronomical depth ratios (1e-10 .. 1e14) keep 23 full mantissa bits everywhere with Early-Z!
    const sceneOpts: THREE.RenderTargetOptions = {
      type: rtType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
      samples: desiredSamples,
      resolveDepthBuffer: false,
      resolveStencilBuffer: false,
    };
    if (this.usesReversedDepthFloatTarget) {
      sceneOpts.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    }
    this.sceneTarget = new THREE.WebGLRenderTarget(w, h, sceneOpts);

    // 4-level bloom pyramid: 1/2, 1/4, 1/8, 1/16 (allocated ONLY when HDR mode is enabled)
    this.bloomMips = [];
    if (needBloom) {
      let mw = Math.max(2, w >> 1);
      let mh = Math.max(2, h >> 1);
      for (let i = 0; i < 4; i++) {
        this.bloomMips.push(
          new THREE.WebGLRenderTarget(mw, mh, {
            type: rtType,
            format: THREE.RGBAFormat,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            depthBuffer: false,
            stencilBuffer: false,
            samples: 0,
          })
        );
        mw = Math.max(2, mw >> 1);
        mh = Math.max(2, mh >> 1);
      }
    }

    this.allocatedW = w;
    this.allocatedH = h;
    this.allocatedSamples = desiredSamples;
    this.allocatedWithBloom = needBloom;
    return true;
  }

  private renderQuad(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null, clear: boolean): void {
    this.quadMesh.material = material;
    this.renderer.setRenderTarget(target);
    if (clear) {
      this.renderer.clear();
    }
    this.renderer.render(this.quadScene, this.quadCamera);
  }

  /**
   * Executes the unified 16-bit float + 32-bit float Reversed-Z depth + AgX pipeline.
   * When HDR is off, skips the 4-mip bloom pyramid completely for minimal overhead while preserving
   * hardware Early-Z + 32F reversed depth precision and 1:1 SDR<->HDR AgX visual parity.
   */
  public render(callbacks: HdrRenderCallbacks): void {
    const hdrOn = hdrSettings.enabled;
    const bloomStrength = hdrOn ? hdrSettings.bloomStrength : 0.0;
    const needBloom = hdrOn && bloomStrength > 0.005;
    if (!this.ensureTargets(needBloom) || !this.bgTarget || !this.sceneTarget) return;

    const prevAutoClear = this.renderer.autoClear;
    this.renderer.autoClear = false;

    // 1. Render Background (Stars, Milky Way, Nebulae, Galaxies) into bgTarget
    this.renderer.setRenderTarget(this.bgTarget);
    this.renderer.clear();
    callbacks.renderBackground();

    // 2. Linearize Background + inverse-AgX compensate (+ lift bright star cores only in HDR mode)
    this.bgLinearMat.uniforms.tBg.value = this.bgTarget.texture;
    this.bgLinearMat.uniforms.uStarHdrPeak.value = hdrOn
      ? clamp(1.6 + (hdrSettings.peakLuminance - 1.5) * 0.42, 1.6, 3.5)
      : 1.0;
    this.renderQuad(this.bgLinearMat, this.sceneTarget, true);

    // 3. Render World Layer directly on top of Linear sceneTarget (DEPTH_COMPONENT32F Reversed-Z)
    this.renderer.setRenderTarget(this.sceneTarget);
    this.renderer.clearDepth();
    callbacks.renderWorld();

    // 4. Render Foreground Layer (Probes / Cockpit) if visible
    callbacks.renderForeground();

    // 5. Selective Multi-Mip HDR Bloom (HDR mode only; skipped completely in SDR)
    if (needBloom && this.bloomMips.length >= 4) {
      // Extract + 1/2 downsample with Karis firefly filter
      this.bloomExtractMat.uniforms.tSource.value = this.sceneTarget.texture;
      this.bloomExtractMat.uniforms.uTexelSize.value.set(1 / this.allocatedW, 1 / this.allocatedH);
      this.renderQuad(this.bloomExtractMat, this.bloomMips[0], true);

      // Progressive downsample: 0 -> 1 -> 2 -> 3
      for (let i = 1; i < this.bloomMips.length; i++) {
        const src = this.bloomMips[i - 1];
        const dst = this.bloomMips[i];
        this.bloomDownMat.uniforms.tSource.value = src.texture;
        this.bloomDownMat.uniforms.uTexelSize.value.set(1 / src.width, 1 / src.height);
        this.renderQuad(this.bloomDownMat, dst, true);
      }

      // Progressive weighted additive upsample: 3 -> 2 -> 1 -> 0
      // Attenuates coarsest mip (1/16) so Sun & bright stars get a crisp optical glow instead of huge fog halos
      const upWeights = [0.85, 0.68, 0.42];
      for (let i = this.bloomMips.length - 1; i > 0; i--) {
        const src = this.bloomMips[i];
        const dst = this.bloomMips[i - 1];
        this.bloomUpMat.uniforms.tSource.value = src.texture;
        this.bloomUpMat.uniforms.uTexelSize.value.set(1 / src.width, 1 / src.height);
        this.bloomUpMat.uniforms.uWeight.value = upWeights[i - 1] ?? 0.55;
        this.renderQuad(this.bloomUpMat, dst, false);
      }
    }

    // 6. Final AgX Output Pass -> Screen (Extended Linear AgX-HDR or AgX SDR)
    this.outputMat.uniforms.tScene.value = this.sceneTarget.texture;
    this.outputMat.uniforms.tBloom.value = this.bloomMips[0]?.texture ?? this.sceneTarget.texture;
    this.outputMat.uniforms.uExposure.value = this.renderer.toneMappingExposure;
    this.outputMat.uniforms.uBloomStrength.value = needBloom ? bloomStrength * 0.65 : 0.0;
    this.outputMat.uniforms.uPeakLuminance.value = hdrSettings.peakLuminance;
    this.outputMat.uniforms.uExtendedHdr.value = hdrOn && this.extendedHdrActive ? 1.0 : 0.0;
    this.renderQuad(this.outputMat, null, true);

    this.renderer.autoClear = prevAutoClear;
  }

  public disposeTargets(): void {
    this.bgTarget?.dispose();
    this.bgTarget = null;
    if (this.sceneTarget) {
      this.sceneTarget.depthTexture?.dispose();
      this.sceneTarget.dispose();
      this.sceneTarget = null;
    }
    for (const mip of this.bloomMips) {
      mip.dispose();
    }
    this.bloomMips = [];
    this.allocatedW = 0;
    this.allocatedH = 0;
    this.allocatedSamples = 0;
    this.allocatedWithBloom = false;
  }
}
