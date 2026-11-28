import type { VueRefs } from '../reactivity';
import type {
  UseVirtualScrollReturn as CoreUseVirtualScrollReturn,
  VirtualScrollEngine as CoreVirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollProps,
} from '@pdanpdan/virtual-scroll-core';
import type { MaybeRefOrGetter } from 'vue';

import { createEngine } from '@pdanpdan/virtual-scroll-core/engine-core';
import { toValue, watch } from 'vue';

import { vueReactivity } from '../reactivity';

export type UseVirtualScrollReturn<T = unknown> = VueRefs<CoreUseVirtualScrollReturn<T>>;
export type VirtualScrollEngine<T = unknown> = VueRefs<CoreVirtualScrollEngine<T>>;

/**
 * Vue adapter for the framework-independent virtual scroll engine.
 *
 * The engine itself lives in `@pdanpdan/virtual-scroll-core`; this wrapper runs
 * it with Vue's reactivity and keeps it in sync with a reactive props source.
 * The returned refs and computeds are ordinary Vue values.
 *
 * @param propsInput - The configuration properties: a reactive object, a Ref or a getter.
 * @param extensions - Optional list of extensions (RTL, snapping, sticky, …).
 * @see VirtualScrollProps
 */
export function useVirtualScroll<T = unknown>(
  propsInput: MaybeRefOrGetter<VirtualScrollProps<T>>,
  extensions: VirtualScrollExtension<T>[] = [],
): VirtualScrollEngine<T> {
  const engine = createEngine<T>(toValue(propsInput), extensions, vueReactivity) as unknown as VirtualScrollEngine<T>;

  /**
   * The engine owns a plain props value; Vue pushes changes in. Reading every
   * field (plus `items.length`) makes the watcher fire for in-place array
   * mutations without walking the dataset deeply.
   */
  const readProps = () => {
    const props = toValue(propsInput);
    return [
      props,
      props.items,
      props.items.length,
      props.itemSize,
      props.direction,
      props.bufferBefore,
      props.bufferAfter,
      props.container,
      props.hostElement,
      props.hostRef,
      props.ssrRange,
      props.columnCount,
      props.columnWidth,
      props.scrollPaddingStart,
      props.scrollPaddingEnd,
      props.flowPaddingStart,
      props.flowPaddingEnd,
      props.stickyStart,
      props.stickyEnd,
      props.gap,
      props.columnGap,
      props.stickyIndices,
      props.loadDistance,
      props.loading,
      props.restoreScrollOnPrepend,
      props.initialScrollIndex,
      props.initialScrollAlign,
      props.defaultItemSize,
      props.defaultColumnWidth,
      props.debug,
      props.snap,
    ] as const;
  };

  watch(readProps, () => {
    engine.updateProps(toValue(propsInput));
  }, { immediate: true });

  return engine;
}
