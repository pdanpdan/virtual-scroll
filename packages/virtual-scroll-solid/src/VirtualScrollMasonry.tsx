import type { MasonryScrollDetails, VirtualScrollMasonryComponentProps } from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollMasonryScrollbar, VirtualScrollMasonrySnapshot } from '@pdanpdan/virtual-scroll-core/internal';
import type { JSX } from '@solidjs/web';

import { createMasonryController, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
import { createEffect, createSignal, For, onSettled } from 'solid-js';

import { createSolidReactivity } from './reactivity';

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

/** Props accepted by the Solid masonry component. */
export interface VirtualScrollMasonryProps<T = unknown> extends VirtualScrollMasonryComponentProps<T> {
  /** Renders one card. */
  renderItem: (slot: VirtualScrollMasonryItemSlot<T>) => JSX.Element;
  /** Custom scrollbar renderer; defaults to the built-in track and thumb. */
  renderScrollbar?: (scrollbar: VirtualScrollMasonryScrollbar) => JSX.Element;
  /** Class applied to the scroll container. */
  class?: string;
  /** Inline style merged over the computed container style. */
  style?: JSX.CSSProperties;
  /** Class applied to the card wrapper. */
  wrapperClass?: string;
  /** Called after every scroll. */
  onScroll?: (details: MasonryScrollDetails<T>) => void;
}

function styleString(style: Record<string, string | number | undefined>): string {
  return Object.entries(style)
    .filter(([ , value ]) => value !== undefined)
    .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
    .join(';');
}

/** Solid masonry grid with virtualized, responsively re-flowed cards. */
export function VirtualScrollMasonry<T = unknown>(props: VirtualScrollMasonryProps<T>): JSX.Element {
  const engineProps = (): VirtualScrollMasonryComponentProps<T> => {
    const next = { ...props } as Record<string, unknown>;
    for (const key of [
      'renderItem',
      'renderScrollbar',
      'class',
      'style',
      'wrapperClass',
      'onScroll',
    ]) {
      delete next[ key ];
    }
    return next as unknown as VirtualScrollMasonryComponentProps<T>;
  };

  ensureVirtualScrollTableStyles();
  const reactor = createSolidReactivity();
  const controller = createMasonryController<T>({
    props: engineProps(),
    onScroll: (details) => props.onScroll?.(details),
  }, reactor);

  const [ snapshot, setSnapshot ] = createSignal<VirtualScrollMasonrySnapshot<T>>(controller.getSnapshot());

  createEffect(() => engineProps(), (next) => controller.updateProps(next));

  onSettled(() => {
    const unsubscribe = controller.subscribe(() => setSnapshot(controller.getSnapshot()));
    controller.mount();
    return () => {
      unsubscribe();
      controller.unmount();
    };
  });

  return (
    <div
      ref={(node) => controller.setHost(node)}
      id={snapshot().containerId}
      class={[
        'virtual-scroll-container',
        'virtual-scroll--vertical',
        'virtual-scroll--masonry',
        engineProps().virtualScrollbar === true
          ? 'virtual-scroll--hide-scrollbar'
          : '',
        props.class ?? '',
      ].filter(Boolean).join(' ')}
      style={styleString({
        position: 'relative',
        blockSize: '100%',
        inlineSize: '100%',
        ...(props.style as Record<string, string | number | undefined> ?? {}),
      })}
      tabindex="0"
      role={snapshot().containerRole as never}
      {...snapshot().rootAriaProps}
    >
      {snapshot().scrollbar && (
        <div class="virtual-scroll-scrollbar-container" aria-hidden="true">
          <div class="virtual-scroll-scrollbar-viewport" style={styleString(snapshot().viewportStyle)}>
            {props.renderScrollbar?.(snapshot().scrollbar!)}
            {!props.renderScrollbar && (
              <div
                {...snapshot().scrollbar!.trackAttrs}
                class={snapshot().scrollbar!.trackClass}
                style={styleString(snapshot().scrollbar!.trackStyle)}
                onMouseDown={snapshot().scrollbar!.onTrackClick}
              >
                <div
                  role="presentation"
                  class={snapshot().scrollbar!.thumbClass}
                  style={styleString(snapshot().scrollbar!.thumbStyle)}
                  onPointerDown={snapshot().scrollbar!.onThumbPointerDown}
                  onPointerMove={snapshot().scrollbar!.onThumbPointerMove}
                  onPointerUp={snapshot().scrollbar!.onThumbPointerUp}
                  onPointerCancel={snapshot().scrollbar!.onThumbPointerCancel}
                />
              </div>
            )}
          </div>
        </div>
      )}
      <div class={[ 'virtual-scroll-wrapper', props.wrapperClass ?? '' ].filter(Boolean).join(' ')} style={styleString(snapshot().wrapperStyle)} role={snapshot().wrapperRole as never}>
        <For each={snapshot().renderedCards}>
          {(card) => (
            <div
              ref={(node) => controller.setCardRef(node, card.index)}
              data-index={card.index}
              class={[
                'virtual-scroll-item',
                snapshot().isDebug
                  ? 'virtual-scroll--debug'
                  : '',
              ].filter(Boolean).join(' ')}
              style={styleString(snapshot().getCardStyle(card))}
              role={snapshot().itemRole as never}
            >
              {props.renderItem({
                item: card.item,
                index: card.index,
                column: card.column,
                x: card.x,
                y: card.y,
                width: card.width,
                height: card.height,
              })}
              {snapshot().isDebug && (
                <div class="virtual-scroll-debug-info">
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
          )}
        </For>
      </div>
    </div>
  );
}
