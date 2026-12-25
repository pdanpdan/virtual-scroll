import type {
  ColumnRangeParams,
  ItemPositionParams,
  ItemStyleParams,
  RangeParams,
  ScrollDirection,
  ScrollTargetParams,
  ScrollTargetResult,
  SnapMode,
  SSRRange,
  StickyParams,
  TotalSizeParams,
} from '../types';

import {
  calcAxisSize,
  calcColumnRange,
  calcIndexAt,
  calcItemPos,
  calcOffsetAt,
  calcRange,
  calcRangeSize,
  calcScrollTarget,
  calcStickyItem,
  calcTotalSize,
} from './logic-core';
import { BROWSER_MAX_SIZE } from './scroll';

export { findPrevStickyIndex, isItemVisible } from './logic-core';

/** Snap result. */
export interface SnapResult {
  /** Target index. */
  index: number;
  /** Alignment. */
  align: 'start' | 'center' | 'end';
}

/* --------------------------- Public param adapters -------------------------- */

/**
 * Helper to calculate total size for a single axis.
 *
 * @param count - Item count.
 * @param fixedSize - Fixed size if any.
 * @param gap - Gap size.
 * @param query - Prefix sum resolver.
 * @returns Total size.
 */
export function calculateAxisSize(
  count: number,
  fixedSize: number | null,
  gap: number,
  query: (index: number) => number,
): number {
  return calcAxisSize(count, fixedSize, gap, { query });
}

/**
 * Helper to calculate size for a range on a single axis.
 *
 * @param start - Start index.
 * @param end - End index.
 * @param fixedSize - Fixed size if any.
 * @param gap - Gap size.
 * @param query - Prefix sum resolver.
 * @returns Range size.
 */
export function calculateRangeSize(
  start: number,
  end: number,
  fixedSize: number | null,
  gap: number,
  query: (index: number) => number,
): number {
  return calcRangeSize(start, end, fixedSize, gap, { query });
}

/**
 * Helper to calculate offset at a specific index.
 *
 * @param index - Item index.
 * @param fixedSize - Fixed size if any.
 * @param gap - Gap size.
 * @param query - Prefix sum resolver.
 * @returns Offset at index.
 */
export function calculateOffsetAt(
  index: number,
  fixedSize: number | null,
  gap: number,
  query: (index: number) => number,
): number {
  return calcOffsetAt(index, fixedSize, gap, { query });
}

/**
 * Calculates the target scroll position (relative to content) for a given row/column index and alignment.
 *
 * @returns The target X and Y positions (VU) and item dimensions (VU).
 * @see ScrollTargetParams
 * @see ScrollTargetResult
 */
export function calculateScrollTarget({
  rowIndex,
  colIndex,
  options,
  direction,
  viewportWidth,
  viewportHeight,
  totalWidth,
  totalHeight,
  gap,
  columnGap,
  fixedSize,
  fixedWidth,
  relativeScrollX,
  relativeScrollY,
  getItemSizeY,
  getItemSizeX,
  getItemQueryY,
  getItemQueryX,
  getColumnSize,
  getColumnQuery,
  scaleX,
  scaleY,
  hostOffsetX,
  hostOffsetY,
  stickyIndices,
  stickyStartX = 0,
  stickyStartY = 0,
  stickyEndX = 0,
  stickyEndY = 0,
  flowPaddingStartX = 0,
  flowPaddingStartY = 0,
  paddingStartX = 0,
  paddingStartY = 0,
  paddingEndX = 0,
  paddingEndY = 0,
}: ScrollTargetParams): ScrollTargetResult {
  return calcScrollTarget(
    rowIndex,
    colIndex,
    options,
    direction,
    viewportWidth,
    viewportHeight,
    totalWidth,
    totalHeight,
    gap,
    columnGap,
    fixedSize,
    fixedWidth,
    relativeScrollX,
    relativeScrollY,
    { get: getItemSizeX, query: getItemQueryX },
    { get: getItemSizeY, query: getItemQueryY },
    { get: getColumnSize, query: getColumnQuery },
    scaleX,
    scaleY,
    hostOffsetX,
    hostOffsetY,
    stickyIndices,
    stickyStartX,
    stickyStartY,
    stickyEndX,
    stickyEndY,
    flowPaddingStartX,
    flowPaddingStartY,
    paddingStartX,
    paddingStartY,
    paddingEndX,
    paddingEndY,
  );
}

