/**
 * @file eventBus.ts
 * @description Strongly-typed application Event Bus for cross-module coordination in White Rabbit.
 *
 * Bridges seamlessly with legacy `window` CustomEvents while providing compile-time payload
 * safety, clean `unsubscribe()` handles, and zero `window` dependency in unit tests.
 */

export interface AppEventMap {
  'whiterabbit:display-sync': undefined;
  'whiterabbit:layer-toggle': { key: string; visible: boolean };
  'whiterabbit:focus-changed': { name: string | null };
  'whiterabbit:camera-mode-changed': { mode: 'orbit' | 'freefly' | 'surface' };
  'whiterabbit:earth-atlas-changed': unknown;
  'whiterabbit:autoscale-changed': { active: boolean };
  'whiterabbit:cockpit-changed': { active: boolean; headlamp: boolean };
  'whiterabbit:toggle-cockpit': undefined;
  'whiterabbit:toggle-headlamp': undefined;
  'whiterabbit:enter-sky-view': { bodyName: string };
  'whiterabbit:stars-changed': undefined;
  'whiterabbit:webgl-context-lost': undefined;
  'whiterabbit:webgl-context-restored': undefined;
  'toggle-vr-mode': undefined;
  'mission-visibility-changed': { missionId: string };
}

export type AppEventName = keyof AppEventMap;
type EventHandler<K extends AppEventName> = (payload: AppEventMap[K]) => void;

export class TypedEventBus<TMap extends object> {
  private listeners = new Map<keyof TMap, Set<(payload: unknown) => void>>();
  private windowBridges = new Map<keyof TMap, EventListener>();
  private emitting = new Set<keyof TMap>();

  public on<K extends keyof TMap>(event: K, handler: (payload: TMap[K]) => void): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    const wrapped = handler as (payload: unknown) => void;
    set.add(wrapped);

    // Bidirectional bridge: external `window.dispatchEvent(new CustomEvent(...))` also reaches typed subscribers
    if (typeof window !== 'undefined' && !this.windowBridges.has(event)) {
      const bridge: EventListener = (ev: Event) => {
        if (this.emitting.has(event)) return;
        const detail = (ev as CustomEvent).detail;
        const current = this.listeners.get(event);
        if (!current) return;
        for (const fn of Array.from(current)) {
          fn(detail);
        }
      };
      window.addEventListener(String(event), bridge);
      this.windowBridges.set(event, bridge);
    }

    return () => {
      set?.delete(wrapped);
      if (set && set.size === 0) {
        this.listeners.delete(event);
        const bridge = this.windowBridges.get(event);
        if (bridge && typeof window !== 'undefined') {
          window.removeEventListener(String(event), bridge);
        }
        this.windowBridges.delete(event);
      }
    };
  }

  public emit<K extends keyof TMap>(
    event: K,
    ...args: TMap[K] extends undefined ? [payload?: undefined] : [payload: TMap[K]]
  ): void {
    const payload = args[0] as TMap[K];
    const set = this.listeners.get(event);
    if (set) {
      for (const fn of Array.from(set)) {
        fn(payload);
      }
    }
    // Keep DOM CustomEvent listeners in sync during incremental migration
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      this.emitting.add(event);
      try {
        window.dispatchEvent(
          payload === undefined
            ? new CustomEvent(String(event))
            : new CustomEvent(String(event), { detail: payload })
        );
      } finally {
        this.emitting.delete(event);
      }
    }
  }

  public clear(): void {
    if (typeof window !== 'undefined') {
      for (const [event, bridge] of this.windowBridges.entries()) {
        window.removeEventListener(String(event), bridge);
      }
    }
    this.windowBridges.clear();
    this.listeners.clear();
  }

  public listenerCount<K extends keyof TMap>(event?: K): number {
    if (event !== undefined) {
      return this.listeners.get(event)?.size ?? 0;
    }
    let total = 0;
    for (const set of this.listeners.values()) total += set.size;
    return total;
  }
}

export const appEvents = new TypedEventBus<AppEventMap>();
export type { EventHandler };
