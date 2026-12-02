export { VirtualScrollComponent } from './VirtualScroll';
export { VirtualScrollTableComponent } from './VirtualScrollTable';
export { VirtualScrollMasonryComponent } from './VirtualScrollMasonry';
export { VirtualScrollbarComponent } from './VirtualScrollbar';
export { createVirtualScrollStore, injectVirtualScroll } from './store';
export type { AngularVirtualScrollOptions, AngularVirtualScrollStore } from './store';

export {
  useCoordinateScalingExtension,
  useInfiniteLoadingExtension,
  usePrependRestorationExtension,
  useRtlExtension,
  useSnappingExtension,
  useSnapshotsExtension,
  useStickyExtension,
} from '@pdanpdan/virtual-scroll-core';
export type {
  ExtensionContext,
  InfiniteLoadingExtensionOptions,
  ItemSlotProps,
  LoadDetails,
  RenderedItem,
  ScrollDetails,
  ScrollSnapshot,
  SnapshotsExtension,
  SnapshotsExtensionOptions,
  VirtualScrollComponentProps,
  VirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollMasonryComponentProps,
  VirtualScrollMasonryProps,
  VirtualScrollProps,
  VirtualScrollSnapshot,
  VirtualScrollTableComponentProps,
} from '@pdanpdan/virtual-scroll-core';

export { calculateItemStyle, getPaddingX, getPaddingY } from '@pdanpdan/virtual-scroll-core/internal';