/**
 * Calculates the range of items to render based on scroll position and viewport size.
 *
 * @returns The start and end indices of the items to render.
 * @see RangeParams
 */
export function calculateRange({
  direction,
  relativeScrollX,
  relativeScrollY,
  usableWidth,
  usableHeight,
  itemsLength,
  bufferBefore,
  bufferAfter,
  gap,
  columnGap,
  fixedSize,
  findLowerBoundY,
  findLowerBoundX,
  queryY,
  queryX,
}: RangeParams) {
  return calcRange(
    direction,
    relativeScrollX,
    relativeScrollY,
    usableWidth,
    usableHeight,
    itemsLength,
    bufferBefore,
    bufferAfter,
    gap,
    columnGap,
    fixedSize,
    { findLowerBound: findLowerBoundX, query: queryX },
    { findLowerBound: findLowerBoundY, query: queryY },
  );
}

/**
 * Calculates the range of columns to render for bidirectional scroll.
 *
 * @returns The start and end indices and paddings for columns (VU).
 * @see ColumnRangeParams
 * @see ColumnRange
 */
export function calculateColumnRange({
  columnCount,
  relativeScrollX,
  usableWidth,
  colBuffer,
  fixedWidth,
  columnGap,
  findLowerBound,
  query,
  totalColsQuery,
}: ColumnRangeParams) {
  const totalWidth = fixedWidth !== null
    ? columnCount * (fixedWidth + columnGap) - columnGap
    : Math.max(0, totalColsQuery() - columnGap);
  return calcColumnRange(
    columnCount,
    relativeScrollX,
    usableWidth,
    colBuffer,
    fixedWidth,
    columnGap,
    { findLowerBound, query },
    totalWidth,
  );
}

/**
 * Calculates the sticky state and offset for a single item.
 *
 * @returns Sticky state and offset (VU).
 * @see StickyParams
 */
export function calculateStickyItem({
  index,
  isSticky,
  direction,
  relativeScrollX,
  relativeScrollY,
  originalX,
  originalY,
  width,
  height,
  stickyIndices,
  fixedSize,
  gap,
  columnGap,
  getItemQueryY,
  getItemQueryX,
  nextStickyIndex,
  stickyStartX = 0,
  stickyStartY = 0,
}: StickyParams & {
  /**
   * Pre-calculated next sticky index; when set, `findNextStickyIndex` is not
   * called (the sticky extension already tracks that pointer).
   */
  nextStickyIndex?: number | undefined;
}) {
  return calcStickyItem(
    index,
    isSticky,
    direction,
    relativeScrollX,
    relativeScrollY,
    originalX,
    originalY,
    width,
    height,
    stickyIndices,
    fixedSize,
    gap,
    columnGap,
    getItemQueryX,
    getItemQueryY,
    nextStickyIndex,
    stickyStartX,
    stickyStartY,
  );
}

/**
 * Calculates the position and size of a single item.
 *
 * @returns Item position and size (VU).
 * @see ItemPositionParams
 */
export function calculateItemPosition({
  index,
  direction,
  fixedSize,
  gap,
  columnGap,
  usableWidth,
  usableHeight,
  totalWidth,
  queryY,
  queryX,
  getSizeY,
  getSizeX,
  columnRange,
}: ItemPositionParams) {
  return calcItemPos(
    index,
    direction,
    fixedSize,
    gap,
    columnGap,
    usableWidth,
    usableHeight,
    totalWidth,
    { get: getSizeX, query: queryX },
    { get: getSizeY, query: queryY },
    columnRange,
  );
}

/**
 * Calculates the total width and height of the virtualized content.
 *
 * @returns Total width and height (VU).
 * @see TotalSizeParams
 */
export function calculateTotalSize({
  direction,
  itemsLength,
  columnCount,
  fixedSize,
  fixedWidth,
  gap,
  columnGap,
  usableWidth,
  usableHeight,
  queryY,
  queryX,
  queryColumn,
}: TotalSizeParams) {
  return calcTotalSize(
    direction,
    itemsLength,
    columnCount,
    fixedSize,
    fixedWidth,
    gap,
    columnGap,
    usableWidth,
    usableHeight,
    { query: queryX },
    { query: queryY },
    { query: queryColumn },
  );
}

