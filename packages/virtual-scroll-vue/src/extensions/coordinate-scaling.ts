import type { VirtualScrollExtension } from '@pdanpdan/virtual-scroll-core/extensions';

import { useCoordinateScalingExtension as createCoordinateScaling } from '@pdanpdan/virtual-scroll-core/extensions';

import { withVueExtension } from '../reactivity';

export function useCoordinateScalingExtension<T = unknown>(): VirtualScrollExtension<T> {
  return withVueExtension(createCoordinateScaling<T>());
}
