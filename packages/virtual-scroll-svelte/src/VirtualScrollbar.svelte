<script lang="ts">
  import { ensureVirtualScrollbarStyles, VirtualScrollbarViewModel } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount } from 'svelte';

  /** Scroll axis. */
  export let axis: 'vertical' | 'horizontal' = 'vertical';
  /** Total scrollable size (DU). */
  export let totalSize = 0;
  /** Current scroll position (DU). */
  export let position = 0;
  /** Viewport size (DU). */
  export let viewportSize = 0;
  /** Extra class for the track. */
  export let className = '';
  /** Scrolls to a thumb offset (DU). */
  export let scrollToOffset: ((offset: number) => void) | undefined = undefined;
  /** Id of the scroll container this scrollbar controls. */
  export let containerId: string | undefined = undefined;
  /** Whether the container is in RTL mode. */
  export let isRtl = false;
  /** Accessible label for the track. */
  export let ariaLabel: string | undefined = undefined;

  function css(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, letter => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  const model = new VirtualScrollbarViewModel({
    axis,
    totalSize,
    position,
    viewportSize,
    scrollToOffset: offset => scrollToOffset?.(offset),
  });

  let view = model.view;

  $: {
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
    view = model.view;
  }

  onMount(() => ensureVirtualScrollbarStyles());
</script>

<div
  class={[ view.trackClass, className ].filter(Boolean).join(' ')}
  style={css(view.trackStyle)}
  {...view.trackAttrs}
  on:mousedown={view.onTrackMouseDown}
>
  <div
    class={view.thumbClass}
    style={css(view.thumbStyle)}
    on:pointerdown={view.onThumbPointerDown}
    on:pointermove={view.onThumbPointerMove}
    on:pointerup={view.onThumbPointerUp}
    on:pointercancel={view.onThumbPointerCancel}
    role="presentation"
  ></div>
</div>