/**
 * Helper to get the index at a virtual offset.
 *
 * @param offset - Virtual offset.
 * @param fixedSize - Fixed size if any.
 * @param gap - Gap size.
 * @param findLowerBound - Binary search resolver.
 * @returns Index at offset.
 */
export function calculateIndexAt(
  offset: number,
  fixedSize: number | null,
  gap: number,
  findLowerBound: (offset: number) => number,
): number {
  return calcIndexAt(offset, fixedSize, gap, { findLowerBound });
}

/**
 * Calculates the coordinate scaling factor between virtual and display units.
 *
 * @param isWindow - If the container is the window.
 * @param totalSize - Total virtual size (VU).
 * @param viewportSize - Viewport size (DU).
 * @returns Scaling factor (VU/DU).
 */
export function calculateScale(isWindow: boolean, totalSize: number, viewportSize: number): number {
  if (isWindow || totalSize <= BROWSER_MAX_SIZE) {
    return 1;
  }
  const displaySize = Math.min(totalSize, BROWSER_MAX_SIZE);
  const realRange = totalSize - viewportSize;
  const displayRange = displaySize - viewportSize;
  return displayRange > 0
    ? realRange / displayRange
    : 1;
}

/**
 * Calculates the physical size to be rendered in the DOM.
 *
 * @param isWindow - If the container is the window.
 * @param totalSize - Total virtual size (VU).
 * @returns Physical size (DU).
 */
export function calculateRenderedSize(isWindow: boolean, totalSize: number): number {
  return isWindow
    ? totalSize
    : Math.min(totalSize, BROWSER_MAX_SIZE);
}

/**
 * Maps a display scroll position to a virtual content position.
 *
 * @param displayPos - Display pixel position (DU).
 * @param hostOffset - Offset of the host element in display pixels (DU).
 * @param scale - Coordinate scaling factor (VU/DU).
 * @returns Virtual content position (VU).
 */
export function displayToVirtual(displayPos: number, hostOffset: number, scale: number): number {
  return (displayPos - hostOffset) * scale;
}

/**
 * Maps a scrollbar thumb offset onto a virtual scroll offset.
 *
 * @param offset - Thumb offset from the start of the track (DU).
 * @param renderedSize - Physical size of the scrollable content (DU).
 * @param viewportSize - Size of the visible area (DU).
 * @param hostOffset - Offset of the host element within its scroll container (DU).
 * @param scale - Coordinate scaling factor (VU/DU).
 * @returns The virtual offset to scroll to, or `null` when the thumb reached the
 *   end of its travel, where the content end is the only valid target.
 */
export function scrollbarOffsetToVirtual(offset: number, renderedSize: number, viewportSize: number, hostOffset: number, scale: number): number | null {
  if (offset >= renderedSize - viewportSize - 0.5) {
    return null;
  }
  return displayToVirtual(offset, hostOffset, scale);
}

/**
 * Maps a virtual content position to a display scroll position.
 *
 * @param virtualPos - Virtual content position (VU).
 * @param hostOffset - Offset of the host element in display pixels (DU).
 * @param scale - Coordinate scaling factor (VU/DU).
 * @returns Display pixel position (DU).
 */
export function virtualToDisplay(virtualPos: number, hostOffset: number, scale: number): number {
  return virtualPos / scale + hostOffset;
}

/**
 * Calculates the style object for a rendered item.
 *
 * @returns Style object.
 * @see ItemStyleParams
 */
