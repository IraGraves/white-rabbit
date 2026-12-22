/**
 * @file solarBoundaries.ts
 * @description 3D Outer Solar System Boundaries (WebGPU + TSL):
 *  - Heliosphere / Heliopause (~120 AU nose, ~90 AU Termination Shock, ~320 AU heliotail)
 *  - Oort Cloud (~2,000–100,000 AU: 6,000 icy primordial planetesimals via instanced TSL PointsNodeMaterial)
 */
import * as THREE from 'three';
import { MeshBasicNodeMaterial, PointsNodeMaterial } from 'three/webgpu';
import {
  abs,
  clamp,
  dot,
  exp,
  float,
  Fn,
  If,
  instancedBufferAttribute,
  length,
  mix,
  normalView,
  normalize,
  positionLocal,
  positionViewDirection,
  pow,
  sin,
  smoothstep,
  uniform,
  uv,
  vec4,
  Discard,
} from 'three/tsl';
import { AU_TO_SCENE, config } from '../config';
import { createInstancedPointsSprite, makeInstancedAttr } from '../materials/tsl/billboardPoints';

interface HelioNodeMat extends MeshBasicNodeMaterial {
  uniforms: { uTime: { value: number } };
}

function createHelioMaterial(noseHex: number, tailHex: number, opacity: number): HelioNodeMat {
  const uNoseColor = uniform(new THREE.Color(noseHex));
  const uTailColor = uniform(new THREE.Color(tailHex));
  const uOpacity = uniform(opacity);
  const uTime = uniform(0.0);

  const mat = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  }) as HelioNodeMat;

  mat.colorNode = Fn(() => {
    const alongTail = clamp(positionLocal.x.add(16000.0).div(22000.0), 0.0, 1.0);
    const ndotv = abs(dot(normalize(normalView), normalize(positionViewDirection)));
    const rim = pow(float(1.0).sub(ndotv), 2.2);
    const shimmer = float(0.85).add(sin(alongTail.mul(18.0).sub(uTime.mul(1.4))).mul(0.15));
    const tailFade = smoothstep(0.0, 0.35, alongTail);
    const col = mix(uTailColor, uNoseColor, smoothstep(0.25, 0.85, alongTail));
    const a = rim.mul(0.85).add(0.06).mul(tailFade).mul(shimmer).mul(uOpacity);
    If(a.lessThan(0.006), () => {
      Discard();
    });
    return vec4(col, a);
  })();

  mat.uniforms = {
    uTime: uTime as unknown as { value: number },
  };
  return mat;
}

export class SolarBoundariesController {
  private readonly root: THREE.Group;
  private heliosphereGroup: THREE.Group | null = null;
  private helioMats: HelioNodeMat[] = [];
  private oortPoints: THREE.Sprite | null = null;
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

    grp.rotation.order = 'YXZ';
    grp.rotation.y = THREE.MathUtils.degToRad(-255);
    grp.rotation.z = THREE.MathUtils.degToRad(5.2);

    const hpGeo = new THREE.SphereGeometry(120 * AU_TO_SCENE, 48, 36);
    const hpPos = hpGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < hpPos.count; i++) {
      let x = hpPos.getX(i);
      let y = hpPos.getY(i);
      let z = hpPos.getZ(i);
      if (x < 0) {
        const t = Math.abs(x) / (120 * AU_TO_SCENE);
        x *= 1.0 + 1.65 * Math.pow(t, 0.85);
        const flare = 1.0 + 0.16 * Math.sin(t * Math.PI * 0.7);
        y *= flare;
        z *= flare;
      } else {
        x *= 0.96;
      }
      hpPos.setXYZ(i, x, y, z);
    }
    hpGeo.computeVertexNormals();

    const hpMat = createHelioMaterial(0x4ee8ff, 0x3a62e8, 0.42);
    const hpMesh = new THREE.Mesh(hpGeo, hpMat);
    hpMesh.frustumCulled = false;
    grp.add(hpMesh);
    this.helioMats.push(hpMat);

    const tsGeo = new THREE.SphereGeometry(90 * AU_TO_SCENE, 36, 24);
    const tsMat = createHelioMaterial(0xffb858, 0xff6a3c, 0.22);
    const tsMesh = new THREE.Mesh(tsGeo, tsMat);
    tsMesh.frustumCulled = false;
    grp.add(tsMesh);
    this.helioMats.push(tsMat);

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
        rAu = 2000 * Math.pow(10, rand());
        phi = rand() * Math.PI * 2;
        const lat = (rand() - 0.5) * Math.PI * 0.42;
        theta = Math.PI * 0.5 - lat;
      } else {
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

    const posAttr = makeInstancedAttr(pos, 3);
    const colAttr = makeInstancedAttr(col, 3);
    const sizeAttr = makeInstancedAttr(sizes, 1);
    const colNode = instancedBufferAttribute<'vec3'>(colAttr);

    const mat = new PointsNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: false,
    });
    mat.positionNode = instancedBufferAttribute<'vec3'>(posAttr);
    mat.sizeNode = instancedBufferAttribute<'float'>(sizeAttr);
    mat.colorNode = Fn(() => {
      const r = length(uv().sub(0.5)).mul(2.0);
      If(r.greaterThan(1.0), () => {
        Discard();
      });
      const a = exp(r.mul(r).mul(-4.5)).mul(0.58);
      return vec4(colNode, a);
    })();

    this.oortPoints = createInstancedPointsSprite(mat, count, 'OortCloudPoints');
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
