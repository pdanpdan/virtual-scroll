<script lang="ts" generics="T">
  import type {
    VirtualScrollTableController,
    VirtualScrollTableScrollbar,
    VirtualScrollTableSnapshot,
  } from '@pdanpdan/virtual-scroll-core/internal';
  import type { VirtualScrollTableSvelteProps } from './types';

  import { createTableController, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';
  import { onMount, untrack } from 'svelte';

  import { createSvelteReactivity } from './reactivity';

  let {
    props,
    className = '',
    wrapperClassName = '',
    onScroll = undefined,
    onVisibleRangeChange = undefined,
    onLoad = undefined,
    onItemActivate = undefined,
    item,
    header,
    footer,
    loading,
    scrollbar,
  }: VirtualScrollTableSvelteProps<T> = $props();

  ensureVirtualScrollTableStyles();

  const controllerReactor = createSvelteReactivity();
  const controller: VirtualScrollTableController<T> = untrack(() => createTableController<T>({
    props,
    onScroll: (details) => onScroll?.(details),
    onVisibleRangeChange: (range) => onVisibleRangeChange?.(range),
    onLoad: (direction, details) => onLoad?.(direction, details),
    onItemActivate: (index, item) => onItemActivate?.(index, item),
  }, controllerReactor));

  let snapshot = $state.raw<VirtualScrollTableSnapshot<T>>(controller.getSnapshot());
  let direction = $derived(props.direction ?? 'vertical');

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

  function flowTableAttachment(node: Element) {
    controller.setFlowTable(node as HTMLElement);
    return () => controller.setFlowTable(null);
  }

  function itemAttachment(index: number) {
    return (node: Element) => {
      controller.setItemRef(node, index);
      return () => controller.setItemRef(null, index);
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
  {@attach hostAttachment}
  id={snapshot.containerId}
  class={rootClass(snapshot)}
  style={css(snapshot.containerStyle)}
  tabindex="0"
  {...snapshot.rootAriaProps}
  {...snapshot.wrapperAriaProps}
  onkeydown={(event: KeyboardEvent) => controller.handleKeyDown(event)}
  onpointerdown={(event: PointerEvent) => controller.handlePointerDown(event)}
  onpointermove={(event: PointerEvent) => controller.handlePointerMove(event)}
  onpointerup={(event: PointerEvent) => controller.handlePointerUp(event)}
  onpointercancel={(event: PointerEvent) => controller.handlePointerUp(event)}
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
          {#if scrollbar}
            {@render scrollbar({ scrollbar: snapshot.verticalScrollbar })}
          {:else}
            <div class={snapshot.verticalScrollbar.trackClass} style={css(snapshot.verticalScrollbar.trackStyle)} {...snapshot.verticalScrollbar.trackAttrs} onmousedown={snapshot.verticalScrollbar.onTrackClick}>
              <div role="presentation" class={snapshot.verticalScrollbar.thumbClass} style={css(snapshot.verticalScrollbar.thumbStyle)} onpointerdown={snapshot.verticalScrollbar.onThumbPointerDown} onpointermove={snapshot.verticalScrollbar.onThumbPointerMove} onpointerup={snapshot.verticalScrollbar.onThumbPointerUp} onpointercancel={snapshot.verticalScrollbar.onThumbPointerCancel}></div>
            </div>
          {/if}
        {/if}
        {#if snapshot.horizontalScrollbar}
          {#if scrollbar}
            {@render scrollbar({ scrollbar: snapshot.horizontalScrollbar })}
          {:else}
            <div class={snapshot.horizontalScrollbar.trackClass} style={css(snapshot.horizontalScrollbar.trackStyle)} {...snapshot.horizontalScrollbar.trackAttrs} onmousedown={snapshot.horizontalScrollbar.onTrackClick}>
              <div role="presentation" class={snapshot.horizontalScrollbar.thumbClass} style={css(snapshot.horizontalScrollbar.thumbStyle)} onpointerdown={snapshot.horizontalScrollbar.onThumbPointerDown} onpointermove={snapshot.horizontalScrollbar.onThumbPointerMove} onpointerup={snapshot.horizontalScrollbar.onThumbPointerUp} onpointercancel={snapshot.horizontalScrollbar.onThumbPointerCancel}></div>
            </div>
          {/if}
        {/if}
        {#if snapshot.tableHorizontalScrollbar}
          {#if scrollbar}
            {@render scrollbar({ scrollbar: snapshot.tableHorizontalScrollbar })}
          {:else}
            <div class={snapshot.tableHorizontalScrollbar.trackClass} style={css(snapshot.tableHorizontalScrollbar.trackStyle)} {...snapshot.tableHorizontalScrollbar.trackAttrs} onmousedown={snapshot.tableHorizontalScrollbar.onTrackClick}>
              <div role="presentation" class={snapshot.tableHorizontalScrollbar.thumbClass} style={css(snapshot.tableHorizontalScrollbar.thumbStyle)} onpointerdown={snapshot.tableHorizontalScrollbar.onThumbPointerDown} onpointermove={snapshot.tableHorizontalScrollbar.onThumbPointerMove} onpointerup={snapshot.tableHorizontalScrollbar.onThumbPointerUp} onpointercancel={snapshot.tableHorizontalScrollbar.onThumbPointerCancel}></div>
            </div>
          {/if}
        {/if}
      </div>
    </div>
  {/if}

  {#if snapshot.isFlowTable}
    <table
      {@attach flowTableAttachment}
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
      {#if header}
        <thead {@attach headerAttachment} class={[ 'virtual-scroll-header', props.stickyHeader ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
          {@render header()}
        </thead>
      {/if}
      <tbody {@attach wrapperAttachment} class={[ 'virtual-scroll-wrapper', wrapperClassName ].filter(Boolean).join(' ')} style={css(snapshot.wrapperStyle)}>
        {#if snapshot.flowSpacers && snapshot.flowSpacers.top > 0}
          <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow"><td style={`height:${ snapshot.flowSpacers.top }px`}></td></tr>
        {/if}
        {#each snapshot.renderedItems as entry (entry.index)}
          <tr
            {@attach itemAttachment(entry.index)}
            class={[
              'virtual-scroll-item',
              entry.isStickyActive ? 'virtual-scroll--sticky' : '',
              entry.index === snapshot.activeIndex ? 'virtual-scroll--active' : '',
              snapshot.isDebug ? 'virtual-scroll--debug' : '',
            ].filter(Boolean).join(' ')}
            style={css(snapshot.getItemStyle(entry, true))}
            {...snapshot.getItemAttrs(entry.index)}
          >
            {@render item?.({ item: entry.item, index: entry.index, slotProps: snapshot.getItemSlotProps(entry), isActive: entry.index === snapshot.activeIndex })}
            {#if snapshot.isDebug}<td class="virtual-scroll-debug-info">#{entry.index} ({Math.round(entry.offset.x)}, {Math.round(entry.offset.y)})</td>{/if}
          </tr>
        {/each}
        {#if snapshot.flowSpacers && snapshot.flowSpacers.bottom > 0}
          <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow"><td style={`height:${ snapshot.flowSpacers.bottom }px`}></td></tr>
        {/if}
        {#if loading}
          <tr {@attach loadingAttachment} class={[ 'virtual-scroll-loading', props.loading ? '' : 'virtual-scroll-loading--hidden' ].filter(Boolean).join(' ')} aria-live="polite" aria-atomic="true"><td style={css(snapshot.loadingStyle)}>{@render loading()}</td></tr>
        {/if}
      </tbody>
      {#if footer}
        <tfoot {@attach footerAttachment} class={[ 'virtual-scroll-footer', props.stickyFooter ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
          {@render footer()}
        </tfoot>
      {/if}
    </table>
  {:else}
    {#if header}
      <thead {@attach headerAttachment} class={[ 'virtual-scroll-header', props.stickyHeader ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
        {@render header()}
      </thead>
    {/if}
    <tbody {@attach wrapperAttachment} class={[ 'virtual-scroll-wrapper', wrapperClassName ].filter(Boolean).join(' ')} style={css(snapshot.wrapperStyle)}>
      <tr class="virtual-scroll-spacer" style={css(snapshot.spacerStyle)}><td style="padding:0;border:none;height:inherit"></td></tr>
      {#each snapshot.renderedItems as entry (entry.index)}
        <tr
          {@attach itemAttachment(entry.index)}
          class={[
            'virtual-scroll-item',
            entry.isStickyActive ? 'virtual-scroll--sticky' : '',
            entry.index === snapshot.activeIndex ? 'virtual-scroll--active' : '',
            snapshot.isDebug ? 'virtual-scroll--debug' : '',
          ].filter(Boolean).join(' ')}
          style={css(snapshot.getItemStyle(entry, false))}
          {...snapshot.getItemAttrs(entry.index)}
        >
          {@render item?.({ item: entry.item, index: entry.index, slotProps: snapshot.getItemSlotProps(entry), isActive: entry.index === snapshot.activeIndex })}
          {#if snapshot.isDebug}<td class="virtual-scroll-debug-info">#{entry.index} ({Math.round(entry.offset.x)}, {Math.round(entry.offset.y)})</td>{/if}
        </tr>
      {/each}
      {#if loading}
        <tr {@attach loadingAttachment} class={[ 'virtual-scroll-loading', props.loading ? '' : 'virtual-scroll-loading--hidden' ].filter(Boolean).join(' ')} aria-live="polite" aria-atomic="true"><td style={css(snapshot.loadingStyle)}>{@render loading()}</td></tr>
      {/if}
    </tbody>
    {#if footer}
      <tfoot {@attach footerAttachment} class={[ 'virtual-scroll-footer', props.stickyFooter ? 'virtual-scroll--sticky' : '' ].filter(Boolean).join(' ')}>
        {@render footer()}
      </tfoot>
    {/if}
  {/if}

  <div class="virtual-scroll-live-region" aria-live="polite">{snapshot.liveMessage}</div>
</svelte:element>
