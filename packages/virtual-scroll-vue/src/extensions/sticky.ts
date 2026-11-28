import type { VirtualScrollExtension } from '@pdanpdan/virtual-scroll-core/extensions';

import { useStickyExtension as createSticky } from '@pdanpdan/virtual-scroll-core/extensions';

import { withVueExtension } from '../reactivity';

export function useStickyExtension<T = unknown>(): VirtualScrollExtension<T> {
  return withVueExtension(createSticky<T>());
}
