<script lang="ts">
  import type { VirtualScrollbarSvelteProps } from './types';

  import { DefaultReactivity } from '@pdanpdan/virtual-scroll-core';
  import { ensureVirtualScrollbarStyles, VirtualScrollbarViewModel } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount, untrack } from 'svelte';

  let {
    axis = 'vertical',
    totalSize = 0,
    position = 0,
    viewportSize = 0,
    className = '',
    scrollToOffset = undefined,
    containerId = undefined,
    isRtl = false,
    ariaLabel = undefined,
  }: VirtualScrollbarSvelteProps = $props();

  function css(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, letter => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  const reactor = new DefaultReactivity();
  const model = untrack(() => new VirtualScrollbarViewModel({
    axis,
    totalSize,
    position,
    viewportSize,
    scrollToOffset: offset => scrollToOffset?.(offset),
  }, reactor));

  const view = $derived.by(() => {
    model.update({
      axis,
      totalSize,
      position,
      viewportSize,
      containerId,
      isRtl,
      ariaLabel,
      scrollToOffset: offset => scrollToOffset?.(offset),
    });
    return model.view;
  });

  onMount(() => ensureVirtualScrollbarStyles());
</script>

<div
  class={[ view.trackClass, className ].filter(Boolean).join(' ')}
  style={css(view.trackStyle)}
  {...view.trackAttrs}
  onmousedown={view.onTrackMouseDown}
>
  <div
    class={view.thumbClass}
    style={css(view.thumbStyle)}
    onpointerdown={view.onThumbPointerDown}
    onpointermove={view.onThumbPointerMove}
    onpointerup={view.onThumbPointerUp}
    onpointercancel={view.onThumbPointerCancel}
    role="presentation"
  ></div>
</div>
