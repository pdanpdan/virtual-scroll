import type { MasonryScrollDetails, VirtualScrollMasonryComponentProps } from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollMasonryController, VirtualScrollMasonryScrollbar, VirtualScrollMasonrySnapshot } from '@pdanpdan/virtual-scroll-core/internal';
import type { CSSProperties, ReactNode, Ref } from 'react';

import { createVirtualScrollMasonryComponent, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
} from 'react';

/** Slot values passed to `renderItem`. */
export interface VirtualScrollMasonryItemSlot<T = unknown> {
  item: T | undefined;
  index: number;
  column: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Props accepted by the React masonry component. */
export interface VirtualScrollMasonryProps<T = unknown> extends VirtualScrollMasonryComponentProps<T> {
  /** Renders one card. */
  renderItem: (slot: VirtualScrollMasonryItemSlot<T>) => ReactNode;
  /** Custom scrollbar renderer; defaults to the built-in track and thumb. */
  renderScrollbar?: (scrollbar: VirtualScrollMasonryScrollbar) => ReactNode;
  /** Class applied to the scroll container. */
  className?: string;
  /** Inline style merged over the computed container style. */
  style?: CSSProperties;
  /** Class applied to the card wrapper. */
  wrapperClassName?: string;
  /** Called after every scroll. */
  onScroll?: (details: MasonryScrollDetails<T>) => void;
}

function toCss(style: Record<string, string | number | undefined>): CSSProperties {
  return style as CSSProperties;
}

function MasonryScrollbar({ scrollbar, renderScrollbar }: { scrollbar: VirtualScrollMasonryScrollbar; renderScrollbar?: ((scrollbar: VirtualScrollMasonryScrollbar) => ReactNode) | undefined; }) {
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

function VirtualScrollMasonryInner<T>(
  props: VirtualScrollMasonryProps<T>,
  ref: Ref<VirtualScrollMasonryController<T>>,
) {
  const {
    renderItem,
    renderScrollbar,
    className,
    style,
    wrapperClassName,
    onScroll,
    ...engineProps
  } = props;

  const containerId = `vs-masonry-${ useId().replace(/:/g, '') }`;
  const callback = useRef(onScroll);
  callback.current = onScroll;

  const controller = useRef<VirtualScrollMasonryController<T> | null>(null);
  if (!controller.current) {
    ensureVirtualScrollTableStyles();
    controller.current = createVirtualScrollMasonryComponent<T>({
      props: engineProps,
      containerId,
      onScroll: (details) => callback.current?.(details),
    });
  }
  const masonry = controller.current;

  const snapshot = useSyncExternalStore<VirtualScrollMasonrySnapshot<T>>(masonry.subscribe, masonry.getSnapshot, masonry.getSnapshot);

  useEffect(() => {
    masonry.updateProps(engineProps);
  });

  useEffect(() => {
    masonry.mount();
    return () => masonry.unmount();
  }, [ masonry ]);

  useImperativeHandle(ref, () => masonry, [ masonry ]);

  const setHost = useCallback((node: HTMLDivElement | null) => masonry.setHost(node), [ masonry ]);

  return (
    <div
      ref={setHost}
      id={snapshot.containerId}
      className={[
        'virtual-scroll-container',
        'virtual-scroll--vertical',
        'virtual-scroll--masonry',
        engineProps.virtualScrollbar === true
          ? 'virtual-scroll--hide-scrollbar'
          : '',
        className ?? '',
      ].filter(Boolean).join(' ')}
      style={{
        ...toCss({ position: 'relative', blockSize: '100%', inlineSize: '100%' }),
        ...style,
      }}
      tabIndex={0}
      role={snapshot.containerRole}
      {...snapshot.rootAriaProps}
    >
      {snapshot.scrollbar && (
        <div className="virtual-scroll-scrollbar-container" aria-hidden="true">
          <div className="virtual-scroll-scrollbar-viewport" style={toCss(snapshot.viewportStyle)}>
            <MasonryScrollbar scrollbar={snapshot.scrollbar} renderScrollbar={renderScrollbar} />
          </div>
        </div>
      )}
      <div className={[ 'virtual-scroll-wrapper', wrapperClassName ?? '' ].filter(Boolean).join(' ')} style={toCss(snapshot.wrapperStyle)} role={snapshot.wrapperRole}>
        {snapshot.renderedCards.map((card) => (
          <div
            key={card.index}
            ref={(node) => masonry.setCardRef(node, card.index)}
            data-index={card.index}
            className={[
              'virtual-scroll-item',
              snapshot.isDebug ? 'virtual-scroll--debug' : '',
            ].filter(Boolean).join(' ')}
            style={toCss(snapshot.getCardStyle(card))}
            role={snapshot.itemRole}
          >
            {renderItem({
              item: card.item,
              index: card.index,
              column: card.column,
              x: card.x,
              y: card.y,
              width: card.width,
              height: card.height,
            })}
            {snapshot.isDebug && (
              <div className="virtual-scroll-debug-info">
                #
                {card.index}
                {' '}
                (
                {Math.round(card.x)}
                ,
                {' '}
                {Math.round(card.y)}
                )
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** React masonry grid with virtualized, responsively re-flowed cards. */
export const VirtualScrollMasonry = forwardRef(VirtualScrollMasonryInner) as <T = unknown>(
  props: VirtualScrollMasonryProps<T> & { ref?: Ref<VirtualScrollMasonryController<T>>; },
) => ReactNode;
