/**
 * Compact positional calculation helpers shared by the engine and the public
 * `virtual-scroll-logic` wrappers.
 *
 * The engine passes Fenwick trees directly instead of object bags full of
 * closure resolvers, so per-frame hot paths allocate nothing. The exported
 * `*Params` API in `virtual-scroll-logic.ts` stays as thin adapters over these
 * helpers so its signatures and behavior remain unchanged.
 */

import type {
  ColumnRange,
  ScrollAlignment,
  ScrollAlignmentOptions,
  ScrollDirection,
  ScrollTargetResult,
  ScrollToIndexOptions,
  Size,
} from '../types';

import { BROWSER_MAX_SIZE, isScrollToIndexOptions } from './scroll';

/* ------------------------------- Tree sources ------------------------------- */

/** Minimal prefix-sum source for one axis. */
export interface PrefixSource {
  query: (index: number) => number;
}

/** Prefix-sum source that also resolves individual stored sizes. */
export interface SizeSource extends PrefixSource {
  get: (index: number) => number;
}

/** Prefix-sum source that also locates the item at an offset. */
export interface RangeSource extends PrefixSource {
  findLowerBound: (offset: number) => number;
}

/** Source used to locate the item at an offset. */
export interface OffsetSource {
  findLowerBound: (offset: number) => number;
}

/* ----------------------------- Shared primitives ---------------------------- */

/**
 * Determines if an item is visible within the usable viewport.
 *
 * @param itemPos - Virtual start position of the item (VU).
 * @param itemSize - Virtual size of the item (VU).
 * @param scrollPos - Virtual scroll position (VU).
 * @param viewSize - Full size of the viewport (VU).
 * @param stickyOffsetStart - Dynamic offset from sticky items at start (VU).
 * @param stickyOffsetEnd - Offset from sticky items at end (VU).
 * @returns True if visible.
 */
export function isItemVisible(
  itemPos: number,
  itemSize: number,
  scrollPos: number,
  viewSize: number,
  stickyOffsetStart: number = 0,
  stickyOffsetEnd: number = 0,
): boolean {
  const usableStart = scrollPos + stickyOffsetStart;
  const usableEnd = scrollPos + viewSize - stickyOffsetEnd;
  const usableSize = viewSize - stickyOffsetStart - stickyOffsetEnd;

  if (itemSize <= usableSize) {
    return itemPos >= usableStart - 0.5 && (itemPos + itemSize) <= usableEnd + 0.5;
  }
  return itemPos <= usableStart + 0.5 && (itemPos + itemSize) >= usableEnd - 0.5;
}

/**
 * Binary search for the next sticky index after the current index.
 *
 * @param stickyIndices - Sorted array of sticky indices.
 * @param index - Current index.
 * @returns Next sticky index or undefined.
 */
