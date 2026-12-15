# @pdanpdan/virtual-scroll-core

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-core.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)
[![npm downloads](https://img.shields.io/npm/dm/@pdanpdan/virtual-scroll-core.svg?label=downloads)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-core.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org/)

Framework-independent virtual scrolling engine. The Vue, React, Solid, Svelte and Angular packages wrap this engine; you can also use it directly from vanilla TypeScript or as the base for another adapter.

## What it owns

- Virtual scrolling that handles content beyond the browser's ~10M px limit.
- Fixed, patterned, function-based and automatically measured item and column sizes.
- The rendered window, sticky/snapping/infinite-loading/prepend-restoration extensions.
- Keyboard navigation, inertia, scrollbar geometry and shared layout/ARIA helpers.

It renders nothing. Adapters render the container, wrapper and items from the snapshot of the shared controllers (`createVirtualScrollList`, `createVirtualScrollTable`, `createVirtualScrollMasonryComponent`), which build their styles and ARIA attributes with `createRenderModel`.

When rendering items yourself, add `position: absolute; inset-block-start: 0; inset-inline-start: 0` to each rendered item element (the rule adapter stylesheets apply) so `getItemStyle()`'s `transform` offsets position them from the wrapper origin: `createRenderModel()` provides sizes, offsets, transforms and ARIA attributes, not that positioning rule. Table-flow rows are the exception.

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
  // Render state.renderedItems into scrollElement.
});

engine.scrollToIndex(500, null, { align: 'start' });

// Later:
engine.unmount();
```

`engine.updateProps(next)` pushes new props. `getSnapshot()` returns plain values and is stable between changes. `subscribe()` returns the unsubscribe function.

## Reactivity

By default each engine uses `DefaultReactivity`. Custom adapters can pass a `ReactivityInstance` as the third argument:

<!-- eslint-skip -->
```ts
createVirtualScroll(props, extensions, { reactivity });
```

See `ReactivityInstance` for the full contract. Vue supplies Vue's primitives; the other adapters use the default implementation and bridge the engine snapshot to their framework state.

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

Pass extensions as the second argument to `createVirtualScroll`. Extensions are fixed for the lifetime of the engine.

## Internals

The pure `calculate*` layer, DOM scroll helpers, masonry layout, sizing composable, observer wiring, keyboard/inertia/scrollbar controllers and their parameter types are published from `@pdanpdan/virtual-scroll-core/internal` without a compatibility guarantee.

## Links

- **npm:** [npmjs.com/package/@pdanpdan/virtual-scroll-core](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)
- **Documentation & live examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **Docs:** [Getting Started](https://pdanpdan.github.io/virtual-scroll/docs/) · [Components & Props](https://pdanpdan.github.io/virtual-scroll/docs/components/) · [API Reference](https://pdanpdan.github.io/virtual-scroll/docs/api/) · [Core / Vanilla TS example](https://pdanpdan.github.io/virtual-scroll/essential-vanilla-core/)
- **Comparison:** [pdanpdan.github.io/virtual-scroll/compare](https://pdanpdan.github.io/virtual-scroll/compare/)
- **LLM documentation:** [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt) · [Core adapter context](https://pdanpdan.github.io/virtual-scroll/llms-core.txt)
- **Repository:** [github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## License

MIT
