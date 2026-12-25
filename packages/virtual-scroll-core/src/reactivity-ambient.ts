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

/* --------------------------- Adapter reactivity ---------------------------- */

/** Native reactive primitives a framework adapter maps onto its own runtime. */
export interface FrameworkPrimitives {
  /** Creates a writable signal; `get`/`set` are the framework accessors. */
  createSignal: <T>(initial: T) => { get: () => T; set: (next: T) => void; };
  /** Creates a derived value; the returned getter yields the current value. */
  createComputed?: <T>(getter: () => T) => () => T;
  /** Host tick; defaults to a microtask. */
  nextTick?: <T = void>(callback?: () => T) => Promise<T>;
  /** Runs `fn` inside the framework's reactive owner/scope. */
  runInScope?: <T>(fn: () => T) => T;
  /** Releases the framework reactive scope on unmount. */
  dispose?: () => void;
}

interface AdapterWatcher {
  sync: boolean;
  stopped: boolean;
  notify: () => void;
  stop: () => void;
}

interface AdapterDependency {
  dependents: Set<AdapterComputedState>;
}

interface AdapterComputedState extends AdapterDependency {
  deps: Set<AdapterDependency>;
  dirty: boolean;
}

/**
 * Builds a {@link ReactivityInstance} from a framework's native primitives.
 *
 * Every engine state change flows through a ref setter created here, so the
 * instance owns the change notification: `flush: 'sync'` watchers run inline,
 * everything else (batched watchers, effects, subscribers) runs in one
 * microtask. Getters are read directly on each change, which avoids creating
 * framework scopes after construction.
 */