function findNextStickyIndex(stickyIndices: number[], index: number): number | undefined {
  let low = 0;
  let high = stickyIndices.length - 1;
  let nextStickyIdx: number | undefined;

  while (low <= high) {
    const mid = (low + high) >>> 1;
    if (stickyIndices[ mid ]! > index) {
      nextStickyIdx = stickyIndices[ mid ];
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }
  return nextStickyIdx;
}

/**
 * Binary search for the previous sticky index before the current index.
 *
 * @param stickyIndices - Sorted array of sticky indices.
 * @param index - Current index.
 * @returns Previous sticky index or undefined.
 */
export function findPrevStickyIndex(stickyIndices: number[], index: number): number | undefined {
  let low = 0;
  let high = stickyIndices.length - 1;
  let prevStickyIdx: number | undefined;

  while (low <= high) {
    const mid = (low + high) >>> 1;
    if (stickyIndices[ mid ]! < index) {
      prevStickyIdx = stickyIndices[ mid ];
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return prevStickyIdx;
}

/* ---------------------------- Axis math helpers ----------------------------- */

/**
 * Calculates the offset at a specific index on one axis.
 */
export function calcOffsetAt(
  index: number,
  fixedSize: number | null,
  gap: number,
  tree: PrefixSource,
): number {
  if (fixedSize !== null) {
    return index * (fixedSize + gap);
  }
  return tree.query(index);
}

/**
 * Calculates the total size of `count` items on one axis.
 */
export function calcAxisSize(
  count: number,
  fixedSize: number | null,
  gap: number,
  tree: PrefixSource,
): number {
  if (count <= 0) {
    return 0;
  }
  if (fixedSize !== null) {
    return Math.max(0, count * (fixedSize + gap) - gap);
  }
  return Math.max(0, tree.query(count) - gap);
}

/**
 * Calculates the size of a single range on one axis.
 */
export function calcRangeSize(
  start: number,
  end: number,
  fixedSize: number | null,
  gap: number,
  tree: PrefixSource,
): number {
  const count = end - start;
  if (count <= 0) {
    return 0;
  }
  if (fixedSize !== null) {
    return Math.max(0, count * (fixedSize + gap) - gap);
  }
  return Math.max(0, tree.query(end) - tree.query(start) - gap);
}

/**
 * Resolves the index at a virtual offset on one axis.
 */
export function calcIndexAt(
  offset: number,
  fixedSize: number | null,
  gap: number,
  tree: OffsetSource,
): number {
  const step = (fixedSize || 0) + gap;
  if (fixedSize !== null && step > 0) {
    return Math.floor(offset / step);
  }
  return tree.findLowerBound(offset);
}

/**
 * Calculates the visible index range on one axis.
 */
function calcGenericRange(
  scrollPos: number,
  containerSize: number,
  count: number,
  bufferBefore: number,
  bufferAfter: number,
  gap: number,
  fixedSize: number | null,
  tree: RangeSource,
) {
  let start = 0;
  let end = count;
  const endOffset = scrollPos + containerSize;

  if (fixedSize !== null) {
    const step = fixedSize + gap;
    start = Math.floor(scrollPos / step);
    end = Math.ceil(endOffset / step);
  } else {
    start = tree.findLowerBound(scrollPos);
    end = tree.findLowerBound(endOffset);
    if (end < count && tree.query(end) < endOffset) {
      end++;
    }
  }

  return {
    start: Math.max(0, start - bufferBefore),
    end: Math.min(count, end + bufferAfter),
  };
}

/**
 * Calculates the visible item range for the active scroll axis.
 */
export function calcRange(
  direction: ScrollDirection,
  relativeScrollX: number,
  relativeScrollY: number,
  usableWidth: number,
  usableHeight: number,
  itemsLength: number,
  bufferBefore: number,
  bufferAfter: number,
  gap: number,
  columnGap: number,
  fixedSize: number | null,
  treeX: RangeSource,
  treeY: RangeSource,
) {
  const isVertical = direction !== 'horizontal';
  return calcGenericRange(
    isVertical ? relativeScrollY : relativeScrollX,
    isVertical ? usableHeight : usableWidth,
    itemsLength,
    bufferBefore,
    bufferAfter,
    isVertical ? gap : columnGap,
    fixedSize,
    isVertical ? treeY : treeX,
  );
}

/**
 * Calculates the visible column range and its paddings.
 */
export function calcColumnRange(
  columnCount: number,
  relativeScrollX: number,
  usableWidth: number,
  colBuffer: number,
  fixedWidth: number | null,
  columnGap: number,
  tree: RangeSource,
  totalWidth: number,
): ColumnRange {
  if (!columnCount) {
    return {
      start: 0,
      end: 0,
      padStart: 0,
      padEnd: 0,
    };
  }

  const { start, end } = calcGenericRange(
    relativeScrollX,
    usableWidth,
    columnCount,
    colBuffer,
    colBuffer,
    columnGap,
    fixedWidth,
    tree,
  );

  const padStart = calcOffsetAt(start, fixedWidth, columnGap, tree);
  const contentEnd = calcRangeSize(0, end, fixedWidth, columnGap, tree);

  return {
    start,
    end,
    padStart,
    padEnd: Math.max(0, totalWidth - contentEnd),
  };
}

/**
 * Calculates the total size of the scrollable content.
 */
export function calcTotalSize(
  direction: ScrollDirection,
  itemsLength: number,
  columnCount: number,
  fixedSize: number | null,
  fixedWidth: number | null,
  gap: number,
  columnGap: number,
  usableWidth: number,
  usableHeight: number,
  treeX: PrefixSource,
  treeY: PrefixSource,
  treeColumn: PrefixSource,
): Size {
  const isBoth = direction === 'both';
  const isHorizontal = direction === 'horizontal';

  let width = 0;
  let height = 0;

  if (isBoth) {
    width = calcAxisSize(columnCount, fixedWidth, columnGap, treeColumn);
    height = calcAxisSize(itemsLength, fixedSize, gap, treeY);
  } else if (isHorizontal) {
    width = calcAxisSize(itemsLength, fixedSize, columnGap, treeX);
    height = usableHeight;
  } else {
    width = usableWidth;
    height = calcAxisSize(itemsLength, fixedSize, gap, treeY);
  }

  return {
    width: isBoth
      ? Math.max(width, usableWidth)
      : width,
    height: isBoth
      ? Math.max(height, usableHeight)
      : height,
  };
}

/**
 * Calculates the position and size of one item.
 */
export function calcItemPos(
  index: number,
  direction: ScrollDirection,
  fixedSize: number | null,
  gap: number,
  columnGap: number,
  usableWidth: number,
  usableHeight: number,
  totalWidth: number,
  treeX: SizeSource,
  treeY: SizeSource,
  columnRange?: ColumnRange | undefined,
) {
  let x = 0;
  let y = 0;
  let width = 0;
  let height = 0;

  if (direction === 'horizontal') {
    x = calcOffsetAt(index, fixedSize, columnGap, treeX);
    width = fixedSize !== null
      ? fixedSize
      : treeX.get(index) - columnGap;
    height = usableHeight;
  } else if (direction === 'both' && columnRange) {
    y = calcOffsetAt(index, fixedSize, gap, treeY);
    height = fixedSize !== null
      ? fixedSize
      : treeY.get(index) - gap;
    x = columnRange.padStart;
    width = Math.max(0, totalWidth - columnRange.padStart - columnRange.padEnd);
  } else {
    y = calcOffsetAt(index, fixedSize, gap, treeY);
    height = fixedSize !== null
      ? fixedSize
      : treeY.get(index) - gap;
    width = direction === 'both'
      ? totalWidth
      : usableWidth;
  }

  return { height, width, x, y };
}

/* --------------------------- Scroll target helpers -------------------------- */

function calcAxisAlignment(
  align: ScrollAlignment,
  targetPos: number,
  itemSize: number,
  scrollPos: number,
  viewSize: number,
  stickyOffsetStart: number,
  stickyOffsetEnd: number,
) {
  const targetStart = targetPos - stickyOffsetStart;
  const targetEnd = targetPos - (viewSize - stickyOffsetEnd - itemSize);

  if (align === 'start') {
    return { target: targetStart, effectiveAlign: 'start' as const };
  }
  if (align === 'center') {
    return {
      target: targetPos - stickyOffsetStart - (viewSize - stickyOffsetStart - stickyOffsetEnd - itemSize) / 2,
      effectiveAlign: 'center' as const,
    };
  }
  if (align === 'end') {
    return { target: targetEnd, effectiveAlign: 'end' as const };
  }

  if (isItemVisible(targetPos, itemSize, scrollPos, viewSize, stickyOffsetStart, stickyOffsetEnd)) {
    return { target: scrollPos, effectiveAlign: 'auto' as const };
  }

  const usableSize = viewSize - stickyOffsetStart - stickyOffsetEnd;

  if (itemSize <= usableSize) {
    return targetPos < scrollPos + stickyOffsetStart
      ? {
        target: targetStart,
        effectiveAlign: 'start' as const,
      }
      : {
        target: targetEnd,
        effectiveAlign: 'end' as const,
      };
  }

  return Math.abs(targetStart - scrollPos) < Math.abs(targetEnd - scrollPos)
    ? {
      target: targetStart,
      effectiveAlign: 'start' as const,
    }
    : {
      target: targetEnd,
      effectiveAlign: 'end' as const,
    };
}

/**
 * Calculates the target scroll position for one axis.
 */
export function calcAxisTarget(
  index: number,
  align: ScrollAlignment,
  viewSize: number,
  scrollPos: number,
  fixedSize: number | null,
  gap: number,
  tree: SizeSource,
  stickyIndices: number[] | undefined,
  stickyStart: number,
  stickyEnd: number,
) {
  let stickyOffsetStart = stickyStart;
  if (stickyIndices && stickyIndices.length > 0) {
    // When the target itself is sticky it occupies the sticky line and pushes
    // the previous header out of view: do not reserve space for that header.
    const isTargetSticky = stickyIndices.includes(index);
    const activeStickyIdx = isTargetSticky
      ? undefined
      : findPrevStickyIndex(stickyIndices, index);
    if (activeStickyIdx !== undefined) {
      stickyOffsetStart += fixedSize !== null
        ? Math.max(0, fixedSize)
        : Math.max(0, tree.get(activeStickyIdx));
    }
  }

  const itemPos = calcOffsetAt(index, fixedSize, gap, tree);
  const itemSize = fixedSize !== null
    ? fixedSize
    : tree.get(index) - gap;

  const { target, effectiveAlign } = calcAxisAlignment(
    align,
    itemPos,
    itemSize,
    scrollPos,
    viewSize,
    stickyOffsetStart,
    stickyEnd,
  );

  return { target, itemSize, effectiveAlign };
}

/**
 * Calculates the target scroll position (relative to content) for a row/column
 * index and alignment.
 */
export function calcScrollTarget(
  rowIndex: number | null | undefined,
  colIndex: number | null | undefined,
  options: ScrollAlignment | ScrollAlignmentOptions | ScrollToIndexOptions | undefined,
  direction: ScrollDirection,
  viewportWidth: number,
  viewportHeight: number,
  totalWidth: number,
  totalHeight: number,
  gap: number,
  columnGap: number,
  fixedSize: number | null,
  fixedWidth: number | null,
  relativeScrollX: number,
  relativeScrollY: number,
  itemSizesX: SizeSource,
  itemSizesY: SizeSource,
  columnSizes: SizeSource,
  scaleX: number,
  scaleY: number,
  hostOffsetX: number,
  hostOffsetY: number,
  stickyIndices: number[] | undefined,
  stickyStartX: number,
  stickyStartY: number,
  stickyEndX: number,
  stickyEndY: number,
  flowPaddingStartX: number,
  flowPaddingStartY: number,
  paddingStartX: number,
  paddingStartY: number,
  paddingEndX: number,
  paddingEndY: number,
): ScrollTargetResult {
  let align: ScrollAlignment | ScrollAlignmentOptions | ScrollToIndexOptions | undefined;

  if (isScrollToIndexOptions(options)) {
    align = options.align;
  } else {
    align = options as ScrollAlignment | ScrollAlignmentOptions;
  }

  const alignX = (align && typeof align === 'object'
    ? align.x
    : align) || 'auto';
  const alignY = (align && typeof align === 'object'
    ? align.y
    : align) || 'auto';

  let targetX = relativeScrollX;
  let targetY = relativeScrollY;
  let itemWidth = 0;
  let itemHeight = 0;
  let effectiveAlignX: ScrollAlignment = 'auto';
  let effectiveAlignY: ScrollAlignment = 'auto';

  // Clamp to valid range
  const rWidth = scaleX === 1
    ? totalWidth
    : BROWSER_MAX_SIZE;
  const rHeight = scaleY === 1
    ? totalHeight
    : BROWSER_MAX_SIZE;

  const maxDisplayX = Math.max(0, hostOffsetX + rWidth - viewportWidth);
  const maxDisplayY = Math.max(0, hostOffsetY + rHeight - viewportHeight);

  // maxTarget should be in virtual internalScroll coordinates
  const maxTargetX = (maxDisplayX - hostOffsetX) * scaleX;
  const maxTargetY = (maxDisplayY - hostOffsetY) * scaleY;

  const itemsStartVirtualX = flowPaddingStartX + stickyStartX + paddingStartX;
  const itemsStartVirtualY = flowPaddingStartY + stickyStartY + paddingStartY;

  // Y calculation
  if (rowIndex != null) {
    const res = calcAxisTarget(
      rowIndex,
      alignY as ScrollAlignment,
      viewportHeight,
      relativeScrollY,
      fixedSize,
      gap,
      itemSizesY,
      stickyIndices,
      stickyStartY + paddingStartY,
      stickyEndY + paddingEndY,
    );
    targetY = res.target + itemsStartVirtualY;
    itemHeight = res.itemSize;
    effectiveAlignY = res.effectiveAlign;
  }

  // X calculation
  if (colIndex != null) {
    const isGrid = direction === 'both';
    const isHorizontal = direction === 'horizontal';
    const res = calcAxisTarget(
      colIndex,
      alignX as ScrollAlignment,
      viewportWidth,
      relativeScrollX,
      isGrid ? fixedWidth : fixedSize,
      (isGrid || isHorizontal)
        ? columnGap
        : gap,
      isGrid ? columnSizes : itemSizesX,
      stickyIndices,
      stickyStartX + paddingStartX,
      stickyEndX + paddingEndX,
    );
    targetX = res.target + itemsStartVirtualX;
    itemWidth = res.itemSize;
    effectiveAlignX = res.effectiveAlign;
  }

  targetX = Math.max(0, Math.min(targetX, maxTargetX));
  targetY = Math.max(0, Math.min(targetY, maxTargetY));

  return {
    targetX,
    targetY,
    itemWidth,
    itemHeight,
    effectiveAlignX,
    effectiveAlignY,
  };
}

/**
 * Calculates the sticky state and offset for one axis.
 */
function calcAxisSticky(
  scrollPos: number,
  originalPos: number,
  size: number,
  index: number,
  stickyIndices: number[],
  getNextStickyPos: (idx: number) => number,
  nextStickyIndex: number | undefined,
  stickyStart: number,
) {
  // The item sticks once it reaches the sticky line, which sits below any
  // sticky start elements (e.g. a sticky header slot).
  if (scrollPos + stickyStart <= originalPos) {
    return { isActive: false, offset: 0 };
  }

  const nextStickyIdx = nextStickyIndex !== undefined
    ? nextStickyIndex
    : findNextStickyIndex(stickyIndices, index);

  if (nextStickyIdx === undefined) {
    return { isActive: true, offset: 0 };
  }

  const nextStickyPos = getNextStickyPos(nextStickyIdx);
  if (scrollPos + stickyStart >= nextStickyPos) {
    return { isActive: false, offset: 0 };
  }

  // The previous header slides out while the next one travels from
  // (stickyStart + size) down to the sticky line (stickyStart).
  return {
    isActive: true,
    offset: Math.max(0, Math.min(size, nextStickyPos - scrollPos - stickyStart)) - size,
  };
}

/**
 * Calculates the sticky state and offset for a single item.
 */
export function calcStickyItem(
  index: number,
  isSticky: boolean,
  direction: ScrollDirection,
  relativeScrollX: number,
  relativeScrollY: number,
  originalX: number,
  originalY: number,
  width: number,
  height: number,
  stickyIndices: number[],
  fixedSize: number | null,
  gap: number,
  columnGap: number,
  getItemQueryX: (index: number) => number,
  getItemQueryY: (index: number) => number,
  nextStickyIndex: number | undefined,
  stickyStartX: number,
  stickyStartY: number,
) {
  const stickyOffset = { x: 0, y: 0 };

  if (!isSticky) {
    return {
      isStickyActiveX: false,
      isStickyActiveY: false,
      isStickyActive: false,
      stickyOffset,
    };
  }

  let isStickyActiveX = false;
  let isStickyActiveY = false;

  // Y Axis (Sticky Rows)
  if (direction !== 'horizontal') {
    const res = calcAxisSticky(
      relativeScrollY,
      originalY,
      height,
      index,
      stickyIndices,
      (nextIdx) => calcOffsetAt(nextIdx, fixedSize, gap, { query: getItemQueryY }),
      nextStickyIndex,
      stickyStartY,
    );
    isStickyActiveY = res.isActive;
    stickyOffset.y = res.offset;
  }

  // X Axis (Sticky Columns / Items)
  if (direction === 'horizontal') {
    const res = calcAxisSticky(
      relativeScrollX,
      originalX,
      width,
      index,
      stickyIndices,
      (nextIdx) => calcOffsetAt(nextIdx, fixedSize, columnGap, { query: getItemQueryX }),
      nextStickyIndex,
      stickyStartX,
    );

    if (res.isActive) {
      isStickyActiveX = true;
      stickyOffset.x = res.offset;
    }
  }

  return {
    isStickyActiveX,
    isStickyActiveY,
    isStickyActive: isStickyActiveX || isStickyActiveY,
    stickyOffset,
  };
}
