<script lang="ts" generics="T">
  import type {
    ItemSlotProps,
    LoadDetails,
    ScrollDetails,
    VirtualScrollTableComponentProps,
  } from '@pdanpdan/virtual-scroll-core';
  import type {
    VirtualScrollTableController,
    VirtualScrollTableScrollbar,
    VirtualScrollTableSnapshot,
  } from '@pdanpdan/virtual-scroll-core/internal';

  import { createVirtualScrollTable, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount } from 'svelte';

  /** Table props; the component owns its semantic tags. */
  export let props: VirtualScrollTableComponentProps<T>;
  /** Class applied to the scroll container. */
  export let className = '';
  /** Class applied to the tbody wrapper. */
  export let wrapperClassName = '';
  /** Called after every scroll with the current details. */
  export let onScroll: ((details: ScrollDetails<T>) => void) | undefined = undefined;
  /** Called when the visible range changes. */
  export let onVisibleRangeChange: ((range: { start: number; end: number; colStart: number; colEnd: number; }) => void) | undefined = undefined;
  /** Called when an infinite-loading threshold is crossed. */
  export let onLoad: ((direction: 'vertical' | 'horizontal', details: LoadDetails) => void) | undefined = undefined;
  /** Called when a row is activated from the keyboard. */
  export let onItemActivate: ((index: number, item: T | undefined) => void) | undefined = undefined;

  ensureVirtualScrollTableStyles();

  let host: HTMLElement | undefined;
  let wrapper: HTMLElement | undefined;
  let headerRef: HTMLElement | undefined;
  let footerRef: HTMLElement | undefined;
  let loadingRef: HTMLElement | undefined;
  let flowTable: HTMLElement | undefined;

  const controller: VirtualScrollTableController<T> = createVirtualScrollTable<T>({
    props,
    onScroll: (details) => onScroll?.(details),
    onVisibleRangeChange: (range) => onVisibleRangeChange?.(range),
    onLoad: (direction, details) => onLoad?.(direction, details),
    onItemActivate: (index, item) => onItemActivate?.(index, item),
  });

  let snapshot: VirtualScrollTableSnapshot<T> = controller.getSnapshot();

  $: controller.updateProps(props);
  $: direction = props.direction ?? 'vertical';
  $: {
    host;
    wrapper;
    headerRef;
    footerRef;
    loadingRef;
    flowTable;
    controller.setHost(host ?? null);
    controller.setWrapper(wrapper ?? null);
    controller.setHeader(headerRef ?? null);
    controller.setFooter(footerRef ?? null);
    controller.setLoading(loadingRef ?? null);
    controller.setFlowTable(flowTable ?? null);
  }

  function css(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, letter => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  function itemRef(node: HTMLElement, index: number) {
    controller.setItemRef(node, index);
    return {
      destroy() {
        controller.setItemRef(null, index);
      },
    };
  }

  function headerAction(node: HTMLElement) {
    headerRef = node;
    controller.setHeader(node);
    return {
      destroy() {
        headerRef = undefined;
        controller.setHeader(null);
      },
    };
  }

  function footerAction(node: HTMLElement) {
    footerRef = node;
    controller.setFooter(node);
    return {
      destroy() {
        footerRef = undefined;
        controller.setFooter(null);
      },
    };
  }

  function loadingAction(node: HTMLElement) {
    loadingRef = node;
    controller.setLoading(node);
    return {
      destroy() {
        loadingRef = undefined;
        controller.setLoading(null);
      },
    };
  }

  function flowTableAction(node: HTMLElement) {
    flowTable = node;
    controller.setFlowTable(node);
    return {
      destroy() {
        flowTable = undefined;
        controller.setFlowTable(null);
      },
    };
  }

  function rootClass(state: VirtualScrollTableSnapshot<T>): string {
    return [
      'virtual-scroll-container',
      `virtual-scroll--${ direction }`,
      state.isHydrated ? 'virtual-scroll--hydrated' : '',
      state.isWindowContainer ? 'virtual-scroll--window' : '',
      !state.isFlowTable ? 'virtual-scroll--table' : '',
      state.isFlowTable ? 'virtual-scroll--flow' : '',
      state.flowColgroup ? 'virtual-scroll--flow-fixed' : '',
      state.showVirtualScrollbars ? 'virtual-scroll--hide-scrollbar' : '',
      className,
    ].filter(Boolean).join(' ');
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
<svelte:element
  this={snapshot.containerTag}
  bind:this={host}
  id={snapshot.containerId}
  class={rootClass(snapshot)}
  style={css(snapshot.containerStyle)}
  tabindex="0"
  {...snapshot.rootAriaProps}
  {...snapshot.wrapperAriaProps}
  on:keydown={(event: KeyboardEvent) => controller.handleKeyDown(event)}
  on:pointerdown={(event: PointerEvent) => controller.handlePointerDown(event)}
  on:pointermove={(event: PointerEvent) => controller.handlePointerMove(event)}
  on:pointerup={(event: PointerEvent) => controller.handlePointerUp(event)}
  on:pointercancel={(event: PointerEvent) => controller.handlePointerUp(event)}
>
  {#if snapshot.showVirtualScrollbars}
    <div class="virtual-scroll-scrollbar-container" aria-hidden="true">
      <div
        class="virtual-scroll-scrollbar-viewport"
        style={css({
          inlineSize: `${ snapshot.scrollDetails.displayViewportSize.width }px`,
          blockSize: `${ snapshot.scrollDetails.displayViewportSize.height }px`,
          insetInlineStart: `${ -snapshot.scrollbarOffset.x }px`,
          insetBlockStart: `${ -snapshot.scrollbarOffset.y }px`,
          '--vsi-scrollbar-has-cross-gap': direction === 'both' ? 1 : 0,
        })}
      >
        {#if snapshot.verticalScrollbar}
          {#if $$slots.scrollbar}
            <slot name="scrollbar" scrollbar={snapshot.verticalScrollbar} />
          {:else}
            <div class={snapshot.verticalScrollbar.trackClass} style={css(snapshot.verticalScrollbar.trackStyle)} {...snapshot.verticalScrollbar.trackAttrs} on:mousedown={snapshot.verticalScrollbar.onTrackClick}>
              <div role="presentation" class={snapshot.verticalScrollbar.thumbClass} style={css(snapshot.verticalScrollbar.thumbStyle)} on:pointerdown={snapshot.verticalScrollbar.onThumbPointerDown} on:pointermove={snapshot.verticalScrollbar.onThumbPointerMove} on:pointerup={snapshot.verticalScrollbar.onThumbPointerUp} on:pointercancel={snapshot.verticalScrollbar.onThumbPointerCancel}></div>
            </div>
          {/if}
        {/if}
        {#if snapshot.horizontalScrollbar}
          {#if $$slots.scrollbar}
            <slot name="scrollbar" scrollbar={snapshot.horizontalScrollbar} />
          {:else}
            <div class={snapshot.horizontalScrollbar.trackClass} style={css(snapshot.horizontalScrollbar.trackStyle)} {...snapshot.horizontalScrollbar.trackAttrs} on:mousedown={snapshot.horizontalScrollbar.onTrackClick}>
              <div role="presentation" class={snapshot.horizontalScrollbar.thumbClass} style={css(snapshot.horizontalScrollbar.thumbStyle)} on:pointerdown={snapshot.horizontalScrollbar.onThumbPointerDown} on:pointermove={snapshot.horizontalScrollbar.onThumbPointerMove} on:pointerup={snapshot.horizontalScrollbar.onThumbPointerUp} on:pointercancel={snapshot.horizontalScrollbar.onThumbPointerCancel}></div>
            </div>
          {/if}
        {/if}
        {#if snapshot.tableHorizontalScrollbar}
          {#if $$slots.scrollbar}
            <slot name="scrollbar" scrollbar={snapshot.tableHorizontalScrollbar} />
          {:else}
            <div class={snapshot.tableHorizontalScrollbar.trackClass} style={css(snapshot.tableHorizontalScrollbar.trackStyle)} {...snapshot.tableHorizontalScrollbar.trackAttrs} on:mousedown={snapshot.tableHorizontalScrollbar.onTrackClick}>
              <div role="presentation" class={snapshot.tableHorizontalScrollbar.thumbClass} style={css(snapshot.tableHorizontalScrollbar.thumbStyle)} on:pointerdown={snapshot.tableHorizontalScrollbar.onThumbPointerDown} on:pointermove={snapshot.tableHorizontalScrollbar.onThumbPointerMove} on:pointerup={snapshot.tableHorizontalScrollbar.onThumbPointerUp} on:pointercancel={snapshot.tableHorizontalScrollbar.onThumbPointerCancel}></div>
            </div>
          {/if}
        {/if}
      </div>
    </div>
  {/if}

  {#if snapshot.isFlowTable}
    <table
      use:flowTableAction
      class={[ 'virtual-scroll-flow-table', 'virtual-scroll--flow', snapshot.flowColgroup ? 'virtual-scroll--flow-fixed' : '' ].filter(Boolean).join(' ')}
      style={css(snapshot.flowTableStyle)}
    >
      {#if snapshot.flowColgroup}
        <colgroup>
          {#each snapshot.flowColgroup as width}
            <col style={`width:${ width }px`} />
          {/each}
        </colgroup>
      {/if}
      {#if $$slots.header}
        <thead use:headerAction class={[ 'virtual-scroll-header', props.stickyHeader ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
          <slot name="header" />
        </thead>
      {/if}
      <tbody bind:this={wrapper} class={[ 'virtual-scroll-wrapper', wrapperClassName ].filter(Boolean).join(' ')} style={css(snapshot.wrapperStyle)}>
        {#if snapshot.flowSpacers && snapshot.flowSpacers.top > 0}
          <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow"><td style={`height:px`}></td></tr>
        {/if}
        {#each snapshot.renderedItems as item (item.index)}
          <tr
            use:itemRef={item.index}
            class={[
              'virtual-scroll-item',
              item.isStickyActive ? 'virtual-scroll--sticky' : '',
              item.index === snapshot.activeIndex ? 'virtual-scroll--active' : '',
              snapshot.isDebug ? 'virtual-scroll--debug' : '',
            ].filter(Boolean).join(' ')}
            style={css(snapshot.getItemStyle(item, true))}
            {...snapshot.getItemAttrs(item.index)}
          >
            <slot name="item" item={item.item} index={item.index} slotProps={snapshot.getItemSlotProps(item)} isActive={item.index === snapshot.activeIndex} />
            {#if snapshot.isDebug}<td class="virtual-scroll-debug-info">#{item.index} ({Math.round(item.offset.x)}, {Math.round(item.offset.y)})</td>{/if}
          </tr>
        {/each}
        {#if snapshot.flowSpacers && snapshot.flowSpacers.bottom > 0}
          <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow"><td style={`height:px`}></td></tr>
        {/if}
        {#if $$slots.loading}
          <tr use:loadingAction class={[ 'virtual-scroll-loading', props.loading ? '' : 'virtual-scroll-loading--hidden' ].filter(Boolean).join(' ')} aria-live="polite" aria-atomic="true"><td style={css(snapshot.loadingStyle)}><slot name="loading" /></td></tr>
        {/if}
      </tbody>
      {#if $$slots.footer}
        <tfoot use:footerAction class={[ 'virtual-scroll-footer', props.stickyFooter ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
          <slot name="footer" />
        </tfoot>
      {/if}
    </table>
  {:else}
    {#if $$slots.header}
      <thead use:headerAction class={[ 'virtual-scroll-header', props.stickyHeader ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
        <slot name="header" />
      </thead>
    {/if}
    <tbody bind:this={wrapper} class={[ 'virtual-scroll-wrapper', wrapperClassName ].filter(Boolean).join(' ')} style={css(snapshot.wrapperStyle)}>
      <tr class="virtual-scroll-spacer" style={css(snapshot.spacerStyle)}><td style="padding:0;border:none;height:inherit"></td></tr>
      {#each snapshot.renderedItems as item (item.index)}
        <tr
          use:itemRef={item.index}
          class={[
            'virtual-scroll-item',
            item.isStickyActive ? 'virtual-scroll--sticky' : '',
            item.index === snapshot.activeIndex ? 'virtual-scroll--active' : '',
            snapshot.isDebug ? 'virtual-scroll--debug' : '',
          ].filter(Boolean).join(' ')}
          style={css(snapshot.getItemStyle(item, false))}
          {...snapshot.getItemAttrs(item.index)}
        >
          <slot name="item" item={item.item} index={item.index} slotProps={snapshot.getItemSlotProps(item)} isActive={item.index === snapshot.activeIndex} />
          {#if snapshot.isDebug}<td class="virtual-scroll-debug-info">#{item.index} ({Math.round(item.offset.x)}, {Math.round(item.offset.y)})</td>{/if}
        </tr>
      {/each}
      {#if $$slots.loading}
        <tr use:loadingAction class={[ 'virtual-scroll-loading', props.loading ? '' : 'virtual-scroll-loading--hidden' ].filter(Boolean).join(' ')} aria-live="polite" aria-atomic="true"><td style={css(snapshot.loadingStyle)}><slot name="loading" /></td></tr>
      {/if}
    </tbody>
    {#if $$slots.footer}
      <tfoot use:footerAction class={[ 'virtual-scroll-footer', props.stickyFooter ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
        <slot name="footer" />
      </tfoot>
    {/if}
  {/if}

  <div class="virtual-scroll-live-region" aria-live="polite">{snapshot.liveMessage}</div>
</svelte:element>
