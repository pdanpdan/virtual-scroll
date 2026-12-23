import type {
  ColumnRange,
  ItemSlotProps,
  LoadDetails,
  MasonryScrollDetails,
  RenderedItem,
  ScrollDetails,
  VirtualScrollComponentProps,
  VirtualScrollExtension,
  VirtualScrollMasonryComponentProps,
  VirtualScrollTableComponentProps,
} from '@pdanpdan/virtual-scroll-core';
import type {
  VirtualScrollMasonryScrollbar,
  VirtualScrollTableScrollbar,
} from '@pdanpdan/virtual-scroll-core/internal';
import type { Snippet } from 'svelte';

/** Props passed to the `item` snippet of `VirtualScroll`. */
export interface VirtualScrollItemSnippetProps<T> {
  /** The rendered entry; the data item is at `item.item`. */
  item: RenderedItem<T>;
  index: number;
  isActive: boolean;
  columnRange: ColumnRange;
  getColumnWidth: (index: number) => number;
  columnGap: number;
  slotProps: ItemSlotProps<T>;
}

/** Component props accepted by `VirtualScroll`. */
export interface VirtualScrollSvelteProps<T> {
  /** Engine props; `container`/`hostRef` default to this component's host. */
  props: VirtualScrollComponentProps<T>;
  /** Extra extensions, fixed for the lifetime of the engine. */
  extensions?: VirtualScrollExtension<T>[];
  /** Class applied to the scroll container. */
  className?: string;
  /** Content rendered before the items when no `header` snippet is provided. */
  headerContent?: unknown;
  /** Content rendered after the items when no `footer` snippet is provided. */
  footerContent?: unknown;
  /** Content rendered instead of the items while `loading` is true when no `loading` snippet is provided. */
  loadingContent?: unknown;
  /** Called after every scroll with the current details. */
  onScroll?: (details: ScrollDetails<T>) => void;
  /** Called when the visible range changes. */
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  /** Called when an item is activated from the keyboard. */
  onItemActivate?: (index: number, item: T | undefined) => void;
  /** Called when an infinite-loading threshold is crossed. */
  onLoad?: (direction: 'vertical' | 'horizontal', details: LoadDetails) => void;
  /** Renders each rendered item. */
  item?: Snippet<[VirtualScrollItemSnippetProps<T>]>;
  /** Renders the sticky header. */
  header?: Snippet<[]>;
  /** Renders the sticky footer. */
  footer?: Snippet<[]>;
  /** Renders the loading content. */
  loading?: Snippet<[]>;
}

/** Props passed to the `item` snippet of `VirtualScrollTable`. */
export interface VirtualScrollTableItemSnippetProps<T> {
  /** The data item for this row. */
  item: T;
  index: number;
  slotProps: ItemSlotProps<T>;
  isActive: boolean;
}

/** Props passed to the `scrollbar` snippet of `VirtualScrollTable`. */
export interface VirtualScrollTableScrollbarSnippetProps {
  scrollbar: VirtualScrollTableScrollbar;
}

/** Component props accepted by `VirtualScrollTable`. */
export interface VirtualScrollTableSvelteProps<T> {
  /** Table props; the component owns its semantic tags. */
  props: VirtualScrollTableComponentProps<T>;
  /** Class applied to the scroll container. */
  className?: string;
  /** Class applied to the tbody wrapper. */
  wrapperClassName?: string;
  /** Called after every scroll with the current details. */
  onScroll?: ((details: ScrollDetails<T>) => void) | undefined;
  /** Called when the visible range changes. */
  onVisibleRangeChange?: ((range: { start: number; end: number; colStart: number; colEnd: number; }) => void) | undefined;
  /** Called when an infinite-loading threshold is crossed. */
  onLoad?: ((direction: 'vertical' | 'horizontal', details: LoadDetails) => void) | undefined;
  /** Called when a row is activated from the keyboard. */
  onItemActivate?: ((index: number, item: T | undefined) => void) | undefined;
  /** Renders each table row. */
  item?: Snippet<[VirtualScrollTableItemSnippetProps<T>]>;
  /** Renders the table header. */
  header?: Snippet<[]>;
  /** Renders the table footer. */
  footer?: Snippet<[]>;
  /** Renders the loading row. */
  loading?: Snippet<[]>;
  /** Renders a custom scrollbar for the given axis. */
  scrollbar?: Snippet<[VirtualScrollTableScrollbarSnippetProps]>;
}

/** Props passed to the `item` snippet of `VirtualScrollMasonry`. */
export interface VirtualScrollMasonryCardSnippetProps<T> {
  item: T | undefined;
  index: number;
  column: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Props passed to the `scrollbar` snippet of `VirtualScrollMasonry`. */
export interface VirtualScrollMasonryScrollbarSnippetProps {
  scrollbar: VirtualScrollMasonryScrollbar;
}

/** Component props accepted by `VirtualScrollMasonry`. */
export interface VirtualScrollMasonrySvelteProps<T> {
  /** Masonry props; `hostRef` defaults to this component's host. */
  props: VirtualScrollMasonryComponentProps<T>;
  /** Class applied to the scroll container. */
  className?: string;
  /** Class applied to the card wrapper. */
  wrapperClassName?: string;
  /** Called after every scroll. */
  onScroll?: ((details: MasonryScrollDetails<T>) => void) | undefined;
  /** Renders each masonry card. */
  item?: Snippet<[VirtualScrollMasonryCardSnippetProps<T>]>;
  /** Renders a custom scrollbar. */
  scrollbar?: Snippet<[VirtualScrollMasonryScrollbarSnippetProps]>;
}

/** Component props accepted by `VirtualScrollbar`. */
export interface VirtualScrollbarSvelteProps {
  /** Scroll axis. */
  axis?: 'vertical' | 'horizontal';
  /** Total scrollable size (DU). */
  totalSize?: number;
  /** Current scroll position (DU). */
  position?: number;
  /** Viewport size (DU). */
  viewportSize?: number;
  /** Extra class for the track. */
  className?: string;
  /** Scrolls to a thumb offset (DU). */
  scrollToOffset?: ((offset: number) => void) | undefined;
  /** Id of the scroll container this scrollbar controls. */
  containerId?: string | undefined;
  /** Whether the container is in RTL mode. */
  isRtl?: boolean;
  /** Accessible label for the track. */
  ariaLabel?: string | undefined;
}
