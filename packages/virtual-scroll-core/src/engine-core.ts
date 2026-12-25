import type { ExtensionContext, VirtualScrollExtension } from './extensions';
/* global ScrollToOptions */
import type { ComputedRef, ReactivityInstance, Ref } from './reactivity-ambient';
import type {
  ColumnRange,
  Point,
  RenderedItem,
  ScrollAlignment,
  ScrollAlignmentOptions,
  ScrollDetails,
  ScrollDirection,
  ScrollToIndexOptions,
  ScrollToIndexResult,
  ScrollToOffsetOptions,
  VirtualScrollProps,
} from './types';

import { attachEngineStore } from './engine-store';
import { computed, getCurrentInstance, onMounted, onUnmounted, ref, watch, withReactivity } from './reactivity-ambient';
import { useVirtualScrollSizes } from './sizes';
import {
  DEFAULT_BUFFER,
  DEFAULT_COLUMN_WIDTH,
  DEFAULT_ITEM_SIZE,
} from './types';
import {
  calcAxisSize,
  calcColumnRange,
  calcIndexAt,
  calcItemPos,
  calcOffsetAt,
  calcRange,
  calcRangeSize,
  calcScrollTarget,
  calcTotalSize,
} from './utils/logic-core';
import { getPaddingX, getPaddingY, isElement, isScrollableElement, isScrollToIndexOptions, isWindowLike, scrollTo } from './utils/scroll';
import {
  calculateRenderedSize,
  calculateSSROffsets,
  displayToVirtual,
  findItemIndex,
  virtualToDisplay,
} from './utils/virtual-scroll-logic';

/** Idle time after the last scroll event before the interaction is considered over. */
const SCROLL_END_DELAY = 150;
/** Accepted values of the `direction` prop, used to validate it without allocating. */
const DIRECTION_SET: ReadonlySet<string> = new Set([ 'vertical', 'horizontal', 'both' ]);

/** Wraps a pair of refs in a `{ x, y }` point with reactive accessors (no Proxy). */
function createPoint(x: Ref<number>, y: Ref<number>): Point {
  return {
    get x() { return x.value; },
    set x(value: number) { x.value = value; },
    get y() { return y.value; },
    set y(value: number) { y.value = value; },
  };
}

/**
 * Value returned by {@link useVirtualScroll}: the render window, the derived
 * geometry, the programmatic scroll API and the internal state the component
 * wrapper reads.
 */
export interface UseVirtualScrollReturn<T = unknown> {
  /** Reactive list of items to render in the current viewport. */
  renderedItems: ComputedRef<RenderedItem<T>[]>;
  /** Total calculated width of the scrollable content area (VU). */
  totalWidth: ComputedRef<number>;
  /** Total calculated height of the scrollable content area (VU). */
  totalHeight: ComputedRef<number>;
  /** Physical width of the content in the DOM (clamped to browser limits, DU). */
  renderedWidth: ComputedRef<number>;
  /** Physical height of the content in the DOM (clamped to browser limits, DU). */
  renderedHeight: ComputedRef<number>;
  /** Physical width of the virtualized content area, before clamping (DU). */
  renderedVirtualWidth: ComputedRef<number>;
  /** Physical height of the virtualized content area, before clamping (DU). */
  renderedVirtualHeight: ComputedRef<number>;
  /** Detailed information about the current scroll state. */
  scrollDetails: ComputedRef<ScrollDetails<T>>;
  /** Information about the currently visible range of columns. */
  columnRange: ComputedRef<ColumnRange>;
  /** Helper to get the height of a specific row (VU). */
  getRowHeight: (index: number) => number;
  /** Helper to get the width of a specific column (VU). */
  getColumnWidth: (index: number) => number;
  /** Helper to get the virtual offset of a specific row (VU). */
  getRowOffset: (index: number) => number;
  /** Helper to get the virtual offset of a specific column (VU). */
  getColumnOffset: (index: number) => number;
  /** Helper to get the virtual offset of a specific item (VU). */
  getItemOffset: (index: number) => number;
  /** Helper to get the size of a specific item along the scroll axis (VU). */
  getItemSize: (index: number) => number;
  /** Helper to get the row (or item) index at a specific virtual offset (VU). */
  getRowIndexAt: (offset: number) => number;
  /** Helper to get the column index at a specific virtual offset (VU). */
  getColumnIndexAt: (offset: number) => number;
  /** Programmatically scroll to a specific row and/or column. */
  scrollToIndex: (rowIndex?: number | null, colIndex?: number | null, options?: ScrollAlignment | ScrollAlignmentOptions | ScrollToIndexOptions) => ScrollToIndexResult;
  /** Programmatically scroll to a specific virtual pixel offset (VU). */
  scrollToOffset: (x?: number | null, y?: number | null, options?: ScrollToOffsetOptions) => void;
  /** Immediately stops any currently active smooth scroll animation and clears pending corrections. */
  stopProgrammaticScroll: () => void;
  /** Adjusts the scroll position to compensate for measurement changes. */
  handleScrollCorrection: (addedX: number, addedY: number) => void;
  /** Content-size correction applied to the scroll position (VU). */
  scrollCorrection: Ref<Point>;
  /** Updates the size of a single item from measurements. */
  updateItemSize: (index: number, inlineSize: number, blockSize: number, element?: HTMLElement | undefined) => void;
  /** Updates the size of multiple items from measurements. */
  updateItemSizes: (updates: Array<{ index: number; inlineSize: number; blockSize: number; element?: HTMLElement | undefined; }>) => void;
  /** Updates the physical offset of the component relative to its scroll container. */
  updateHostOffset: () => void;
  /** Detects the current direction (LTR/RTL) of the scroll container. */
  updateDirection: () => void;
  /** Resets all dynamic measurements and re-initializes from current props. */
  refresh: () => void;
  /** Whether the component has finished its first client-side mount and hydration. */
  isHydrated: Ref<boolean>;
  /** Whether the scroll container is the window object. */
  isWindowContainer: ComputedRef<boolean>;
  /** Whether the scroll container is in Right-to-Left (RTL) mode. */
  isRtl: Ref<boolean>;
  /** Coordinate scaling factor for X axis. */
  scaleX: Ref<number>;
  /** Coordinate scaling factor for Y axis. */
  scaleY: Ref<number>;
  /** Absolute offset of the component within its container (DU). */
  componentOffset: Point;
  /** Inline-start/block-start padding of the scroll container, used to align the virtual scrollbar overlay (DU). */
  scrollbarOffset: Point;
}

/** Plain-value view of the engine state, stable between changes. */
export interface VirtualScrollSnapshot<T = unknown> {
  renderedItems: RenderedItem<T>[];
  totalWidth: number;
  totalHeight: number;
  renderedWidth: number;
  renderedHeight: number;
  renderedVirtualWidth: number;
  renderedVirtualHeight: number;
  scrollDetails: ScrollDetails<T>;
  columnRange: ColumnRange;
  isHydrated: boolean;
  isWindowContainer: boolean;
  isRtl: boolean;
  scaleX: number;
  scaleY: number;
  componentOffset: Point;
  scrollbarOffset: Point;
  scrollCorrection: Point;
}

/**
 * The reactive core of the engine: everything {@link UseVirtualScrollReturn}
 * exposes plus the prop-push entry point. Adapters that drive their own store
 * (Vue) only need this surface; {@link attachEngineStore} adds snapshots,
 * subscriptions and lifecycle control.
 */
export interface ReactiveVirtualScrollEngine<T = unknown> extends UseVirtualScrollReturn<T> {
  /** Replaces the current props (shallow object comparison is the adapter's job). */
  updateProps: (props: VirtualScrollProps<T>) => void;
}

/**
 * The framework-independent engine.
 *
 * Everything in {@link UseVirtualScrollReturn} is a ref-like value supplied by
 * the injected reactivity. The extra methods are the host-facing surface:
 * adapters push prop updates, subscribe to changes, and drive mount/unmount.
 */
export interface VirtualScrollEngine<T = unknown> extends ReactiveVirtualScrollEngine<T> {
  /** Reads all state as plain values; repeated calls return the same object until a change. */
  getSnapshot: () => VirtualScrollSnapshot<T>;
  /** Calls `listener` after any tracked change. Returns an unsubscribe function. */
  subscribe: (listener: () => void) => () => void;
  /** Runs the engine's mount phase (attach listeners, hydrate, initial scroll). */
  mount: () => void;
  /** Stops watchers/effects and runs unmount cleanup. */
  unmount: () => void;
}

/**
 * Creates a reactive virtual scroll engine without the store surface.
 *
 * Framework adapters import this entry so the built-in `DefaultReactivity`
 * (used only by `createVirtualScroll`) and the snapshot/subscription plumbing
 * stay out of their bundles.
 *
 * @param initialProps - The initial configuration. Push later changes with
 * `engine.updateProps`; the engine never reads framework state directly.
 * @param extensions - Optional list of extensions (RTL, snapping, sticky, …).
 * @param reactivity - The host reactivity instance to use.
 */
