/**
 * Shared building blocks for the framework-neutral component controllers.
 *
 * Every adapter (React, Solid, Svelte, Angular) drives the same list, table and
 * masonry controllers, so observers, inertia wiring, callbacks, focus recovery,
 * scrollbar view models, snapshot caching and slot helpers live here once.
 * Nothing in this module touches the built-in `DefaultReactivity`.
 */

import type { UseVirtualScrollReturn } from './engine-core';
import type { ReactivityInstance, Ref } from './reactivity-ambient';
import type { useVirtualScrollbar } from './scrollbar';
import type { ColumnRange, ItemSlotProps, RenderedItem, ScrollAxis, ScrollDetails } from './types';

import { useVirtualScrollInertia } from './inertia';
import { useVirtualScrollObservers } from './observers';
import { watch } from './reactivity-ambient';

/** ARIA attribute bag shape shared by the controllers. */
export type AriaBag = Record<string, string | number | undefined>;

/** Scroll callback pair passed from the adapter. */
export interface ScrollCallbacks<T> {
  onScroll?: ((details: ScrollDetails<T>) => void) | undefined;
  onVisibleRangeChange?: ((range: { start: number; end: number; colStart: number; colEnd: number; }) => void) | undefined;
}

/**
 * Watches scroll details and hydration and forwards the adapter callbacks.
 */
export function setupScrollCallbacks<T>({ isHydrated, scrollDetails, callbacks }: {
  isHydrated: Ref<boolean>;
  scrollDetails: Ref<ScrollDetails<T>>;
  callbacks: ScrollCallbacks<T>;
}): void {
  watch(scrollDetails, (details, oldDetails) => {
    if (!isHydrated.value || !details) {
      return;
    }
    callbacks.onScroll?.(details);
    if (
      !oldDetails
      || !oldDetails.range
      || !oldDetails.columnRange
      || details.range.start !== oldDetails.range.start
      || details.range.end !== oldDetails.range.end
      || details.columnRange.start !== oldDetails.columnRange.start
      || details.columnRange.end !== oldDetails.columnRange.end
    ) {
      callbacks.onVisibleRangeChange?.({
        start: details.range.start,
        end: details.range.end,
        colStart: details.columnRange.start,
        colEnd: details.columnRange.end,
      });
    }
  });

  watch(isHydrated, (hydrated) => {
    if (hydrated && scrollDetails.value?.range && scrollDetails.value?.columnRange) {
      callbacks.onVisibleRangeChange?.({
        start: scrollDetails.value.range.start,
        end: scrollDetails.value.range.end,
        colStart: scrollDetails.value.columnRange.start,
        colEnd: scrollDetails.value.columnRange.end,
      });
    }
  });
}

/**
 * Wires the item/host observers and the inertia drag/wheel controllers.
 *
 * @returns The observer element registration and re-measure helpers plus the
 * inertia controller and a cleanup that removes the wheel listener.
 */
