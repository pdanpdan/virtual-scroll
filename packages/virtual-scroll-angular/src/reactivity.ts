import type { Injector } from '@angular/core';
import type { FrameworkPrimitives, ReactivityInstance } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';

import { afterNextRender, computed, signal } from '@angular/core';
import { createAdapterReactivity } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';

/** Angular reactivity backed by native signals and computed values. */
export function createAngularReactivity(injector?: Injector): ReactivityInstance {
  const primitives: FrameworkPrimitives = {
    createSignal: <T>(initial: T) => {
      const state = signal(initial);
      return {
        get: () => state(),
        set: (next: T) => {
          state.set(next);
        },
      };
    },
    createComputed: <T>(getter: () => T) => {
      const derived = computed(getter);
      return () => derived();
    },
    ...(injector
      ? {
        nextTick: <T = void>(callback?: () => T): Promise<T> => {
          const { promise, resolve } = Promise.withResolvers<T>();
          afterNextRender(() => resolve(callback?.() as T), { injector });
          return promise;
        },
      }
      : {}),
  };
  return createAdapterReactivity(primitives);
}
