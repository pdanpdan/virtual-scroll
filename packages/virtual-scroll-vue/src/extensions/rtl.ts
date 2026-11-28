import type { VirtualScrollExtension } from '@pdanpdan/virtual-scroll-core/extensions';

import { useRtlExtension as createRtl } from '@pdanpdan/virtual-scroll-core/extensions';

import { withVueExtension } from '../reactivity';

export function useRtlExtension<T = unknown>(): VirtualScrollExtension<T> {
  return withVueExtension(createRtl<T>());
}
