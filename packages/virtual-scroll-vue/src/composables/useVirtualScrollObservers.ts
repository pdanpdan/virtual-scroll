import type { UseVirtualScrollObserversOptions } from '@pdanpdan/virtual-scroll-core/internal';

import { useVirtualScrollObservers as createObservers } from '@pdanpdan/virtual-scroll-core/internal';

import { withVueReactivity } from '../reactivity';

export type { UseVirtualScrollObserversOptions } from '@pdanpdan/virtual-scroll-core/internal';

/** Vue-bound ResizeObserver wiring for hosts, items, headers and footers. */
export function useVirtualScrollObservers(options: UseVirtualScrollObserversOptions) {
  return withVueReactivity(() => createObservers(options));
}
