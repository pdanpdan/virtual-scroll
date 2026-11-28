import type { VueRefs } from '../reactivity';
import type { UseVirtualScrollInertiaOptions } from '@pdanpdan/virtual-scroll-core/internal';

import { useVirtualScrollInertia as createInertia } from '@pdanpdan/virtual-scroll-core/internal';

import { withVueReactivity } from '../reactivity';

export type { UseVirtualScrollInertiaOptions } from '@pdanpdan/virtual-scroll-core/internal';

/** Vue-bound inertial scrolling layer. */
export function useVirtualScrollInertia<T>(
  options: UseVirtualScrollInertiaOptions<T>,
): VueRefs<ReturnType<typeof createInertia<T>>> {
  return withVueReactivity(() => createInertia<T>(options)) as unknown as VueRefs<ReturnType<typeof createInertia<T>>>;
}