export function calculateItemStyle<T = unknown>({
  item,
  direction,
  itemSize,
  containerTag,
  paddingStartX,
  paddingStartY,
  isHydrated,
  isRtl,
  omitTransform = false,
}: ItemStyleParams<T>) {
  const isVertical = direction === 'vertical';
  const isHorizontal = direction === 'horizontal';
  const isBoth = direction === 'both';
  const isDynamic = itemSize === undefined || itemSize === null || itemSize === 0;

  const style: Record<string, string | number | undefined> = {
    blockSize: isHorizontal
      ? '100%'
      : (!isDynamic
        ? `${ item.size.height }px`
        : 'auto'),
  };

  if (isVertical && containerTag === 'table') {
    style.minInlineSize = '100%';
  } else {
    style.inlineSize = isVertical
      ? '100%'
      : (!isDynamic
        ? `${ item.size.width }px`
        : 'auto');
  }

  if (isDynamic) {
    if (!isVertical) {
      style.minInlineSize = '1px';
    }
    if (!isHorizontal) {
      style.minBlockSize = '1px';
    }
  }

  if (isHydrated && !omitTransform) {
    const isStickingVertically = item.isStickyActiveY ?? (item.isStickyActive && (isVertical || isBoth));
    const isStickingHorizontally = item.isStickyActiveX ?? (item.isStickyActive && isHorizontal);

    const tx = isRtl
      ? -(isStickingHorizontally ? item.stickyOffset.x : item.offset.x)
      : (isStickingHorizontally ? item.stickyOffset.x : item.offset.x);
    const ty = isStickingVertically ? item.stickyOffset.y : item.offset.y;

    if (item.isStickyActive || item.isStickyActiveX || item.isStickyActiveY) {
      style.insetBlockStart = isStickingVertically
        ? `${ paddingStartY }px`
        : 'auto';
      style.insetInlineStart = isStickingHorizontally
        ? `${ paddingStartX }px`
        : 'auto';
      style.transform = `translate(${ tx }px, ${ ty }px)`;
    } else {
      style.transform = `translate(${ tx }px, ${ item.offset.y }px)`;
    }
  }

  return style;
}

/**
 * Calculates the SSR offsets for items based on the configured SSR range and direction.
 *
 * @param direction - Scroll direction.
 * @param ssrRange - SSR configuration.
 * @param fixedItemSize - Fixed item size (VU).
 * @param fixedColumnWidth - Fixed column width (VU).
 * @param gap - Item gap (VU).
 * @param columnGap - Column gap (VU).
 * @param queryY - Resolver for vertical offset (VU).
 * @param queryX - Resolver for horizontal offset (VU).
 * @param queryColumn - Resolver for column offset (VU).
 * @returns Offset X and Y (VU).
 */
export function calculateSSROffsets(
  direction: ScrollDirection,
  ssrRange: SSRRange,
  fixedItemSize: number | null,
  fixedColumnWidth: number | null,
  gap: number,
  columnGap: number,
  queryY: (index: number) => number,
  queryX: (index: number) => number,
  queryColumn: (index: number) => number,
): { x: number; y: number; } {
  const ssrStartRow = ssrRange.start || 0;
  const ssrStartCol = ssrRange.colStart || 0;

  let x = 0;
  const y = (direction !== 'horizontal')
    ? calculateOffsetAt(ssrStartRow, fixedItemSize, gap, queryY)
    : 0;

  if (direction === 'horizontal') {
    x = calculateOffsetAt(ssrStartCol, fixedItemSize, columnGap, queryX);
  } else if (direction === 'both') {
    x = calculateOffsetAt(ssrStartCol, fixedColumnWidth, columnGap, queryColumn);
  }

  return { x, y };
}

/**
 * Detects how many items were prepended to the list based on item identity.
 *
 * Only the previous first item and the previous length take part: the added
 * prefix is searched for that reference. Keeping a full copy of the list is
 * therefore unnecessary, and the two scalars are just as immune to later
 * in-place mutation of the live array.
 *
 * @param prevFirstItem - First item of the previous list.
 * @param prevLength - Length of the previous list.
 * @param newItems - Current items list.
 * @returns Number of prepended items.
 */
export function calculatePrependCount<T>(prevFirstItem: T | undefined, prevLength: number, newItems: T[]): number {
  if (prevLength === 0 || newItems.length <= prevLength) {
    return 0;
  }
  if (prevFirstItem === undefined) {
    return 0;
  }
  const limit = newItems.length - prevLength;
  for (let i = 1; i <= limit; i++) {
    if (newItems[ i ] === prevFirstItem) {
      return i;
    }
  }
  return 0;
}

/** Fractions of the list length that identity probes are read from. */
const ITEM_PROBE_FRACTIONS = [ 0, 0.25, 0.5, 0.75, 1 ] as const;

/** Index a probe is read from for a list of `length` items. */
const itemProbeIndex = (length: number, fraction: number) => Math.min(length - 1, Math.floor(length * fraction));

/** Identity probes kept between two items lists. */
export interface ItemsSnapshot<T> {
  /** Length of the previous list. */
  length: number;
  /** Item identities read at fixed fractions of the previous list. */
  probes: readonly T[];
}

