<script lang="ts" generics="T">
  import type {
    LoadDetails,
    ScrollDetails,
    VirtualScrollComponentProps,
    VirtualScrollExtension,
  } from '@pdanpdan/virtual-scroll-core';
  import type { VirtualScrollbarView } from '@pdanpdan/virtual-scroll-core/internal';

  import { createVirtualScrollList, ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';
  import { createEventDispatcher, onMount } from 'svelte';
  import { writable } from 'svelte/store';

  /** Engine props; `container`/`hostRef` default to this component's host. */
  export let props: VirtualScrollComponentProps<T>;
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

  const dispatch = createEventDispatcher<{
    scroll: ScrollDetails<T>;
    visibleRangeChange: { start: number; end: number; colStart: number; colEnd: number; };
    itemActivate: { index: number; item: T | undefined; };
    load: { direction: 'vertical' | 'horizontal'; details: LoadDetails; };
  }>();

  const controller = createVirtualScrollList<T>({
    props,
    ...(extensions.length > 0
      ? { extensions }
      : {}),
    onScroll: (details) => dispatch('scroll', details),
    onVisibleRangeChange: (range) => dispatch('visibleRangeChange', range),
    onItemActivate: (index, item) => dispatch('itemActivate', { index, item }),
    onLoad: (direction, details) => dispatch('load', { direction, details }),
  });

  const snapshotStore = writable(controller.getSnapshot());
  const unsubscribe = controller.subscribe(() => {
    snapshotStore.set(controller.getSnapshot());
  });

  /** The overlay scrollbars stay a view over the current snapshot. */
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
    containerId: controller.containerId,
    scrollDetails: {
      displayScrollOffset: { x: 0, y: 0 },
      displayViewportSize: { width: 0, height: 0 },
    },
    scrollToOffset: controller.scrollToOffset,
  });

  let scrollbarState: {
    show: boolean;
    vertical: VirtualScrollbarView | null;
    horizontal: VirtualScrollbarView | null;
  } = { show: false, vertical: null, horizontal: null };

  let host: HTMLElement | undefined;
  let wrapper: HTMLElement | undefined;
  let headerNode: HTMLElement | undefined;
  let footerNode: HTMLElement | undefined;
  let loadingNode: HTMLElement | undefined;

  function css(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, letter => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  function itemAction(node: Element, index: number) {
    controller.setItemRef(node, index);
    return {
      update(nextIndex: number) {
        if (nextIndex === index) {
          return;
        }
        controller.setItemRef(null, index);
        index = nextIndex;
        controller.setItemRef(node, index);
      },
      destroy() {
        controller.setItemRef(null, index);
      },
    };
  }

  // Keep the controller in sync with prop changes.
  $: controller.updateProps({ ...props });

  $: {
    host;
    wrapper;
    headerNode;
    footerNode;
    loadingNode;
    controller.setHost(host ?? null);
    controller.setWrapper(wrapper ?? null);
    controller.setHeader(headerNode ?? null);
    controller.setFooter(footerNode ?? null);
    controller.setLoading(loadingNode ?? null);
  }

  $: {
    const snapshot = $snapshotStore;
    scrollbars.update({
      direction: props.direction ?? 'vertical',
      virtualScrollbar: props.virtualScrollbar,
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
    });
    scrollbarState = {
      show: scrollbars.show,
      vertical: scrollbars.vertical,
      horizontal: scrollbars.horizontal,
    };
  }

  onMount(() => {
    ensureVirtualScrollbarStyles();
    controller.updateProps({ ...props });
    controller.mount();
    return () => {
      unsubscribe();
      controller.unmount();
    };
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -- the scrollport itself must be focusable for keyboard scrolling -->
<svelte:element
  this={$snapshotStore.containerTag}
  bind:this={host}
  id={$snapshotStore.containerId}
  class={[ className, scrollbarState.show ? 'virtual-scroll--hide-scrollbar' : '' ].filter(Boolean).join(' ') || undefined}
  style={css($snapshotStore.containerStyle)}
  role={$snapshotStore.containerRole}
  tabindex="0"
  {...$snapshotStore.rootAriaProps}
  on:keydown={(event: KeyboardEvent) => controller.handleKeyDown(event)}
  on:pointerdown={(event: PointerEvent) => controller.handlePointerDown(event)}
  on:pointermove={(event: PointerEvent) => controller.handlePointerMove(event)}
  on:pointerup={(event: PointerEvent) => controller.handlePointerUp(event)}
  on:pointercancel={(event: PointerEvent) => controller.handlePointerUp(event)}
>
  {#if scrollbarState.show}
    <div
      aria-hidden="true"
      style="position: sticky; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; block-size: 0; z-index: 30; pointer-events: none; overflow: visible"
    >
      <div
        style="position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: {$snapshotStore.scrollDetails.displayViewportSize.width}px; block-size: {$snapshotStore.scrollDetails.displayViewportSize.height}px; transform: translate({-$snapshotStore.componentOffset.x}px, {-$snapshotStore.componentOffset.y}px); pointer-events: none"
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
  {#if $$slots.header || header !== undefined}
    <svelte:element this={$snapshotStore.headerTag} bind:this={headerNode} style={css($snapshotStore.headerStyle)}>
      {#if $$slots.header}
        <slot name="header" />
      {:else}
        {header}
      {/if}
    </svelte:element>
  {/if}
  <svelte:element
    this={$snapshotStore.wrapperTag}
    bind:this={wrapper}
    style={css($snapshotStore.wrapperStyle)}
    role={$snapshotStore.wrapperRole}
    {...$snapshotStore.wrapperAriaProps}
  >
    {#each $snapshotStore.renderedItems as item (item.index)}
      <svelte:element
        this={$snapshotStore.itemTag}
        use:itemAction={item.index}
        style={css(controller.getItemStyle(item))}
        {...controller.getItemAttrs(item.index)}
      >
        <slot
          {item}
          index={item.index}
          isActive={item.index === $snapshotStore.activeIndex}
          columnRange={$snapshotStore.slotColumnRange}
          getColumnWidth={controller.getColumnWidth}
          columnGap={props.columnGap ?? 0}
          slotProps={controller.getItemSlotProps(item)}
        />
      </svelte:element>
    {/each}
  </svelte:element>
  {#if $$slots.loading || loadingContent !== undefined}
    <svelte:element
      this={'div'}
      bind:this={loadingNode}
      style={css($snapshotStore.loadingStyle)}
      aria-live="polite"
      aria-atomic="true"
    >
      {#if $$slots.loading}
        <slot name="loading" />
      {:else}
        {loadingContent}
      {/if}
    </svelte:element>
  {/if}
  {#if $$slots.footer || footer !== undefined}
    <svelte:element this={$snapshotStore.footerTag} bind:this={footerNode} style={css($snapshotStore.footerStyle)}>
      {#if $$slots.footer}
        <slot name="footer" />
      {:else}
        {footer}
      {/if}
    </svelte:element>
  {/if}
</svelte:element>
