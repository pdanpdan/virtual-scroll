import type { VirtualScrollExtension } from '@pdanpdan/virtual-scroll-core/extensions';

import { usePrependRestorationExtension as createPrependRestoration } from '@pdanpdan/virtual-scroll-core/extensions';

import { withVueExtension } from '../reactivity';

export function usePrependRestorationExtension<T = unknown>(): VirtualScrollExtension<T> {
  return withVueExtension(createPrependRestoration<T>());
}
