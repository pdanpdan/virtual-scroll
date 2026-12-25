import type {
  ItemSlotProps,
  LoadDetails,
  ScrollDetails,
  VirtualScrollTableComponentProps,
} from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollTableScrollbar, VirtualScrollTableSnapshot } from '@pdanpdan/virtual-scroll-core/internal';
import type { JSX } from '@solidjs/web';

import { createTableController, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
import { Dynamic } from '@solidjs/web';
import { createEffect, createMemo, createSignal, For, onSettled } from 'solid-js';

import { createSolidReactivity } from './reactivity';

/** Props accepted by the Solid table component. */
export interface VirtualScrollTableProps<T = unknown> extends VirtualScrollTableComponentProps<T> {
  /** Renders one row's cells. */
  renderItem: (item: T | undefined, slot: ItemSlotProps<T>) => JSX.Element;
  /** Header slot; render the `<tr>` row yourself. */
  header?: JSX.Element;
  /** Footer slot; render the `<tr>` row yourself. */
  footer?: JSX.Element;
  /** Loading content rendered while `loading` is true. */
  loadingContent?: JSX.Element;
  /** Custom scrollbar renderer; defaults to the built-in track and thumb. */
  renderScrollbar?: (scrollbar: VirtualScrollTableScrollbar) => JSX.Element;
  /** Class applied to the scroll container. */
  class?: string;
  /** Inline style merged over the computed container style. */
  style?: JSX.CSSProperties;
  /** Class applied to the `<tbody>` wrapper. */
  wrapperClass?: string;
  /** Called after every scroll with the current details. */
  onScroll?: (details: ScrollDetails<T>) => void;
  /** Called when the visible range changes. */
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  /** Called when an infinite-loading threshold is crossed. */
  onLoad?: (direction: 'vertical' | 'horizontal', details: LoadDetails) => void;
  /** Called when a row is activated from the keyboard. */
  onItemActivate?: (index: number, item: T | undefined) => void;
}

function styleString(style: Record<string, string | number | undefined>): string {
  return Object.entries(style)
    .filter(([ , value ]) => value !== undefined)
    .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
    .join(';');
}

function Scrollbar(props: { scrollbar: VirtualScrollTableScrollbar; renderScrollbar?: ((scrollbar: VirtualScrollTableScrollbar) => JSX.Element) | undefined; }) {
  return (
    <>
      {props.renderScrollbar?.(props.scrollbar)}
      {!props.renderScrollbar && (
        <div
          {...props.scrollbar.trackAttrs}
          class={props.scrollbar.trackClass}
          style={styleString(props.scrollbar.trackStyle)}
          onMouseDown={props.scrollbar.onTrackClick}
        >
          <div
            class={props.scrollbar.thumbClass}
            style={styleString(props.scrollbar.thumbStyle)}
            onPointerDown={props.scrollbar.onThumbPointerDown}
            onPointerMove={props.scrollbar.onThumbPointerMove}
            onPointerUp={props.scrollbar.onThumbPointerUp}
            onPointerCancel={props.scrollbar.onThumbPointerCancel}
          />
        </div>
      )}
    </>
  );
}

/** Solid table with native table semantics, flow mode and virtual rows. */
export function VirtualScrollTable<T = unknown>(props: VirtualScrollTableProps<T>): JSX.Element {
  const engineProps = (): VirtualScrollTableComponentProps<T> => {
    const next = { ...props } as Record<string, unknown>;
    for (const key of [
      'renderItem',
      'header',
      'footer',
      'loadingContent',
      'renderScrollbar',
      'class',
      'style',
      'wrapperClass',
      'onScroll',
      'onVisibleRangeChange',
      'onLoad',
      'onItemActivate',
    ]) {
      delete next[ key ];
    }
    return next as unknown as VirtualScrollTableComponentProps<T>;
  };

  ensureVirtualScrollTableStyles();
  const reactor = createSolidReactivity();
  const controller = createTableController<T>({
    props: engineProps(),
    onScroll: (details) => props.onScroll?.(details),
    onVisibleRangeChange: (range) => props.onVisibleRangeChange?.(range),
    onLoad: (direction, details) => props.onLoad?.(direction, details),
    onItemActivate: (index, item) => props.onItemActivate?.(index, item),
  }, reactor);

  const [ snapshot, setSnapshot ] = createSignal<VirtualScrollTableSnapshot<T>>(controller.getSnapshot());

  createEffect(() => engineProps(), (next) => controller.updateProps(next));

  onSettled(() => {
    const unsubscribe = controller.subscribe(() => setSnapshot(controller.getSnapshot()));
    controller.mount();
    return () => {
      unsubscribe();
      controller.unmount();
    };
  });

  const direction = createMemo(() => engineProps().direction ?? 'vertical');
  // Element identity depends only on flow mode; reading the whole snapshot in
  // the body functions would recreate the <tbody> on every scroll and feed its
  // ref back into the controller forever.
  const isFlowTable = createMemo(() => snapshot().isFlowTable);
  const flowSpacers = createMemo(() => snapshot().flowSpacers);
  const flowColgroup = createMemo(() => snapshot().flowColgroup);
  const rootClass = createMemo(() => {
    const state = snapshot();
    return [
      'virtual-scroll-container',
      `virtual-scroll--${ direction() }`,
      state.isHydrated ? 'virtual-scroll--hydrated' : '',
      state.isWindowContainer ? 'virtual-scroll--window' : '',
      !state.isFlowTable
        ? 'virtual-scroll--table'
        : '',
      state.isFlowTable ? 'virtual-scroll--flow' : '',
      state.flowColgroup ? 'virtual-scroll--flow-fixed' : '',
      state.showVirtualScrollbars ? 'virtual-scroll--hide-scrollbar' : '',
      props.class ?? '',
    ].filter(Boolean).join(' ');
  });

  const scrollbars = () => {
    const state = snapshot();
    if (!state.showVirtualScrollbars) {
      return null;
    }
    return (
      <div class="virtual-scroll-scrollbar-container" aria-hidden="true">
        <div
          class="virtual-scroll-scrollbar-viewport"
          style={styleString({
            inlineSize: `${ state.scrollDetails.displayViewportSize.width }px`,
            blockSize: `${ state.scrollDetails.displayViewportSize.height }px`,
            insetInlineStart: `${ -state.scrollbarOffset.x }px`,
            insetBlockStart: `${ -state.scrollbarOffset.y }px`,
            '--vsi-scrollbar-has-cross-gap': direction() === 'both'
              ? 1
              : 0,
          })}
        >
          {state.verticalScrollbar && <Scrollbar scrollbar={state.verticalScrollbar} renderScrollbar={props.renderScrollbar} />}
          {state.horizontalScrollbar && <Scrollbar scrollbar={state.horizontalScrollbar} renderScrollbar={props.renderScrollbar} />}
          {state.tableHorizontalScrollbar && <Scrollbar scrollbar={state.tableHorizontalScrollbar} renderScrollbar={props.renderScrollbar} />}
        </div>
      </div>
    );
  };

  const body = () => (
    <tbody
      ref={(node) => controller.setWrapper(node)}
      class={[ 'virtual-scroll-wrapper', props.wrapperClass ?? '' ].filter(Boolean).join(' ')}
      style={styleString(snapshot().wrapperStyle)}
    >
      {!isFlowTable() && (
        <tr class="virtual-scroll-spacer" style={styleString(snapshot().spacerStyle)}>
          <td style="padding:0;border:none;height:inherit" />
        </tr>
      )}
      {isFlowTable() && (flowSpacers()?.top ?? 0) > 0 && (
        <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow">
          <td style={`height:${ flowSpacers()!.top }px`} />
        </tr>
      )}
      <For each={snapshot().renderedItems}>
        {(item) => (
          <tr
            ref={(node) => controller.setItemRef(node, item.index)}
            class={[
              'virtual-scroll-item',
              item.isStickyActive ? 'virtual-scroll--sticky' : '',
              item.index === snapshot().activeIndex
                ? 'virtual-scroll--active'
                : '',
              snapshot().isDebug
                ? 'virtual-scroll--debug'
                : '',
            ].filter(Boolean).join(' ')}
            style={styleString(snapshot().getItemStyle(item, snapshot().isFlowTable))}
            {...snapshot().getItemAttrs(item.index)}
          >
            {props.renderItem(item.item, snapshot().getItemSlotProps(item))}
            {snapshot().isDebug && (
              <div class="virtual-scroll-debug-info">
                #
                {item.index}
                {' '}
                (
                {Math.round(item.offset.x)}
                ,
                {' '}
                {Math.round(item.offset.y)}
                )
              </div>
            )}
          </tr>
        )}
      </For>
      {isFlowTable() && (flowSpacers()?.bottom ?? 0) > 0 && (
        <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow">
          <td style={`height:${ flowSpacers()!.bottom }px`} />
        </tr>
      )}
      {props.loadingContent !== undefined && (
        <div
          ref={(node) => controller.setLoading(node)}
          class={[
            'virtual-scroll-loading',
            engineProps().loading
              ? ''
              : 'virtual-scroll-loading--hidden',
          ].filter(Boolean).join(' ')}
          style={styleString(snapshot().loadingStyle)}
          aria-live="polite"
          aria-atomic="true"
        >
          {props.loadingContent}
        </div>
      )}
    </tbody>
  );

  const head = () => props.header !== undefined
    ? (
      <thead
        ref={(node) => controller.setHeader(node)}
        class={[
          'virtual-scroll-header',
          engineProps().stickyHeader
            ? 'virtual-scroll--sticky'
            : '',
        ].filter(Boolean).join(' ')}
      >
        {props.header}
      </thead>
    )
    : null;

  const foot = () => props.footer !== undefined
    ? (
      <tfoot
        ref={(node) => controller.setFooter(node)}
        class={[
          'virtual-scroll-footer',
          engineProps().stickyFooter
            ? 'virtual-scroll--sticky'
            : '',
        ].filter(Boolean).join(' ')}
      >
        {props.footer}
      </tfoot>
    )
    : null;

  const tableBody = () => {
    if (!isFlowTable()) {
      return (
        <>
          {head()}
          {body()}
          {foot()}
        </>
      );
    }
    return (
      <table
        ref={(node) => controller.setFlowTable(node)}
        class={[
          'virtual-scroll-flow-table',
          'virtual-scroll--flow',
          flowColgroup()
            ? 'virtual-scroll--flow-fixed'
            : '',
        ].filter(Boolean).join(' ')}
        style={styleString(snapshot().flowTableStyle)}
      >
        {flowColgroup() && (
          <colgroup>
            <For each={flowColgroup()!}>
              {(width) => <col style={`width:${ width }px`} />}
            </For>
          </colgroup>
        )}
        {head()}
        {body()}
        {foot()}
      </table>
    );
  };

  return (
    <Dynamic
      component={snapshot().containerTag}
      ref={(node: HTMLElement) => controller.setHost(node)}
      id={snapshot().containerId}
      class={rootClass()}
      style={styleString({
        ...snapshot().containerStyle,
        ...(props.style as Record<string, string | number | undefined> ?? {}),
      })}
      tabindex="0"
      {...snapshot().rootAriaProps}
      {...snapshot().wrapperAriaProps}
      onKeyDown={(event: KeyboardEvent) => controller.handleKeyDown(event)}
      onPointerDown={(event: PointerEvent) => controller.handlePointerDown(event)}
      onPointerMove={(event: PointerEvent) => controller.handlePointerMove(event)}
      onPointerUp={(event: PointerEvent) => controller.handlePointerUp(event)}
      onPointerCancel={(event: PointerEvent) => controller.handlePointerUp(event)}
    >
      {scrollbars()}
      {tableBody()}
      <div class="virtual-scroll-live-region" aria-live="polite">{snapshot().liveMessage}</div>
    </Dynamic>
  );
}
