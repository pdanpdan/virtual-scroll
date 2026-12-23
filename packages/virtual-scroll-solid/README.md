# @pdanpdan/virtual-scroll-solid

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-solid.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid)
[![npm downloads](https://img.shields.io/npm/dm/@pdanpdan/virtual-scroll-solid.svg?label=downloads)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-solid.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org/)

Render-prop virtual scroller for Solid, built on `@pdanpdan/virtual-scroll-core`. The component owns the scroll geometry; `renderItem` returns the markup for one row. It also handles keyboard navigation (`keyboardActivation`, `role`), sticky `header`/`footer`, loading content, snapping, infinite loading and prepend restoration; an `extensions` prop appends to the built-in set.

## Install

```bash
pnpm add @pdanpdan/virtual-scroll-solid
```

`solid-js` 2 or newer is a peer dependency.

## Component

<!-- eslint-skip -->
```tsx
import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));

export function Demo() {
  return (
    <VirtualScroll
      items={items}
      itemSize={48}
      style={{ 'block-size': '400px' }}
      renderItem={(item) => <div class="row">{item?.label}</div>}
    />
  );
}
```

No CSS import is needed: layout uses inline styles, and `VirtualScroll`, `VirtualScrollTable`, `VirtualScrollMasonry` and `VirtualScrollbar` inject their scrollbar/table rules at runtime as `<style>` tags. Size the component host itself (the example sets `block-size` on `<VirtualScroll>`).

## Signal

<!-- eslint-skip -->
```tsx
import { createVirtualScroll } from '@pdanpdan/virtual-scroll-solid';
import { createSignal, For } from 'solid-js';

export function Demo() {
  const [host, setHost] = createSignal<HTMLDivElement>();
  const vs = createVirtualScroll(() => ({
    items,
    itemSize: 48,
    container: host(),
    hostRef: host(),
  }));

  return (
    <div ref={setHost} style="block-size: 400px; overflow: auto">
      <div style={{ position: 'relative', blockSize: `${vs.snapshot().renderedVirtualHeight}px` }}>
        <For each={vs.snapshot().renderedItems}>
          {item => (
            <div
              style={{
                position: 'absolute',
                insetBlockStart: 0,
                insetInlineStart: 0,
                inlineSize: '100%',
                transform: `translateY(${item.offset.y}px)`,
              }}
            >
              {item.item?.label}
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
```

`createVirtualScroll` is the headless list engine (not the table/masonry controller). It takes a props getter, subscribes to the engine snapshot with a signal, mounts on settle and cleans up on dispose. It always runs RTL and coordinate scaling; extensions are the second argument (appended to those two) and are fixed for the engine's lifetime.

## Table and masonry

`VirtualScrollTable` renders native table rows with flow mode, pinned/auto-sized columns, sticky header/footer, keyboard navigation and virtual scrollbars; it wraps `createVirtualScrollTable`. `VirtualScrollMasonry` renders a responsive masonry grid and wraps `createVirtualScrollMasonryComponent`.

<!-- eslint-skip -->
```tsx
import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-solid';

const items = Array.from({ length: 500 }, (_, i) => ({ id: i, label: `Item ${i}` }));

export function Demo() {
  return (
    <div style="block-size: 400px">
      <VirtualScrollTable
        items={items}
        itemSize={40}
        flowTable
        autoSizeColumns
        virtualScrollbar
        header={<tr><th>#</th><th>Name</th></tr>}
        renderItem={(item, slot) => (
          <>
            <td>{slot.index + 1}</td>
            <td>{item?.label}</td>
          </>
        )}
      />

      <VirtualScrollMasonry
        items={items}
        itemHeight={(item, index) => 80 + (index % 4) * 30}
        targetColumnWidth={240}
        renderItem={(card) => <div style={{ blockSize: `${card.height}px` }}>{card.item?.label}</div>}
      />
    </div>
  );
}
```

## Scrollbar

`VirtualScrollbar` is the standalone one-axis scrollbar. Its track and thumb use the shared classes; the component reads the geometry you pass.

<!-- eslint-skip -->
```tsx
import { VirtualScrollbar } from '@pdanpdan/virtual-scroll-solid';

<VirtualScrollbar
  axis="vertical"
  totalSize={contentHeight()}
  position={scrollTop()}
  viewportSize={viewportHeight()}
  scrollToOffset={(offset) => setScrollTop(offset)}
/>
```

## Extensions

The package re-exports the core factories: `useRtlExtension`, `useSnappingExtension`, `useStickyExtension`, `useInfiniteLoadingExtension`, `usePrependRestorationExtension`, `useSnapshotsExtension`, `useCoordinateScalingExtension`. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; `createVirtualScroll` always runs RTL and coordinate scaling. Pass extensions to the `VirtualScroll` `extensions` prop or the `createVirtualScroll` second argument for snapshots or other extras.

## Shared behavior

Solid components take the same prop names and semantics as the Vue adapter. See [components & props](https://pdanpdan.github.io/virtual-scroll/docs/components/) for the full prop tables, [headless & extensions](https://pdanpdan.github.io/virtual-scroll/docs/headless/) for the signal engine and extensions, and [API reference](https://pdanpdan.github.io/virtual-scroll/docs/api/) for types and methods; the compact framework reference is in [llms-solid.txt](https://pdanpdan.github.io/virtual-scroll/llms-solid.txt).

## Links

- **npm:** [npmjs.com/package/@pdanpdan/virtual-scroll-solid](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid)
- **Documentation & live examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **Comparison:** [pdanpdan.github.io/virtual-scroll/compare](https://pdanpdan.github.io/virtual-scroll/compare/)
- **LLM documentation:** [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt) · [Solid adapter context](https://pdanpdan.github.io/virtual-scroll/llms-solid.txt)
- **Repository:** [github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## License

MIT
