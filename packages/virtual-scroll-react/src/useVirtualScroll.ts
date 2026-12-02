import type {
  VirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollProps,
  VirtualScrollSnapshot,
} from '@pdanpdan/virtual-scroll-core';

import { createVirtualScroll, useCoordinateScalingExtension, useRtlExtension } from '@pdanpdan/virtual-scroll-core';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

function sameProps<T>(a: VirtualScrollProps<T>, b: VirtualScrollProps<T>): boolean {
  const keys = Object.keys(a) as Array<keyof VirtualScrollProps<T>>;
  if (keys.length !== Object.keys(b).length) {
    return false;
  }
  for (const key of keys) {
    const left = a[ key ];
    const right = b[ key ];
    if (Object.is(left, right)) {
      if (key === 'items' && Array.isArray(left) && Array.isArray(right) && left.length !== right.length) {
        return false;
      }
      continue;
    }
    return false;
  }
  return true;
}

/** Live snapshot plus the engine that produced it. */
export interface UseVirtualScrollResult<T = unknown> extends VirtualScrollSnapshot<T> {
  /** The underlying framework-independent engine. */
  engine: VirtualScrollEngine<T>;
  /** Pushes new props without recreating the engine. */
  setProps: (props: VirtualScrollProps<T>) => void;
}

/**
 * React adapter for the framework-independent virtual scroll engine.
 *
 * State is read through `useSyncExternalStore`, so every scroll, measurement
 * and prop change re-renders with a stable snapshot. Call it from a component;
 * the engine mounts after commit and unmounts with the component.
 */
export function useVirtualScroll<T = unknown>(
  props: VirtualScrollProps<T>,
  extensions: VirtualScrollExtension<T>[] = [],
): UseVirtualScrollResult<T> {
  const [ resolvedExtensions ] = useState(() => [
    useRtlExtension<T>(),
    useCoordinateScalingExtension<T>(),
    ...extensions.filter((extension) => extension.name !== 'rtl' && extension.name !== 'coordinate-scaling'),
  ]);
  const propsRef = useRef(props);
  propsRef.current = props;

  const [ engine ] = useState(() => createVirtualScroll<T>(propsRef.current, resolvedExtensions));
  const snapshot = useSyncExternalStore(
    engine.subscribe,
    engine.getSnapshot,
    engine.getSnapshot,
  );

  // Push only real changes: a parent re-render passes a new props object with
  // the same values, and replacing it unconditionally would notify the engine
  // on every render.
  const lastProps = useRef<VirtualScrollProps<T> | null>(null);
  useEffect(() => {
    const next = propsRef.current;
    if (!lastProps.current || !sameProps(lastProps.current, next)) {
      lastProps.current = next;
      engine.updateProps(next);
    }
  });

  useEffect(() => {
    engine.mount();
    return () => engine.unmount();
  }, [ engine ]);

  return useMemo(() => ({
    ...snapshot,
    engine,
    setProps: engine.updateProps,
  }), [ snapshot, engine ]);
}
