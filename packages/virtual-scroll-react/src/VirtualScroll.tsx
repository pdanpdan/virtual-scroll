import type {
  ItemSlotProps,
  LoadDetails,
  RenderedItem,
  ScrollDetails,
  VirtualScrollComponentProps as VirtualScrollBaseProps,
  VirtualScrollEngine,
  VirtualScrollExtension,
} from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollbarView } from '@pdanpdan/virtual-scroll-core/internal';
import type { CSSProperties, ElementType, KeyboardEvent as ReactKeyboardEvent, ReactNode, PointerEvent as ReactPointerEvent, Ref } from 'react';

import { DefaultReactivity } from '@pdanpdan/virtual-scroll-core';
import { createVirtualScrollList, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

function ScrollbarView({ view }: { view: VirtualScrollbarView; }) {
  const trackAttrs = { ...view.trackAttrs };
  delete trackAttrs.tabindex;
  return (
    <div
      className={view.trackClass}
      style={view.trackStyle as CSSProperties}
      {...trackAttrs}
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
export interface VirtualScrollComponentProps<T = unknown> extends VirtualScrollBaseProps<T> {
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
  /** Called when an infinite-loading threshold is crossed. */
  onLoad?: (direction: 'vertical' | 'horizontal', details: LoadDetails) => void;
  /** Called when an item is activated from the keyboard. */
  onItemActivate?: (index: number, item: T | undefined) => void;
  /** Render the overlay scrollbars. */
  virtualScrollbar?: boolean;
  /** Extra extensions, fixed for the lifetime of the engine. */
  extensions?: VirtualScrollExtension<T>[];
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
    onLoad,
    onItemActivate,
    extensions,
    virtualScrollbar,
    ...engineProps
  } = props;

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

  const reactId = useId();
  const [ controller ] = useState(() => createVirtualScrollList<T>({
    containerId: `vs-${ reactId.replaceAll(':', '') }`,
    props: { ...engineProps, virtualScrollbar } as VirtualScrollComponentProps<T>,
    ...(extensions
      ? { extensions }
      : {}),
    onScroll: (details) => callbacks.current.onScroll?.(details),
    onVisibleRangeChange: (range) => callbacks.current.onVisibleRangeChange?.(range),
    onLoad: (direction, details) => callbacks.current.onLoad?.(direction, details),
    onItemActivate: (index, item) => callbacks.current.onItemActivate?.(index, item),
  }));

  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );

  const setHostElement = useCallback((node: HTMLDivElement | null) => {
    controller.setHost(node);
  }, [ controller ]);
  const setWrapperElement = useCallback((node: HTMLDivElement | null) => {
    controller.setWrapper(node);
  }, [ controller ]);
  const setHeaderElement = useCallback((node: HTMLDivElement | null) => {
    controller.setHeader(node);
  }, [ controller ]);
  const setFooterElement = useCallback((node: HTMLDivElement | null) => {
    controller.setFooter(node);
  }, [ controller ]);
  const setLoadingElement = useCallback((node: HTMLDivElement | null) => {
    controller.setLoading(node);
  }, [ controller ]);

  useEffect(() => {
    controller.mount();
    return () => controller.unmount();
  }, [ controller ]);

  useEffect(() => {
    controller.updateProps({ ...engineProps, virtualScrollbar } as VirtualScrollComponentProps<T>);
  });

  useImperativeHandle(ref, () => controller.engine, [ controller ]);

  const scrollbars = useRef<VirtualScrollListScrollbars | null>(null);
  const reactor = useRef<DefaultReactivity | null>(null);
  if (!reactor.current) {
    reactor.current = new DefaultReactivity();
  }
  const scrollbarParams = {
    direction: engineProps.direction ?? 'vertical',
    virtualScrollbar,
    isWindowContainer: snapshot.isWindowContainer,
    renderedWidth: snapshot.renderedWidth,
    renderedHeight: snapshot.renderedHeight,
    scaleX: controller.engine.scaleX.value,
    scaleY: controller.engine.scaleY.value,
    componentOffset: snapshot.componentOffset,
    isRtl: snapshot.isRtl,
    containerId: controller.containerId,
    scrollDetails: snapshot.scrollDetails,
    scrollToOffset: controller.scrollToOffset,
  };
  if (!scrollbars.current) {
    scrollbars.current = new VirtualScrollListScrollbars(scrollbarParams, reactor.current);
  } else {
    scrollbars.current.update(scrollbarParams);
  }

  const hostStyle = useMemo<CSSProperties>(() => ({
    ...snapshot.containerStyle,
    ...style,
  }), [ snapshot, style ]);

  const Host = snapshot.containerTag as ElementType;
  const Wrapper = snapshot.wrapperTag as ElementType;
  const Item = snapshot.itemTag as ElementType;
  const Header = snapshot.headerTag as ElementType;
  const Footer = snapshot.footerTag as ElementType;

  return (
    <Host
      ref={setHostElement}
      id={controller.containerId}
      className={[
        className,
        scrollbars.current.show ? 'virtual-scroll--hide-scrollbar' : '',
      ].filter(Boolean).join(' ') || undefined}
      style={hostStyle}
      tabIndex={0}
      role={snapshot.containerRole}
      aria-label={snapshot.rootAriaProps[ 'aria-label' ] as string | undefined}
      aria-labelledby={snapshot.rootAriaProps[ 'aria-labelledby' ] as string | undefined}
      aria-busy={snapshot.rootAriaProps[ 'aria-busy' ] as 'true' | 'false' | undefined}
      onKeyDown={(event: ReactKeyboardEvent<HTMLElement>) => controller.handleKeyDown(event.nativeEvent)}
      onPointerDown={(event: ReactPointerEvent<HTMLElement>) => controller.handlePointerDown(event.nativeEvent)}
      onPointerMove={(event: ReactPointerEvent<HTMLElement>) => controller.handlePointerMove(event.nativeEvent)}
      onPointerUp={(event: ReactPointerEvent<HTMLElement>) => controller.handlePointerUp(event.nativeEvent)}
      onPointerCancel={(event: ReactPointerEvent<HTMLElement>) => controller.handlePointerUp(event.nativeEvent)}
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
              inlineSize: snapshot.scrollDetails.displayViewportSize.width,
              blockSize: snapshot.scrollDetails.displayViewportSize.height,
              transform: `translate(${ -snapshot.componentOffset.x }px, ${ -snapshot.componentOffset.y }px)`,
              pointerEvents: 'none',
            }}
          >
            {scrollbars.current.vertical && <ScrollbarView view={scrollbars.current.vertical} />}
            {scrollbars.current.horizontal && <ScrollbarView view={scrollbars.current.horizontal} />}
          </div>
        </div>
      )}
      {header !== undefined && (
        <Header ref={setHeaderElement} style={snapshot.headerStyle as CSSProperties}>
          {header}
        </Header>
      )}
      <Wrapper
        ref={setWrapperElement}
        className={wrapperClassName}
        style={snapshot.wrapperStyle as CSSProperties}
        role={snapshot.wrapperRole}
        {...snapshot.wrapperAriaProps}
      >
        {snapshot.renderedItems.map((item: RenderedItem<T>) => (
          <Item
            key={item.index}
            ref={(node: HTMLElement | null) => controller.setItemRef(node, item.index)}
            style={controller.getItemStyle(item) as CSSProperties}
            {...controller.getItemAttrs(item.index)}
          >
            {renderItem(item.item, controller.getItemSlotProps(item))}
          </Item>
        ))}
      </Wrapper>
      {loadingContent !== undefined && (
        <div
          ref={setLoadingElement}
          style={snapshot.loadingStyle as CSSProperties}
          aria-live="polite"
          aria-atomic="true"
        >
          {loadingContent}
        </div>
      )}
      {footer !== undefined && (
        <Footer ref={setFooterElement} style={snapshot.footerStyle as CSSProperties}>
          {footer}
        </Footer>
      )}
    </Host>
  );
}

/**
 * React render-prop virtual scroller. Generic props flow through the typed
 * `forwardRef` cast because `forwardRef` itself is not generic.
 */
export const VirtualScroll = forwardRef(VirtualScrollInner) as <T = unknown>(
  props: VirtualScrollComponentProps<T> & { ref?: Ref<VirtualScrollEngine<T>>; },
) => ReactNode;
