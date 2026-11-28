import type { VirtualScrollExtension } from '@pdanpdan/virtual-scroll-core/extensions';

import { useSnappingExtension as createSnapping } from '@pdanpdan/virtual-scroll-core/extensions';

import { withVueExtension } from '../reactivity';

export function useSnappingExtension<T = unknown>(): VirtualScrollExtension<T> {
  return withVueExtension(createSnapping<T>());
}
