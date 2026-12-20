/**
 * @file earthInteriorCutaway.ts
 * @description Scientifically proportioned 1/8 octant cutaway of Earth's internal structure:
 *   - Solid Inner Core (0–1,220 km, r = 0.192) — protruding glowing 3D crystalline iron-nickel sphere
 *   - Liquid Outer Core (1,220–3,480 km, r = 0.546) — turbulent molten golden-amber geodynamo flow
 *   - Lower Mantle (3,480–5,700 km, r = 0.895) — rising deep crimson-orange convective mantle plumes
 *   - Upper Mantle & Asthenosphere (5,700–6,260 km, r = 0.982) — glowing fiery magma transition zone
 *   - Lithosphere & Crust (r = 0.982–1.000) — dark rocky basaltic rim hugging Earth's S2 surface
 *
 * Animation is strictly synchronized to simulation time (`config.date`): completely frozen when
 * paused, gentle at 1x real-time, gracefully accelerated at high time warp, and reversible in time.
 */
import * as THREE from 'three';
import { config } from '../config';
import type { PlanetWrapper } from '../types';
import { isSurfaceLabelsVisibleForBody } from './planetaryNomenclature';

const NOISE_GLSL = /* glsl */ `
  float hash31(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.08 + vec3(1.7, -2.3, 1.1);
      a *= 0.48;
    }
    return v;
  }
`;

function createCutawayWallMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFlowTime: { value: 0 },
      uSunDirLocal: { value: new THREE.Vector3(1, 0.2, 0.3).normalize() },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vUnitPos;
      varying vec3 vLocalNormal;
      void main() {
        // Wall geometry is built directly in Earth's normalized-radius frame (scaled by earthRadius via parent group)
        vUnitPos = position;
        vLocalNormal = normalize(normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uFlowTime;
      uniform vec3 uSunDirLocal;
      varying vec3 vUnitPos;
      varying vec3 vLocalNormal;

      ${NOISE_GLSL}

      void main() {
        float r = length(vUnitPos);
        if (r > 1.001) discard;

        vec3 dir = vUnitPos / max(r, 1e-4);
        float t = uFlowTime;

        // Subtle solar directional shading so the 3 perpendicular 90° cutaway walls show rich 3D depth!
        float sunWrap = 0.68 + 0.32 * clamp(dot(vLocalNormal, normalize(uSunDirLocal)), -0.35, 1.0);
        // Subtle ambient occlusion right inside the inner 90° creases where two walls meet
        float edgeDist = min(min(abs(vUnitPos.x), abs(vUnitPos.y)), abs(vUnitPos.z));
        float cornerAo = 0.84 + 0.16 * smoothstep(0.0, 0.09, edgeDist);

        // Domain-warped 3D continuous flow coordinates (zero seam across the 3 orthogonal cut planes!)
        vec3 coreCoord = vUnitPos * 6.5;
        // Helical geodynamo swirl inside Liquid Outer Core
        float ca = cos(t * 0.45);
        float sa = sin(t * 0.45);
        vec3 coreSwirl = vec3(
          coreCoord.x * ca - coreCoord.z * sa,
          coreCoord.y - t * 0.35,
          coreCoord.x * sa + coreCoord.z * ca
        );
        float coreNoise = fbm3(coreSwirl + vec3(fbm3(coreSwirl * 1.4) * 0.85));

        // Slow rising thermal plumes inside Lower & Upper Mantle
        vec3 mantleFlow = vUnitPos * 5.2 - dir * (t * 0.22);
        float plume = fbm3(mantleFlow + vec3(fbm3(mantleFlow * 1.7 + vec3(2.4)) * 0.72));
        float fineMagma = fbm3(vUnitPos * 14.0 - dir * (t * 0.35));

        vec3 col = vec3(0.0);

        if (r < 0.194) {
          // Solid Inner Core edge (behind the protruding 3D sphere)
          col = vec3(1.0, 0.96, 0.82);
        } else if (r < 0.546) {
          // Liquid Outer Core (1,220 - 3,480 km): incandescent molten iron-nickel dynamo
          float f = (r - 0.194) / (0.546 - 0.194);
          vec3 innerHot = vec3(1.0, 0.92, 0.52);
          vec3 outerGold = vec3(1.0, 0.56, 0.10);
          col = mix(innerHot, outerGold, pow(f, 0.85));
          col *= 0.84 + 0.36 * coreNoise;
          // Bright golden convection filaments
          float streaks = smoothstep(0.56, 0.82, coreNoise);
          col += vec3(0.32, 0.22, 0.05) * streaks;
        } else if (r < 0.895) {
          // Lower Mantle (3,480 - 5,700 km): glowing deep red-orange silicate convection
          float f = (r - 0.546) / (0.895 - 0.546);
          vec3 dPrime = vec3(0.98, 0.40, 0.06); // Hot Gutenberg Core-Mantle Boundary (D'' layer)
          vec3 deepMantle = vec3(0.76, 0.17, 0.03);
          vec3 midMantle = vec3(0.58, 0.10, 0.025);
          col = mix(dPrime, deepMantle, smoothstep(0.0, 0.18, f));
          col = mix(col, midMantle, smoothstep(0.25, 1.0, f));
          // Hot rising mantle superplumes
          float hotPlume = smoothstep(0.46, 0.78, plume);
          col = mix(col, vec3(1.0, 0.44, 0.08), hotPlume * 0.65);
          col *= 0.82 + 0.28 * fineMagma;
        } else if (r < 0.980) {
          // Upper Mantle & Asthenosphere (5,700 - 6,260 km): fiery magma layer beneath crust
          float f = (r - 0.895) / (0.980 - 0.895);
          vec3 transZone = vec3(0.86, 0.26, 0.04);
          vec3 astheno = vec3(0.52, 0.11, 0.03);
          col = mix(transZone, astheno, smoothstep(0.15, 0.95, f));
          col += vec3(0.35, 0.12, 0.01) * smoothstep(0.52, 0.80, fineMagma);
        } else {
          // Lithosphere & Rocky Crust rim (dark basalt / granite band directly beneath surface)
          float f = (r - 0.980) / 0.021;
          vec3 lowerCrust = vec3(0.24, 0.13, 0.09);
          vec3 upperCrust = vec3(0.16, 0.14, 0.13);
          col = mix(lowerCrust, upperCrust, f) * (0.75 + 0.35 * fineMagma);
        }

        // Crisp subtle discontinuity boundary rings (Outer Core / Lower Mantle / Upper Mantle / Crust)
        float cmbLine = exp(-pow((r - 0.546) / 0.0045, 2.0));
        float m660Line = exp(-pow((r - 0.895) / 0.0038, 2.0));
        float mohoLine = exp(-pow((r - 0.980) / 0.0030, 2.0));
        col += vec3(0.36, 0.20, 0.04) * cmbLine;
        col += vec3(0.16, 0.07, 0.02) * m660Line;
        col = mix(col, vec3(0.06, 0.04, 0.03), mohoLine * 0.55);

        // Self-luminous core stays hot even on night side; outer mantle/crust gets subtle 3D wall shading
        float selfGlow = smoothstep(0.95, 0.25, r);
        float shade = mix(sunWrap, 1.0, selfGlow * 0.65) * cornerAo;
        col *= shade;

        gl_FragColor = vec4(col, 1.0);
        #include <logdepthbuf_fragment>
      }
    `,
    side: THREE.DoubleSide,
  });
}

function createInnerCoreMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFlowTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vNormalLocal;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vNormalLocal = normalize(normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float uFlowTime;
      varying vec3 vNormalLocal;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      ${NOISE_GLSL}

      void main() {
        float ca = cos(uFlowTime * 0.28);
        float sa = sin(uFlowTime * 0.28);
        vec3 p = vec3(
          vNormalLocal.x * ca - vNormalLocal.z * sa,
          vNormalLocal.y,
          vNormalLocal.x * sa + vNormalLocal.z * ca
        );
        float crystal = fbm3(p * 6.5);
        float ndv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 2.2);

        vec3 coreWhite = vec3(1.0, 0.99, 0.90);
        vec3 coreGold = vec3(1.0, 0.84, 0.36);
        vec3 col = mix(coreGold, coreWhite, 0.45 + 0.45 * ndv);
        col *= 0.92 + 0.16 * crystal;
        col += vec3(0.45, 0.24, 0.02) * fresnel;

        gl_FragColor = vec4(col, 1.0);
        #include <logdepthbuf_fragment>
      }
    `,
  });
}

interface CutawayCalloutSpec {
  id: string;
  label: string;
  sub: string;
  /** Local unit-sphere position inside the cutaway */
  localPos: THREE.Vector3;
}

