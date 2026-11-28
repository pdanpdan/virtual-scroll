import type {
  ItemSlotProps,
  RenderedItem,
  ScrollDetails,
  VirtualScrollEngine,
  VirtualScrollExtension,
  VirtualScrollProps,
} from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollbarView } from '@pdanpdan/virtual-scroll-core/internal';
import type { CSSProperties, ReactNode, Ref } from 'react';

import { createRenderModel } from '@pdanpdan/virtual-scroll-core';
import { ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useVirtualScroll } from './useVirtualScroll';

function ScrollbarView({ view }: { view: VirtualScrollbarView; }) {
  return (
    <div
      className={view.trackClass}
      style={view.trackStyle as CSSProperties}
      {...view.trackAttrs}
      onMouseDown={(event) => view.onTrackMouseDown(event.nativeEvent)}
    >
      <div
        className={view.thumbClass}
        style={view.thumbStyle as CSSProperties}
        onPointerDown={(event) => view.onThumbPointerDown(event.nativeEvent)}
        onPointerMove={(event) => view.onThumbPointerMove(event.nativeEvent)}
        onPointerUp={(event) => view.onThumbPointerUp(event.nativeEvent)}
        onPointerCancel={(event) => view.onThumbPointerCancel(event.nativeEvent)}
      />
    </div>
  );
}

