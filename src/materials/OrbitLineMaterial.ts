import * as THREE from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { config } from '../config';
import { hdrActiveUniform } from '../core/hdrPipeline';

/**
 * Shared uniform driving orbital trail arc length (0.05 = short comet tail .. 1.0 = full closed loop)
 * across all planet, moon, dwarf planet, and relative orbit lines with 0 CPU traversal overhead.
 */
const sharedOrbitTrailFraction = { value: config.orbitTrailLength };

export function setOrbitTrailLength(fraction: number): void {
  const clamped = Math.max(0.05, Math.min(1.0, fraction));
  config.orbitTrailLength = clamped;
  sharedOrbitTrailFraction.value = clamped;
}

/**
 * Creates a custom LineMaterial for orbit trails.
 * Features:
 * - Fading Alpha: Fades out from the current position (center) to the tail.
 * - Dim Future: The future path is rendered with reduced opacity.
 * - Glow Effect: Boosts brightness near the current position.
 */
interface OrbitLineParams {
  color: THREE.Color | number | string;
  linewidth?: number;
  resolution?: THREE.Vector2;
  opacity?: number;
}

export function createOrbitLineMaterial(params: OrbitLineParams) {
  const material = new LineMaterial({
    color: params.color,
    linewidth: params.linewidth || 3,
    dashed: true, // REQUIRED for vLineDistance to be passed to shader

    // Transparency Settings
    transparent: true,
    depthWrite: false, // Important for overlapping orbits
    depthTest: true,

    worldUnits: false, // scalable width in screen space
    resolution: params.resolution || new THREE.Vector2(window.innerWidth, window.innerHeight),
    opacity: params.opacity ?? 0.8,
  });

  // Explicitly ensure transparency is set
  material.transparent = true;
  material.depthWrite = false;
  material.dashSize = 1e10; // Disable visual dashes (prevent discard)
  material.gapSize = 0;

  // Custom uniforms
  material.uniforms.uTotalLength = { value: 1.0 };
  material.uniforms.uCenterDistance = { value: 0.5 }; // Distance to the "current" point
  material.uniforms.uTrailLength = { value: 0.5 }; // Visual length of the trail
  material.uniforms.uTrailFraction = sharedOrbitTrailFraction; // Global user-adjustable trail length (0.05..1.0)
  material.uniforms.uMode = { value: 0.0 }; // 0 = Loop (Helio), 1 = Sliding (Geo)
  material.uniforms.uDistanceOffset = { value: 0.0 }; // Offset for multi-segment lines
  material.uniforms.uHeadClearance = { value: 0.0 }; // Smooth fade radius around planet/rings so line never pierces disk
  material.uniforms.uHdrActive = hdrActiveUniform;

  material.onBeforeCompile = (shader) => {
    // Link material uniforms to shader uniforms
    shader.uniforms.uTotalLength = material.uniforms.uTotalLength;
    shader.uniforms.uCenterDistance = material.uniforms.uCenterDistance;
    shader.uniforms.uTrailLength = material.uniforms.uTrailLength;
    shader.uniforms.uTrailFraction = sharedOrbitTrailFraction;
    shader.uniforms.uMode = material.uniforms.uMode;
    shader.uniforms.uDistanceOffset = material.uniforms.uDistanceOffset;
    shader.uniforms.uHeadClearance = material.uniforms.uHeadClearance;
    shader.uniforms.uHdrActive = hdrActiveUniform;

    // Expose shader for external uniform updates (e.g., material.userData.shader.uniforms.uDistanceOffset.value)
    material.userData.shader = shader;

    // Inject uniform declarations into vertex shader
    shader.vertexShader = `
      uniform float uTotalLength;
      uniform float uCenterDistance;
      uniform float uTrailLength;
      uniform float uTrailFraction;
      uniform float uMode;
      uniform float uDistanceOffset; // Declare new uniform
      ${shader.vertexShader}
    `;

    // Inject uniform declarations into fragment shader
    shader.fragmentShader = `
      uniform float uTotalLength;
      uniform float uCenterDistance;
      uniform float uTrailLength;
      uniform float uTrailFraction;
      uniform float uMode;
      uniform float uHeadClearance;
      uniform float uHdrActive;
      ${shader.fragmentShader}
    `;

    // Modify vLineDistance assignment in vertex shader to include offset
    // Use Regex to match the full assignment line (ending in ;) and append our offset addition after it.
    // This avoids operator precedence issues (float + bool) with the existing ternary operator.
    shader.vertexShader = shader.vertexShader.replace(
      /vLineDistance\s*=\s*[^;]+;/g,
      '$&\n vLineDistance += uDistanceOffset;'
    );

    // Custom Alpha Logic
    const customLogic = `
      #ifdef USE_DASH
      // --- CUSTOM ORBIT LOGIC ---
      
      // Calculate signed distance from "current" position
      // negative = past, positive = future
      float dist = vLineDistance - uCenterDistance;
      
      float alphaFade = 0.0;
      float glow = 0.0;
      
      float trailFrac = clamp(uTrailFraction, 0.05, 1.0);

      if (uMode < 0.5) { 
          // --- MODE 0: LOOP (Heliocentric) ---
          
          // Wrapping logic
          if (dist > 0.0) dist -= uTotalLength;
          if (dist < -uTotalLength) dist += uTotalLength;
          
          // Debug / Safety
          if (dist > 0.0) {
              alphaFade = 0.0;
          } else if (trailFrac >= 0.995) {
              // Full 360-deg closed orbit with gentle tail dimming into glowing head
              float pastProg = 1.0 - (abs(dist) / max(uTotalLength, 0.0001));
              alphaFade = mix(0.22, 1.0, pow(clamp(pastProg, 0.0, 1.0), 0.65));
          } else {
              // Adjustable fading comet arc from 5% to 99% of orbit
              float span = max(uTotalLength * trailFrac, 0.0001);
              float pastProg = 1.0 - (abs(dist) / span);
              alphaFade = pow(max(0.0, pastProg), 0.72);
          }
          
          if (dist <= 0.0) {
              float span = max(uTotalLength * trailFrac, 0.0001);
              float decay = 10.0 / (span + 0.0001) + 0.05;
              glow = exp(-abs(dist) * decay);
          }
          
      } else {
          // --- MODE 1: SLIDING WINDOW (Geocentric) ---
          
          // Strict cut-off for future (no wrapping)
          if (dist > 0.0) {
              alphaFade = 0.0;
              glow = 0.0;
          } else {
              float pastDist = abs(dist);
              float effTrail = max(uTrailLength * trailFrac, 0.001);
              
              // Smooth fade over adjusted trail length
              float fadeMetric = 1.0 - (pastDist / effTrail);
              alphaFade = pow(clamp(fadeMetric, 0.0, 1.0), 0.75);
              
              // Proportional head glow
              float glowDecay = 40.0 / (effTrail + 1.0) + 0.02;
              glow = exp(-pastDist * glowDecay);
          }
      }
       
      glow = max(0.0, glow);

      // Apply base opacity
      alpha *= alphaFade;
      
      // Mix glow
      if (alphaFade > 0.0 || glow > 0.0) {
         diffuseColor.rgb += vec3(0.5) * glow; 
         alpha += glow * 0.5;
      }
      
      // Max alpha clamp & clean proximity fade around the planet / ring system
      alpha = min(alpha, 1.0);
      if (uHeadClearance > 0.0001 && dist <= 0.0) {
        float clearFade = smoothstep(uHeadClearance * 0.65, uHeadClearance * 1.55, abs(dist));
        alpha *= clearFade;
      }
      #endif

      // Linear-space HDR alpha-blending parity:
      // In SDR, LineMaterial applies ACESFilmic + sRGB BEFORE alpha-blending over black space.
      // In linear RGBA16F HDR, blending alpha before ACES causes ACES's dark toe to crush the weak
      // red channel on blue orbits (0x4488ff -> neon blue) and makes faded tails overly bright.
      if (uHdrActive > 0.5) {
        float lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(max(lum * 1.25, 0.28)), 0.36);
        alpha = pow(clamp(alpha, 0.0, 1.0), 1.75);
      }

      // Final Output
      gl_FragColor = vec4( diffuseColor.rgb, alpha );
    `;

    shader.fragmentShader = shader.fragmentShader.replace(
      'gl_FragColor = vec4( diffuseColor.rgb, alpha );',
      customLogic
    );
  };

  return material;
}