const CUTAWAY_CALLOUTS: readonly CutawayCalloutSpec[] = [
  { id: 'inner-core', label: 'Inner Core', sub: '1,220 km · Solid Fe-Ni', localPos: new THREE.Vector3(0.14, 0.14, 0.14) },
  { id: 'outer-core', label: 'Outer Core', sub: '2,260 km · Liquid Fe-Ni', localPos: new THREE.Vector3(0.37, 0.01, 0.22) },
  { id: 'lower-mantle', label: 'Lower Mantle', sub: '2,230 km · Silicate', localPos: new THREE.Vector3(0.62, 0.46, 0.01) },
  { id: 'upper-mantle', label: 'Upper Mantle', sub: '660 km · Magma', localPos: new THREE.Vector3(0.01, 0.72, 0.61) },
  { id: 'crust', label: 'Crust', sub: '~35 km · Lithosphere', localPos: new THREE.Vector3(0.01, 0.86, 0.51) },
];

export class EarthInteriorCutawayController {
  private readonly earthMesh: THREE.Mesh | null;
  private readonly earthRadius: number;
  private readonly cutawayGroup: THREE.Group;
  private readonly wallMat: THREE.ShaderMaterial;
  private readonly coreMat: THREE.ShaderMaterial;
  private readonly calloutOverlay: HTMLDivElement;
  private readonly calloutEls: HTMLDivElement[] = [];

  private simFlowTime = 0;
  private lastSimMs: number | null = null;

  private readonly tmpWorldPos = new THREE.Vector3();
  private readonly tmpEarthPos = new THREE.Vector3();
  private readonly tmpSunPos = new THREE.Vector3();
  private readonly tmpInvQuat = new THREE.Quaternion();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();
  private readonly tmpCamLocal = new THREE.Vector3();

