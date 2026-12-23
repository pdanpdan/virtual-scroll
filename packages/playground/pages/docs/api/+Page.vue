<script setup lang="ts">
import CodeBlock from '#/components/CodeBlock.vue';
import DocsPageHeader from '#/components/DocsPageHeader.vue';
import { useDocsContext } from '#/lib/docs-context';

const {
  docs,
  docsAnchorHref,
  docsDefaultValues: defaultValues,
  methodBadge,
} = useDocsContext();
</script>

<template>
  <DocsPageHeader
    title="API Reference"
    description="Shared types, methods, engine internals and SSR support."
  >
    <!-- 7. API Reference -->
    <section id="api-reference">
      <h2 class="docs-section-header">
        <a href="#api-reference" aria-label="Link to API Reference section">
          API Reference
        </a>
      </h2>

      <h3 id="types" class="docs-section-header text-2xl mt-16">
        <a href="#types" aria-label="Link to Types section">
          Types
        </a>
      </h3>

      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-6">
        <p>
          Two coordinate systems appear throughout these types: <strong>VU</strong> (virtual units) are the real
          logical content sizes and scroll positions, while <strong>DU</strong> (display units) are the DOM pixels
          the browser can handle, capped below the browser's roughly 10M px limit. When content exceeds that limit,
          a scale factor maps VU to DU while wheel, touch and scrollbar input keep 1:1 content movement.
        </p>
      </div>

      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4 mb-12 text-base-content/80">
        <div id="scroll-direction" class="card bg-base-300 p-4 border border-base-content/5">
          <h4 id="scroll-direction-2" class="docs-prop-subheader text-primary mb-2">
            <a href="#scroll-direction-2" aria-label="Link to ScrollDirection section">
              ScrollDirection
            </a>
          </h4>
          <CodeBlock class="docs-code-block" lang="ts" code="'vertical' | 'horizontal' | 'both'" />
          <p class="text-xs opacity-60 mt-2 italic">Defines the virtualization axes for the VirtualScroll component.</p>
        </div>
        <div id="scroll-axis" class="card bg-base-300 p-4 border border-base-content/5">
          <h4 id="scroll-axis-2" class="docs-prop-subheader text-primary mb-2">
            <a href="#scroll-axis-2" aria-label="Link to ScrollAxis section">
              ScrollAxis
            </a>
          </h4>
          <CodeBlock class="docs-code-block" lang="ts" code="'vertical' | 'horizontal'" />
          <p class="text-xs opacity-60 mt-2 italic">Used specifically for individual scrollbar instances.</p>
        </div>
      </div>

      <!-- ScrollDetails -->
      <section id="scroll-details" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#scroll-details" aria-label="Link to ScrollDetails&lt;T&gt; section">
            ScrollDetails&lt;T&gt;
          </a>
        </h4>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>items</code></td><td><code><a href="#rendered-item" class="link link-primary">RenderedItem&lt;T&gt;</a>[]</code></td><td>Rendered items in the buffer.</td></tr>
              <tr><td><code>currentIndex</code></td><td><code>number</code></td><td>First visible row index below any sticky header.</td></tr>
              <tr><td><code>currentColIndex</code></td><td><code>number</code></td><td>First visible column index after any sticky column.</td></tr>
              <tr><td><code>currentEndIndex</code></td><td><code>number</code></td><td>Index of the last item visible above any sticky footer.</td></tr>
              <tr><td><code>currentEndColIndex</code></td><td><code>number</code></td><td>Index of the last column visible before any sticky end column (grid mode).</td></tr>
              <tr><td><code>scrollOffset</code></td><td><code>{ x, y }</code></td><td>Current relative scroll position in virtual units (VU).</td></tr>
              <tr><td><code>displayScrollOffset</code></td><td><code>{ x, y }</code></td><td>Current physical scroll position in display pixels (DU).</td></tr>
              <tr><td><code>viewportSize</code></td><td><code>{ width, height }</code></td><td>Dimensions of the visible viewport in virtual units (VU).</td></tr>
              <tr><td><code>displayViewportSize</code></td><td><code>{ width, height }</code></td><td>Physical dimensions of the visible viewport in display pixels (DU).</td></tr>
              <tr><td><code>totalSize</code></td><td><code>{ width, height }</code></td><td>Estimated total content dimensions (VU).</td></tr>
              <tr><td><code>isScrolling</code></td><td><code>boolean</code></td><td>Active scrolling state.</td></tr>
              <tr><td><code>isProgrammaticScroll</code></td><td><code>boolean</code></td><td>True if triggered by <code>scrollToIndex/Offset</code>.</td></tr>
              <tr><td><code>range</code></td><td><code>{ start, end }</code></td><td>Range of currently rendered item indices, including the scroll buffer (inclusive start, exclusive end).</td></tr>
              <tr><td><code>columnRange</code></td><td><code><a href="#column-range" class="link link-primary">ColumnRange</a></code></td><td>Visible column range (grid).</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- RenderedItem -->
      <section id="rendered-item" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#rendered-item" aria-label="Link to RenderedItem&lt;T&gt; section">
            RenderedItem&lt;T&gt;
          </a>
        </h4>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>item</code></td><td><code>T</code></td><td>The source data item.</td></tr>
              <tr><td><code>index</code></td><td><code>number</code></td><td>Item's position in the array.</td></tr>
              <tr><td><code>offset</code></td><td><code>{ x, y }</code></td><td>Absolute pixel position within the wrapper (DU).</td></tr>
              <tr><td><code>size</code></td><td><code>{ width, height }</code></td><td>Current dimensions (VU).</td></tr>
              <tr><td><code>originalX</code> / <code>originalY</code></td><td><code>number</code></td><td>Offsets before any sticky adjustments (VU).</td></tr>
              <tr><td><code>isSticky</code></td><td><code>boolean</code></td><td>Is configured as sticky.</td></tr>
              <tr><td><code>isStickyActive</code></td><td><code>boolean</code></td><td>Currently stuck to the edge.</td></tr>
              <tr><td><code>isStickyActiveX</code> / <code>isStickyActiveY</code></td><td><code>boolean</code></td><td>Currently stuck to the horizontal/vertical edge respectively.</td></tr>
              <tr><td><code>stickyOffset</code></td><td><code>{ x, y }</code></td><td>Translation applied for sticky pushing effect (DU).</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ColumnRange -->
      <section id="column-range" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#column-range" aria-label="Link to ColumnRange section">
            ColumnRange
          </a>
        </h4>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>start</code></td><td><code>number</code></td><td>Index of first rendered column.</td></tr>
              <tr><td><code>end</code></td><td><code>number</code></td><td>Index of last rendered column (exclusive).</td></tr>
              <tr><td><code>padStart</code></td><td><code>number</code></td><td>Pixel space to maintain before columns (VU).</td></tr>
              <tr><td><code>padEnd</code></td><td><code>number</code></td><td>Pixel space to maintain after columns (VU).</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- LoadDetails -->
      <section id="load-details" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#load-details" aria-label="Link to LoadDetails section">
            LoadDetails
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 opacity-80 italic text-base-content/70">
          <p>Second argument of the <code>load</code> event and of the infinite loading <code>onLoad</code> callback.</p>
        </div>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>velocity</code></td><td><code>number</code></td><td>Scroll velocity on the axis in virtual units (VU) per millisecond; <code>0</code> when it cannot be measured.</td></tr>
              <tr><td><code>direction</code></td><td><code>'start' | 'end' | null</code></td><td>Direction of the scroll on the axis, or <code>null</code> when no direction has been observed yet.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ScrollSnapshot -->
      <section id="scroll-snapshot" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#scroll-snapshot" aria-label="Link to ScrollSnapshot section">
            ScrollSnapshot
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 opacity-80 italic text-base-content/70">
          <p>
            A saved position, returned by <code>save()</code> and accepted by <code>restore()</code> on the
            <a :href="docsAnchorHref('use-snapshots-extension')" class="link link-primary">snapshots extension</a>.
          </p>
        </div>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>index</code></td><td><code>number</code></td><td>Index of the first visible item at the saved position.</td></tr>
              <tr><td><code>offset</code></td><td><code>number</code></td><td>Offset (VU) inside that item, measured from its start.</td></tr>
              <tr><td><code>total</code></td><td><code>number</code></td><td>Number of items the snapshot was taken with; <code>restore()</code> refuses it when the current count differs.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- VirtualScrollProps -->
      <section id="virtual-scroll-props" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#virtual-scroll-props" aria-label="Link to VirtualScrollProps&lt;T&gt; section">
            VirtualScrollProps&lt;T&gt;
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 opacity-80 italic text-base-content/70">
          <p>Core configuration properties shared by the engine, adapters and headless APIs (a subset of the full prop tables above; <code>hostElement</code>/<code>hostRef</code> and <code>stickyStart</code>/<code>stickyEnd</code> are engine-level fields).</p>
        </div>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-sm table-zebra w-full min-w-150">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs opacity-90">
              <tr><td><code>items</code></td><td><code>T[]</code></td><td>Data source. Required.</td></tr>
              <tr><td><code>itemSize</code></td><td><code>num | arr | fn | null</code></td><td>Sizing logic (fixed, circular array pattern, or function). Omitted/<code>null</code> measures rows; the estimate before measurement is <code>{{ defaultValues.itemSize }}</code>px.</td></tr>
              <tr><td><code>direction</code></td><td><code><a href="#scroll-direction" class="link link-primary">ScrollDirection</a></code></td><td><code>'vertical' | 'horizontal' | 'both'</code>.</td></tr>
              <tr><td><code>bufferBefore</code> / <code>bufferAfter</code></td><td><code>number</code></td><td>Items outside viewport. Default: {{ defaultValues.buffer }}.</td></tr>
              <tr><td><code>container</code></td><td><code>HTMLElement | Window</code></td><td>Scroll container. Defaults to component root.</td></tr>
              <tr><td><code>hostElement</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement" target="_blank" rel="noopener" class="link link-primary">HTMLElement</a></code></td><td>Reference for offset calculation (DU).</td></tr>
              <tr><td><code>ssrRange</code></td><td><code><a href="#ssr-support" class="link link-primary">SSRRange</a></code></td><td>Pre-rendered range for SSR.</td></tr>
              <tr><td><code>columnCount</code></td><td><code>number</code></td><td>Total columns for grid mode.</td></tr>
              <tr><td><code>columnWidth</code></td><td><code>num | arr | fn | null</code></td><td>Column sizing. Omitted/<code>null</code> measures columns; the estimate before measurement is <code>{{ defaultValues.columnWidth }}</code>px.</td></tr>
              <tr><td><code>scrollPaddingStart</code> / <code>End</code></td><td><code>num | {x, y}</code></td><td>Pixel offsets for scroll limits.</td></tr>
              <tr><td><code>gap</code> / <code>columnGap</code></td><td><code>number</code></td><td>Pixel space between items/cols.</td></tr>
              <tr><td><code>restoreScrollOnPrepend</code></td><td><code>boolean</code></td><td>Keep the position when items are added to the top (chat history).</td></tr>
              <tr><td><code>keyboardActivation</code></td><td><code>'auto' | 'item' | 'viewport'</code></td><td>Keyboard model. <code>'auto'</code> (default) tracks a roving active item only for roles with an active descendant (<code>listbox</code>, <code>menu</code>, <code>tree</code>), and scrolls the viewport for every other role.</td></tr>
              <tr><td><code>snap</code></td><td><code><a href="#snap-modes" class="link link-primary">SnapMode</a></code></td><td>Auto-alignment after scroll stop.</td></tr>
              <tr><td><code>initialScrollIndex</code></td><td><code>number</code></td><td>Mount-time jump index.</td></tr>
              <tr><td><code>initialScrollAlign</code></td><td><code><a href="#alignments" class="link link-primary">ScrollAlignment</a> | <a href="#scroll-alignment-options" class="link link-primary">Options</a></code></td><td>Alignment for initial jump.</td></tr>
              <tr><td><code>defaultItemSize</code></td><td><code>number</code></td><td>Estimate for dynamic items.</td></tr>
              <tr><td><code>defaultColumnWidth</code></td><td><code>number</code></td><td>Estimate for dynamic columns.</td></tr>
              <tr><td><code>debug</code></td><td><code>boolean</code></td><td>Enable visualization.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- UseVirtualScrollbarProps -->
      <section id="use-virtual-scrollbar-props" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#use-virtual-scrollbar-props" aria-label="Link to UseVirtualScrollbarProps section">
            UseVirtualScrollbarProps
          </a>
        </h4>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-sm table-zebra w-full min-w-150">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs opacity-90">
              <tr><td><code>axis</code></td><td><code><a href="#scroll-axis" class="link link-primary">ScrollAxis</a></code></td><td>Axis of the scrollbar.</td></tr>
              <tr><td><code>totalSize</code></td><td><code>number</code></td><td>Total size of content in pixels.</td></tr>
              <tr><td><code>position</code></td><td><code>number</code></td><td>Current scroll position in pixels.</td></tr>
              <tr><td><code>viewportSize</code></td><td><code>number</code></td><td>Visible area size in pixels.</td></tr>
              <tr><td><a href="#method-scrolltooffset" class="link font-bold text-secondary">scrollToOffset</a></td><td><code>(offset: number) => void</code></td><td>Callback to update position.</td></tr>
              <tr><td><code>containerId</code></td><td><code>string</code></td><td>ID for accessibility.</td></tr>
              <tr><td><code>isRtl</code></td><td><code>boolean</code></td><td>Enable RTL mapping.</td></tr>
              <tr><td><code>ariaLabel</code></td><td><code>string</code></td><td>Accessible label for the scrollbar.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ScrollToIndexOptions -->
      <section id="scroll-to-index-options" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#scroll-to-index-options" aria-label="Link to ScrollToIndexOptions section">
            ScrollToIndexOptions
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 text-base-content/80">
          <p>Full configuration for index-based scrolling.</p>
        </div>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>align</code></td><td><code><a href="#alignments" class="link link-primary">ScrollAlignment</a> | <a href="#scroll-alignment-options" class="link link-primary">Options</a></code></td><td>Where to align the item (default: <code>'auto'</code>).</td></tr>
              <tr><td><code>behavior</code></td><td><code>'auto' | 'smooth'</code></td><td>Scroll behavior (default: <code>'smooth'</code>).</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ScrollAlignmentOptions -->
      <section id="scroll-alignment-options" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#scroll-alignment-options" aria-label="Link to ScrollAlignmentOptions section">
            ScrollAlignmentOptions
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 text-base-content/80">
          <p>Allows axis-specific alignment in <code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code>.</p>
        </div>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>x</code></td><td><code><a href="#alignments" class="link link-primary">ScrollAlignment</a></code></td><td>Alignment on the horizontal axis.</td></tr>
              <tr><td><code>y</code></td><td><code><a href="#alignments" class="link link-primary">ScrollAlignment</a></code></td><td>Alignment on the vertical axis.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ScrollAlignment -->
      <section id="alignments" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#alignments" aria-label="Link to ScrollAlignment section">
            ScrollAlignment
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 text-base-content/80">
          <p>Controls the item's final position in the viewport during <code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code>.</p>
        </div>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr>
                <th class="w-1/4">Value</th>
                <th>Behavior</th>
              </tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr>
                <td><code class="docs-prop-name">'start'</code></td>
                <td>Aligns to top (vertical) or left (horizontal) edge.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">'center'</code></td>
                <td>Aligns to viewport center.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">'end'</code></td>
                <td>Aligns to bottom (vertical) or right (horizontal) edge.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">'auto'</code> <span class="badge badge-sm badge-outline opacity-50 ms-1 whitespace-nowrap">Default</span></td>
                <td>If the item is already fully visible, no scroll occurs. Otherwise, aligns to 'start' or 'end' to bring it into view.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- SnapMode -->
      <section id="snap-modes" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#snap-modes" aria-label="Link to SnapMode section">
            SnapMode
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 text-base-content/80">
          <p>Defines how items align when user scrolling stops. Snapping is disabled for items larger than the viewport.</p>
        </div>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr>
                <th class="w-1/4">Value</th>
                <th>Behavior</th>
              </tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr>
                <td><code class="docs-prop-name">false</code></td>
                <td>No snapping (default).</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">true</code> / <code class="docs-prop-name">'auto'</code></td>
                <td>Direction-aware: if scrolling towards start, acts as <code>'end'</code>. If scrolling towards end, acts as <code>'start'</code>.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">'next'</code></td>
                <td>Snaps to the next (closest) snap position in the direction of the scroll.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">'start'</code></td>
                <td>Snaps the first visible item to the top/left edge if >= 50% is visible, otherwise snaps the next item.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">'center'</code></td>
                <td>Snaps the item intersecting the viewport center to be exactly centered.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">'end'</code></td>
                <td>Snaps the last visible item to the bottom/right edge if >= 50% is visible, otherwise snaps the previous item.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <h3 id="methods-3" class="docs-section-header text-2xl mt-24 text-secondary">
        <a href="#methods-3" aria-label="Link to Methods section">
          Methods
        </a>
      </h3>

      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p v-html="docs.methods.intro" />
      </div>

      <div class="space-y-8 mb-10">
        <!-- Method: scrollToIndex -->
        <div id="method-scrolltoindex" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> scrollToIndex()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="scrollToIndex(
  rowIndex?: number | null,
  colIndex?: number | null,
  options?: ScrollAlignment | ScrollAlignmentOptions | ScrollToIndexOptions
): ScrollToIndexResult"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Scrolls a specific item into view. If the item's size is dynamic and not yet measured, the scroll position is corrected after rendering. A user scroll during a smooth animation cancels it. Returns the computed scroll targets in virtual and display units (<code>ScrollToIndexResult</code>).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>rowIndex</code></td><td><code>number | null</code></td><td>Target row. <code>null</code> to keep current Y. Optional.</td></tr>
                  <tr><td><code>colIndex</code></td><td><code>number | null</code></td><td>Target column. <code>null</code> to keep current X. Optional.</td></tr>
                  <tr><td><code>options</code></td><td><code><a href="#scroll-to-index-options" class="link link-secondary">Options</a></code></td><td>Alignment and behavior settings.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: scrollToOffset -->
        <div id="method-scrolltooffset" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> scrollToOffset()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="scrollToOffset(
  x?: number | null,
  y?: number | null,
  options?: ScrollToOffsetOptions
): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Scrolls the container to an absolute pixel position. Clamped between <code>0</code> and the calculated total size; the target is re-clamped when measurements settle (dynamic items).</p>
            <p><code>endExtraX</code> / <code>endExtraY</code> append extra scrollable range (VU) after the content end on that axis, so a block rendered below the items - e.g. an always-rendered loading slot - stays reachable.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>x</code></td><td><code>number | null</code></td><td>Horizontal target in virtual units (VU). <code>null</code> keeps the current X. Optional.</td></tr>
                  <tr><td><code>y</code></td><td><code>number | null</code></td><td>Vertical target in VU. <code>null</code> keeps the current Y. Optional.</td></tr>
                  <tr><td><code>options</code></td><td><code>ScrollToOffsetOptions</code></td><td><code>behavior</code> (<code>'auto'</code> by default, or <code>'smooth'</code>) and <code>endExtraX</code> / <code>endExtraY</code> extra scrollable range in VU. Optional.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: refresh -->
        <div id="method-refresh" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> refresh()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="refresh(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Invalidates all cached measurements and triggers a full re-initialization. Use this if your item source data changes in a way that affects sizes without changing the <code>items</code> array reference.</p>
          </div>
        </div>

        <!-- Method: remeasureItem -->
        <div id="method-remeasureitem" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('component') }}</span> remeasureItem()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="remeasureItem(index: number): boolean"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Reads the current box of one rendered item and registers it as the item's size. Use it after content changes size without a resize the <code>ResizeObserver</code> can see, for example after replacing markup that was measured while hidden. The row keeps its DOM and focus. Returns <code>false</code> when the item is not rendered.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Index of the rendered item to measure. The method returns <code>false</code> when the item is not rendered.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: updateItemSize -->
        <div id="method-updateitemsize" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> updateItemSize()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="updateItemSize(
  index: number,
  inlineSize: number,
  blockSize: number,
  element?: HTMLElement
): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Manually registers a new measurement for a single item. The <code>element</code> parameter allows the virtualizer to detect columns from any internal structure using <code>data-col-index</code> attributes.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Item index.</td></tr>
                  <tr><td><code>inlineSize</code></td><td><code>number</code></td><td>Measured inline size in pixels (width for horizontal writing modes).</td></tr>
                  <tr><td><code>blockSize</code></td><td><code>number</code></td><td>Measured block size in pixels (height).</td></tr>
                  <tr><td><code>element</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement" target="_blank" rel="noopener" class="link link-primary">HTMLElement</a></code></td><td>Measured element; its <code>data-col-index</code> attribute or descendant cells update grid column widths. Optional.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: updateItemSizes -->
        <div id="method-updateitemsizes" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> updateItemSizes()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="updateItemSizes(updates: Array<{ index: number; inlineSize: number; blockSize: number; element?: HTMLElement }>): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Batched version of <code><a href="#method-updateitemsize" class="link link-primary">updateItemSize</a></code>. More efficient when many items are measured simultaneously.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>updates</code></td><td><code>Array&lt;{ index: number; inlineSize: number; blockSize: number; element?: HTMLElement }&gt;</code></td><td>One entry per measured item, with the same fields as <code><a href="#method-updateitemsize" class="link link-primary">updateItemSize</a></code>.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: updateHostOffset -->
        <div id="method-updatehostoffset" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> updateHostOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="updateHostOffset(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Forces a recalculation of the host element's position relative to the scroll container. Call this if the layout changes in a way that shifts the component without triggering a resize event.</p>
          </div>
        </div>

        <!-- Method: updateDirection -->
        <div id="method-updatedirection" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> updateDirection()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="updateDirection(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Manually triggers the detection of the scroll direction (LTR or RTL). The component also performs this automatically on mount and whenever the <code>container</code> prop changes.</p>
          </div>
        </div>

        <!-- Method: getColumnWidth -->
        <div id="method-getcolumnwidth" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getColumnWidth()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getColumnWidth(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the currently calculated width for a specific column index, taking measurements and gaps into account.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Column index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getRowHeight -->
        <div id="method-getrowheight" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getRowHeight()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getRowHeight(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the currently calculated height for a specific row index, taking measurements and gaps into account.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Row (or item) index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getRowOffset -->
        <div id="method-getrowoffset" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getRowOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getRowOffset(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the virtual vertical offset (top) of a row in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Row (or item) index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getColumnOffset -->
        <div id="method-getcolumnoffset" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getColumnOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getColumnOffset(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the virtual horizontal offset (left) of a column in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Column index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getItemOffset -->
        <div id="method-getitemoffset" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getItemOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getItemOffset(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the virtual offset of an item along the scroll axis in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Item index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getItemSize -->
        <div id="method-getitemsize" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getItemSize()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getItemSize(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the size of an item along the scroll axis in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Item index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getRowIndexAt -->
        <div id="method-getrowindexat" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getRowIndexAt()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getRowIndexAt(offset: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the row (or item) index at a specific vertical (or horizontal in horizontal mode) virtual offset (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>offset</code></td><td><code>number</code></td><td>Virtual offset (VU) along the vertical axis, or the horizontal axis in horizontal mode.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getColumnIndexAt -->
        <div id="method-getcolindexat" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> getColumnIndexAt()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getColumnIndexAt(offset: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the column index at a specific horizontal virtual offset (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>offset</code></td><td><code>number</code></td><td>Virtual offset (VU) along the horizontal axis.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getItemAriaProps -->
        <div id="method-getitemariaprops" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('component') }}</span> getItemAriaProps()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getItemAriaProps(index: number): Record<string, string | number | undefined>" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the ARIA attributes for an item at the given index. Includes <code>role</code>, <code>aria-setsize</code>, and <code>aria-posinset</code> (or <code>aria-rowindex</code> for grids).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Item index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: getCellAriaProps -->
        <div id="method-getcellariaprops" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('component') }}</span> getCellAriaProps()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="getCellAriaProps(colIndex: number): Record<string, string | number | undefined>" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the ARIA attributes for a cell at the given column index. Only relevant for <code>direction="both"</code> or <code>role="grid"</code>. Includes <code>role="gridcell"</code> and <code>aria-colindex</code>.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>colIndex</code></td><td><code>number</code></td><td>Column index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Method: stopProgrammaticScroll -->
        <div id="method-stopprogrammaticscroll" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> stopProgrammaticScroll()
          </h4>
          <CodeBlock class="docs-code-block mb-4" lang="ts" code="stopProgrammaticScroll(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Immediately halts any active smooth scroll animation and clears pending scroll requests.</p>
          </div>
        </div>
        <!-- Method: setActiveIndex -->
        <div id="method-setactiveindex" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('component') }}</span> setActiveIndex()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="setActiveIndex(index: number | null): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>
              Sets the item keyboard navigation tracks as active without scrolling it into view, so a click or an
              external selection can be synced in. Pass <code>null</code> (or a negative index) to clear the selection;
              an index past the end clamps to the last item. The active item is exposed through <code>activeIndex</code>
              and the <code>isActive</code> item renderer prop.
            </p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number | null</code></td><td>Item index to track; <code>null</code> (or a negative value) clears the selection. Past-the-end values clamp to the last item.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <!-- Method: handleItemActivate -->
        <div id="method-handleitemactivate" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('component') }}</span> handleItemActivate()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="handleItemActivate(index: number): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>
              Marks an item as the active one and fires <code>itemActivate</code> with the index and the item - wire it
              to a click handler in the item renderer. No-op in the viewport activation model, where nothing is ever
              activated (see <a :href="docsAnchorHref('keyboard-navigation')" class="link link-secondary">Keyboard Navigation</a>).
            </p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Index of the item to activate and pass to the <code>itemActivate</code> event.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-handlescrollcorrection" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScroll') }}</span> handleScrollCorrection()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="handleScrollCorrection(addedX: number, addedY: number): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Applies the delta accumulated by measurement changes above the viewport, keeping the visible content stable when item sizes settle.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>addedX</code></td><td><code>number</code></td><td>Horizontal correction delta in virtual units (VU).</td></tr>
                  <tr><td><code>addedY</code></td><td><code>number</code></td><td>Vertical correction delta in VU.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-getitembasesize" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollSizes') }}</span> getItemBaseSize()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="getItemBaseSize(item: T, index: number): number"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the configured base size for an item (itemSize function result or the default size) used before measurement.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>item</code></td><td><code>T</code></td><td>The data item.</td></tr>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Item index (0-based).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-getsizeat" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollSizes') }}</span> getSizeAt()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="getSizeAt(
  index: number,
  sizeProp: number | (number | null | undefined)[] | ((...args: any[]) => number) | null | undefined,
  defaultSize: number,
  gap: number,
  tree: FenwickTree,
  isX: boolean
): number"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Queries the size of an index from a Fenwick tree, honoring the configured size source, defaults, gaps and tree updates.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Item or column index.</td></tr>
                  <tr><td><code>sizeProp</code></td><td><code>number | (number | null | undefined)[] | ((...args: any[]) => number) | null | undefined</code></td><td>Size source from props: a fixed size, a repeating array, or a function.</td></tr>
                  <tr><td><code>defaultSize</code></td><td><code>number</code></td><td>Fallback size when <code>sizeProp</code> yields no value.</td></tr>
                  <tr><td><code>gap</code></td><td><code>number</code></td><td>Gap after the item or column.</td></tr>
                  <tr><td><code>tree</code></td><td><code><a href="#fenwick-tree" class="link link-primary">FenwickTree</a></code></td><td>Fenwick tree for the axis.</td></tr>
                  <tr><td><code>isX</code></td><td><code>boolean</code></td><td><code>true</code> to resolve the horizontal axis.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-initializesizes" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollSizes') }}</span> initializeSizes()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="initializeSizes(): ItemsChange"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Rebuilds the size trees from the configured sizes and clears all measurement flags.</p>
          </div>
        </div>
        <div id="method-handlepointerdown" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollInertia') }}</span> handlePointerDown()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="handlePointerDown(event: PointerEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Starts scaled drag/inertia handling on pointer down.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>event</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent" target="_blank" rel="noopener" class="link link-primary">PointerEvent</a></code></td><td>Pointer event that starts the drag; only the primary mouse button or touch begins emulation.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-handlepointermove" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollInertia') }}</span> handlePointerMove()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="handlePointerMove(event: PointerEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Tracks pointer movement while dragging (used by scaled touch/wheel inertia).</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>event</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent" target="_blank" rel="noopener" class="link link-primary">PointerEvent</a></code></td><td>Pointer event carrying the current position while dragging.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-handlepointerup" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollInertia') }}</span> handlePointerUp()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="handlePointerUp(event: PointerEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Ends a drag sequence and launches inertia when needed.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>event</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent" target="_blank" rel="noopener" class="link link-primary">PointerEvent</a></code></td><td>Pointer event that ends the drag.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-handlewheel" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollInertia') }}</span> handleWheel()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="handleWheel(event: WheelEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Handles wheel input when coordinate scaling is active so 1:1 movement is preserved.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>event</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent" target="_blank" rel="noopener" class="link link-primary">WheelEvent</a></code></td><td>Wheel event whose delta is applied while coordinate scaling is active.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-stopinertia" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollInertia') }}</span> stopInertia()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="stopInertia(): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Immediately halts any running inertia animation.</p>
          </div>
        </div>
        <div id="method-handlekeydown" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollKeyboard') }}</span> handleKeyDown()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="handleKeyDown(event: KeyboardEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Implements keyboard navigation (arrows, Home/End, PageUp/PageDown) with alignment support.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>event</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent" target="_blank" rel="noopener" class="link link-primary">KeyboardEvent</a></code></td><td>Keyboard event to interpret (navigation and activation keys).</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div id="method-setitemref" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">{{ methodBadge('useVirtualScrollObservers') }}</span> setItemRef()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4"
            lang="ts"
            code="setItemRef(el: unknown, index: number): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Callback ref used by rendered items: registers/unregisters elements for dynamic measurement.</p>
            <div class="overflow-x-auto">
              <table class="table table-sm w-full bg-base-200">
                <thead class="text-base-content"><tr><th>Parameter</th><th>Type</th><th>Description</th></tr></thead>
                <tbody>
                  <tr><td><code>el</code></td><td><code>unknown</code></td><td>Item element to register for measurement; a falsy value unregisters the index.</td></tr>
                  <tr><td><code>index</code></td><td><code>number</code></td><td>Item index.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="divider opacity-30" />

    <!-- 8. Engine Internals -->
    <section id="utility-functions">
      <h2 class="docs-section-header">
        <a href="#utility-functions" aria-label="Link to Engine Internals section">
          Engine Internals (advanced reference)
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          Advanced reference for custom adapters and low-level integrations. Everything here is imported from
          <code>{{ docs.internalEntry }}</code> - not the package root - and carries
          <strong>no compatibility guarantee</strong>.
        </p>
      </div>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-6">
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2 flex items-center gap-2">
            Type Guards
          </h4>
          <div class="space-y-1 text-xs @4xl:text-sm opacity-80">
            <p><code>isElement(val?)</code>: Checks if a value is a standard <code>HTMLElement</code> (explicitly excluding <code>window</code>).</p>
            <p><code>isWindow(val?)</code>: Checks for global <code>window</code> object.</p>
            <p><code>isBody(val?)</code>: Checks for <code>document.body</code>.</p>
            <p><code>isWindowLike(val?)</code>: Matches <code>window</code> or <code>body</code>.</p>
            <p><code>isScrollableElement(val?)</code>: Checks if a value is an <code>HTMLElement</code> that exposes native scroll properties like <code>scrollLeft</code>.</p>
            <p><code>isScrollToIndexOptions(val)</code>: Type guard for <code>ScrollToIndexOptions</code> object.</p>
          </div>
        </div>
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2">getPaddingX / getPaddingY</h4>
          <p class="text-xs opacity-60 mb-2"><code>(p?: number | { x?: number; y?: number } | null, direction?: ScrollDirection): number</code></p>
          <p class="text-xs @4xl:text-sm opacity-80">Resolves a scroll-padding value for the target axis: a number applies along the scroll axis, an object supplies per-axis <code>x</code>/<code>y</code>.</p>
        </div>
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2">Coordinate Mapping</h4>
          <div class="space-y-1 text-xs @4xl:text-sm opacity-80 mb-2">
            <p><code>displayToVirtual(displayPos, hostOffset, scale)</code>: Maps display pixels (DU) to virtual content position (VU).</p>
            <p><code>virtualToDisplay(virtualPos, hostOffset, scale)</code>: Maps virtual content position (VU) to display pixels (DU).</p>
          </div>
          <h4 class="font-bold text-accent mb-2">isItemVisible</h4>
          <p class="text-xs opacity-60 mb-2"><code>(itemPos, itemSize, scrollPos, viewSize, stickyStart?, stickyEnd?): boolean</code></p>
          <p class="text-xs @4xl:text-sm opacity-80">Checks whether an item intersects the visible range (VU), used for auto-alignment and rendering ranges.</p>
        </div>
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2">Default Values & Constants</h4>
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_ITEM_SIZE</code>
              <code class="opacity-60">{{ defaultValues.itemSize }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_COLUMN_WIDTH</code>
              <code class="opacity-60">{{ defaultValues.columnWidth }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_BUFFER</code>
              <code class="opacity-60">{{ defaultValues.buffer }} items</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_TARGET_COLUMN_WIDTH</code>
              <code class="opacity-60">{{ defaultValues.masonryTargetColumnWidth }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_MIN_COLUMNS</code>
              <code class="opacity-60">{{ defaultValues.masonryMinColumns }}</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_MAX_COLUMNS</code>
              <code class="opacity-60">{{ defaultValues.masonryMaxColumns }}</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_GAP</code>
              <code class="opacity-60">{{ defaultValues.masonryGap }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_SEGMENT_SIZE</code>
              <code class="opacity-60">{{ defaultValues.masonrySegmentSize }} items</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">BROWSER_MAX_SIZE</code>
              <code class="opacity-60">10,000,000px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">EMPTY_SCROLL_DETAILS</code>
              <code class="opacity-60">zeroed ScrollDetails</code>
            </div>
          </div>
          <p class="text-xs opacity-60 mt-4 italic">
            Values applied when props are omitted or dynamic estimates are needed. <code>BROWSER_MAX_SIZE</code> defines the scaling threshold.
            <code>EMPTY_SCROLL_DETAILS</code> is a zeroed <a href="#scroll-details" class="link link-primary">ScrollDetails</a> object for placeholder state - spread it
            (<code>{ ...EMPTY_SCROLL_DETAILS }</code>) and override the fields you have.
          </p>
        </div>
      </div>
      <!-- StickyParams -->
      <section id="sticky-params" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#sticky-params" aria-label="Link to StickyParams section">
            StickyParams
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 opacity-80 italic text-base-content/70">
          <p>
            Parameters for calculating sticky item offsets (core engine's <code>calculateStickyItem</code>).
            Part of the engine layer: import it from <code>{{ docs.internalEntry }}</code>; no
            compatibility guarantee.
          </p>
        </div>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-sm table-zebra w-full min-w-150">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs opacity-90">
              <tr><td><code>index</code></td><td><code>number</code></td><td>Item index.</td></tr>
              <tr><td><code>isSticky</code></td><td><code>boolean</code></td><td>Whether the item is configured as sticky.</td></tr>
              <tr><td><code>direction</code></td><td><code><a href="#scroll-direction" class="link link-primary">ScrollDirection</a></code></td><td>Scroll direction.</td></tr>
              <tr><td><code>relativeScrollX</code> / <code>relativeScrollY</code></td><td><code>number</code></td><td>Virtual scroll position (VU).</td></tr>
              <tr><td><code>originalX</code> / <code>originalY</code></td><td><code>number</code></td><td>Virtual original position of the item (VU).</td></tr>
              <tr><td><code>width</code> / <code>height</code></td><td><code>number</code></td><td>Virtual item size (VU).</td></tr>
              <tr><td><code>stickyIndices</code></td><td><code>number[]</code></td><td>All configured sticky indices.</td></tr>
              <tr><td><code>fixedSize</code> / <code>fixedWidth</code></td><td><code>number | null</code></td><td>Fixed item size / column width (VU), <code>null</code> for dynamic.</td></tr>
              <tr><td><code>gap</code> / <code>columnGap</code></td><td><code>number</code></td><td>Item / column gap (VU).</td></tr>
              <tr><td><code>getItemQueryY</code> / <code>getItemQueryX</code></td><td><code>(index: number) => number</code></td><td>Prefix sum resolvers for offsets (VU).</td></tr>
              <tr><td><code>stickyStartX</code> / <code>stickyStartY</code></td><td><code>number</code></td><td>Size of sticky start elements (left/top) in DU. Sticky items stick below them; activation and the pushing effect are measured from this offset. Optional, defaults to <code>0</code>.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- UseVirtualScrollSizesProps -->
      <section id="use-virtual-scroll-sizes-props" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#use-virtual-scroll-sizes-props" aria-label="Link to UseVirtualScrollSizesProps section">
            UseVirtualScrollSizesProps
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 opacity-80 italic text-base-content/70">
          <p>
            Config of the internal sizing layer - import it from
            <code>{{ docs.internalEntry }}</code>; no compatibility guarantee.
          </p>
        </div>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-sm table-zebra w-full min-w-150">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs opacity-90">
              <tr><td><code>props</code></td><td><code><a href="#virtual-scroll-props" class="link link-primary">VirtualScrollProps&lt;T&gt;</a></code></td><td>Virtual scroll configuration for the current props (the outer <code>useVirtualScrollSizes</code> argument accepts a ref or getter).</td></tr>
              <tr><td><code>isDynamicItemSize</code></td><td><code>boolean</code></td><td>Whether items have dynamic heights/widths.</td></tr>
              <tr><td><code>isDynamicColumnWidth</code></td><td><code>boolean</code></td><td>Whether columns have dynamic widths.</td></tr>
              <tr><td><code>defaultSize</code></td><td><code>number</code></td><td>Fallback size for items before they are measured.</td></tr>
              <tr><td><code>fixedItemSize</code></td><td><code>number | null</code></td><td>Fixed item size if applicable.</td></tr>
              <tr><td><code>direction</code></td><td><code><a href="#scroll-direction" class="link link-primary">ScrollDirection</a></code></td><td>The scroll direction.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- FenwickTree -->
      <section id="fenwick-tree" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#fenwick-tree" aria-label="Link to FenwickTree section">
            FenwickTree
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 text-base-content/80">
          <p>A Fenwick tree (binary indexed tree): <em>O(log n)</em> prefix sums and point updates.</p>
        </div>
        <div class="docs-table-container text-base-content/80">
          <table class="table table-sm @4xl:table-md table-zebra w-full">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Method</th><th class="w-1/4">Signature</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs @4xl:text-sm">
              <tr><td><code>update</code></td><td><code>(index, delta) => void</code></td><td>Update value at index and propagate changes.</td></tr>
              <tr><td><code>query</code></td><td><code>(index) => number</code></td><td>Get prefix sum up to index (exclusive).</td></tr>
              <tr><td><code>get</code></td><td><code>(index) => number</code></td><td>Get individual value at index.</td></tr>
              <tr><td><code>set</code></td><td><code>(index, value) => void</code></td><td>Set the individual value at an index without updating the prefix sum tree.</td></tr>
              <tr><td><code>getValues</code></td><td><code>() =&gt; Readonly&lt;Float64Array&gt;</code></td><td>Get the underlying values as a read-only view (logical size).</td></tr>
              <tr><td><code>length</code></td><td><code>number</code></td><td>Logical number of items in the tree (read-only property).</td></tr>
              <tr><td><code>findLowerBound</code></td><td><code>(value) => number</code></td><td>Find largest index where prefix sum &lt;= value.</td></tr>
              <tr><td><code>rebuild</code></td><td><code>() => void</code></td><td>Rebuild tree from current values in <em>O(n)</em>.</td></tr>
              <tr><td><code>resize</code></td><td><code>(size) => void</code></td><td>Resize tree while preserving values.</td></tr>
              <tr><td><code>shift</code></td><td><code>(offset) => void</code></td><td>Shift values by offset (useful for prepending).</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <!-- 9. SSR Support -->
    <section id="ssr-support">
      <h2 class="docs-section-header">
        <a href="#ssr-support" aria-label="Link to SSR & Hydration section">
          SSR & Hydration
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90">
        <p>The library supports Server-Side Rendering via the <code>ssrRange</code> prop. When provided, the specified items are rendered "in-flow" on the server.</p>
        <p class="mt-4">
          On the client, the first render repeats the same in-flow items to match the server HTML. After mounting, the component scrolls to the pre-rendered range and switches to absolute positioning for virtualization.
        </p>
        <p class="mt-4">
          The masonry adapter component (and the shared masonry controller) has no box to measure on the server, so it
          takes <code>ssrWidth</code> and <code>ssrCount</code>: the grid is laid out from that width and the first cards
          are mounted. The first client render repeats the same layout; after mount the real width is measured and the
          cards re-flow if it differs.
        </p>
      </div>
    </section>
  </DocsPageHeader>
</template>

<style scoped>
[id] {
  scroll-margin-top: 6.5rem;
}

@media (width >= 64rem) {
  [id] {
    scroll-margin-top: 6rem;
  }
}
</style>