export function createReactiveEngine<T = unknown>(
  initialProps: VirtualScrollProps<T>,
  extensions: VirtualScrollExtension<T>[],
  reactivity: ReactivityInstance,
): ReactiveVirtualScrollEngine<T> {
  return withReactivity(reactivity, () => buildEngine(initialProps, extensions, reactivity));
}

/**
 * Creates a virtual scroll engine with an explicit reactivity provider.
 *
 * @param initialProps - The initial configuration. Push later changes with
 * `engine.updateProps`; the engine never reads framework state directly.
 * @param extensions - Optional list of extensions (RTL, snapping, sticky, …).
 * @param reactivity - The host reactivity instance to use.
 */
export function createEngine<T = unknown>(
  initialProps: VirtualScrollProps<T>,
  extensions: VirtualScrollExtension<T>[],
  reactivity: ReactivityInstance,
): VirtualScrollEngine<T> {
  return attachEngineStore(createReactiveEngine(initialProps, extensions, reactivity), reactivity);
}

function buildEngine<T>(
  initialProps: VirtualScrollProps<T>,
  extensions: VirtualScrollExtension<T>[],
  reactivity: ReactivityInstance,
): ReactiveVirtualScrollEngine<T> {
  const props = ref(initialProps) as Ref<VirtualScrollProps<T>>;
  /**
   * Captured host tick. Calls made after construction (scroll end, measurement
   * settles) must not read the ambient reactivity, which belongs to whoever is
   * executing at that moment.
   */
  const tick = <T = void>(callback?: () => T): Promise<T> => reactivity.nextTick<T>(callback);

  // --- State ---
  /**
   * Resolves the effective scroll container.
   * Falls back to the host element (not straight to `window`) so a self-scrolling
   * host gets zero offsets and element-targeted scroll writes even while the host
   * ref is still being wired during hydration/mount.
   */
  const getContainer = () => props.value.container || props.value.hostRef || window;

  /** Reads the scroll offsets of a window, document or element source. */
  const readContainerScroll = (source: unknown): { x: number; y: number; } => (typeof window !== 'undefined' && (source === window || source === document))
    ? { x: window.scrollX, y: window.scrollY }
    : { x: (source as HTMLElement).scrollLeft, y: (source as HTMLElement).scrollTop };

  /** Reads the visible viewport size of a window, document or element source. */
  const readContainerViewport = (source: unknown): { w: number; h: number; } => (typeof window !== 'undefined' && (source === window || source === document))
    ? { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight }
    : { w: (source as HTMLElement).clientWidth, h: (source as HTMLElement).clientHeight };

  /** Current horizontal display scroll position (DU). */
  const scrollX = ref(0);
  /** Current vertical display scroll position (DU). */
  const scrollY = ref(0);
  /** Current horizontal virtual scroll position (VU). */
  const internalScrollX = ref(0);
  /** Current vertical virtual scroll position (VU). */
  const internalScrollY = ref(0);
  /** Whether the container is currently being scrolled. */
  const isScrolling = ref(false);
  /** Whether the component has finished its first client-side mount. */
  const isHydrated = ref(false);
  /** Whether the component is in the process of initial hydration. */
  const isHydrating = ref(false);
  /** Whether the component is currently mounted in the DOM. */
  const isMounted = ref(false);
  /** Whether the current text direction is Right-to-Left. */
  const isRtl = ref(false);
  /** Current physical width of the visible viewport area (DU). */
  const viewportWidth = ref(0);
  /** Current physical height of the visible viewport area (DU). */
  const viewportHeight = ref(0);
  /** Current offset of the items wrapper relative to the scroll container (DU). */
  const hostOffset = createPoint(ref(0), ref(0));
  /** Current offset of the root host element relative to the scroll container (DU). */
  const hostRefOffset = createPoint(ref(0), ref(0));
  /** Inline-start/block-start padding of the scroll container (DU): the virtual scrollbar overlay is anchored to the content box while the viewport is sized to the padding box. */
  const scrollbarOffset = createPoint(ref(0), ref(0));
  /** Timeout handle for the scroll end detection. */
  let scrollTimeout: ReturnType<typeof setTimeout> | undefined;

  /** Scaling factor for horizontal virtual coordinates. */
  const scaleX = ref(1);
  /** Scaling factor for vertical virtual coordinates. */
  const scaleY = ref(1);

  /** Current horizontal scroll direction. */
  const scrollDirectionX = ref<'start' | 'end' | null>(null);
  /** Current vertical scroll direction. */
  const scrollDirectionY = ref<'start' | 'end' | null>(null);

  /** Information about a scroll operation that is waiting for measurements. */
  const pendingScroll = ref<{
    rowIndex: number | null | undefined;
    colIndex: number | null | undefined;
    options: ScrollToIndexOptions;
    /** Offset-based target (from scrollToOffset): re-clamped when measurements settle. */
    offsetX?: number;
    /** Offset-based target (from scrollToOffset): re-clamped when measurements settle. */
    offsetY?: number;
    /** Extra clamp allowance (loading slot) for the offset-based target; always set (0 when none). */
    endExtraX: number;
    /** Extra clamp allowance (loading slot) for the offset-based target; always set (0 when none). */
    endExtraY: number;
    /** Virtual target issued with the original scroll (index-based): detects measurement-driven target changes. */
    targetX?: number;
    /** Virtual target issued with the original scroll (index-based): detects measurement-driven target changes. */
    targetY?: number;
  } | null>(null);

  /** Whether the current scroll operation was initiated programmatically. */
  const isProgrammaticScroll = ref(false);

  /**
   * Set when a programmatic scroll targets the content end (bottom/right edge).
   * While set, measurement settle updates re-clamp to the new end so the first
   * jump-to-end lands flush even when the tail rows were only estimates.
   */
  let bottomIntentX = false;
  let bottomIntentY = false;
  /** End allowance (loading slot) captured with the intent, kept during re-clamps. */
  let bottomExtraX = 0;
  let bottomExtraY = 0;
  /** Timeout handle for smooth programmatic scroll completion. */
  let programmaticScrollTimer: ReturnType<typeof setTimeout> | undefined;

  /**
   * Immediately stops any currently active smooth scroll animation and clears pending corrections.
   */
  const stopProgrammaticScroll = () => {
    isProgrammaticScroll.value = false;
    clearTimeout(programmaticScrollTimer);
    pendingScroll.value = null;
  };

  /**
   * Marks the scroll as programmatic and sets a timeout to clear the flag.
   * Smooth scrolls also trigger checkPendingScroll on completion.
   */
  function startProgrammaticScroll(behavior: 'auto' | 'smooth' | undefined) {
    isProgrammaticScroll.value = true;
    clearTimeout(programmaticScrollTimer);
    if (behavior === 'smooth') {
      programmaticScrollTimer = setTimeout(() => {
        isProgrammaticScroll.value = false;
        programmaticScrollTimer = undefined;
        checkPendingScroll();
      }, 1000);
    } else {
      programmaticScrollTimer = setTimeout(() => {
        isProgrammaticScroll.value = false;
        programmaticScrollTimer = undefined;
      }, 150);
    }
  }

  /** Horizontal virtual scroll position at the start of the current scroll interaction (VU). */
  let scrollStartX = 0;
  /** Vertical virtual scroll position at the start of the current scroll interaction (VU). */
  let scrollStartY = 0;

  // --- Computed Config ---
  /** Validated scroll direction. */
  const direction = computed(() => {
    const d = props.value.direction as ScrollDirection;
    return DIRECTION_SET.has(d)
      ? d
      : 'vertical' as ScrollDirection;
  });

  /** Whether the items have dynamic height or width. */
  const isDynamicItemSize = computed(() => {
    const size = props.value.itemSize;
    return size === undefined || size === null || size === 0;
  });

  /** Whether the columns have dynamic widths. */
  const isDynamicColumnWidth = computed(() => {
    const width = props.value.columnWidth;
    return width === undefined || width === null || width === 0;
  });

  /** Fixed pixel size of items if configured as a number. */
  const fixedItemSize = computed(() => {
    const size = props.value.itemSize;
    return typeof size === 'number' && size > 0
      ? size
      : null;
  });

  /** Fixed pixel width of columns if configured as a number. */
  const fixedColumnWidth = computed(() => {
    const width = props.value.columnWidth;
    return typeof width === 'number' && width > 0
      ? width
      : null;
  });

  /** Fallback size for items before they are measured. */
  const defaultSize = computed(() => props.value.defaultItemSize || fixedItemSize.value || DEFAULT_ITEM_SIZE);
  const {
    itemSizesX,
    itemSizesY,
    columnSizes,
    measuredColumns,
    measuredItemsY,
    treeUpdateFlag,
    getSizeAt,
    getItemBaseSize,
    initializeSizes,
    updateItemSizes: coreUpdateItemSizes,
    refresh: coreRefresh,
  } = useVirtualScrollSizes(computed(() => ({
    props: props.value,
    isDynamicItemSize: isDynamicItemSize.value,
    isDynamicColumnWidth: isDynamicColumnWidth.value,
    defaultSize: defaultSize.value,
    fixedItemSize: fixedItemSize.value,
    direction: direction.value,
  })));

  /** Normalized item and column gaps (VU). */
  const gap = computed(() => props.value.gap || 0);
  const columnGap = computed(() => props.value.columnGap || 0);

  /** Resolved paddings for every axis and padding slot (DU). */
  const paddings = computed(() => {
    const p = props.value;
    const d = p.direction;
    return {
      psX: getPaddingX(p.scrollPaddingStart, d),
      psY: getPaddingY(p.scrollPaddingStart, d),
      peX: getPaddingX(p.scrollPaddingEnd, d),
      peY: getPaddingY(p.scrollPaddingEnd, d),
      fsX: getPaddingX(p.flowPaddingStart, d),
      fsY: getPaddingY(p.flowPaddingStart, d),
      feX: getPaddingX(p.flowPaddingEnd, d),
      feY: getPaddingY(p.flowPaddingEnd, d),
      ssX: getPaddingX(p.stickyStart, d),
      ssY: getPaddingY(p.stickyStart, d),
      seX: getPaddingX(p.stickyEnd, d),
      seY: getPaddingY(p.stickyEnd, d),
    };
  });

  const usableWidth = computed(() => viewportWidth.value - (direction.value !== 'vertical'
    ? (paddings.value.ssX + paddings.value.seX)
    : 0));
  const usableHeight = computed(() => viewportHeight.value - (direction.value !== 'horizontal'
    ? (paddings.value.ssY + paddings.value.seY)
    : 0));

  const totalSize = computed(() => {
    // eslint-disable-next-line ts/no-unused-expressions
    treeUpdateFlag.value;
    const p = props.value;

    return calcTotalSize(
      direction.value,
      p.items.length,
      p.columnCount || 0,
      fixedItemSize.value,
      fixedColumnWidth.value,
      gap.value,
      columnGap.value,
      usableWidth.value,
      usableHeight.value,
      itemSizesX,
      itemSizesY,
      columnSizes,
    );
  });

  const isWindowContainer = computed(() => isWindowLike(props.value.container));
  const virtualWidth = computed(() => totalSize.value.width + paddings.value.psX + paddings.value.peX);
  const virtualHeight = computed(() => totalSize.value.height + paddings.value.psY + paddings.value.peY);
  const totalWidth = computed(() => (paddings.value.fsX + paddings.value.ssX + paddings.value.seX + paddings.value.feX + virtualWidth.value));
  const totalHeight = computed(() => (paddings.value.fsY + paddings.value.ssY + paddings.value.seY + paddings.value.feY + virtualHeight.value));

  const componentOffsetX = computed(() => Math.max(0, hostOffset.x - (paddings.value.fsX + paddings.value.ssX)));
  const componentOffsetY = computed(() => Math.max(0, hostOffset.y - (paddings.value.fsY + paddings.value.ssY)));
  const componentOffset: Point = {
    get x() { return componentOffsetX.value; },
    get y() { return componentOffsetY.value; },
  };

  const renderedWidth = computed(() => calculateRenderedSize(isWindowContainer.value, totalWidth.value));
  const renderedHeight = computed(() => calculateRenderedSize(isWindowContainer.value, totalHeight.value));
  const renderedVirtualWidth = computed(() => calculateRenderedSize(isWindowContainer.value, virtualWidth.value));
  const renderedVirtualHeight = computed(() => calculateRenderedSize(isWindowContainer.value, virtualHeight.value));

  const relativeScrollX = computed(() => {
    if (direction.value === 'vertical') {
      return 0;
    }
    const pads = paddings.value;
    return internalScrollX.value - (pads.fsX + pads.ssX + pads.psX);
  });

  const relativeScrollY = computed(() => {
    if (direction.value === 'horizontal') {
      return 0;
    }
    const pads = paddings.value;
    return internalScrollY.value - (pads.fsY + pads.ssY + pads.psY);
  });

  /** Horizontal start of the item flow in virtual units (VU). */
  const itemsStartX = () => {
    const pads = paddings.value;
    return pads.fsX + pads.ssX + pads.psX;
  };
  /** Vertical start of the item flow in virtual units (VU). */
  const itemsStartY = () => {
    const pads = paddings.value;
    return pads.fsY + pads.ssY + pads.psY;
  };

  /**
   * Helper to get the row (or item) index at a specific vertical (or horizontal in horizontal mode) virtual offset (VU).
   * @param offset - The virtual pixel offset.
   */
  const getRowIndexAt = (offset: number) => {
    const isHorizontal = direction.value === 'horizontal';
    return calcIndexAt(
      offset,
      fixedItemSize.value,
      isHorizontal ? columnGap.value : gap.value,
      isHorizontal ? itemSizesX : itemSizesY,
    );
  };

  /**
   * Helper to get the column index at a specific horizontal virtual offset (VU).
   * @param offset - The virtual pixel offset.
   */
  const getColumnIndexAt = (offset: number) => {
    if (direction.value === 'both') {
      return calcIndexAt(
        offset,
        fixedColumnWidth.value,
        columnGap.value,
        columnSizes,
      );
    }
    if (direction.value === 'horizontal') {
      return getRowIndexAt(offset);
    }
    return 0;
  };

  /**
   * Helper to get the width of a specific column.
   * @param index - The column index.
   */
  const getColumnWidth = (index: number) => {
    const p = props.value;
    if (direction.value === 'both') {
      return getSizeAt(
        index,
        p.columnWidth,
        p.defaultColumnWidth || DEFAULT_COLUMN_WIDTH,
        columnGap.value,
        columnSizes,
        true,
      );
    }
    return getSizeAt(
      index,
      p.itemSize,
      p.defaultItemSize || DEFAULT_ITEM_SIZE,
      columnGap.value,
      itemSizesX,
      true,
    );
  };

  /**
   * Helper to get the virtual offset of a specific column.
   * @param index - The column index.
   */
  const getColumnOffset = (index: number) => {
    const offset = direction.value === 'both'
      ? calcOffsetAt(index, fixedColumnWidth.value, columnGap.value, columnSizes)
      : calcOffsetAt(index, fixedItemSize.value, columnGap.value, itemSizesX);
    return itemsStartX() + offset;
  };

  /**
   * Helper to get the height of a specific row.
   * @param index - The row index.
   */
  const getRowHeight = (index: number) => {
    if (direction.value === 'horizontal') {
      return usableHeight.value;
    }
    const p = props.value;
    return getSizeAt(
      index,
      p.itemSize,
      p.defaultItemSize || DEFAULT_ITEM_SIZE,
      gap.value,
      itemSizesY,
      false,
    );
  };

  /**
   * Helper to get the virtual offset of a specific row.
   * @param index - The row index.
   */
  const getRowOffset = (index: number) => itemsStartY() + calcOffsetAt(index, fixedItemSize.value, gap.value, itemSizesY);

  /**
   * Helper to get the virtual offset of a specific item.
   * @param index - The item index.
   */
  const getItemOffset = (index: number) => {
    const isHorizontal = direction.value === 'horizontal';
    return (isHorizontal
      ? itemsStartX()
      : itemsStartY())
    + calcOffsetAt(index, fixedItemSize.value, isHorizontal ? columnGap.value : gap.value, isHorizontal ? itemSizesX : itemSizesY);
  };

  /**
   * Helper to get the size of a specific item along the scroll axis.
   * @param index - The item index.
   */
  const getItemSize = (index: number) => (direction.value === 'horizontal'
    ? getColumnWidth(index)
    : getRowHeight(index));
  const updateDirection = () => {
    if (typeof window === 'undefined') {
      return;
    }
    const container = props.value.container || props.value.hostRef || window;
    const el = isElement(container)
      ? container
      : document.documentElement;
    const computedStyle = window.getComputedStyle(el);
    const newRtl = computedStyle.direction === 'rtl';
    if (isRtl.value !== newRtl) {
      isRtl.value = newRtl;
    }
  };

  /** Content-size correction applied to the scroll position (VU), or `{x: 0, y: 0}` when none. */
  const scrollCorrection = ref<Point>({ x: 0, y: 0 });

  const handleScrollCorrection = (addedX: number, addedY: number) => {
    // Published before the scroll is applied so motion that holds its own origin
    // (drag emulation) can follow the content instead of fighting the correction.
    scrollCorrection.value = { x: addedX, y: addedY };
    tick(() => {
      // `scrollToOffset` takes the container's own scroll position, not the
      // item-flow position: the flow start (header, sticky row, scroll padding)
      // precedes the virtual content, so it must stay part of the target.
      scrollToOffset(
        addedX > 0
          ? internalScrollX.value + addedX
          : null,
        addedY > 0
          ? internalScrollY.value + addedY
          : null,
        { behavior: 'auto' },
      );
    });
  };

  /** Whether a programmatic target reached the content end on one axis. */
  const hitsEnd = (target: number | null, max: number) => target !== null && target >= max - 0.5;

  /**
   * Marks end-intent axes when a programmatic target reaches the content end.
   */
  const markBottomIntents = (targetX: number | null, targetY: number | null, endExtraX = 0, endExtraY = 0) => {
    bottomIntentX = !isRtl.value && direction.value !== 'vertical'
      && hitsEnd(targetX, Math.max(0, totalWidth.value - viewportWidth.value + endExtraX));
    if (bottomIntentX) {
      bottomExtraX = endExtraX;
    }
    bottomIntentY = hitsEnd(targetY, Math.max(0, totalHeight.value - viewportHeight.value + endExtraY));
    if (bottomIntentY) {
      bottomExtraY = endExtraY;
    }
  };

  /** Resolves a scroll-to-index target from the live sizes and paddings. */
  const resolveScrollTarget = (
    rowIndex: number | null | undefined,
    colIndex: number | null | undefined,
    options: ScrollAlignment | ScrollAlignmentOptions | ScrollToIndexOptions | undefined,
    relativeX: number,
    relativeY: number,
  ) => {
    const p = props.value;
    const pads = paddings.value;
    return calcScrollTarget(
      rowIndex,
      colIndex,
      options,
      direction.value,
      viewportWidth.value,
      viewportHeight.value,
      totalWidth.value,
      totalHeight.value,
      gap.value,
      columnGap.value,
      fixedItemSize.value,
      fixedColumnWidth.value,
      relativeX,
      relativeY,
      itemSizesX,
      itemSizesY,
      columnSizes,
      scaleX.value,
      scaleY.value,
      componentOffset.x,
      componentOffset.y,
      p.stickyIndices || [],
      pads.ssX,
      pads.ssY,
      pads.seX,
      pads.seY,
      pads.fsX,
      pads.fsY,
      pads.psX,
      pads.psY,
      pads.peX,
      pads.peY,
    );
  };

  function scrollToIndex(
    rowIndex?: number | null,
    colIndex?: number | null,
    options?: ScrollAlignment | ScrollAlignmentOptions | ScrollToIndexOptions,
  ): ScrollToIndexResult {
    const opts = isScrollToIndexOptions(options)
      ? options
      : undefined;
    const isCorrection = opts?.isCorrection;
    const dryRun = opts?.dryRun;
    const behavior = opts?.behavior;

    const container = getContainer();

    const { targetX, targetY, effectiveAlignX, effectiveAlignY } = resolveScrollTarget(
      rowIndex,
      colIndex,
      options,
      relativeScrollX.value,
      relativeScrollY.value,
    );

    if (!isCorrection && !dryRun) {
      pendingScroll.value = {
        rowIndex,
        colIndex,
        options: {
          align: { x: effectiveAlignX, y: effectiveAlignY },
          ...(behavior != null
            ? { behavior }
            : {}),
        },
        // Index-based pending: no loading-slot allowance.
        endExtraX: 0,
        endExtraY: 0,
        targetX,
        targetY,
      };
    }

    const displayTargetX = virtualToDisplay(targetX, componentOffset.x, scaleX.value);
    const displayTargetY = virtualToDisplay(targetY, componentOffset.y, scaleY.value);
    const finalX = isRtl.value
      ? -displayTargetX
      : displayTargetX;
    const finalY = displayTargetY;

    const scrollBehavior = isCorrection
      ? 'auto'
      : (behavior || 'smooth');

    if (!dryRun) {
      startProgrammaticScroll(scrollBehavior);
    }

    const scrollOptions: ScrollToOptions = { behavior: scrollBehavior };
    if (colIndex !== null && colIndex !== undefined) {
      scrollOptions.left = isRtl.value
        ? finalX
        : Math.max(0, finalX);
    }
    if (rowIndex !== null && rowIndex !== undefined) {
      scrollOptions.top = Math.max(0, finalY);
    }

    if (!dryRun) {
      scrollTo(container, scrollOptions);
    }

    if (!isCorrection && !dryRun) {
      markBottomIntents(targetX, targetY);
    }

    if (!dryRun && (scrollBehavior === 'auto' || scrollBehavior === undefined)) {
      if (colIndex !== null && colIndex !== undefined) {
        scrollX.value = (isRtl.value
          ? finalX
          : Math.max(0, finalX));
        internalScrollX.value = targetX;
      }
      if (rowIndex !== null && rowIndex !== undefined) {
        scrollY.value = Math.max(0, finalY);
        internalScrollY.value = targetY;
      }
    }

    return {
      targetX,
      targetY,
      displayTargetX,
      displayTargetY,
    };
  }

  function scrollToOffset(x?: number | null, y?: number | null, options?: { behavior?: 'auto' | 'smooth'; isCorrection?: boolean; endExtraX?: number; endExtraY?: number; }) {
    const container = getContainer();
    // Internal corrections (settle re-clamps) must not restart the programmatic scroll state.
    if (!options?.isCorrection) {
      startProgrammaticScroll(options?.behavior);
    }

    // The virtual total excludes DOM content rendered after the wrapper (e.g.
    // the always-rendered loading slot); endExtra* lets the End key extend the
    // clamp so that content stays reachable.
    const clampMaxX = totalWidth.value - viewportWidth.value + (options?.endExtraX ?? 0);
    const clampMaxY = totalHeight.value - viewportHeight.value + (options?.endExtraY ?? 0);
    const clampedX = (x !== null && x !== undefined)
      ? Math.max(0, Math.min(x, clampMaxX))
      : null;
    const clampedY = (y !== null && y !== undefined)
      ? Math.max(0, Math.min(y, clampMaxY))
      : null;

    if (!options?.isCorrection) {
      markBottomIntents(clampedX, clampedY, options?.endExtraX ?? 0, options?.endExtraY ?? 0);
    }

    // Defer the final position until measurements settle: like scrollToIndex,
    // re-clamp against the updated totals when the scroll completes.
    pendingScroll.value = {
      rowIndex: null,
      colIndex: null,
      options: { behavior: options?.behavior ?? 'auto' },
      ...(clampedX !== null
        ? { offsetX: clampedX }
        : {}),
      ...(clampedY !== null
        ? { offsetY: clampedY }
        : {}),
      endExtraX: options?.endExtraX ?? 0,
      endExtraY: options?.endExtraY ?? 0,
    };

    if (clampedX !== null) {
      internalScrollX.value = clampedX;
    }
    if (clampedY !== null) {
      internalScrollY.value = clampedY;
    }

    const { x: currentX, y: currentY } = readContainerScroll(container);
    const displayTargetX = (clampedX !== null)
      ? virtualToDisplay(clampedX, componentOffset.x, scaleX.value)
      : null;
    const displayTargetY = (clampedY !== null)
      ? virtualToDisplay(clampedY, componentOffset.y, scaleY.value)
      : null;
    const targetX = (displayTargetX !== null)
      ? (isRtl.value
        ? -displayTargetX
        : displayTargetX)
      : currentX;
    const targetY = (displayTargetY !== null)
      ? displayTargetY
      : currentY;

    const scrollOptions: ScrollToOptions = { behavior: options?.behavior || 'auto' };
    if (x !== null && x !== undefined) {
      scrollOptions.left = targetX;
    }
    if (y !== null && y !== undefined) {
      scrollOptions.top = targetY;
    }
    scrollTo(container, scrollOptions);

    if (options?.behavior === 'auto' || options?.behavior === undefined) {
      if (x !== null && x !== undefined) {
        scrollX.value = targetX;
      }
      if (y !== null && y !== undefined) {
        scrollY.value = targetY;
      }
    }
  }

  const range = computed(() => {
    // eslint-disable-next-line ts/no-unused-expressions
    treeUpdateFlag.value;
    const p = props.value;
    if ((!isHydrated.value || isHydrating.value) && p.ssrRange) {
      return { start: p.ssrRange.start, end: p.ssrRange.end };
    }
    const bufferBefore = (p.ssrRange && !isScrolling.value)
      ? 0
      : (p.bufferBefore ?? DEFAULT_BUFFER);
    return calcRange(
      direction.value,
      relativeScrollX.value,
      relativeScrollY.value,
      usableWidth.value,
      usableHeight.value,
      p.items.length,
      bufferBefore,
      p.bufferAfter ?? DEFAULT_BUFFER,
      gap.value,
      columnGap.value,
      fixedItemSize.value,
      itemSizesX,
      itemSizesY,
    );
  });

  const currentIndex = computed(() => {
    // eslint-disable-next-line ts/no-unused-expressions
    treeUpdateFlag.value;
    const offsetX = relativeScrollX.value + paddings.value.ssX;
    const offsetY = relativeScrollY.value + paddings.value.ssY;
    const offset = direction.value === 'horizontal'
      ? offsetX
      : offsetY;
    return getRowIndexAt(offset);
  });

  const columnRange = computed(() => {
    // eslint-disable-next-line ts/no-unused-expressions
    treeUpdateFlag.value;
    const p = props.value;
    const totalCols = p.columnCount || 0;
    if (!totalCols) {
      return {
        start: 0,
        end: 0,
        padStart: 0,
        padEnd: 0,
      };
    }
    const totalColsWidth = calcAxisSize(totalCols, fixedColumnWidth.value, columnGap.value, columnSizes);
    if ((!isHydrated.value || isHydrating.value) && p.ssrRange) {
      const { colStart = 0, colEnd = 0 } = p.ssrRange;
      const safeStart = Math.max(0, colStart);
      const safeEnd = Math.min(totalCols, colEnd || totalCols);
      return calcColumnRange(
        totalCols,
        calcOffsetAt(safeStart, fixedColumnWidth.value, columnGap.value, columnSizes),
        calcRangeSize(safeStart, safeEnd, fixedColumnWidth.value, columnGap.value, columnSizes),
        0,
        fixedColumnWidth.value,
        columnGap.value,
        columnSizes,
        totalColsWidth,
      );
    }
    return calcColumnRange(
      totalCols,
      relativeScrollX.value,
      usableWidth.value,
      (p.ssrRange && !isScrolling.value)
        ? 0
        : 2,
      fixedColumnWidth.value,
      columnGap.value,
      columnSizes,
      totalColsWidth,
    );
  });

  /** Extension context; only allocated when extensions are wired. */
  const ctx: ExtensionContext<T> | undefined = extensions.length > 0
    ? {
      props,
      scrollDetails: null as unknown as Ref<ScrollDetails<T>>,
      totalSize: computed(() => ({ width: totalWidth.value, height: totalHeight.value })),
      range,
      currentIndex,
      internalState: {
        isHydrated,
        scrollX,
        scrollY,
        internalScrollX,
        internalScrollY,
        isRtl,
        isScrolling,
        isProgrammaticScroll,
        viewportWidth,
        viewportHeight,
        scaleX,
        scaleY,
        scrollDirectionX,
        scrollDirectionY,
        relativeScrollX,
        relativeScrollY,
      },
      methods: {
        scrollToIndex,
        scrollToOffset,
        updateDirection,
        getRowIndexAt,
        getColumnIndexAt,
        getColumnWidth,
        getColumnOffset,
        getItemSize,
        getItemBaseSize,
        getItemOffset,
        // Fixed-size lists keep their sizes out of the Fenwick trees (the fixed
        // math replaces them), so the offset must go through the same helper.
        getItemRawOffset: (axis: 'x' | 'y', index: number) => (axis === 'x'
          ? calcOffsetAt(index, fixedColumnWidth.value, columnGap.value, itemSizesX)
          : calcOffsetAt(index, fixedItemSize.value, gap.value, itemSizesY)),
        handleScrollCorrection,
      },
    }
    : undefined;

  let lastRenderedItems: RenderedItem<T>[] = [];
  const renderedItems = computed<RenderedItem<T>[]>(() => {
    // eslint-disable-next-line ts/no-unused-expressions
    treeUpdateFlag.value;
    const { start, end } = range.value;
    const p = props.value;
    const items: RenderedItem<T>[] = [];
    // Extensions may pin indices outside the visible range (sticky items, ...).
    // Collected before the entries are built, then merged in ascending order
    // because the identity reuse below assumes forward traversal.
    let indices: number[] | undefined;
    if (extensions.length > 0 && (isHydrated.value || !p.ssrRange)) {
      const pinned: number[] = [];
      extensions.forEach((ext) => {
        if (ext.includeIndices) {
          for (const index of ext.includeIndices(ctx!)) {
            if (index >= 0 && index < end) {
              pinned.push(index);
            }
          }
        }
      });
      if (pinned.length > 0) {
        pinned.sort((a, b) => a - b);
        indices = [];
        let pinPtr = 0;
        for (let i = start; i < end; i++) {
          // Pinned indices below the window are emitted first (ascending overall).
          while (pinPtr < pinned.length && pinned[ pinPtr ]! < i) {
            indices.push(pinned[ pinPtr ]!);
            pinPtr++;
          }
          if (pinPtr < pinned.length && pinned[ pinPtr ] === i) {
            // Emitted once by this loop position, not twice.
            pinPtr++;
          }
          indices.push(i);
        }
      }
    }
    const { x: ssrOffsetX, y: ssrOffsetY } = (!isHydrated.value && p.ssrRange)
      ? calculateSSROffsets(direction.value, p.ssrRange, fixedItemSize.value, fixedColumnWidth.value, gap.value, columnGap.value, (idx) => itemSizesY.query(idx), (idx) => itemSizesX.query(idx), (idx) => columnSizes.query(idx))
      : { x: 0, y: 0 };
    // Both the previous window and the indices below ascend by index, so the
    // identity reuse walks the previous array with a cursor instead of hashing
    // every entry again.
    let lastPtr = 0;
    const pads = paddings.value;
    const itemsStartVU_X = pads.fsX + pads.ssX + pads.psX;
    const itemsStartVU_Y = pads.fsY + pads.ssY + pads.psY;
    const wrapperStartDU_X = pads.fsX + pads.ssX;
    const wrapperStartDU_Y = pads.fsY + pads.ssY;
    const dir = direction.value;
    const fixed = fixedItemSize.value;
    const usableWidthValue = usableWidth.value;
    const usableHeightValue = usableHeight.value;
    const totalWidthValue = totalSize.value.width;
    const colRange = columnRange.value;
    const count = indices
      ? indices.length
      : end - start;
    for (let k = 0; k < count; k++) {
      const i = indices
        ? indices[ k ]!
        : start + k;
      // Hole-y datasets (e.g. `new Array(n)` for index-only rows) render every
      // index in range; the item slot prop is `undefined` for holes.
      const item = p.items[ i ] as T;
      const { x, y, width, height } = calcItemPos(
        i,
        dir,
        fixed,
        gap.value,
        columnGap.value,
        usableWidthValue,
        usableHeightValue,
        totalWidthValue,
        itemSizesX,
        itemSizesY,
        colRange,
      );
      const originalX = x;
      const originalY = y;
      const offsetX = isHydrated.value
        ? (internalScrollX.value / scaleX.value + (x + itemsStartVU_X - internalScrollX.value)) - wrapperStartDU_X
        : (x - ssrOffsetX);
      const offsetY = isHydrated.value
        ? (internalScrollY.value / scaleY.value + (y + itemsStartVU_Y - internalScrollY.value)) - wrapperStartDU_Y
        : (y - ssrOffsetY);
      while (lastPtr < lastRenderedItems.length && lastRenderedItems[ lastPtr ]!.index < i) {
        lastPtr++;
      }
      const last = lastRenderedItems[ lastPtr ]?.index === i
        ? lastRenderedItems[ lastPtr ]
        : undefined;
      if (last && last.item === item && last.offset.x === offsetX && last.offset.y === offsetY && last.size.width === width && last.size.height === height) {
        items.push(last);
      } else {
        items.push({
          item,
          index: i,
          offset: { x: offsetX, y: offsetY },
          size: { width, height },
          originalX,
          originalY,
          isSticky: false,
          isStickyActive: false,
          isStickyActiveX: false,
          isStickyActiveY: false,
          stickyOffset: { x: 0, y: 0 },
        });
      }
    }
    let finalItems = items;
    if (extensions.length > 0) {
      extensions.forEach((ext) => {
        if (ext.transformRenderedItems) {
          finalItems = ext.transformRenderedItems(finalItems, ctx!);
        }
      });
    }
    lastRenderedItems = finalItems;
    return finalItems;
  });

  const computedScrollDetails = computed<ScrollDetails<T>>(() => {
    // eslint-disable-next-line ts/no-unused-expressions
    treeUpdateFlag.value;
    const currentScrollX = relativeScrollX.value + paddings.value.ssX;
    const currentScrollY = relativeScrollY.value + paddings.value.ssY;
    const currentEndScrollX = relativeScrollX.value + (viewportWidth.value - paddings.value.seX) - 1;
    const currentEndScrollY = relativeScrollY.value + (viewportHeight.value - paddings.value.seY) - 1;
    const currentColIndex = getColumnIndexAt(currentScrollX);
    const currentRowIndex = getRowIndexAt(currentScrollY);
    const currentEndIndex = getRowIndexAt(direction.value === 'horizontal'
      ? currentEndScrollX
      : currentEndScrollY);
    const currentEndColIndex = getColumnIndexAt(currentEndScrollX);
    return {
      items: renderedItems.value,
      currentIndex: currentRowIndex,
      currentColIndex,
      currentEndIndex,
      currentEndColIndex,
      scrollOffset: { x: internalScrollX.value, y: internalScrollY.value },
      displayScrollOffset: {
        x: isRtl.value
          ? Math.abs(scrollX.value + hostRefOffset.x)
          : Math.max(0, scrollX.value - hostRefOffset.x),
        y: Math.max(0, scrollY.value - hostRefOffset.y),
      },
      viewportSize: { width: viewportWidth.value, height: viewportHeight.value },
      displayViewportSize: { width: viewportWidth.value, height: viewportHeight.value },
      totalSize: { width: totalWidth.value, height: totalHeight.value },
      isScrolling: isScrolling.value,
      isProgrammaticScroll: isProgrammaticScroll.value,
      range: range.value,
      columnRange: columnRange.value,
    };
  });

  if (ctx) {
    ctx.scrollDetails = computedScrollDetails;
    extensions.forEach((ext) => ext.onInit?.(ctx));
  }

  const handleScroll = (e: Event) => {
    const target = e.target;
    // v8 ignore next 2 -- defensive SSR guard; the scroll listener is only attached when window exists
    if (typeof window === 'undefined') {
      return;
    }
    updateDirection();
    const isScrollTarget = target === window || target === document || isScrollableElement(target);
    // v8 ignore next 2 -- scroll events only come from attached window/document/element targets
    if (isScrollTarget) {
      const { x, y } = readContainerScroll(target);
      const { w, h } = readContainerViewport(target);
      scrollX.value = x;
      scrollY.value = y;
      viewportWidth.value = w;
      viewportHeight.value = h;
    }
    // Content before the list can grow/shrink without resizing the host - e.g.
    // a collapsible header above a window-scrolled list, or preceding content
    // inside an external scrollable element - moving the list within its scroll
    // container without a resize event. For user scrolls, re-measure the host
    // offset before mapping into item coordinates. Our own programmatic scrolls
    // don't move the list, so they skip the re-measure.
    if (!isProgrammaticScroll.value && isScrollTarget) {
      // updateHostOffset is defined below; handleScroll only runs at runtime
      // (module fully initialized), so this is not a real use-before-define.
      // eslint-disable-next-line ts/no-use-before-define
      updateHostOffset();
    }
    const scrollValueX = isRtl.value
      ? Math.abs(scrollX.value)
      : scrollX.value;
    const virtualX = displayToVirtual(scrollValueX, componentOffset.x, scaleX.value);
    const virtualY = displayToVirtual(scrollY.value, componentOffset.y, scaleY.value);

    if (!isProgrammaticScroll.value) {
      if (!isScrolling.value) {
        scrollStartX = internalScrollX.value;
        scrollStartY = internalScrollY.value;
      }
      const deltaX = virtualX - scrollStartX;
      const deltaY = virtualY - scrollStartY;

      if (Math.abs(deltaX) > 0.5) {
        scrollDirectionX.value = deltaX > 0
          ? 'end'
          : 'start';
      }
      if (Math.abs(deltaY) > 0.5) {
        scrollDirectionY.value = deltaY > 0
          ? 'end'
          : 'start';
      }
    }

    // A scroll event that moves away from a pending programmatic target is user
    // input (a drag, a wheel, a scrollbar). The engine's own scrolls only
    // approach their target, so the animation is no longer ours to finish.
    if (isProgrammaticScroll.value) {
      const pending = pendingScroll.value;
      const pendingX = pending?.offsetX ?? pending?.targetX;
      const pendingY = pending?.offsetY ?? pending?.targetY;
      const pads = paddings.value;
      const relativeX = virtualX - (pads.fsX + pads.ssX + pads.psX);
      const relativeY = virtualY - (pads.fsY + pads.ssY + pads.psY);
      const movedAwayX = pendingX !== undefined
        && Math.abs(pendingX - relativeX) > Math.abs(pendingX - relativeScrollX.value) + 1;
      const movedAwayY = pendingY !== undefined
        && Math.abs(pendingY - relativeY) > Math.abs(pendingY - relativeScrollY.value) + 1;
      if (movedAwayX || movedAwayY) {
        stopProgrammaticScroll();
      }
    }

    // A move away from the content end cancels the end-anchored re-clamp
    // (the engine's own re-anchor only ever moves towards the end).
    if (bottomIntentX && virtualX < internalScrollX.value - 0.5) {
      bottomIntentX = false;
    }
    if (bottomIntentY && virtualY < internalScrollY.value - 0.5) {
      bottomIntentY = false;
    }

    internalScrollX.value = virtualX;
    internalScrollY.value = virtualY;
    if (!isProgrammaticScroll.value) {
      pendingScroll.value = null;
    }
    if (!isScrolling.value) {
      isScrolling.value = true;
    }
    extensions.forEach((ext) => ext.onScroll?.(ctx!, e));
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(onScrollEnd, SCROLL_END_DELAY);
  };

  /** Settles the scroll interaction once no further scroll event arrives. */
  function onScrollEnd() {
    isScrolling.value = false;
    extensions.forEach((ext) => ext.onScrollEnd?.(ctx!));
    if (programmaticScrollTimer === undefined) {
      isProgrammaticScroll.value = false;
    }
  }

  const updateItemSizes = (updates: Array<{ index: number; inlineSize: number; blockSize: number; element?: HTMLElement | undefined; }>) => {
    coreUpdateItemSizes(updates, getRowIndexAt, getColumnIndexAt, relativeScrollX.value, relativeScrollY.value, (dx, dy) => {
      // While a load is in flight the appended content is still settling
      // (estimates -> measurements): do not move the container.
      if (!props.value.loading && !pendingScroll.value && !isProgrammaticScroll.value) {
        handleScrollCorrection(dx, dy);
      }
    });
  };
  const updateItemSize = (index: number, inlineSize: number, blockSize: number, element?: HTMLElement) => {
    updateItemSizes([
      {
        index,
        inlineSize,
        blockSize,
        element,
      },
    ]);
  };

  function checkPendingScroll() {
    if (pendingScroll.value && !isHydrating.value) {
      const { rowIndex, colIndex, options, offsetX, offsetY, endExtraX, endExtraY } = pendingScroll.value;
      const isSmooth = options.behavior === 'smooth';
      const container = getContainer();
      const { x: actualScrollX, y: actualScrollY } = readContainerScroll(container);
      const scrollValueX = isRtl.value
        ? Math.abs(actualScrollX)
        : actualScrollX;
      const scrollValueY = actualScrollY;
      const currentRelX = displayToVirtual(scrollValueX, 0, scaleX.value);
      const currentRelY = displayToVirtual(scrollValueY, 0, scaleY.value);

      // Offset-based pending (scrollToOffset): re-clamp against the current totals.
      // endExtra* keeps the loading-slot allowance so the target is not pulled back.
      let targetX = offsetX !== undefined
        ? Math.max(0, Math.min(offsetX, totalWidth.value - viewportWidth.value + endExtraX))
        : currentRelX;
      let targetY = offsetY !== undefined
        ? Math.max(0, Math.min(offsetY, totalHeight.value - viewportHeight.value + endExtraY))
        : currentRelY;

      if (offsetX === undefined && offsetY === undefined) {
        const calculated = resolveScrollTarget(rowIndex, colIndex, options, currentRelX, currentRelY);
        targetX = calculated.targetX;
        targetY = calculated.targetY;
      }

      const toleranceX = 2 * scaleX.value;
      const toleranceY = 2 * scaleY.value;

      if (isSmooth && (isScrolling.value || isProgrammaticScroll.value)) {
        // A smooth scroll is still in flight: rebase it when measurements moved
        // the goal (e.g. the target item was still estimated when issued), so it
        // lands on the measured target instead of a stale one.
        if (offsetX === undefined && offsetY === undefined) {
          const pendingTargetX = pendingScroll.value?.targetX;
          const pendingTargetY = pendingScroll.value?.targetY;
          const movedY = rowIndex != null && pendingTargetY !== undefined && Math.abs(targetY - pendingTargetY) > toleranceY;
          const movedX = colIndex != null && pendingTargetX !== undefined && Math.abs(targetX - pendingTargetX) > toleranceX;
          if (movedY || movedX) {
            // Defer past the render flush: the wrapper height still reflects the
            // pre-measurement totals here, so an immediate smooth scroll would be
            // clamped to the old max by the browser.
            tick(() => {
              scrollToIndex(rowIndex, colIndex, { ...options, behavior: 'smooth' });
            });
            return;
          }
        }
        return;
      }

      const isReached = (offset: number | undefined, index: number | null | undefined, position: number, target: number, viewport: number, tolerance: number) => offset !== undefined
        ? (viewport > 0 && Math.abs(position - target) < tolerance)
        : (index == null) || (viewport > 0 && Math.abs(position - target) < tolerance);
      const isMeasured = (offset: number | undefined, index: number | null | undefined, flags: Uint8Array) => offset !== undefined || index == null || flags[ index ] === 1;
      const reachedX = isReached(offsetX, colIndex, currentRelX, targetX, viewportWidth.value, toleranceX);
      const reachedY = isReached(offsetY, rowIndex, currentRelY, targetY, viewportHeight.value, toleranceY);
      if (reachedX && reachedY) {
        const isMeasuredX = isMeasured(offsetX, colIndex, measuredColumns.value);
        const isMeasuredY = isMeasured(offsetY, rowIndex, measuredItemsY.value);
        if (isMeasuredX && isMeasuredY && !isScrolling.value && !isProgrammaticScroll.value) {
          pendingScroll.value = null;
        }
      } else if (offsetX !== undefined || offsetY !== undefined) {
        scrollToOffset(
          offsetX !== undefined
            ? targetX
            : null,
          offsetY !== undefined
            ? targetY
            : null,
          {
            behavior: 'auto',
            isCorrection: true,
            endExtraX,
            endExtraY,
          },
        );
      } else {
        const correctionOptions: ScrollToIndexOptions = { ...options, isCorrection: true };
        scrollToIndex(rowIndex, colIndex, correctionOptions);
      }
    }
  }

  /**
   * Re-clamps an end-anchored scroll once settling measurements moved the real
   * content end (dynamic rows measured after the first landing, appends, or
   * viewport changes): the first jump-to-end ends flush instead of short.
   */
  const checkBottomReanchor = () => {
    if (!isHydrated.value || isHydrating.value || isScrolling.value || isProgrammaticScroll.value || pendingScroll.value) {
      return;
    }
    if (!bottomIntentX && !bottomIntentY) {
      return;
    }
    const maxX = Math.max(0, totalWidth.value - viewportWidth.value + bottomExtraX);
    const maxY = Math.max(0, totalHeight.value - viewportHeight.value + bottomExtraY);
    const reanchorTarget = (intent: boolean, value: number, max: number) => intent && value < max - 0.5
      ? max
      : null;
    const targetX = reanchorTarget(bottomIntentX && !isRtl.value, internalScrollX.value, maxX);
    const targetY = reanchorTarget(bottomIntentY, internalScrollY.value, maxY);
    if (targetX === null && targetY === null) {
      // Already flush at the end (or empty content): stay glued - further
      // settling measurements may still move the real end. The intent is only
      // cancelled when the user scrolls away from the end.
      return;
    }
    scrollToOffset(targetX, targetY, { behavior: 'auto', isCorrection: true });
  };

  watch([
    treeUpdateFlag,
    viewportWidth,
    viewportHeight,
    isHydrating,
  ], () => {
    checkPendingScroll();
    checkBottomReanchor();
  });
  watch(isScrolling, (scrolling) => {
    if (!scrolling) {
      checkPendingScroll();
      checkBottomReanchor();
    }
  });

  const updateHostOffset = () => {
    if (typeof window === 'undefined') {
      return;
    }
    const container = getContainer();
    const calculateOffset = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      if (container === window) {
        return {
          x: isRtl.value
            ? document.documentElement.clientWidth - rect.right - window.scrollX
            : rect.left + window.scrollX,
          y: rect.top + window.scrollY,
        };
      }
      if (container === el) {
        return { x: 0, y: 0 };
      }
      if (isElement(container)) {
        const containerRect = container.getBoundingClientRect();
        // Measure from the container's padding box: scroll positions are relative
        // to the scrollport origin, so a rendered border must not leak into the
        // content offset (it would shift every programmatic scroll target by the
        // border width). `border-style: none` widths have no layout effect.
        const containerStyle = getComputedStyle(container);
        const borderX = (isRtl.value
          ? containerStyle.borderRightStyle !== 'none' && Number.parseFloat(containerStyle.borderRightWidth) > 0
          : containerStyle.borderLeftStyle !== 'none' && Number.parseFloat(containerStyle.borderLeftWidth) > 0)
          ? Number.parseFloat(isRtl.value ? containerStyle.borderRightWidth : containerStyle.borderLeftWidth)
          : 0;
        const borderY = (containerStyle.borderTopStyle !== 'none' && Number.parseFloat(containerStyle.borderTopWidth) > 0)
          ? Number.parseFloat(containerStyle.borderTopWidth)
          : 0;
        return {
          x: isRtl.value
            ? containerRect.right - borderX - rect.right - container.scrollLeft
            : rect.left - containerRect.left - borderX + container.scrollLeft,
          y: rect.top - containerRect.top - borderY + container.scrollTop,
        };
      }
      return { x: 0, y: 0 };
    };
    if (props.value.hostElement && (container === window || container !== props.value.hostRef)) {
      // When the scroll container is the component's own host (default), the
      // wrapper is the first content of the scrollport, so its offset is a
      // constant 0 - re-measuring it against (possibly layout-less) rects on
      // every scroll would drift. Only the window and external-element
      // containers can have the list preceded by other content, so only there
      // do we re-measure the wrapper offset.
      const hostElement = props.value.hostElement;
      const newOffset = calculateOffset(hostElement);
      if (Math.abs(hostOffset.x - newOffset.x) > 0.1 || Math.abs(hostOffset.y - newOffset.y) > 0.1) {
        hostOffset.x = newOffset.x;
        hostOffset.y = newOffset.y;
      }
    }
    const hostRef = props.value.hostRef;
    if (hostRef) {
      const newOffset = calculateOffset(hostRef);
      if (Math.abs(hostRefOffset.x - newOffset.x) > 0.1 || Math.abs(hostRefOffset.y - newOffset.y) > 0.1) {
        hostRefOffset.x = newOffset.x;
        hostRefOffset.y = newOffset.y;
      }
    }
  };

  const updateScrollbarOffset = (container: HTMLElement | Window | null) => {
    if (!isElement(container)) {
      scrollbarOffset.x = 0;
      scrollbarOffset.y = 0;
      return;
    }
    const cs = getComputedStyle(container);
    scrollbarOffset.x = isRtl.value
      ? (Number.parseFloat(cs.paddingRight) || 0)
      : (Number.parseFloat(cs.paddingLeft) || 0);
    scrollbarOffset.y = Number.parseFloat(cs.paddingTop) || 0;
  };

  const attachEvents = (container: HTMLElement | Window) => {
    // v8 ignore start -- defensive SSR guard; the scroll listener is only attached when window exists
    if (typeof window === 'undefined') {
      return;
    }
    // v8 ignore stop
    const effectiveContainer = container;
    const scrollTarget = (effectiveContainer === window || (isElement(effectiveContainer) && effectiveContainer === document.documentElement))
      ? document
      : effectiveContainer;
    scrollTarget.addEventListener('scroll', handleScroll, { passive: true });
    updateDirection();
    const observeElement = isElement(effectiveContainer)
      ? effectiveContainer
      : document.documentElement;
    const directionObserver = new MutationObserver(() => updateDirection());
    directionObserver.observe(observeElement, {
      attributes: true,
      attributeFilter: [ 'dir', 'style' ],
    });
    const syncViewport = () => {
      const { x, y } = readContainerScroll(effectiveContainer);
      const { w, h } = readContainerViewport(effectiveContainer);
      scrollX.value = x;
      scrollY.value = y;
      viewportWidth.value = w;
      viewportHeight.value = h;
    };
    syncViewport();
    updateScrollbarOffset(effectiveContainer);
    if (effectiveContainer === window) {
      const onResize = () => {
        updateDirection();
        syncViewport();
        updateHostOffset();
        updateScrollbarOffset(effectiveContainer);
      };
      window.addEventListener('resize', onResize);
      return () => {
        scrollTarget.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', onResize);
        directionObserver.disconnect();
      };
    }
    const resizeObserver = new ResizeObserver(() => {
      updateDirection();
      syncViewport();
      updateHostOffset();
      updateScrollbarOffset(effectiveContainer);
    });
    resizeObserver.observe(effectiveContainer as HTMLElement);
    return () => {
      scrollTarget.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
      directionObserver.disconnect();
    };
  };

  let cleanup: (() => void) | undefined;
  if (getCurrentInstance()) {
    onMounted(() => {
      isMounted.value = true;
      updateDirection();
      reactivity.watch(() => props.value.container, () => {
        cleanup?.();
        cleanup = attachEvents(getContainer());
      }, { immediate: true });
      updateHostOffset();
      tick(() => {
        updateHostOffset();
        if (props.value.ssrRange || props.value.initialScrollIndex !== undefined) {
          const initialIndex = props.value.initialScrollIndex !== undefined
            ? props.value.initialScrollIndex
            : props.value.ssrRange?.start;
          const initialAlign = props.value.initialScrollAlign || 'start';
          // v8 ignore next -- SSRRange.start is required by the type, so initialIndex is always defined here
          if (initialIndex !== undefined && initialIndex !== null) {
            scrollToIndex(initialIndex, props.value.ssrRange?.colStart, { align: initialAlign, behavior: 'auto' });
          }
          isHydrated.value = true;
          isHydrating.value = true;
          tick(() => {
            isHydrating.value = false;
          });
        } else {
          isHydrated.value = true;
        }
      });
    });
    onUnmounted(() => {
      cleanup?.();
    });
  }

  /** Offset of an item along the scroll axis, in the same space as `relativeScroll*` (VU). */
  const getAxisItemOffset = (index: number) => (direction.value === 'horizontal'
    ? calcOffsetAt(index, fixedItemSize.value, columnGap.value, itemSizesX)
    : calcOffsetAt(index, fixedItemSize.value, gap.value, itemSizesY));

  /** First visible item, captured before an items change so it can be held in place. */
  interface ItemsAnchor<T> {
    item: T;
    index: number;
    /** Distance between the item start and the viewport start. */
    within: number;
    horizontal: boolean;
  }

  const captureItemsAnchor = (oldItems: T[] | undefined): ItemsAnchor<T> | null => {
    if (!oldItems || oldItems.length === 0) {
      return null;
    }
    const horizontal = direction.value === 'horizontal';
    const position = horizontal
      ? relativeScrollX.value
      : relativeScrollY.value;
    const index = getRowIndexAt(position);
    if (index < 0 || index >= oldItems.length) {
      return null;
    }
    const item = oldItems[ index ] as T | undefined;
    if (item === undefined) {
      return null;
    }
    return {
      item,
      index,
      within: Math.max(0, position - getAxisItemOffset(index)),
      horizontal,
    };
  };

  /**
   * Moves the scroll position by the distance the anchored item travelled, so
   * a removal, reorder or dataset replacement above the viewport does not
   * change what the user is looking at.
   */
  const applyItemsAnchor = (anchor: ItemsAnchor<T>) => {
    const newIndex = findItemIndex(props.value.items, anchor.item, anchor.index);
    if (newIndex < 0) {
      return;
    }
    const target = getAxisItemOffset(newIndex) + anchor.within;
    const position = anchor.horizontal
      ? relativeScrollX.value
      : relativeScrollY.value;
    if (Math.abs(target - position) < 0.5) {
      return;
    }
    scrollToOffset(
      anchor.horizontal
        ? target
        : null,
      anchor.horizontal
        ? null
        : target,
      { behavior: 'auto', isCorrection: true },
    );
  };

  watch([
    () => props.value.items,
    () => props.value.items.length,
    () => props.value.direction,
    () => props.value.columnCount,
    () => props.value.columnWidth,
    () => props.value.itemSize,
    () => props.value.gap,
    () => props.value.columnGap,
    () => props.value.defaultItemSize,
    () => props.value.defaultColumnWidth,
  ], (newValues, oldValues) => {
    const oldItems = oldValues?.[ 0 ] as T[] | undefined;
    // A programmatic scroll already reconciles its target with the new totals;
    // moving the viewport as well would fight it.
    const anchor = oldItems !== undefined && oldItems !== props.value.items && !pendingScroll.value && !isProgrammaticScroll.value
      ? captureItemsAnchor(oldItems)
      : null;
    const change = initializeSizes();
    // Content size (and possibly the coordinate scale) changed: after the DOM
    // updates, re-read the actual container scroll position so the rendered
    // range always matches the viewport. The browser may clamp the scroll
    // offset, or the scale correction may be deferred, without a scroll event
    // reaching the handler - leaving items rendered for a stale offset until
    // the next scroll.
    tick(() => {
      // v8 ignore next 2 -- defensive SSR guard; the scroll listener is only attached when window exists
      if (typeof window === 'undefined') {
        return;
      }
      const container = getContainer();
      if (container === window || isElement(container)) {
        const { x, y } = readContainerScroll(container);
        scrollX.value = x;
        scrollY.value = y;
        internalScrollX.value = displayToVirtual(isRtl.value
          ? Math.abs(x)
          : x, componentOffset.x, scaleX.value);
        internalScrollY.value = displayToVirtual(y, componentOffset.y, scaleY.value);
      }
      if (anchor && change.resetMeasurements) {
        applyItemsAnchor(anchor);
      }
    });
  }, { immediate: true });

  watch(() => [ props.value.container, props.value.hostElement ], () => {
    updateHostOffset();
  });
  watch(isRtl, (newRtl, oldRtl) => {
    // v8 ignore next 2 -- registered after mount; isRtl only changes while mounted with a different value
    if (oldRtl === undefined || newRtl === oldRtl || !isMounted.value) {
      return;
    }
    updateScrollbarOffset(getContainer());
    if (direction.value === 'vertical') {
      updateHostOffset();
      return;
    }
    const scrollValue = oldRtl
      ? Math.abs(scrollX.value)
      : scrollX.value;
    const oldRelativeScrollX = displayToVirtual(scrollValue, hostOffset.x, scaleX.value);
    updateHostOffset();
    scrollToOffset(oldRelativeScrollX, null, { behavior: 'auto' });
  }, { flush: 'sync' });

  watch([ scaleX, scaleY ], () => {
    if (!isMounted.value || isScrolling.value || isProgrammaticScroll.value) {
      return;
    }
    scrollToOffset(internalScrollX.value, internalScrollY.value, { behavior: 'auto' });
  });

  watch([
    () => props.value.items.length,
    () => props.value.columnCount,
  ], ([ newLen, newColCount ], [ oldLen, oldColCount ]) => {
    tick(() => {
      const maxRelX = Math.max(0, totalWidth.value - viewportWidth.value);
      const maxRelY = Math.max(0, totalHeight.value - viewportHeight.value);
      if (internalScrollX.value > maxRelX || internalScrollY.value > maxRelY) {
        scrollToOffset(Math.min(internalScrollX.value, maxRelX), Math.min(internalScrollY.value, maxRelY), { behavior: 'auto' });
      } else if ((newLen !== oldLen && scaleY.value !== 1) || (newColCount !== oldColCount && scaleX.value !== 1)) {
        scrollToOffset(internalScrollX.value, internalScrollY.value, { behavior: 'auto' });
      }
      updateHostOffset();
    });
  });

  return {
    /** Reactive list of items to render in the current viewport. */
    renderedItems,
    /** Total calculated width of the scrollable content area (VU). */
    totalWidth,
    /** Total calculated height of the scrollable content area (VU). */
    totalHeight,
    /** Physical width of the content in the DOM (clamped to browser limits). */
    renderedWidth,
    /** Physical height of the content in the DOM (clamped to browser limits). */
    renderedHeight,
    /** Detailed information about the current scroll state. */
    scrollDetails: computedScrollDetails,
    /** Helper to get the height of a specific row. */
    getRowHeight,
    /** Helper to get the width of a specific column. */
    getColumnWidth,
    /** Helper to get the virtual offset of a specific row. */
    getRowOffset,
    /** Helper to get the virtual offset of a specific column. */
    getColumnOffset,
    /** Helper to get the virtual offset of a specific item. */
    getItemOffset,
    /** Helper to get the size of a specific item along the scroll axis. */
    getItemSize,
    /** Programmatically scroll to a specific row and/or column. */
    scrollToIndex,
    /** Programmatically scroll to a specific virtual pixel offset. */
    scrollToOffset,
    /** Immediately stops any currently active smooth scroll animation and clears pending corrections. */
    stopProgrammaticScroll,
    /** Adjusts the scroll position to compensate for measurement changes. */
    handleScrollCorrection,
    /** Content-size correction applied to the scroll position (VU). */
    scrollCorrection,
    /** Updates the size of a single item from measurements. */
    updateItemSize,
    /** Updates the size of multiple items from measurements. */
    updateItemSizes,
    /** Updates the physical offset of the component relative to its scroll container. */
    updateHostOffset,
    /** Detects the current direction (LTR/RTL) of the scroll container. */
    updateDirection,
    /** Information about the currently visible range of columns. */
    columnRange,
    /** Resets all dynamic measurements and re-initializes from current props. */
    refresh: () => coreRefresh(),
    /** Whether the component has finished its first client-side mount. */
    isHydrated,
    /** Whether the scroll container is the window object. */
    isWindowContainer,
    /** Whether the scroll container is in Right-to-Left (RTL) mode. */
    isRtl,
    /** Coordinate scaling factor for X axis. */
    scaleX,
    /** Coordinate scaling factor for Y axis. */
    scaleY,
    /** Absolute offset of the component within its container. */
    componentOffset,
    /** Inline-start/block-start padding of the scroll container, used to align the virtual scrollbar overlay (DU). */
    scrollbarOffset,
    /** Physical width of the virtualized content area (clamped). */
    renderedVirtualWidth,
    /** Physical height of the virtualized content area (clamped). */
    renderedVirtualHeight,
    /** Helper to get the row (or item) index at a specific virtual offset (VU). */
    getRowIndexAt,
    /** Helper to get the column index at a specific virtual offset (VU). */
    getColumnIndexAt,
    /** Replaces the current props. */
    updateProps: (next: VirtualScrollProps<T>) => {
      props.value = next;
    },
  };
}
