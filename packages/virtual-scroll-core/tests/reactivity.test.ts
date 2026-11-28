import { describe, expect, it, vi } from 'vitest';

import {
  computed,
  DefaultReactivity,
  getCurrentInstance,
  getReactivity,
  isRef,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  shallowRef,
  toValue,
  unref,
  watch,
  watchEffect,
  withReactivity,
} from '../src/reactivity';

describe('reactivity', () => {
  it('tracks refs and lazy computeds', () => {
    const count = ref(1);
    const getter = vi.fn(() => count.value * 2);
    const double = computed(getter);
    expect(isRef(count)).toBe(true);
    expect(isRef(1)).toBe(false);
    expect(isRef(null)).toBe(false);
    expect(isRef([ 1 ])).toBe(false);
    expect(isRef({ value: 1 })).toBe(true);
    expect(toValue(count)).toBe(1);
    expect(toValue(() => 2)).toBe(2);
    expect(toValue(3)).toBe(3);
    expect(unref(count)).toBe(1);
    expect(unref(3)).toBe(3);
    expect(getter).not.toHaveBeenCalled();
    expect(double.value).toBe(2);
    expect(count.value = 2).toBe(2);
    expect(double.value).toBe(4);
  });

  it('notifies sync watchers and computed chains', () => {
    const base = ref(1);
    const doubled = computed(() => base.value * 2);
    const quadrupled = computed(() => doubled.value * 2);
    const seen: number[] = [];
    const stop = watch(quadrupled, (value) => seen.push(value), { flush: 'sync' });
    expect(quadrupled.value).toBe(4);
    base.value = 2;
    expect(seen).toContain(8);
    base.value = 2;
    expect(seen.at(-1)).toBe(8);
    stop();
    base.value = 3;
    expect(seen.at(-1)).toBe(8);
  });

  it('watches getters, arrays and initial values', async () => {
    const left = ref(1);
    const right = ref(2);
    const singles: Array<[number, number | undefined]> = [];
    watch(() => left.value + right.value, (value, old) => singles.push([ value, old ]), { immediate: true });
    const pairs: Array<[number, number]> = [];
    watch([ left, right ], (value) => pairs.push([ value[ 0 ] ?? 0, value[ 1 ] ?? 0 ]), { immediate: true });
    expect(singles).toEqual([
      [ 3, undefined ],
    ]);
    expect(pairs).toEqual([
      [ 1, 2 ],
    ]);
    left.value = 4;
    await nextTick();
    expect(singles.at(-1)).toEqual([ 6, 3 ]);
    expect(pairs.at(-1)).toEqual([ 4, 2 ]);
  });

  it('runs cleanup before re-running and on stop', () => {
    const value = ref(0);
    const cleanups: number[] = [];
    const stop = watch(value, (_next, _old, onCleanup) => {
      cleanups.push(value.value);
      onCleanup(() => cleanups.push(-value.value));
    });
    value.value = 1;
    return nextTick().then(() => {
      expect(cleanups).toEqual([ 1 ]);
      value.value = 2;
      return nextTick();
    }).then(() => {
      expect(cleanups).toEqual([ 1, -2, 2 ]);
      stop();
      expect(cleanups).toEqual([ 1, -2, 2, -2 ]);
    });
  });

  it('runs watchEffect again after a change and stops', async () => {
    const value = ref(0);
    const spy = vi.fn(() => value.value);
    const stop = watchEffect(spy);
    expect(spy).toHaveBeenCalledTimes(1);
    value.value = 1;
    await nextTick();
    expect(spy).toHaveBeenCalledTimes(2);
    stop();
    value.value = 2;
    await nextTick();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('makes reactive objects and unwraps refs', () => {
    const inner = ref(2);
    const state = reactive({ count: 1, inner });
    expect(state.count).toBe(1);
    expect(state.inner).toBe(2);
    state.count = 5;
    state.inner = 7;
    expect(state.count).toBe(5);
    expect(state.inner).toBe(7);
    // A new key gets a signal on first write.
    (state as unknown as Record<string, number>).later = 9;
    expect((state as unknown as Record<string, number>).later).toBe(9);
    // Accessors are passed through untouched.
    const accessor = reactive({
      get answer() {
        return 42;
      },
    });
    expect(accessor.answer).toBe(42);
    const fixed: Record<string, number> = {};
    Object.defineProperty(fixed, 'answer', {
      configurable: false,
      get: () => 42,
    });
    expect(reactive(fixed).answer).toBe(42);
  });

  it('batches subscribers and versions', async () => {
    const instance = new DefaultReactivity();
    const value = instance.ref(0);
    const listener = vi.fn();
    const unsubscribe = instance.subscribe(listener);
    const version = instance.getVersion();
    value.value = 1;
    expect(instance.getVersion()).toBeGreaterThan(version);
    expect(listener).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    value.value = 2;
    await Promise.resolve();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('drives mount, unmount and nextTick through the default instance', async () => {
    const instance = new DefaultReactivity();
    const mounted = vi.fn();
    const unmounted = vi.fn();
    instance.onMounted(mounted);
    instance.onUnmounted(unmounted);
    expect(instance.getCurrentInstance()).toBe(instance);
    instance.mount();
    instance.mount();
    expect(mounted).toHaveBeenCalledTimes(1);
    const callback = vi.fn(() => 3);
    await expect(instance.nextTick(callback)).resolves.toBe(3);
    instance.unmount();
    expect(unmounted).toHaveBeenCalledTimes(1);
  });

  it('supports withReactivity and the ambient API', async () => {
    const instance = new DefaultReactivity();
    const value = withReactivity(instance, () => ref(1));
    expect(getReactivity()).toBeInstanceOf(DefaultReactivity);
    expect(value.value).toBe(1);
    const ambient = ref(2);
    expect(ambient.value).toBe(2);
    const shallow = shallowRef(3);
    expect(shallow.value).toBe(3);
    const mounted = vi.fn();
    onMounted(mounted);
    onUnmounted(() => {});
    expect(getCurrentInstance()).toBeTruthy();
    expect(computed(() => 4).value).toBe(4);
    await nextTick();
  });

  it('ignores equal values and supports watch options', () => {
    const value = ref(1);
    const spy = vi.fn();
    watch(value, spy, { deep: false, flush: 'post' });
    value.value = 1;
    expect(spy).not.toHaveBeenCalled();
  });
});
