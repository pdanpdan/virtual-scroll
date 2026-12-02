# virtual-scroll

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-vue.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-vue)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-vue.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)

Framework-independent virtual scrolling with adapters for Vue 3, React, Solid, Svelte and Angular. One engine owns the dual coordinate system, item measurement, render window and extensions; each adapter maps it to its framework's state primitive.

| Package | Surface |
|---|---|
| [`@pdanpdan/virtual-scroll-core`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core) | Framework-independent engine, reactivity contract, extensions and render model |
| [`@pdanpdan/virtual-scroll-vue`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-vue) | Vue components, composables, table, masonry and scrollbar |
| [`@pdanpdan/virtual-scroll-react`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react) | Render-prop component, `useVirtualScroll` and `VirtualScrollbar` |
| [`@pdanpdan/virtual-scroll-solid`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid) | Render-prop component, `createVirtualScroll` and `VirtualScrollbar` |
| [`@pdanpdan/virtual-scroll-svelte`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte) | Component, `createVirtualScrollStore` and `VirtualScrollbar` |
| [`@pdanpdan/virtual-scroll-angular`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular) | Standalone component, `injectVirtualScroll` and `VirtualScrollbarComponent` |

**Documentation and live examples: [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)** - every feature there is a running example with its code next to it. The [configurator](https://pdanpdan.github.io/virtual-scroll/configurator/) writes the snippet for the framework and options you pick.

Rows can be a plain vertical list, a horizontal strip, or a grid on both axes, in its own scroll container or in the page itself. Sizes can be one number, a value per row, or measured from the DOM as rows change. Sticky headers, snapping, infinite loading, RTL, keyboard navigation, ARIA roles and SSR are opt-in; every adapter also ships table and masonry components plus virtual scrollbars. Each adapter depends only on the shared engine package and its own framework runtime.

## Example (Vue adapter)

```vue
<script setup>
import { VirtualScroll } from '@pdanpdan/virtual-scroll-vue';

import '@pdanpdan/virtual-scroll-vue/style.css';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));
</script>

<template>
  <VirtualScroll :items="items" :item-size="50" class="list">
    <template #item="{ item }">
      <div class="row">{{ item.label }}</div>
    </template>
  </VirtualScroll>
</template>

<style scoped>
.list { height: 500px; }
.row { height: 50px; }
</style>
```

Ten thousand rows, about twenty of them in the DOM. Each adapter package has its own README with that framework's component, headless entry (composable, hook, signal, store or service), table and masonry surfaces, and extensions; the Vue README also documents the full props, slots and events reference. The site's framework tabs carry the same first examples.

What follows here is about working on this repository.

## Links

- **Documentation & Live Examples:** [https://pdanpdan.github.io/virtual-scroll/](https://pdanpdan.github.io/virtual-scroll/)
- **LLM Documentation:** [llms.txt](./packages/playground/public/llms.txt) ([web](https://pdanpdan.github.io/virtual-scroll/llms.txt))
- **NPM Packages:** [core](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core), [Vue](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-vue), [React](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react), [Solid](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid), [Svelte](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte), [Angular](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)
- **GitHub Repository:** [https://github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## Project Structure

This is a monorepo managed by `pnpm`.

- **[`@pdanpdan/virtual-scroll-core`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)**: Framework-independent engine, calculations and extensions.
- **[`@pdanpdan/virtual-scroll-vue`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-vue)**: Vue 3 adapter and components.
- **[`@pdanpdan/virtual-scroll-react`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react)**: React adapter.
- **[`@pdanpdan/virtual-scroll-solid`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid)**: Solid adapter.
- **[`@pdanpdan/virtual-scroll-svelte`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte)**: Svelte adapter.
- **[`@pdanpdan/virtual-scroll-angular`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)**: Angular adapter.
- **[`playground`](./packages/playground)**: Documentation and demonstration environment.

## Getting Started

### Installation

```bash
pnpm install
```

### Development

Start the playground in development mode. It runs the Vue and core sources directly, with SSR and HMR:

```bash
pnpm dev
```

### Build

Build all packages:

```bash
pnpm build
```

### Testing

Run lint, type checks for every package, the adapter runtime suites, generated-code checks and coverage:

```bash
pnpm test:all
```

## License

MIT
