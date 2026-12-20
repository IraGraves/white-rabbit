import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { TypedEventBus } from '../eventBus';
import { SimulationStore } from '../simulationStore';
import { type FrameUpdateContext, SubsystemRegistry } from '../subsystem';
import { config } from '../../config';

describe('Core Architecture Primitives (EventBus, SubsystemRegistry, SimulationStore)', () => {
  it('delivers typed events and supports clean unsubscribe', () => {
    const bus = new TypedEventBus<{ ping: { n: number }; reset: undefined }>();
    const seen: number[] = [];
    const unsub = bus.on('ping', ({ n }) => seen.push(n));

    bus.emit('ping', { n: 1 });
    bus.emit('ping', { n: 2 });
    expect(seen).toEqual([1, 2]);
    expect(bus.listenerCount('ping')).toBe(1);

    unsub();
    bus.emit('ping', { n: 3 });
    expect(seen).toEqual([1, 2]);
    expect(bus.listenerCount()).toBe(0);
  });

  it('registers, updates, profiles, and disposes subsystems in reverse LIFO order', () => {
    const reg = new SubsystemRegistry();
    reg.profilingEnabled = true;
    const order: string[] = [];

    reg.register({
      name: 'first',
      update: () => order.push('u:first'),
      dispose: () => order.push('d:first'),
    });
    reg.register({
      name: 'second',
      update: () => order.push('u:second'),
      dispose: () => order.push('d:second'),
    });

    const ctx: FrameUpdateContext = {
      delta: 0.016,
      date: new Date(),
      camera: new THREE.PerspectiveCamera(),
      sun: new THREE.Mesh(),
      ambientLight: null,
      virtualCamPos: null,
      universeRotation: null,
    };

    reg.updateAll(ctx);
    expect(order).toEqual(['u:first', 'u:second']);
    expect(Object.keys(reg.getTimingsSnapshot())).toEqual(['first', 'second']);

    reg.disposeAll();
    expect(order).toEqual(['u:first', 'u:second', 'd:second', 'd:first']);
    expect(reg.listNames()).toEqual([]);
  });

  it('notifies per-key subscribers on SimulationStore updates without duplicate fires', () => {
    const clone = { ...config };
    const store = new SimulationStore(clone);
    const spy = vi.fn();
    const unsub = store.subscribe('showSmallBodies', spy);

    store.set('showSmallBodies', true);
    store.set('showSmallBodies', true); // no-op
    store.set('showSmallBodies', false);

    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenNthCalledWith(1, true, false);
    expect(spy).toHaveBeenNthCalledWith(2, false, true);

    unsub();
    store.patch({ showSmallBodies: true }, false);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(store.get('showSmallBodies')).toBe(true);
  });
});
