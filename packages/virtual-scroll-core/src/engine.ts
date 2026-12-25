import type { VirtualScrollEngine } from './engine-core';
import type { VirtualScrollExtension } from './extensions';
import type { ReactivityInstance } from './reactivity-ambient';
import type { VirtualScrollProps } from './types';

import { DefaultReactivity } from './default-reactivity';
import { createEngine } from './engine-core';

export * from './engine-core';

/** Options accepted by {@link createVirtualScroll}. */
export interface CreateVirtualScrollOptions {
  /**
   * Host reactivity to use for the engine's refs, computeds and watchers.
   * Adapters pass their framework's primitives; without one the built-in
   * `DefaultReactivity` instance is created for this engine.
   */
  reactivity?: ReactivityInstance;
}

/**
 * Creates a virtual scroll engine with the built-in reactivity.
 *
 * Framework adapters should import `createEngine` from
 * `@pdanpdan/virtual-scroll-core/engine-core` and pass their own
 * `ReactivityInstance`, so `DefaultReactivity` stays out of their bundle.
 */
export function createVirtualScroll<T = unknown>(
  initialProps: VirtualScrollProps<T>,
  extensions: VirtualScrollExtension<T>[] = [],
  options: CreateVirtualScrollOptions = {},
): VirtualScrollEngine<T> {
  return createEngine(initialProps, extensions, options.reactivity ?? new DefaultReactivity());
}