/** Props accepted by the React render-prop component. */
export interface VirtualScrollComponentProps<T = unknown> extends VirtualScrollProps<T> {
  /** Renders one item; receives the engine slot props. */
  renderItem: (item: T | undefined, slot: ItemSlotProps<T>) => ReactNode;
  /** Class applied to the scroll container. */
  className?: string;
  /** Inline style merged over the engine's container style. */
  style?: CSSProperties;
  /** Class applied to the item wrapper (the sized content box). */
  wrapperClassName?: string;
  /** Content rendered before the items. */
  header?: ReactNode;
  /** Content rendered after the items. */
  footer?: ReactNode;
  /** Content rendered instead of the items while `loading` is true. */
  loadingContent?: ReactNode;
  /** Called after every scroll with the current details. */
  onScroll?: (details: ScrollDetails<T>) => void;
  /** Called when the visible range changes. */
  onVisibleRangeChange?: (range: { start: number; end: number; colStart: number; colEnd: number; }) => void;
  /** Render the overlay scrollbars. */
  virtualScrollbar?: boolean;
  /** Extra extensions, fixed for the lifetime of the engine. */
  extensions?: VirtualScrollExtension<T>[];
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

/**
 * React render-prop virtual scroller.
 *
 * ```tsx
 * <VirtualScroll items={rows} itemSize={40} renderItem={(row) => row?.label} />
 * ```
 *
 * The component is headless: it owns the scroll container, wrapper and item
 * offsets, while `renderItem` owns the item's inner markup.
 */
function VirtualScrollInner<T>(
  props: VirtualScrollComponentProps<T>,
  ref: Ref<VirtualScrollEngine<T>>,
) {
  const {
    renderItem,
    className,
    style,
    wrapperClassName,
    header,
    footer,
    loadingContent,
    onScroll,
    onVisibleRangeChange,
    extensions,
    ...engineProps
  } = props;
  const [ host, setHost ] = useState<HTMLDivElement | null>(null);
  const containerId = useId();
  const lastRange = useRef<string>('');

  const resolvedProps = useMemo<VirtualScrollProps<T>>(() => ({
    ...engineProps,
    container: engineProps.container ?? host ?? undefined,
    hostRef: host ?? undefined,
  }), [ engineProps, host ]);

  const vs = useVirtualScroll<T>(resolvedProps, extensions);
  const engine = vs.engine;

  const scrollbars = useRef<VirtualScrollListScrollbars | null>(null);
  const scrollbarParams = {
    direction: resolvedProps.direction ?? 'vertical',
    virtualScrollbar: props.virtualScrollbar,
    isWindowContainer: vs.isWindowContainer,
    renderedWidth: vs.renderedWidth,
    renderedHeight: vs.renderedHeight,
    scaleX: vs.scaleX,
    scaleY: vs.scaleY,
    componentOffset: vs.componentOffset,
    isRtl: vs.isRtl,
    containerId,
    scrollDetails: vs.scrollDetails,
    scrollToOffset: engine.scrollToOffset,
  };
  if (!scrollbars.current) {
    scrollbars.current = new VirtualScrollListScrollbars(scrollbarParams);
  } else {
    scrollbars.current.update(scrollbarParams);
  }

  const hostRef = useCallback((node: HTMLDivElement | null) => {
    setHost(node);
  }, []);

  useImperativeHandle(ref, () => engine, [ engine ]);

  const model = useMemo(() => createRenderModel<T>({
    props: resolvedProps,
    renderedItems: vs.renderedItems,
    renderedVirtualWidth: vs.renderedVirtualWidth,
    renderedVirtualHeight: vs.renderedVirtualHeight,
    isHydrated: vs.isHydrated,
    isRtl: vs.isRtl,
    scrollDetails: vs.scrollDetails,
  }, containerId), [ containerId, resolvedProps, vs ]);

  useEffect(() => {
    ensureVirtualScrollbarStyles();
  }, []);

  useEffect(() => {
    onScroll?.(vs.scrollDetails);
  }, [ vs.scrollDetails, onScroll ]);

  useEffect(() => {
    const { range, columnRange } = vs.scrollDetails;
    const key = `${ range.start }:${ range.end }:${ columnRange.start }:${ columnRange.end }`;
    if (key !== lastRange.current) {
      lastRange.current = key;
      onVisibleRangeChange?.({
        start: range.start,
        end: range.end,
        colStart: columnRange.start,
        colEnd: columnRange.end,
      });
    }
  }, [ vs.scrollDetails, onVisibleRangeChange ]);

  return (
    <div
      ref={hostRef}
      id={containerId}
      className={[
        className,
        scrollbars.current.show ? 'virtual-scroll--hide-scrollbar' : '',
      ].filter(Boolean).join(' ') || undefined}
      style={{
        ...model.containerStyle,
        ...style,
      }}
      tabIndex={0}
    >
      {scrollbars.current.show && (
        <div
          aria-hidden="true"
          style={{
            position: 'sticky',
            insetBlockStart: 0,
            insetInlineStart: 0,
            inlineSize: '100%',
            blockSize: 0,
            zIndex: 30,
            pointerEvents: 'none',
            overflow: 'visible',
          }}
        >
          <div
            style={{
              position: 'absolute',
              insetBlockStart: 0,
              insetInlineStart: 0,
              inlineSize: vs.scrollDetails.displayViewportSize.width,
              blockSize: vs.scrollDetails.displayViewportSize.height,
              transform: `translate(${ -vs.componentOffset.x }px, ${ -vs.componentOffset.y }px)`,
              pointerEvents: 'none',
            }}
          >
            {scrollbars.current.vertical && <ScrollbarView view={scrollbars.current.vertical} />}
            {scrollbars.current.horizontal && <ScrollbarView view={scrollbars.current.horizontal} />}
          </div>
        </div>
      )}
      {header}
      <div className={wrapperClassName} style={model.wrapperStyle} {...model.wrapperAttrs}>
        {props.loading && loadingContent !== undefined
          ? loadingContent
          : vs.renderedItems.map((item) => (
            <div key={item.index} style={model.getItemStyle(item)} {...model.getItemAttrs(item)}>
              {renderItem(item.item, createSlotProps(item, engine, resolvedProps))}
            </div>
          ))}
      </div>
      {footer}
    </div>
  );
}

/**
 * React render-prop virtual scroller. Generic props flow through the typed
 * `forwardRef` cast because `forwardRef` itself is not generic.
 */
export const VirtualScroll = forwardRef(VirtualScrollInner) as <T = unknown>(
  props: VirtualScrollComponentProps<T> & { ref?: Ref<VirtualScrollEngine<T>>; },
) => ReactNode;
