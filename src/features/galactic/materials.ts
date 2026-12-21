/**
 * @file galactic/materials.ts
 * @description Procedural volumetric nebula, relativistic black hole, and star-cloud shader materials.
 */
import * as THREE from 'three';

export function createRadialGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0.0, innerRgba);
  g.addColorStop(0.24, midRgba);
  g.addColorStop(0.62, 'rgba(120, 180, 255, 0.08)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createStarSparkTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.14, 'rgba(255,255,255,0.92)');
  g.addColorStop(0.38, 'rgba(210,235,255,0.30)');
  g.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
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

// ---------- SHARED VOLUMETRIC SHADERS (with full logarithmicDepthBuffer support!) ----------

export const VOLUMETRIC_BOX_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vLocalPos;
  varying vec3 vLocalCam;
  void main() {
    vLocalPos = position;
    vLocalCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`;

/**
 * Raymarched Relativistic Black Hole (Sagittarius A*):
 * Event horizon shadow, gravitationally bent upper & lower photon-ring arcs,
 * swirling Doppler-beamed golden accretion plasma, and soft relativistic halo.
 */
export function createBlackHoleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: VOLUMETRIC_BOX_VERT,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);

        // Intersect ray with bounding sphere r = 1.0
        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        vec3 pos = ro + rd * tNear;
        vec3 vel = rd;
        float rs = 0.16; // Event horizon radius in local unit box
        float dt = (tFar - tNear) / 68.0;

        vec3 accum = vec3(0.0);
        float alpha = 0.0;
        bool swallowed = false;

        for (int i = 0; i < 68; i++) {
          float r2 = dot(pos, pos);
          float r = sqrt(max(r2, 1e-5));
          if (r < rs) {
            swallowed = true;
            break;
          }
          if (r > 1.08 && dot(pos, vel) > 0.0) break;

          // Approximate Schwarzschild geodesic light bending: a ~ -1.5 * rs * |L|^2 / r^5 * pos
          vec3 L = cross(pos, vel);
          float L2 = dot(L, L);
          vec3 accel = -pos * (1.45 * rs * L2 / max(r2 * r2 * r, 1e-4));
          vel = normalize(vel + accel * dt);

          vec3 nextPos = pos + vel * dt;

          // Accretion disk crossing or volumetric sampling near equatorial plane (y = 0)
          float diskThick = 0.028 + 0.02 * r;
          float inDiskY = exp(-(pos.y * pos.y) / (diskThick * diskThick));
          float inDiskR = smoothstep(rs * 1.42, rs * 1.95, r) * (1.0 - smoothstep(0.30, 0.92, r));
          if (inDiskY * inDiskR > 0.005) {
            float ang = atan(pos.z, pos.x);
            // Keplerian differential swirl
            float swirl = ang + uTime * (1.4 / max(r, 0.18)) - r * 7.5;
            float rings = 0.55 + 0.45 * sin(r * 38.0 - uTime * 2.0);
            float turb = fbm(vec2(r * 9.0, swirl * 1.6));
            float density = inDiskY * inDiskR * (0.45 + 0.85 * turb) * (0.65 + 0.35 * rings);

            // Relativistic Doppler beaming (approaching side hotter & brighter)
            vec3 tangVel = normalize(vec3(-pos.z, 0.0, pos.x));
            float doppler = clamp(dot(tangVel, -rd), -1.0, 1.0);
            float beam = pow(1.0 + 0.42 * doppler, 2.2);

            float temp = 1.0 - smoothstep(rs * 1.6, 0.85, r);
            vec3 hotCol = mix(vec3(1.0, 0.34, 0.08), vec3(1.0, 0.78, 0.36), temp);
            hotCol = mix(hotCol, vec3(1.0, 0.97, 0.90), smoothstep(0.55, 1.0, temp + doppler * 0.3));

            accum += hotCol * density * beam * dt * 5.8 * (1.0 - alpha);
            alpha = min(1.0, alpha + density * dt * 2.8);
          }

          // Sharp photon sphere glow right outside 1.5 * rs
          float photonBand = exp(-pow((r - rs * 1.52) / 0.032, 2.0));
          accum += vec3(1.0, 0.84, 0.52) * photonBand * dt * 1.35 * (1.0 - alpha);

          pos = nextPos;
        }

        if (swallowed) {
          // Pure black event horizon silhouette framed by accumulated foreground disk & photon ring
          alpha = 1.0;
        } else {
          alpha = clamp(alpha + length(accum) * 0.65, 0.0, 1.0);
        }

        // Tone-map fiery highlights cleanly
        vec3 col = 1.0 - exp(-accum * 1.35);
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
  });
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
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMode: { value: mode },
      uInnerColor: { value: new THREE.Color(innerHex) },
      uOuterColor: { value: new THREE.Color(outerHex) },
      uTime: { value: 0 },
    },
    vertexShader: VOLUMETRIC_BOX_VERT,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uMode;
      uniform vec3 uInnerColor;
      uniform vec3 uOuterColor;
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.55;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.1 + vec3(1.7, -2.3, 0.9);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);

        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        const int STEPS = 44;
        float dt = (tFar - tNear) / float(STEPS);
        vec3 accum = vec3(0.0);
        float totalA = 0.0;

        for (int i = 0; i < STEPS; i++) {
          float t = tNear + (float(i) + 0.5) * dt;
          vec3 p = ro + rd * t;
          float r = length(p);
          if (r > 0.98) continue;

          float rho = length(p.xy);
          float z = p.z;
          float fil = fbm3(p * 4.8 + vec3(0.0, 0.0, uTime * 0.015));
          float fine = fbm3(p * 11.0);
          float density = 0.0;
          float ionGrad = 0.0;

          if (uMode < 0.5) {
            // M57 Ring Nebula: slightly prolate barrel torus with open poles + faint outer halo
            vec3 ps = vec3(p.x * 1.05, p.y * 1.22, p.z * 0.92);
            float rs = length(ps);
            float shell = exp(-pow((rs - 0.58) / 0.145, 2.0));
            // Open polar caps so face-on shows the classic dark-teal hollow ring!
            float polarPinch = smoothstep(0.08, 0.52, length(ps.xy));
            float innerFill = exp(-rs * rs * 5.2) * 0.34;
            density = (shell * (0.35 + 0.95 * polarPinch) * (0.45 + 0.95 * fil) + innerFill * (0.7 + 0.4 * fine));
            ionGrad = smoothstep(0.38, 0.72, rs + (fil - 0.5) * 0.14);
          } else if (uMode < 1.5) {
            // NGC 7293 Helix Nebula: twin tilted interwoven rings + radial cometary knots
            float ang = atan(p.y, p.x);
            float ring1 = exp(-pow((rho - 0.52) / 0.13, 2.0)) * exp(-pow((z - 0.10 * sin(ang)) / 0.19, 2.0));
            float ring2 = exp(-pow((rho - 0.68) / 0.11, 2.0)) * exp(-pow((z + 0.14 * cos(ang)) / 0.22, 2.0));
            float radialKnots = 0.55 + 0.45 * sin(ang * 26.0 + fil * 6.0);
            float coreGas = exp(-r * r * 6.5) * 0.42;
            density = (ring1 * 1.1 + ring2 * 0.85) * (0.4 + 0.8 * fil * radialKnots) + coreGas;
            ionGrad = smoothstep(0.32, 0.70, rho + (fil - 0.5) * 0.16);
          } else {
            // M27 Dumbbell Nebula: luminous bipolar hourglass + equatorial waist
            float waist = 0.28 + 0.48 * abs(z);
            float lobe = exp(-pow((rho - waist) / 0.22, 2.0)) * exp(-pow(z / 0.64, 4.0));
            float innerLobe = exp(-pow(rho / (waist + 0.08), 2.0)) * exp(-pow(z / 0.56, 2.0)) * 0.55;
            density = (lobe * (0.45 + 0.95 * fil) + innerLobe * (0.55 + 0.55 * fine));
            ionGrad = smoothstep(0.28, 0.68, r + (fil - 0.5) * 0.22);
          }

          // Smooth outer radial fade to guarantee zero bounding-sphere seam
          density *= 1.0 - smoothstep(0.72, 0.98, r);
          if (density > 0.002) {
            vec3 midCol = mix(uInnerColor, vec3(1.0, 0.82, 0.45), 0.45);
            vec3 col = mix(uInnerColor, midCol, smoothstep(0.18, 0.58, ionGrad));
            col = mix(col, uOuterColor, smoothstep(0.52, 0.92, ionGrad));
            float stepA = density * dt * 2.4;
            accum += col * stepA * (1.0 - totalA * 0.55);
            totalA = min(1.0, totalA + stepA * 0.75);
          }
        }

        vec3 finalCol = 1.0 - exp(-accum * 1.5);
        float outA = clamp(max(totalA, length(finalCol) * 0.75), 0.0, 1.0);
        if (outA < 0.006) discard;
        gl_FragColor = vec4(finalCol, outA);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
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
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPrimary: { value: new THREE.Color(primaryHex) },
      uSecondary: { value: new THREE.Color(secondaryHex) },
      uCore: { value: new THREE.Color(coreHex) },
      uSeed: { value: seedOffset },
      uIsSnr: { value: isSupernova ? 1.0 : 0.0 },
    },
    vertexShader: VOLUMETRIC_BOX_VERT,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uCore;
      uniform float uSeed;
      uniform float uIsSnr;
      varying vec3 vLocalPos;
      varying vec3 vLocalCam;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.07 + vec3(2.1, -1.7, 1.3);
          a *= 0.49;
        }
        return v;
      }

      void main() {
        vec3 ro = vLocalCam;
        vec3 rd = normalize(vLocalPos - vLocalCam);
        float b = dot(ro, rd);
        float c = dot(ro, ro) - 1.0;
        float disc = b * b - c;
        if (disc < 0.0) discard;
        float sq = sqrt(disc);
        float tNear = max(0.0, -b - sq);
        float tFar = -b + sq;
        if (tFar <= tNear) discard;

        const int STEPS = 36;
        float dt = (tFar - tNear) / float(STEPS);
        vec3 accum = vec3(0.0);
        float totalA = 0.0;
        vec3 seedVec = vec3(uSeed * 3.1, uSeed * 1.7, -uSeed * 2.3);

        for (int i = 0; i < STEPS; i++) {
          float t = tNear + (float(i) + 0.5) * dt;
          vec3 p = ro + rd * t;
          float r = length(p);
          if (r > 0.98) continue;

          float n1 = fbm3(p * 3.4 + seedVec);
          float n2 = fbm3(p * 7.2 - seedVec * 0.5);
          float radial = 1.0 - smoothstep(0.12, 0.96, r);
          float density = 0.0;
          vec3 col = uPrimary;

          if (uIsSnr > 0.5) {
            // Supernova remnant: filamentary web shell + blue synchrotron interior
            float filWeb = pow(1.0 - abs(n2 * 2.0 - 1.0), 3.0);
            float shell = exp(-pow((r - 0.58) / 0.24, 2.0));
            float synch = exp(-r * r * 4.2) * (0.65 + 0.55 * n1);
            density = shell * filWeb * 1.45 + synch * 0.65;
            col = mix(uSecondary, uPrimary, smoothstep(0.28, 0.72, r + (filWeb - 0.4) * 0.4));
            col = mix(col, uCore, synch * 0.55);
          } else {
            // Sculpted billowing H-II cloud with dark dust veins & hot illuminated core
            float cloud = smoothstep(0.32, 0.78, n1 * 0.72 + n2 * 0.42) * radial;
            float darkDust = smoothstep(0.58, 0.80, fbm3(p * 4.5 + seedVec + vec3(4.2)));
            float coreGlow = exp(-r * r * 5.5) * (0.6 + 0.5 * n2);
            density = (cloud * (1.0 - darkDust * 0.65) + coreGlow * 0.55) * radial;
            col = mix(uPrimary, uSecondary, smoothstep(0.35, 0.75, n2));
            col = mix(col, uCore, clamp(coreGlow * 0.9, 0.0, 1.0));
          }

          if (density > 0.003) {
            float stepA = density * dt * 1.9;
            accum += col * stepA * (1.0 - totalA * 0.45);
            totalA = min(1.0, totalA + stepA * 0.7);
          }
        }

        vec3 finalCol = 1.0 - exp(-accum * 1.3);
        float outA = clamp(max(totalA, length(finalCol) * 0.65), 0.0, 1.0);
        if (outA < 0.005) discard;
        gl_FragColor = vec4(finalCol, outA * 0.85);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

/**
 * Multi-angle Hubble/ESO photograph slice shader: gently fades when viewed edge-on
 * so crossed 3D Hubble image slices never show sharp flat card edges!
 */
export function createNebulaPhotoSliceMaterial(texture: THREE.Texture, opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vUv = uv;
        vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        vFacing = abs(dot(worldNormal, viewDir));
        gl_Position = projectionMatrix * viewMatrix * worldPos;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        // Smooth grazing-angle fade prevents thin razor-edge artifacts during 360° orbit
        float angleFade = smoothstep(0.08, 0.45, vFacing);
        float a = tex.a * uOpacity * angleFade;
        if (a < 0.004) discard;
        gl_FragColor = vec4(tex.rgb * a, a);
        #include <logdepthbuf_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function buildStarCloudPoints(
  count: number,
  radius: number,
  seed: number,
  mode: 'globular' | 'open' | 'trapezium' | 'double',
  primaryHex: number,
  secondaryHex: number,
  sparkTex: THREE.CanvasTexture | null
): THREE.Points {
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

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: mode === 'globular' ? 3.2 : 4.2,
    sizeAttenuation: false,
    vertexColors: true,
    map: sparkTex ?? undefined,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

