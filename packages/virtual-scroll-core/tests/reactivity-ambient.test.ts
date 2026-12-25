import type { FrameworkPrimitives } from '../src/reactivity-ambient';

import { describe, expect, it, vi } from 'vitest';

import { DefaultReactivity } from '../src/default-reactivity';
import {
  computed,
  createAdapterReactivity,
  getAmbientReactivity,
  getCurrentInstance,
  getReactivity,
  isRef,
  onMounted,
  onUnmounted,
  ref,
  setAmbientFallback,
  shallowRef,
  toValue,
  unref,
  watch,
  withReactivity,
} from '../src/reactivity-ambient';

function makePrimitives(overrides: Partial<FrameworkPrimitives> = {}) {
  const set = vi.fn();
  const primitives: FrameworkPrimitives = {
    createSignal: <T>(initial: T) => ({
      get: () => initial,
      set,
    }),
    createComputed: <T>(getter: () => T) => getter,
    ...overrides,
  };
  return { primitives, set };
}

describe('reactivity-ambient', () => {
  it('throws outside a reactivity scope', () => {
    expect(getAmbientReactivity()).toBeUndefined();
    expect(() => getReactivity()).toThrow('No active ReactivityInstance');
    expect(() => ref(1)).toThrow('No active ReactivityInstance');
  });

  it('dispatches ambient primitives to the scoped instance and lazily installs a fallback', () => {
    const instance = new DefaultReactivity();
    const value = withReactivity(instance, () => {
      expect(getReactivity()).toBe(instance);
      const count = ref(1);
      const shallow = shallowRef('a');
      const double = computed(() => count.value * 2);
      expect(isRef(count)).toBe(true);
      expect(toValue(count)).toBe(1);
      expect(unref('b')).toBe('b');
      expect(shallow.value).toBe('a');
      expect(double.value).toBe(2);
      const stop = watch(count, () => {});
      onMounted(() => {});
      onUnmounted(() => {});
      stop();
      return count;
    });
    expect(getAmbientReactivity()).toBeUndefined();
    expect(value.value).toBe(1);

    expect(setAmbientFallback(instance)).toBe(instance);
    expect(getAmbientReactivity()).toBe(instance);
    // An existing ambient instance is never replaced.
    expect(setAmbientFallback(new DefaultReactivity())).toBe(instance);
  });

  describe('createAdapterReactivity', () => {
    it('maps refs, computeds, reactive proxies, nextTick and lifecycle', async () => {
      const runInScope = vi.fn((fn: () => unknown) => fn());
      const dispose = vi.fn();
      const nextTick = vi.fn((callback?: () => unknown) => Promise.resolve(callback?.()));
      const { primitives, set } = makePrimitives({
        runInScope: runInScope as NonNullable<FrameworkPrimitives[ 'runInScope' ]>,
        dispose,
        nextTick: nextTick as NonNullable<FrameworkPrimitives[ 'nextTick' ]>,
      });
      const instance = createAdapterReactivity(primitives);

      const count = instance.ref(1);
      expect(runInScope).toHaveBeenCalledTimes(1);
      expect(count.value).toBe(1);
      count.value = 2;
      expect(set).toHaveBeenCalledWith(2);
      expect(instance.getVersion?.()).toBe(1);
      // Same value does not write.
      count.value = 2;
      expect(set).toHaveBeenCalledTimes(1);

      const shallow = instance.shallowRef('a');
      expect(shallow.value).toBe('a');
      const double = instance.computed(() => count.value * 2);
      expect(double.value).toBe(4);

      const target = { count, plain: 1 };
      const proxy = instance.reactive(target);
      expect(proxy.count).toBe(2);
      expect(proxy.plain).toBe(1);
      proxy.count = 3;
      expect(count.value).toBe(3);
      proxy.plain = 2;
      expect(target.plain).toBe(2);
      expect(instance.getVersion?.()).toBe(3);

      expect(instance.getCurrentInstance()).toBe(instance);
      expect(await instance.nextTick(() => 5)).toBe(5);
      expect(nextTick).toHaveBeenCalled();
      expect(await instance.nextTick()).toBeUndefined();

      const mounted = vi.fn();
      const unmounted = vi.fn();
      instance.onMounted(mounted);
      instance.onMounted(() => mounted('second'));
      instance.onUnmounted(unmounted);
      const activeCleanup = vi.fn();
      instance.watch(count, (_value, _previous, onCleanup) => onCleanup(activeCleanup), { immediate: true });
      instance.mount!();
      instance.mount!();
      expect(mounted).toHaveBeenCalledTimes(2);
      instance.unmount!();
      instance.unmount!();
      expect(unmounted).toHaveBeenCalledTimes(1);
      expect(activeCleanup).toHaveBeenCalledTimes(1);
      expect(dispose).toHaveBeenCalledTimes(1);
    });

    it('defaults nextTick to a microtask without scope or dispose primitives', async () => {
      const { primitives } = makePrimitives();
      const instance = createAdapterReactivity(primitives);
      const callback = vi.fn(() => 'done');
      const promise = instance.nextTick(callback);
      expect(callback).not.toHaveBeenCalled();
      expect(await promise).toBe('done');
      expect(await instance.nextTick()).toBeUndefined();
      instance.unmount!();
    });

    it('watches single, multi, immediate and sync sources with cleanup', async () => {
      const { primitives } = makePrimitives();
      const instance = createAdapterReactivity(primitives);
      const a = instance.ref(1);
      const b = instance.ref(10);
      const single = vi.fn();
      const multi = vi.fn();
      const sync = vi.fn();
      const immediate = vi.fn();
      const cleanup = vi.fn();

      const stopSingle = instance.watch(a, single);
      const stopMulti = instance.watch([
        a,
        () => b.value,
      ], multi, { immediate: true });
      const stopSync = instance.watch(a, sync, { flush: 'sync' });
      const stopImmediate = instance.watch(a, (value, previous, onCleanup) => {
        immediate(value, previous);
        onCleanup(cleanup);
      }, { immediate: true });

      expect(multi).toHaveBeenCalledWith([ 1, 10 ], undefined, expect.any(Function));
      // Without `immediate`, sync watchers only run on the first change.
      expect(sync).not.toHaveBeenCalled();
      expect(immediate).toHaveBeenCalledWith(1, undefined);

      a.value = 2;
      expect(sync).toHaveBeenLastCalledWith(2, 1, expect.any(Function));
      expect(single).not.toHaveBeenCalled();
      expect(cleanup).not.toHaveBeenCalled();
      // Batched watchers run in a single microtask.
      await Promise.resolve();
      expect(single).toHaveBeenCalledWith(2, 1, expect.any(Function));
      expect(multi).toHaveBeenLastCalledWith([ 2, 10 ], [ 1, 10 ], expect.any(Function));
      expect(immediate).toHaveBeenLastCalledWith(2, 1);
      expect(cleanup).toHaveBeenCalledTimes(1);

      // Writes to unrelated refs notify watchers without calling unchanged ones.
      const unrelated = instance.ref(0);
      unrelated.value = 1;
      await Promise.resolve();
      expect(single).toHaveBeenCalledTimes(1);
      expect(sync).toHaveBeenCalledTimes(1);
      expect(multi).toHaveBeenCalledTimes(2);

      // Same-value assignment does not trigger a write at all.
      sync.mockClear();
      single.mockClear();
      const same = 2;
      a.value = same;
      await Promise.resolve();
      expect(sync).not.toHaveBeenCalled();
      expect(single).not.toHaveBeenCalled();

      stopSingle();
      stopMulti();
      stopSync();
      stopImmediate();
      expect(cleanup).toHaveBeenCalledTimes(2);
      a.value = 3;
      await Promise.resolve();
      expect(single).not.toHaveBeenCalled();
      expect(multi).toHaveBeenCalledTimes(2);
    });

    it('runs sync watchers even when the first registered watcher is batched and skips watchers stopped mid-flush', async () => {
      const { primitives } = makePrimitives();
      const instance = createAdapterReactivity(primitives);
      const value = instance.ref(1);
      const order: string[] = [];

      instance.watch(value, () => order.push('batched'));
      const stopSecondAsync = instance.watch(value, () => order.push('stopped-async'));
      const syncStops = {
        stopped: () => {},
      };
      instance.watch(value, () => {
        order.push('first-sync');
        syncStops.stopped();
        stopSecondAsync();
      }, { flush: 'sync' });
      syncStops.stopped = instance.watch(value, () => order.push('stopped-sync'), { flush: 'sync' });
      instance.watch(value, () => order.push('second-sync'), { flush: 'sync' });

      value.value = 2;
      expect(order).toEqual([ 'first-sync', 'second-sync' ]);
      await Promise.resolve();
      expect(order).toEqual([ 'first-sync', 'second-sync', 'batched' ]);
    });

    it('watches without options and cleans up undefined cleanup on stop', async () => {
      const { primitives } = makePrimitives();
      const instance = createAdapterReactivity(primitives);
      const value = instance.ref(1);
      const callback = vi.fn();
      const stop = instance.watch(value, callback);
      stop();
      value.value = 2;
      await Promise.resolve();
      expect(callback).not.toHaveBeenCalled();
    });

    it('batches writes, notifies subscribers, runs effects and guards unmount races', async () => {
      const { primitives } = makePrimitives();
      const instance = createAdapterReactivity(primitives);
      const value = instance.ref(1);
      const listener = vi.fn();
      const unsubscribe = instance.subscribe!(listener);
      const effectRuns: number[] = [];
      let stopSecondEffect: (() => void) | undefined;
      const stopEffect = instance.watchEffect(() => {
        effectRuns.push(value.value);
        stopSecondEffect?.();
      });
      stopSecondEffect = instance.watchEffect(() => effectRuns.push(-value.value));

      // Two writes before the microtask coalesce into one notification pass.
      value.value = 2;
      value.value = 3;
      expect(listener).not.toHaveBeenCalled();
      await Promise.resolve();
      expect(listener).toHaveBeenCalledTimes(1);
      expect(effectRuns).toEqual([ 1, -1, 3 ]);

      stopEffect();
      effectRuns.length = 0;
      value.value = 4;
      await Promise.resolve();
      expect(effectRuns).toEqual([]);
      expect(listener).toHaveBeenCalledTimes(2);

      unsubscribe();
      // A pending flush after unmount is discarded.
      value.value = 5;
      instance.unmount!();
      const versionBefore = instance.getVersion?.();
      await Promise.resolve();
      expect(versionBefore).toBe(4);
      expect(listener).toHaveBeenCalledTimes(2);
    });

    it('tracks dependencies synchronously when the host has no derived primitive', async () => {
      const set = vi.fn();
      const instance = createAdapterReactivity({
        createSignal: <T>(initial: T) => ({
          get: () => initial,
          set,
        }),
      });
      const a = instance.ref(1);
      const b = instance.ref(10);
      const unrelated = instance.ref(0);

      const sumCompute = vi.fn(() => ({ sum: a.value + b.value }));
      const sum = instance.computed(sumCompute);
      const first = sum.value;
      expect(first).toEqual({ sum: 11 });
      // Cached reads keep reference identity while dependencies stay clean.
      expect(sum.value).toBe(first);
      expect(sumCompute).toHaveBeenCalledTimes(1);
      unrelated.value = 1;
      expect(sum.value).toBe(first);
      expect(sumCompute).toHaveBeenCalledTimes(1);

      const watched = vi.fn();
      instance.watch(sum, watched);
      unrelated.value = 2;
      await Promise.resolve();
      expect(watched).not.toHaveBeenCalled();
      a.value = 2;
      await Promise.resolve();
      expect(watched).toHaveBeenCalledTimes(1);
      expect(sum.value).toEqual({ sum: 12 });

      const doubledCompute = vi.fn(() => a.value * 2);
      const doubled = instance.computed(doubledCompute);
      const combinedCompute = vi.fn(() => `${ doubled.value }:${ b.value }`);
      const combined = instance.computed(combinedCompute);
      expect(combined.value).toBe('4:10');
      expect(combined.value).toBe('4:10');
      expect(doubledCompute).toHaveBeenCalledTimes(1);
      expect(combinedCompute).toHaveBeenCalledTimes(1);
      a.value = 4;
      expect(combined.value).toBe('8:10');
      expect(doubledCompute).toHaveBeenCalledTimes(2);
      expect(combinedCompute).toHaveBeenCalledTimes(2);

      const flag = instance.ref(true);
      const branches = vi.fn(() => (flag.value ? a.value : b.value));
      const dynamic = instance.computed(branches);
      expect(dynamic.value).toBe(4);
      flag.value = false;
      // Writing another dependency while already dirty short-circuits.
      b.value = 11;
      expect(dynamic.value).toBe(11);
      branches.mockClear();
      // Dependencies dropped by the previous run no longer invalidate.
      a.value = 5;
      expect(dynamic.value).toBe(11);
      expect(branches).not.toHaveBeenCalled();
      b.value = 20;
      expect(dynamic.value).toBe(20);
      expect(branches).toHaveBeenCalledTimes(1);
      flag.value = true;
      expect(dynamic.value).toBe(5);
      expect(branches).toHaveBeenCalledTimes(2);
    });

    it('keeps the reactivity instance independent of DefaultReactivity', () => {
      // withReactivity accepts any ReactivityInstance, including the adapter one.
      const { primitives } = makePrimitives();
      const instance = createAdapterReactivity(primitives);
      const result = withReactivity(instance, () => {
        expect(getCurrentInstance()).toBe(instance);
        const value = ref(2);
        const double = computed(() => value.value * 2);
        const stop = watch(double, () => {});
        const lifecycle = [
          onMounted(() => {}),
          onUnmounted(() => {}),
        ];
        stop();
        return double.value + lifecycle.length;
      });
      expect(result).toBe(6);
    });
  });
});
