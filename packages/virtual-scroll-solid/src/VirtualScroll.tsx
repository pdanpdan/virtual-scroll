import type {
  ItemSlotProps,
  RenderedItem,
  ScrollDetails,
  VirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollProps,
} from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollbarView } from '@pdanpdan/virtual-scroll-core/internal';
import type { JSX } from '@solidjs/web';

import { createRenderModel } from '@pdanpdan/virtual-scroll-core';
import { ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';
import { createEffect, createMemo, createSignal, For } from 'solid-js';

import { createVirtualScroll } from './createVirtualScroll';

/** Props accepted by the Solid render-prop component. */
export interface VirtualScrollComponentProps<T = unknown> extends VirtualScrollProps<T> {
  /** Renders one item; receives the engine slot props. */
  renderItem: (item: T | undefined, slot: ItemSlotProps<T>) => JSX.Element;
  /** Class applied to the scroll container. */
  class?: string;
  /** Class applied to the item wrapper (the sized content box). */
  wrapperClass?: string;
  /** Content rendered before the items. */
  header?: JSX.Element;
  /** Content rendered after the items. */
  footer?: JSX.Element;
  /** Content rendered instead of the items while `loading` is true. */
  loadingContent?: JSX.Element;
  /** Render the overlay scrollbars. */
  virtualScrollbar?: boolean;
  /** Called after every scroll with the current details. */
  onScroll?: (details: ScrollDetails<T>) => void;
  /** Called when the visible range changes. */
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  /** Extra extensions, fixed for the lifetime of the engine. */
  extensions?: VirtualScrollExtension<T>[];
}

function styleString(style: Record<string, string | number | undefined>): string {
  return Object.entries(style)
    .filter(([ , value ]) => value !== undefined)
    .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
    .join(';');
}

function createSlotProps<T>(
  item: RenderedItem<T>,
  engine: VirtualScrollEngine<T>,
  props: VirtualScrollProps<T>,
): ItemSlotProps<T> {
  return {
    item: item.item,
    index: item.index,
    offset: item.offset,
    columnRange: engine.columnRange.value,
    gap: props.gap ?? 0,
    columnGap: props.columnGap ?? 0,
    getItemAriaProps: () => ({
      'aria-posinset': item.index + 1,
      'aria-setsize': props.items.length,
    }),
    getColumnWidth: engine.getColumnWidth,
    getCellAriaProps: (colIndex: number) => ({
      'aria-colindex': colIndex + 1,
    }),
    isSticky: item.isSticky,
    isStickyActive: item.isStickyActive,
    isStickyActiveX: item.isStickyActiveX,
    isStickyActiveY: item.isStickyActiveY,
  };
}

function ScrollbarView({ view }: { view: () => VirtualScrollbarView; }) {
  return (
    <div
      class={view().trackClass}
      style={styleString(view().trackStyle)}
      {...view().trackAttrs}
      onMouseDown={view().onTrackMouseDown}
    >
      <div
        class={view().thumbClass}
        style={styleString(view().thumbStyle)}
        onPointerDown={view().onThumbPointerDown}
        onPointerMove={view().onThumbPointerMove}
        onPointerUp={view().onThumbPointerUp}
        onPointerCancel={view().onThumbPointerCancel}
      />
    </div>
  );
}

/**
 * Solid render-prop virtual scroller. The container, wrapper and item offsets
 * are engine-owned; `renderItem` owns the item's inner markup.
 */
export function VirtualScroll<T = unknown>(props: VirtualScrollComponentProps<T>): JSX.Element {
  ensureVirtualScrollbarStyles();

  const [ host, setHost ] = createSignal<HTMLDivElement>();

  const engineProps = (): VirtualScrollProps<T> => ({
    ...props,
    container: props.container ?? host(),
    hostRef: host(),
  });

  const vs = createVirtualScroll<T>(engineProps, props.extensions);

  const scrollbars = new VirtualScrollListScrollbars({
    direction: engineProps().direction ?? 'vertical',
    virtualScrollbar: props.virtualScrollbar,
    isWindowContainer: vs.snapshot().isWindowContainer,
    renderedWidth: vs.snapshot().renderedWidth,
    renderedHeight: vs.snapshot().renderedHeight,
    scaleX: vs.snapshot().scaleX,
    scaleY: vs.snapshot().scaleY,
    componentOffset: vs.snapshot().componentOffset,
    isRtl: vs.snapshot().isRtl,
    containerId: 'virtual-scroll',
    scrollDetails: vs.snapshot().scrollDetails,
    scrollToOffset: vs.engine.scrollToOffset,
  });
  const scrollbarState = createMemo(() => {
    const snapshot = vs.snapshot();
    scrollbars.update({
      direction: props.direction ?? 'vertical',
      virtualScrollbar: props.virtualScrollbar,
      isWindowContainer: snapshot.isWindowContainer,
      renderedWidth: snapshot.renderedWidth,
      renderedHeight: snapshot.renderedHeight,
      scaleX: snapshot.scaleX,
      scaleY: snapshot.scaleY,
      componentOffset: snapshot.componentOffset,
      isRtl: snapshot.isRtl,
      containerId: 'virtual-scroll',
      scrollDetails: snapshot.scrollDetails,
      scrollToOffset: vs.engine.scrollToOffset,
    });
    return {
      show: scrollbars.show,
      vertical: scrollbars.vertical,
      horizontal: scrollbars.horizontal,
    };
  });

  const model = createMemo(() => {
    const snapshot = vs.snapshot();
    return createRenderModel<T>({
      props: engineProps(),
      renderedItems: snapshot.renderedItems,
      renderedVirtualWidth: snapshot.renderedVirtualWidth,
      renderedVirtualHeight: snapshot.renderedVirtualHeight,
      isHydrated: snapshot.isHydrated,
      isRtl: snapshot.isRtl,
      scrollDetails: snapshot.scrollDetails,
    }, 'virtual-scroll');
  });

  // Emit the adapter-level callbacks from the snapshot stream.
  createEffect(() => vs.snapshot().scrollDetails, (details) => {
    props.onScroll?.(details);
  });

  return (
    <div
      ref={setHost}
      class={[
        props.class,
        scrollbarState().show
          ? 'virtual-scroll--hide-scrollbar'
          : '',
      ].filter(Boolean).join(' ') || undefined}
      style={styleString(model().containerStyle)}
      tabindex="0"
    >
      {scrollbarState().show && (
        <div
          aria-hidden="true"
          style="position: sticky; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; block-size: 0; z-index: 30; pointer-events: none; overflow: visible"
        >
          <div
            style={`position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: ${ vs.snapshot().scrollDetails.displayViewportSize.width }px; block-size: ${ vs.snapshot().scrollDetails.displayViewportSize.height }px; transform: translate(${ -vs.snapshot().componentOffset.x }px, ${ -vs.snapshot().componentOffset.y }px); pointer-events: none`}
          >
            {scrollbarState().vertical && <ScrollbarView view={() => scrollbarState().vertical!} />}
            {scrollbarState().horizontal && <ScrollbarView view={() => scrollbarState().horizontal!} />}
          </div>
        </div>
      )}
      {props.header}
      <div class={props.wrapperClass} style={styleString(model().wrapperStyle)} {...model().wrapperAttrs}>
        {props.loading
          ? props.loadingContent
          : (
            <For each={vs.snapshot().renderedItems}>
              {(item) => (
                <div style={model().getItemStyle(item)} {...model().getItemAttrs(item)}>
                  {props.renderItem(item.item, createSlotProps(item, vs.engine, engineProps()))}
                </div>
              )}
            </For>
          )}
      </div>
      {props.footer}
    </div>
  );
}