/** How the current items list differs from the previous one. */
export interface ItemsChange {
  /** Number of items prepended before the previous first item. */
  prependCount: number;
  /** Whether the change only appended items after the previous last item. */
  appendOnly: boolean;
  /** Whether the items changed at all (false when only props changed). */
  changed: boolean;
  /**
   * Whether stored measurements belong to other items. True for removals,
   * reorders and dataset replacements, where index-keyed sizes cannot be kept.
   */
  resetMeasurements: boolean;
}

/**
 * Takes the identity probes used to compare two items lists.
 *
 * @param items - Items list to probe.
 * @returns The length and the probe identities.
 * @see ItemsSnapshot
 */
export function takeItemsSnapshot<T>(items: readonly T[]): ItemsSnapshot<T> {
  return {
    length: items.length,
    probes: items.length === 0
      ? []
      : ITEM_PROBE_FRACTIONS.map((fraction) => items[ itemProbeIndex(items.length, fraction) ] as T),
  };
}

/**
 * Classifies an items list change from identity probes and the length.
 *
 * Appends keep the measurements of the previous items, prepends keep them once
 * shifted, and anything else (removal, reorder, dataset replacement) makes the
 * index-keyed measurements meaningless. The checks read positions in the
 * previous list, so an in-place mutation is classified the same way as a
 * replaced array.
 *
 * A change that leaves every probe intact is treated as unchanged; moving
 * items between two probes without touching them is not detected.
 *
 * @param snapshot - Probes of the previous list.
 * @param items - Current items list.
 * @returns How the list changed.
 * @see ItemsSnapshot
 * @see ItemsChange
 */
export function calculateItemsChange<T>(snapshot: ItemsSnapshot<T>, items: T[]): ItemsChange {
  const { length, probes } = snapshot;
  const probeChanged = probes.some((probe, index) => items[ itemProbeIndex(length, ITEM_PROBE_FRACTIONS[ index ]!) ] !== probe);
  const changed = items.length !== length || probeChanged;

  if (!changed) {
    return {
      prependCount: 0,
      appendOnly: true,
      changed: false,
      resetMeasurements: false,
    };
  }

  const prependCount = calculatePrependCount(probes[ 0 ], length, items);
  const appendOnly = length > 0
    && items.length >= length
    && !probeChanged;

  return {
    prependCount,
    appendOnly,
    changed: true,
    resetMeasurements: prependCount === 0 && !appendOnly,
  };
}

/**
 * Finds an item in a list, starting from an expected index.
 *
 * Searching outwards from where the item used to be keeps insertions and
 * removals near the top cheap; the worst case is still a full scan, so the
 * helper is meant for one lookup per list change.
 *
 * @param items - Current items list.
 * @param item - Item to find by identity.
 * @param hint - Index the item occupied in the previous list.
 * @returns Index of the item, or `-1` when it is gone.
 */
export function findItemIndex<T>(items: readonly T[], item: T, hint: number): number {
  const count = items.length;
  if (count === 0) {
    return -1;
  }
  const start = Math.max(0, Math.min(Math.trunc(hint), count - 1));
  if (items[ start ] === item) {
    return start;
  }
  for (let offset = 1; offset < count; offset++) {
    const before = start - offset;
    const after = start + offset;
    if (before >= 0 && items[ before ] === item) {
      return before;
    }
    if (after < count && items[ after ] === item) {
      return after;
    }
  }
  return -1;
}

/**
 * Calculates the next step in an inertia animation.
 *
 * @param velocity - Current velocity.
 * @param velocity.x - Horizontal velocity.
 * @param velocity.y - Vertical velocity.
 * @param friction - Friction coefficient (0-1).
 * @param frameTime - Time elapsed since last frame in ms (default 16ms).
 * @returns Next velocity and distance to move.
 */
export function calculateInertiaStep(
  velocity: { x: number; y: number; },
  friction: number,
  frameTime: number = 16,
) {
  const nextVelocity = {
    x: velocity.x * friction,
    y: velocity.y * friction,
  };

  return {
    nextVelocity,
    delta: {
      x: nextVelocity.x * frameTime,
      y: nextVelocity.y * frameTime,
    },
  };
}

