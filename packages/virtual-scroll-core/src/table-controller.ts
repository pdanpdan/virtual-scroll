/**
 * Framework-neutral table component controller.
 *
 * Owns the table's engine wiring, native table measurement, flow-mode layout,
 * ARIA bindings, keyboard/inertia and custom scrollbars. Adapters only set the
 * DOM elements and render the snapshot; no framework boundary is crossed.
 */

import type { VirtualScrollExtension } from './extensions';
import type { LoadDetails } from './extensions/all';
import type { ReactivityInstance, Ref } from './reactivity';
import type {
  ColumnRange,
  ItemSlotProps,
  RenderedItem,
  ScrollDetails,
  VirtualScrollProps,
  VirtualScrollTableComponentProps,
} from './types';

import { createEngine } from './engine-core';
import {
  useCoordinateScalingExtension,
  useInfiniteLoadingExtension,
  usePrependRestorationExtension,
  useRtlExtension,
  useSnappingExtension,
  useStickyExtension,
} from './extensions/all';
import { useVirtualScrollInertia } from './inertia';
import { useVirtualScrollKeyboard } from './keyboard';
import { useVirtualScrollObservers } from './observers';
import { computed, DefaultReactivity, nextTick, onUnmounted, ref, watch, withReactivity } from './reactivity';
import { useVirtualScrollbar } from './scrollbar';
import { getPaddingY, isWindowLike } from './utils/scroll';
import { calculateItemStyle, scrollbarOffsetToVirtual } from './utils/virtual-scroll-logic';

/** A scrollbar the adapter can render without knowing any framework event names. */
export interface VirtualScrollTableScrollbar {
  /** Scroll axis. */
  axis: 'vertical' | 'horizontal';
  /** Classes for the track element. */
  trackClass: string;
  /** Classes for the thumb element. */
  thumbClass: string;
  /** Track style. */
  trackStyle: Record<string, string | number | undefined>;
  /** Thumb style. */
  thumbStyle: Record<string, string | number | undefined>;
  /** ARIA attributes of the track. */
  trackAttrs: Record<string, string | number | undefined>;
  /** Whether the thumb is being dragged. */
  isDragging: boolean;
  /** Track click handler. */
  onTrackClick: (event: MouseEvent) => void;
  /** Thumb pointer handlers. */
  onThumbPointerDown: (event: PointerEvent) => void;
  onThumbPointerMove: (event: PointerEvent) => void;
  onThumbPointerUp: (event: PointerEvent) => void;
  onThumbPointerCancel: (event: PointerEvent) => void;
}

/** Plain-value view adapters render from. */
export interface VirtualScrollTableSnapshot<T = unknown> {
  containerId: string;
  containerTag: 'div' | 'table';
  wrapperTag: 'tbody';
  headerTag: 'thead';
  footerTag: 'tfoot';
  itemTag: 'tr';
  isHydrated: boolean;
  isWindowContainer: boolean;
  isRtl: boolean;
  useVirtualScrolling: boolean;
  isFlowTable: boolean;
  isDebug: boolean;
  isHeaderFooterInsideContainer: boolean;
  measuredPaddingStart: number;
  measuredPaddingEnd: number;
  componentOffset: { x: number; y: number; };
  scrollbarOffset: { x: number; y: number; };
  renderedItems: RenderedItem<T>[];
  scrollDetails: ScrollDetails<T>;
  columnRange: ColumnRange;
  slotColumnRange: ColumnRange;
  renderedWidth: number;
  renderedHeight: number;
  renderedVirtualWidth: number;
  renderedVirtualHeight: number;
  containerStyle: Record<string, string | number | undefined>;
  wrapperStyle: Record<string, string | number | undefined>;
  loadingStyle: Record<string, string | number | undefined>;
  spacerStyle: Record<string, string | number | undefined>;
  flowTableStyle: Record<string, string | number | undefined>;
  flowSpacers: { top: number; bottom: number; } | null;
  flowColgroup: number[] | null;
  rootAriaProps: Record<string, string | number | undefined>;
  wrapperAriaProps: Record<string, string | number | undefined>;
  activeIndex: number;
  activeDescendant: string | undefined;
  liveMessage: string;
  showVirtualScrollbars: boolean;
  verticalScrollbar: VirtualScrollTableScrollbar | null;
  horizontalScrollbar: VirtualScrollTableScrollbar | null;
  tableHorizontalScrollbar: VirtualScrollTableScrollbar | null;
  getItemStyle: (item: RenderedItem<T>, omitTransform?: boolean) => Record<string, string | number | undefined>;
  getItemAttrs: (index: number) => Record<string, string | number | undefined>;
  getItemAriaProps: (index: number) => Record<string, string | number | undefined>;
  getCellAriaProps: (colIndex: number) => Record<string, string | number | undefined>;
  getItemSlotProps: (item: RenderedItem<T>) => ItemSlotProps<T>;
}

/** Inputs accepted by {@link createVirtualScrollTable}. */
export interface CreateVirtualScrollTableOptions<T = unknown> {
  /** Configuration; replace it with `updateProps`. */
  props: VirtualScrollTableComponentProps<T>;
  /** Extension list; defaults to the full built-in set. */
  extensions?: VirtualScrollExtension<T>[];
  /** Stable container id. Adapters that can generate one should pass it. */
  containerId?: string;
  /** Reactivity provider; defaults to a private `DefaultReactivity`. */
  reactivity?: ReactivityInstance;
  onScroll?: (details: ScrollDetails<T>) => void;
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  onLoad?: (direction: 'vertical' | 'horizontal', details: LoadDetails) => void;
  onItemActivate?: (index: number, item: T | undefined) => void;
}

