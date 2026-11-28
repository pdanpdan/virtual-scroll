# @pdanpdan/virtual-scroll-svelte

Virtual scroller for Svelte, built on `@pdanpdan/virtual-scroll-core`. The component owns the scroll geometry; the default slot renders one row.

## Install

```bash
pnpm add @pdanpdan/virtual-scroll-svelte
```

`svelte` 4 or newer is a peer dependency.

## Component

<!-- eslint-skip -->
```svelte
<script lang="ts">
  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';
  import type { VirtualScrollProps } from '@pdanpdan/virtual-scroll-svelte';

  type Item = { id: number; label: string };
  const items: Item[] = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));
  const config: VirtualScrollProps<Item> = { items, itemSize: 48 };
</script>

<div style="block-size: 400px">
  <VirtualScroll props={config} let:item>
    <div class="row">{item.item?.label}</div>
  </VirtualScroll>
</div>
```

The default slot receives the rendered entry as `item` (data item at `item.item`), `index` and `slotProps`.

## Store

<!-- eslint-skip -->
```svelte
<script lang="ts">
  import { createVirtualScrollStore } from '@pdanpdan/virtual-scroll-svelte';

  let host: HTMLDivElement | undefined;
  const config = () => ({ items, itemSize: 48, container: host, hostRef: host });
  const scroll = createVirtualScrollStore<Item>({ props: config });
  $: scroll.setProps(config());
</script>

<div bind:this={host} style="block-size: 400px; overflow: auto">
  <div style="position: relative; block-size: {$scroll.totalHeight}px">
    {#each $scroll.renderedItems as item (item.index)}
      <div style="position: absolute; inline-size: 100%; transform: translateY({item.offset.y}px)">
        {item.item.label}
      </div>
    {/each}
  </div>
</div>
```

The store drives the engine with Svelte's `tick()` and exposes `subscribe`, `getSnapshot`, `setProps`, `mount`, `destroy` and the engine.

## Table and masonry

`VirtualScrollTable` renders native table rows with flow mode, pinned/auto-sized columns, sticky header/footer, keyboard navigation and virtual scrollbars. `VirtualScrollMasonry` renders a responsive measured/canonical column layout.

<!-- eslint-skip -->
```svelte
<script lang="ts">
  import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-svelte';
</script>

<VirtualScrollTable props={{ items, itemSize: 40, flowTable: true, autoSizeColumns: true, virtualScrollbar: true }}>
  <tr slot="header"><th>#</th><th>Name</th></tr>
  <svelte:fragment slot="item" let:item let:index>
    <td>{index + 1}</td>
    <td>{item?.label}</td>
  </svelte:fragment>
</VirtualScrollTable>

<VirtualScrollMasonry props={{ items, itemHeight: (item, index) => 80 + (index % 4) * 30, targetColumnWidth: 240 }} let:item let:height>
  <div style="block-size: {height}px">{item?.label}</div>
</VirtualScrollMasonry>
```

## Scrollbar

`VirtualScrollbar` renders one axis and owns the thumb drag. Pass the current geometry from your scroll state.

<!-- eslint-skip -->
```svelte
<script lang="ts">
  import { VirtualScrollbar } from '@pdanpdan/virtual-scroll-svelte';
</script>

<VirtualScrollbar
  axis="vertical"
  totalSize={contentHeight}
  position={scrollTop}
  viewportSize={viewportHeight}
  scrollToOffset={(offset) => (scrollTop = offset)}
/>
```

## License

MIT
