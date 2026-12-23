<script setup lang="ts">
import CodeBlock from '#/components/CodeBlock.vue';
import { afterFixed, afterVariable, beforeFixed, beforeVariable } from '#/lib/migration-examples';
import { normalizeHref } from '#/lib/url';
</script>

<template>
  <div class="app-header-card">
    <div class="app-header-body">
      <div>
        <h1 class="text-primary">Migrate from react-window</h1>
        <p class="text-base @4xl:text-xl opacity-60 font-medium mt-1">
          Replace <code>FixedSizeList</code> and <code>VariableSizeList</code> with <code>VirtualScroll</code> from <code>@pdanpdan/virtual-scroll-react</code>.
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
              <th>react-window</th>
              <th>Virtual Scroll (React)</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>FixedSizeList</code></td>
              <td><code>VirtualScroll</code> with numeric <code>itemSize</code></td>
              <td>The component renders the container and wrapper itself.</td>
            </tr>
            <tr>
              <td><code>VariableSizeList</code></td>
              <td><code>VirtualScroll</code> with <code>itemSize</code> function</td>
              <td><code>(item, index) =&gt; number</code>; omit <code>itemSize</code> to measure dynamic rows automatically.</td>
            </tr>
            <tr>
              <td><code>itemCount</code></td>
              <td><code>items</code></td>
              <td>Array length; sparse arrays work for index-only lists.</td>
            </tr>
            <tr>
              <td><code>height</code> / <code>width</code></td>
              <td>Container CSS size</td>
              <td>Set the size on the component's own style/class instead of props.</td>
            </tr>
            <tr>
              <td><code>itemData</code></td>
              <td>Closure / <code>items</code></td>
              <td><code>renderItem(item, slot)</code> receives the item directly and the index in <code>slot.index</code>.</td>
            </tr>
            <tr>
              <td><code>horizontal</code></td>
              <td><code>direction="horizontal"</code></td>
              <td>Also supports <code>direction="both"</code> for two-axis grids.</td>
            </tr>
            <tr>
              <td><code>onItemsRendered</code></td>
              <td><code>onVisibleRangeChange</code></td>
              <td>Fires with the visible range when it changes.</td>
            </tr>
            <tr>
              <td><code>scrollToItem(index, align)</code></td>
              <td><code>scrollToIndex(index, null, { align })</code></td>
              <td>Call through a component <code>ref</code>; <code>align</code> accepts <code>'start' | 'center' | 'end' | 'auto'</code>.</td>
            </tr>
            <tr>
              <td><code>outerElementType</code> / <code>innerElementType</code></td>
              <td><code>VirtualScrollTable</code></td>
              <td>For real <code>&lt;table&gt;</code> markup with sticky headers and measured rows, use the table component.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="text-sm opacity-80 mt-4">
        <strong>Styles:</strong> the React adapter needs no stylesheet import - layout styles are applied inline, and scrollbar/table rules are injected at runtime as <code>&lt;style&gt;</code> tags. Set the
        container size with <code>style</code> (for example <code>blockSize: 384</code>) and give each row its owned height.
      </p>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="docs-section-header !mt-0">Fixed-size list</h2>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
        <div>
          <h3 class="font-bold mb-2">Before</h3>
          <CodeBlock plain lang="tsx" :code="beforeFixed" />
        </div>
        <div>
          <h3 class="font-bold mb-2">After</h3>
          <CodeBlock plain lang="tsx" :code="afterFixed" />
        </div>
      </div>
    </section>

    <section class="app-card p-4 @4xl:p-6">
      <h2 class="docs-section-header !mt-0">Variable item heights</h2>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
        <div>
          <h3 class="font-bold mb-2">Before</h3>
          <CodeBlock plain lang="tsx" :code="beforeVariable" />
        </div>
        <div>
          <h3 class="font-bold mb-2">After</h3>
          <CodeBlock plain lang="tsx" :code="afterVariable" />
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
