import type {
  VirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollProps,
  VirtualScrollSnapshot,
} from '@pdanpdan/virtual-scroll-core';

import { createVirtualScroll, DefaultReactivity, useCoordinateScalingExtension, useRtlExtension } from '@pdanpdan/virtual-scroll-core';
import { tick } from 'svelte';

export interface CreateVirtualScrollStoreOptions<T = unknown> {
  /** A plain props object or a getter (read inside a reactive statement). */
  props: VirtualScrollProps<T> | (() => VirtualScrollProps<T>);
  /** Extra extensions, fixed for the lifetime of the engine. */
  extensions?: VirtualScrollExtension<T>[];
}

/** Svelte store (`$store`) plus the adapter wiring. */
export interface VirtualScrollStore<T = unknown> {
  subscribe: (run: (value: VirtualScrollSnapshot<T>) => void) => () => void;
  getSnapshot: () => VirtualScrollSnapshot<T>;
  setProps: (props: VirtualScrollProps<T>) => void;
  mount: () => void;
  destroy: () => void;
  engine: VirtualScrollEngine<T>;
}

/**
 * Svelte adapter for the framework-independent virtual scroll engine.
 *
 * ```svelte
 * <script>
 *   const scroll = createVirtualScrollStore({ props: () => ({ items, itemSize: 40 }) });
 * </script>
 * {#each $scroll.renderedItems as item (item.index)}…{/each}
 * ```
 */
export function createVirtualScrollStore<T = unknown>(
  options: CreateVirtualScrollStoreOptions<T>,
): VirtualScrollStore<T> {
  const resolve = (): VirtualScrollProps<T> => (typeof options.props === 'function'
    ? (options.props as () => VirtualScrollProps<T>)()
    : options.props as VirtualScrollProps<T>);

  const reactivity = new DefaultReactivity();
  reactivity.nextTick = async <V = void>(callback?: () => V): Promise<V> => {
    await tick();
    return (callback
      ? callback()
      : undefined) as V;
  };

  const engine = createVirtualScroll<T>(resolve(), [
    useRtlExtension<T>(),
    useCoordinateScalingExtension<T>(),
    ...(options.extensions ?? []).filter((extension) => extension.name !== 'rtl' && extension.name !== 'coordinate-scaling'),
  ], { reactivity });

  return {
    subscribe: (run) => {
      run(engine.getSnapshot());
      return engine.subscribe(() => run(engine.getSnapshot()));
    },
    getSnapshot: engine.getSnapshot,
    setProps: engine.updateProps,
    mount: engine.mount,
    destroy: engine.unmount,
    engine,
  };
}
