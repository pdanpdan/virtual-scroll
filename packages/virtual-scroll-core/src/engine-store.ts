/**
 * Host-facing store surface for the framework-independent engine.
 *
 * Kept separate from `engine-core.ts` so adapters that only need the reactive
 * engine (Vue) do not bundle snapshot caching or the `getVersion` fallback.
 */

import type { ReactiveVirtualScrollEngine, VirtualScrollEngine, VirtualScrollSnapshot } from './engine-core';
import type { ReactivityInstance } from './reactivity-ambient';

/**
 * Adds snapshots, subscriptions and lifecycle control to a reactive engine.
 *
 * @param engine - The reactive engine produced by `createReactiveEngine`.
 * @param reactivity - The host reactivity instance driving change versions.
 */
export function attachEngineStore<T = unknown>(
  engine: ReactiveVirtualScrollEngine<T>,
  reactivity: ReactivityInstance,
): VirtualScrollEngine<T> {
  let cachedSnapshot: VirtualScrollSnapshot<T> | undefined;
  let cachedVersion = -1;

  const createSnapshot = (): VirtualScrollSnapshot<T> => ({
    renderedItems: engine.renderedItems.value,
    totalWidth: engine.totalWidth.value,
    totalHeight: engine.totalHeight.value,
    renderedWidth: engine.renderedWidth.value,
    renderedHeight: engine.renderedHeight.value,
    renderedVirtualWidth: engine.renderedVirtualWidth.value,
    renderedVirtualHeight: engine.renderedVirtualHeight.value,
    scrollDetails: engine.scrollDetails.value,
    columnRange: engine.columnRange.value,
    isHydrated: engine.isHydrated.value,
    isWindowContainer: engine.isWindowContainer.value,
    isRtl: engine.isRtl.value,
    scaleX: engine.scaleX.value,
    scaleY: engine.scaleY.value,
    componentOffset: { x: engine.componentOffset.x, y: engine.componentOffset.y },
    scrollbarOffset: { x: engine.scrollbarOffset.x, y: engine.scrollbarOffset.y },
    scrollCorrection: { x: engine.scrollCorrection.value.x, y: engine.scrollCorrection.value.y },
  });

  return {
    ...engine,
    getSnapshot: () => {
      if (!reactivity.getVersion) {
        return createSnapshot();
      }
      const version = reactivity.getVersion();
      if (version !== cachedVersion || !cachedSnapshot) {
        cachedVersion = version;
        cachedSnapshot = createSnapshot();
      }
      return cachedSnapshot;
    },
    subscribe: (listener: () => void) => reactivity.subscribe?.(listener) ?? (() => {}),
    mount: () => reactivity.mount?.(),
    unmount: () => reactivity.unmount?.(),
  };
}
