/**
 * Framework-neutral list component controller.
 *
 * Owns the engine wiring, header/footer measurement, ARIA bindings,
 * keyboard/inertia and the optional feature extensions. Adapters only set the
 * DOM elements and render the snapshot; no framework boundary is crossed.
 */

import type { UseVirtualScrollReturn, VirtualScrollEngine } from './engine-core';
import type { VirtualScrollExtension } from './extensions';
import type { LoadDetails } from './extensions/all';
import type { ReactivityInstance, Ref } from './reactivity';
import type {
  ColumnRange,
  ItemSlotProps,
  Point,
  RenderedItem,
  ScrollDetails,
  VirtualScrollComponentProps,
  VirtualScrollProps,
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
import { computed, DefaultReactivity, nextTick, ref, watch, withReactivity } from './reactivity';
import { getPaddingX, getPaddingY, isWindowLike } from './utils/scroll';
import { calculateItemStyle } from './utils/virtual-scroll-logic';

/** Roles that publish an active descendant. */
const ACTIVE_DESCENDANT_ROLES: Record<string, true> = {
  listbox: true,
  menu: true,
  tree: true,
};

function noop() {}

/** Options accepted by {@link createVirtualScrollList}. */
export interface CreateVirtualScrollListOptions<T = unknown> {
  /** Component props. */
  props: VirtualScrollComponentProps<T>;
  /** Stable container id. Adapters that can generate one should pass it. */
  containerId?: string;
  /** Reactivity provider; defaults to a private `DefaultReactivity`. */
  reactivity?: ReactivityInstance;
  /** Extra extensions appended to the built-in set. */
  extensions?: VirtualScrollExtension<T>[];
  onScroll?: (details: ScrollDetails<T>) => void;
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  onLoad?: (direction: 'vertical' | 'horizontal', details: LoadDetails) => void;
  onItemActivate?: (index: number, item: T | undefined) => void;
}

/** Plain-value view of the list state, stable between changes. */
export interface VirtualScrollListSnapshot<T = unknown> {
  containerId: string;
  containerTag: string;
  wrapperTag: string;
  itemTag: string;
  headerTag: string;
  footerTag: string;
  isHydrated: boolean;
  isWindowContainer: boolean;
  isRtl: boolean;
  useVirtualScrolling: boolean;
  isDebug: boolean;
  renderedItems: RenderedItem<T>[];
  scrollDetails: ScrollDetails<T>;
  columnRange: ColumnRange;
  slotColumnRange: ColumnRange;
  renderedWidth: number;
  renderedHeight: number;
  renderedVirtualWidth: number;
  renderedVirtualHeight: number;
  componentOffset: Point;
  scrollbarOffset: Point;
  containerStyle: Record<string, string | number | undefined>;
  wrapperStyle: Record<string, string | number | undefined>;
  loadingStyle: Record<string, string | number | undefined>;
  headerStyle: Record<string, string | number | undefined>;
  footerStyle: Record<string, string | number | undefined>;
  rootAriaProps: Record<string, string | number | undefined>;
  wrapperAriaProps: Record<string, string | number | undefined>;
  containerRole: string | undefined;
  wrapperRole: string;
  itemRole: string;
  cellRole: string | null;
  shouldBindItemAria: boolean;
  activeIndex: number;
  activeDescendant: string | undefined;
  liveMessage: string;
  measuredPaddingStart: number;
  measuredPaddingEnd: number;
  isHeaderFooterInsideContainer: boolean;
  showVirtualScrollbars: boolean;
}

/** Controller surface adapters call from their framework lifecycle. */
export interface VirtualScrollListController<T = unknown> {
  containerId: string;
  /** The underlying framework-independent engine. */
  engine: VirtualScrollEngine<T>;
  mount: () => void;
  unmount: () => void;
  updateProps: (props: VirtualScrollComponentProps<T>) => void;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => VirtualScrollListSnapshot<T>;
  setHost: (element: HTMLElement | null) => void;
  setWrapper: (element: HTMLElement | null) => void;
  setHeader: (element: HTMLElement | null) => void;
  setFooter: (element: HTMLElement | null) => void;
  setLoading: (element: HTMLElement | null) => void;
  setItemRef: (element: Element | null, index: number) => void;
  getItemStyle: (item: RenderedItem<T>) => Record<string, string | number | undefined>;
  getItemAttrs: (index: number) => Record<string, string | number | undefined>;
  getItemAriaProps: (index: number) => Record<string, string | number | undefined>;
  getCellAriaProps: (colIndex: number) => Record<string, string | number | undefined>;
  getItemSlotProps: (item: RenderedItem<T>) => ItemSlotProps<T>;
  handleKeyDown: (event: KeyboardEvent) => void;
  handlePointerDown: (event: PointerEvent) => void;
  handlePointerMove: (event: PointerEvent) => void;
  handlePointerUp: (event: PointerEvent) => void;
  handleItemActivate: (index: number) => void;
  setActiveIndex: (index: number | null) => void;
  scrollToIndex: UseVirtualScrollReturn<T>[ 'scrollToIndex' ];
  scrollToOffset: UseVirtualScrollReturn<T>[ 'scrollToOffset' ];
  stopProgrammaticScroll: () => void;
  stopInertia: () => void;
  updateDirection: () => void;
  updateHostOffset: () => void;
  updateItemSize: UseVirtualScrollReturn<T>[ 'updateItemSize' ];
  updateItemSizes: UseVirtualScrollReturn<T>[ 'updateItemSizes' ];
  refresh: () => void;
  remeasureItem: (index: number) => boolean;
  getItemOffset: UseVirtualScrollReturn<T>[ 'getItemOffset' ];
  getItemSize: UseVirtualScrollReturn<T>[ 'getItemSize' ];
  getRowOffset: UseVirtualScrollReturn<T>[ 'getRowOffset' ];
  getColumnOffset: UseVirtualScrollReturn<T>[ 'getColumnOffset' ];
  getRowHeight: UseVirtualScrollReturn<T>[ 'getRowHeight' ];
  getColumnWidth: UseVirtualScrollReturn<T>[ 'getColumnWidth' ];
  getRowIndexAt: UseVirtualScrollReturn<T>[ 'getRowIndexAt' ];
  getColumnIndexAt: UseVirtualScrollReturn<T>[ 'getColumnIndexAt' ];
}

let idCounter = 0;

/** Shallow props comparison: skips updates that would notify for the same values. */
function sameProps<T>(a: VirtualScrollComponentProps<T>, b: VirtualScrollComponentProps<T>): boolean {
  const keys = Object.keys(a) as Array<keyof VirtualScrollComponentProps<T>>;
  if (keys.length !== Object.keys(b).length) {
    return false;
  }
  for (const key of keys) {
    if (Object.is(a[ key ], b[ key ])) {
      if (key === 'items' && Array.isArray(a.items) && Array.isArray(b.items) && a.items.length !== b.items.length) {
        return false;
      }
      continue;
    }
    return false;
  }
  return true;
}

const VISUALLY_HIDDEN: Record<string, string | number> = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  blockSize: '1px',
  inlineSize: '1px',
  margin: '-1px',
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  whiteSpace: 'nowrap',
};

