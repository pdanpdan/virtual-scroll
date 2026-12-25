import type {
  VirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollProps,
  VirtualScrollSnapshot,
} from '@pdanpdan/virtual-scroll-core';

import { useCoordinateScalingExtension, useRtlExtension } from '@pdanpdan/virtual-scroll-core';
import { createEngine } from '@pdanpdan/virtual-scroll-core/engine-core';
import { createEffect, createSignal, onSettled } from 'solid-js';

import { createSolidReactivity } from './reactivity';

/** Live snapshot plus the engine that produced it. */
export interface SolidVirtualScroll<T = unknown> {
  /** The underlying framework-independent engine. */
  engine: VirtualScrollEngine<T>;
  /** Reactive snapshot; call it inside JSX or a memo. */
  snapshot: () => VirtualScrollSnapshot<T>;
}

/**
 * Solid adapter for the framework-independent virtual scroll engine.
 *
 * `props` is a getter so Solid's tracking feeds the engine without copying the
 * object on every render.
 */
export function createVirtualScroll<T = unknown>(
  props: () => VirtualScrollProps<T>,
  extensions: VirtualScrollExtension<T>[] = [],
): SolidVirtualScroll<T> {
  const engine = createEngine<T>(props(), [
    useRtlExtension<T>(),
    useCoordinateScalingExtension<T>(),
    ...extensions.filter((extension) => extension.name !== 'rtl' && extension.name !== 'coordinate-scaling'),
  ], createSolidReactivity());
  const [ snapshot, setSnapshot ] = createSignal(engine.getSnapshot(), { equals: false });

  createEffect(() => props(), (next) => {
    engine.updateProps(next);
  });

  onSettled(() => {
    const unsubscribe = engine.subscribe(() => setSnapshot(engine.getSnapshot()));
    engine.mount();
    return () => {
      unsubscribe();
      engine.unmount();
    };
  });

  return { engine, snapshot };
}