  constructor(planets: PlanetWrapper[]) {
    const earth = planets.find((p) => p.data.name === 'Earth');
    this.earthMesh = earth?.mesh ?? null;
    this.earthRadius = earth?.data.radius ?? 1.0;

    this.cutawayGroup = new THREE.Group();
    this.cutawayGroup.name = 'EarthInteriorCutawayGroup';
    this.cutawayGroup.visible = false;
    // Scale entire normalized-unit (0..1) interior geometry cleanly to earthRadius
    this.cutawayGroup.scale.setScalar(this.earthRadius);

    this.wallMat = createCutawayWallMaterial();
    this.coreMat = createInnerCoreMaterial();

    // Build 3 orthogonal quarter-disc cross-section walls for the removed octant (x >= 0, y >= 0, z >= 0)
    const wallGeoXY = new THREE.RingGeometry(0.188, 1.0005, 64, 1, 0, Math.PI / 2);
    // 1. Prime Meridian Wall (z = 0, x >= 0, y >= 0)
    const wallZ0 = new THREE.Mesh(wallGeoXY, this.wallMat);
    wallZ0.frustumCulled = false;
    this.cutawayGroup.add(wallZ0);

    // 2. 90°W Meridian Wall (x = 0, y >= 0, z >= 0) -> rotate XY quadrant by -90° around Y!
    const wallGeoYZ = wallGeoXY.clone();
    wallGeoYZ.rotateY(-Math.PI / 2);
    const wallX0 = new THREE.Mesh(wallGeoYZ, this.wallMat);
    wallX0.frustumCulled = false;
    this.cutawayGroup.add(wallX0);

    // 3. Equatorial Floor (y = 0, x >= 0, z >= 0) -> rotate XY quadrant by +90° around X!
    const wallGeoXZ = wallGeoXY.clone();
    wallGeoXZ.rotateX(Math.PI / 2);
    const wallY0 = new THREE.Mesh(wallGeoXZ, this.wallMat);
    wallY0.frustumCulled = false;
    this.cutawayGroup.add(wallY0);

    // 4. Protruding 3D Solid Inner Core sphere right at Earth's center (r = 0.194)
    const innerCoreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.194, 48, 36), this.coreMat);
    innerCoreMesh.frustumCulled = false;
    this.cutawayGroup.add(innerCoreMesh);

    if (this.earthMesh) {
      this.earthMesh.add(this.cutawayGroup);
    }

    // Museum-style depth-layer callout overlay (shown only when cutaway is active & facing camera)
    this.calloutOverlay = document.createElement('div');
    this.calloutOverlay.className = 'earth-cutaway-overlay';
    document.body.appendChild(this.calloutOverlay);

    for (const c of CUTAWAY_CALLOUTS) {
      const el = document.createElement('div');
      el.className = 'earth-cutaway-label';
      el.style.display = 'none';
      el.innerHTML = `<span class="earth-cutaway-dot"></span><span class="earth-cutaway-title">${c.label}</span><span class="earth-cutaway-sub">${c.sub}</span>`;
      this.calloutOverlay.appendChild(el);
      this.calloutEls.push(el);
    }
  }

  private hideCallouts(): void {
    for (let i = 0; i < this.calloutEls.length; i++) {
      if (this.calloutEls[i].style.display !== 'none') {
        this.calloutEls[i].style.display = 'none';
      }
    }
  }

  public update(camera: THREE.Camera, sun: THREE.Mesh, date: Date): void {
    const active = config.earthCutaway && Boolean(this.earthMesh?.visible);
    this.cutawayGroup.visible = active;

    if (!active || !this.earthMesh) {
      this.hideCallouts();
      this.lastSimMs = date.getTime();
      return;
    }

    // Strictly simulation-time-synced magma & outer-core convection:
    // Frozen (0 delta) when simulation is paused, gentle at 1x, smoothly compressed at extreme warp, reversible!
    const nowMs = date.getTime();
    if (this.lastSimMs !== null && !config.stop) {
      const dtSimSec = (nowMs - this.lastSimMs) * 0.001;
      if (Math.abs(dtSimSec) > 1e-6) {
        const sign = dtSimSec >= 0 ? 1 : -1;
        // At 1x real-time (dt ~ 0.016s): linear gentle motion (~0.08/s); at high time warp: graceful cap
        const absDt = Math.abs(dtSimSec);
        const scaled = absDt < 0.5 ? absDt * 0.14 : (0.5 + Math.log1p(absDt - 0.5) * 0.32) * 0.14;
        this.simFlowTime += sign * Math.min(scaled, 0.25);
      }
    }
    this.lastSimMs = nowMs;
    this.wallMat.uniforms.uFlowTime.value = this.simFlowTime;
    this.coreMat.uniforms.uFlowTime.value = this.simFlowTime;

    // Update Sun direction in Earth's local frame for realistic 3D shading across the 3 walls
    this.earthMesh.updateWorldMatrix(true, false);
    this.earthMesh.getWorldPosition(this.tmpEarthPos);
    this.earthMesh.getWorldQuaternion(this.tmpQuat);
    this.tmpInvQuat.copy(this.tmpQuat).invert();
    sun.getWorldPosition(this.tmpSunPos);
    this.wallMat.uniforms.uSunDirLocal.value
      .copy(this.tmpSunPos)
      .sub(this.tmpEarthPos)
      .applyQuaternion(this.tmpInvQuat)
      .normalize();

    // Project clean layer callouts ONLY when camera is near Earth and facing the open octant (+X, +Y, +Z)
    this.tmpScale.setFromMatrixScale(this.earthMesh.matrixWorld);
    const visualRadius = this.earthRadius * Math.max(this.tmpScale.x, 1e-12);
    const camDist = camera.position.distanceTo(this.tmpEarthPos);
    const distInRadii = camDist / Math.max(visualRadius, 1e-12);

    this.tmpCamLocal
      .copy(camera.position)
      .sub(this.tmpEarthPos)
      .applyQuaternion(this.tmpInvQuat)
      .normalize();
    // Show callouts when viewing from the front side of the cut octant (dot with (1,1,1)/sqrt(3) > 0.12)
    const octantFacing = (this.tmpCamLocal.x + this.tmpCamLocal.y + this.tmpCamLocal.z) * 0.57735;

    if (
      !isSurfaceLabelsVisibleForBody('Earth') ||
      distInRadii > 5.5 ||
      distInRadii < 1.15 ||
      octantFacing < 0.08 ||
      document.body.classList.contains('cinema-mode')
    ) {
      this.hideCallouts();
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const alpha =
      Math.max(0, Math.min(1, (5.5 - distInRadii) / 1.2)) *
      Math.max(0, Math.min(1, (octantFacing - 0.08) / 0.25));

    for (let i = 0; i < CUTAWAY_CALLOUTS.length; i++) {
      const c = CUTAWAY_CALLOUTS[i];
      const el = this.calloutEls[i];
      this.tmpWorldPos
        .copy(c.localPos)
        .multiplyScalar(visualRadius)
        .applyQuaternion(this.tmpQuat)
        .add(this.tmpEarthPos);

      this.tmpProj.copy(this.tmpWorldPos).project(camera);
      if (this.tmpProj.z < -1 || this.tmpProj.z > 1) {
        el.style.display = 'none';
        continue;
      }
      const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
      if (sx < 40 || sx > w - 40 || sy < 40 || sy > h - 70) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = 'inline-flex';
      el.style.opacity = alpha.toFixed(2);
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
    }
  }
}