export function setupObserversAndInertia<T>({
  props,
  engine,
  hostRef,
  wrapperRef,
  headerRef,
  footerRef,
  measuredPaddingStart,
  measuredPaddingEnd,
  itemRefs,
  useVirtualScrolling,
}: {
  props: () => { direction?: 'vertical' | 'horizontal' | 'both' | undefined; };
  engine: Pick<UseVirtualScrollReturn<T>, 'scrollCorrection' | 'scrollDetails' | 'scrollToOffset' | 'stopProgrammaticScroll' | 'updateHostOffset' | 'updateItemSizes'>;
  hostRef: Ref<HTMLElement | null>;
  wrapperRef: Ref<HTMLElement | null>;
  headerRef: Ref<HTMLElement | null>;
  footerRef: Ref<HTMLElement | null>;
  measuredPaddingStart: Ref<number>;
  measuredPaddingEnd: Ref<number>;
  itemRefs: Map<number, HTMLElement>;
  useVirtualScrolling: Ref<boolean>;
}) {
  const { setItemRef, remeasureAll, remeasureItem } = useVirtualScrollObservers({
    hostRef,
    wrapperRef,
    headerRef,
    footerRef,
    measuredPaddingStart,
    measuredPaddingEnd,
    itemRefs,
    direction: props().direction ?? 'vertical',
    updateHostOffset: engine.updateHostOffset,
    updateItemSizes: engine.updateItemSizes,
  });

  const inertia = useVirtualScrollInertia<T>({
    useVirtualScrolling,
    scrollDetails: engine.scrollDetails,
    scrollToOffset: engine.scrollToOffset,
    stopProgrammaticScroll: engine.stopProgrammaticScroll,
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

  const cleanupWheel = (): void => {
    hostRef.value?.removeEventListener('wheel', inertia.handleWheel);
  };

  return {
    setItemRef,
    remeasureAll,
    remeasureItem,
    inertia,
    cleanupWheel,
  };
}

/**
 * Returns focus to the scroll container when a focused control is removed
 * together with its row.
 */
export function setupFocusRecovery<T>({
  hostRef,
  scrollDetails,
  items,
  activeIndex,
  setActiveIndex,
  tick,
}: {
  hostRef: Ref<HTMLElement | null>;
  scrollDetails: Ref<ScrollDetails<T>>;
  items: () => T[];
  activeIndex: Ref<number>;
  setActiveIndex: (index: number | null) => void;
  tick: <T = void>(callback?: () => T) => Promise<T>;
}): void {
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
    if (focusedItemIndex >= 0 && activeIndex.value >= 0) {
      setActiveIndex(focusedItemIndex);
    }
    host.focus({ preventScroll: true });
    focusedItemElement = null;
    focusedItemIndex = -1;
  };

  const handleFocusOut = () => {
    tick(restoreRemovedFocus);
  };

  watch(hostRef, (host, oldHost) => {
    oldHost?.removeEventListener('focusin', handleFocusIn);
    oldHost?.removeEventListener('focusout', handleFocusOut);
    host?.addEventListener('focusin', handleFocusIn);
    host?.addEventListener('focusout', handleFocusOut);
  }, { immediate: true });

  watch(scrollDetails, () => tick(restoreRemovedFocus));
  watch([
    () => items(),
    () => items().length,
  ], () => tick(restoreRemovedFocus));
}

/**
 * Builds the `refresh` and `remeasureItem` controller helpers.
 */
export function createRefreshHelpers({
  coreRefresh,
  updateDirection,
  remeasureAll,
  remeasureItem,
  tick,
}: {
  coreRefresh: () => void;
  updateDirection: () => void;
  remeasureAll: () => boolean;
  remeasureItem: (index: number) => boolean;
  tick: <T = void>(callback?: () => T) => Promise<T>;
}) {
  return {
    refresh: (): void => {
      coreRefresh();
      updateDirection();
      tick(() => {
        remeasureAll();
      });
    },
    remeasureItem,
  };
}

/**
 * Caches the controller snapshot until the host's version counter moves.
 */
export function createSnapshotCache<S>(reactivity: ReactivityInstance, build: () => S): () => S {
  let cachedVersion = -1;
  let cachedSnapshot: S | null = null;

  return () => {
    const version = reactivity.getVersion?.() ?? -1;
    if (version === -1) {
      return build();
    }
    if (version !== cachedVersion || !cachedSnapshot) {
      cachedVersion = version;
      cachedSnapshot = build();
    }
    return cachedSnapshot;
  };
}

/** Framework-neutral scrollbar view model. */
export interface ScrollbarModel<A extends ScrollAxis = ScrollAxis> {
  axis: A;
  trackClass: string;
  thumbClass: string;
  trackStyle: Record<string, string | number | undefined>;
  thumbStyle: Record<string, string | number | undefined>;
  trackAttrs: Record<string, string | number | undefined>;
  isDragging: boolean;
  onTrackClick: (event: MouseEvent) => void;
  onThumbPointerDown: (event: PointerEvent) => void;
  onThumbPointerMove: (event: PointerEvent) => void;
  onThumbPointerUp: (event: PointerEvent) => void;
  onThumbPointerCancel: (event: PointerEvent) => void;
}

/** Reads a scrollbar state and normalizes it into a framework-neutral model. */
export function createScrollbarModel<A extends ScrollAxis>(
  axis: A,
  state: ReturnType<typeof useVirtualScrollbar>,
): ScrollbarModel<A> {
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
 * Cell ARIA attributes shared by the list and table controllers.
 */
export function getCellAriaProps(cellRole: string | null, colIndex: number): AriaBag {
  if (!cellRole) {
    return {};
  }
  return {
    role: cellRole,
    'aria-colindex': colIndex + 1,
  };
}

/**
 * Item element attributes: id, data-index and the item ARIA model.
 */
export function getItemAttrs(
  containerId: string,
  index: number,
  ariaProps: AriaBag,
  bindAria: boolean,
): AriaBag {
  return {
    id: `${ containerId }-item-${ index }`,
    'data-index': index,
    ...(bindAria
      ? ariaProps
      : { role: 'none' as const }),
  };
}

/**
 * Item slot props shared by the list and table controllers.
 */
export function buildItemSlotProps<T>({
  item,
  slotColumnRange,
  gap,
  columnGap,
  getItemAriaProps,
  getColumnWidth,
  getCellAriaProps,
  activeIndex,
}: {
  item: RenderedItem<T>;
  slotColumnRange: ColumnRange;
  gap: number;
  columnGap: number;
  getItemAriaProps: (index: number) => AriaBag;
  getColumnWidth: (index: number) => number;
  getCellAriaProps: (colIndex: number) => AriaBag;
  activeIndex: number;
}): ItemSlotProps<T> {
  return {
    item: item.item,
    index: item.index,
    offset: item.offset,
    columnRange: slotColumnRange,
    gap,
    columnGap,
    getItemAriaProps: () => getItemAriaProps(item.index),
    getColumnWidth,
    getCellAriaProps,
    isSticky: item.isSticky,
    isStickyActive: item.isStickyActive,
    isStickyActiveX: item.isStickyActiveX,
    isStickyActiveY: item.isStickyActiveY,
    isActive: item.index === activeIndex,
  };
}
