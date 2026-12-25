<script lang="ts" generics="T">
  import type {
    VirtualScrollMasonryController,
    VirtualScrollMasonrySnapshot,
  } from '@pdanpdan/virtual-scroll-core/internal';
  import type { VirtualScrollMasonrySvelteProps } from './types';

  import { createMasonryController, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount, untrack } from 'svelte';

  import { createSvelteReactivity } from './reactivity';

  let {
    props,
    className = '',
    wrapperClassName = '',
    onScroll = undefined,
    item,
    scrollbar,
  }: VirtualScrollMasonrySvelteProps<T> = $props();

  ensureVirtualScrollTableStyles();

  const controllerReactor = createSvelteReactivity();
  const controller: VirtualScrollMasonryController<T> = untrack(() => createMasonryController<T>({
    props,
    onScroll: (details) => onScroll?.(details),
  }, controllerReactor));

  let snapshot = $state.raw<VirtualScrollMasonrySnapshot<T>>(controller.getSnapshot());

  $effect.pre(() => {
    controller.updateProps({ ...props });
  });

  function css(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, letter => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  function hostAttachment(node: Element) {
    controller.setHost(node as HTMLElement);
    return () => controller.setHost(null);
  }

  function cardAttachment(index: number) {
    return (node: Element) => {
      controller.setCardRef(node, index);
      return () => controller.setCardRef(null, index);
    };
  }

  onMount(() => {
    const unsubscribe = controller.subscribe(() => {
      snapshot = controller.getSnapshot();
    });
    controller.mount();
    return () => {
      unsubscribe();
      controller.unmount();
    };
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -- the scrollport itself must be focusable for keyboard scrolling -->
<div
  {@attach hostAttachment}
  id={snapshot.containerId}
  class={[ 'virtual-scroll-container', 'virtual-scroll--vertical', 'virtual-scroll--masonry', props.virtualScrollbar === true ? 'virtual-scroll--hide-scrollbar' : '', className ].filter(Boolean).join(' ')}
  style="position:relative;block-size:100%;inline-size:100%"
  tabindex="0"
  role={snapshot.containerRole}
  {...snapshot.rootAriaProps}
>
  {#if snapshot.scrollbar}
    <div class="virtual-scroll-scrollbar-container" aria-hidden="true">
      <div class="virtual-scroll-scrollbar-viewport" style={css(snapshot.viewportStyle)}>
        {#if scrollbar}
          {@render scrollbar({ scrollbar: snapshot.scrollbar })}
        {:else}
          <div class={snapshot.scrollbar.trackClass} style={css(snapshot.scrollbar.trackStyle)} {...snapshot.scrollbar.trackAttrs} onmousedown={snapshot.scrollbar.onTrackClick}>
            <div role="presentation" class={snapshot.scrollbar.thumbClass} style={css(snapshot.scrollbar.thumbStyle)} onpointerdown={snapshot.scrollbar.onThumbPointerDown} onpointermove={snapshot.scrollbar.onThumbPointerMove} onpointerup={snapshot.scrollbar.onThumbPointerUp} onpointercancel={snapshot.scrollbar.onThumbPointerCancel}></div>
          </div>
        {/if}
      </div>
    </div>
  {/if}

  <div class={[ 'virtual-scroll-wrapper', wrapperClassName ].filter(Boolean).join(' ')} style={css(snapshot.wrapperStyle)} role={snapshot.wrapperRole}>
    {#each snapshot.renderedCards as card (card.index)}
      <div
        {@attach cardAttachment(card.index)}
        data-index={card.index}
        class={[ 'virtual-scroll-item', snapshot.isDebug ? 'virtual-scroll--debug' : '' ].filter(Boolean).join(' ')}
        style={css(snapshot.getCardStyle(card))}
        role={snapshot.itemRole}
      >
        {@render item?.({ item: card.item, index: card.index, column: card.column, x: card.x, y: card.y, width: card.width, height: card.height })}
        {#if snapshot.isDebug}
          <div class="virtual-scroll-debug-info">#{card.index} ({Math.round(card.x)}, {Math.round(card.y)})</div>
        {/if}
      </div>
    {/each}
  </div>
</div>
