/**
 * Engine internals of `@pdanpdan/virtual-scroll-core`.
 *
 * Pure calculation, measurement and interaction building blocks published for
 * the adapters, tests and advanced integrations. Shapes may change in any
 * release, including a patch.
 */

export { useVirtualScrollSizes } from './sizes';
export type { UseVirtualScrollSizesProps } from './sizes';
export { useVirtualScrollObservers } from './observers';
export type { UseVirtualScrollObserversOptions } from './observers';
export { useVirtualScrollKeyboard } from './keyboard';
export type { UseVirtualScrollKeyboardOptions } from './keyboard';
export { useVirtualScrollInertia } from './inertia';
export type { UseVirtualScrollInertiaOptions } from './inertia';
export { buildScrollbarSlotProps, useVirtualScrollbar } from './scrollbar';
export type { UseVirtualScrollbarProps } from './scrollbar';
export { VirtualScrollbarViewModel, VirtualScrollListScrollbars } from './scrollbar-view';
export type { VirtualScrollbarView, VirtualScrollListScrollbarParams } from './scrollbar-view';
export { ensureVirtualScrollbarStyles, VIRTUAL_SCROLL_SCROLLBAR_CSS } from './scrollbar-styles';
export { useVirtualScrollMasonry } from './masonry';
export type { UseVirtualScrollMasonryInternalState, UseVirtualScrollMasonryReturn } from './masonry';
export { createMasonryController } from './masonry-controller';
export type {
  CreateVirtualScrollMasonryOptions,
  VirtualScrollMasonryController,
  VirtualScrollMasonryScrollbar,
  VirtualScrollMasonrySnapshot,
} from './masonry-controller';
export { createListController } from './list-controller';
export type {
  CreateVirtualScrollListOptions,
  VirtualScrollListController,
  VirtualScrollListSnapshot,
} from './list-controller';
export { createTableController } from './table-controller';
export { createVirtualScrollList, createVirtualScrollMasonryComponent, createVirtualScrollTable } from './default-controllers';
export { ensureVirtualScrollTableStyles, VIRTUAL_SCROLL_TABLE_CSS } from './table-styles';
export type {
  CreateVirtualScrollTableOptions,
  VirtualScrollTableController,
  VirtualScrollTableScrollbar,
  VirtualScrollTableSnapshot,
} from './table-controller';

export * from './utils/fenwick-tree';
export * from './utils/masonry-layout';
export * from './utils/scroll';
export * from './utils/virtual-scroll-logic';

export type {
  ColumnRangeParams,
  ItemPositionParams,
  ItemStyleParams,
  RangeParams,
  ScrollTargetParams,
  ScrollTargetResult,
  StickyParams,
  TotalSizeParams,
} from './types';
