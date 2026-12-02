import type { Signal } from '@angular/core';
import type {
  VirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollProps,
  VirtualScrollSnapshot,
} from '@pdanpdan/virtual-scroll-core';

import { afterNextRender, DestroyRef, inject, Injector, signal } from '@angular/core';
import { createVirtualScroll, DefaultReactivity, useCoordinateScalingExtension, useRtlExtension } from '@pdanpdan/virtual-scroll-core';

export interface AngularVirtualScrollOptions<T = unknown> {
  /** A plain props object or a getter. */
  props: VirtualScrollProps<T> | (() => VirtualScrollProps<T>);
  /** Extra extensions, fixed for the lifetime of the engine. */
  extensions?: VirtualScrollExtension<T>[];
  /** Enables `afterNextRender`-based ticking and mounting. */
  injector?: Injector;
}

/** Angular signal-backed virtual scroll engine. */
export interface AngularVirtualScrollStore<T = unknown> {
  /** Live snapshot for templates. */
  snapshot: Signal<VirtualScrollSnapshot<T>>;
  /** The underlying framework-independent engine. */
  engine: VirtualScrollEngine<T>;
  /** Push new props after inputs change. */
  setProps: (props: VirtualScrollProps<T>) => void;
  /** Attach DOM listeners. */
  mount: () => void;
  /** Detach listeners and subscribers. */
  destroy: () => void;
}

/**
 * Creates a virtual scroll engine backed by Angular signals.
 *
 * Call it from a constructor or an injection context; {@link injectVirtualScroll}
 * also registers teardown.
 */
export function createVirtualScrollStore<T = unknown>(
  options: AngularVirtualScrollOptions<T>,
): AngularVirtualScrollStore<T> {
  const resolve = (): VirtualScrollProps<T> => (typeof options.props === 'function'
    ? (options.props as () => VirtualScrollProps<T>)()
    : options.props as VirtualScrollProps<T>);

  const reactivity = new DefaultReactivity();
  const injector = options.injector;
  if (injector) {
    reactivity.nextTick = <V = void>(callback?: () => V): Promise<V> => {
      const { promise, resolve } = Promise.withResolvers<V>();
      afterNextRender(() => resolve(callback?.() as V), { injector });
      return promise;
    };
  }

  const engine = createVirtualScroll<T>(resolve(), [
    useRtlExtension<T>(),
    useCoordinateScalingExtension<T>(),
    ...(options.extensions ?? []).filter((extension) => extension.name !== 'rtl' && extension.name !== 'coordinate-scaling'),
  ], { reactivity });
  const state = signal(engine.getSnapshot());
  const unsubscribe = engine.subscribe(() => state.set(engine.getSnapshot()));

  const mount = (): void => {
    engine.mount();
  };

  if (injector) {
    afterNextRender(() => mount(), { injector });
  } else if (typeof document !== 'undefined') {
    mount();
  }

  return {
    snapshot: state.asReadonly(),
    engine,
    setProps: engine.updateProps,
    mount,
    destroy: () => {
      unsubscribe();
      engine.unmount();
    },
  };
}

/** Injection-context helper: creates the store and destroys it with the component. */
export function injectVirtualScroll<T = unknown>(
  options: Omit<AngularVirtualScrollOptions<T>, 'injector'>,
): AngularVirtualScrollStore<T> {
  const destroyRef = inject(DestroyRef);
  const injector = inject(Injector);
  const store = createVirtualScrollStore<T>({ ...options, injector });
  destroyRef.onDestroy(store.destroy);
  return store;
}
