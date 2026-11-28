/**
 * Framework-neutral masonry component controller.
 *
 * Wraps the shared masonry engine with the host element, optional card
 * measurement and the vertical scrollbar model. Adapters render the snapshot.
 */

import type { ReactivityInstance, Ref } from './reactivity';
import type {
  MasonryRenderedItem,
  MasonryScrollDetails,
  ScrollAlignment,
  ScrollAlignmentOptions,
  ScrollToIndexOptions,
  ScrollToIndexResult,
  VirtualScrollMasonryComponentProps,
  VirtualScrollMasonryProps,
} from './types';

import { useVirtualScrollMasonry } from './masonry';
import { computed, DefaultReactivity, onUnmounted, ref, watch, withReactivity } from './reactivity';
import { useVirtualScrollbar } from './scrollbar';
import { scrollbarOffsetToVirtual } from './utils/virtual-scroll-logic';

/** A scrollbar model the adapters can render. */
export interface VirtualScrollMasonryScrollbar {
  axis: 'vertical';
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

/** Plain-value view adapters render from. */
export interface VirtualScrollMasonrySnapshot<T = unknown> {
  containerId: string;
  renderedCards: MasonryRenderedItem<T>[];
  scrollDetails: MasonryScrollDetails<T>;
  columns: number;
  columnWidth: number;
  totalHeight: number;
  totalHeightExact: boolean;
  wrapperStyle: Record<string, string | number | undefined>;
  viewportStyle: Record<string, string | number | undefined>;
  scrollbar: VirtualScrollMasonryScrollbar | null;
  containerRole: string | undefined;
  wrapperRole: string;
  itemRole: string;
  rootAriaProps: Record<string, string | number | undefined>;
  isDebug: boolean;
  getCardStyle: (card: MasonryRenderedItem<T>) => Record<string, string>;
}

/** Inputs accepted by {@link createVirtualScrollMasonryComponent}. */
export interface CreateVirtualScrollMasonryOptions<T = unknown> {
  props: VirtualScrollMasonryComponentProps<T>;
  containerId?: string;
  reactivity?: ReactivityInstance;
  onScroll?: (details: MasonryScrollDetails<T>) => void;
}

/** Controller surface adapters call from their framework lifecycle. */
export interface VirtualScrollMasonryController<T = unknown> {
  containerId: string;
  mount: () => void;
  unmount: () => void;
  updateProps: (props: VirtualScrollMasonryComponentProps<T>) => void;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => VirtualScrollMasonrySnapshot<T>;
  setHost: (element: HTMLElement | null) => void;
  setCardRef: (element: Element | null, index: number) => void;
  scrollToIndex: (index?: number | null, options?: ScrollAlignment | ScrollAlignmentOptions | ScrollToIndexOptions) => ScrollToIndexResult;
  scrollToOffset: (offset?: number | null, options?: { behavior?: 'auto' | 'smooth'; }) => void;
  refresh: () => void;
}

let masonryId = 0;

function scrollbarModel(
  state: ReturnType<typeof useVirtualScrollbar>,
): VirtualScrollMasonryScrollbar {
  const track = state.trackProps.value as Record<string, unknown>;
  const thumb = state.thumbProps.value as Record<string, unknown>;
  return {
    axis: 'vertical',
    trackClass: Array.isArray(track.class)
      ? track.class.join(' ')
      : String(track.class ?? ''),
    thumbClass: Array.isArray(thumb.class)
      ? thumb.class.join(' ')
      : String(thumb.class ?? ''),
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
 * Creates a masonry controller with the built-in reactivity.
 */
export function createVirtualScrollMasonryComponent<T = unknown>(
  options: CreateVirtualScrollMasonryOptions<T>,
): VirtualScrollMasonryController<T> {
  const reactivity = options.reactivity ?? new DefaultReactivity();
  return withReactivity(reactivity, () => buildMasonryController(options, reactivity));
}

function buildMasonryController<T>(
  options: CreateVirtualScrollMasonryOptions<T>,
  reactivity: ReactivityInstance,
): VirtualScrollMasonryController<T> {
  const props = ref(options.props) as Ref<VirtualScrollMasonryComponentProps<T>>;
  const containerId = options.containerId ?? `vs-masonry-${ ++masonryId }`;
  const hostRef = ref<HTMLElement | null>(null);

  const engineProps = computed<VirtualScrollMasonryProps<T>>(() => ({
    items: props.value.items,
    itemHeight: props.value.itemHeight,
    targetColumnWidth: props.value.targetColumnWidth,
    minColumns: props.value.minColumns,
    maxColumns: props.value.maxColumns,
    gap: props.value.gap,
    segmentSize: props.value.segmentSize,
    measuredHeights: props.value.measuredHeights === true,
    ssrWidth: props.value.ssrWidth,
    ssrCount: props.value.ssrCount,
    hostRef: hostRef.value,
  }));

  const masonry = useVirtualScrollMasonry<T>(engineProps);
  const {
    renderedCards,
    scrollDetails,
    columns,
    columnWidth,
    totalHeight,
    totalHeightExact,
    scrollToIndex,
    scrollToOffset,
    refresh,
    applyMeasurements,
    internalState,
  } = masonry;

  const containerRole = computed(() => (props.value.ariaLabel || props.value.ariaLabelledby)
    ? 'region'
    : undefined);

  const rootAriaProps = computed(() => ({
    'aria-label': props.value.ariaLabel,
    'aria-labelledby': props.value.ariaLabelledby,
  }));

  const wrapperRole = computed(() => props.value.role ?? 'list');

  const itemRole = computed(() => {
    if (props.value.itemRole) {
      return props.value.itemRole;
    }
    if (wrapperRole.value === 'grid') {
      return 'row';
    }
    if (wrapperRole.value === 'tree') {
      return 'treeitem';
    }
    if (wrapperRole.value === 'listbox') {
      return 'option';
    }
    if (wrapperRole.value === 'menu') {
      return 'menuitem';
    }
    return 'listitem';
  });

  const wrapperStyle = computed(() => ({
    inlineSize: '100%',
    blockSize: `${ totalHeight.value }px`,
  }));

  const viewportStyle = computed(() => ({
    inlineSize: `${ internalState.viewportWidth.value }px`,
    blockSize: `${ internalState.viewportHeight.value }px`,
  }));

  const getCardStyle = (card: MasonryRenderedItem<T>): Record<string, string> => {
    const style: Record<string, string> = {
      width: `${ card.width }px`,
      transform: `translate(${ card.x }px, ${ card.y }px)`,
    };
    style[ props.value.measuredHeights === true
      ? 'minHeight'
      : 'height' ] = `${ card.height }px`;
    return style;
  };

  const handleScrollbarScrollToOffset = (offset: number): void => {
    const virtualOffset = scrollbarOffsetToVirtual(offset, totalHeight.value, internalState.viewportHeight.value, 0, 1);
    scrollToOffset(virtualOffset ?? Number.POSITIVE_INFINITY);
  };

  const scrollbarState = useVirtualScrollbar(computed(() => ({
    axis: 'vertical' as const,
    totalSize: totalHeight.value,
    position: internalState.scrollY.value,
    viewportSize: internalState.viewportHeight.value,
    scrollToOffset: handleScrollbarScrollToOffset,
    containerId,
    ariaLabel: 'Vertical scroll',
  })));

  const scrollbar = computed(() => {
    if (props.value.virtualScrollbar !== true || totalHeight.value <= internalState.viewportHeight.value) {
      return null;
    }
    return scrollbarModel(scrollbarState);
  });

  watch(scrollDetails, (details) => {
    options.onScroll?.(details);
  });

  // --- Measured heights ------------------------------------------------------

  let measureObserver: ResizeObserver | null = null;
  const measuredElements = new Map<number, Element>();

  const ensureMeasureObserver = (): ResizeObserver | null => {
    if (typeof window === 'undefined') {
      return null;
    }
    if (!measureObserver) {
      measureObserver = new ResizeObserver((entries) => {
        const updates: Array<{ index: number; height: number; }> = [];
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          const index = Number(target.dataset.index);
          if (!Number.isInteger(index) || index < 0) {
            continue;
          }
          let blockSize = entry.contentRect.height;
          if (entry.borderBoxSize && entry.borderBoxSize.length > 0) {
            blockSize = entry.borderBoxSize[ 0 ]!.blockSize;
          } else {
            blockSize = target.offsetHeight;
          }
          if (Number.isFinite(blockSize)) {
            updates.push({ index, height: blockSize });
          }
        }
        if (updates.length > 0) {
          applyMeasurements(updates);
        }
      });
    }
    return measureObserver;
  };

  const setCardRef = (element: Element | null, index: number): void => {
    if (props.value.measuredHeights !== true) {
      return;
    }
    const observer = ensureMeasureObserver();
    if (!observer) {
      return;
    }
    const previous = measuredElements.get(index);
    if (element) {
      if (previous !== element) {
        observer.observe(element);
        measuredElements.set(index, element);
      }
    } else if (previous) {
      observer.unobserve(previous);
      measuredElements.delete(index);
    }
  };

  onUnmounted(() => {
    measureObserver?.disconnect();
    measureObserver = null;
    measuredElements.clear();
  });

  let cachedVersion = -1;
  let cachedSnapshot: VirtualScrollMasonrySnapshot<T> | null = null;

  const createSnapshot = (): VirtualScrollMasonrySnapshot<T> => ({
    containerId,
    renderedCards: renderedCards.value,
    scrollDetails: scrollDetails.value,
    columns: columns.value,
    columnWidth: columnWidth.value,
    totalHeight: totalHeight.value,
    totalHeightExact: totalHeightExact.value,
    wrapperStyle: wrapperStyle.value,
    viewportStyle: viewportStyle.value,
    scrollbar: scrollbar.value,
    containerRole: containerRole.value,
    wrapperRole: wrapperRole.value,
    itemRole: itemRole.value,
    rootAriaProps: rootAriaProps.value,
    isDebug: props.value.debug === true,
    getCardStyle,
  });

  const getSnapshot = (): VirtualScrollMasonrySnapshot<T> => {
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

  return {
    containerId,
    mount: () => reactivity.mount?.(),
    unmount: () => reactivity.unmount?.(),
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
    setHost: (element) => {
      hostRef.value = element;
    },
    setCardRef,
    scrollToIndex,
    scrollToOffset,
    refresh,
  };
}