/** Controller surface adapters call from their framework lifecycle. */
export interface VirtualScrollTableController<T = unknown> {
  containerId: string;
  mount: () => void;
  unmount: () => void;
  updateProps: (props: VirtualScrollTableComponentProps<T>) => void;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => VirtualScrollTableSnapshot<T>;
  setHost: (element: HTMLElement | null) => void;
  setWrapper: (element: HTMLElement | null) => void;
  setHeader: (element: HTMLElement | null) => void;
  setFooter: (element: HTMLElement | null) => void;
  setLoading: (element: HTMLElement | null) => void;
  setFlowTable: (element: HTMLElement | null) => void;
  setItemRef: (element: Element | null, index: number) => void;
  handleKeyDown: (event: KeyboardEvent) => void;
  handlePointerDown: (event: PointerEvent) => void;
  handlePointerMove: (event: PointerEvent) => void;
  handlePointerUp: (event: PointerEvent) => void;
  scrollToIndex: (rowIndex?: number | null, colIndex?: number | null, options?: Parameters<ReturnType<typeof createEngine>[ 'scrollToIndex' ]>[ 2 ]) => ReturnType<ReturnType<typeof createEngine>[ 'scrollToIndex' ]>;
  scrollToOffset: ReturnType<typeof createEngine>[ 'scrollToOffset' ];
  scrollToOffsetForScrollbar: (axis: 'vertical' | 'horizontal', offset: number) => void;
  stopProgrammaticScroll: () => void;
  updateDirection: () => void;
  updateHostOffset: () => void;
  remeasureItem: (index: number) => boolean;
  updateItemSize: ReturnType<typeof createEngine>[ 'updateItemSize' ];
  updateItemSizes: ReturnType<typeof createEngine>[ 'updateItemSizes' ];
  refresh: () => void;
  getItemOffset: ReturnType<typeof createEngine>[ 'getItemOffset' ];
  getItemSize: ReturnType<typeof createEngine>[ 'getItemSize' ];
  getRowOffset: ReturnType<typeof createEngine>[ 'getRowOffset' ];
  getColumnOffset: ReturnType<typeof createEngine>[ 'getColumnOffset' ];
  getRowHeight: ReturnType<typeof createEngine>[ 'getRowHeight' ];
  getColumnWidth: ReturnType<typeof createEngine>[ 'getColumnWidth' ];
  getRowIndexAt: ReturnType<typeof createEngine>[ 'getRowIndexAt' ];
  getColumnIndexAt: ReturnType<typeof createEngine>[ 'getColumnIndexAt' ];
  getRowHeightAt: ReturnType<typeof createEngine>[ 'getRowHeight' ];
  getLoadingSlotSize: () => number;
  setActiveIndex: (index: number | null) => void;
  handleItemActivate: (index: number) => void;
  measureFlowColumns: () => Promise<void>;
  updateTableHorizontalMetrics: () => void;
}

let idCounter = 0;

/** Parse a CSS length, treating non-finite values as zero. */
function parsePx(value: string): number {
  return Number.parseFloat(value) || 0;
}

/** Reads a scrollbar state and normalizes it into a framework-neutral model. */
function scrollbarModel(
  axis: 'vertical' | 'horizontal',
  state: ReturnType<typeof useVirtualScrollbar>,
): VirtualScrollTableScrollbar {
  const track = state.trackProps.value as Record<string, unknown>;
  const thumb = state.thumbProps.value as Record<string, unknown>;
  const trackClass = Array.isArray(track.class)
    ? track.class.join(' ')
    : String(track.class ?? '');
  const thumbClass = Array.isArray(thumb.class)
    ? thumb.class.join(' ')
    : String(thumb.class ?? '');

  return {
    axis,
    trackClass,
    thumbClass,
    trackStyle: track.style as Record<string, string | number | undefined>,
    thumbStyle: thumb.style as Record<string, string | number | undefined>,
    trackAttrs: {
      role: track.role as string,
      'aria-label': track[ 'aria-label' ] as string,
      'aria-orientation': track[ 'aria-orientation' ] as string,
      'aria-valuenow': track[ 'aria-valuenow' ] as number,
      'aria-valuemin': track[ 'aria-valuemin' ] as number,
      'aria-valuemax': track[ 'aria-valuemax' ] as number,
      'aria-controls': track[ 'aria-controls' ] as string,
      tabindex: track.tabindex as number,
    },
    isDragging: state.isDragging.value,
    onTrackClick: track.onMousedown as (event: MouseEvent) => void,
    onThumbPointerDown: thumb.onPointerdown as (event: PointerEvent) => void,
    onThumbPointerMove: thumb.onPointermove as (event: PointerEvent) => void,
    onThumbPointerUp: thumb.onPointerup as (event: PointerEvent) => void,
    onThumbPointerCancel: thumb.onPointercancel as (event: PointerEvent) => void,
  };
}

