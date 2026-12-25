import type { VirtualListEngine, VirtualListProps, VirtualListSnapshot } from './list-engine';
import type { ReactivityInstance } from './reactivity-ambient';

import { DefaultReactivity } from './default-reactivity';
import { createListEngine } from './list-engine';

export type {
  VirtualListEngine,
  VirtualListItem,
  VirtualListProps,
  VirtualListRange,
  VirtualListReturn,
  VirtualListScrollOptions,
  VirtualListSnapshot,
} from './list-engine';

export interface CreateVirtualListOptions {
  reactivity?: ReactivityInstance;
}

/**
 * Minimal single-axis virtual list with the built-in reactivity.
 *
 * Framework adapters should call `createListEngine` from
 * `@pdanpdan/virtual-scroll-core/list-engine` with their own reactivity so the
 * default implementation stays out of their bundles.
 */
export function createVirtualList<T = unknown>(
  initialProps: VirtualListProps<T>,
  options: CreateVirtualListOptions = {},
): VirtualListEngine<T> {
  const reactivity = options.reactivity ?? new DefaultReactivity();
  const engine = createListEngine(initialProps, reactivity);
  const createSnapshot = (): VirtualListSnapshot<T> => ({
    renderedItems: engine.renderedItems.value,
    totalSize: engine.totalSize.value,
    scrollOffset: engine.scrollOffset.value,
    viewportSize: engine.viewportSize.value,
    range: engine.range.value,
    isScrolling: engine.isScrolling.value,
  });
  let cachedSnapshot: VirtualListSnapshot<T> | undefined;
  let cachedVersion = -1;
  return {
    ...engine,
    getSnapshot: () => {
      const version = reactivity.getVersion?.() ?? -1;
      if (version !== cachedVersion || !cachedSnapshot) {
        cachedVersion = version;
        cachedSnapshot = createSnapshot();
      }
      return cachedSnapshot;
    },
    subscribe: (listener) => reactivity.subscribe?.(listener) ?? (() => {}),
    mount: () => reactivity.mount?.(),
    unmount: () => reactivity.unmount?.(),
  };
}
