import type { MaybeRefOrGetter } from '@pdanpdan/virtual-scroll-core';
import type { UseVirtualScrollSizesProps } from '@pdanpdan/virtual-scroll-core/internal';

import { useVirtualScrollSizes as createSizes } from '@pdanpdan/virtual-scroll-core/internal';

import { withVueReactivity } from '../reactivity';

export type { UseVirtualScrollSizesProps } from '@pdanpdan/virtual-scroll-core/internal';

/** Vue-bound sizing layer used by the engine and published from `./internal`. */
export function useVirtualScrollSizes<T>(propsInput: MaybeRefOrGetter<UseVirtualScrollSizesProps<T>>) {
  return withVueReactivity(() => createSizes<T>(propsInput));
}
