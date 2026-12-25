import type { VirtualScrollbarProps } from '@pdanpdan/virtual-scroll-core';
import type { CSSProperties } from 'react';

import { DefaultReactivity } from '@pdanpdan/virtual-scroll-core';
import { ensureVirtualScrollbarStyles, VirtualScrollbarViewModel } from '@pdanpdan/virtual-scroll-core/internal';
import { useEffect, useRef } from 'react';

/** Props accepted by the standalone React scrollbar. */
export interface VirtualScrollbarComponentProps extends VirtualScrollbarProps {
  className?: string;
  style?: CSSProperties;
}

function toStyle(style: Record<string, string | number | undefined>): CSSProperties {
  return style as CSSProperties;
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

/**
 * One-axis scrollbar for React. The track and thumb use the same classes and
 * pointer behavior as the Vue component.
 */
export function VirtualScrollbar(props: VirtualScrollbarComponentProps) {
  ensureVirtualScrollbarStyles();
  const model = useRef<VirtualScrollbarViewModel | null>(null);
  const reactor = useRef<DefaultReactivity | null>(null);
  if (!model.current) {
    reactor.current = new DefaultReactivity();
    model.current = new VirtualScrollbarViewModel(inputOf(props), reactor.current);
  }
  model.current.update(inputOf(props));
  const view = model.current.view;
  const { tabindex, ...trackAttrs } = view.trackAttrs;

  useEffect(() => {
    ensureVirtualScrollbarStyles();
  }, []);

  return (
    <div
      className={[ view.trackClass, props.className ].filter(Boolean).join(' ')}
      style={{
        ...view.trackStyle,
        ...props.style,
      }}
      {...trackAttrs}
      tabIndex={typeof tabindex === 'number'
        ? tabindex
        : undefined}
      onMouseDown={(event) => view.onTrackMouseDown(event.nativeEvent)}
    >
      <div
        className={view.thumbClass}
        style={toStyle(view.thumbStyle)}
        onPointerDown={(event) => view.onThumbPointerDown(event.nativeEvent)}
        onPointerMove={(event) => view.onThumbPointerMove(event.nativeEvent)}
        onPointerUp={(event) => view.onThumbPointerUp(event.nativeEvent)}
        onPointerCancel={(event) => view.onThumbPointerCancel(event.nativeEvent)}
      />
    </div>
  );
}
