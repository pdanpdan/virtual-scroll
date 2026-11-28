/**
 * Framework-independent reactivity used by the virtual scroll engine.
 *
 * The engine only needs a small slice of the reactive model familiar from Vue:
 * refs, lazy computeds, shallow-reactive objects, `watch`/`watchEffect` and a
 * tick after the host framework has rendered. Adapters can inject their own
 * implementation (the Vue adapter passes Vue's own primitives) through
 * {@link ReactivityInstance}; without one the lightweight implementation below
 * is used.
 *
 * The default implementation is deliberately small: it tracks dependencies while
 * an effect runs, batches effect runs and subscriber notifications into a
 * microtask, and supports the `immediate` and `flush: 'sync'` watch options the
 * engine uses. It is not a general-purpose reactive system.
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
 * lifecycle), so an instance can stay stateless — the Vue adapter passes Vue's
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

/* -------------------------------- Plumbing --------------------------------- */

interface ReactiveEffect {
  run: () => void;
  schedule: () => void;
  stop: () => void;
  active: boolean;
  deps: Set<Set<ReactiveEffect>>;
}

type Dep = Set<ReactiveEffect>;

/** Effects run while this is set. Only one dependency collector is active at a time. */
let activeEffect: ReactiveEffect | null = null;

function track(dep: Dep): void {
  if (activeEffect) {
    dep.add(activeEffect);
    activeEffect.deps.add(dep);
  }
}

function trigger(dep: Dep): void {
  // Copy first: an effect run can add or remove dependencies. Stopped effects
  // are removed from every dep by `stop`, so the copy only holds live ones.
  for (const effect of [ ...dep ]) {
    effect.schedule();
  }
}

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

/* ------------------------------- Default impl ------------------------------- */

class DefaultSignal<T> implements Ref<T> {
  private readonly dep: Dep = new Set();
  private inner: T;

  constructor(
    value: T,
    private readonly instance: DefaultReactivity,
  ) {
    this.inner = value;
  }

  get value(): T {
    track(this.dep);
    return this.inner;
  }

  set value(next: T) {
    if (Object.is(next, this.inner)) {
      return;
    }
    this.inner = next;
    this.instance.changed();
    trigger(this.dep);
  }
}

class DefaultComputed<T> implements ComputedRef<T> {
  readonly __computed = true as const;
  private readonly dependents: Dep = new Set();
  private readonly runner: ReactiveEffect;
  private dirty = true;
  private cached!: T;

  constructor(getter: () => T) {
    this.runner = createEffect(() => {
      this.cached = getter();
    }, () => {
      if (!this.dirty) {
        this.dirty = true;
        trigger(this.dependents);
      }
    });
  }

  get value(): T {
    if (activeEffect) {
      this.dependents.add(activeEffect);
      activeEffect.deps.add(this.dependents);
    }
    if (this.dirty) {
      this.runner.run();
      this.dirty = false;
    }
    return this.cached;
  }
}

function createEffect(fn: () => void, scheduler: () => void): ReactiveEffect {
  const effect: ReactiveEffect = {
    active: true,
    deps: new Set(),
    run: () => {
      for (const dep of effect.deps) {
        dep.delete(effect);
      }
      effect.deps.clear();
      const previous = activeEffect;
      activeEffect = effect;
      try {
        fn();
      } finally {
        activeEffect = previous;
      }
    },
    schedule: scheduler,
    stop: () => {
      effect.active = false;
      for (const dep of effect.deps) {
        dep.delete(effect);
      }
      effect.deps.clear();
    },
  };
  return effect;
}

/**
 * The default host-independent implementation of {@link ReactivityInstance}.
 *
 * One instance belongs to one engine: its effects, subscribers and lifecycle
 * callbacks are isolated from every other engine.
 */
export class DefaultReactivity implements ReactivityInstance {
  private readonly effects = new Set<ReactiveEffect>();
  private readonly pending = new Set<ReactiveEffect>();
  private readonly mounted: Array<() => void> = [];
  private readonly unmounted: Array<() => void> = [];
  private readonly listeners = new Set<() => void>();
  private scheduled = false;
  private mountedRan = false;
  private version = 0;

  readonly ref = <T>(value: T): Ref<T> => new DefaultSignal(value, this);

  readonly shallowRef = <T>(value: T): Ref<T> => new DefaultSignal(value, this);

  readonly computed = <T>(getter: () => T): ComputedRef<T> => new DefaultComputed(getter);

  readonly reactive = <T extends object>(target: T): UnwrapNestedRefs<T> => {
    const signals = new Map<PropertyKey, Ref<unknown>>();
    return new Proxy(target, {
      get: (object, key, receiver) => {
        const descriptor = Reflect.getOwnPropertyDescriptor(object, key);
        // Accessors and non-configurable own properties stay untouched.
        if (descriptor && !descriptor.configurable && !descriptor.writable && descriptor.get) {
          return Reflect.get(object, key, receiver);
        }
        let signal = signals.get(key);
        if (!signal) {
          const value = Reflect.get(object, key, receiver);
          signal = isRef(value)
            ? value
            : new DefaultSignal(value, this);
          signals.set(key, signal);
        }
        return signal.value;
      },
      set: (object, key, value) => {
        const signal = signals.get(key);
        if (signal && isRef(signal)) {
          signal.value = value;
        } else {
          signals.set(key, new DefaultSignal(value, this));
          this.changed();
        }
        Reflect.set(object, key, value);
        return true;
      },
    }) as UnwrapNestedRefs<T>;
  };

