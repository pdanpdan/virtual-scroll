/**
 * Public reactivity entry for `@pdanpdan/virtual-scroll-core`.
 *
 * This barrel exposes the ambient reactivity API with a lazily-installed
 * {@link DefaultReactivity} fallback, so callers that import from here keep
 * working out of the box while engine/adapter modules import
 * `./reactivity-ambient` and stay free of the default implementation.
 */

import type { ComputedRef, ReactivityInstance, Ref, UnwrapNestedRefs, WatchOptions, WatchSource } from './reactivity-ambient';

import { DefaultReactivity } from './default-reactivity';
import { getAmbientReactivity, setAmbientFallback } from './reactivity-ambient';

export type {
  ComputedRef,
  MaybeRef,
  MaybeRefOrGetter,
  ReactivityInstance,
  Ref,
  UnwrapNestedRefs,
  WatchFlush,
  WatchOptions,
  WatchSource,
} from './reactivity-ambient';
export { isRef, toValue, unref, withReactivity } from './reactivity-ambient';
export { DefaultReactivity } from './default-reactivity';

const ensure = (): ReactivityInstance => getAmbientReactivity() ?? setAmbientFallback(new DefaultReactivity());

/** The reactivity instance currently in scope (installs the fallback on first use). */
export function getReactivity(): ReactivityInstance {
  return ensure();
}

export function ref<T>(value: T): Ref<T> {
  return ensure().ref(value);
}

export function shallowRef<T>(value: T): Ref<T> {
  return ensure().shallowRef(value);
}

export function computed<T>(getter: () => T): ComputedRef<T> {
  return ensure().computed(getter);
}

export function reactive<T extends object>(target: T): UnwrapNestedRefs<T> {
  return ensure().reactive(target);
}

/**
 * A callback shape every overload result can flow into: `never` parameters are
 * assignable to any concrete source type, so the implementation stays typed
 * without widening the overloads.
 */
type WatchCallbackLike = (
  value: never,
  oldValue: never,
  onCleanup: (cleanup: () => void) => void,
) => void;

export function watch<T>(
  source: WatchSource<T>,
  callback: (value: T, oldValue: T | undefined, onCleanup: (cleanup: () => void) => void) => void,
  options?: WatchOptions,
): () => void;
export function watch<T extends readonly WatchSource<unknown>[]>(
  sources: T,
  callback: (
    values: { [K in keyof T]: T[ K ] extends WatchSource<infer V> ? V : never },
    oldValues: { [K in keyof T]: T[ K ] extends WatchSource<infer V> ? V : never },
    onCleanup: (cleanup: () => void) => void,
  ) => void,
  options?: WatchOptions,
): () => void;
export function watch(
  source: WatchSource<unknown> | readonly WatchSource<unknown>[],
  callback: WatchCallbackLike,
  options?: WatchOptions,
): () => void {
  // The overloads guarantee the callback matches the source shape; the runtime
  // implementation only forwards values, so this is a boundary cast, not `any`.
  return ensure().watch(
    source,
    callback as unknown as (value: unknown, oldValue: unknown, onCleanup: (cleanup: () => void) => void) => void,
    options,
  );
}

export function watchEffect(effect: () => void): () => void {
  return ensure().watchEffect(effect);
}

export function nextTick<T = void>(callback?: () => T): Promise<T> {
  return ensure().nextTick(callback);
}

export function getCurrentInstance(): unknown {
  return ensure().getCurrentInstance();
}

export function onMounted(callback: () => void): void {
  ensure().onMounted(callback);
}

export function onUnmounted(callback: () => void): void {
  ensure().onUnmounted(callback);
}
