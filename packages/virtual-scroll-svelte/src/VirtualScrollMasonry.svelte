<script lang="ts" generics="T">
  import type {
    MasonryScrollDetails,
    VirtualScrollMasonryComponentProps,
  } from '@pdanpdan/virtual-scroll-core';
  import type {
    VirtualScrollMasonryController,
    VirtualScrollMasonrySnapshot,
  } from '@pdanpdan/virtual-scroll-core/internal';

  import { createVirtualScrollMasonryComponent, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount } from 'svelte';

  /** Masonry props; `hostRef` defaults to this component's host. */
  export let props: VirtualScrollMasonryComponentProps<T>;
  /** Class applied to the scroll container. */
  export let className = '';
  /** Class applied to the card wrapper. */
  export let wrapperClassName = '';
  /** Called after every scroll. */
  export let onScroll: ((details: MasonryScrollDetails<T>) => void) | undefined = undefined;

  ensureVirtualScrollTableStyles();

  let host: HTMLElement | undefined;

  const controller: VirtualScrollMasonryController<T> = createVirtualScrollMasonryComponent<T>({
    props,
    onScroll: (details) => onScroll?.(details),
  });

  let snapshot: VirtualScrollMasonrySnapshot<T> = controller.getSnapshot();

  $: controller.updateProps(props);
  $: controller.setHost(host ?? null);

  function css(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, letter => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  function cardRef(node: HTMLElement, index: number) {
    controller.setCardRef(node, index);
    return {
      destroy() {
        controller.setCardRef(null, index);
      },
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
  bind:this={host}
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
        {#if $$slots.scrollbar}
          <slot name="scrollbar" scrollbar={snapshot.scrollbar} />
        {:else}
          <div class={snapshot.scrollbar.trackClass} style={css(snapshot.scrollbar.trackStyle)} {...snapshot.scrollbar.trackAttrs} on:mousedown={snapshot.scrollbar.onTrackClick}>
            <div role="presentation" class={snapshot.scrollbar.thumbClass} style={css(snapshot.scrollbar.thumbStyle)} on:pointerdown={snapshot.scrollbar.onThumbPointerDown} on:pointermove={snapshot.scrollbar.onThumbPointerMove} on:pointerup={snapshot.scrollbar.onThumbPointerUp} on:pointercancel={snapshot.scrollbar.onThumbPointerCancel}></div>
          </div>
        {/if}
      </div>
    </div>
  {/if}

  <div class={[ 'virtual-scroll-wrapper', wrapperClassName ].filter(Boolean).join(' ')} style={css(snapshot.wrapperStyle)} role={snapshot.wrapperRole}>
    {#each snapshot.renderedCards as card (card.index)}
      <div
        use:cardRef={card.index}
        data-index={card.index}
        class={[ 'virtual-scroll-item', snapshot.isDebug ? 'virtual-scroll--debug' : '' ].filter(Boolean).join(' ')}
        style={css(snapshot.getCardStyle(card))}
        role={snapshot.itemRole}
      >
        <slot name="item" item={card.item} index={card.index} column={card.column} x={card.x} y={card.y} width={card.width} height={card.height} />
        {#if snapshot.isDebug}
          <div class="virtual-scroll-debug-info">#{card.index} ({Math.round(card.x)}, {Math.round(card.y)})</div>
        {/if}
      </div>
    {/each}
  </div>
</div>
