# virtual-scroll

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-core.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)
[![npm downloads](https://img.shields.io/npm/dm/@pdanpdan/virtual-scroll-core.svg?label=downloads)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core)
[![gzip size](https://img.shields.io/badge/gzip%20(Vue%20full%20entry)-25.2%20kB-blue)](https://pdanpdan.github.io/virtual-scroll/compare/)
[![CI](https://github.com/pdanpdan/virtual-scroll/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/pdanpdan/virtual-scroll/actions/workflows/release.yml)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-core.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](#typescript)

Virtual scrolling for Vue 3, React, Solid, Svelte, Angular and vanilla TypeScript. Only the rows near the viewport are in the DOM, whether the list holds a hundred rows or ten million. Pick the adapter for your framework, or `@pdanpdan/virtual-scroll-core` for a framework-independent engine.

**Maintained by Dan Popescu ([@pdanpdan](https://github.com/pdanpdan))** - former [Quasar Framework](https://quasar.dev/meet-the-team) core team member (UI components, directives and plugins).

**Live examples and docs: [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)** · [Configurator](https://pdanpdan.github.io/virtual-scroll/configurator/) · [Comparison](https://pdanpdan.github.io/virtual-scroll/compare/) · [AI/LLM context](https://pdanpdan.github.io/virtual-scroll/llms.txt)

[![Virtual Scroll live demos: spreadsheet, git diff and masonry scrolling](https://pdanpdan.github.io/virtual-scroll/demo.gif)](https://pdanpdan.github.io/virtual-scroll/)

*Live demos from the playground: two-axis spreadsheet, git diff and masonry grid.*

## Why this over alternatives

- **One engine, five adapters, plus vanilla TypeScript.** The core handles large content beyond the browser's ~10M px limit, fixed and measured sizes, sticky/snap/infinite/prepend extensions, keyboard navigation, scrollbars and shared layout/ARIA rendering. Each adapter adds its framework's native rendering and state handling.
- **Features beyond a basic list window.** Real HTML `<table>` virtualized in flow with measured rows and auto-sized columns, prepend scroll restoration for chat/feed history, single-container masonry, two-axis grids, RTL, SSR and ARIA roles.
- **No runtime dependencies in the core.** Adapters depend only on the core package and their framework runtime as a peer dependency.
- **TypeScript and tests.** Strict TypeScript declarations, a 100% coverage gate across the core engine and Vue composable/utility modules, and bundle-size and tree-shaking checks.

See the [feature matrix and bundle sizes](https://pdanpdan.github.io/virtual-scroll/compare/) for the detailed comparison with Vue 3 virtualizers and other framework-agnostic engines.

## Benchmarks

A reproducible browser harness compares 100,000 rows against pinned `@tanstack/vue-virtual` and `virtua` versions across dynamic-height vertical, fixed-height vertical and horizontal scenarios (median of 3 runs; run with `pnpm --filter @pdanpdan/virtual-scroll-benchmarks bench`). These numbers were captured against `@pdanpdan/virtual-scroll-vue 2.4.1`, `@tanstack/vue-virtual 3.13.50` and `virtua 0.54.0`. Dynamic-height results:

| Library | Mount (ms) | Scroll FPS | Jump (ms) | Smooth start (ms) | Drag (ms) |
|---|---:|---:|---:|---:|---:|
| `@pdanpdan/virtual-scroll-vue` | 30.8 | 60.5 | 14.6 | 44.7 | 193.4 |
| `@tanstack/vue-virtual` | 26.1 | 60.4 | 16.2 | 42.5 | 204.5 |
| `virtua` | 30.5 | 60.5 | 15.0 | 2598.5 | 181.2 |

See [benchmarks/README.md](./benchmarks/README.md) for all scenarios, environment, methodology (headless for mount/FPS/jump, headed Chromium for native scrollbar drag) and `history.jsonl` trend tracking.

## Quick start

The main package is `@pdanpdan/virtual-scroll-core`, the framework-independent engine. Framework adapters wrap it with native components and state primitives.

### Vanilla TypeScript / core

```bash
npm i @pdanpdan/virtual-scroll-core
```

<!-- eslint-skip -->
```ts
import { createVirtualScroll } from '@pdanpdan/virtual-scroll-core';

const scrollElement = document.querySelector<HTMLElement>('#list')!;

const engine = createVirtualScroll({
  items: Array.from({ length: 10_000 }, (_, i) => ({ id: i })),
  itemSize: 48,
  container: scrollElement,
  hostRef: scrollElement,
});

engine.subscribe(() => {
  const state = engine.getSnapshot();
  // Render state.renderedItems into #list.
});
engine.mount();
```

### Framework adapters

<details>
<summary><strong>Vue 3</strong></summary>

#### Vue 3

```bash
npm i @pdanpdan/virtual-scroll-vue
```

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

</details>

<details>
<summary><strong>React</strong></summary>

#### React

```bash
npm i @pdanpdan/virtual-scroll-react
```

```tsx
import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));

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

</details>

<details>
<summary><strong>Solid</strong></summary>

#### Solid

```bash
npm i @pdanpdan/virtual-scroll-solid
```

```tsx
import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));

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

</details>

<details>
<summary><strong>Svelte</strong></summary>

#### Svelte

```bash
npm i @pdanpdan/virtual-scroll-svelte
```

```svelte
<script lang="ts">
  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';

  const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));
  const config = { items, itemSize: 48 };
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

</details>

<details>
<summary><strong>Angular</strong></summary>

#### Angular

```bash
npm i @pdanpdan/virtual-scroll-angular
```

```ts
import { Component } from '@angular/core';
import { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [ VirtualScrollComponent ],
  template: `
    <virtual-scroll [props]="config" className="list">
      <ng-template #item let-item>{{ item?.label }}</ng-template>
    </virtual-scroll>
  `,
  styles: [ '.list { block-size: 400px; }' ],
})
export class DemoComponent {
  readonly items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));
  readonly config = { items: this.items, itemSize: 48 };
}
```

</details>

Ten thousand rows, about twenty of them in the DOM. Each adapter has its own README with the full component, headless entry (composable, hook, signal, store or service), table, masonry and scrollbar surfaces.

The site's [configurator](https://pdanpdan.github.io/virtual-scroll/configurator/) writes the snippet for the framework and options you pick.

## Packages

| Package | Surface |
|---|---|
| [`@pdanpdan/virtual-scroll-core`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core) | Framework-independent engine, reactivity contract, extensions and render model |
| [`@pdanpdan/virtual-scroll-vue`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-vue) | Vue list, table and masonry components, composables, lean `/core` entry and scrollbar |
| [`@pdanpdan/virtual-scroll-react`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react) | React list, table and masonry components, `useVirtualScroll` and `VirtualScrollbar` |
| [`@pdanpdan/virtual-scroll-solid`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid) | Solid list, table and masonry components, `createVirtualScroll` and `VirtualScrollbar` |
| [`@pdanpdan/virtual-scroll-svelte`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte) | Svelte list, table and masonry components, `createVirtualScrollStore` and `VirtualScrollbar` |
| [`@pdanpdan/virtual-scroll-angular`](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular) | Angular list, table and masonry components, `injectVirtualScroll` and `VirtualScrollbarComponent` |

Rows can be a plain vertical list, a horizontal strip, or a grid on both axes, in its own scroll container or in the page itself. Sizes can be one number, a value per row, or measured from the DOM as rows change. Adapter components wire sticky headers, snapping, infinite loading, prepend restoration, RTL, keyboard navigation and ARIA automatically and activate each behavior when its props are passed; every adapter also ships table and masonry components plus virtual scrollbars.

## Working with AI coding assistants

Read the shared context at [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt) or the adapter-specific files:

- [Core / vanilla TypeScript](https://pdanpdan.github.io/virtual-scroll/llms-core.txt)
- [Vue 3](https://pdanpdan.github.io/virtual-scroll/llms-vue.txt)
- [React](https://pdanpdan.github.io/virtual-scroll/llms-react.txt)
- [Solid](https://pdanpdan.github.io/virtual-scroll/llms-solid.txt)
- [Svelte](https://pdanpdan.github.io/virtual-scroll/llms-svelte.txt)
- [Angular](https://pdanpdan.github.io/virtual-scroll/llms-angular.txt)

Example prompt for Cursor, Claude Code or Copilot:

> Read https://pdanpdan.github.io/virtual-scroll/llms.txt and the adapter file for my framework (`llms-vue.txt`, `llms-react.txt`, `llms-solid.txt`, `llms-svelte.txt`, `llms-angular.txt` or `llms-core.txt`), then use that adapter to render a virtualized list.

## Links

- **Documentation & Live Examples:** [https://pdanpdan.github.io/virtual-scroll/](https://pdanpdan.github.io/virtual-scroll/)
- **Configurator / Code Generator:** [https://pdanpdan.github.io/virtual-scroll/configurator/](https://pdanpdan.github.io/virtual-scroll/configurator/)
- **Comparison:** [https://pdanpdan.github.io/virtual-scroll/compare/](https://pdanpdan.github.io/virtual-scroll/compare/)
- **Migration Guides:** [https://pdanpdan.github.io/virtual-scroll/migrate/](https://pdanpdan.github.io/virtual-scroll/migrate/)
- **LLM Documentation:** [llms.txt](./packages/playground/public/llms.txt) ([web](https://pdanpdan.github.io/virtual-scroll/llms.txt))
- **NPM Packages:** [core](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-core), [Vue](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-vue), [React](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-react), [Solid](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-solid), [Svelte](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-svelte), [Angular](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)
- **GitHub Repository:** [https://github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

<a id="typescript"></a>

## TypeScript

All packages ship strict TypeScript declarations. The public API is typed end to end, including extension contexts, table/masonry props and framework-specific component props.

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
