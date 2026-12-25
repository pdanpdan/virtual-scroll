/**
 * Ambient reactivity plumbing shared by the engine and all feature modules.
 *
 * The engine only needs a small slice of the reactive model familiar from Vue:
 * refs, lazy computeds, shallow-reactive objects, `watch`/`watchEffect` and a
 * tick after the host framework has rendered. Adapters inject their own
 * implementation through {@link ReactivityInstance}; this module holds the
 * types, the pure helpers and the ambient dispatchers, with zero top-level side
 * effects so adapters can tree-shake the default implementation away.
 */

/* ----------------------------------- Types ---------------------------------- */

/** A writable value container. Structurally compatible with a Vue `Ref`. */
export interface Ref<T = unknown> {
  value: T;
}

/** A read-only (derived) value container. */
export interface ComputedRef<T = unknown> extends Ref<T> {
  readonly value: T;
  /** Distinguishes derived refs from writable ones for adapter type mapping. */
  readonly __computed: true;
}

/** A value, a ref, or a getter returning the value. */
export type MaybeRef<T> = T | Ref<T>;

/** A value, a ref, or a getter returning the value. */
export type MaybeRefOrGetter<T> = T | Ref<T> | (() => T);

/** Sources accepted by {@link watch}. */
export type WatchSource<T> = Ref<T> | ComputedRef<T> | (() => T);

/** Flush timing of a watcher, mirroring the Vue option the engine relies on. */
export type WatchFlush = 'pre' | 'post' | 'sync';

/** Options accepted by {@link watch}. */
export interface WatchOptions {
  /** Run the callback immediately with the current value. */
  immediate?: boolean;
  /** Kept for API compatibility; the engine does not rely on deep traversal. */
  deep?: boolean;
  /** `sync` runs the callback in the same tick as the change. */
  flush?: WatchFlush;
}

/** Unwraps refs in a reactive object, matching Vue's `UnwrapNestedRefs`. */
export type UnwrapNestedRefs<T> = T extends Ref<infer V>
  ? V
  : T extends object
    ? { [K in keyof T]: UnwrapNestedRefs<T[ K ]> }
    : T;

/**
 * Host framework capabilities the engine uses.
 *
 * Every method is called during engine construction (or in the adapter's
 * lifecycle), so an instance can stay stateless; the Vue adapter passes Vue's
 * own functions directly.
 */
export interface ReactivityInstance {
  ref: <T>(value: T) => Ref<T>;
  shallowRef: <T>(value: T) => Ref<T>;
  computed: <T>(getter: () => T) => ComputedRef<T>;
  reactive: <T extends object>(target: T) => UnwrapNestedRefs<T>;
  watch: (
    source: WatchSource<unknown> | readonly WatchSource<unknown>[],
    callback: (value: unknown, oldValue: unknown, onCleanup: (cleanup: () => void) => void) => void,
    options?: WatchOptions,
  ) => () => void;
  watchEffect: (effect: () => void) => () => void;
  nextTick: <T = void>(callback?: () => T) => Promise<T>;
  getCurrentInstance: () => unknown;
  onMounted: (callback: () => void) => void;
  onUnmounted: (callback: () => void) => void;
  /** Runs mount callbacks. Framework instances leave this out (lifecycle owns it). */
  mount?: () => void;
  /** Stops effects and runs unmount callbacks. Leave out in framework instances. */
  unmount?: () => void;
  /** Notifies after any tracked change (batched). Leave out in framework instances. */
  subscribe?: (listener: () => void) => () => void;
  /** Monotonic change counter used to cache snapshots. */
  getVersion?: () => number;
}

/* -------------------------------- Pure helpers ------------------------------- */

/** Detects a ref-like container without importing framework internals. */
export function isRef<T = unknown>(value: unknown): value is Ref<T> {
  return typeof value === 'object'
    && value !== null
    && 'value' in value
    && !Array.isArray(value);
}

/** Reads a value, ref or getter. */
export function toValue<T>(source: MaybeRefOrGetter<T>): T {
  if (typeof source === 'function') {
    return (source as () => T)();
  }
  return isRef<T>(source)
    ? source.value
    : source;
}

/** Reads a ref's value; identity for plain values. */
export function unref<T>(source: MaybeRef<T>): T {
  return isRef<T>(source)
    ? source.value
    : source;
}

/* ------------------------------ Ambient instance ----------------------------- */

/** The reactivity instance currently in scope, if any. */
let ambient: ReactivityInstance | undefined;

/**
 * Runs `fn` with `instance` as the reactivity provider.
 *
 * Engine construction is synchronous and creates every signal, computed and
 * watcher it will ever need, so scoping the provider to the constructor is
 * enough. Framework adapters call this through their own engine wrapper.
 */
export function withReactivity<T>(instance: ReactivityInstance, fn: () => T): T {
  const previous = ambient;
  ambient = instance;
  try {
    return fn();
  } finally {
    ambient = previous;
  }
}

/** The reactivity instance currently in scope, or `undefined` outside a scope. */
export function getAmbientReactivity(): ReactivityInstance | undefined {
  return ambient;
}

/**
 * Installs `instance` as the ambient reactivity when none is in scope and
 * returns whichever instance is active. Used by the default barrel to lazily
 * create the built-in fallback without a top-level initializer.
 */
export function setAmbientFallback(instance: ReactivityInstance): ReactivityInstance {
  ambient ??= instance;
  return ambient;
}

/** The reactivity instance currently in scope; throws outside `withReactivity`. */
export function getReactivity(): ReactivityInstance {
  if (!ambient) {
    throw new Error('No active ReactivityInstance; wrap in withReactivity() or import from @pdanpdan/virtual-scroll-core/reactivity');
  }
  return ambient;
}

/* -------------------------------- Public API -------------------------------- */

export function ref<T>(value: T): Ref<T> {
  return getReactivity().ref(value);
}

export function shallowRef<T>(value: T): Ref<T> {
  return getReactivity().shallowRef(value);
}

export function computed<T>(getter: () => T): ComputedRef<T> {
  return getReactivity().computed(getter);
}

export function reactive<T extends object>(target: T): UnwrapNestedRefs<T> {
  return getReactivity().reactive(target);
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
  return getReactivity().watch(
    source,
    callback as unknown as (value: unknown, oldValue: unknown, onCleanup: (cleanup: () => void) => void) => void,
    options,
  );
}

export function watchEffect(effect: () => void): () => void {
  return getReactivity().watchEffect(effect);
}

export function nextTick<T = void>(callback?: () => T): Promise<T> {
  return getReactivity().nextTick(callback);
}

export function getCurrentInstance(): unknown {
  return getReactivity().getCurrentInstance();
}

export function onMounted(callback: () => void): void {
  getReactivity().onMounted(callback);
}

export function onUnmounted(callback: () => void): void {
  getReactivity().onUnmounted(callback);
}