  watch = (
    source: WatchSource<unknown> | readonly WatchSource<unknown>[],
    callback: (value: unknown, oldValue: unknown, onCleanup: (cleanup: () => void) => void) => void,
    options: WatchOptions = {},
  ): (() => void) => {
    const sources = Array.isArray(source)
      ? source as readonly WatchSource<unknown>[]
      : [ source as WatchSource<unknown> ];
    const multi = Array.isArray(source);
    const getters = sources.map((item) => (typeof item === 'function'
      ? item as () => unknown
      : () => item.value));
    let initialized = false;
    let oldValues: unknown[] = [];
    let cleanup: (() => void) | undefined;
    const onCleanup = (fn: () => void): void => {
      cleanup = fn;
    };
    const invoke = (value: unknown, previous: unknown): void => {
      cleanup?.();
      cleanup = undefined;
      // The third argument matches the Vue watcher contract used by masonry.
      (callback as unknown as (v: unknown, o: unknown, c: (fn: () => void) => void) => void)(value, previous, onCleanup);
    };

    const stop = this.register(() => {
      const values = getters.map((getter) => getter());
      if (!initialized) {
        initialized = true;
        oldValues = values;
        if (options.immediate) {
          invoke(multi ? values : values[ 0 ], undefined);
        }
        return;
      }
      const changed = values.length !== oldValues.length
        || values.some((value, index) => !Object.is(value, oldValues[ index ]));
      if (changed) {
        const previous = oldValues;
        oldValues = values;
        invoke(multi ? values : values[ 0 ], multi ? previous : previous[ 0 ]);
      }
    }, options.flush);
    stop.effect.run();
    return () => {
      cleanup?.();
      stop.stop();
    };
  };

  watchEffect = (effect: () => void): (() => void) => {
    const runner = this.register(effect, undefined);
    runner.effect.run();
    return runner.stop;
  };

  nextTick = <T = void>(callback?: () => T): Promise<T> => Promise.resolve().then(() => {
    this.flush();
    return (callback
      ? callback()
      : undefined) as T;
  });

  getCurrentInstance = (): unknown => this;

  onMounted = (callback: () => void): void => {
    this.mounted.push(callback);
  };

  onUnmounted = (callback: () => void): void => {
    this.unmounted.push(callback);
  };

  mount = (): void => {
    if (this.mountedRan) {
      return;
    }
    this.mountedRan = true;
    for (const callback of this.mounted) {
      callback();
    }
  };

  unmount = (): void => {
    for (const callback of this.unmounted) {
      callback();
    }
    for (const effect of this.effects) {
      effect.stop();
    }
    this.effects.clear();
    this.listeners.clear();
  };

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getVersion = (): number => this.version;

  /** Marks a change: bumps the version and schedules effects/subscribers. */
  changed(): void {
    this.version++;
    this.scheduleFlush();
  }

  private enqueue(effect: ReactiveEffect): void {
    this.pending.add(effect);
    this.scheduleFlush();
  }

  private scheduleFlush(): void {
    if (this.scheduled) {
      return;
    }
    this.scheduled = true;
    queueMicrotask(() => {
      this.scheduled = false;
      this.flush();
      for (const listener of this.listeners) {
        listener();
      }
    });
  }

  private flush(): void {
    const pending = [ ...this.pending ];
    this.pending.clear();
    for (const effect of pending) {
      if (effect.active) {
        effect.run();
      }
    }
  }

  private register(fn: () => void, flush: WatchFlush | undefined): { effect: ReactiveEffect; stop: () => void; } {
    const effect = createEffect(fn, () => {
      if (flush === 'sync') {
        effect.run();
      } else {
        this.enqueue(effect);
      }
    });
    this.effects.add(effect);
    return {
      effect,
      stop: () => {
        effect.stop();
        this.effects.delete(effect);
      },
    };
  }
}

/* ------------------------------ Ambient instance ----------------------------- */

let ambient: ReactivityInstance = new DefaultReactivity();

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

/** The reactivity instance currently in scope. */
export function getReactivity(): ReactivityInstance {
  return ambient;
}

/* -------------------------------- Public API -------------------------------- */

export function ref<T>(value: T): Ref<T> {
  return ambient.ref(value);
}

export function shallowRef<T>(value: T): Ref<T> {
  return ambient.shallowRef(value);
}

export function computed<T>(getter: () => T): ComputedRef<T> {
  return ambient.computed(getter);
}

export function reactive<T extends object>(target: T): UnwrapNestedRefs<T> {
  return ambient.reactive(target);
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
  return ambient.watch(
    source,
    callback as unknown as (value: unknown, oldValue: unknown, onCleanup: (cleanup: () => void) => void) => void,
    options,
  );
}

export function watchEffect(effect: () => void): () => void {
  return ambient.watchEffect(effect);
}

export function nextTick<T = void>(callback?: () => T): Promise<T> {
  return ambient.nextTick(callback);
}

export function getCurrentInstance(): unknown {
  return ambient.getCurrentInstance();
}

export function onMounted(callback: () => void): void {
  ambient.onMounted(callback);
}

export function onUnmounted(callback: () => void): void {
  ambient.onUnmounted(callback);
}