export function createAdapterReactivity(primitives: FrameworkPrimitives): ReactivityInstance {
  const inScope = <T>(fn: () => T): T => (primitives.runInScope
    ? primitives.runInScope(fn)
    : fn());
  const watchers = new Set<AdapterWatcher>();
  const effects = new Set<{ stopped: boolean; run: () => void; }>();
  const listeners = new Set<() => void>();
  const mounted: Array<() => void> = [];
  const unmounted: Array<() => void> = [];
  let version = 0;
  let scheduled = false;
  let mountedRan = false;
  let disposed = false;
  let activeComputed: AdapterComputedState | null = null;

  const markDirty = (state: AdapterComputedState): void => {
    if (state.dirty) {
      return;
    }
    state.dirty = true;
    for (const dependent of state.dependents) {
      markDirty(dependent);
    }
  };

  const scheduleFlush = () => {
    if (scheduled) {
      return;
    }
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      if (disposed) {
        return;
      }
      for (const entry of [ ...watchers ]) {
        if (!entry.stopped && !entry.sync) {
          entry.notify();
        }
      }
      for (const entry of [ ...effects ]) {
        if (!entry.stopped) {
          entry.run();
        }
      }
      for (const listener of [ ...listeners ]) {
        listener();
      }
    });
  };

  const onWrite = () => {
    version++;
    for (const entry of [ ...watchers ]) {
      if (!entry.stopped && entry.sync) {
        entry.notify();
      }
    }
    scheduleFlush();
  };

  const createRef = <T>(initial: T): Ref<T> => {
    const signal = inScope(() => primitives.createSignal(initial));
    let current = initial;
    const dependency: AdapterDependency = {
      dependents: new Set(),
    };
    return {
      get value() {
        signal.get();
        if (activeComputed) {
          activeComputed.deps.add(dependency);
          dependency.dependents.add(activeComputed);
        }
        return current;
      },
      set value(next: T) {
        if (Object.is(current, next)) {
          return;
        }
        current = next;
        signal.set(next);
        for (const dependent of dependency.dependents) {
          markDirty(dependent);
        }
        onWrite();
      },
    };
  };

  const nextTick = <T = void>(callback?: () => T): Promise<T> => (primitives.nextTick
    ? primitives.nextTick(callback)
    : Promise.resolve().then(() => callback?.() as T));

  const instance: ReactivityInstance = {
    ref: createRef,
    shallowRef: createRef,
    computed: <T>(getter: () => T): ComputedRef<T> => {
      let computedRef: Ref<T>;
      if (primitives.createComputed) {
        const nativeComputed = primitives.createComputed;
        const memo = inScope(() => nativeComputed(getter));
        computedRef = {
          get value() {
            return memo();
          },
        };
      } else {
        // Frameworks whose derived values update asynchronously (Solid 2)
        // need self-consistent synchronous reads: track actual dependencies
        // and cache until one of them changes.
        const state: AdapterComputedState = {
          dependents: new Set(),
          deps: new Set(),
          dirty: true,
        };
        let cachedValue: T;
        const recompute = () => {
          for (const dep of state.deps) {
            dep.dependents.delete(state);
          }
          state.deps.clear();
          const previous = activeComputed;
          activeComputed = state;
          try {
            cachedValue = getter();
          } finally {
            activeComputed = previous;
          }
          state.dirty = false;
        };
        computedRef = {
          get value() {
            if (activeComputed) {
              activeComputed.deps.add(state);
              state.dependents.add(activeComputed);
            }
            if (state.dirty) {
              recompute();
            }
            return cachedValue;
          },
        };
      }
      return computedRef as ComputedRef<T>;
    },
    reactive: <T extends object>(target: T): UnwrapNestedRefs<T> => new Proxy(target, {
      get: (object, key, receiver) => {
        const value = Reflect.get(object, key, receiver) as unknown;
        return isRef(value)
          ? value.value
          : value;
      },
      set: (object, key, value) => {
        const current = Reflect.get(object, key, object) as unknown;
        if (isRef(current)) {
          current.value = value;
          return true;
        }
        const result = Reflect.set(object, key, value);
        onWrite();
        return result;
      },
    }) as UnwrapNestedRefs<T>,
    watch: (source, callback, options = {}) => {
      const multi = Array.isArray(source);
      const sources = multi
        ? source as readonly WatchSource<unknown>[]
        : [ source as WatchSource<unknown> ];
      const getters = sources.map((item) => (typeof item === 'function'
        ? item as () => unknown
        : () => (item as Ref<unknown>).value));
      let initialized = false;
      let oldValues: unknown[] = [];
      let cleanup: (() => void) | undefined;
      const onCleanup = (newCleanup: () => void) => {
        cleanup = newCleanup;
      };
      const invoke = (value: unknown, previous: unknown) => {
        cleanup?.();
        cleanup = undefined;
        callback(value, previous, onCleanup);
      };
      const entry: AdapterWatcher = {
        sync: options.flush === 'sync',
        stopped: false,
        notify: () => {
          const values = getters.map((getter) => getter());
          if (!initialized) {
            initialized = true;
            oldValues = values;
            if (options.immediate) {
              invoke(multi ? values : values[ 0 ], undefined);
            }
            return;
          }
          const changed = values.some((value, index) => !Object.is(value, oldValues[ index ]));
          if (changed) {
            const previous = oldValues;
            oldValues = values;
            invoke(multi ? values : values[ 0 ], multi ? previous : previous[ 0 ]);
          }
        },
        stop: () => {
          entry.stopped = true;
          watchers.delete(entry);
          cleanup?.();
          cleanup = undefined;
        },
      };
      watchers.add(entry);
      entry.notify();
      return entry.stop;
    },
    watchEffect: (effect) => {
      const entry = { stopped: false, run: effect };
      effects.add(entry);
      effect();
      return () => {
        entry.stopped = true;
        effects.delete(entry);
      };
    },
    nextTick,
    getCurrentInstance: () => instance,
    onMounted: (callback) => {
      mounted.push(callback);
    },
    onUnmounted: (callback) => {
      unmounted.push(callback);
    },
    mount: () => {
      if (mountedRan) {
        return;
      }
      mountedRan = true;
      for (const callback of [ ...mounted ]) {
        callback();
      }
    },
    unmount: () => {
      if (disposed) {
        return;
      }
      disposed = true;
      for (const callback of [ ...unmounted ]) {
        callback();
      }
      for (const entry of [ ...watchers ]) {
        entry.stop();
      }
      watchers.clear();
      effects.clear();
      listeners.clear();
      primitives.dispose?.();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getVersion: () => version,
  };

  return instance;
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

export function getCurrentInstance(): unknown {
  return getReactivity().getCurrentInstance();
}

export function onMounted(callback: () => void): void {
  getReactivity().onMounted(callback);
}

export function onUnmounted(callback: () => void): void {
  getReactivity().onUnmounted(callback);
}
