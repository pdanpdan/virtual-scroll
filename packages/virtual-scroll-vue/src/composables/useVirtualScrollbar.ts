import type { VueRefs } from '../reactivity';
import type { MaybeRefOrGetter } from '@pdanpdan/virtual-scroll-core';
import type { UseVirtualScrollbarProps } from '@pdanpdan/virtual-scroll-core/internal';

import { buildScrollbarSlotProps, useVirtualScrollbar as createScrollbar } from '@pdanpdan/virtual-scroll-core/internal';

import { withVueReactivity } from '../reactivity';

export type { UseVirtualScrollbarProps } from '@pdanpdan/virtual-scroll-core/internal';

export { buildScrollbarSlotProps };

/** Vue-bound custom scrollbar controller. */
export function useVirtualScrollbar(
  propsInput: MaybeRefOrGetter<UseVirtualScrollbarProps>,
): VueRefs<ReturnType<typeof createScrollbar>> {
  return withVueReactivity(() => createScrollbar(propsInput)) as unknown as VueRefs<ReturnType<typeof createScrollbar>>;
}
