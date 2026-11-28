<script lang="ts" generics="T">
  import type {
    ItemSlotProps,
    RenderedItem,
    VirtualScrollComponentProps,
    VirtualScrollExtension,
    VirtualScrollProps,
  } from '@pdanpdan/virtual-scroll-core';

  import { createRenderModel } from '@pdanpdan/virtual-scroll-core';
  import { ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount } from 'svelte';

  import { createVirtualScrollStore } from './store';

  /** Engine props; `container`/`hostRef` default to this component's host. */
  export let props: VirtualScrollProps<T>;
  /** Extra extensions, fixed for the lifetime of the engine. */
  export let extensions: VirtualScrollExtension<T>[] = [];
  /** Class applied to the scroll container. */
  export let className = '';
  /** Content rendered before the items. */
  export let header: unknown = undefined;
  /** Content rendered after the items. */
  export let footer: unknown = undefined;
  /** Content rendered instead of the items while `loading` is true. */
  export let loadingContent: unknown = undefined;

  let host: HTMLDivElement | undefined;

  const store = createVirtualScrollStore<T>({
    props: () => engineProps(),
    extensions,
  });

  const scrollbars = new VirtualScrollListScrollbars({
    direction: 'vertical',
    virtualScrollbar: undefined,
    isWindowContainer: false,
    renderedWidth: 0,
    renderedHeight: 0,
    scaleX: 1,
    scaleY: 1,
    componentOffset: { x: 0, y: 0 },
    isRtl: false,
    containerId: 'virtual-scroll',
    scrollDetails: {
      displayScrollOffset: { x: 0, y: 0 },
      displayViewportSize: { width: 0, height: 0 },
    },
    scrollToOffset: () => {},
  });

  let scrollbarState: {
    show: boolean;
    vertical: import('@pdanpdan/virtual-scroll-core/internal').VirtualScrollbarView | null;
    horizontal: import('@pdanpdan/virtual-scroll-core/internal').VirtualScrollbarView | null;
  } = { show: false, vertical: null, horizontal: null };

  function engineProps(): VirtualScrollProps<T> {
    return {
      ...props,
      container: props.container ?? host,
      hostRef: host,
    };
  }

  function css(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, letter => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  function slotProps(item: RenderedItem<T>): ItemSlotProps<T> {
    return {
      item: item.item,
      index: item.index,
      offset: item.offset,
      columnRange: store.engine.columnRange.value,
      gap: props.gap ?? 0,
      columnGap: props.columnGap ?? 0,
      getItemAriaProps: () => ({
        'aria-posinset': item.index + 1,
        'aria-setsize': props.items.length,
      }),
      getColumnWidth: store.engine.getColumnWidth,
      getCellAriaProps: (colIndex: number) => ({
        'aria-colindex': colIndex + 1,
      }),
      isSticky: item.isSticky,
      isStickyActive: item.isStickyActive,
      isStickyActiveX: item.isStickyActiveX,
      isStickyActiveY: item.isStickyActiveY,
    };
  }

  // Keep the engine in sync with props and the bound host.
  $: store.setProps(engineProps());

  $: model = createRenderModel<T>({
    props: engineProps(),
    renderedItems: $store.renderedItems,
    renderedVirtualWidth: $store.renderedVirtualWidth,
    renderedVirtualHeight: $store.renderedVirtualHeight,
    isHydrated: $store.isHydrated,
    isRtl: $store.isRtl,
    scrollDetails: $store.scrollDetails,
  });

  $: {
    const snapshot = $store;
    scrollbars.update({
      direction: props.direction ?? 'vertical',
      virtualScrollbar: (props as VirtualScrollComponentProps<T>).virtualScrollbar,
      isWindowContainer: snapshot.isWindowContainer,
      renderedWidth: snapshot.renderedWidth,
      renderedHeight: snapshot.renderedHeight,
      scaleX: snapshot.scaleX,
      scaleY: snapshot.scaleY,
      componentOffset: snapshot.componentOffset,
      isRtl: snapshot.isRtl,
      containerId: 'virtual-scroll',
      scrollDetails: snapshot.scrollDetails,
      scrollToOffset: store.engine.scrollToOffset,
    });
    scrollbarState = {
      show: scrollbars.show,
      vertical: scrollbars.vertical,
      horizontal: scrollbars.horizontal,
    };
  }

  onMount(() => {
    ensureVirtualScrollbarStyles();
    // Bind the host before mounting: the engine attaches its scroll listener to
    // the container that exists at mount time.
    store.setProps(engineProps());
    store.mount();
    return store.destroy;
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -- the scrollport itself must be focusable for keyboard scrolling -->
<div
  bind:this={host}
  class={[ className, scrollbarState.show ? 'virtual-scroll--hide-scrollbar' : '' ].filter(Boolean).join(' ') || undefined}
  style={css(model.containerStyle)}
  role="region"
  aria-label={props.ariaLabel}
  tabindex="0"
>
  {#if scrollbarState.show}
    <div
      aria-hidden="true"
      style="position: sticky; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; block-size: 0; z-index: 30; pointer-events: none; overflow: visible"
    >
      <div
        style="position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: {$store.scrollDetails.displayViewportSize.width}px; block-size: {$store.scrollDetails.displayViewportSize.height}px; transform: translate({-$store.componentOffset.x}px, {-$store.componentOffset.y}px); pointer-events: none"
      >
        {#if scrollbarState.vertical}
          <div
            class={scrollbarState.vertical.trackClass}
            style={css(scrollbarState.vertical.trackStyle)}
            {...scrollbarState.vertical.trackAttrs}
            on:mousedown={scrollbarState.vertical.onTrackMouseDown}
          >
            <div
              class={scrollbarState.vertical.thumbClass}
              style={css(scrollbarState.vertical.thumbStyle)}
              on:pointerdown={scrollbarState.vertical.onThumbPointerDown}
              on:pointermove={scrollbarState.vertical.onThumbPointerMove}
              on:pointerup={scrollbarState.vertical.onThumbPointerUp}
              on:pointercancel={scrollbarState.vertical.onThumbPointerCancel}
              role="presentation"
            ></div>
          </div>
        {/if}
        {#if scrollbarState.horizontal}
          <div
            class={scrollbarState.horizontal.trackClass}
            style={css(scrollbarState.horizontal.trackStyle)}
            {...scrollbarState.horizontal.trackAttrs}
            on:mousedown={scrollbarState.horizontal.onTrackMouseDown}
          >
            <div
              class={scrollbarState.horizontal.thumbClass}
              style={css(scrollbarState.horizontal.thumbStyle)}
              on:pointerdown={scrollbarState.horizontal.onThumbPointerDown}
              on:pointermove={scrollbarState.horizontal.onThumbPointerMove}
              on:pointerup={scrollbarState.horizontal.onThumbPointerUp}
              on:pointercancel={scrollbarState.horizontal.onThumbPointerCancel}
              role="presentation"
            ></div>
          </div>
        {/if}
      </div>
    </div>
  {/if}
  {#if $$slots.header}
    <slot name="header" />
  {:else if header !== undefined}
    {header}
  {/if}
  <div style={css(model.wrapperStyle)} role="list">
    {#if props.loading && ($$slots.loading || loadingContent !== undefined)}
      {#if $$slots.loading}
        <slot name="loading" />
      {:else}
        {loadingContent}
      {/if}
    {:else}
      {#each $store.renderedItems as item (item.index)}
        <div style={css(model.getItemStyle(item))} {...model.getItemAttrs(item)}>
          <slot {item} index={item.index} slotProps={slotProps(item)} />
        </div>
      {/each}
    {/if}
  </div>
  {#if $$slots.footer}
    <slot name="footer" />
  {:else if footer !== undefined}
    {footer}
  {/if}
</div>
