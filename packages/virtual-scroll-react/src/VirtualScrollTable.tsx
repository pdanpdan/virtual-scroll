import type {
  ItemSlotProps,
  LoadDetails,
  ScrollDetails,
  VirtualScrollTableComponentProps,
} from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollTableController, VirtualScrollTableScrollbar, VirtualScrollTableSnapshot } from '@pdanpdan/virtual-scroll-core/internal';
import type { CSSProperties, ElementType, KeyboardEvent as ReactKeyboardEvent, ReactNode, PointerEvent as ReactPointerEvent, Ref } from 'react';

import { createVirtualScrollTable, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
} from 'react';

/** Props accepted by the React table component. */
export interface VirtualScrollTableProps<T = unknown> extends VirtualScrollTableComponentProps<T> {
  /** Renders one row's cells. */
  renderItem: (item: T | undefined, slot: ItemSlotProps<T>) => ReactNode;
  /** Header slot; render the `<tr>` row yourself. */
  header?: ReactNode;
  /** Footer slot; render the `<tr>` row yourself. */
  footer?: ReactNode;
  /** Loading content rendered while `loading` is true. */
  loadingContent?: ReactNode;
  /** Custom scrollbar renderer; defaults to the built-in track and thumb. */
  renderScrollbar?: (scrollbar: VirtualScrollTableScrollbar) => ReactNode;
  /** Class applied to the scroll container. */
  className?: string;
  /** Inline style merged over the computed container style. */
  style?: CSSProperties;
  /** Class applied to the `<tbody>` wrapper. */
  wrapperClassName?: string;
  /** Called after every scroll with the current details. */
  onScroll?: (details: ScrollDetails<T>) => void;
  /** Called when the visible range changes. */
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  /** Called when an infinite-loading threshold is crossed. */
  onLoad?: (direction: 'vertical' | 'horizontal', details: LoadDetails) => void;
  /** Called when a row is activated from the keyboard. */
  onItemActivate?: (index: number, item: T | undefined) => void;
}

function toCss(style: Record<string, string | number | undefined>): CSSProperties {
  return style as CSSProperties;
}

function Track({ scrollbar, renderScrollbar }: { scrollbar: VirtualScrollTableScrollbar; renderScrollbar?: ((scrollbar: VirtualScrollTableScrollbar) => ReactNode) | undefined; }) {
  if (renderScrollbar) {
    return <>{renderScrollbar(scrollbar)}</>;
  }
  const { tabindex, ...trackAttrs } = scrollbar.trackAttrs;
  return (
    <div
      {...trackAttrs}
      tabIndex={typeof tabindex === 'number'
        ? tabindex
        : undefined}
      className={scrollbar.trackClass}
      style={toCss(scrollbar.trackStyle)}
      onMouseDown={(event) => scrollbar.onTrackClick(event.nativeEvent)}
    >
      <div
        className={scrollbar.thumbClass}
        style={toCss(scrollbar.thumbStyle)}
        onPointerDown={(event) => scrollbar.onThumbPointerDown(event.nativeEvent)}
        onPointerMove={(event) => scrollbar.onThumbPointerMove(event.nativeEvent)}
        onPointerUp={(event) => scrollbar.onThumbPointerUp(event.nativeEvent)}
        onPointerCancel={(event) => scrollbar.onThumbPointerCancel(event.nativeEvent)}
      />
    </div>
  );
}

