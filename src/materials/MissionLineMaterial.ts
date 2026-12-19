import * as THREE from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

/**
 * Creates a custom LineMaterial for mission trajectories.
 * Features:
 * - Transparency Gradient via direct alpha modification at output
 * - Screen-Space Stipple Future
 */
interface MissionLineParams {
  color: THREE.Color | number | string;
  linewidth?: number;
  resolution?: THREE.Vector2;
}

export function createMissionLineMaterial(params: MissionLineParams) {
  const material = new LineMaterial({
    color: params.color,
    linewidth: params.linewidth || 1.5, // Standard width
    dashed: false, // SOLID WIDTH

    // Transparency Settings
    transparent: true,
    depthWrite: false,
    depthTest: true,

    worldUnits: false,
    resolution: params.resolution || new THREE.Vector2(window.innerWidth, window.innerHeight),
  });

  // Keep depthTest = true (planets occlude lines behind them) and depthWrite = false
  // so coplanar/self-intersecting orbit loops and Line2 vertex endcaps never z-fight.
  material.transparent = true;
  material.depthWrite = false;
  material.depthTest = true;

  // Custom Uniforms for High-Precision View Matrix, Safe Near-Plane Clipping, & Past/Future Styling
  material.uniforms.uViewRotationMatrix = { value: new THREE.Matrix4() };
  material.uniforms.uNearClip = { value: -2.5e-7 };
  material.uniforms.uProbeSegmentIndex = { value: 1e9 };
  material.uniforms.uProbeScreenPx = { value: new THREE.Vector2(0, 0) };
  material.uniforms.uDpr = { value: Math.min(window.devicePixelRatio || 1, 2) };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uViewRotationMatrix = material.uniforms.uViewRotationMatrix;
    shader.uniforms.uNearClip = material.uniforms.uNearClip;
    shader.uniforms.uProbeSegmentIndex = material.uniforms.uProbeSegmentIndex;
    shader.uniforms.uProbeScreenPx = material.uniforms.uProbeScreenPx;
    shader.uniforms.uDpr = material.uniforms.uDpr;

    // --- Vertex Shader Patching (Precise View Transform + Flicker-Free Near Clip + Past/Future Split) ---
    // We override the View Matrix to use our high-precision uniform,
    // avoiding the ModelViewMatrix multiplication on CPU or standard GPU path.
    // This requires the Mesh to be at (0,0,0) and matrixAutoUpdate=false.

    shader.vertexShader = `
      uniform mat4 uViewRotationMatrix;
      uniform float uNearClip;
      uniform float uProbeSegmentIndex;
      varying float vIsFuture;
      varying vec2 vScreenDir;
      ${shader.vertexShader}
    `;

    // Replace start/end position calculations
    // Buffer contains Camera-Relative positions (Pre-Rebased on CPU in Float64).
    // We only apply the View Rotation (not translation).
    shader.vertexShader = shader.vertexShader.replace(
      'vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );',
      'vec4 start = uViewRotationMatrix * vec4( instanceStart, 1.0 );'
    );
    shader.vertexShader = shader.vertexShader.replace(
      'vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );',
      'vec4 end = uViewRotationMatrix * vec4( instanceEnd, 1.0 );'
    );

    // Replace Three.js's built-in near-plane segment trimming (which estimates -near with zero
    // safety margin and suffers Float32 collapse on extreme far/near ratios like 1e14 / 1e-10,
    // causing segments crossing the camera plane to flicker on/off between frames!).
    const builtInTrimBlock = `if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}`;

    const safeTrimBlock = `if ( perspective ) {
				float nearZ = uNearClip;
				if ( start.z >= nearZ && end.z >= nearZ ) {
					gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
					return;
				}
				if ( start.z < nearZ && end.z >= nearZ ) {
					float denom = max( end.z - start.z, 1e-18 );
					float alpha = clamp( ( nearZ - start.z ) / denom, 0.0, 1.0 );
					end.xyz = start.xyz + ( end.xyz - start.xyz ) * alpha;
					end.z = nearZ;
				} else if ( end.z < nearZ && start.z >= nearZ ) {
					float denom = max( start.z - end.z, 1e-18 );
					float alpha = clamp( ( nearZ - end.z ) / denom, 0.0, 1.0 );
					start.xyz = end.xyz + ( start.xyz - end.xyz ) * alpha;
					start.z = nearZ;
				}
			}`;

    shader.vertexShader = shader.vertexShader.replace(builtInTrimBlock, safeTrimBlock);

    // Guard against zero-length projected direction & emit exact Past/Future flag + screen-space tangent
    shader.vertexShader = shader.vertexShader.replace(
      'dir = normalize( dir );',
      `float dirLen = length( dir );
      dir = ( dirLen > 1e-7 ) ? ( dir / dirLen ) : vec2( 1.0, 0.0 );
      vScreenDir = dir;
      vIsFuture = ( float( gl_InstanceID ) >= uProbeSegmentIndex ) ? 1.0 : 0.0;`
    );

    // --- Fragment Shader Patching: Solid Past vs. Crisp Screen-Space Dotted Future ---
    shader.fragmentShader = `
      uniform vec2 uProbeScreenPx;
      uniform float uDpr;
      varying float vIsFuture;
      varying vec2 vScreenDir;
      ${shader.fragmentShader}
    `;

    shader.fragmentShader = shader.fragmentShader.replace(
      'gl_FragColor = vec4( diffuseColor.rgb, alpha );',
      `if ( vIsFuture > 0.5 ) {
        if ( abs( vUv.y ) > 1.0 ) discard;
        float along = dot( gl_FragCoord.xy - uProbeScreenPx, vScreenDir );
        float period = 10.5 * uDpr;
        float phase = fract( along / period );
        float distFromCenter = abs( phase - 0.5 );
        float dashMask = 1.0 - smoothstep( 0.16, 0.25, distFromCenter );
        if ( dashMask < 0.02 ) discard;
        alpha *= dashMask * 0.72;
      }
      gl_FragColor = vec4( diffuseColor.rgb, alpha );`
    );
  };

  return material;
}
