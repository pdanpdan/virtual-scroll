import type { ExtensionContext, VirtualScrollExtension } from './index';

import { watch } from '../reactivity-ambient';
import { calculateScale } from '../utils/virtual-scroll-logic';

/**
 * Extension for Coordinate Scaling.
 * Enables support for massive lists by scaling virtual coordinates when they exceed browser limits.
 */
export function useCoordinateScalingExtension<T = unknown>(): VirtualScrollExtension<T> {
  return {
    name: 'coordinate-scaling',
    onInit(ctx: ExtensionContext<T>) {
      watch(
        [
          () => ctx.props.value.container,
          ctx.totalSize,
          ctx.internalState.viewportWidth,
          ctx.internalState.viewportHeight,
        ] as const,
        ([ container, totalSize, viewportWidth, viewportHeight ]) => {
          const isWindow = (typeof window !== 'undefined' && container === window) || container === undefined;

          if (totalSize && viewportWidth && viewportHeight) {
            ctx.internalState.scaleX.value = calculateScale(isWindow, totalSize.width, viewportWidth);
            ctx.internalState.scaleY.value = calculateScale(isWindow, totalSize.height, viewportHeight);
          }
        },
        { immediate: true },
      );
    },
  };
}
