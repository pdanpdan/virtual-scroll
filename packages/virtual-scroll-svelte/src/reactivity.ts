import type { ReactivityInstance } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';

import { createAdapterReactivity } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';
import { tick } from 'svelte';

/**
 * Svelte reactivity: synchronous adapter signals ticked through Svelte's
 * `tick`. Engine updates stay synchronous while components bridge through
 * their own `$state` snapshots.
 */
export function createSvelteReactivity(): ReactivityInstance {
  return createAdapterReactivity({
    createSignal: <T>(initial: T) => {
      let value = initial;
      return {
        get: () => value,
        set: (next: T) => {
          value = next;
        },
      };
    },
    nextTick: async <T = void>(callback?: () => T): Promise<T> => {
      await tick();
      return callback?.() as T;
    },
  });
}