/**
 * Creates a list controller with an explicit reactivity provider.
 *
 * The controller owns the DOM-independent half of a list component: it merges
 * the sticky header/footer measurements into the engine props, wires the
 * optional extensions, keyboard navigation, inertia, the live region and the
 * ARIA model. Adapters render the snapshot and forward element setters.
 */
export function createVirtualScrollList<T = unknown>(
  options: CreateVirtualScrollListOptions<T>,
): VirtualScrollListController<T> {
  const reactivity = options.reactivity ?? new DefaultReactivity();
  return withReactivity(reactivity, () => buildController(options, reactivity));
}

function buildController<T>(
  options: CreateVirtualScrollListOptions<T>,
  reactivity: ReactivityInstance,
): VirtualScrollListController<T> {
  const props = ref(options.props) as Ref<VirtualScrollComponentProps<T>>;
  const containerId = options.containerId ?? `vs-list-${ ++idCounter }`;

  const hostRef = ref<HTMLElement | null>(null);
  const wrapperRef = ref<HTMLElement | null>(null);
  const headerRef = ref<HTMLElement | null>(null);
  const footerRef = ref<HTMLElement | null>(null);
  const loadingRef = ref<HTMLElement | null>(null);
  const itemRefs = new Map<number, HTMLElement>();

  const measuredPaddingStart = ref(0);
  const measuredPaddingEnd = ref(0);

  const effectiveContainer = computed(() => props.value.container ?? hostRef.value);
  const isHeaderFooterInsideContainer = computed(() => {
    const container = effectiveContainer.value;
    return container === hostRef.value || isWindowLike(container);
  });

  const extensions = [
    useRtlExtension<T>(),
    useCoordinateScalingExtension<T>(),
    useSnappingExtension<T>(),
    useStickyExtension<T>(),
    useInfiniteLoadingExtension<T>({
      onLoad: (direction, details) => options.onLoad?.(direction, details),
    }),
    usePrependRestorationExtension<T>(),
    ...(options.extensions ?? []),
  ];

  const virtualScrollProps = computed<VirtualScrollProps<T>>(() => {
    const value = props.value;
    const direction = value.direction ?? 'vertical';
    return {
      ...value,
      direction,
      container: effectiveContainer.value,
      hostElement: wrapperRef.value,
      hostRef: hostRef.value,
      scrollPaddingStart: {
        x: getPaddingX(value.scrollPaddingStart, direction),
        y: getPaddingY(value.scrollPaddingStart, direction),
      },
      scrollPaddingEnd: {
        x: getPaddingX(value.scrollPaddingEnd, direction),
        y: getPaddingY(value.scrollPaddingEnd, direction),
      },
      flowPaddingStart: {
        x: 0,
        y: value.stickyHeader ? 0 : measuredPaddingStart.value,
      },
      flowPaddingEnd: {
        x: 0,
        y: value.stickyFooter ? 0 : measuredPaddingEnd.value,
      },
      stickyStart: {
        x: 0,
        y: value.stickyHeader && isHeaderFooterInsideContainer.value
          ? measuredPaddingStart.value
          : 0,
      },
      stickyEnd: {
        x: 0,
        y: value.stickyFooter && isHeaderFooterInsideContainer.value
          ? measuredPaddingEnd.value
          : 0,
      },
    } as VirtualScrollProps<T>;
  });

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
    renderedVirtualWidth,
    renderedVirtualHeight,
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
    componentOffset,
    scrollbarOffset,
    getRowIndexAt,
    getColumnIndexAt,
  } = engine;

  const useVirtualScrolling = computed(() => scaleX.value !== 1 || scaleY.value !== 1);

  // --- ARIA model ------------------------------------------------------------

  const effectiveRole = computed(() => {
    const value = props.value;
    if (value.role) {
      return value.role;
    }
    return (value.direction ?? 'vertical') === 'both'
      ? 'grid'
      : 'list';
  });
  const isGrid = computed(() => effectiveRole.value === 'grid');
  const internalItemRole = computed(() => {
    if (isGrid.value) {
      return 'row';
    }
    const role = effectiveRole.value;
    if (role === 'tree') {
      return 'treeitem';
    }
    if (role === 'listbox') {
      return 'option';
    }
    if (role === 'menu') {
      return 'menuitem';
    }
    return 'listitem';
  });
  const itemRole = computed(() => props.value.itemRole ?? internalItemRole.value);
  const cellRole = computed(() => ((props.value.role === 'grid' || (!props.value.role && (props.value.direction ?? 'vertical') === 'both'))
    ? 'gridcell'
    : null));
  const shouldBindItemAria = computed(() => itemRole.value !== 'none' && itemRole.value !== 'presentation');
  const containerRole = computed(() => (props.value.ariaLabel || props.value.ariaLabelledby)
    ? 'region'
    : undefined);

  const rootAriaProps = computed<Record<string, string | number | undefined>>(() => ({
    'aria-label': props.value.ariaLabel,
    'aria-labelledby': props.value.ariaLabelledby,
    'aria-busy': props.value.loading
      ? 'true'
      : undefined,
  }));

  // --- Measurement -----------------------------------------------------------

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

  // --- Events ----------------------------------------------------------------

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

  // --- Inertia ---------------------------------------------------------------

  const inertia = useVirtualScrollInertia({
    useVirtualScrolling,
    scrollDetails,
    scrollToOffset,
    stopProgrammaticScroll,
  });

  watch(engine.scrollCorrection, ({ x, y }) => {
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

  // --- Keyboard --------------------------------------------------------------

  const activationMode = computed<'item' | 'viewport'>(() => {
    const requested = props.value.keyboardActivation ?? 'auto';
    if (requested !== 'auto') {
      return requested;
    }
    return ACTIVE_DESCENDANT_ROLES[ effectiveRole.value ] === true
      ? 'item'
      : 'viewport';
  });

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
    activationMode,
    onActivate: (index: number) => options.onItemActivate?.(index, props.value.items[ index ]),
  });

  const activeDescendant = computed(() => {
    const index = keyboard.activeIndex.value;
    const { range } = scrollDetails.value;
    return index >= range.start && index < range.end
      ? `${ containerId }-item-${ index }`
      : undefined;
  });

  // --- Live region -----------------------------------------------------------

  let liveRegion: HTMLElement | null = null;

  const ensureLiveRegion = (): void => {
    if (liveRegion || typeof document === 'undefined') {
      return;
    }
    const host = hostRef.value;
    if (!host) {
      return;
    }
    const element = document.createElement('div');
    element.setAttribute('aria-live', 'polite');
    element.setAttribute('aria-atomic', 'true');
    element.dataset.virtualScrollLive = '';
    Object.assign(element.style, VISUALLY_HIDDEN);
    host.append(element);
    liveRegion = element;
  };

  watch(keyboard.liveMessage, (message) => {
    ensureLiveRegion();
    if (liveRegion) {
      liveRegion.textContent = message;
    }
  });

  watch(hostRef, (host) => {
    if (!host) {
      liveRegion = null;
    }
  });

  // --- Focus recovery --------------------------------------------------------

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

  // --- Styles ----------------------------------------------------------------

  const showVirtualScrollbars = computed(() => {
    if (isWindowContainer.value) {
      return false;
    }
    return props.value.virtualScrollbar === true || scaleX.value !== 1 || scaleY.value !== 1;
  });

  const containerStyle = computed<Record<string, string | number | undefined>>(() => {
    const style: Record<string, string | number | undefined> = {
      ...((props.value.direction ?? 'vertical') !== 'vertical'
        ? { whiteSpace: 'nowrap' as const }
        : {}),
    };
    if (showVirtualScrollbars.value || !isWindowContainer.value) {
      style.overflow = 'auto';
    }
    if (useVirtualScrolling.value) {
      style.touchAction = 'none';
    }
    return style;
  });

  const wrapperStyle = computed<Record<string, string | number | undefined>>(() => {
    const value = props.value;
    const isHorizontal = value.direction === 'horizontal';
    const isVertical = value.direction === 'vertical';
    const isBoth = value.direction === 'both';
    const style: Record<string, string | number | undefined> = {
      contain: 'layout',
      position: 'relative',
      inlineSize: isVertical
        ? '100%'
        : `${ renderedVirtualWidth.value }px`,
      blockSize: isHorizontal
        ? '100%'
        : `${ renderedVirtualHeight.value }px`,
    };
    if (!isHydrated.value) {
      style.display = 'flex';
      style.flexDirection = isHorizontal
        ? 'row'
        : 'column';
      if ((isHorizontal || isBoth) && value.columnGap) {
        style.columnGap = `${ value.columnGap }px`;
      }
      if ((isVertical || isBoth) && value.gap) {
        style.rowGap = `${ value.gap }px`;
      }
    }
    return style;
  });

  const loadingStyle = computed<Record<string, string | number | undefined>>(() => {
    const isHorizontal = props.value.direction === 'horizontal';
    return {
      display: isHorizontal
        ? 'inline-block'
        : 'block',
      ...(isHorizontal
        ? { blockSize: '100%', verticalAlign: 'top' }
        : { inlineSize: '100%' }),
      visibility: props.value.loading
        ? 'visible'
        : 'hidden',
    };
  });

  const headerStyle = computed<Record<string, string | number | undefined>>(() => (props.value.stickyHeader
    ? {
      position: 'sticky',
      insetBlockStart: 0,
      insetInlineStart: 0,
      minInlineSize: '100%',
      boxSizing: 'border-box',
      zIndex: 20,
    }
    : { position: 'relative', zIndex: 20 }));

  const footerStyle = computed<Record<string, string | number | undefined>>(() => (props.value.stickyFooter
    ? {
      position: 'sticky',
      insetBlockEnd: 0,
      insetInlineStart: 0,
      minInlineSize: '100%',
      boxSizing: 'border-box',
      zIndex: 20,
    }
    : { position: 'relative', zIndex: 20 }));

  const wrapperAriaProps = computed<Record<string, string | number | undefined>>(() => {
    const aria: Record<string, string | number | undefined> = {
      'aria-activedescendant': activeDescendant.value,
    };
    const role = effectiveRole.value;
    if ([
      'grid',
      'tree',
      'listbox',
      'menu',
      'tablist',
    ].includes(role)) {
      aria[ 'aria-orientation' ] = props.value.direction === 'both'
        ? undefined
        : props.value.direction;
    }
    if (isGrid.value) {
      aria[ 'aria-rowcount' ] = props.value.items.length;
      if ((props.value.columnCount ?? 0) > 0) {
        aria[ 'aria-colcount' ] = props.value.columnCount;
      }
    } else {
      aria[ 'aria-setsize' ] = props.value.items.length;
    }
    return aria;
  });

  // --- Item markup -----------------------------------------------------------

  const getItemStyle = (item: RenderedItem<T>): Record<string, string | number | undefined> => {
    const value = props.value;
    const scrollPadding = virtualScrollProps.value.scrollPaddingStart as { x: number; y: number; };
    const sticky = virtualScrollProps.value.stickyStart as { x: number; y: number; };
    const style = calculateItemStyle({
      containerTag: value.containerTag ?? 'div',
      direction: value.direction ?? 'vertical',
      isHydrated: isHydrated.value,
      item,
      itemSize: value.itemSize,
      paddingStartX: scrollPadding.x + sticky.x,
      paddingStartY: scrollPadding.y + sticky.y,
      isRtl: isRtl.value,
    }) as Record<string, string | number | undefined>;

    if (!isHydrated.value && value.direction === 'both') {
      style.display = 'flex';
      if (value.columnGap) {
        style.columnGap = `${ value.columnGap }px`;
      }
    }
    // Adapters without a stylesheet (React, Solid, Svelte, Angular) rely on
    // inline styles for the item box; Vue ships the same rules in its CSS.
    style.display ??= 'grid';
    style.boxSizing ??= 'border-box';
    style.willChange ??= 'transform';
    if (isHydrated.value) {
      style.position = 'absolute';
      style.insetBlockStart ??= 0;
      style.insetInlineStart ??= 0;
    }
    if (item.index === keyboard.activeIndex.value) {
      style.outline = '2px solid currentColor';
      style.outlineOffset = '-2px';
    }
    if (value.debug) {
      style.outline = '1px dashed rgba(255, 0, 0, 0.5)';
      style.background = 'rgba(255, 0, 0, 0.05)';
    }
    return style;
  };

  const getItemAriaProps = (index: number): Record<string, string | number | undefined> => {
    const aria: Record<string, string | number | undefined> = {};
    if (isGrid.value) {
      aria[ 'aria-rowindex' ] = index + 1;
    } else {
      aria[ 'aria-setsize' ] = props.value.items.length;
      aria[ 'aria-posinset' ] = index + 1;
    }
    const role = itemRole.value;
    if (role !== null) {
      aria.role = (role === 'none' || role === 'presentation')
        ? internalItemRole.value
        : role;
    }
    return aria;
  };

  const getCellAriaProps = (colIndex: number): Record<string, string | number | undefined> => {
    const role = cellRole.value;
    if (!role) {
      return {};
    }
    return {
      role,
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

  const slotColumnRange = computed<ColumnRange>(() => (props.value.direction !== 'both'
    ? columnRange.value
    : {
      ...columnRange.value,
      padStart: 0,
      padEnd: 0,
    }));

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

  // --- Methods ---------------------------------------------------------------

  const refresh = (): void => {
    coreRefresh();
    updateDirection();
    nextTick(() => {
      const updates: { index: number; inlineSize: number; blockSize: number; element?: HTMLElement; }[] = [];
      for (const [ index, element ] of itemRefs.entries()) {
        if (element) {
          updates.push({
            index,
            inlineSize: element.offsetWidth,
            blockSize: element.offsetHeight,
            element,
          });
        }
      }
      if (updates.length > 0) {
        updateItemSizes(updates);
      }
    });
  };

  const remeasureItem = (index: number): boolean => {
    const element = itemRefs.get(index);
    if (!element) {
      return false;
    }
    updateItemSize(index, element.offsetWidth, element.offsetHeight, element);
    return true;
  };

  // --- Snapshot --------------------------------------------------------------

  let cachedVersion = -1;
  let cachedSnapshot: VirtualScrollListSnapshot<T> | null = null;

  const createSnapshot = (): VirtualScrollListSnapshot<T> => ({
    containerId,
    containerTag: props.value.containerTag ?? 'div',
    wrapperTag: props.value.wrapperTag ?? 'div',
    itemTag: props.value.itemTag ?? 'div',
    headerTag: props.value.headerTag ?? 'div',
    footerTag: props.value.footerTag ?? 'div',
    isHydrated: isHydrated.value,
    isWindowContainer: isWindowContainer.value,
    isRtl: isRtl.value,
    useVirtualScrolling: useVirtualScrolling.value,
    isDebug: props.value.debug === true,
    renderedItems: renderedItems.value,
    scrollDetails: scrollDetails.value,
    columnRange: columnRange.value,
    slotColumnRange: slotColumnRange.value,
    renderedWidth: renderedWidth.value,
    renderedHeight: renderedHeight.value,
    renderedVirtualWidth: renderedVirtualWidth.value,
    renderedVirtualHeight: renderedVirtualHeight.value,
    componentOffset,
    scrollbarOffset,
    containerStyle: containerStyle.value,
    wrapperStyle: wrapperStyle.value,
    loadingStyle: loadingStyle.value,
    headerStyle: headerStyle.value,
    footerStyle: footerStyle.value,
    rootAriaProps: rootAriaProps.value,
    wrapperAriaProps: wrapperAriaProps.value,
    containerRole: containerRole.value,
    wrapperRole: effectiveRole.value,
    itemRole: itemRole.value,
    cellRole: cellRole.value,
    shouldBindItemAria: shouldBindItemAria.value,
    activeIndex: keyboard.activeIndex.value,
    activeDescendant: activeDescendant.value,
    liveMessage: keyboard.liveMessage.value,
    measuredPaddingStart: measuredPaddingStart.value,
    measuredPaddingEnd: measuredPaddingEnd.value,
    isHeaderFooterInsideContainer: isHeaderFooterInsideContainer.value,
    showVirtualScrollbars: showVirtualScrollbars.value,
  });

  const getSnapshot = (): VirtualScrollListSnapshot<T> => {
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

  // --- Element setters -------------------------------------------------------

  const setHost = (element: HTMLElement | null): void => {
    const previous = hostRef.value;
    if (previous && previous !== element && liveRegion?.parentElement === previous) {
      liveRegion.remove();
      liveRegion = null;
    }
    hostRef.value = element;
    engine.updateProps(virtualScrollProps.value);
  };

  const controller: VirtualScrollListController<T> = {
    containerId,
    engine,
    mount: engine.mount,
    unmount: engine.unmount,
    updateProps: (next) => {
      if (sameProps(props.value, next)) {
        return;
      }
      props.value = next;
      engine.updateProps(virtualScrollProps.value);
    },
    subscribe: engine.subscribe,
    getSnapshot,
    setHost,
    setWrapper: (element) => {
      wrapperRef.value = element;
      engine.updateProps(virtualScrollProps.value);
    },
    setHeader: (element) => {
      headerRef.value = element;
      engine.updateProps(virtualScrollProps.value);
    },
    setFooter: (element) => {
      footerRef.value = element;
      engine.updateProps(virtualScrollProps.value);
    },
    setLoading: (element) => {
      loadingRef.value = element;
    },
    setItemRef,
    getItemStyle,
    getItemAttrs,
    getItemAriaProps,
    getCellAriaProps,
    getItemSlotProps,
    handleKeyDown: (event) => keyboard.handleKeyDown?.(event) ?? noop(),
    handlePointerDown: inertia.handlePointerDown,
    handlePointerMove: inertia.handlePointerMove,
    handlePointerUp: inertia.handlePointerUp,
    handleItemActivate: keyboard.handleItemActivate,
    setActiveIndex: keyboard.setActiveIndex,
    scrollToIndex,
    scrollToOffset,
    stopProgrammaticScroll: () => {
      stopProgrammaticScroll();
      inertia.stopInertia();
    },
    stopInertia: inertia.stopInertia,
    updateDirection,
    updateHostOffset,
    updateItemSize,
    updateItemSizes,
    refresh,
    remeasureItem,
    getItemOffset,
    getItemSize,
    getRowOffset,
    getColumnOffset,
    getRowHeight,
    getColumnWidth,
    getRowIndexAt,
    getColumnIndexAt,
  };

  return controller;
}
