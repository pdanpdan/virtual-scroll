# @pdanpdan/virtual-scroll-core

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-core.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)
[![npm downloads](https://img.shields.io/npm/dm/@pdanpdan/virtual-scroll-core.svg?label=downloads)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-core.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org/)

Framework-independent virtual scrolling engine. The Vue, React, Solid, Svelte and Angular packages wrap this engine; you can also use it directly from vanilla TypeScript or as the base for another adapter.

## Install

```bash
pnpm add @pdanpdan/virtual-scroll-core
```

## Engine

```ts
import { createRenderModel, createVirtualScroll } from '@pdanpdan/virtual-scroll-core';

const scrollElement = document.querySelector<HTMLElement>('#list')!;
const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));
const props = { items, itemSize: 48 };

const engine = createVirtualScroll({
  ...props,
  container: scrollElement,
  hostRef: scrollElement,
});

const wrapper = document.createElement('div');
scrollElement.append(wrapper);

function toCss(style: Record<string, string | number | undefined>): string {
  return Object.entries(style)
    .filter(([ , value ]) => value !== undefined)
    .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
    .join(';');
}

function render() {
  const snapshot = engine.getSnapshot();
  const model = createRenderModel({
    props,
    renderedItems: snapshot.renderedItems,
    renderedVirtualWidth: snapshot.renderedVirtualWidth,
    renderedVirtualHeight: snapshot.renderedVirtualHeight,
    isHydrated: snapshot.isHydrated,
    isRtl: snapshot.isRtl,
  });
  wrapper.setAttribute('style', toCss(model.wrapperStyle));
  wrapper.replaceChildren(...snapshot.renderedItems.map((item) => {
    const row = document.createElement('div');
    row.setAttribute('style', `${ toCss(model.getItemStyle(item)) };position:absolute;inset-block-start:0;inset-inline-start:0`);
    row.textContent = item.item?.label ?? '';
    return row;
  }));
}

engine.subscribe(render);
engine.mount();
render();

engine.scrollToIndex(500, null, { align: 'start' });

// Later:
engine.unmount();
```

`createRenderModel()` builds the container/wrapper styles, item size and `transform` offsets, and ARIA attributes. Items still need `position: absolute; inset-block-start: 0; inset-inline-start: 0` (inside a positioned wrapper) so their `transform` offsets position them from the wrapper origin; Vue ships this rule in its stylesheet, while React, Solid, Svelte and Angular apply item positioning inline and inject scrollbar and table styles at runtime. Table-flow rows are the exception.

`engine.updateProps(next)` pushes new props. `getSnapshot()` returns plain values and is stable between changes. `subscribe()` returns the unsubscribe function. The engine also owns the rendered window, fixed/patterned/function/measured sizes, the sticky, snapping, infinite-loading and prepend-restoration extensions, keyboard navigation, inertia and scrollbar geometry.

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
