/**
 * Engine internals of `@pdanpdan/virtual-scroll`.
 *
 * The pure calculation layer, the DOM scroll helpers, the masonry layout engine,
 * the sizing layer behind `useVirtualScroll` and the parameter bags those
 * functions take. They are published so that tests, extensions and advanced
 * integrations can reach them, but they are **not** part of the documented API
 * and carry no compatibility guarantee: shapes and signatures may change in any
 * release, including a patch.
 *
 * Import from the package root for everything covered by the docs.
 */
export { useVirtualScrollSizes } from './composables/useVirtualScrollSizes';
export type { UseVirtualScrollSizesProps } from './composables/useVirtualScrollSizes';
export {
  BROWSER_MAX_SIZE,
  calculateAxisSize,
  calculateColumnRange,
  calculateIndexAt,
  calculateInertiaStep,
  calculateInstantaneousVelocity,
  calculateItemPosition,
  calculateItemsChange,
  calculateItemStyle,
  calculateOffsetAt,
  calculatePrependCount,
  calculateRange,
  calculateRangeSize,
  calculateRenderedSize,
  calculateScale,
  calculateScrollTarget,
  calculateSSROffsets,
  calculateStickyItem,
  calculateTotalSize,
  displayToVirtual,
  FenwickTree,
  findItemIndex,
  findPrevStickyIndex,
  getPaddingX,
  getPaddingY,
  isBody,
  isElement,
  isItemVisible,
  isScrollableElement,
  isScrollToIndexOptions,
  isWindow,
  isWindowLike,
  MasonryLayout,
  resolveSnap,
  scrollbarOffsetToVirtual,
  scrollTo,
  takeItemsSnapshot,
  virtualToDisplay,
} from '@pdanpdan/virtual-scroll-core/internal';
export type {
  ColumnGeometry,
  ColumnRangeParams,
  ItemPositionParams,
  ItemsChange,
  ItemsSnapshot,
  ItemStyleParams,
  MasonryLayoutOptions,
  PlacedItem,
  RangeParams,
  ScrollTargetParams,
  ScrollTargetResult,
  SnapResult,
  StickyParams,
  TotalSizeParams,
} from '@pdanpdan/virtual-scroll-core/internal';
