# @pdanpdan/virtual-scroll-core

Framework-independent virtual scrolling engine. The Vue, React, Solid, Svelte and Angular packages wrap this engine; use it directly only when you are building another adapter.

## What it owns

- The VU/DU dual coordinate system and coordinate scaling past the browser's content limit.
- Fenwick-tree item and column sizes, ResizeObserver measurements and scroll correction.
- The render window, sticky/snapping/infinite-loading/prepend-restoration extensions.
- Keyboard navigation, inertia, scrollbar geometry and the shared render model (styles + ARIA).

It renders nothing. Adapters render the container, wrapper and items from the snapshot of the shared component controllers (`createVirtualScrollList`, `createVirtualScrollTable`, `createVirtualScrollMasonry`), which build their styles and ARIA bags on `createRenderModel`.

## Install

```bash
pnpm add @pdanpdan/virtual-scroll-core
```

## Engine

<!-- eslint-skip -->
```ts
import { createVirtualScroll } from '@pdanpdan/virtual-scroll-core';

const engine = createVirtualScroll({
  items,
  itemSize: 40,
  container: scrollElement,
  hostRef: scrollElement,
});

engine.mount();

engine.subscribe(() => {
  const state = engine.getSnapshot();
  render(state.renderedItems);
});

engine.scrollToIndex(500, null, { align: 'start' });

// Later:
engine.unmount();
```

`engine.updateProps(next)` pushes new props. `getSnapshot()` returns plain values and is stable between changes. `subscribe()` returns the unsubscribe function.

## Reactivity

The engine needs `ref`, `computed`, `reactive`, `watch`, `watchEffect`, `nextTick` and lifecycle hooks. By default it creates a lightweight `DefaultReactivity` instance per engine. Adapters pass their framework's primitives through the same contract:

<!-- eslint-skip -->
```ts
createVirtualScroll(props, extensions, { reactivity });
```

See `ReactivityInstance` for the full contract. Vue passes Vue's own functions; React, Solid, Svelte and Angular use the default implementation and bridge the snapshot to their state primitive.

## Extensions

<!-- eslint-skip -->
```ts
import {
  useCoordinateScalingExtension,
  useInfiniteLoadingExtension,
  usePrependRestorationExtension,
  useRtlExtension,
  useSnappingExtension,
  useSnapshotsExtension,
  useStickyExtension,
} from '@pdanpdan/virtual-scroll-core';
```

Pass them as the second argument to `createVirtualScroll`. Extensions create their computed/watcher state during engine construction.

## Internals

The pure `calculate*` layer, DOM scroll helpers, masonry layout, sizing composable, observer wiring, keyboard/inertia/scrollbar controllers and their parameter types are published from `@pdanpdan/virtual-scroll-core/internal` without a compatibility guarantee.

## License

MIT
