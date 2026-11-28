/**
 * @pdanpdan/virtual-scroll-core
 *
 * Framework-independent virtual scrolling engine. Framework packages wrap this
 * surface; application code normally imports the adapter for its framework.
 *
 * The engine is headless: it owns the scroll state, measurement and render
 * window, while the adapter renders the container, wrapper and items and feeds
 * measured element sizes back through `updateItemSizes`.
 */

/* ----------------------------------- Engine ---------------------------------- */

export { createVirtualScroll } from './engine';
export type {
  CreateVirtualScrollOptions,
  UseVirtualScrollReturn,
  VirtualScrollEngine,
  VirtualScrollSnapshot,
} from './engine';

/* --------------------------------- Rendering --------------------------------- */

export { createRenderModel } from './render';
export type { VirtualScrollRenderInput, VirtualScrollRenderModel } from './render';

/* -------------------------------- Reactivity --------------------------------- */

export {
  computed,
  DefaultReactivity,
  getCurrentInstance,
  getReactivity,
  isRef,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  shallowRef,
  toValue,
  unref,
  watch,
  watchEffect,
  withReactivity,
} from './reactivity';
export type {
  ComputedRef,
  MaybeRef,
  MaybeRefOrGetter,
  ReactivityInstance,
  Ref,
  UnwrapNestedRefs,
  WatchFlush,
  WatchOptions,
  WatchSource,
} from './reactivity';

/* --------------------------------- Extensions -------------------------------- */

export {
  useCoordinateScalingExtension,
  useInfiniteLoadingExtension,
  usePrependRestorationExtension,
  useRtlExtension,
  useSnappingExtension,
  useSnapshotsExtension,
  useStickyExtension,
} from './extensions/all';
export type {
  InfiniteLoadingExtensionOptions,
  LoadDetails,
  ScrollSnapshot,
  SnapshotsExtension,
  SnapshotsExtensionOptions,
} from './extensions/all';
export type { ExtensionContext, VirtualScrollExtension } from './extensions/index';

/* ------------------------------- Types & constants --------------------------- */

export { BROWSER_MAX_SIZE } from './utils/scroll';
export { FenwickTree } from './utils/fenwick-tree';
export {
  DEFAULT_BUFFER,
  DEFAULT_COLUMN_WIDTH,
  DEFAULT_ITEM_SIZE,
  DEFAULT_LOAD_DISTANCE,
  DEFAULT_MASONRY_GAP,
  DEFAULT_MASONRY_MAX_COLUMNS,
  DEFAULT_MASONRY_MIN_COLUMNS,
  DEFAULT_MASONRY_SEGMENT_SIZE,
  DEFAULT_MASONRY_TARGET_COLUMN_WIDTH,
  EMPTY_SCROLL_DETAILS,
} from './types';
export type {
  ColumnRange,
  GetItemAriaProps,
  ItemSlotProps,
  MasonryRenderedItem,
  MasonryScrollDetails,
  PaddingValue,
  Point,
  RenderedItem,
  ScrollAlignment,
  ScrollAlignmentOptions,
  ScrollAxis,
  ScrollbarSlotProps,
  ScrollDetails,
  ScrollDirection,
  ScrollToIndexOptions,
  ScrollToIndexResult,
  ScrollToOffsetOptions,
  Size,
  SnapMode,
  SSRRange,
  VirtualScrollbarProps,
  VirtualScrollBaseProps,
  VirtualScrollComponentProps,
  VirtualScrollInstance,
  VirtualScrollMasonryComponentProps,
  VirtualScrollMasonryInstance,
  VirtualScrollMasonryProps,
  VirtualScrollProps,
  VirtualScrollTableComponentProps,
  VirtualScrollTableInstance,
} from './types';
