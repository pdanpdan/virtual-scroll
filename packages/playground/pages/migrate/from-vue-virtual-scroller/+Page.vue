<script setup lang="ts">
import CodeBlock from '#/components/CodeBlock.vue';
import { after, before, dynamicAfter, dynamicBefore } from '#/lib/migration-examples';
import { normalizeHref } from '#/lib/url';
</script>

<template>
  <div class="app-header-card">
    <div class="app-header-body">
      <div>
        <h1 class="text-primary">Migrate from vue-virtual-scroller</h1>
        <p class="text-base @4xl:text-xl opacity-60 font-medium mt-1">
          Replace <code>RecycleScroller</code> and <code>DynamicScroller</code> with <code>VirtualScroll</code> from <code>@pdanpdan/virtual-scroll-vue</code>.
        </p>
      </div>
    </div>
  </div>

  <div class="space-y-8">
    <section class="app-card p-4 @4xl:p-6">
      <div class="docs-table-container">
        <table class="docs-table">
          <thead>
            <tr>
              <th>vue-virtual-scroller</th>
              <th>Virtual Scroll</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>items</code></td>
              <td><code>items</code></td>
              <td>Same array; sparse arrays are supported for index-only lists.</td>
            </tr>
            <tr>
              <td><code>item-size</code></td>
              <td><code>item-size</code></td>
              <td>Number, repeating array pattern or function; omit it for measured dynamic heights.</td>
            </tr>
            <tr>
              <td><code>RecycleScroller</code></td>
              <td>Fixed/known sizes</td>
              <td>Pass a numeric <code>item-size</code> or an array/function when sizes are known up front.</td>
            </tr>
            <tr>
              <td><code>DynamicScroller</code> + <code>DynamicScrollerItem</code></td>
              <td>Omitted <code>item-size</code></td>
              <td>No wrapper component or <code>size-dependencies</code>: rows are measured with <code>ResizeObserver</code> and corrected automatically.</td>
            </tr>
            <tr>
              <td><code>min-item-size</code></td>
              <td>Initial estimate</td>
              <td>Measured rows start from <code>defaultItemSize</code> (default <code>40</code>px) until the first measurement; pass <code>:default-item-size="60"</code> to match <code>min-item-size="60"</code>, or use an explicit <code>item-size</code> function if you have known estimates.</td>
            </tr>
            <tr>
              <td><code>key-field</code></td>
              <td>Rendered by index</td>
              <td>Rows are keyed by index in the rendered window; keep row state in your data (keyed by item id), not in DOM state.</td>
            </tr>
            <tr>
              <td><code>page-mode</code></td>
              <td><code>container: window</code></td>
              <td>Use the browser window as the scroll container (coordinate scaling and virtual scrollbars are unavailable in that mode).</td>
            </tr>
            <tr>
              <td><code>emit-update</code> / <code>update</code></td>
              <td>Reactive <code>items</code></td>
              <td>Pass a reactive array/computed; updates flow through the engine without an explicit update event.</td>
            </tr>
            <tr>
              <td><code>scrollToItem(index)</code></td>
              <td><code>scrollToIndex(index, null, { align })</code></td>
              <td>Call on the component ref; <code>align</code> accepts <code>'start' | 'center' | 'end' | 'auto'</code>.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="text-sm opacity-80 mt-4">
        <strong>Styles:</strong> both libraries need their stylesheet imported; the snippets include
        <code>@pdanpdan/virtual-scroll-vue/style.css</code> instead of <code>vue-virtual-scroller/dist/vue-virtual-scroller.css</code>.
      </p>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="docs-section-header !mt-0">Fixed-size list</h2>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
        <div>
          <h3 class="font-bold mb-2">Before</h3>
          <CodeBlock plain lang="vue" :code="before" />
        </div>
        <div>
          <h3 class="font-bold mb-2">After</h3>
          <CodeBlock plain lang="vue" :code="after" />
        </div>
      </div>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="docs-section-header !mt-0">Dynamic heights</h2>
      <p class="text-sm opacity-80 mb-4">
        Both snippets assume the same stylesheet import as above and <code>items</code> shaped as <code>{ id, body }</code>;
        heights are measured from the rendered content.
      </p>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
        <div>
          <h3 class="font-bold mb-2">Before</h3>
          <CodeBlock plain lang="vue" :code="dynamicBefore" />
        </div>
        <div>
          <h3 class="font-bold mb-2">After</h3>
          <CodeBlock plain lang="vue" :code="dynamicAfter" />
        </div>
      </div>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="text-lg font-bold mb-2">Next steps</h2>
      <div class="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
        <a :href="normalizeHref('/essential-vertical-dynamic')" class="link link-primary">Vertical Dynamic demo</a>
        <a :href="normalizeHref('/configurator')" class="link link-primary">Configurator</a>
        <a :href="normalizeHref('/compare')" class="link link-primary">Comparison</a>
        <a :href="normalizeHref('/docs')" class="link link-primary">Documentation</a>
      </div>
    </section>
  </div>
</template>
