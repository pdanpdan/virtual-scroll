# @pdanpdan/virtual-scroll-react

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-react.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-react.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)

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

`renderItem(item, slot)` receives the data item and the engine slot props (`index`, `offset`, `columnRange`, sticky flags, ARIA helpers). The component renders a focusable scroll container, forwards a `ref` to the engine and emits `onScroll`, `onVisibleRangeChange` and `onItemActivate`. The list also handles keyboard navigation (`keyboardActivation`, `role`), sticky `header`/`footer` slots, the loading slot, snapping, infinite loading and prepend restoration; the built-in extensions are always on and an `extensions` prop appends to them.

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
      <div style={{ position: 'relative', blockSize: `${vs.totalHeight}px` }}>
        {vs.renderedItems.map(item => (
          <div key={item.index} style={{ position: 'absolute', transform: `translateY(${item.offset.y}px)`, inlineSize: '100%' }}>
            {item.item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
```

The hook uses `useSyncExternalStore`, so any scroll, measurement or prop change re-renders with a stable snapshot. Pass extensions as the second argument; they are fixed for the engine's lifetime.

## Table and masonry

`VirtualScrollTable` renders native table rows with flow mode, pinned/auto-sized columns, sticky header/footer, keyboard navigation and virtual scrollbars. `VirtualScrollMasonry` renders a responsive measured/canonical column layout.

<!-- eslint-skip -->
```tsx
import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-react';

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
  itemHeight={(item, index, width) => 80 + (index % 4) * 30}
  targetColumnWidth={240}
  renderItem={(card) => <div style={{ blockSize: card.height }}>{card.item?.label}</div>}
/>
```

## Scrollbar

`VirtualScrollbar` renders one axis with the same track, thumb and drag behavior as the Vue component. Pass the geometry from your scroll state; `scrollToOffset` receives display-pixel offsets.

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

The package re-exports the core factories: `useRtlExtension`, `useSnappingExtension`, `useStickyExtension`, `useInfiniteLoadingExtension`, `usePrependRestorationExtension`, `useSnapshotsExtension`, `useCoordinateScalingExtension`. The component and the hook already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; pass `extensions` for anything else (snapshots, for example).

## Links

- **npm:** [npmjs.com/package/@pdanpdan/virtual-scroll-react](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react)
- **Documentation & live examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **LLM documentation:** [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt)
- **Repository:** [github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## License

MIT
