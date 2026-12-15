import type { RenderedItem, ScrollDetails, VirtualScrollProps } from './types';

import { getPaddingX, getPaddingY } from './utils/scroll';
import { calculateItemStyle } from './utils/virtual-scroll-logic';

/** State the render model needs from an engine snapshot. */
export interface VirtualScrollRenderInput<T = unknown> {
  props: VirtualScrollProps<T>;
  renderedItems: RenderedItem<T>[];
  renderedVirtualWidth: number;
  renderedVirtualHeight: number;
  isHydrated: boolean;
  isRtl: boolean;
  /** Tag name used for the item element (table rows use `table`). */
  containerTag?: string | undefined;
  scrollDetails?: ScrollDetails<T> | undefined;
}

/** CSS/ARIA bags shared by the framework adapters. */
export interface VirtualScrollRenderModel<T = unknown> {
  containerStyle: Record<string, string | number | undefined>;
  containerAttrs: Record<string, string | number | undefined>;
  wrapperStyle: Record<string, string | number | undefined>;
  wrapperAttrs: Record<string, string | number | undefined>;
  getItemStyle: (item: RenderedItem<T>) => Record<string, string | number | undefined>;
  getItemAttrs: (item: RenderedItem<T>) => Record<string, string | number | undefined>;
}

/**
 * Builds the inline styles and ARIA attributes every adapter renders.
 *
 * Kept framework-neutral so geometry and accessibility do not drift between
 * the Vue components and the renderless adapters.
 *
 * Item positioning is intentionally left to the renderer's CSS: for
 * transform-based lists the item element needs `position: absolute;
 * inset-block-start: 0; inset-inline-start: 0` (as the adapter stylesheets
 * supply), because `getItemStyle` only returns size, offset and transform
 * declarations.
 */
export function createRenderModel<T = unknown>(
  input: VirtualScrollRenderInput<T>,
  containerId = 'virtual-scroll',
): VirtualScrollRenderModel<T> {
  const { props, renderedVirtualWidth, renderedVirtualHeight, isHydrated, isRtl } = input;
  const direction = props.direction ?? 'vertical';
  const isHorizontal = direction === 'horizontal';
  const isVertical = direction === 'vertical';
  const paddingStartX = getPaddingX(props.scrollPaddingStart, direction);
  const paddingStartY = getPaddingY(props.scrollPaddingStart, direction);
  const containerTag = input.containerTag ?? 'div';
  const itemCount = props.items.length;
  const itemRole = (props.itemRole as string | undefined) ?? 'listitem';

  return {
    containerStyle: {
      position: 'relative',
      overflow: 'auto',
      ...(direction !== 'vertical'
        ? { whiteSpace: 'nowrap' as const }
        : {}),
    },
    containerAttrs: {
      id: containerId,
    },
    wrapperStyle: {
      position: 'relative',
      inlineSize: isVertical
        ? '100%'
        : `${ renderedVirtualWidth }px`,
      blockSize: isHorizontal
        ? '100%'
        : `${ renderedVirtualHeight }px`,
    },
    wrapperAttrs: {
      role: 'list',
      'aria-rowcount': itemCount,
    },
    getItemStyle: (item) => calculateItemStyle({
      item,
      direction,
      itemSize: props.itemSize,
      containerTag,
      paddingStartX,
      paddingStartY,
      isHydrated,
      isRtl,
    }) as Record<string, string | number | undefined>,
    getItemAttrs: (item) => ({
      'data-index': item.index,
      id: `${ containerId }-item-${ item.index }`,
      role: itemRole,
      'aria-posinset': item.index + 1,
      'aria-setsize': itemCount,
    }),
  };
}
