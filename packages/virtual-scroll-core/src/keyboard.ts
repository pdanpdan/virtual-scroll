import type { MaybeRefOrGetter, Ref } from './reactivity-ambient';
import type { Point, ScrollAlignment, ScrollDetails, ScrollToOffsetOptions, VirtualScrollProps } from './types';

import { computed, ref, toValue, watch } from './reactivity-ambient';

/** Shared zero point: a missing sticky or padding value must not allocate on every key press. */
const ZERO_POINT: Point = { x: 0, y: 0 };

/** Jumps longer than this many viewports are applied without smooth scrolling. */
const INSTANT_JUMP_VIEWPORTS = 10;

/** Normalized action for one keyboard key. */
interface KeyAction {
  kind: 'activate' | 'home' | 'end' | 'page' | 'arrow';
  vertical: boolean;
  forward: boolean;
}

export interface UseVirtualScrollKeyboardOptions<T> {
  /**
   * Props of the list being navigated: a plain object, a ref or a getter. A ref
   * or getter keeps bounds (`items.length`), the axis and the column count live
   * when the surrounding configuration is itself derived - for example a
   * `computed` config built by a composable consumer.
   */
  props: MaybeRefOrGetter<VirtualScrollProps<T>>;
  virtualScrollProps: Ref<VirtualScrollProps<T>>;
  scrollDetails: Ref<ScrollDetails<T>>;
  isRtl: Ref<boolean>;
  scrollToIndex: (rowIndex?: number | null, colIndex?: number | null, options?: { align?: ScrollAlignment | 'auto'; behavior?: 'auto' | 'smooth'; }) => void;
  scrollToOffset: (x?: number | null, y?: number | null, options?: ScrollToOffsetOptions) => void;
  stopProgrammaticScroll: () => void;
  getRowHeight: (index: number) => number;
  getColumnWidth: (index: number) => number;
  getRowOffset: (index: number) => number;
  getColumnOffset: (index: number) => number;
  getItemOffset: (index: number) => number;
  getItemSize: (index: number) => number;
  getRowIndexAt: (offset: number) => number;
  getColumnIndexAt: (offset: number) => number;
  /** Height of the loading slot (when always rendered), so End can include it. */
  getLoadingSlotSize?: () => number;
  /**
   * How the keyboard interacts with the content.
   * - `'viewport'` (default): scrolls the viewport only, without tracking an
   *   active item.
   * - `'item'`: moves a roving active item (`activeIndex`), keeping it in view.
   *
   * A ref or getter is re-read on every key press, so a host can pick the mode
   * per ARIA role and react to a role change.
   * @default 'viewport'
   */
  activationMode?: MaybeRefOrGetter<'item' | 'viewport'>;
  /**
   * Called with the item index when the active item is activated: `Enter`/`Space`
   * on the container, or an explicit `handleItemActivate` call (e.g. a click in
   * the item slot). Never called in `'viewport'` activation mode.
   */
  onActivate?: (index: number) => void;
}

