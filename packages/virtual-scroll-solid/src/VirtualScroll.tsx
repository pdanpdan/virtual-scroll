import type {
  ItemSlotProps,
  LoadDetails,
  RenderedItem,
  ScrollDetails,
  VirtualScrollExtension,
  VirtualScrollComponentProps as VirtualScrollListProps,
} from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollbarView } from '@pdanpdan/virtual-scroll-core/internal';
import type { JSX } from '@solidjs/web';

import { createListController, ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';
import { Dynamic } from '@solidjs/web';
import { createEffect, createMemo, createSignal, For, onSettled } from 'solid-js';

import { createSolidReactivity } from './reactivity';

/** Props accepted by the Solid render-prop component. */
export interface VirtualScrollComponentProps<T = unknown> extends VirtualScrollListProps<T> {
  /** Renders one item; receives the engine slot props. */
  renderItem: (item: T | undefined, slot: ItemSlotProps<T>) => JSX.Element;
  /** Class applied to the scroll container. */
  class?: string;
  /** Inline style merged over the engine's container style. */
  style?: JSX.CSSProperties;
  /** Class applied to the item wrapper (the sized content box). */
  wrapperClass?: string;
  /** Content rendered before the items. */
  header?: JSX.Element;
  /** Content rendered after the items. */
  footer?: JSX.Element;
  /** Content rendered in the loading slot. */
  loadingContent?: JSX.Element;
  /** Called after every scroll with the current details. */
  onScroll?: (details: ScrollDetails<T>) => void;
  /** Called when the visible range changes. */
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  /** Called when an infinite-loading threshold is crossed. */
  onLoad?: (direction: 'vertical' | 'horizontal', details: LoadDetails) => void;
  /** Called when an item is activated from the keyboard. */
  onItemActivate?: (index: number, item: T | undefined) => void;
  /** Extra extensions, fixed for the lifetime of the controller. */
  extensions?: VirtualScrollExtension<T>[];
}

/** Props consumed by the adapter itself, never forwarded to the controller. */
const ADAPTER_PROPS = [
  'renderItem',
  'class',
  'style',
  'wrapperClass',
  'header',
  'footer',
  'loadingContent',
  'onScroll',
  'onVisibleRangeChange',
  'onLoad',
  'onItemActivate',
  'extensions',
];

function styleString(style: Record<string, string | number | undefined>): string {
  return Object.entries(style)
    .filter(([ , value ]) => value !== undefined)
    .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
    .join(';');
}

function ScrollbarView(props: { view: () => VirtualScrollbarView; }) {
  return (
    <div
      class={props.view().trackClass}
      style={styleString(props.view().trackStyle)}
      {...props.view().trackAttrs}
      onMouseDown={(event: MouseEvent) => props.view().onTrackMouseDown(event)}
    >
      <div
        class={props.view().thumbClass}
        style={styleString(props.view().thumbStyle)}
        onPointerDown={(event: PointerEvent) => props.view().onThumbPointerDown(event)}
        onPointerMove={(event: PointerEvent) => props.view().onThumbPointerMove(event)}
        onPointerUp={(event: PointerEvent) => props.view().onThumbPointerUp(event)}
        onPointerCancel={(event: PointerEvent) => props.view().onThumbPointerCancel(event)}
      />
    </div>
  );
}

/**
 * Solid render-prop virtual scroller.
 *
 * The component is headless: the shared controller owns the scroll container,
 * wrapper and item offsets, while `renderItem` owns the item's inner markup.
 */
export function VirtualScroll<T = unknown>(props: VirtualScrollComponentProps<T>): JSX.Element {
  ensureVirtualScrollbarStyles();

  const engineProps = (): VirtualScrollListProps<T> => {
    const next = { ...props } as Record<string, unknown>;
    for (const key of ADAPTER_PROPS) {
      delete next[ key ];
    }
    return next as unknown as VirtualScrollListProps<T>;
  };

  const controller = createListController<T>({
    props: engineProps(),
    ...(props.extensions
      ? { extensions: props.extensions }
      : {}),
    onScroll: (details) => props.onScroll?.(details),
    onVisibleRangeChange: (range) => props.onVisibleRangeChange?.(range),
    onLoad: (direction, details) => props.onLoad?.(direction, details),
    onItemActivate: (index, item) => props.onItemActivate?.(index, item),
  }, createSolidReactivity());

  const [ snapshot, setSnapshot ] = createSignal(controller.getSnapshot(), { equals: false });

  createEffect(() => engineProps(), (next) => controller.updateProps(next));

  onSettled(() => {
    const unsubscribe = controller.subscribe(() => setSnapshot(controller.getSnapshot()));
    controller.mount();
    return () => {
      unsubscribe();
      controller.unmount();
    };
  });

  const initial = controller.getSnapshot();
  const reactor = createSolidReactivity();
  const scrollbars = new VirtualScrollListScrollbars({
    direction: props.direction ?? 'vertical',
    virtualScrollbar: props.virtualScrollbar,
    isWindowContainer: initial.isWindowContainer,
    renderedWidth: initial.renderedWidth,
    renderedHeight: initial.renderedHeight,
    scaleX: controller.engine.scaleX.value,
    scaleY: controller.engine.scaleY.value,
    componentOffset: initial.componentOffset,
    isRtl: initial.isRtl,
    containerId: controller.containerId,
    scrollDetails: initial.scrollDetails,
    scrollToOffset: controller.scrollToOffset,
  }, reactor);
  const scrollbarState = createMemo(() => {
    const state = snapshot();
    scrollbars.update({
      direction: props.direction ?? 'vertical',
      virtualScrollbar: props.virtualScrollbar,
      isWindowContainer: state.isWindowContainer,
      renderedWidth: state.renderedWidth,
      renderedHeight: state.renderedHeight,
      scaleX: controller.engine.scaleX.value,
      scaleY: controller.engine.scaleY.value,
      componentOffset: state.componentOffset,
      isRtl: state.isRtl,
      containerId: controller.containerId,
      scrollDetails: state.scrollDetails,
      scrollToOffset: controller.scrollToOffset,
    });
    return {
      show: scrollbars.show,
      vertical: scrollbars.vertical,
      horizontal: scrollbars.horizontal,
    };
  });

  const hostStyle = createMemo(() => styleString({
    ...snapshot().containerStyle,
    ...(props.style as Record<string, string | number | undefined> | undefined ?? {}),
  }));

  const itemStyle = (item: RenderedItem<T>): string => {
    // Reading the snapshot ties the item style to every controller change
    // (active item, hydration, sticky state), not just the rendered window.
    snapshot();
    return styleString(controller.getItemStyle(item));
  };

  const itemAttrs = (item: RenderedItem<T>): Record<string, string | number | undefined> => {
    snapshot();
    return controller.getItemAttrs(item.index);
  };

  const itemContent = (item: RenderedItem<T>): JSX.Element => {
    snapshot();
    return props.renderItem(item.item, controller.getItemSlotProps(item));
  };

  return (
    <Dynamic
      component={snapshot().containerTag}
      ref={(node: HTMLElement) => controller.setHost(node)}
      id={controller.containerId}
      class={[
        props.class,
        scrollbarState().show
          ? 'virtual-scroll--hide-scrollbar'
          : '',
      ].filter(Boolean).join(' ') || undefined}
      style={hostStyle()}
      tabindex="0"
      role={snapshot().containerRole}
      {...snapshot().rootAriaProps}
      onKeyDown={(event: KeyboardEvent) => controller.handleKeyDown(event)}
      onPointerDown={(event: PointerEvent) => controller.handlePointerDown(event)}
      onPointerMove={(event: PointerEvent) => controller.handlePointerMove(event)}
      onPointerUp={(event: PointerEvent) => controller.handlePointerUp(event)}
      onPointerCancel={(event: PointerEvent) => controller.handlePointerUp(event)}
    >
      {scrollbarState().show && (
        <div
          aria-hidden="true"
          style="position: sticky; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; block-size: 0; z-index: 30; pointer-events: none; overflow: visible"
        >
          <div
            style={`position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: ${ snapshot().scrollDetails.displayViewportSize.width }px; block-size: ${ snapshot().scrollDetails.displayViewportSize.height }px; transform: translate(${ -snapshot().componentOffset.x }px, ${ -snapshot().componentOffset.y }px); pointer-events: none`}
          >
            {scrollbarState().vertical && <ScrollbarView view={() => scrollbarState().vertical!} />}
            {scrollbarState().horizontal && <ScrollbarView view={() => scrollbarState().horizontal!} />}
          </div>
        </div>
      )}
      {props.header !== undefined && (
        <Dynamic
          component={snapshot().headerTag}
          ref={(node: HTMLElement) => controller.setHeader(node)}
          style={styleString(snapshot().headerStyle)}
        >
          {props.header}
        </Dynamic>
      )}
      <Dynamic
        component={snapshot().wrapperTag}
        ref={(node: HTMLElement) => controller.setWrapper(node)}
        class={props.wrapperClass}
        style={styleString(snapshot().wrapperStyle)}
        role={snapshot().wrapperRole}
        {...snapshot().wrapperAriaProps}
      >
        <For each={snapshot().renderedItems}>
          {(item) => (
            <Dynamic
              component={snapshot().itemTag}
              ref={(node: HTMLElement) => controller.setItemRef(node, item.index)}
              style={itemStyle(item)}
              {...itemAttrs(item)}
            >
              {itemContent(item)}
            </Dynamic>
          )}
        </For>
      </Dynamic>
      {props.loadingContent !== undefined && (
        <div
          ref={(node: HTMLDivElement) => controller.setLoading(node)}
          style={styleString(snapshot().loadingStyle)}
          aria-live="polite"
          aria-atomic="true"
        >
          {props.loadingContent}
        </div>
      )}
      {props.footer !== undefined && (
        <Dynamic
          component={snapshot().footerTag}
          ref={(node: HTMLElement) => controller.setFooter(node)}
          style={styleString(snapshot().footerStyle)}
        >
          {props.footer}
        </Dynamic>
      )}
    </Dynamic>
  );
}
