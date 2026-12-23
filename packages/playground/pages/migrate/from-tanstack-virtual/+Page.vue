<script setup lang="ts">
import CodeBlock from '#/components/CodeBlock.vue';
import { oursReact, oursVue, tanstackReact, tanstackVue } from '#/lib/migration-examples';
import { normalizeHref } from '#/lib/url';
</script>

<template>
  <div class="app-header-card">
    <div class="app-header-body">
      <div>
        <h1 class="text-primary">Migrate from TanStack Virtual</h1>
        <p class="text-base @4xl:text-xl opacity-60 font-medium mt-1">
          Replace <code>@tanstack/vue-virtual</code> or <code>@tanstack/react-virtual</code> with a component that owns the scroll container and row layout.
        </p>
      </div>
    </div>
  </div>

  <div class="space-y-8">
    <section class="app-card p-4 @4xl:p-6">
      <p class="text-sm opacity-80 mb-4">
        TanStack Virtual is headless: you position every row yourself from <code>getVirtualItems()</code> and <code>getTotalSize()</code>.
        <code>@pdanpdan/virtual-scroll-*</code> ships the same native-scroll model, but the component renders the container, wrapper and
        item offsets for you; the headless API remains available if you want to keep your own markup.
      </p>
      <div class="docs-table-container">
        <table class="docs-table">
          <thead>
            <tr>
              <th>TanStack Virtual</th>
              <th>Virtual Scroll</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>count</code></td>
              <td><code>items</code> array</td>
              <td>Length drives the item count; sparse arrays (e.g. <code>new Array(100_000)</code>) work for index-only lists.</td>
            </tr>
            <tr>
              <td><code>getScrollElement</code></td>
              <td><code>container</code> / <code>hostRef</code></td>
              <td>The component owns its root container by default; pass <code>container</code> (element or <code>window</code>) to use another scroller.</td>
            </tr>
            <tr>
              <td><code>estimateSize</code></td>
              <td><code>itemSize</code></td>
              <td>Number, repeating array or function. Omit it (dynamic mode) to measure rows with <code>ResizeObserver</code>.</td>
            </tr>
            <tr>
              <td><code>overscan</code></td>
              <td><code>bufferBefore</code> / <code>bufferAfter</code></td>
              <td>Both default to 5 rendered items outside the viewport.</td>
            </tr>
            <tr>
              <td><code>getVirtualItems()</code></td>
              <td><code>renderedItems</code></td>
              <td>Each entry exposes <code>item</code>, <code>index</code> and <code>offset</code> (<code>offset.x</code> / <code>offset.y</code>).</td>
            </tr>
            <tr>
              <td><code>getTotalSize()</code></td>
              <td><code>totalHeight</code> / <code>totalWidth</code></td>
              <td>Display-unit wrapper size; coordinate scaling handles content past the browser limit.</td>
            </tr>
            <tr>
              <td><code>scrollToIndex(i, { align })</code></td>
              <td><code>scrollToIndex(i, null, { align })</code></td>
              <td>Component ref (or headless API); <code>align</code> accepts <code>'start' | 'center' | 'end' | 'auto'</code>.</td>
            </tr>
            <tr>
              <td><code>measureElement</code></td>
              <td>Automatic measurement</td>
              <td>Rows are measured on mount/resize; call <code>updateItemSize(index, inlineSize, blockSize, element)</code> to push a manual size.</td>
            </tr>
            <tr>
              <td><code>useWindowVirtualizer</code></td>
              <td><code>container: window</code></td>
              <td>Coordinate scaling and virtual scrollbars are unavailable with a window/body container.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="text-sm opacity-80 mt-4">
        Need to keep your own DOM? Use <code>useVirtualScroll(props)</code> (Vue/React) or <code>createVirtualScroll</code> (core) and render
        from <code>renderedItems</code> exactly as you did with <code>getVirtualItems()</code>. Note the return-shape difference:
        Vue's <code>useVirtualScroll(props)</code> returns reactive refs (<code>renderedItems.value</code> in script,
        <code>renderedItems</code> in template), while React's <code>useVirtualScroll(props)</code> returns snapshot fields as
        plain values (<code>renderedItems</code> array) alongside <code>engine</code> and <code>setProps</code>.
      </p>
      <p class="text-sm opacity-80 mt-4">
        <strong>Styles:</strong> the Vue adapter requires importing <code>@pdanpdan/virtual-scroll-vue/style.css</code>; the React, Solid,
        Svelte and Angular adapters need no stylesheet import: layout styles are applied inline and scrollbar/table styles are
        injected at runtime as <code>&lt;style&gt;</code> tags. The core package is unstyled.
      </p>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="docs-section-header !mt-0">Vue 3</h2>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
        <div>
          <h3 class="font-bold mb-2">Before: <code>@tanstack/vue-virtual</code></h3>
          <CodeBlock plain lang="vue" :code="tanstackVue" />
        </div>
        <div>
          <h3 class="font-bold mb-2">After: <code>@pdanpdan/virtual-scroll-vue</code></h3>
          <CodeBlock plain lang="vue" :code="oursVue" />
        </div>
      </div>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="docs-section-header !mt-0">React</h2>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
        <div>
          <h3 class="font-bold mb-2">Before: <code>@tanstack/react-virtual</code></h3>
          <CodeBlock plain lang="tsx" :code="tanstackReact" />
        </div>
        <div>
          <h3 class="font-bold mb-2">After: <code>@pdanpdan/virtual-scroll-react</code></h3>
          <CodeBlock plain lang="tsx" :code="oursReact" />
        </div>
      </div>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="text-lg font-bold mb-2">Next steps</h2>
      <p class="text-sm opacity-80 mb-3">
        Try the live demos or generate a starting point for your options:
      </p>
      <div class="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
        <a :href="normalizeHref('/essential-vertical-dynamic')" class="link link-primary">Vertical Dynamic demo</a>
        <a :href="normalizeHref('/configurator')" class="link link-primary">Configurator</a>
        <a :href="normalizeHref('/compare')" class="link link-primary">Comparison</a>
        <a :href="normalizeHref('/docs')" class="link link-primary">Documentation</a>
      </div>
    </section>
  </div>
</template>
