/* global ScrollToOptions */
import type { ComputedRef, ReactivityInstance, Ref } from './reactivity-ambient';

import { computed, onMounted, onUnmounted, ref, shallowRef, watch, withReactivity } from './reactivity-ambient';
import { FenwickTree } from './utils/fenwick-tree';
import { isWindow, scrollTo } from './utils/scroll';

/* ----------------------------------- Types ---------------------------------- */

export interface VirtualListProps<T = unknown> {
  items: T[];
  itemSize?: number | ((item: T, index: number) => number) | null;
  defaultItemSize?: number;
  direction?: 'vertical' | 'horizontal';
  bufferBefore?: number;
  bufferAfter?: number;
  gap?: number;
  paddingStart?: number;
  paddingEnd?: number;
  container?: HTMLElement | Window | null;
  hostRef?: HTMLElement | null;
}

export interface VirtualListItem<T = unknown> {
  index: number;
  item: T;
  offset: number;
  size: number;
}

export interface VirtualListRange {
  start: number;
  end: number;
}

export interface VirtualListScrollOptions {
  align?: 'start' | 'center' | 'end' | 'auto';
  behavior?: 'auto' | 'smooth';
}

export interface VirtualListReturn<T = unknown> {
  renderedItems: ComputedRef<VirtualListItem<T>[]>;
  totalSize: ComputedRef<number>;
  scrollOffset: Ref<number>;
  viewportSize: Ref<number>;
  range: ComputedRef<VirtualListRange>;
  isScrolling: Ref<boolean>;
  scrollToIndex: (index: number, options?: VirtualListScrollOptions) => void;
  scrollToOffset: (offset: number, options?: { behavior?: 'auto' | 'smooth'; }) => void;
  updateItemSize: (index: number, size: number) => void;
  observeElement: (el: Element | null, index: number) => void;
  refresh: () => void;
  updateProps: (next: VirtualListProps<T>) => void;
}

export interface VirtualListSnapshot<T = unknown> {
  renderedItems: VirtualListItem<T>[];
  totalSize: number;
  scrollOffset: number;
  viewportSize: number;
  range: VirtualListRange;
  isScrolling: boolean;
}

export interface VirtualListEngine<T = unknown> extends VirtualListReturn<T> {
  getSnapshot: () => VirtualListSnapshot<T>;
  subscribe: (listener: () => void) => () => void;
  mount: () => void;
  unmount: () => void;
}

interface DynamicLayout {
  tree: FenwickTree;
  sizes: Float64Array;
  measured: Uint8Array;
  gap: number;
}

const DEFAULT_ITEM_SIZE = 50;
const SCROLL_IDLE_DELAY = 150;

/* --------------------------------- Engine ----------------------------------- */

/**
 * Minimal single-axis virtual list engine.
 *
 * Fixed numeric item sizes use an O(1) arithmetic fast path without a Fenwick
 * tree; dynamic sizes keep one `FenwickTree` and a measured bitmap. Import it
 * from `@pdanpdan/virtual-scroll-core/list-engine` when only a vertical or
 * horizontal list is needed, keeping the full engine and its optional features
 * out of the bundle.
 */
export function createListEngine<T = unknown>(
  initialProps: VirtualListProps<T>,
  reactivity: ReactivityInstance,
): VirtualListReturn<T> {
  return withReactivity(reactivity, () => buildListEngine(initialProps));
}

