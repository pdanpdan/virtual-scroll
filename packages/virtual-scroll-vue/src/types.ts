/**
 * Shared types and constants are owned by the framework-independent core.
 * This module keeps the historical import path working for the Vue package
 * without pulling the engine or extensions into every import.
 */
export {
  DEFAULT_BUFFER,
  DEFAULT_COLUMN_WIDTH,
  DEFAULT_ITEM_SIZE,
  DEFAULT_LOAD_DISTANCE,
  DEFAULT_MASONRY_GAP,
  DEFAULT_MASONRY_MAX_COLUMNS,
  DEFAULT_MASONRY_MIN_COLUMNS,
  DEFAULT_MASONRY_SEGMENT_SIZE,
  DEFAULT_MASONRY_TARGET_COLUMN_WIDTH,
  EMPTY_SCROLL_DETAILS,
} from '@pdanpdan/virtual-scroll-core/constants';
export type {
  ColumnRange,
  GetItemAriaProps,
  ItemSlotProps,
  MasonryRenderedItem,
  MasonryScrollDetails,
  PaddingValue,
  Point,
  RenderedItem,
  ScrollAlignment,
  ScrollAlignmentOptions,
  ScrollAxis,
  ScrollbarSlotProps,
  ScrollDetails,
  ScrollDirection,
  ScrollToIndexOptions,
  ScrollToIndexResult,
  ScrollToOffsetOptions,
  Size,
  SnapMode,
  SSRRange,
  VirtualScrollbarProps,
  VirtualScrollBaseProps,
  VirtualScrollComponentProps,
  VirtualScrollInstance,
  VirtualScrollMasonryComponentProps,
  VirtualScrollMasonryInstance,
  VirtualScrollMasonryProps,
  VirtualScrollProps,
  VirtualScrollTableComponentProps,
  VirtualScrollTableInstance,
} from '@pdanpdan/virtual-scroll-core';
