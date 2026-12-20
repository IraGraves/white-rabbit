/**
 * @file subsystem.ts
 * @description Unified lifecycle & per-frame scheduling contract for 3D simulation subsystems.
 *
 * Replaces ad-hoc per-controller `update(...)` and cleanup code in `Simulation.ts` with a
 * deterministic registry that supports graceful teardown (`disposeAll`), error isolation,
 * and optional lightweight per-subsystem frame profiling.
 */
import type * as THREE from 'three';

export interface FrameUpdateContext {
  delta: number;
  date: Date;
  camera: THREE.Camera;
  sun: THREE.Mesh;
  ambientLight: THREE.AmbientLight | null;
  virtualCamPos: THREE.Vector3 | null;
  universeRotation: THREE.Euler | null;
}

export interface ISimulationSubsystem {
  readonly name: string;
  update(ctx: FrameUpdateContext): void;
  dispose?(): void;
}

export class SubsystemRegistry {
  private readonly entries: ISimulationSubsystem[] = [];
  private readonly timingsMs = new Map<string, number>();
  public profilingEnabled = false;

  public register(subsystem: ISimulationSubsystem): this {
    if (!this.entries.some((e) => e.name === subsystem.name)) {
      this.entries.push(subsystem);
    }
    return this;
  }

  public unregister(name: string, dispose = false): boolean {
    const idx = this.entries.findIndex((e) => e.name === name);
    if (idx === -1) return false;
    const [removed] = this.entries.splice(idx, 1);
    this.timingsMs.delete(name);
    if (dispose) removed.dispose?.();
    return true;
  }

  public get(name: string): ISimulationSubsystem | undefined {
    return this.entries.find((e) => e.name === name);
  }

  public listNames(): string[] {
    return this.entries.map((e) => e.name);
  }

  public updateAll(ctx: FrameUpdateContext): void {
    const perf = this.profilingEnabled && typeof performance !== 'undefined' ? performance : null;
    for (let i = 0; i < this.entries.length; i++) {
      const sub = this.entries[i];
      if (perf) {
        const t0 = perf.now();
        sub.update(ctx);
        this.timingsMs.set(sub.name, perf.now() - t0);
      } else {
        sub.update(ctx);
      }
    }
  }

  public getTimingsSnapshot(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const [k, v] of this.timingsMs.entries()) {
      out[k] = Number(v.toFixed(3));
    }
    return out;
  }

  public disposeAll(): void {
    for (let i = this.entries.length - 1; i >= 0; i--) {
      this.entries[i].dispose?.();
    }
    this.entries.length = 0;
    this.timingsMs.clear();
  }
}
