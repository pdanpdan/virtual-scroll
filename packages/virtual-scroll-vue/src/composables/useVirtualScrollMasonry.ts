import type { VueRefs } from '../reactivity';
import type {
  MaybeRefOrGetter,
  VirtualScrollMasonryProps,
} from '@pdanpdan/virtual-scroll-core';
import type {
  UseVirtualScrollMasonryReturn as CoreUseVirtualScrollMasonryReturn,
} from '@pdanpdan/virtual-scroll-core/internal';

import { useVirtualScrollMasonry as createMasonry } from '@pdanpdan/virtual-scroll-core/internal';

import { withVueReactivity } from '../reactivity';

export type { UseVirtualScrollMasonryInternalState } from '@pdanpdan/virtual-scroll-core/internal';

export type UseVirtualScrollMasonryReturn<T = unknown> = VueRefs<CoreUseVirtualScrollMasonryReturn<T>>;

/** Vue-bound masonry engine. */
export function useVirtualScrollMasonry<T = unknown>(
  propsInput: MaybeRefOrGetter<VirtualScrollMasonryProps<T>>,
): UseVirtualScrollMasonryReturn<T> {
  return withVueReactivity(() => createMasonry<T>(propsInput)) as unknown as UseVirtualScrollMasonryReturn<T>;
}
