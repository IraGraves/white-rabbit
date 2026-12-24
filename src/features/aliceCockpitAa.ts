import * as THREE from 'three';
import { MeshBasicNodeMaterial, QuadMesh, RenderTarget } from 'three/webgpu';
import { texture, vec4 } from 'three/tsl';
import type { AppRenderer } from '../core/rendererTypes';

export const cockpitAaModes = ['baseline', 'msaa4', 'supersample_1_5x', 'filtered_materials'] as const;
export type CockpitAaMode = typeof cockpitAaModes[number];

/** Resolve only the transparent cockpit layer, into the current HDR target or canvas. */
export class CockpitResolve {
  private readonly target: RenderTarget;
  private readonly material = new MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false });
  private readonly quad = new QuadMesh(this.material);
  private readonly size = new THREE.Vector2();
  private readonly clearColor = new THREE.Color();

  constructor(private readonly mode: 'msaa4' | 'supersample_1_5x') {
    this.target = new RenderTarget(1, 1, {
      type: THREE.HalfFloatType, samples: mode === 'msaa4' ? 4 : 0,
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    });
    // Transparent black accumulates premultiplied coverage. Restore straight RGB
    // before output conversion and normal alpha blending to avoid dark fringes.
    const rgba = texture(this.target.texture);
    this.material.colorNode = vec4(rgba.rgb.div(rgba.a.max(0.00001)), rgba.a);
  }

  render(renderer: AppRenderer, scene: THREE.Scene, camera: THREE.Camera): void {
    const dst = renderer.getRenderTarget();
    const scale = this.mode === 'msaa4' ? 1 : 1.5;
    if (dst) this.size.set(dst.width, dst.height);
    else renderer.getDrawingBufferSize(this.size);
    this.target.setSize(Math.ceil(this.size.x * scale), Math.ceil(this.size.y * scale));
    renderer.getClearColor(this.clearColor);
    const alpha = renderer.getClearAlpha();
    try {
      renderer.setRenderTarget(this.target);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(scene, camera);
    } finally {
      renderer.setRenderTarget(dst);
      renderer.setClearColor(this.clearColor, alpha);
    }
    this.quad.render(renderer);
  }

  dispose(): void {
    this.material.dispose();
    this.target.dispose();
  }
}
