import { describe, expect, it } from 'vitest';

import { DefaultReactivity } from '../src/default-reactivity';
import {
  computed,
  getAmbientReactivity,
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
});
