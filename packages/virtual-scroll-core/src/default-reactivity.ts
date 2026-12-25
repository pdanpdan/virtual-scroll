/**
 * The built-in, host-independent {@link ReactivityInstance} implementation.
 *
 * Deliberately small: it tracks dependencies while an effect runs, batches
 * effect runs and subscriber notifications into a microtask, and supports the
 * `immediate` and `flush: 'sync'` watch options the engine uses. It is not a
 * general-purpose reactive system and is only bundled by vanilla core and the
 * React adapter; framework adapters provide their own primitives.
 */

import type { ComputedRef, ReactivityInstance, Ref, UnwrapNestedRefs, WatchFlush, WatchOptions, WatchSource } from './reactivity-ambient';

import { isRef } from './reactivity-ambient';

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
  declare readonly __computed: true;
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

  ref<T>(value: T): Ref<T> {
    return new DefaultSignal(value, this);
  }

  shallowRef<T>(value: T): Ref<T> {
    return new DefaultSignal(value, this);
  }

  computed<T>(getter: () => T): ComputedRef<T> {
    return new DefaultComputed(getter);
  }

  reactive<T extends object>(target: T): UnwrapNestedRefs<T> {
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
  }

  watch(
    source: WatchSource<unknown> | readonly WatchSource<unknown>[],
    callback: (value: unknown, oldValue: unknown, onCleanup: (cleanup: () => void) => void) => void,
    options: WatchOptions = {},
  ): () => void {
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
  }

  watchEffect(effect: () => void): () => void {
    const runner = this.register(effect, undefined);
    runner.effect.run();
    return runner.stop;
  }

  nextTick<T = void>(callback?: () => T): Promise<T> {
    return Promise.resolve().then(() => {
      this.flush();
      return (callback
        ? callback()
        : undefined) as T;
    });
  }

  getCurrentInstance(): unknown {
    return this;
  }

  onMounted(callback: () => void): void {
    this.mounted.push(callback);
  }

  onUnmounted(callback: () => void): void {
    this.unmounted.push(callback);
  }

  mount(): void {
    if (this.mountedRan) {
      return;
    }
    this.mountedRan = true;
    for (const callback of this.mounted) {
      callback();
    }
  }

  unmount(): void {
    for (const callback of this.unmounted) {
      callback();
    }
    for (const effect of this.effects) {
      effect.stop();
    }
    this.effects.clear();
    this.listeners.clear();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getVersion(): number {
    return this.version;
  }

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