/**
 * Calculates instantaneous velocity from position change.
 *
 * @param lastPos - Previous position.
 * @param lastPos.x - Horizontal position.
 * @param lastPos.y - Vertical position.
 * @param currentPos - Current position.
 * @param currentPos.x - Horizontal position.
 * @param currentPos.y - Vertical position.
 * @param dt - Time delta in ms.
 * @returns Calculated velocity {x, y}.
 */
export function calculateInstantaneousVelocity(
  lastPos: { x: number; y: number; },
  currentPos: { x: number; y: number; },
  dt: number,
) {
  if (dt <= 0) {
    return { x: 0, y: 0 };
  }
  return {
    x: (lastPos.x - currentPos.x) / dt,
    y: (lastPos.y - currentPos.y) / dt,
  };
}

/**
 * Resolves the target index and alignment for snapping on a single axis.
 *
 * @param mode - The snap mode ('start', 'center', 'end', 'auto').
 * @param dir - The scroll direction on this axis.
 * @param currentIdx - The current first visible index.
 * @param currentEndIdx - The current last visible index.
 * @param relScroll - The current virtual scroll offset.
 * @param viewSize - The viewport dimension.
 * @param count - Total number of items/columns.
 * @param getSize - Resolver for item size.
 * @param getQuery - Resolver for item prefix sum.
 * @param getIndexAt - Resolver for index at a virtual offset.
 * @returns Snap result or null.
 */
export function resolveSnap(
  mode: SnapMode,
  dir: 'start' | 'end' | null,
  currentIdx: number,
  currentEndIdx: number,
  relScroll: number,
  viewSize: number,
  count: number,
  getSize: (i: number) => number,
  getQuery: (i: number) => number,
  getIndexAt: (o: number) => number,
): SnapResult | null {
  let effectiveMode = mode;
  if (mode === 'auto') {
    if (dir === 'start') {
      effectiveMode = 'end';
    } else if (dir === 'end') {
      effectiveMode = 'start';
    } else {
      return null;
    }
  }

  if (mode === 'next') {
    if (dir === 'end') {
      // Scrolling items UP (towards end of list) -> snap to NEXT item start
      const size = getSize(currentIdx);
      if (size > viewSize) {
        return null;
      }
      const scrolledOut = relScroll - getQuery(currentIdx);
      const threshold = Math.min(5, size * 0.1);
      if (scrolledOut <= threshold) {
        return {
          index: currentIdx,
          align: 'start' as const,
        };
      }
      return {
        index: Math.min(count - 1, currentIdx + 1),
        align: 'start' as const,
      };
    } else if (dir === 'start') {
      // Scrolling items DOWN (towards start of list) -> snap to PREVIOUS item end
      const size = getSize(currentEndIdx);
      if (size > viewSize) {
        return null;
      }
      const scrolledOutBottom = (getQuery(currentEndIdx) + size) - (relScroll + viewSize);
      const threshold = Math.min(5, size * 0.1);
      if (scrolledOutBottom <= threshold) {
        return {
          index: currentEndIdx,
          align: 'end' as const,
        };
      }
      return {
        index: Math.max(0, currentEndIdx - 1),
        align: 'end' as const,
      };
    } else {
      return null;
    }
  }

  if (effectiveMode === 'start') {
    const size = getSize(currentIdx);
    // Ignore items larger than viewport to prevent jarring jumps
    if (size > viewSize) {
      return null;
    }
    const visibleAmount = getQuery(currentIdx) + size - relScroll;
    return {
      index: Math.min(count - 1, visibleAmount / size >= 0.5
        ? currentIdx
        : currentIdx + 1),
      align: 'start' as const,
    };
  }
  if (effectiveMode === 'end') {
    const size = getSize(currentEndIdx);
    if (size > viewSize) {
      return null;
    }
    const visibleAmount = relScroll + viewSize - getQuery(currentEndIdx);
    return {
      index: Math.max(0, visibleAmount / size >= 0.5
        ? currentEndIdx
        : currentEndIdx - 1),
      align: 'end' as const,
    };
  }
  if (effectiveMode === 'center') {
    const center = relScroll + viewSize / 2;
    const idx = Math.max(0, Math.min(count - 1, getIndexAt(center)));
    const size = getSize(idx);
    if (size > viewSize) {
      return null;
    }
    return { index: idx, align: 'center' as const };
  }
  return null;
}
