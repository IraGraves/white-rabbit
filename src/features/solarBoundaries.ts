/**
 * @file solarBoundaries.ts
 * @description 3D Outer Solar System Boundaries bridging Pluto/Sedna into Interstellar Space:
 *  - Heliosphere / Heliopause (~120 AU nose facing the local interstellar wind, ~90 AU Termination
 *    Shock inner shell, and ~320 AU elongated heliotail — exact zone crossed by Voyager 1 & 2!)
 *  - Oort Cloud (~2,000–100,000 AU: 6,000 icy primordial planetesimals forming the inner Hills
 *    donut + outer spherical Oort Cloud shell reaching halfway to Alpha Centauri!)
 *
 * Lazy-built on first toggle (0 GPU/CPU overhead when disabled).
 */
import * as THREE from 'three';
import { AU_TO_SCENE, config } from '../config';

const HELIO_VERT = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vAlongTail;
  void main() {
    vNormalView = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    // position.x ranges roughly from -320 AU (tail) to +120 AU (bow nose)
    vAlongTail = clamp((position.x + 16000.0) / 22000.0, 0.0, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`;

const HELIO_FRAG = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform vec3 uNoseColor;
  uniform vec3 uTailColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vAlongTail;
  void main() {
    #include <logdepthbuf_fragment>
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float rim = pow(1.0 - ndotv, 2.2);
    float shimmer = 0.85 + 0.15 * sin(vAlongTail * 18.0 - uTime * 1.4);
    float tailFade = smoothstep(0.0, 0.35, vAlongTail);
    vec3 col = mix(uTailColor, uNoseColor, smoothstep(0.25, 0.85, vAlongTail));
    float a = (rim * 0.85 + 0.06) * tailFade * shimmer * uOpacity;
    if (a < 0.006) discard;
    gl_FragColor = vec4(col, a);
  }
`;

export class SolarBoundariesController {
  private readonly root: THREE.Group;
  private heliosphereGroup: THREE.Group | null = null;
  private helioMats: THREE.ShaderMaterial[] = [];
  private oortPoints: THREE.Points | null = null;
  private elapsed = 0;

  constructor(universeGroup: THREE.Group) {
    this.root = new THREE.Group();
    this.root.name = 'SolarBoundariesGroup';
    universeGroup.add(this.root);
    this.syncVisibility();
  }

  public setHeliosphereVisible(visible: boolean): void {
    config.showHeliosphere = visible;
    this.syncVisibility();
  }

  public setOortCloudVisible(visible: boolean): void {
    config.showOortCloud = visible;
    this.syncVisibility();
  }

  public syncVisibility(): void {
    if (config.showHeliosphere && !this.heliosphereGroup) {
      this.buildHeliosphere();
    }
    if (config.showOortCloud && !this.oortPoints) {
      this.buildOortCloud();
    }
    if (this.heliosphereGroup) this.heliosphereGroup.visible = config.showHeliosphere;
    if (this.oortPoints) this.oortPoints.visible = config.showOortCloud;
    this.root.visible = config.showHeliosphere || config.showOortCloud;
  }

  private buildHeliosphere(): void {
    const grp = new THREE.Group();
    grp.name = 'HeliosphereGroup';

    // Align bow nose toward local interstellar wind apex (~255° ecliptic lon, +5° lat -> Voyager 1/2 nose)
    grp.rotation.order = 'YXZ';
    grp.rotation.y = THREE.MathUtils.degToRad(-255);
    grp.rotation.z = THREE.MathUtils.degToRad(5.2);

    // 1. Outer Heliopause (~120 AU nose, ~320 AU elongated cometary heliotail)
    const hpGeo = new THREE.SphereGeometry(120 * AU_TO_SCENE, 48, 36);
    const hpPos = hpGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < hpPos.count; i++) {
      let x = hpPos.getX(i);
      let y = hpPos.getY(i);
      let z = hpPos.getZ(i);
      if (x < 0) {
        // Stretch smoothly into the interstellar heliotail (~2.7x nose radius)
        const t = Math.abs(x) / (120 * AU_TO_SCENE);
        x *= 1.0 + 1.65 * Math.pow(t, 0.85);
        const flare = 1.0 + 0.16 * Math.sin(t * Math.PI * 0.7);
        y *= flare;
        z *= flare;
      } else {
        // Slight compression at the bow shock nose
        x *= 0.96;
      }
      hpPos.setXYZ(i, x, y, z);
    }
    hpGeo.computeVertexNormals();

    const hpMat = new THREE.ShaderMaterial({
      vertexShader: HELIO_VERT,
      fragmentShader: HELIO_FRAG,
      uniforms: {
        uNoseColor: { value: new THREE.Color(0x4ee8ff) },
        uTailColor: { value: new THREE.Color(0x3a62e8) },
        uOpacity: { value: 0.42 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const hpMesh = new THREE.Mesh(hpGeo, hpMat);
    hpMesh.frustumCulled = false;
    grp.add(hpMesh);
    this.helioMats.push(hpMat);

    // 2. Inner Termination Shock (~90 AU where solar wind slows to subsonic speed)
    const tsGeo = new THREE.SphereGeometry(90 * AU_TO_SCENE, 36, 24);
    const tsMat = new THREE.ShaderMaterial({
      vertexShader: HELIO_VERT,
      fragmentShader: HELIO_FRAG,
      uniforms: {
        uNoseColor: { value: new THREE.Color(0xffb858) },
        uTailColor: { value: new THREE.Color(0xff6a3c) },
        uOpacity: { value: 0.22 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const tsMesh = new THREE.Mesh(tsGeo, tsMat);
    tsMesh.frustumCulled = false;
    grp.add(tsMesh);
    this.helioMats.push(tsMat);

    // 3. Subtle ecliptic reference ring at 120 AU Heliopause
    const ringPts: THREE.Vector3[] = [];
    for (let s = 0; s <= 96; s++) {
      const a = (s / 96) * Math.PI * 2;
      const rx = Math.cos(a) * 120 * AU_TO_SCENE;
      const rz = Math.sin(a) * 120 * AU_TO_SCENE;
      ringPts.push(new THREE.Vector3(rx < 0 ? rx * 2.1 : rx * 0.96, 0, rz));
    }
    const ringLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({
        color: 0x62f0ff,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    ringLine.frustumCulled = false;
    grp.add(ringLine);

    this.heliosphereGroup = grp;
    this.root.add(grp);
  }

  private buildOortCloud(): void {
    const count = 6000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    let seed = 987654321;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const isInnerHills = i < count * 0.32;
      let rAu: number;
      let theta: number;
      let phi: number;

      if (isInnerHills) {
        // Inner Hills Cloud (2,000 – 20,000 AU, gently flattened torus near ecliptic)
        rAu = 2000 * Math.pow(10, rand());
        phi = rand() * Math.PI * 2;
        const lat = (rand() - 0.5) * Math.PI * 0.42;
        theta = Math.PI * 0.5 - lat;
      } else {
        // Outer spherical Oort Cloud (18,000 – 100,000 AU, isotropic primordial cometary halo)
        rAu = 18000 + Math.pow(rand(), 0.72) * 82000;
        phi = rand() * Math.PI * 2;
        theta = Math.acos(2 * rand() - 1);
      }

      const rScene = rAu * AU_TO_SCENE;
      const sinT = Math.sin(theta);
      pos[i * 3] = rScene * sinT * Math.cos(phi);
      pos[i * 3 + 1] = rScene * Math.cos(theta);
      pos[i * 3 + 2] = rScene * sinT * Math.sin(phi);

      const iceTint = rand();
      col[i * 3] = isInnerHills ? 0.62 + iceTint * 0.25 : 0.45 + iceTint * 0.3;
      col[i * 3 + 1] = isInnerHills ? 0.84 + iceTint * 0.14 : 0.72 + iceTint * 0.22;
      col[i * 3 + 2] = 1.0;
      sizes[i] = isInnerHills ? 2.4 + rand() * 1.4 : 1.9 + rand() * 1.3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec3 color;
        attribute float aSize;
        varying vec3 vColor;
        void main() {
          vColor = color;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize;
          #include <logdepthbuf_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <logdepthbuf_pars_fragment>
        varying vec3 vColor;
        void main() {
          #include <logdepthbuf_fragment>
          vec2 p = gl_PointCoord - vec2(0.5);
          float r = length(p) * 2.0;
          if (r > 1.0) discard;
          float a = exp(-r * r * 4.5) * 0.58;
          gl_FragColor = vec4(vColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.oortPoints = new THREE.Points(geo, mat);
    this.oortPoints.name = 'OortCloudPoints';
    this.oortPoints.frustumCulled = false;
    this.root.add(this.oortPoints);
  }

  public update(deltaSec: number): void {
    if (!this.root.visible) return;
    this.elapsed += Math.min(deltaSec, 0.1);
    for (const mat of this.helioMats) {
      mat.uniforms.uTime.value = this.elapsed;
    }
  }
}
