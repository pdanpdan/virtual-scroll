# @pdanpdan/virtual-scroll-react

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-react.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react)
[![npm downloads](https://img.shields.io/npm/dm/@pdanpdan/virtual-scroll-react.svg?label=downloads)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-react.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org/)

Render-prop virtual scroller for React, built on `@pdanpdan/virtual-scroll-core`. The component owns the scroll container, wrapper and item offsets; `renderItem` returns the markup for one row.

## Install

```bash
pnpm add @pdanpdan/virtual-scroll-react
```

`react` 18 or newer is a peer dependency.

## Component

<!-- eslint-skip -->
```tsx
import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));

export function Demo() {
  return (
    <VirtualScroll
      items={items}
      itemSize={48}
      style={{ blockSize: 400 }}
      renderItem={(item) => <div className="row">{item?.label}</div>}
    />
  );
}
```

No CSS import is needed: layout uses inline styles, and `VirtualScrollTable`, `VirtualScrollMasonry` and `VirtualScrollbar` inject their scrollbar/table rules at runtime as `<style>` tags (the `VirtualScroll` component renders `VirtualScrollbar` for its own overlay bar).

`renderItem(item, slot)` receives the data item and the engine slot props (`index`, `offset`, `columnRange`, sticky flags, ARIA helpers). The component renders a focusable scroll container, forwards a `ref` to the engine and calls `onScroll`, `onVisibleRangeChange`, `onLoad` and `onItemActivate`. The list also handles keyboard navigation (`keyboardActivation`, `role`), sticky `header`/`footer` content, loading content, snapping, infinite loading and prepend restoration; the built-in extensions are always on and an `extensions` prop appends to them.

## Hook

<!-- eslint-skip -->
```tsx
import { useVirtualScroll } from '@pdanpdan/virtual-scroll-react';
import { useState } from 'react';

export function Demo() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const vs = useVirtualScroll({
    items,
    itemSize: 48,
    container: host ?? undefined,
    hostRef: host ?? undefined,
  });

  return (
    <div ref={setHost} style={{ blockSize: 400, overflow: 'auto' }}>
      <div style={{ position: 'relative', blockSize: `${vs.renderedVirtualHeight}px` }}>
        {vs.renderedItems.map(item => (
          <div
            key={item.index}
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
        ))}
      </div>
    </div>
  );
}
```

The hook uses `useSyncExternalStore`, so any scroll, measurement or prop change re-renders with a stable snapshot. Pass extensions as the second argument; they are fixed for the engine's lifetime.

## Table and masonry

`VirtualScrollTable` renders native table rows with flow mode, pinned/auto-sized columns, sticky header/footer, keyboard navigation and virtual scrollbars. `VirtualScrollMasonry` renders a responsive masonry grid.

<!-- eslint-skip -->
```tsx
import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-react';

const items = Array.from({ length: 500 }, (_, i) => ({ id: i, label: `Item ${i}` }));

export function Demo() {
  return (
    <div style={{ blockSize: 400 }}>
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
        renderItem={(card) => <div style={{ blockSize: card.height }}>{card.item?.label}</div>}
      />
    </div>
  );
}
```

## Scrollbar

`VirtualScrollbar` renders one axis with the same track, thumb and drag behavior as the other adapters. Pass the geometry from your scroll state; `scrollToOffset` receives display-pixel offsets.

<!-- eslint-skip -->
```tsx
import { VirtualScrollbar } from '@pdanpdan/virtual-scroll-react';

<VirtualScrollbar
  axis="vertical"
  totalSize={contentHeight}
  position={scrollTop}
  viewportSize={viewportHeight}
  scrollToOffset={(offset) => { scrollTop = offset; }}
/>
```

## Extensions

The package re-exports the core factories: `useRtlExtension`, `useSnappingExtension`, `useStickyExtension`, `useInfiniteLoadingExtension`, `usePrependRestorationExtension`, `useSnapshotsExtension`, `useCoordinateScalingExtension`. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; the hook always runs RTL and coordinate scaling. Pass extensions to the `VirtualScroll` `extensions` prop or the hook's second argument for snapshots or other extras.

## Shared behavior

React components and hooks take the same prop names and semantics as the Vue adapter. See [components & props](https://pdanpdan.github.io/virtual-scroll/docs/components/) for the full prop tables, [headless & extensions](https://pdanpdan.github.io/virtual-scroll/docs/headless/) for the hook and extensions, and [API reference](https://pdanpdan.github.io/virtual-scroll/docs/api/) for types and methods; the compact framework reference is in [llms-react.txt](https://pdanpdan.github.io/virtual-scroll/llms-react.txt).

## Links

- **npm:** [npmjs.com/package/@pdanpdan/virtual-scroll-react](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react)
- **Documentation & live examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **Comparison:** [pdanpdan.github.io/virtual-scroll/compare](https://pdanpdan.github.io/virtual-scroll/compare/)
- **LLM documentation:** [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt) · [React adapter context](https://pdanpdan.github.io/virtual-scroll/llms-react.txt)
- **Repository:** [github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## License

MIT