function buildListEngine<T>(initialProps: VirtualListProps<T>): VirtualListReturn<T> {
  const props = ref(initialProps) as Ref<VirtualListProps<T>>;
  const scrollOffset = ref(0);
  const viewportSize = ref(0);
  const isScrolling = ref(false);

  const fixedSize = computed(() => {
    const size = props.value.itemSize;
    return typeof size === 'number' && size > 0
      ? size
      : 0;
  });

  const dynamicLayout = shallowRef<DynamicLayout | undefined>(undefined);

  watch(
    () => {
      if (fixedSize.value > 0) {
        return undefined;
      }
      const value = props.value;
      return [
        value.items,
        value.items.length,
        value.itemSize,
        value.defaultItemSize,
        value.gap,
      ] as const;
    },
    (deps) => {
      if (!deps) {
        dynamicLayout.value = undefined;
        return;
      }
      const [ items, , itemSize, defaultItemSize, gap ] = deps;
      const fallback = defaultItemSize ?? DEFAULT_ITEM_SIZE;
      const gapSize = gap ?? 0;
      const sizeOf = typeof itemSize === 'function'
        ? itemSize
        : undefined;
      const tree = new FenwickTree(items.length);
      const sizes = new Float64Array(items.length);
      const measured = new Uint8Array(items.length);
      for (let index = 0; index < items.length; index++) {
        const size = sizeOf
          ? sizeOf(items[ index ] as T, index)
          : fallback;
        sizes[ index ] = size;
        tree.set(index, size + gapSize);
      }
      tree.rebuild();
      dynamicLayout.value = { tree, sizes, measured, gap: gapSize };
    },
    { flush: 'sync', immediate: true },
  );

  const totalSize = computed(() => {
    const value = props.value;
    const paddingStart = value.paddingStart ?? 0;
    const paddingEnd = value.paddingEnd ?? 0;
    const count = value.items.length;
    if (fixedSize.value > 0) {
      const gap = value.gap ?? 0;
      const stride = fixedSize.value + gap;
      return paddingStart + paddingEnd + (count > 0
        ? count * stride - gap
        : 0);
    }
    const layout = dynamicLayout.value!;
    return paddingStart + paddingEnd + (count > 0
      ? layout.tree.query(count) - layout.gap
      : 0);
  });

  const range = computed<VirtualListRange>(() => {
    const value = props.value;
    const count = value.items.length;
    if (count === 0) {
      return { start: 0, end: 0 };
    }
    const paddingStart = value.paddingStart ?? 0;
    const bufferBefore = value.bufferBefore ?? 0;
    const bufferAfter = value.bufferAfter ?? 0;
    const top = scrollOffset.value;
    const bottom = top + viewportSize.value;
    let visibleStart: number;
    let visibleEnd: number;
    if (fixedSize.value > 0) {
      const stride = fixedSize.value + (value.gap ?? 0);
      const start = Math.floor(Math.max(0, top - paddingStart) / stride);
      const end = Math.ceil(Math.max(0, bottom - paddingStart) / stride);
      visibleStart = Math.min(count - 1, start);
      visibleEnd = Math.max(visibleStart + 1, Math.min(count, end));
    } else {
      const layout = dynamicLayout.value!;
      const localTop = Math.max(0, top - paddingStart);
      const localBottom = Math.max(0, bottom - paddingStart);
      visibleStart = Math.min(count - 1, layout.tree.findLowerBound(localTop));
      let endIndex = layout.tree.findLowerBound(localBottom);
      if (endIndex < count && layout.tree.query(endIndex) < localBottom) {
        endIndex++;
      }
      visibleEnd = Math.max(visibleStart + 1, Math.min(count, endIndex));
    }
    return {
      start: Math.max(0, visibleStart - bufferBefore),
      end: Math.min(count, visibleEnd + bufferAfter),
    };
  });

  const renderedItems = computed<VirtualListItem<T>[]>(() => {
    const value = props.value;
    const { start, end } = range.value;
    const paddingStart = value.paddingStart ?? 0;
    const result: VirtualListItem<T>[] = [];
    if (fixedSize.value > 0) {
      const size = fixedSize.value;
      const stride = size + (value.gap ?? 0);
      for (let index = start; index < end; index++) {
        result.push({
          index,
          item: value.items[ index ] as T,
          offset: paddingStart + index * stride,
          size,
        });
      }
      return result;
    }
    const layout = dynamicLayout.value!;
    for (let index = start; index < end; index++) {
      result.push({
        index,
        item: value.items[ index ] as T,
        offset: paddingStart + layout.tree.query(index),
        size: layout.sizes[ index ] as number,
      });
    }
    return result;
  });

  const containerTarget = (): HTMLElement | Window | null => props.value.container
    ?? props.value.hostRef
    ?? (typeof window !== 'undefined'
      ? window
      : null);

  const measureViewport = () => {
    const target = containerTarget();
    if (!target) {
      viewportSize.value = 0;
      return;
    }
    const horizontal = props.value.direction === 'horizontal';
    if (isWindow(target)) {
      scrollOffset.value = horizontal
        ? window.scrollX
        : window.scrollY;
      viewportSize.value = horizontal
        ? window.innerWidth
        : window.innerHeight;
    } else {
      scrollOffset.value = horizontal
        ? target.scrollLeft
        : target.scrollTop;
      viewportSize.value = horizontal
        ? target.clientWidth
        : target.clientHeight;
    }
  };

  const scrollToOffset = (offset: number, options?: { behavior?: 'auto' | 'smooth'; }) => {
    const max = Math.max(0, totalSize.value - viewportSize.value);
    const next = Math.max(0, Math.min(offset, max));
    scrollOffset.value = next;
    const target = containerTarget();
    if (!target) {
      return;
    }
    const scrollOptions: ScrollToOptions = {
      behavior: options?.behavior ?? 'auto',
    };
    if (props.value.direction === 'horizontal') {
      scrollOptions.left = next;
    } else {
      scrollOptions.top = next;
    }
    scrollTo(target, scrollOptions);
  };

  const scrollToIndex = (index: number, options?: VirtualListScrollOptions) => {
    const value = props.value;
    const count = value.items.length;
    if (count === 0) {
      return;
    }
    const targetIndex = Math.max(0, Math.min(count - 1, index));
    const paddingStart = value.paddingStart ?? 0;
    let offset: number;
    let size: number;
    if (fixedSize.value > 0) {
      size = fixedSize.value;
      offset = paddingStart + targetIndex * (size + (value.gap ?? 0));
    } else {
      const layout = dynamicLayout.value!;
      size = layout.sizes[ targetIndex ] as number;
      offset = paddingStart + layout.tree.query(targetIndex);
    }
    const viewport = viewportSize.value;
    const current = scrollOffset.value;
    const align = options?.align ?? 'auto';
    let target: number;
    if (align === 'center') {
      target = offset - (viewport - size) / 2;
    } else if (align === 'end') {
      target = offset + size - viewport;
    } else if (align === 'auto') {
      target = offset < current
        ? offset
        : (offset + size > current + viewport
          ? offset + size - viewport
          : current);
    } else {
      target = offset;
    }
    const behavior = options?.behavior;
    scrollToOffset(target, behavior
      ? { behavior }
      : undefined);
  };

  const updateItemSize = (index: number, size: number) => {
    const value = props.value;
    if (index < 0 || index >= value.items.length || size <= 0 || fixedSize.value > 0) {
      return;
    }
    const layout = dynamicLayout.value!;
    const previous = layout.sizes[ index ] as number;
    if (previous === size) {
      return;
    }
    const start = range.value.start;
    layout.sizes[ index ] = size;
    layout.measured[ index ] = 1;
    layout.tree.update(index, size - previous);
    dynamicLayout.value = { ...layout };
    if (index < start) {
      scrollToOffset(scrollOffset.value + (size - previous), { behavior: 'auto' });
    }
  };

  let elementObserver: ResizeObserver | undefined;
  const elementIndexes = new WeakMap<Element, number>();
  const observedElements = new Map<number, Element>();

  const resizeSize = (entry: ResizeObserverEntry): number => {
    const horizontal = props.value.direction === 'horizontal';
    const box = entry.borderBoxSize?.[ 0 ];
    if (box) {
      return horizontal
        ? box.inlineSize
        : box.blockSize;
    }
    const target = entry.target as HTMLElement;
    return horizontal
      ? target.offsetWidth
      : target.offsetHeight;
  };

  const observeElement = (el: Element | null, index: number) => {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    if (el === null) {
      const previous = observedElements.get(index);
      if (previous) {
        elementObserver!.unobserve(previous);
        observedElements.delete(index);
        elementIndexes.delete(previous);
      }
      return;
    }
    if (!elementObserver) {
      elementObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const itemIndex = elementIndexes.get(entry.target);
          if (itemIndex !== undefined) {
            updateItemSize(itemIndex, resizeSize(entry));
          }
        }
      });
    }
    const previous = observedElements.get(index);
    if (previous === el) {
      return;
    }
    if (previous) {
      elementObserver.unobserve(previous);
      elementIndexes.delete(previous);
    }
    observedElements.set(index, el);
    elementIndexes.set(el, index);
    elementObserver.observe(el);
  };

  const refresh = () => {
    measureViewport();
  };

  const updateProps = (next: VirtualListProps<T>) => {
    props.value = next;
  };

  let mounted = false;
  let detachDom: (() => void) | undefined;
  let scrollTimer: ReturnType<typeof setTimeout> | undefined;

  const attachDom = (): (() => void) => {
    const target = containerTarget();
    if (!target) {
      return () => {};
    }
    const win = isWindow(target);
    const scrollTarget: EventTarget = win
      ? window
      : target;
    const handleScroll = () => {
      measureViewport();
      isScrolling.value = true;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling.value = false;
      }, SCROLL_IDLE_DELAY);
    };
    const handleResize = () => {
      measureViewport();
    };
    scrollTarget.addEventListener('scroll', handleScroll, { passive: true });
    let observer: ResizeObserver | undefined;
    if (win) {
      window.addEventListener('resize', handleResize);
    } else if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(target as HTMLElement);
    }
    measureViewport();
    return () => {
      scrollTarget.removeEventListener('scroll', handleScroll);
      if (win) {
        window.removeEventListener('resize', handleResize);
      } else {
        observer?.disconnect();
      }
    };
  };

  const stopContainerWatch = watch(containerTarget, () => {
    if (!mounted) {
      return;
    }
    detachDom?.();
    detachDom = attachDom();
  });

  onMounted(() => {
    mounted = true;
    detachDom = attachDom();
  });

  onUnmounted(() => {
    mounted = false;
    stopContainerWatch();
    detachDom?.();
    detachDom = undefined;
    clearTimeout(scrollTimer);
    elementObserver?.disconnect();
    elementObserver = undefined;
  });

  return {
    renderedItems,
    totalSize,
    scrollOffset,
    viewportSize,
    range,
    isScrolling,
    scrollToIndex,
    scrollToOffset,
    updateItemSize,
    observeElement,
    refresh,
    updateProps,
  };
}