export function useVirtualScrollKeyboard<T>({
  props: propsInput,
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
  getLoadingSlotSize,
  activationMode = 'viewport',
  onActivate,
}: UseVirtualScrollKeyboardOptions<T>) {
  /** Props of the list, re-read on every access so a ref or getter stays live. */
  const props = computed(() => toValue(propsInput));

  /** Resolved activation mode, re-read whenever the source value changes. */
  const resolvedActivationMode = computed(() => toValue(activationMode));

  /**
   * Index of the roving active item, `-1` when no item is active.
   * @default -1
   */
  const activeIndex = ref(-1);

  // The active item is an index into the data, so a shrinking list must not
  // leave it pointing past the end (and the live region announcing it).
  watch(() => props.value.items.length, (length) => {
    if (activeIndex.value >= length) {
      activeIndex.value = length > 0
        ? length - 1
        : -1;
    }
  });

  /**
   * Polite announcement for the active item, e.g. `Item 21 of 100`; empty when
   * no item is active (or the list is shorter than the active index).
   */
  const liveMessage = computed(() => {
    const index = activeIndex.value;
    return index < 0 || index >= props.value.items.length
      ? ''
      : `Item ${ index + 1 } of ${ props.value.items.length }`;
  });

  /**
   * Sets the roving active item without scrolling it into view, so a component
   * can sync it from a click or an external selection.
   *
   * Indices are `items` indices: in grid mode the active item is the row that
   * renders item `index`. `null`, a negative or a non-finite index clears the
   * selection (`-1`); an index past the end clamps to the last item.
   *
   * @param index - The item index to activate, or `null` to clear the selection.
   */
  const setActiveIndex = (index: number | null) => {
    if (index === null || !Number.isFinite(index) || index < 0 || props.value.items.length === 0) {
      activeIndex.value = -1;
      return;
    }
    activeIndex.value = Math.min(Math.trunc(index), props.value.items.length - 1);
  };

  /**
   * Explicit snap alignment in effect, or `null` when snap is off, `true` or `'auto'`.
   *
   * `'next'` is a stepping mode, not an alignment: it is passed through as it is, the
   * way the previous inline narrowing did, and the engine decides what it means.
   */
  const getSnapAlignment = () => {
    const snap = props.value.snap;
    return snap && snap !== 'auto' && snap !== true
      ? snap as ScrollAlignment
      : null;
  };

  /** Classifies a keyboard key into the action both handlers share. */
  const classifyKey = (key: string): KeyAction | null => {
    const vertical = props.value.direction !== 'horizontal';
    switch (key) {
      case 'Enter':
      case ' ':
        return { kind: 'activate', vertical, forward: true };
      case 'Home':
        return { kind: 'home', vertical, forward: false };
      case 'End':
        return { kind: 'end', vertical, forward: true };
      case 'PageUp':
        return { kind: 'page', vertical, forward: false };
      case 'PageDown':
        return { kind: 'page', vertical, forward: true };
      case 'ArrowUp':
        return { kind: 'arrow', vertical: true, forward: false };
      case 'ArrowDown':
        return { kind: 'arrow', vertical: true, forward: true };
      case 'ArrowLeft':
        return { kind: 'arrow', vertical: false, forward: false };
      case 'ArrowRight':
        return { kind: 'arrow', vertical: false, forward: true };
      default:
        return null;
    }
  };

  /** Resolved geometry and accessors for the block or inline axis. */
  const getAxisMetrics = (isVerticalAxis: boolean) => {
    const { scrollOffset, viewportSize, currentIndex, currentEndIndex, currentColIndex, currentEndColIndex } = scrollDetails.value;
    const { items, columnCount = 0 } = props.value;
    const isColumnAxis = !isVerticalAxis && columnCount > 0;
    return {
      offset: isVerticalAxis ? scrollOffset.y : scrollOffset.x,
      viewport: isVerticalAxis ? viewportSize.height : viewportSize.width,
      current: isVerticalAxis ? currentIndex : currentColIndex,
      currentEnd: isVerticalAxis ? currentEndIndex : currentEndColIndex,
      maxIndex: (isColumnAxis ? columnCount : items.length) - 1,
      getIndexAt: isVerticalAxis ? getRowIndexAt : getColumnIndexAt,
      getOffsetAt: isVerticalAxis
        ? getRowOffset
        : isColumnAxis ? getColumnOffset : getItemOffset,
      getSizeAt: isVerticalAxis
        ? getRowHeight
        : isColumnAxis ? getColumnWidth : getItemSize,
    };
  };

  /** Index of the item at the middle of the viewport on one axis. */
  const getCenterIndex = (isVerticalAxis: boolean) => {
    const metrics = getAxisMetrics(isVerticalAxis);
    return metrics.getIndexAt(metrics.offset + metrics.viewport / 2);
  };

  /**
   * Scrolls to an index on one axis, leaving the other axis where it is.
   *
   * @param index - The index to reveal.
   * @param isVerticalAxis - `true` for the block axis, `false` for the inline axis.
   * @param options - Scroll alignment and behavior.
   * @param options.align - Alignment the index is scrolled to.
   * @param options.behavior - `'smooth'` to animate the move, `'auto'` to jump.
   */
  const scrollToAxisIndex = (
    index: number,
    isVerticalAxis: boolean,
    options: { align?: ScrollAlignment | 'auto'; behavior?: 'auto' | 'smooth'; },
  ) => (isVerticalAxis
    ? scrollToIndex(index, null, options)
    : scrollToIndex(null, index, options));

  /**
   * Scrolls an item into view with the smallest movement that reveals it,
   * leaving the position on the other axis untouched (so a multi-column list
   * keeps its current column).
   *
   * @param index - The item index to reveal.
   * @param isVerticalAxis - `true` for the block axis, `false` for the inline axis.
   */
  const scrollItemIntoView = (index: number, isVerticalAxis: boolean) => {
    scrollToIndex(isVerticalAxis ? index : null, isVerticalAxis ? null : index, { align: 'auto' });
  };

  /**
   * Moves the active item by `step` items along one axis and keeps it visible.
   *
   * With no active item yet, the first press activates the first currently
   * visible item and does not scroll.
   *
   * @param step - Signed number of items to move (`1` or `-1`).
   * @param isVerticalAxis - `true` for the block axis, `false` for the inline axis.
   */
  const moveActiveItem = (step: number, isVerticalAxis: boolean) => {
    const count = props.value.items.length;
    if (count === 0) {
      return;
    }
    if (activeIndex.value < 0) {
      setActiveIndex(isVerticalAxis ? scrollDetails.value.currentIndex : scrollDetails.value.currentColIndex);
      return;
    }
    const target = Math.max(0, Math.min(count - 1, activeIndex.value + step));
    setActiveIndex(target);
    scrollItemIntoView(target, isVerticalAxis);
  };

  /**
   * Handles a key press in `'item'` activation mode: the roving active item
   * moves (and is kept visible) instead of the viewport.
   *
   * @param event - The keyboard event.
   * @returns `true` when the key was consumed. `false` lets the viewport handler
   *   process it: unrelated keys, and `ArrowLeft`/`ArrowRight` in grid mode,
   *   where the active item is a row and the arrows pan the columns.
   */
  const handleItemKeyDown = (event: KeyboardEvent): boolean => {
    const action = classifyKey(event.key);
    if (!action || (action.kind === 'activate' && activeIndex.value < 0)) {
      return false;
    }
    const count = props.value.items.length;
    const { kind, vertical, forward } = action;

    if (kind === 'activate') {
      event.preventDefault();
      onActivate?.(activeIndex.value);
      return true;
    }

    if (kind === 'arrow') {
      // Arrows only move along the axis the list scrolls on; in grid mode the
      // horizontal arrows are left to the viewport handler (column panning).
      if (vertical === (props.value.direction === 'horizontal')) {
        return false;
      }
      event.preventDefault();
      stopProgrammaticScroll();
      moveActiveItem(
        (vertical || !isRtl.value
          ? forward
          : !forward)
          ? 1
          : -1,
        vertical,
      );
      return true;
    }

    event.preventDefault();
    stopProgrammaticScroll();
    if (count === 0) {
      return true;
    }
    let target: number;
    if (kind === 'home') {
      target = 0;
    } else if (kind === 'end') {
      target = count - 1;
    } else {
      const { currentIndex, currentEndIndex, currentColIndex, currentEndColIndex } = scrollDetails.value;
      const start = vertical ? currentIndex : currentColIndex;
      const end = vertical ? currentEndIndex : currentEndColIndex;
      const pageSize = Math.max(1, end - start + 1);
      const base = activeIndex.value < 0
        ? start
        : activeIndex.value;
      target = Math.max(0, Math.min(count - 1, base + (forward
        ? pageSize
        : -pageSize)));
    }
    setActiveIndex(target);
    scrollItemIntoView(target, vertical);
    return true;
  };

  /**
   * Activates an item explicitly (e.g. from a click handler in the item slot):
   * marks it as the active item and calls `onActivate`. The item is not scrolled
   * into view, since a pointer activation is already on screen.
   *
   * No-op in `'viewport'` activation mode, where no item is ever activated.
   *
   * @param index - The item index to activate.
   */
  const handleItemActivate = (index: number) => {
    if (resolvedActivationMode.value === 'viewport' || !Number.isFinite(index) || index < 0 || index >= props.value.items.length) {
      return;
    }
    setActiveIndex(index);
    // `onActivate` always receives the effective active index.
    onActivate?.(activeIndex.value);
  };

  /**
   * Moves the viewport by one item on one axis: forward reveals the item after the
   * current last visible one, backward the one before the first visible one.
   *
   * With `snap: 'center'` the item at the middle of the viewport moves instead, and
   * an explicit alignment towards the direction of travel moves a single item to the
   * viewport edge without measuring the reveal.
   *
   * @param isVerticalAxis - `true` for the block axis, `false` for the inline axis.
   * @param isForward - `true` when the key points at the end of the line
   *   (`ArrowDown`, `ArrowRight`, `PageDown`), `false` at the start.
   */
  const navigateAxis = (isVerticalAxis: boolean, isForward: boolean) => {
    const metrics = getAxisMetrics(isVerticalAxis);
    const snapAlignment = getSnapAlignment();

    if (snapAlignment === 'center') {
      const centerIndex = getCenterIndex(isVerticalAxis);
      const target = isForward
        ? Math.min(metrics.maxIndex, centerIndex + 1)
        : Math.max(0, centerIndex - 1);
      scrollToAxisIndex(target, isVerticalAxis, { align: 'center' });
      return;
    }

    // The inline axis follows reading order: in RTL a press towards the end of the
    // line moves the viewport towards the start of the data.
    const isForwardMove = isVerticalAxis || !isRtl.value
      ? isForward
      : !isForward;
    const align = snapAlignment ?? (isForwardMove ? 'end' : 'start');
    if (snapAlignment === (isForwardMove ? 'start' : 'end')) {
      const target = isForwardMove
        ? Math.min(metrics.maxIndex, metrics.current + 1)
        : Math.max(0, metrics.currentEnd - 1);
      scrollToAxisIndex(target, isVerticalAxis, { align });
      return;
    }

    const vProps = virtualScrollProps.value;
    const stickyStart = (vProps.stickyStart || ZERO_POINT) as Point;
    const stickyEnd = (vProps.stickyEnd || ZERO_POINT) as Point;
    const padStart = (vProps.scrollPaddingStart || ZERO_POINT) as Point;
    const padEnd = (vProps.scrollPaddingEnd || ZERO_POINT) as Point;
    const axis = isVerticalAxis ? 'y' : 'x';
    const viewportStart = metrics.offset + stickyStart[ axis ] + padStart[ axis ];
    const viewportEnd = metrics.offset + metrics.viewport - stickyEnd[ axis ] - padEnd[ axis ];

    if (isForwardMove) {
      const itemEnd = metrics.getOffsetAt(metrics.currentEnd) + metrics.getSizeAt(metrics.currentEnd);
      if (itemEnd > viewportEnd + 1) {
        scrollToAxisIndex(metrics.currentEnd, isVerticalAxis, { align });
      } else if (metrics.currentEnd < metrics.maxIndex) {
        scrollToAxisIndex(metrics.currentEnd + 1, isVerticalAxis, { align });
      }
      return;
    }

    const itemStart = metrics.getOffsetAt(metrics.current);
    if (itemStart < viewportStart - 1) {
      scrollToAxisIndex(metrics.current, isVerticalAxis, { align });
    } else if (metrics.current > 0) {
      scrollToAxisIndex(metrics.current - 1, isVerticalAxis, { align });
    }
  };

  /**
   * Index a page key moves to: a full page, keeping one item as the overlap, with
   * the alignment the snap mode asks for.
   *
   * @param isVerticalAxis - `true` for the block axis, `false` for the inline axis.
   * @param isForward - `true` for `PageDown`, `false` for `PageUp`.
   */
  const getPageTargetIndex = (isVerticalAxis: boolean, isForward: boolean) => {
    const metrics = getAxisMetrics(isVerticalAxis);
    const snapAlignment = getSnapAlignment();
    const pageSize = Math.max(1, metrics.currentEnd - metrics.current);

    if (isForward) {
      if (snapAlignment === 'center') {
        return Math.min(metrics.maxIndex, getCenterIndex(isVerticalAxis) + pageSize);
      }
      return snapAlignment === 'end'
        ? Math.min(metrics.maxIndex, metrics.currentEnd + pageSize)
        // One full page forward: the item after the current last visible one.
        : Math.min(metrics.maxIndex, metrics.currentEnd + 1);
    }

    if (snapAlignment === 'center') {
      return Math.max(0, getCenterIndex(isVerticalAxis) - pageSize);
    }
    return snapAlignment === 'start'
      ? Math.max(0, metrics.current - pageSize)
      // One full page back: the item before the current first visible one.
      : Math.max(0, metrics.current - 1);
  };

  /**
   * Handles keyboard events for navigation (Home, End, Arrows, PageUp/Down).
   *
   * @param event - The keyboard event.
   */
  const handleKeyDown = (event: KeyboardEvent) => {
    if (resolvedActivationMode.value === 'item' && handleItemKeyDown(event)) {
      return;
    }
    const action = classifyKey(event.key);
    if (!action || action.kind === 'activate') {
      return;
    }

    event.preventDefault();
    stopProgrammaticScroll();

    const { direction } = props.value;
    const { totalSize, viewportSize, scrollOffset } = scrollDetails.value;
    const { kind, vertical, forward } = action;

    if (kind === 'home' || kind === 'end') {
      const viewport = direction === 'horizontal'
        ? viewportSize.width
        : viewportSize.height;
      const distance = kind === 'home'
        ? Math.max(scrollOffset.x, scrollOffset.y)
        : Math.max(
          totalSize.width - scrollOffset.x - viewportSize.width,
          totalSize.height - scrollOffset.y - viewportSize.height,
        );
      const behavior = distance > INSTANT_JUMP_VIEWPORTS * viewport
        ? 'auto'
        : 'smooth';
      if (kind === 'home') {
        scrollToIndex(0, 0, { align: 'start', behavior });
        return;
      }
      // The loading slot is always rendered (hidden when idle): include its height
      // so the last item plus the slot fit in the viewport. The extra also extends
      // scrollToOffset's clamp, which otherwise caps at the virtual content end and
      // would hide the slot below it.
      const extra = getLoadingSlotSize
        ? getLoadingSlotSize()
        : 0;
      const endExtraX = direction === 'horizontal'
        ? extra
        : 0;
      const endExtraY = direction === 'horizontal'
        ? 0
        : extra;
      scrollToOffset(
        direction === 'vertical'
          ? null
          : totalSize.width - viewportSize.width + endExtraX,
        direction === 'horizontal'
          ? null
          : totalSize.height - viewportSize.height + endExtraY,
        {
          behavior,
          ...(endExtraX > 0
            ? { endExtraX }
            : {}),
          ...(endExtraY > 0
            ? { endExtraY }
            : {}),
        },
      );
      return;
    }

    const isPageKey = kind === 'page';
    // Arrows only navigate the axis the list actually scrolls on.
    if (!isPageKey && (vertical
      ? direction === 'horizontal'
      : direction === 'vertical')) {
      return;
    }

    if (isPageKey) {
      scrollToAxisIndex(
        getPageTargetIndex(vertical, forward),
        vertical,
        { align: getSnapAlignment() ?? (forward ? 'start' : 'end') },
      );
      return;
    }

    navigateAxis(vertical, forward);
  };

  return {
    activeIndex,
    liveMessage,
    setActiveIndex,
    handleItemActivate,
    handleKeyDown,
  };
}
