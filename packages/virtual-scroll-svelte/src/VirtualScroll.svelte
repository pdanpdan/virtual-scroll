<script lang="ts" generics="T">
  import type { VirtualScrollbarView } from '@pdanpdan/virtual-scroll-core/internal';
  import type { VirtualScrollSvelteProps } from './types';

  import { createListController, ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount, untrack } from 'svelte';

  import { createSvelteReactivity } from './reactivity';

  let {
    props,
    extensions = [],
    className = '',
    headerContent = undefined,
    footerContent = undefined,
    loadingContent = undefined,
    onScroll,
    onVisibleRangeChange,
    onItemActivate,
    onLoad,
    item,
    header,
    footer,
    loading,
  }: VirtualScrollSvelteProps<T> = $props();

  const controllerReactor = createSvelteReactivity();
  const controller = untrack(() => createListController<T>({
    props,
    ...(extensions.length > 0
      ? { extensions }
      : {}),
    onScroll: (details) => onScroll?.(details),
    onVisibleRangeChange: (range) => onVisibleRangeChange?.(range),
    onItemActivate: (index, item) => onItemActivate?.(index, item),
    onLoad: (direction, details) => onLoad?.(direction, details),
  }, controllerReactor));

  let snapshot = $state.raw(controller.getSnapshot());
  const unsubscribe = controller.subscribe(() => {
    snapshot = controller.getSnapshot();
  });

  /** The overlay scrollbars stay a view over the current snapshot. */
  const reactor = createSvelteReactivity();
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
  }, reactor);

  const scrollbarState = $derived.by(() => {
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
    return {
      show: scrollbars.show,
      vertical: scrollbars.vertical,
      horizontal: scrollbars.horizontal,
    } satisfies {
      show: boolean;
      vertical: VirtualScrollbarView | null;
      horizontal: VirtualScrollbarView | null;
    };
  });

  // Keep the controller in sync with prop changes.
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

  function wrapperAttachment(node: Element) {
    controller.setWrapper(node as HTMLElement);
    return () => controller.setWrapper(null);
  }

  function headerAttachment(node: Element) {
    controller.setHeader(node as HTMLElement);
    return () => controller.setHeader(null);
  }

  function footerAttachment(node: Element) {
    controller.setFooter(node as HTMLElement);
    return () => controller.setFooter(null);
  }

  function loadingAttachment(node: Element) {
    controller.setLoading(node as HTMLElement);
    return () => controller.setLoading(null);
  }

  function itemAttachment(index: number) {
    return (node: Element) => {
      controller.setItemRef(node, index);
      return () => controller.setItemRef(null, index);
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
  this={snapshot.containerTag}
  {@attach hostAttachment}
  id={snapshot.containerId}
  class={[ className, scrollbarState.show ? 'virtual-scroll--hide-scrollbar' : '' ].filter(Boolean).join(' ') || undefined}
  style={css(snapshot.containerStyle)}
  role={snapshot.containerRole}
  tabindex="0"
  {...snapshot.rootAriaProps}
  onkeydown={(event: KeyboardEvent) => controller.handleKeyDown(event)}
  onpointerdown={(event: PointerEvent) => controller.handlePointerDown(event)}
  onpointermove={(event: PointerEvent) => controller.handlePointerMove(event)}
  onpointerup={(event: PointerEvent) => controller.handlePointerUp(event)}
  onpointercancel={(event: PointerEvent) => controller.handlePointerUp(event)}
>
  {#if scrollbarState.show}
    <div
      aria-hidden="true"
      style="position: sticky; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; block-size: 0; z-index: 30; pointer-events: none; overflow: visible"
    >
      <div
        style="position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: {snapshot.scrollDetails.displayViewportSize.width}px; block-size: {snapshot.scrollDetails.displayViewportSize.height}px; transform: translate({-snapshot.componentOffset.x}px, {-snapshot.componentOffset.y}px); pointer-events: none"
      >
        {#if scrollbarState.vertical}
          <div
            class={scrollbarState.vertical.trackClass}
            style={css(scrollbarState.vertical.trackStyle)}
            {...scrollbarState.vertical.trackAttrs}
            onmousedown={scrollbarState.vertical.onTrackMouseDown}
          >
            <div
              class={scrollbarState.vertical.thumbClass}
              style={css(scrollbarState.vertical.thumbStyle)}
              onpointerdown={scrollbarState.vertical.onThumbPointerDown}
              onpointermove={scrollbarState.vertical.onThumbPointerMove}
              onpointerup={scrollbarState.vertical.onThumbPointerUp}
              onpointercancel={scrollbarState.vertical.onThumbPointerCancel}
              role="presentation"
            ></div>
          </div>
        {/if}
        {#if scrollbarState.horizontal}
          <div
            class={scrollbarState.horizontal.trackClass}
            style={css(scrollbarState.horizontal.trackStyle)}
            {...scrollbarState.horizontal.trackAttrs}
            onmousedown={scrollbarState.horizontal.onTrackMouseDown}
          >
            <div
              class={scrollbarState.horizontal.thumbClass}
              style={css(scrollbarState.horizontal.thumbStyle)}
              onpointerdown={scrollbarState.horizontal.onThumbPointerDown}
              onpointermove={scrollbarState.horizontal.onThumbPointerMove}
              onpointerup={scrollbarState.horizontal.onThumbPointerUp}
              onpointercancel={scrollbarState.horizontal.onThumbPointerCancel}
              role="presentation"
            ></div>
          </div>
        {/if}
      </div>
    </div>
  {/if}
  {#if header || headerContent !== undefined}
    <svelte:element this={snapshot.headerTag} {@attach headerAttachment} style={css(snapshot.headerStyle)}>
      {#if header}
        {@render header()}
      {:else}
        {headerContent}
      {/if}
    </svelte:element>
  {/if}
  <svelte:element
    this={snapshot.wrapperTag}
    {@attach wrapperAttachment}
    style={css(snapshot.wrapperStyle)}
    role={snapshot.wrapperRole}
    {...snapshot.wrapperAriaProps}
  >
    {#each snapshot.renderedItems as entry (entry.index)}
      <svelte:element
        this={snapshot.itemTag}
        {@attach itemAttachment(entry.index)}
        style={css(controller.getItemStyle(entry))}
        {...controller.getItemAttrs(entry.index)}
      >
        {#if item}
          {@render item({
            item: entry,
            index: entry.index,
            isActive: entry.index === snapshot.activeIndex,
            columnRange: snapshot.slotColumnRange,
            getColumnWidth: controller.getColumnWidth,
            columnGap: props.columnGap ?? 0,
            slotProps: controller.getItemSlotProps(entry),
          })}
        {/if}
      </svelte:element>
    {/each}
  </svelte:element>
  {#if loading || loadingContent !== undefined}
    <svelte:element
      this={'div'}
      {@attach loadingAttachment}
      style={css(snapshot.loadingStyle)}
      aria-live="polite"
      aria-atomic="true"
    >
      {#if loading}
        {@render loading()}
      {:else}
        {loadingContent}
      {/if}
    </svelte:element>
  {/if}
  {#if footer || footerContent !== undefined}
    <svelte:element this={snapshot.footerTag} {@attach footerAttachment} style={css(snapshot.footerStyle)}>
      {#if footer}
        {@render footer()}
      {:else}
        {footerContent}
      {/if}
    </svelte:element>
  {/if}
</svelte:element>