function VirtualScrollTableInner<T>(
  props: VirtualScrollTableProps<T>,
  ref: Ref<VirtualScrollTableController<T>>,
) {
  const {
    renderItem,
    header,
    footer,
    loadingContent,
    renderScrollbar,
    className,
    style,
    wrapperClassName,
    onScroll,
    onVisibleRangeChange,
    onLoad,
    onItemActivate,
    ...engineProps
  } = props;

  const containerId = `vs-table-${ useId().replace(/:/g, '') }`;
  const callbacks = useRef({
    onScroll,
    onVisibleRangeChange,
    onLoad,
    onItemActivate,
  });
  callbacks.current = {
    onScroll,
    onVisibleRangeChange,
    onLoad,
    onItemActivate,
  };

  const controller = useRef<VirtualScrollTableController<T> | null>(null);
  if (!controller.current) {
    ensureVirtualScrollTableStyles();
    controller.current = createVirtualScrollTable<T>({
      props: engineProps,
      containerId,
      onScroll: (details) => callbacks.current.onScroll?.(details),
      onVisibleRangeChange: (range) => callbacks.current.onVisibleRangeChange?.(range),
      onLoad: (direction, details) => callbacks.current.onLoad?.(direction, details),
      onItemActivate: (index, item) => callbacks.current.onItemActivate?.(index, item),
    });
  }
  const table = controller.current!;

  const snapshot = useSyncExternalStore<VirtualScrollTableSnapshot<T>>(table.subscribe, table.getSnapshot, table.getSnapshot);

  useEffect(() => {
    table.updateProps(engineProps);
  });

  useEffect(() => {
    table.mount();
    return () => table.unmount();
  }, [ table ]);

  useImperativeHandle(ref, () => table, [ table ]);

  const setHost = useCallback((node: HTMLElement | null) => table.setHost(node), [ table ]);
  const setWrapper = useCallback((node: HTMLElement | null) => table.setWrapper(node), [ table ]);
  const setHeader = useCallback((node: HTMLElement | null) => table.setHeader(node), [ table ]);
  const setFooter = useCallback((node: HTMLElement | null) => table.setFooter(node), [ table ]);
  const setLoading = useCallback((node: HTMLElement | null) => table.setLoading(node), [ table ]);
  const setFlowTable = useCallback((node: HTMLElement | null) => table.setFlowTable(node), [ table ]);

  const Root = snapshot.containerTag as ElementType;
  const direction = engineProps.direction ?? 'vertical';
  const rootClass = [
    'virtual-scroll-container',
    `virtual-scroll--${ direction }`,
    snapshot.isHydrated ? 'virtual-scroll--hydrated' : '',
    snapshot.isWindowContainer ? 'virtual-scroll--window' : '',
    !snapshot.isFlowTable
      ? 'virtual-scroll--table'
      : '',
    snapshot.isFlowTable ? 'virtual-scroll--flow' : '',
    snapshot.flowColgroup ? 'virtual-scroll--flow-fixed' : '',
    snapshot.showVirtualScrollbars ? 'virtual-scroll--hide-scrollbar' : '',
    className ?? '',
  ].filter(Boolean).join(' ');

  const scrollbars = (
    snapshot.showVirtualScrollbars
      ? (
        <div className="virtual-scroll-scrollbar-container" aria-hidden="true">
          <div
            className="virtual-scroll-scrollbar-viewport"
            style={{
              inlineSize: `${ snapshot.scrollDetails.displayViewportSize.width }px`,
              blockSize: `${ snapshot.scrollDetails.displayViewportSize.height }px`,
              insetInlineStart: `${ -snapshot.scrollbarOffset.x }px`,
              insetBlockStart: `${ -snapshot.scrollbarOffset.y }px`,
              '--vsi-scrollbar-has-cross-gap': direction === 'both'
                ? 1
                : 0,
            } as CSSProperties}
          >
            {snapshot.verticalScrollbar && <Track scrollbar={snapshot.verticalScrollbar} renderScrollbar={renderScrollbar} />}
            {snapshot.horizontalScrollbar && <Track scrollbar={snapshot.horizontalScrollbar} renderScrollbar={renderScrollbar} />}
            {snapshot.tableHorizontalScrollbar && <Track scrollbar={snapshot.tableHorizontalScrollbar} renderScrollbar={renderScrollbar} />}
          </div>
        </div>
      )
      : null
  );

  const rows = snapshot.renderedItems.map((item) => (
    <tr
      key={item.index}
      ref={(node) => table.setItemRef(node, item.index)}
      className={[
        'virtual-scroll-item',
        item.isStickyActive ? 'virtual-scroll--sticky' : '',
        item.index === snapshot.activeIndex
          ? 'virtual-scroll--active'
          : '',
        snapshot.isDebug ? 'virtual-scroll--debug' : '',
      ].filter(Boolean).join(' ')}
      style={toCss(snapshot.getItemStyle(item, snapshot.isFlowTable))}
      {...snapshot.getItemAttrs(item.index)}
    >
      {renderItem(item.item, snapshot.getItemSlotProps(item))}
      {snapshot.isDebug && (
        <div className="virtual-scroll-debug-info">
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
  ));

  const leadingSpacer = snapshot.isFlowTable && snapshot.flowSpacers && snapshot.flowSpacers.top > 0
    ? (
      <tr className="virtual-scroll-spacer virtual-scroll-spacer--flow">
        <td style={{ height: `${ snapshot.flowSpacers.top }px` }} />
      </tr>
    )
    : null;
  const trailingSpacer = snapshot.isFlowTable && snapshot.flowSpacers && snapshot.flowSpacers.bottom > 0
    ? (
      <tr className="virtual-scroll-spacer virtual-scroll-spacer--flow">
        <td style={{ height: `${ snapshot.flowSpacers.bottom }px` }} />
      </tr>
    )
    : null;

  const body = (
    <tbody
      ref={setWrapper}
      className={[ 'virtual-scroll-wrapper', wrapperClassName ?? '' ].filter(Boolean).join(' ')}
      style={toCss(snapshot.wrapperStyle)}
    >
      {!snapshot.isFlowTable && (
        <tr className="virtual-scroll-spacer" style={toCss(snapshot.spacerStyle)}>
          <td style={{ padding: 0, border: 'none', height: 'inherit' }} />
        </tr>
      )}
      {leadingSpacer}
      {rows}
      {trailingSpacer}
      {loadingContent !== undefined && (
        <div
          ref={setLoading}
          className={[
            'virtual-scroll-loading',
            engineProps.loading ? '' : 'virtual-scroll-loading--hidden',
          ].filter(Boolean).join(' ')}
          style={toCss(snapshot.loadingStyle)}
          aria-live="polite"
          aria-atomic="true"
        >
          {loadingContent}
        </div>
      )}
    </tbody>
  );

  const head = header !== undefined
    ? (
      <thead
        ref={setHeader}
        className={[
          'virtual-scroll-header',
          engineProps.stickyHeader ? 'virtual-scroll--sticky' : '',
        ].filter(Boolean).join(' ')}
      >
        {header}
      </thead>
    )
    : null;
  const foot = footer !== undefined
    ? (
      <tfoot
        ref={setFooter}
        className={[
          'virtual-scroll-footer',
          engineProps.stickyFooter ? 'virtual-scroll--sticky' : '',
        ].filter(Boolean).join(' ')}
      >
        {footer}
      </tfoot>
    )
    : null;

  const tableBody = snapshot.isFlowTable
    ? (
      <table
        ref={setFlowTable}
        className={[
          'virtual-scroll-flow-table',
          'virtual-scroll--flow',
          snapshot.flowColgroup ? 'virtual-scroll--flow-fixed' : '',
        ].filter(Boolean).join(' ')}
        style={toCss(snapshot.flowTableStyle)}
      >
        {snapshot.flowColgroup && (
          <colgroup>
            {snapshot.flowColgroup.map((width, index) => (
              <col key={index} style={{ width: `${ width }px` }} />
            ))}
          </colgroup>
        )}
        {head}
        {body}
        {foot}
      </table>
    )
    : (
      <>
        {head}
        {body}
        {foot}
      </>
    );

  return (
    <Root
      ref={setHost}
      id={snapshot.containerId}
      className={rootClass}
      style={{
        ...toCss(snapshot.containerStyle),
        ...style,
      }}
      tabIndex={0}
      {...snapshot.rootAriaProps}
      {...snapshot.wrapperAriaProps}
      onKeyDown={(event: ReactKeyboardEvent<HTMLElement>) => table.handleKeyDown(event.nativeEvent)}
      onPointerDown={(event: ReactPointerEvent<HTMLElement>) => table.handlePointerDown(event.nativeEvent)}
      onPointerMove={(event: ReactPointerEvent<HTMLElement>) => table.handlePointerMove(event.nativeEvent)}
      onPointerUp={(event: ReactPointerEvent<HTMLElement>) => table.handlePointerUp(event.nativeEvent)}
      onPointerCancel={(event: ReactPointerEvent<HTMLElement>) => table.handlePointerUp(event.nativeEvent)}
    >
      {scrollbars}
      {tableBody}
      <div className="virtual-scroll-live-region" aria-live="polite">{snapshot.liveMessage}</div>
    </Root>
  );
}

/** React table with native table semantics, flow mode and virtual rows. */
export const VirtualScrollTable = forwardRef(VirtualScrollTableInner) as <T = unknown>(
  props: VirtualScrollTableProps<T> & { ref?: Ref<VirtualScrollTableController<T>>; },
) => ReactNode;
