import type { VirtualScrollExtension } from '@pdanpdan/virtual-scroll-core/extensions';
import type { ReactivityInstance } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';
import type { ComputedRef as VueComputedRef, Ref as VueRef } from 'vue';

import { withReactivity } from '@pdanpdan/virtual-scroll-core/reactivity-ambient';
import {
  computed,
  getCurrentInstance,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  shallowRef,
  watch,
  watchEffect,
} from 'vue';

/**
 * Vue's reactivity passed to the framework-independent engine.
 *
 * The engine creates every ref, computed and watcher synchronously while it is
 * being constructed, so passing Vue's primitives makes those values ordinary
 * Vue refs: templates unwrap them, `watch` sees them, and Vue's scope stops the
 * watchers on unmount.
 */
export const vueReactivity: ReactivityInstance = {
  ref,
  shallowRef,
  // Vue's computed lacks the core's `__computed` brand; it is structurally a
  // read-only ref and the brand only exists for adapter-side type mapping.
  computed: computed as unknown as ReactivityInstance[ 'computed' ],
  reactive: reactive as ReactivityInstance[ 'reactive' ],
  watch: watch as unknown as ReactivityInstance[ 'watch' ],
  watchEffect,
  nextTick,
  getCurrentInstance,
  onMounted,
  onUnmounted,
};

/**
 * Maps core refs to Vue refs for adapter return types. The engine is built with
 * `vueReactivity`, so every core ref is already a Vue ref at runtime; this type
 * makes templates and Vue APIs see that.
 */
export type VueRefs<T> = {
  [K in keyof T]: T[ K ] extends { readonly __computed: true; readonly value: infer V; }
    ? VueComputedRef<V>
    : T[ K ] extends { value: infer V; }
      ? VueRef<V>
      : T[ K ];
};

/** Runs a core factory with Vue's reactivity in scope. */
export function withVueReactivity<T>(factory: () => T): T {
  return withReactivity(vueReactivity, factory);
}

/**
 * Wraps an extension so its `onInit` creates Vue-backed computeds and watchers.
 * Engine construction already runs inside the Vue reactivity scope; the wrapper
 * also covers direct use and tests, where `onInit` is called on its own.
 */
export function withVueExtension<T>(extension: VirtualScrollExtension<T>): VirtualScrollExtension<T> {
  const onInit = extension.onInit;
  if (!onInit) {
    return extension;
  }
  return {
    ...extension,
    onInit: (ctx) => {
      withVueReactivity(() => onInit(ctx));
    },
  };
}
