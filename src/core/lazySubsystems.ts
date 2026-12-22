/**
 * @file lazySubsystems.ts
 * @description Centralized on-demand loader & lifecycle hub for optional heavy 3D subsystems
 * (`StellariumSkyController`, `AliceCockpitController`, `FarahEasterEggController`, `VRModeController`).
 *
 * Keeps `Simulation.init()` lean, guarantees zero boot bundle cost for optional features,
 * deduplicates concurrent loads, registers loaded instances into `SubsystemRegistry`,
 * and exposes clean programmatic `ensure*()` handles for UI events, Tours, and MCP/QA automation.
 */
import type * as THREE from 'three';
import type { OriginAwareArcballControls } from '../controls/OriginAwareArcballControls';
import type { AliceCockpitController } from '../features/aliceCockpit';
import type { FarahEasterEggController } from '../features/farahEasterEgg';
import type { StellariumSkyController } from '../features/stellariumSky';
import type { VRModeController } from '../features/vrMode';
import type { CompositionManager } from '../managers/CompositionManager';
import type { PlanetWrapper } from '../types';
import { Logger } from '../utils/logger';
import { appEvents } from './eventBus';
import type { SubsystemRegistry } from './subsystem';
import type { AppRenderer } from './rendererTypes';

export interface LazySubsystemHubDeps {
  renderer: AppRenderer;
  scene: THREE.Scene;
  composition: CompositionManager;
  camera: THREE.PerspectiveCamera;
  controls: OriginAwareArcballControls;
  planets: PlanetWrapper[];
  sun: THREE.Mesh;
  starsRef: { value: THREE.Group | null };
  subsystems: SubsystemRegistry;
  getHideableSkyGroups: () => Array<THREE.Object3D | null | undefined>;
  onSceneSync: () => void;
}

function isEditableEventTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA' ||
    el.tagName === 'SELECT' ||
    Boolean(el.isContentEditable)
  );
}

function isFarahHash(hash: string): boolean {
  const clean = hash.trim().toLowerCase();
  return clean === '#farah' || clean.startsWith('#farah&') || clean.startsWith('#farah/');
}

export class LazySubsystemHub {
  private readonly deps: LazySubsystemHubDeps;
  private readonly cleanups: Array<() => void> = [];

  public aliceCockpit: AliceCockpitController | null = null;
  public farahEasterEgg: FarahEasterEggController | null = null;
  public stellariumSky: StellariumSkyController | null = null;
  public vrMode: VRModeController | null = null;

  private aliceLoading: Promise<AliceCockpitController | null> | null = null;
  private farahLoading: Promise<FarahEasterEggController | null> | null = null;
  private stellariumLoading: Promise<StellariumSkyController | null> | null = null;
  private vrLoading: Promise<VRModeController | null> | null = null;

  private farahKeyBuf = '';
  private farahLastKey = 0;

  private readonly onAliceBootstrapKey: (e: KeyboardEvent) => void;
  private readonly onFarahBootstrapKey: (e: KeyboardEvent) => void;
  private readonly onFarahBootstrapHash: () => void;