/**
 * Creates a table controller with the built-in reactivity.
 *
 * The controller is the framework-neutral part of every adapter's table
 * component. It owns the DOM measurements and the engine; adapters only render
 * the snapshot and bind the handlers.
 */
export function createVirtualScrollTable<T = unknown>(
  options: CreateVirtualScrollTableOptions<T>,
): VirtualScrollTableController<T> {
  const reactivity = options.reactivity ?? new DefaultReactivity();
  const controller = withReactivity(reactivity, () => buildController(options, reactivity));
  return controller;
}

function buildController<T>(
  options: CreateVirtualScrollTableOptions<T>,
  reactivity: ReactivityInstance,
): VirtualScrollTableController<T> {
  const props = ref(options.props) as Ref<VirtualScrollTableComponentProps<T>>;
  const containerId = options.containerId ?? `vs-table-${ ++idCounter }`;

  const hostRef = ref<HTMLElement | null>(null);
  const wrapperRef = ref<HTMLElement | null>(null);
  const headerRef = ref<HTMLElement | null>(null);
  const footerRef = ref<HTMLElement | null>(null);
  const loadingRef = ref<HTMLElement | null>(null);
  const flowTableRef = ref<HTMLElement | null>(null);
  const itemRefs = new Map<number, HTMLElement>();

  const measuredPaddingStart = ref(0);
  const measuredPaddingEnd = ref(0);

  const effectiveContainer = computed(() => props.value.container ?? hostRef.value);
  const isHeaderFooterInsideContainer = computed(() => {
    const container = effectiveContainer.value;
    return container === hostRef.value || isWindowLike(container);
  });

  const extensions = options.extensions ?? [
    useRtlExtension<T>(),
    useCoordinateScalingExtension<T>(),
    useSnappingExtension<T>(),
    useStickyExtension<T>(),
    useInfiniteLoadingExtension<T>({
      onLoad: (direction, details) => options.onLoad?.(direction, details),
    }),
    usePrependRestorationExtension<T>(),
  ];

  const virtualScrollProps = computed<VirtualScrollProps<T>>(() => ({
    ...props.value,
    container: props.value.container ?? hostRef.value,
    hostRef: hostRef.value,
    stickyStart: {
      x: 0,
      y: props.value.stickyHeader && isHeaderFooterInsideContainer.value
        ? measuredPaddingStart.value
        : 0,
    },
    stickyEnd: {
      x: 0,
      y: props.value.stickyFooter && isHeaderFooterInsideContainer.value
        ? measuredPaddingEnd.value
        : 0,
    },
  } as VirtualScrollProps<T>));

  const engine = createEngine<T>(virtualScrollProps.value, extensions, reactivity);
  watch(virtualScrollProps, (next) => {
    engine.updateProps(next);
  });

  const {
    isHydrated,
    isRtl,
    columnRange,
    renderedItems,
    scrollDetails,
    renderedHeight,
    renderedWidth,
    getColumnWidth,
    getRowHeight,
    scrollToIndex,
    scrollToOffset,
    updateHostOffset,
    updateItemSize,
    updateItemSizes,
    updateDirection,
    getItemOffset,
    getRowOffset,
    getColumnOffset,
    getItemSize,
    refresh: coreRefresh,
    stopProgrammaticScroll,
    scaleX,
    scaleY,
    isWindowContainer,
    renderedVirtualWidth,
    renderedVirtualHeight,
    getRowIndexAt,
    getColumnIndexAt,
    scrollCorrection,
  } = engine;

  const useVirtualScrolling = computed(() => scaleX.value !== 1 || scaleY.value !== 1);
  const itemRole = computed(() => props.value.itemRole ?? 'row');
  const cellRole = computed(() => (props.value.role === 'grid' || (!props.value.role && props.value.direction === 'both')
    ? 'gridcell'
    : 'cell'));

  const slotColumnRange = computed(() => (props.value.direction !== 'both'
    ? columnRange.value
    : {
      ...columnRange.value,
      padStart: 0,
      padEnd: 0,
    }));

  /** Re-reads rendered item boxes after a manual refresh. */
  const refresh = () => {
    coreRefresh();
    updateDirection();
    nextTick(() => {
      const updates: { index: number; inlineSize: number; blockSize: number; element?: HTMLElement; }[] = [];
      for (const [ index, el ] of itemRefs.entries()) {
        if (el) {
          updates.push({
            index,
            inlineSize: el.offsetWidth,
            blockSize: el.offsetHeight,
            element: el,
          });
        }
      }
      if (updates.length > 0) {
        updateItemSizes(updates);
      }
    });
  };

  const remeasureItem = (index: number): boolean => {
    const el = itemRefs.get(index);
    if (!el) {
      return false;
    }
    updateItemSize(index, el.offsetWidth, el.offsetHeight, el);
    return true;
  };

  watch(scrollDetails, (details, oldDetails) => {
    if (!isHydrated.value || !details) {
      return;
    }
    options.onScroll?.(details);
    if (
      !oldDetails
      || !oldDetails.range
      || !oldDetails.columnRange
      || details.range.start !== oldDetails.range.start
      || details.range.end !== oldDetails.range.end
      || details.columnRange.start !== oldDetails.columnRange.start
      || details.columnRange.end !== oldDetails.columnRange.end
    ) {
      options.onVisibleRangeChange?.({
        start: details.range.start,
        end: details.range.end,
        colStart: details.columnRange.start,
        colEnd: details.columnRange.end,
      });
    }
  });

  watch(isHydrated, (hydrated) => {
    if (hydrated && scrollDetails.value?.range && scrollDetails.value?.columnRange) {
      options.onVisibleRangeChange?.({
        start: scrollDetails.value.range.start,
        end: scrollDetails.value.range.end,
        colStart: scrollDetails.value.columnRange.start,
        colEnd: scrollDetails.value.columnRange.end,
      });
    }
  });

  const { setItemRef } = useVirtualScrollObservers({
    hostRef,
    wrapperRef,
    headerRef,
    footerRef,
    measuredPaddingStart,
    measuredPaddingEnd,
    itemRefs,
    direction: props.value.direction ?? 'vertical',
    updateHostOffset,
    updateItemSizes,
  });

  const inertia = useVirtualScrollInertia({
    useVirtualScrolling,
    scrollDetails,
    scrollToOffset,
    stopProgrammaticScroll,
  });

  watch(scrollCorrection, ({ x, y }) => {
    inertia.shiftOrigin(x, y);
  });

  watch([ hostRef, useVirtualScrolling ], (values, oldValues) => {
    const [ host, virtual ] = values as [HTMLElement | null, boolean];
    const [ oldHost, oldVirtual ] = (oldValues ?? [ null, false ]) as [HTMLElement | null, boolean];
    const needsUpdate = host !== oldHost || virtual !== oldVirtual;
    if (oldHost && needsUpdate) {
      oldHost.removeEventListener('wheel', inertia.handleWheel);
    }
    if (host && needsUpdate) {
      host.addEventListener('wheel', inertia.handleWheel, { passive: !virtual });
    }
  }, { immediate: true });

  const keyboard = useVirtualScrollKeyboard<T>({
    props: virtualScrollProps,
    virtualScrollProps,
    scrollDetails,
    isRtl,
    scrollToIndex,
    scrollToOffset,
    stopProgrammaticScroll,
    getRowHeight,
    getColumnWidth,
    getRowOffset,
    getColumnOffset,
    getItemOffset,
    getItemSize,
    getRowIndexAt,
    getColumnIndexAt,
    getLoadingSlotSize: () => loadingRef.value?.offsetHeight ?? 0,
    activationMode: computed(() => (props.value.keyboardActivation === 'item'
      ? 'item'
      : 'viewport')),
    onActivate: (index: number) => options.onItemActivate?.(index, props.value.items[ index ]),
  });

  const activeDescendant = computed(() => {
    const index = keyboard.activeIndex.value;
    const { range } = scrollDetails.value;
    return index >= range.start && index < range.end
      ? `${ containerId }-item-${ index }`
      : undefined;
  });

  // Focus recovery: return focus to the container when the focused control was
  // removed together with its row.
  let focusedItemElement: Element | null = null;
  let focusedItemIndex = -1;

  const handleFocusIn = (event: FocusEvent) => {
    const target = event.target as Element;
    const row = target.closest<HTMLElement>('[data-index]');
    if (!row) {
      return;
    }
    const index = Number(row.dataset.index);
    if (!Number.isInteger(index)) {
      return;
    }
    focusedItemElement = target;
    focusedItemIndex = index;
  };

  const restoreRemovedFocus = () => {
    if (typeof window === 'undefined') {
      return;
    }
    const element = focusedItemElement;
    if (!element || element.isConnected) {
      return;
    }
    const host = hostRef.value;
    if (!host || !host.isConnected) {
      return;
    }
    const active = document.activeElement;
    if (active && active !== document.body && active !== element) {
      return;
    }
    if (focusedItemIndex >= 0 && keyboard.activeIndex.value >= 0) {
      keyboard.setActiveIndex(focusedItemIndex);
    }
    host.focus({ preventScroll: true });
    focusedItemElement = null;
    focusedItemIndex = -1;
  };

  const handleFocusOut = () => {
    nextTick(restoreRemovedFocus);
  };

  watch(hostRef, (host, oldHost) => {
    oldHost?.removeEventListener('focusin', handleFocusIn);
    oldHost?.removeEventListener('focusout', handleFocusOut);
    host?.addEventListener('focusin', handleFocusIn);
    host?.addEventListener('focusout', handleFocusOut);
  }, { immediate: true });

  watch(scrollDetails, () => nextTick(restoreRemovedFocus));
  watch([
    () => props.value.items,
    () => props.value.items.length,
  ], () => nextTick(restoreRemovedFocus));

  // --- Table flow mode -------------------------------------------------------

  const isFlowTable = computed(() => (
    props.value.flowTable === true
    && (props.value.direction ?? 'vertical') === 'vertical'
    && scaleY.value === 1
    && !(getPaddingY(props.value.scrollPaddingStart, 'vertical') || 0)
    && !(getPaddingY(props.value.scrollPaddingEnd, 'vertical') || 0)
    && !(props.value.gap || 0)
    && !props.value.stickyIndices?.length
    && !props.value.columnCount
  ));

  const flowHeaderHeight = computed(() => (isHeaderFooterInsideContainer.value ? measuredPaddingStart.value : 0));
  const flowFooterHeight = computed(() => (isHeaderFooterInsideContainer.value ? measuredPaddingEnd.value : 0));

  const flowSpacers = computed<{ top: number; bottom: number; } | null>(() => {
    if (!isFlowTable.value || !isHydrated.value) {
      return null;
    }
    const details = scrollDetails.value;
    const range = details?.range;
    if (!details || !range || props.value.items.length === 0) {
      return { top: 0, bottom: 0 };
    }
    const above = flowHeaderHeight.value;
    const below = flowFooterHeight.value;
    const start = Math.max(0, range.start);
    const end = Math.min(props.value.items.length, range.end);
    const top = start > 0
      ? Math.max(0, getItemOffset(start) - above)
      : 0;
    let contentEnd = top;
    if (end > start) {
      const lastIndex = end - 1;
      contentEnd = Math.max(top, getItemOffset(lastIndex) + getItemSize(lastIndex) - above);
    }
    return {
      top,
      bottom: Math.max(0, details.totalSize.height - above - below - contentEnd),
    };
  });

  const flowColgroup = ref<number[] | null>(null);
  let flowColgroupExplicit = false;
  let flowColgroupProvisional = false;

  const flowTableWidth = computed(() => {
    const widths = flowColgroup.value;
    return widths
      ? `${ widths.reduce((sum, width) => sum + width, 0) }px`
      : undefined;
  });

  const measureFlowColumns = async () => {
    await nextTick();
    const headerRows: HTMLTableRowElement[] = headerRef.value
      ? [
        ...headerRef.value.querySelectorAll('tr'),
      ] as HTMLTableRowElement[]
      : [];
    const itemRows: HTMLTableRowElement[] = wrapperRef.value
      ? [
        ...wrapperRef.value.querySelectorAll('tr.virtual-scroll-item'),
      ] as HTMLTableRowElement[]
      : [];
    const rows = [
      ...headerRows,
      ...itemRows,
    ];
    if (rows.length === 0) {
      return;
    }
    const columnCount = rows[ 0 ]!.cells.length;
    if (columnCount === 0 || rows.some((row) => row.cells.length !== columnCount)) {
      return;
    }
    const widths = Array.from<number>({ length: columnCount }).fill(0);
    for (const row of rows) {
      for (let col = 0; col < columnCount; col++) {
        const cell = row.cells[ col ]!;
        let textWidth = 0;
        try {
          const range = document.createRange();
          range.selectNodeContents(cell);
          textWidth = range.getBoundingClientRect().width;
          range.detach();
        } catch {
          // jsdom has no text layout; the cell box is the fallback.
        }
        textWidth ||= cell.getBoundingClientRect().width;
        const style = getComputedStyle(cell);
        const horizontal = parsePx(style.paddingLeft) + parsePx(style.paddingRight)
          + parsePx(style.borderLeftWidth) + parsePx(style.borderRightWidth);
        widths[ col ] = Math.max(widths[ col ]!, textWidth + horizontal);
      }
    }
    flowColgroup.value = widths;
    flowColgroupProvisional = itemRows.length === 0;
  };

  // --- Horizontal overflow for vertical tables -------------------------------

  const tableScrollWidth = ref(0);
  const tableClientWidth = ref(0);
  const tableScrollLeft = ref(0);
  let tableMetricsObserver: ResizeObserver | null = null;

  const updateTableHorizontalMetrics = () => {
    if (props.value.direction !== 'vertical' || !isHydrated.value) {
      return;
    }
    const host = hostRef.value;
    const source = isFlowTable.value ? flowTableRef.value : host;
    if (!host || !source) {
      return;
    }
    tableScrollWidth.value = source.scrollWidth;
    tableClientWidth.value = host.clientWidth;
    tableScrollLeft.value = host.scrollLeft;
  };

  const handleTableScroll = () => {
    tableScrollLeft.value = hostRef.value?.scrollLeft ?? 0;
  };

  const handleTableScrollTo = (offset: number) => {
    const host = hostRef.value;
    if (host) {
      host.scrollLeft = offset;
      tableScrollLeft.value = offset;
    }
  };

  watch([
    isFlowTable,
    () => props.value.autoSizeColumns,
    () => props.value.columnWidths,
    isHydrated,
    () => renderedItems.value.length,
  ], () => {
    if (!isFlowTable.value) {
      flowColgroup.value = null;
      flowColgroupExplicit = false;
      flowColgroupProvisional = false;
      return;
    }
    const explicit = props.value.columnWidths ?? [];
    const explicitKey = explicit.join(',');
    if (explicit.length > 0) {
      if ((flowColgroup.value?.join(',') ?? '') !== explicitKey) {
        flowColgroup.value = [ ...explicit ];
        flowColgroupExplicit = true;
        flowColgroupProvisional = false;
        updateTableHorizontalMetrics();
      }
      return;
    }

    const wasExplicit = flowColgroupExplicit;
    flowColgroupExplicit = false;
    if (wasExplicit || !props.value.autoSizeColumns) {
      flowColgroup.value = null;
      flowColgroupProvisional = false;
    }
    if (props.value.autoSizeColumns && (flowColgroup.value === null || flowColgroupProvisional)) {
      measureFlowColumns();
    }
  });

  watch([
    () => props.value.direction,
    isFlowTable,
    isHydrated,
  ], ([ direction, flow, hydrated ]) => {
    const host = hostRef.value;
    const table = flowTableRef.value;
    if (direction === 'vertical' && hydrated && host && (!flow || table)) {
      host.addEventListener('scroll', handleTableScroll);
      tableMetricsObserver = new ResizeObserver(() => updateTableHorizontalMetrics());
      tableMetricsObserver.observe(host);
      if (table) {
        tableMetricsObserver.observe(table);
      }
      updateTableHorizontalMetrics();
    } else if (tableMetricsObserver) {
      host?.removeEventListener('scroll', handleTableScroll);
      tableMetricsObserver.disconnect();
      tableMetricsObserver = null;
    }
  });

  onUnmounted(() => {
    hostRef.value?.removeEventListener('scroll', handleTableScroll);
    tableMetricsObserver?.disconnect();
  });

  // --- Scrollbars ------------------------------------------------------------

  const showVirtualScrollbars = computed(() => {
    if (isWindowContainer.value) {
      return false;
    }
    return props.value.virtualScrollbar === true || scaleX.value !== 1 || scaleY.value !== 1;
  });

  const handleScrollbarScrollToOffset = (axis: 'vertical' | 'horizontal', offset: number) => {
    const { displayViewportSize } = scrollDetails.value;
    const isVertical = axis === 'vertical';
    const virtualOffset = scrollbarOffsetToVirtual(
      offset,
      isVertical ? renderedHeight.value : renderedWidth.value,
      isVertical ? displayViewportSize.height : displayViewportSize.width,
      isVertical ? engine.componentOffset.y : engine.componentOffset.x,
      isVertical ? scaleY.value : scaleX.value,
    );
    if (virtualOffset === null) {
      scrollToOffset(isVertical ? null : Number.POSITIVE_INFINITY, isVertical ? Number.POSITIVE_INFINITY : null);
      return;
    }
    scrollToOffset(isVertical ? null : virtualOffset, isVertical ? virtualOffset : null);
  };

  const verticalScrollbarState = useVirtualScrollbar(computed(() => ({
    axis: 'vertical' as const,
    totalSize: renderedHeight.value,
    position: scrollDetails.value.displayScrollOffset.y,
    viewportSize: scrollDetails.value.displayViewportSize.height,
    scrollToOffset: (offset: number) => handleScrollbarScrollToOffset('vertical', offset),
    containerId,
    isRtl: isRtl.value,
  })));

  const horizontalScrollbarState = useVirtualScrollbar(computed(() => ({
    axis: 'horizontal' as const,
    totalSize: renderedWidth.value,
    position: scrollDetails.value.displayScrollOffset.x,
    viewportSize: scrollDetails.value.displayViewportSize.width,
    scrollToOffset: (offset: number) => handleScrollbarScrollToOffset('horizontal', offset),
    containerId,
    isRtl: isRtl.value,
  })));

  const tableHorizontalScrollbarState = useVirtualScrollbar(computed(() => ({
    axis: 'horizontal' as const,
    totalSize: tableScrollWidth.value,
    position: tableScrollLeft.value,
    viewportSize: tableClientWidth.value,
    scrollToOffset: handleTableScrollTo,
    containerId,
    isRtl: isRtl.value,
  })));

  const verticalScrollbar = computed(() => {
    if (!showVirtualScrollbars.value || props.value.direction === 'horizontal') {
      return null;
    }
    const totalSize = renderedHeight.value;
    const viewportSize = scrollDetails.value.displayViewportSize.height;
    return totalSize > viewportSize
      ? scrollbarModel('vertical', verticalScrollbarState)
      : null;
  });

  const horizontalScrollbar = computed(() => {
    if (!showVirtualScrollbars.value || props.value.direction === 'vertical') {
      return null;
    }
    const totalSize = renderedWidth.value;
    const viewportSize = scrollDetails.value.displayViewportSize.width;
    return totalSize > viewportSize
      ? scrollbarModel('horizontal', horizontalScrollbarState)
      : null;
  });

  const tableHorizontalScrollbar = computed(() => {
    if (!showVirtualScrollbars.value || props.value.direction !== 'vertical' || isWindowContainer.value) {
      return null;
    }
    return tableScrollWidth.value > tableClientWidth.value
      ? scrollbarModel('horizontal', tableHorizontalScrollbarState)
      : null;
  });

  // --- Styles and ARIA -------------------------------------------------------

  const containerStyle = computed<Record<string, string | number | undefined>>(() => {
    const base: Record<string, string | number | undefined> = {
      ...(props.value.direction !== 'vertical'
        ? { whiteSpace: 'nowrap' as const }
        : {}),
    };

    if (showVirtualScrollbars.value || !isWindowContainer.value) {
      base.overflow = 'auto';
    }

    if (useVirtualScrolling.value) {
      base.touchAction = 'none';
    }

    if (isWindowContainer.value) {
      return base;
    }

    return {
      ...base,
      display: 'block',
      minInlineSize: props.value.direction === 'vertical'
        ? '100%'
        : 'auto',
    };
  });

  const wrapperStyle = computed<Record<string, string | number | undefined>>(() => {
    const direction = props.value.direction ?? 'vertical';
    const isHorizontal = direction === 'horizontal';
    const isVertical = direction === 'vertical';
    const isBoth = direction === 'both';
    const style: Record<string, string | number | undefined> = {
      inlineSize: isVertical
        ? '100%'
        : `${ renderedVirtualWidth.value }px`,
      blockSize: isHorizontal
        ? '100%'
        : `${ renderedVirtualHeight.value }px`,
    };

    if (!isHydrated.value) {
      style.display = 'flex';
      style.flexDirection = isHorizontal ? 'row' : 'column';
      if ((isHorizontal || isBoth) && props.value.columnGap) {
        style.columnGap = `${ props.value.columnGap }px`;
      }
      if ((isVertical || isBoth) && props.value.gap) {
        style.rowGap = `${ props.value.gap }px`;
      }
    }
    return style;
  });

  const loadingStyle = computed<Record<string, string | number | undefined>>(() => {
    const isHorizontal = props.value.direction === 'horizontal';
    return {
      display: isHorizontal ? 'inline-block' : 'block',
      ...(isHorizontal
        ? { blockSize: '100%', verticalAlign: 'top' }
        : { inlineSize: '100%' }),
    };
  });

  const spacerStyle = computed(() => ({
    inlineSize: props.value.direction === 'vertical'
      ? '1px'
      : `${ renderedVirtualWidth.value }px`,
    blockSize: props.value.direction === 'horizontal'
      ? '1px'
      : `${ renderedVirtualHeight.value }px`,
  }));

  const flowTableStyle = computed<Record<string, string | number | undefined>>(() => ({
    width: flowTableWidth.value,
  }));

  const getItemStyle = (item: RenderedItem<T>, omitTransform = false): Record<string, string | number | undefined> => {
    const scrollPadding = virtualScrollProps.value.scrollPaddingStart as { x: number; y: number; } | undefined;
    const sticky = virtualScrollProps.value.stickyStart as { x: number; y: number; } | undefined;
    const style = calculateItemStyle({
      containerTag: 'table',
      direction: props.value.direction ?? 'vertical',
      isHydrated: isHydrated.value,
      item,
      itemSize: props.value.itemSize,
      omitTransform,
      paddingStartX: (scrollPadding?.x ?? 0) + (sticky?.x ?? 0),
      paddingStartY: (scrollPadding?.y ?? 0) + (sticky?.y ?? 0),
      isRtl: isRtl.value,
    });

    if (!isHydrated.value && props.value.direction === 'both') {
      style.display = 'flex';
      if (props.value.columnGap) {
        style.columnGap = `${ props.value.columnGap }px`;
      }
    }
    return style as Record<string, string | number | undefined>;
  };

  const shouldBindItemAria = computed(() => {
    const role = itemRole.value;
    return role == null || (role !== 'none' && role !== 'presentation');
  });

  const getItemAriaProps = (index: number): Record<string, string | number | undefined> => {
    const role = itemRole.value;
    return {
      'aria-rowindex': index + 1,
      role: (role === 'none' || role === 'presentation')
        ? 'row'
        : role,
    };
  };

  const getCellAriaProps = (colIndex: number): Record<string, string | number | undefined> => {
    if (!cellRole.value) {
      return {};
    }
    return {
      role: cellRole.value,
      'aria-colindex': colIndex + 1,
    };
  };

  const getItemAttrs = (index: number): Record<string, string | number | undefined> => ({
    id: `${ containerId }-item-${ index }`,
    'data-index': index,
    ...(shouldBindItemAria.value
      ? getItemAriaProps(index)
      : { role: 'none' as const }),
  });

  const getItemSlotProps = (item: RenderedItem<T>): ItemSlotProps<T> => ({
    item: item.item,
    index: item.index,
    offset: item.offset,
    columnRange: slotColumnRange.value,
    gap: props.value.gap ?? 0,
    columnGap: props.value.columnGap ?? 0,
    getItemAriaProps: () => getItemAriaProps(item.index),
    getColumnWidth,
    getCellAriaProps,
    isSticky: item.isSticky,
    isStickyActive: item.isStickyActive,
    isStickyActiveX: item.isStickyActiveX,
    isStickyActiveY: item.isStickyActiveY,
    isActive: item.index === keyboard.activeIndex.value,
  });

  const rootAriaProps = computed(() => ({
    'aria-label': props.value.ariaLabel,
    'aria-labelledby': props.value.ariaLabelledby,
    'aria-busy': props.value.loading
      ? 'true'
      : undefined,
  }));

  const wrapperAriaProps = computed<Record<string, string | number | undefined>>(() => {
    const aria: Record<string, string | number | undefined> = {
      'aria-rowcount': props.value.items.length,
      'aria-activedescendant': activeDescendant.value,
    };
    if ((props.value.columnCount ?? 0) > 0) {
      aria[ 'aria-colcount' ] = props.value.columnCount;
    }
    return aria;
  });

  // --- Snapshot --------------------------------------------------------------

  let cachedVersion = -1;
  let cachedSnapshot: VirtualScrollTableSnapshot<T> | null = null;

  const createSnapshot = (): VirtualScrollTableSnapshot<T> => ({
    containerId,
    containerTag: isFlowTable.value ? 'div' : 'table',
    wrapperTag: 'tbody',
    headerTag: 'thead',
    footerTag: 'tfoot',
    itemTag: 'tr',
    isHydrated: isHydrated.value,
    isWindowContainer: isWindowContainer.value,
    isRtl: isRtl.value,
    useVirtualScrolling: useVirtualScrolling.value,
    isFlowTable: isFlowTable.value,
    isDebug: props.value.debug === true,
    isHeaderFooterInsideContainer: isHeaderFooterInsideContainer.value,
    measuredPaddingStart: measuredPaddingStart.value,
    measuredPaddingEnd: measuredPaddingEnd.value,
    componentOffset: engine.componentOffset,
    scrollbarOffset: engine.scrollbarOffset,
    renderedItems: renderedItems.value,
    scrollDetails: scrollDetails.value,
    columnRange: columnRange.value,
    slotColumnRange: slotColumnRange.value,
    renderedWidth: renderedWidth.value,
    renderedHeight: renderedHeight.value,
    renderedVirtualWidth: renderedVirtualWidth.value,
    renderedVirtualHeight: renderedVirtualHeight.value,
    containerStyle: containerStyle.value,
    wrapperStyle: wrapperStyle.value,
    loadingStyle: loadingStyle.value,
    spacerStyle: spacerStyle.value,
    flowTableStyle: flowTableStyle.value,
    flowSpacers: flowSpacers.value,
    flowColgroup: flowColgroup.value,
    rootAriaProps: rootAriaProps.value,
    wrapperAriaProps: wrapperAriaProps.value,
    activeIndex: keyboard.activeIndex.value,
    activeDescendant: activeDescendant.value,
    liveMessage: keyboard.liveMessage.value,
    showVirtualScrollbars: showVirtualScrollbars.value,
    verticalScrollbar: verticalScrollbar.value,
    horizontalScrollbar: horizontalScrollbar.value,
    tableHorizontalScrollbar: tableHorizontalScrollbar.value,
    getItemStyle,
    getItemAttrs,
    getItemAriaProps,
    getCellAriaProps,
    getItemSlotProps,
  });

  const getSnapshot = (): VirtualScrollTableSnapshot<T> => {
    const version = reactivity.getVersion?.() ?? -1;
    if (version === -1) {
      return createSnapshot();
    }
    if (version !== cachedVersion || !cachedSnapshot) {
      cachedVersion = version;
      cachedSnapshot = createSnapshot();
    }
    return cachedSnapshot;
  };

  const setHost = (element: HTMLElement | null) => {
    const previous = hostRef.value;
    hostRef.value = element;
    if (previous === element) {
      return;
    }
    // The engine attaches its listeners from the props it holds at mount time.
    // Push the host synchronously so a ref set just before `mount()` is not
    // missed by the batched props watcher.
    engine.updateProps(virtualScrollProps.value);
  };
  const setWrapper = (element: HTMLElement | null) => {
    wrapperRef.value = element;
  };
  const setHeader = (element: HTMLElement | null) => {
    headerRef.value = element;
  };
  const setFooter = (element: HTMLElement | null) => {
    footerRef.value = element;
  };
  const setLoading = (element: HTMLElement | null) => {
    loadingRef.value = element;
  };
  const setFlowTable = (element: HTMLElement | null) => {
    flowTableRef.value = element;
  };
  const setItem = (element: Element | null, index: number) => {
    setItemRef(element, index);
  };

  const controller: VirtualScrollTableController<T> = {
    containerId,
    mount: () => engine.mount(),
    unmount: () => {
      engine.unmount();
      hostRef.value?.removeEventListener('wheel', inertia.handleWheel);
    },
    updateProps: (next) => {
      const current = props.value as unknown as Record<string, unknown>;
      const incoming = next as unknown as Record<string, unknown>;
      const keys = new Set([
        ...Object.keys(current),
        ...Object.keys(incoming),
      ]);
      for (const key of keys) {
        const a = current[ key ];
        const b = incoming[ key ];
        if (!Object.is(a, b)) {
          props.value = next;
          return;
        }
        if (key === 'items' && Array.isArray(a) && Array.isArray(b) && a.length !== b.length) {
          props.value = next;
          return;
        }
      }
    },
    subscribe: (listener) => reactivity.subscribe?.(listener) ?? (() => {}),
    getSnapshot,
    setHost,
    setWrapper,
    setHeader,
    setFooter,
    setLoading,
    setFlowTable,
    setItemRef: setItem,
    handleKeyDown: keyboard.handleKeyDown,
    handlePointerDown: inertia.handlePointerDown,
    handlePointerMove: inertia.handlePointerMove,
    handlePointerUp: inertia.handlePointerUp,
    scrollToIndex,
    scrollToOffset,
    scrollToOffsetForScrollbar: handleScrollbarScrollToOffset,
    stopProgrammaticScroll: () => {
      stopProgrammaticScroll();
      inertia.stopInertia();
    },
    updateDirection,
    updateHostOffset,
    remeasureItem,
    updateItemSize,
    updateItemSizes,
    refresh,
    getItemOffset,
    getItemSize,
    getRowOffset,
    getColumnOffset,
    getRowHeight,
    getColumnWidth,
    getRowIndexAt,
    getColumnIndexAt,
    getRowHeightAt: getRowHeight,
    getLoadingSlotSize: () => loadingRef.value?.offsetHeight ?? 0,
    setActiveIndex: keyboard.setActiveIndex,
    handleItemActivate: keyboard.handleItemActivate,
    measureFlowColumns,
    updateTableHorizontalMetrics,
  };

  return controller;
}
