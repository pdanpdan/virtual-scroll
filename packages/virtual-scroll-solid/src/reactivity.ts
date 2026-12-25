import type { ReactivityInstance } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';

import { createAdapterReactivity } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';
import { createSignal, getOwner, runWithOwner, untrack } from 'solid-js';

/**
 * Solid reactivity backed by native signals, scoped to the owner.
 *
 * Solid 2 flushes writes and derived values asynchronously, while the engine
 * relies on coherent synchronous reads. Refs therefore read their synchronous
 * value (native signals still receive every write) and derived values use the
 * adapter's version cache instead of `createMemo`.
 */
export function createSolidReactivity(): ReactivityInstance {
  const owner = getOwner();
  return createAdapterReactivity({
    createSignal: <T>(initial: T) => {
      const [ get, set ] = createSignal<T>(initial as Exclude<T, CallableFunction>, { ownedWrite: true });
      return {
        get: () => untrack(get),
        // Solid treats function arguments as updaters; wrap to store them as values.
        set: (next: T) => {
          set(typeof next === 'function'
            ? () => next
            : next as Exclude<T, CallableFunction>);
        },
      };
    },
    runInScope: <T>(fn: () => T): T => (owner
      ? runWithOwner(owner, fn)
      : fn()),
  });
}
