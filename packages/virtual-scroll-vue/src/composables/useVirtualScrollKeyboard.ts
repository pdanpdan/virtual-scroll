import type { VueRefs } from '../reactivity';
import type { UseVirtualScrollKeyboardOptions } from '@pdanpdan/virtual-scroll-core/internal';

import { useVirtualScrollKeyboard as createKeyboard } from '@pdanpdan/virtual-scroll-core/internal';

import { withVueReactivity } from '../reactivity';

export type { UseVirtualScrollKeyboardOptions } from '@pdanpdan/virtual-scroll-core/internal';

/** Vue-bound keyboard navigation layer. */
export function useVirtualScrollKeyboard<T>(
  options: UseVirtualScrollKeyboardOptions<T>,
): VueRefs<ReturnType<typeof createKeyboard<T>>> {
  return withVueReactivity(() => createKeyboard<T>(options)) as unknown as VueRefs<ReturnType<typeof createKeyboard<T>>>;
}
