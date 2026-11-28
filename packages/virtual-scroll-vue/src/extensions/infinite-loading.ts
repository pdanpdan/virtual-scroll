import type {
  InfiniteLoadingExtensionOptions,
  VirtualScrollExtension,
} from '@pdanpdan/virtual-scroll-core/extensions';

import { useInfiniteLoadingExtension as createInfiniteLoading } from '@pdanpdan/virtual-scroll-core/extensions';

import { withVueExtension } from '../reactivity';

export type { InfiniteLoadingExtensionOptions, LoadDetails } from '@pdanpdan/virtual-scroll-core/extensions';

export function useInfiniteLoadingExtension<T = unknown>(
  options: InfiniteLoadingExtensionOptions,
): VirtualScrollExtension<T> {
  return withVueExtension(createInfiniteLoading<T>(options));
}
