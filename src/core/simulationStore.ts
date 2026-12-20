/**
 * @file simulationStore.ts
 * @description Reactive, strongly-typed facade over global simulation `config`.
 *
 * Allows UI panels and 3D controllers to subscribe to individual config keys cleanly
 * without untyped `Record<string, unknown>` casts or blind global DOM broadcasts, while
 * remaining 100% backwards-compatible with direct reads of `config.*`.
 */
import { config } from '../config';
import type { Config } from '../types';
import { appEvents } from './eventBus';

type ConfigKey = keyof Config;
type KeyListener<K extends ConfigKey> = (value: Config[K], prev: Config[K]) => void;

export class SimulationStore {
  private readonly target: Config;
  private readonly listeners = new Map<ConfigKey, Set<(v: unknown, prev: unknown) => void>>();

  constructor(target: Config = config) {
    this.target = target;
  }

  public get<K extends ConfigKey>(key: K): Config[K] {
    return this.target[key];
  }

  public set<K extends ConfigKey>(key: K, value: Config[K], emitDisplaySync = false): void {
    const prev = this.target[key];
    if (Object.is(prev, value)) return;
    this.target[key] = value;
    const set = this.listeners.get(key);
    if (set) {
      for (const fn of Array.from(set)) {
        fn(value, prev);
      }
    }
    if (emitDisplaySync) {
      appEvents.emit('whiterabbit:display-sync');
    }
  }

  public patch(partial: Partial<Config>, emitDisplaySync = true): void {
    let changed = false;
    for (const k of Object.keys(partial) as ConfigKey[]) {
      const nextVal = partial[k];
      if (nextVal === undefined) continue;
      const prev = this.target[k];
      if (!Object.is(prev, nextVal)) {
        (this.target as unknown as Record<string, unknown>)[k] = nextVal;
        changed = true;
        const set = this.listeners.get(k);
        if (set) {
          for (const fn of Array.from(set)) {
            fn(nextVal, prev);
          }
        }
      }
    }
    if (changed && emitDisplaySync) {
      appEvents.emit('whiterabbit:display-sync');
    }
  }

  public subscribe<K extends ConfigKey>(key: K, listener: KeyListener<K>): () => void {
    let set = this.listeners.get(key);
    if (!set) {
      set = new Set();
      this.listeners.set(key, set);
    }
    const wrapped = listener as (v: unknown, prev: unknown) => void;
    set.add(wrapped);
    return () => {
      set?.delete(wrapped);
      if (set && set.size === 0) this.listeners.delete(key);
    };
  }
}

export const simStore = new SimulationStore(config);
