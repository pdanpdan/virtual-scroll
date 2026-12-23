# @pdanpdan/virtual-scroll-svelte

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-svelte.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte)
[![npm downloads](https://img.shields.io/npm/dm/@pdanpdan/virtual-scroll-svelte.svg?label=downloads)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-svelte.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org/)

Virtual scroller for Svelte 5, built on `@pdanpdan/virtual-scroll-core`. The component owns the scroll geometry; the `item` snippet renders one row.

## Install

```bash
pnpm add @pdanpdan/virtual-scroll-svelte
```

`svelte` 5 or newer is a peer dependency.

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

<VirtualScroll props={config} className="list">
  {#snippet item({ item })}
    <div class="row">{item.item?.label}</div>
  {/snippet}
</VirtualScroll>

<style>
  .list { block-size: 400px; }
</style>
```

No CSS import is needed: layout uses inline styles, and `VirtualScroll`, `VirtualScrollTable`, `VirtualScrollMasonry` and `VirtualScrollbar` inject their scrollbar/table rules at runtime as `<style>` tags. Size the component host itself (the example sets `block-size` on the component).

The `item` snippet receives the rendered entry as `item` (data item at `item.item`), `index`, `slotProps` (the full `ItemSlotProps`), `isActive`, and `columnRange`, `getColumnWidth` and `columnGap` (always passed; used in grid mode). Named `header`, `footer` and `loading` snippets render chrome; `headerContent`, `footerContent` and `loadingContent` provide plain value fallbacks. The component wires keyboard navigation (`keyboardActivation`, `role`), sticky `header`/`footer`, snapping, infinite loading and prepend restoration; an `extensions` prop appends to that set. Callbacks are component props: `onScroll`, `onVisibleRangeChange`, `onLoad` and `onItemActivate`.

## Store

<!-- eslint-skip -->
```svelte
<script lang="ts">
  import { createVirtualScrollStore } from '@pdanpdan/virtual-scroll-svelte';
  import { onMount } from 'svelte';

  type Item = { id: number; label: string };

  let host = $state<HTMLDivElement>();
  let items = $state<Item[]>(Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` })));
  const config = () => ({ items, itemSize: 48, container: host, hostRef: host });
  const scroll = createVirtualScrollStore<Item>({ props: config });
  $effect.pre(() => scroll.setProps(config()));

  onMount(() => {
    scroll.mount();
    return () => scroll.destroy();
  });
</script>

<div bind:this={host} style="block-size: 400px; overflow: auto">
  <div style="position: relative; block-size: {$scroll.renderedVirtualHeight}px">
    {#each $scroll.renderedItems as item (item.index)}
      <div
        style="position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; transform: translateY({item.offset.y}px)"
      >
        {item.item?.label}
      </div>
    {/each}
  </div>
</div>
```

The store keeps the engine in sync with Svelte, always runs RTL and coordinate scaling, and exposes `subscribe`, `getSnapshot`, `setProps`, `mount`, `destroy` and `engine`. Call `mount()` on component mount and `destroy()` on teardown; use `scroll.engine` for imperative methods. It does not track prop changes on its own - call `scroll.setProps(...)` reactively (for example in `$effect.pre`).

## Table and masonry

`VirtualScrollTable` renders native table rows with flow mode, pinned/auto-sized columns, sticky header/footer, keyboard navigation and virtual scrollbars. `VirtualScrollMasonry` renders a responsive masonry grid.

<!-- eslint-skip -->
```svelte
<script lang="ts">
  import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-svelte';

  type Item = { id: number; label: string };
  const items: Item[] = Array.from({ length: 500 }, (_, i) => ({ id: i, label: `Item ${i}` }));
</script>

<div class="list">
  <VirtualScrollTable props={{ items, itemSize: 40, flowTable: true, autoSizeColumns: true, virtualScrollbar: true }}>
    {#snippet header()}
      <tr><th>#</th><th>Name</th></tr>
    {/snippet}
    {#snippet item({ item, index })}
      <td>{index + 1}</td>
      <td>{item?.label}</td>
    {/snippet}
  </VirtualScrollTable>
</div>

<div class="list">
  <VirtualScrollMasonry props={{ items, itemHeight: (item, index) => 80 + (index % 4) * 30, targetColumnWidth: 240 }}>
    {#snippet item({ item, height })}
      <div style="block-size: {height}px">{item?.label}</div>
    {/snippet}
  </VirtualScrollMasonry>
</div>

<style>
  .list { block-size: 400px; }
</style>
```

`VirtualScrollTable` also accepts `header`, `footer`, `loading` and `scrollbar` snippets. `VirtualScrollMasonry` accepts `item` and `scrollbar` snippets.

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

## Extensions

The package re-exports the core factories: `useRtlExtension`, `useSnappingExtension`, `useStickyExtension`, `useInfiniteLoadingExtension`, `usePrependRestorationExtension`, `useSnapshotsExtension`, `useCoordinateScalingExtension`. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; `createVirtualScrollStore` always runs RTL and coordinate scaling. Pass the `VirtualScroll` `extensions` prop or the store `extensions` option for snapshots or other extras.

## Shared behavior

Svelte components take the same prop names and semantics as the Vue adapter. See [components & props](https://pdanpdan.github.io/virtual-scroll/docs/components/) for the full prop tables, [headless & extensions](https://pdanpdan.github.io/virtual-scroll/docs/headless/) for the store and extensions, and [API reference](https://pdanpdan.github.io/virtual-scroll/docs/api/) for types and methods; the compact framework reference is in [llms-svelte.txt](https://pdanpdan.github.io/virtual-scroll/llms-svelte.txt).

## Links

- **npm:** [npmjs.com/package/@pdanpdan/virtual-scroll-svelte](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte)
- **Documentation & live examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **Comparison:** [pdanpdan.github.io/virtual-scroll/compare](https://pdanpdan.github.io/virtual-scroll/compare/)
- **LLM documentation:** [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt) · [Svelte adapter context](https://pdanpdan.github.io/virtual-scroll/llms-svelte.txt)
- **Repository:** [github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## License

MIT
