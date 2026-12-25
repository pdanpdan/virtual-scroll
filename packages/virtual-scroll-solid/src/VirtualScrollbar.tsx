import type { VirtualScrollbarProps } from '@pdanpdan/virtual-scroll-core';
import type { JSX } from '@solidjs/web';

import { DefaultReactivity } from '@pdanpdan/virtual-scroll-core';
import { ensureVirtualScrollbarStyles, VirtualScrollbarViewModel } from '@pdanpdan/virtual-scroll-core/internal';
import { createEffect, createSignal, onSettled } from 'solid-js';

/** Props accepted by the standalone Solid scrollbar. */
export interface VirtualScrollbarComponentProps extends VirtualScrollbarProps {
  class?: string;
  style?: JSX.CSSProperties;
}

function inputOf(props: VirtualScrollbarComponentProps) {
  return {
    axis: props.axis ?? 'vertical',
    totalSize: props.totalSize,
    position: props.position,
    viewportSize: props.viewportSize,
    containerId: props.containerId,
    isRtl: props.isRtl ?? false,
    ariaLabel: props.ariaLabel,
    scrollToOffset: (offset: number) => props.scrollToOffset?.(offset),
  };
}

/** One-axis scrollbar for Solid. */
export function VirtualScrollbar(props: VirtualScrollbarComponentProps) {
  const reactor = new DefaultReactivity();
  const model = new VirtualScrollbarViewModel(inputOf(props), reactor);
  const [ view, setView ] = createSignal(model.view);

  createEffect(() => inputOf(props), (input) => {
    model.update(input);
    setView(model.view);
  });

  onSettled(() => ensureVirtualScrollbarStyles());

  return (
    <div
      class={[ view().trackClass, props.class ].filter(Boolean).join(' ')}
      style={{
        ...view().trackStyle,
        ...props.style,
      }}
      {...view().trackAttrs}
      onMouseDown={(event) => view().onTrackMouseDown(event)}
    >
      <div
        class={view().thumbClass}
        style={view().thumbStyle}
        onPointerDown={(event) => view().onThumbPointerDown(event)}
        onPointerMove={(event) => view().onThumbPointerMove(event)}
        onPointerUp={(event) => view().onThumbPointerUp(event)}
        onPointerCancel={(event) => view().onThumbPointerCancel(event)}
      />
    </div>
  );
}