  constructor(deps: LazySubsystemHubDeps) {
    this.deps = deps;

    this.onAliceBootstrapKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.repeat || isEditableEventTarget(e.target)) return;
      if (e.code === 'KeyK') {
        e.preventDefault();
        void this.ensureAliceCockpit().then((ctrl) => ctrl?.toggleCockpit());
      } else if (e.code === 'KeyL') {
        e.preventDefault();
        void this.ensureAliceCockpit().then((ctrl) => ctrl?.toggleHeadlamp());
      }
    };

    this.onFarahBootstrapKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      if (isEditableEventTarget(e.target)) return;
      const ch = e.key.toLowerCase();
      if (ch < 'a' || ch > 'z') {
        this.farahKeyBuf = '';
        return;
      }
      const now = performance.now();
      if (now - this.farahLastKey > 3000) this.farahKeyBuf = '';
      this.farahLastKey = now;
      this.farahKeyBuf = (this.farahKeyBuf + ch).slice(-5);
      if (this.farahKeyBuf === 'farah') {
        this.farahKeyBuf = '';
        void this.ensureFarahEasterEgg(true);
      }
    };

    this.onFarahBootstrapHash = () => {
      if (typeof window !== 'undefined' && isFarahHash(window.location.hash)) {
        void this.ensureFarahEasterEgg(true);
      }
    };

    this.attachTriggers();
  }

  private attachTriggers(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.onAliceBootstrapKey);
      window.addEventListener('keydown', this.onFarahBootstrapKey);
      window.addEventListener('hashchange', this.onFarahBootstrapHash);
      this.cleanups.push(() => {
        window.removeEventListener('keydown', this.onAliceBootstrapKey);
        window.removeEventListener('keydown', this.onFarahBootstrapKey);
        window.removeEventListener('hashchange', this.onFarahBootstrapHash);
      });
      if (isFarahHash(window.location.hash)) {
        void this.ensureFarahEasterEgg(false);
      }
    }

    this.cleanups.push(
      appEvents.on('whiterabbit:toggle-cockpit', () => {
        void this.ensureAliceCockpit().then((ctrl) => ctrl?.toggleCockpit());
      }),
      appEvents.on('whiterabbit:toggle-headlamp', () => {
        void this.ensureAliceCockpit().then((ctrl) => ctrl?.toggleHeadlamp());
      }),
      appEvents.on('whiterabbit:enter-sky-view', (detail) => {
        if (!detail?.bodyName) return;
        void this.ensureStellariumSky().then((ctrl) => ctrl?.enterForBody(detail.bodyName));
      }),
      appEvents.on('whiterabbit:camera-mode-changed', (detail) => {
        if (detail?.mode === 'surface') {
          void this.ensureStellariumSky();
        }
      }),
      appEvents.on('toggle-vr-mode', () => {
        void this.ensureVRMode().then((ctrl) => ctrl?.toggleVR());
      })
    );
  }

  public ensureAliceCockpit(): Promise<AliceCockpitController | null> {
    if (this.aliceCockpit) return Promise.resolve(this.aliceCockpit);
    if (this.aliceLoading) return this.aliceLoading;
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onAliceBootstrapKey);
    }
    this.aliceLoading = import('../features/aliceCockpit')
      .then(({ AliceCockpitController: Ctor }) => {
        this.aliceCockpit = new Ctor(this.deps.camera, this.deps.controls, this.deps.scene);
        this.deps.subsystems.register({
          name: 'aliceCockpit',
          update: () => this.aliceCockpit?.update(),
        });
        return this.aliceCockpit;
      })
      .catch((err) => {
        Logger.error('Failed to lazy-load AliceCockpitController:', err);
        this.aliceLoading = null;
        return null;
      });
    return this.aliceLoading;
  }

  public ensureFarahEasterEgg(triggerNow = false): Promise<FarahEasterEggController | null> {
    if (this.farahEasterEgg) {
      if (triggerNow) this.farahEasterEgg.trigger();
      return Promise.resolve(this.farahEasterEgg);
    }
    if (this.farahLoading) return this.farahLoading;
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onFarahBootstrapKey);
      window.removeEventListener('hashchange', this.onFarahBootstrapHash);
    }
    this.farahLoading = import('../features/farahEasterEgg')
      .then(({ FarahEasterEggController: Ctor }) => {
        this.farahEasterEgg = new Ctor(this.deps.composition.foregroundScene, this.deps.camera);
        this.deps.subsystems.register({
          name: 'farahEasterEgg',
          update: (ctx) => this.farahEasterEgg?.update(ctx.delta),
        });
        const hashAlready = typeof window !== 'undefined' && isFarahHash(window.location.hash);
        if (triggerNow && !hashAlready) {
          this.farahEasterEgg.trigger();
        }
        return this.farahEasterEgg;
      })
      .catch((err) => {
        Logger.error('Failed to lazy-load FarahEasterEggController:', err);
        this.farahLoading = null;
        return null;
      });
    return this.farahLoading;
  }

  public ensureStellariumSky(): Promise<StellariumSkyController | null> {
    if (this.stellariumSky) return Promise.resolve(this.stellariumSky);
    if (this.stellariumLoading) return this.stellariumLoading;
    this.stellariumLoading = import('../features/stellariumSky')
      .then(({ StellariumSkyController: Ctor }) => {
        this.stellariumSky = new Ctor({
          worldScene: this.deps.composition.worldScene,
          camera: this.deps.camera,
          controls: this.deps.controls,
          planets: this.deps.planets,
          sun: this.deps.sun,
          starsRef: this.deps.starsRef,
          getHideableSkyGroups: this.deps.getHideableSkyGroups,
          onSceneSync: this.deps.onSceneSync,
        });
        this.deps.subsystems.register({
          name: 'stellariumSky',
          update: (ctx) => this.stellariumSky?.update(ctx.delta),
        });
        return this.stellariumSky;
      })
      .catch((err) => {
        Logger.error('Failed to lazy-load StellariumSkyController:', err);
        this.stellariumLoading = null;
        return null;
      });
    return this.stellariumLoading;
  }

  public ensureVRMode(): Promise<VRModeController | null> {
    if (this.vrMode) return Promise.resolve(this.vrMode);
    if (this.vrLoading) return this.vrLoading;
    this.vrLoading = import('../features/vrMode')
      .then(({ VRModeController: Ctor }) => {
        this.vrMode = new Ctor({
          renderer: this.deps.renderer,
          worldScene: this.deps.composition.worldScene,
          camera: this.deps.camera,
          controls: this.deps.controls,
          planets: this.deps.planets,
          sun: this.deps.sun,
        });
        return this.vrMode;
      })
      .catch((err) => {
        Logger.error('Failed to lazy-load VRModeController:', err);
        this.vrLoading = null;
        return null;
      });
    return this.vrLoading;
  }

  public getLoadedStatus(): Record<string, boolean> {
    return {
      aliceCockpit: Boolean(this.aliceCockpit),
      farahEasterEgg: Boolean(this.farahEasterEgg),
      stellariumSky: Boolean(this.stellariumSky),
      vrMode: Boolean(this.vrMode),
    };
  }

  public dispose(): void {
    for (let i = this.cleanups.length - 1; i >= 0; i--) {
      this.cleanups[i]();
    }
    this.cleanups.length = 0;
  }
}
