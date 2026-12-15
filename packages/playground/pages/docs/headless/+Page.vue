<script setup lang="ts">
import CodeBlock from '#/components/CodeBlock.vue';
import DocsPageHeader from '#/components/DocsPageHeader.vue';
import { useDocsContext } from '#/lib/docs-context';

const {
  docs,
  docsAnchorHref,
  extensionInfiniteSnippet,
  extensionSnapshotsSnippet,
  extensionSnippet,
  isVue,
} = useDocsContext();
</script>

<template>
  <DocsPageHeader
    title="Headless & Extensions"
    description="Headless adapter APIs, the extension contract and every built-in extension."
  >
    <!-- 4.1 Extensions -->
    <section id="extensions">
      <h2 class="docs-section-header">
        <a href="#extensions" aria-label="Link to Extensions section">
          Extensions
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          RTL, snapping, sticky items, infinite loading, scroll snapshots and coordinate scaling are extensions: each
          one hooks into the scroll lifecycle, so a list includes only the behavior it configures. Custom extensions
          use the same interface.
        </p>
      </div>

      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4 mb-8">
        <div class="card bg-base-200 p-4 border border-base-content/5">
          <h4 class="font-bold text-primary mb-2">Built-in Extensions</h4>
          <ul class="list-disc ps-5 text-sm space-y-1 opacity-80 text-base-content">
            <li><a href="#use-rtl-extension" class="link"><code>useRtlExtension()</code></a>: RTL layout detection.</li>
            <li><a href="#use-snapping-extension" class="link"><code>useSnappingExtension()</code></a>: Snapping to item edges.</li>
            <li><a href="#use-sticky-extension" class="link"><code>useStickyExtension()</code></a>: Sticky headers, footers and indices.</li>
            <li><a href="#use-infinite-loading-extension" class="link"><code>useInfiniteLoadingExtension()</code></a>: Loads more data near the end.</li>
            <li><a href="#use-prepend-restoration-extension" class="link"><code>usePrependRestorationExtension()</code></a>: Keeps the position when items are prepended.</li>
            <li><a href="#use-snapshots-extension" class="link"><code>useSnapshotsExtension()</code></a>: Saves and restores the visible position.</li>
            <li><a href="#use-coordinate-scaling-extension" class="link"><code>useCoordinateScalingExtension()</code></a>: Lists past the browser size limit.</li>
          </ul>
        </div>

        <div class="card bg-base-200 p-4 border border-base-content/5">
          <h4 class="font-bold text-secondary mb-2">{{ docs.extensions.heading }}</h4>
          <p class="text-xs opacity-70 mb-4 text-base-content" v-html="docs.extensions.description" />
          <CodeBlock
            class="docs-code-block"
            :lang="docs.extensions.lang"
            :code="docs.extensions.code"
            plain
          />
        </div>
      </div>
    </section>

    <!-- 6. Adapter APIs -->
    <section id="composables">
      <h2 class="docs-section-header">
        <a href="#composables" :aria-label="`Link to ${ docs.headless.heading } section`">
          {{ docs.headless.heading }}
        </a>
      </h2>

      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-10">
        <p v-if="isVue">
          These composables are imported from the package root, except
          <code>useVirtualScrollSizes</code>: it is the sizing layer the engine builds on and lives in
          <code>@pdanpdan/virtual-scroll-vue/internal</code>. The pure calculation layer (<code>calculate*</code>),
          the DOM scroll helpers, the masonry layout engine and their parameter bags live in that same entry:
          they are what the components are built on and they carry <strong>no compatibility guarantee</strong> -
          shapes and signatures may change in any release, including a patch.
        </p>
        <p v-else>
          Every adapter exposes a headless <strong>{{ docs.headless.kind }}</strong> alongside its components. It gives
          you the same rendered window, scroll state and engine methods as the component without prescribing the DOM.
          Internal helpers and engine controllers live in <code>{{ docs.internalEntry }}</code> and carry no
          compatibility guarantee.
        </p>
      </div>

      <template v-if="isVue">
        <!-- useVirtualScroll -->
        <section id="use-virtual-scroll" class="mb-16">
          <h3 class="docs-prop-header text-secondary">
            <a href="#use-virtual-scroll" aria-label="Link to useVirtualScroll section">
              useVirtualScroll
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p>
              The engine behind the component, for custom markup or a custom wrapper.
            </p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="ts"
            code="import { useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';
import { computed, ref } from 'vue';

const items = ref([...]);
const props = computed(() => ({
items: items.value,
itemSize: 50,
direction: 'vertical'
}));

const {
renderedItems,
scrollDetails,
totalHeight,
scrollToIndex
} = useVirtualScroll(props);"
          />

          <h4 id="parameters" class="docs-prop-subheader">
            <a href="#parameters" aria-label="Link to Parameters section">
              Parameters
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p>Accepts a <code>MaybeRefOrGetter</code> to a <code><a :href="docsAnchorHref('virtual-scroll-props')" class="link link-primary font-semibold">VirtualScrollProps</a></code> object.</p>
          </div>

          <h4 id="return-value" class="docs-prop-subheader">
            <a href="#return-value" aria-label="Link to Return Value section">
              Return Value
            </a>
          </h4>
          <div class="docs-table-container mb-12 text-base-content/80 text-xs @4xl:text-sm">
            <table class="docs-table">
              <thead>
                <tr>
                  <th class="w-1/4">Member</th>
                  <th class="w-1/4">Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code class="docs-prop-name">renderedItems</code></td>
                  <td><code>Ref&lt;<a :href="docsAnchorHref('rendered-item')" class="link font-bold text-primary">RenderedItem</a>&lt;T&gt;[]&gt;</code></td>
                  <td>List of items to render in the current buffer.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">scrollDetails</code></td>
                  <td><code>Ref&lt;<a :href="docsAnchorHref('scroll-details')" class="link font-bold text-primary">ScrollDetails</a>&lt;T&gt;&gt;</code></td>
                  <td>Full reactive state of the virtual scroll system.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">columnRange</code></td>
                  <td><code>Ref&lt;<a :href="docsAnchorHref('column-range')" class="link font-bold text-primary">ColumnRange</a>&gt;</code></td>
                  <td>Visible columns and their associated paddings.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">totalWidth</code> / <code class="docs-prop-name">totalHeight</code></td>
                  <td><code>Ref&lt;number&gt;</code></td>
                  <td>Calculated total size of the scrollable content area (DU).</td>
                </tr>
                <tr id="rendered-dimensions">
                  <td><code class="docs-prop-name">renderedWidth</code> / <code class="docs-prop-name">renderedHeight</code></td>
                  <td><code>Ref&lt;number&gt;</code></td>
                  <td>Total dimensions to be rendered in the DOM (clamped to browser limits, DU).</td>
                </tr>
                <tr id="is-hydrated">
                  <td><code class="docs-prop-name">isHydrated</code></td>
                  <td><code>Ref&lt;boolean&gt;</code></td>
                  <td><code>true</code> when the component is mounted and hydrated.</td>
                </tr>
                <tr id="is-rtl">
                  <td><code class="docs-prop-name">isRtl</code></td>
                  <td><code>Ref&lt;boolean&gt;</code></td>
                  <td><code>true</code> if the scroll container is in Right-to-Left mode.</td>
                </tr>
                <tr id="scale-factors">
                  <td><code class="docs-prop-name">scaleX</code> / <code class="docs-prop-name">scaleY</code></td>
                  <td><code>Ref&lt;number&gt;</code></td>
                  <td>Current coordinate scaling factors (VU / DU).</td>
                </tr>
                <tr id="component-offset">
                  <td><code class="docs-prop-name">componentOffset</code></td>
                  <td><code>{ x: Ref&lt;number&gt;, y: Ref&lt;number&gt; }</code></td>
                  <td>Absolute offset of the component in its container (DU).</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">scrollbarOffset</code></td>
                  <td><code>Reactive&lt;{ x: number; y: number }&gt;</code></td>
                  <td>Inline-start/block-start padding of the scroll container (DU), used to align the virtual scrollbar overlay with the scrollport.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">activeIndex</code></td>
                  <td><code>Ref&lt;number&gt;</code></td>
                  <td>Index of the item tracked by keyboard navigation, <code>-1</code> when none.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-setactiveindex')" class="link font-bold text-secondary">setActiveIndex</a></td>
                  <td><code>Function</code></td>
                  <td>Sets (<code>null</code> clears) the active item without scrolling, so a click or an external selection can be synced in.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-handleitemactivate')" class="link font-bold text-secondary">handleItemActivate</a></td>
                  <td><code>Function</code></td>
                  <td>Marks an item active and calls <code>onActivate</code> (emits <code>itemActivate</code> on the component).</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-scrolltoindex')" class="link font-bold text-secondary">scrollToIndex</a></td>
                  <td><code>Function</code></td>
                  <td>Programmatic scroll to a specific index. End-anchored scrolls re-clamp while settling measurements move the real end, so a first jump to the end lands flush on dynamic lists.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-scrolltooffset')" class="link font-bold text-secondary">scrollToOffset</a></td>
                  <td><code>Function</code></td>
                  <td>Programmatic scroll to a pixel offset.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-stopprogrammaticscroll')" class="link font-bold text-secondary">stopProgrammaticScroll</a></td>
                  <td><code>Function</code></td>
                  <td>Cancel any active smooth scroll animation.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-handlescrollcorrection')" class="link font-bold text-secondary">handleScrollCorrection</a></td>
                  <td><code>Function</code></td>
                  <td>Adjust scroll position to compensate for measurement changes.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">scrollCorrection</code></td>
                  <td><code>Ref&lt;Point&gt;</code></td>
                  <td>Correction the engine applied to the scroll position when sizes above the window changed; extensions and drag emulation use it to keep their own origin in sync.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-refresh')" class="link font-bold text-secondary">refresh</a></td>
                  <td><code>Function</code></td>
                  <td>Resets all measurements and state.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-remeasureitem')" class="link font-bold text-secondary">remeasureItem</a></td>
                  <td><code>Function</code></td>
                  <td>Re-read the size of one rendered item from its element.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-updateitemsize')" class="link font-bold text-secondary">updateItemSize</a></td>
                  <td><code>Function</code></td>
                  <td>Register a manual item measurement.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-updateitemsizes')" class="link font-bold text-secondary">updateItemSizes</a></td>
                  <td><code>Function</code></td>
                  <td>Register multiple manual item measurements.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-updatehostoffset')" class="link font-bold text-secondary">updateHostOffset</a></td>
                  <td><code>Function</code></td>
                  <td>Force update the container's relative position.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-updatedirection')" class="link font-bold text-secondary">updateDirection</a></td>
                  <td><code>Function</code></td>
                  <td>Manually trigger direction (LTR/RTL) detection.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getcolumnwidth')" class="link font-bold text-secondary">getColumnWidth</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get a column's width.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getrowheight')" class="link font-bold text-secondary">getRowHeight</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get a row's height.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getrowoffset')" class="link font-bold text-secondary">getRowOffset</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get a row's virtual offset (VU).</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getcolumnoffset')" class="link font-bold text-secondary">getColumnOffset</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get a column's virtual offset (VU).</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getitemoffset')" class="link font-bold text-secondary">getItemOffset</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get an item's virtual offset (VU).</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getitemsize')" class="link font-bold text-secondary">getItemSize</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get an item's size along scroll axis (VU).</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getrowindexat')" class="link font-bold text-secondary">getRowIndexAt</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get the row (or item) index at a vertical virtual offset (VU).</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getcolindexat')" class="link font-bold text-secondary">getColumnIndexAt</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get the column index at a horizontal virtual offset (VU).</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- useVirtualScrollMasonry -->
        <section id="use-virtual-scroll-masonry" class="mb-16">
          <h3 class="docs-prop-header text-secondary">
            <a href="#use-virtual-scroll-masonry" aria-label="Link to useVirtualScrollMasonry section">
              useVirtualScrollMasonry
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p>
              The engine behind
              <a :href="docsAnchorHref('virtual-scroll-masonry')" class="link link-primary font-semibold">VirtualScrollMasonry</a>.
              It derives the column geometry from the container width, places each card on the shortest column, mounts
              only the cards near the scroll position, and keeps the topmost visible card in place across relayouts.
              Headless users provide their own scrollable element through the <code>hostRef</code> prop.
            </p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="ts"
            code="import { useVirtualScrollMasonry } from '@pdanpdan/virtual-scroll-vue';
import { computed, ref } from 'vue';

const items = ref([...]);
const hostRef = ref<HTMLElement | null>(null);
const props = computed(() => ({
  items: items.value,
  itemHeight: (item, index, width) => item.aspect * width,
  hostRef: hostRef.value
}));

const {
  renderedCards,
  scrollDetails,
  columns,
  columnWidth,
  totalHeight,
  scrollToIndex
} = useVirtualScrollMasonry(props);"
          />

          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p>
              Accepts a <code>MaybeRefOrGetter</code> to a
              <a :href="docsAnchorHref('virtual-scroll-masonry')" class="link link-primary font-semibold">VirtualScrollMasonryProps</a>
              object (the component prop set plus <code>hostRef</code>). Returns <code>renderedCards</code>,
              <code>scrollDetails</code>, <code>columns</code>, <code>columnWidth</code>, <code>totalHeight</code>,
              <code>totalHeightExact</code>, <code><a :href="docsAnchorHref('method-scrolltoindex')" class="link link-primary">scrollToIndex</a></code>, <code><a :href="docsAnchorHref('method-scrolltooffset')" class="link link-primary">scrollToOffset</a></code>,
              <code><a :href="docsAnchorHref('method-refresh')" class="link link-primary">refresh</a></code> and the reactive <code>internalState</code> (scrollY, viewport size, scrolling
              flags) - see the
              <a :href="docsAnchorHref('masonry-exposed')" class="link link-primary font-semibold">component members</a> for the
              semantics of each member.
            </p>
          </div>
        </section>

        <!-- useVirtualScrollSizes -->
        <section id="use-virtual-scroll-sizes" class="mb-16">
          <h3 class="docs-prop-header text-secondary">
            <a href="#use-virtual-scroll-sizes" aria-label="Link to useVirtualScrollSizes section">
              useVirtualScrollSizes
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p>
              Keeps track of item sizes: prefix sums, size updates and the scroll corrections that follow a measurement.
            </p>
            <p class="italic opacity-70">
              Part of the engine layer: import it from <code>@pdanpdan/virtual-scroll-vue/internal</code>. It is not
              covered by semver - shapes and signatures may change in any release.
            </p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="ts"
            code="import { useVirtualScrollSizes } from '@pdanpdan/virtual-scroll-vue/internal';
import { computed } from 'vue';

const {
  itemSizesY,
  updateItemSizes,
  getSizeAt
} = useVirtualScrollSizes(computed(() => ({
  props: { items: [], itemSize: 50 },
  isDynamicItemSize: false,
  isDynamicColumnWidth: false,
  defaultSize: 50,
  fixedItemSize: 50,
  direction: 'vertical'
})));"
          />

          <h4 id="parameters-2" class="docs-prop-subheader">
            <a href="#parameters-2" aria-label="Link to Parameters section">
              Parameters
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p>Accepts a <code>MaybeRefOrGetter</code> to a <code><a :href="docsAnchorHref('use-virtual-scroll-sizes-props')" class="link link-primary font-semibold">UseVirtualScrollSizesProps</a></code> object.</p>
          </div>

          <h4 id="return-value-2" class="docs-prop-subheader">
            <a href="#return-value-2" aria-label="Link to Return Value section">
              Return Value
            </a>
          </h4>
          <div class="docs-table-container mb-12 text-base-content/80 text-xs @4xl:text-sm">
            <table class="docs-table">
              <thead>
                <tr>
                  <th class="w-1/4">Member</th>
                  <th class="w-1/4">Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code class="docs-prop-name">itemSizesX / Y</code></td>
                  <td><code><a :href="docsAnchorHref('fenwick-tree')" class="link link-primary">FenwickTree</a></code></td>
                  <td>Prefix sum trees for item sizes.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">columnSizes</code></td>
                  <td><code><a :href="docsAnchorHref('fenwick-tree')" class="link link-primary">FenwickTree</a></code></td>
                  <td>Prefix sum tree for column widths.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">measuredItemsX / Y</code></td>
                  <td><code>Ref&lt;Uint8Array&gt;</code></td>
                  <td>Bitmask of measured items.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">measuredColumns</code></td>
                  <td><code>Ref&lt;Uint8Array&gt;</code></td>
                  <td>Bitmask of measured columns.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">treeUpdateFlag</code></td>
                  <td><code>Ref&lt;number&gt;</code></td>
                  <td>Reactive flag that increments when trees update.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">sizesInitialized</code></td>
                  <td><code>Ref&lt;boolean&gt;</code></td>
                  <td>True after initial sizes are calculated.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getitembasesize')" class="link font-bold text-secondary">getItemBaseSize</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get item size from props.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-getsizeat')" class="link font-bold text-secondary">getSizeAt</a></td>
                  <td><code>Function</code></td>
                  <td>Helper to get current size at index.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-initializesizes')" class="link font-bold text-secondary">initializeSizes</a></td>
                  <td><code>Function</code></td>
                  <td>Setup trees from component props.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-updateitemsizes')" class="link font-bold text-secondary">updateItemSizes</a></td>
                  <td><code>Function</code></td>
                  <td>Batch register measurements and trigger corrections.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-refresh')" class="link font-bold text-secondary">refresh</a></td>
                  <td><code>Function</code></td>
                  <td>Reset all measurements and state.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- useVirtualScrollbar -->
        <section id="use-virtual-scrollbar">
          <h3 class="docs-prop-header text-secondary">
            <a href="#use-virtual-scrollbar" aria-label="Link to useVirtualScrollbar section">
              useVirtualScrollbar
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p>
              Scrollbar interactions: track clicks, thumb dragging and mapping between scrollbar and scroll positions (including RTL).
            </p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="ts"
            code="import { useVirtualScrollbar } from '@pdanpdan/virtual-scroll-vue';
import { ref } from 'vue';

const scrollPos = ref(0);

const {
  trackProps,
  thumbProps,
  thumbSizePercent,
  thumbPositionPercent
} = useVirtualScrollbar(() => ({
  axis: 'vertical',
  totalSize: 10000,
  viewportSize: 500,
  position: scrollPos.value,
  scrollToOffset: (val) => { scrollPos.value = val; }
}));"
          />

          <h4 id="parameters-3" class="docs-prop-subheader">
            <a href="#parameters-3" aria-label="Link to Parameters section">
              Parameters
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p>Accepts a <code>MaybeRefOrGetter</code> to a <code><a :href="docsAnchorHref('use-virtual-scrollbar-props')" class="link link-primary font-semibold">UseVirtualScrollbarProps</a></code> object.</p>
          </div>

          <h4 id="return-value-3" class="docs-prop-subheader">
            <a href="#return-value-3" aria-label="Link to Return Value section">
              Return Value
            </a>
          </h4>
          <div class="docs-table-container mb-12 text-base-content/80 text-xs @4xl:text-sm">
            <table class="docs-table">
              <thead>
                <tr>
                  <th class="w-1/4">Member</th>
                  <th class="w-1/4">Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code class="docs-prop-name">trackProps</code></td>
                  <td><code>ComputedRef&lt;<a :href="docsAnchorHref('scrollbar-slot-props')" class="link link-primary">object</a>&gt;</code></td>
                  <td><a :href="docsAnchorHref('scrollbar-slot-props')" class="link link-primary">Attributes and listeners</a> for the track element. Includes <code>class</code> and <code>style</code>.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">thumbProps</code></td>
                  <td><code>ComputedRef&lt;<a :href="docsAnchorHref('scrollbar-slot-props')" class="link link-primary">object</a>&gt;</code></td>
                  <td><a :href="docsAnchorHref('scrollbar-slot-props')" class="link link-primary">Attributes and listeners</a> for the thumb element. Includes <code>class</code> and <code>style</code>.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">viewportPercent</code></td>
                  <td><code>ComputedRef&lt;number&gt;</code></td>
                  <td>Viewport size as percentage of total size (0-1).</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">positionPercent</code></td>
                  <td><code>ComputedRef&lt;number&gt;</code></td>
                  <td>Scroll position as percentage of scrollable range (0-1).</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">thumbSizePercent</code></td>
                  <td><code>ComputedRef&lt;number&gt;</code></td>
                  <td>Calculated thumb size (percentage of track, 0-100).</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">thumbPositionPercent</code></td>
                  <td><code>ComputedRef&lt;number&gt;</code></td>
                  <td>Calculated thumb position (percentage of track, 0-100).</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">isDragging</code></td>
                  <td><code>Ref&lt;boolean&gt;</code></td>
                  <td>Whether the thumb is currently being dragged.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- useVirtualScrollInertia -->
        <section id="use-virtual-scroll-inertia" class="mb-16">
          <h3 class="docs-prop-header text-secondary">
            <a href="#use-virtual-scroll-inertia" aria-label="Link to useVirtualScrollInertia section">
              useVirtualScrollInertia
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p>
              Pointer dragging, inertia and wheel handling for the cases where native scrolling is not available (scaled lists, custom scrollbars).
            </p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="ts"
            code="import { useVirtualScrollInertia } from '@pdanpdan/virtual-scroll-vue';

const {
  isPointerScrolling,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
  handleWheel
} = useVirtualScrollInertia({
  useVirtualScrolling: ref(true),
  scrollDetails,
  scrollToOffset: (x, y) => { /* ... */ },
  stopProgrammaticScroll: () => { /* ... */ }
});"
          />

          <h4 id="parameters-4" class="docs-prop-subheader">
            <a href="#parameters-4" aria-label="Link to Parameters section">
              Parameters
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p>Accepts an <code>UseVirtualScrollInertiaOptions</code> object.</p>
          </div>

          <h4 id="return-value-4" class="docs-prop-subheader">
            <a href="#return-value-4" aria-label="Link to Return Value section">
              Return Value
            </a>
          </h4>
          <div class="docs-table-container mb-12 text-base-content/80 text-xs @4xl:text-sm">
            <table class="docs-table">
              <thead>
                <tr>
                  <th class="w-1/4">Member</th>
                  <th class="w-1/4">Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code class="docs-prop-name">isPointerScrolling</code></td>
                  <td><code>Ref&lt;boolean&gt;</code></td>
                  <td>True when user is actively dragging the content.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-handlepointerdown')" class="link font-bold text-secondary">handlePointerDown</a> / <a :href="docsAnchorHref('method-handlepointermove')" class="link font-bold text-secondary">handlePointerMove</a> / <a :href="docsAnchorHref('method-handlepointerup')" class="link font-bold text-secondary">handlePointerUp</a></td>
                  <td><code>Function</code></td>
                  <td>Pointer event handlers to be bound to the scroll container.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-handlewheel')" class="link font-bold text-secondary">handleWheel</a></td>
                  <td><code>Function</code></td>
                  <td>Wheel event handler to be bound to the scroll container.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">shiftOrigin</code></td>
                  <td><code>Function</code></td>
                  <td>Moves the origin a drag measures from, so a measurement correction that shifted the content is not undone by the next pointer move. No-op while no drag is in progress.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-stopinertia')" class="link font-bold text-secondary">stopInertia</a></td>
                  <td><code>Function</code></td>
                  <td>Immediately stops any active momentum animation.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- useVirtualScrollKeyboard -->
        <section id="use-virtual-scroll-keyboard" class="mb-16">
          <h3 class="docs-prop-header text-secondary">
            <a href="#use-virtual-scroll-keyboard" aria-label="Link to useVirtualScrollKeyboard section">
              useVirtualScrollKeyboard
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p>
              Keyboard navigation for the container: Arrows, Home, End, PageUp and PageDown - either scrolling the viewport
              or moving a roving active item, depending on the <code>activationMode</code> option.
            </p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="ts"
            code="import { useVirtualScrollKeyboard } from '@pdanpdan/virtual-scroll-vue';

const {
  handleKeyDown,
  activeIndex,
  liveMessage,
  setActiveIndex,
  handleItemActivate
} = useVirtualScrollKeyboard({
  props,
  scrollDetails,
  scrollToIndex: (row, col, opt) => { /* ... */ },
  scrollToOffset: (x, y, opt) => { /* ... */ },
  stopProgrammaticScroll: () => { /* ... */ },
  getLoadingSlotSize: () => loadingEl?.offsetHeight ?? 0, // optional
  activationMode: 'viewport', // 'viewport' (default) | 'item' - a ref or getter is accepted
  onActivate: (index) => { /* ... */ }, // Enter/Space, or handleItemActivate
  // ... resolvers
});"
          />

          <h4 id="parameters-5" class="docs-prop-subheader">
            <a href="#parameters-5" aria-label="Link to Parameters section">
              Parameters
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p>Accepts an <code>UseVirtualScrollKeyboardOptions</code> object.</p>
            <ul class="list-disc ps-5 space-y-1">
              <li><a :href="docsAnchorHref('method-scrolltooffset')" class="link font-bold text-secondary">scrollToOffset</a>: Scrolls to a pixel position. For the <code>End</code> key the composable requests extra range (<code>endExtraX</code> / <code>endExtraY</code> options) so the scroll clamp extends past the virtual content (the loading slot below the items).</li>
              <li><code>getLoadingSlotSize</code> (optional): Height of the loading slot. When provided, <code>End</code> includes it in the target so the last item plus the slot fit in the viewport.</li>
              <li><code>activationMode</code> (optional, accepts a ref or getter): <code>'viewport'</code> (default) scrolls the viewport only and tracks no active item; <code>'item'</code> moves a roving active item and exposes it through <code>activeIndex</code>/<code>isActive</code>/<code>aria-activedescendant</code>. The component derives it from the container role - see <a :href="docsAnchorHref('props')" class="link link-primary">keyboardActivation</a>.</li>
              <li><code>onActivate</code> (optional): Called with the item index when the active item is activated - <code>Enter</code>/<code>Space</code> on the container, or an explicit <code><a :href="docsAnchorHref('method-handleitemactivate')" class="link link-primary">handleItemActivate</a></code> call. Never called in <code>'viewport'</code> mode.</li>
              <li>The engine handles it drives - <code>props</code>, <code>scrollDetails</code>, <code><a :href="docsAnchorHref('method-scrolltoindex')" class="link link-primary">scrollToIndex</a></code>, <code><a :href="docsAnchorHref('method-stopprogrammaticscroll')" class="link link-primary">stopProgrammaticScroll</a></code> and the index/offset resolvers (<code><a :href="docsAnchorHref('method-getrowheight')" class="link link-primary">getRowHeight</a></code>, <code><a :href="docsAnchorHref('method-getrowoffset')" class="link link-primary">getRowOffset</a></code>, <code><a :href="docsAnchorHref('method-getitemoffset')" class="link link-primary">getItemOffset</a></code>, <code><a :href="docsAnchorHref('method-getitemsize')" class="link link-primary">getItemSize</a></code>, <code><a :href="docsAnchorHref('method-getrowindexat')" class="link link-primary">getRowIndexAt</a></code>, <code><a :href="docsAnchorHref('method-getcolindexat')" class="link link-primary">getColumnIndexAt</a></code>, etc.) - are the ones documented under <a href="#use-virtual-scroll" class="link link-primary">useVirtualScroll</a>.</li>
            </ul>
          </div>

          <h4 id="keyboard-activation-models" class="docs-prop-subheader">
            <a href="#keyboard-activation-models" aria-label="Link to Activation Models section">
              Activation Models
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p><strong><code>'viewport'</code> mode</strong> (the default) never tracks an item:</p>
            <ul class="list-disc ps-5 space-y-1">
              <li><code>Home</code>/<code>End</code> scroll to the start or end of the content. <code>End</code> targets <code>totalSize - viewportSize</code> (plus the loading slot size when <code>getLoadingSlotSize</code> is provided), the target is re-clamped when measurements settle, and new content appended by a load is not chased automatically. Because the slot lives in the DOM <em>after</em> the virtual wrapper, the requested range also extends the engine's scroll clamp, so the slot is actually reachable.</li>
              <li><code>PageUp</code>/<code>PageDown</code> scroll by one full page: the target is the first visible item minus one (<code>startIdx - 1</code>) or the last visible item plus one (<code>endIdx + 1</code>), so each press advances exactly one viewport.</li>
              <li>Arrows move one item in the scroll direction (one column in grid mode). <code>Enter</code>/<code>Space</code> do nothing.</li>
            </ul>
            <p class="mt-4"><strong><code>'item'</code> mode</strong> moves a roving active item, announced through <code>liveMessage</code>:</p>
            <ul class="list-disc ps-5 space-y-1">
              <li>Arrows move the active item by one along the scroll axis (<code>ArrowLeft</code>/<code>ArrowRight</code> on horizontal lists, honouring RTL; in grid mode the active item is a row, so the inline arrows keep panning columns) and scroll it back into view only when it left the viewport. The first arrow press activates the first visible item without scrolling.</li>
              <li><code>PageUp</code>/<code>PageDown</code>/<code>Home</code>/<code>End</code> move the active item one viewport up/down, or to the first/last item, and keep it visible. The other axis is left untouched, so a multi-column list keeps its current column.</li>
              <li><code>Enter</code>/<code>Space</code> activate the active item through <code>onActivate</code>.</li>
            </ul>
          </div>

          <h4 id="return-value-5" class="docs-prop-subheader">
            <a href="#return-value-5" aria-label="Link to Return Value section">
              Return Value
            </a>
          </h4>
          <div class="docs-table-container mb-12 text-base-content/80 text-xs @4xl:text-sm">
            <table class="docs-table">
              <thead>
                <tr>
                  <th class="w-1/4">Member</th>
                  <th class="w-1/4">Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><a :href="docsAnchorHref('method-handlekeydown')" class="link font-bold text-secondary">handleKeyDown</a></td>
                  <td><code>Function</code></td>
                  <td>Keyboard event handler to be bound to the focusable scroll container.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">activeIndex</code></td>
                  <td><code>Ref&lt;number&gt;</code></td>
                  <td><code>Ref</code> with the roving active item index, <code>-1</code> when none.</td>
                </tr>
                <tr>
                  <td><code class="docs-prop-name">liveMessage</code></td>
                  <td><code>Ref&lt;string&gt;</code></td>
                  <td>Polite announcement for the active item, e.g. <code>Item 21 of 100</code>; empty when nothing is active.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-setactiveindex')" class="link font-bold text-secondary">setActiveIndex</a></td>
                  <td><code>(index: number | null) =&gt; void</code></td>
                  <td>Sets (<code>null</code> clears) the active item without scrolling, so a click or an external selection can be synced in.</td>
                </tr>
                <tr>
                  <td><a :href="docsAnchorHref('method-handleitemactivate')" class="link font-bold text-secondary">handleItemActivate</a></td>
                  <td><code>(index: number) =&gt; void</code></td>
                  <td>Marks an item active and calls <code>onActivate</code> (e.g. from a click handler in the item slot). No-op in <code>'viewport'</code> mode.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- useVirtualScrollObservers -->
        <section id="use-virtual-scroll-observers">
          <h3 class="docs-prop-header text-secondary">
            <a href="#use-virtual-scroll-observers" aria-label="Link to useVirtualScrollObservers section">
              useVirtualScrollObservers
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p>
              Creates and manages the <code>ResizeObserver</code>s behind dynamic item and container sizes.
            </p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="ts"
            code="import { useVirtualScrollObservers } from '@pdanpdan/virtual-scroll-vue';

const { setItemRef } = useVirtualScrollObservers({
  hostRef,
  wrapperRef,
  headerRef,
  footerRef,
  itemRefs,
  updateHostOffset: () => { /* ... */ },
  updateItemSizes: (updates) => { /* ... */ },
  // ...
});"
          />

          <h4 id="parameters-6" class="docs-prop-subheader">
            <a href="#parameters-6" aria-label="Link to Parameters section">
              Parameters
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
            <p>Accepts an <code>UseVirtualScrollObserversOptions</code> object.</p>
          </div>

          <h4 id="return-value-6" class="docs-prop-subheader">
            <a href="#return-value-6" aria-label="Link to Return Value section">
              Return Value
            </a>
          </h4>
          <div class="docs-table-container mb-12 text-base-content/80 text-xs @4xl:text-sm">
            <table class="docs-table">
              <thead>
                <tr>
                  <th class="w-1/4">Member</th>
                  <th class="w-1/4">Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><a :href="docsAnchorHref('method-setitemref')" class="link font-bold text-secondary">setItemRef</a></td>
                  <td><code>Function</code></td>
                  <td>Callback ref to be used on rendered items to track and measure them.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>

      <template v-else>
        <section id="headless-api" class="mb-16">
          <h3 class="docs-prop-header text-secondary">
            <a href="#headless-api" :aria-label="`Link to ${ docs.headless.name } section`">
              {{ docs.headless.name }}
            </a>
          </h3>
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <p v-html="docs.headless.description" />
          </div>
          <CodeBlock
            class="docs-code-block mb-8"
            :lang="docs.headless.lang"
            :code="docs.headless.code"
            plain
          />
          <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
            <ul class="list-disc ps-5 space-y-2">
              <li v-for="note in docs.headless.notes" :key="note" v-html="note" />
            </ul>
          </div>
        </section>

        <div class="docs-alert mb-10">
          <h4 class="font-bold mb-2">Shared snapshot and methods</h4>
          <p class="opacity-90">
            The headless {{ docs.headless.kind }} exposes the same snapshot fields and engine methods documented in
            the shared <a :href="docsAnchorHref('api-reference')" class="link link-primary">API Reference</a>:
            <code>renderedItems</code>, <code>scrollDetails</code>, <code>columnRange</code>,
            <code>totalHeight</code>, <code>scrollToIndex</code>, <code>scrollToOffset</code> and the sizing/ARIA
            resolvers. Detailed adapter helpers and examples are also available in the
            <a :href="docs.llms" target="_blank" rel="noopener" class="link link-primary">{{ docs.label }} compact reference</a>.
          </p>
        </div>
      </template>
    </section>

    <!-- 6.1 Extension Reference -->
    <section id="extension-reference">
      <h2 class="docs-section-header">
        <a href="#extension-reference" aria-label="Link to Extension Reference section">
          Extension Reference
        </a>
      </h2>

      <!-- VirtualScrollExtension contract -->
      <section id="extension-contract" class="mb-16">
        <h3 class="docs-prop-header text-secondary">
          <a href="#extension-contract" aria-label="Link to VirtualScrollExtension section">
            VirtualScrollExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            An extension is a plain object: a unique <code>name</code> plus the optional lifecycle hooks below.
          </p>
          <p v-html="docs.extensions.wiring" />
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          lang="ts"
          code="interface VirtualScrollExtension<T> {
  name: string;
  onInit?(ctx: ExtensionContext<T>): void;
  onScroll?(ctx: ExtensionContext<T>, event: Event): void;
  onScrollEnd?(ctx: ExtensionContext<T>): void;
  // Post-processes the rendered window; must return the items to render.
  transformRenderedItems?(items: RenderedItem<T>[], ctx: ExtensionContext<T>): RenderedItem<T>[];
}"
        />

        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Every hook receives an <code>ExtensionContext&lt;T&gt;</code>: the reactive <code>props</code>,
            <code>scrollDetails</code>, <code>totalSize</code>, <code>range</code> and <code>currentIndex</code>; the
            engine state refs in <code>internalState</code> (<code>scrollX</code>/<code>scrollY</code>,
            <code>internalScrollX</code>/<code>internalScrollY</code>, <code>isRtl</code>, <code>isScrolling</code>,
            <code>isProgrammaticScroll</code>, viewport size, <code>scaleX</code>/<code>scaleY</code>, scroll
            directions, relative scroll, and <code>isHydrated</code>); and the engine methods in
            <code>methods</code> (<code><a :href="docsAnchorHref('method-scrolltoindex')" class="link link-primary">scrollToIndex</a></code>, <code><a :href="docsAnchorHref('method-scrolltooffset')" class="link link-primary">scrollToOffset</a></code>,
            <code><a :href="docsAnchorHref('method-updatedirection')" class="link link-primary">updateDirection</a></code>, <code><a :href="docsAnchorHref('method-getrowindexat')" class="link link-primary">getRowIndexAt</a></code>, <code><a :href="docsAnchorHref('method-getcolindexat')" class="link link-primary">getColumnIndexAt</a></code>,
            <code><a :href="docsAnchorHref('method-getitemsize')" class="link link-primary">getItemSize</a></code>, <code><a :href="docsAnchorHref('method-getitembasesize')" class="link link-primary">getItemBaseSize</a></code>, <code><a :href="docsAnchorHref('method-getitemoffset')" class="link link-primary">getItemOffset</a></code>,
            <code><a :href="docsAnchorHref('method-getcolumnwidth')" class="link link-primary">getColumnWidth</a></code>, <code><a :href="docsAnchorHref('method-getcolumnoffset')" class="link link-primary">getColumnOffset</a></code>, <code>getItemRawOffset</code>,
            <code><a :href="docsAnchorHref('method-handlescrollcorrection')" class="link link-primary">handleScrollCorrection</a></code>). On a grid the axis-specific resolvers differ:
            <code><a :href="docsAnchorHref('method-getitemsize')" class="link link-primary">getItemSize</a></code>/<code><a :href="docsAnchorHref('method-getitemoffset')" class="link link-primary">getItemOffset</a></code> describe rows and
            <code><a :href="docsAnchorHref('method-getcolumnwidth')" class="link link-primary">getColumnWidth</a></code>/<code><a :href="docsAnchorHref('method-getcolumnoffset')" class="link link-primary">getColumnOffset</a></code> describe columns.
          </p>
        </div>
      </section>

      <!-- useRtlExtension -->
      <section id="use-rtl-extension" class="mb-16">
        <h3 class="docs-prop-header text-secondary">
          <a href="#use-rtl-extension" aria-label="Link to useRtlExtension section">
            useRtlExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Detects the text direction of the scroll container (LTR or RTL) and flips horizontal offsets so items land in the right place.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          :lang="docs.extensions.lang"
          :code="extensionSnippet('useRtlExtension')"
          plain
        />

        <h4 id="parameters-7" class="docs-prop-subheader">
          <a href="#parameters-7" aria-label="Link to Parameters section">
            Parameters
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <p>This extension does not accept any parameters.</p>
        </div>

        <h4 id="behavior" class="docs-prop-subheader">
          <a href="#behavior" aria-label="Link to Behavior section">
            Behavior
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <ul class="list-disc ps-5 space-y-1">
            <li>Asks the engine to resolve the container direction while the extensions initialize.</li>
            <li>The engine owns the detection: it reads the container (or the document root when the container is the window) on mount, on resize, on scroll and on <code>dir</code>/<code>style</code> changes.</li>
            <li>Horizontal item offsets are flipped while the container is in RTL mode.</li>
          </ul>
        </div>
      </section>

      <!-- useSnappingExtension -->
      <section id="use-snapping-extension" class="mb-16">
        <h3 class="docs-prop-header text-secondary">
          <a href="#use-snapping-extension" aria-label="Link to useSnappingExtension section">
            useSnappingExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Aligns the viewport to an item when scrolling stops, following the <code>snap</code> prop.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          :lang="docs.extensions.lang"
          :code="extensionSnippet('useSnappingExtension')"
          plain
        />

        <h4 id="parameters-8" class="docs-prop-subheader">
          <a href="#parameters-8" aria-label="Link to Parameters section">
            Parameters
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <p>This extension does not accept any parameters.</p>
        </div>

        <h4 id="behavior-2" class="docs-prop-subheader">
          <a href="#behavior-2" aria-label="Link to Behavior section">
            Behavior
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <ul class="list-disc ps-5 space-y-1">
            <li>Hooks into <code>onScrollEnd</code> lifecycle event.</li>
            <li>Resolves the snap target with the <code>resolveSnap</code> utility.</li>
            <li>Uses <code><a :href="docsAnchorHref('method-scrolltoindex')" class="link link-primary">scrollToIndex</a></code> with <code>behavior: 'smooth'</code> to perform the snap.</li>
            <li>Automatically ignores items larger than the viewport to prevent infinite jumping.</li>
          </ul>
        </div>
      </section>

      <!-- useStickyExtension -->
      <section id="use-sticky-extension" class="mb-16">
        <h3 class="docs-prop-header text-secondary">
          <a href="#use-sticky-extension" aria-label="Link to useStickyExtension section">
            useStickyExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Sticky rows and columns, driven by the <code>stickyIndices</code>, <code>stickyHeader</code> and <code>stickyFooter</code> props. The extension owns the pinning: it keeps the nearest sticky item above the window rendered through <code>includeIndices</code> and computes <code>isStickyActive</code>/<code>stickyOffset</code> for the items in view. Without it, <code>stickyIndices</code> still reserves the layout offsets but nothing pins.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          :lang="docs.extensions.lang"
          :code="extensionSnippet('useStickyExtension')"
          plain
        />

        <h4 id="parameters-9" class="docs-prop-subheader">
          <a href="#parameters-9" aria-label="Link to Parameters section">
            Parameters
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <p>This extension does not accept any parameters.</p>
        </div>

        <h4 id="behavior-3" class="docs-prop-subheader">
          <a href="#behavior-3" aria-label="Link to Behavior section">
            Behavior
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <ul class="list-disc ps-5 space-y-1">
            <li>Sticky items stick below the sticky header (and above the sticky footer): activation and the pushing effect are measured from the sticky start/end offsets (<code>stickyStartX</code>/<code>stickyStartY</code> on <a :href="docsAnchorHref('sticky-params')" class="link link-primary">StickyParams</a>).</li>
            <li>Supports both horizontal and vertical stickiness.</li>
          </ul>
        </div>
      </section>

      <!-- useInfiniteLoadingExtension -->
      <section id="use-infinite-loading-extension" class="mb-16">
        <h3 class="docs-prop-header text-secondary">
          <a href="#use-infinite-loading-extension" aria-label="Link to useInfiniteLoadingExtension section">
            useInfiniteLoadingExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Calls back once the scroll position comes within the configured distance of the end, so you can append the next page of items.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          :lang="docs.extensions.lang"
          :code="extensionInfiniteSnippet()"
          plain
        />

        <h4 id="parameters-10" class="docs-prop-subheader">
          <a href="#parameters-10" aria-label="Link to Parameters section">
            Parameters
          </a>
        </h4>
        <div class="docs-table-container mb-8 text-base-content/80 text-xs @4xl:text-sm">
          <table class="docs-table">
            <thead>
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code>onLoad</code></td>
                <td><code>(axis: 'vertical' | 'horizontal', details: <a :href="docsAnchorHref('load-details')" class="link link-primary">LoadDetails</a>) =&gt; void</code></td>
                <td>Callback triggered when a threshold is met. <code>details.velocity</code> is the scroll velocity along the axis in VU per millisecond and <code>details.direction</code> the travel direction (<code>'start' | 'end' | null</code>).</td>
              </tr>
              <tr>
                <td><code>flingVelocity</code> <span class="badge badge-sm badge-outline opacity-50 ms-1 whitespace-nowrap">Default <code>2</code></span></td>
                <td><code>number</code></td>
                <td>While the axis moves faster than this (VU/ms) the callback is skipped and fires once the scroll slows below it, so a fling cannot load several pages in one gesture.</td>
              </tr>
              <tr>
                <td><code>preload</code> <span class="badge badge-sm badge-outline opacity-50 ms-1 whitespace-nowrap">Default <code>0</code></span></td>
                <td><code>number</code></td>
                <td>Extra distance in VU added to the <code>loadDistance</code> threshold, but only while the travel direction points at the end being checked - scrolling back towards the start does not load the next page earlier.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 id="behavior-4" class="docs-prop-subheader">
          <a href="#behavior-4" aria-label="Link to Behavior section">
            Behavior
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <ul class="list-disc ps-5 space-y-1">
            <li>Watches <code>scrollDetails</code> reactively and reports the velocity and travel direction it observed to <code>onLoad</code>.</li>
            <li>Respects the <code>loadDistance</code> and <code>loading</code> props from the component.</li>
            <li>Prevents duplicate triggers while <code>loading</code> is true.</li>
            <li>Skips the callback while the axis is flinging faster than <code>flingVelocity</code> (default <code>2</code> VU/ms) and fires once it slows down.</li>
            <li>Extends the threshold by <code>preload</code> (VU, default <code>0</code>) only while the travel direction points at the end being checked.</li>
            <li>Fires as soon as the threshold is reached - including while a programmatic scroll (scrollbar drag, PageDown/End) is still settling - so the loading indicator appears promptly and is not skipped.</li>
          </ul>
        </div>
      </section>

      <!-- usePrependRestorationExtension -->
      <section id="use-prepend-restoration-extension" class="mb-16">
        <h3 class="docs-prop-header text-secondary">
          <a href="#use-prepend-restoration-extension" aria-label="Link to usePrependRestorationExtension section">
            usePrependRestorationExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Keeps the visible position when items are prepended to the front of <code>items</code> - what chat and log views need, so the reader stays where they were while older entries load above.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          :lang="docs.extensions.lang"
          :code="extensionSnippet('usePrependRestorationExtension')"
          plain
        />

        <h4 id="parameters-11" class="docs-prop-subheader">
          <a href="#parameters-11" aria-label="Link to Parameters section">
            Parameters
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <p>This extension does not accept any parameters.</p>
        </div>

        <h4 id="behavior-5" class="docs-prop-subheader">
          <a href="#behavior-5" aria-label="Link to Behavior section">
            Behavior
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <ul class="list-disc ps-5 space-y-1">
            <li>Compares new items with previous items to detect prepended count.</li>
            <li>Calculates the height (or width) of prepended items.</li>
            <li>Uses <code><a :href="docsAnchorHref('method-handlescrollcorrection')" class="link link-primary">handleScrollCorrection</a></code> to silently adjust the scroll position before the next frame.</li>
          </ul>
        </div>
      </section>

      <!-- useSnapshotsExtension -->
      <section id="use-snapshots-extension" class="mb-16">
        <h3 class="docs-prop-header text-secondary">
          <a href="#use-snapshots-extension" aria-label="Link to useSnapshotsExtension section">
            useSnapshotsExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Keeps the visible position across a save/restore cycle. <code>save()</code> captures it, <code>restore()</code>
            brings it back - immediately, or on a later visit when a persistent storage is configured - and
            <code>clear()</code> drops both the in-memory snapshot and the stored entry. A snapshot only records the
            first visible index, the offset inside that item (VU) and the item count it was taken with, so it stays
            small and portable.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          :lang="docs.extensions.lang"
          :code="extensionSnapshotsSnippet()"
          plain
        />

        <h4 id="parameters-13" class="docs-prop-subheader">
          <a href="#parameters-13" aria-label="Link to Parameters section">
            Parameters
          </a>
        </h4>
        <div class="docs-table-container mb-8 text-base-content/80 text-xs @4xl:text-sm">
          <table class="docs-table">
            <thead>
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code>storage</code> <span class="badge badge-sm badge-outline opacity-50 ms-1 whitespace-nowrap">Default <code>'memory'</code></span></td>
                <td><code>'memory' | 'session' | 'local' | Storage</code></td>
                <td>Where snapshots are persisted. <code>'memory'</code> keeps them inside the extension for the lifetime of the page; <code>'session'</code> / <code>'local'</code> use <code>sessionStorage</code> / <code>localStorage</code>; any other value must implement the <code>Storage</code> interface. A storage that is unavailable (SSR, privacy mode, quota exceeded) falls back to memory without throwing.</td>
              </tr>
              <tr>
                <td><code>key</code> <span class="badge badge-sm badge-outline opacity-50 ms-1 whitespace-nowrap">Default <code>'virtual-scroll:snapshot'</code></span></td>
                <td><code>string</code></td>
                <td>Storage key used by <code>'session'</code>, <code>'local'</code> and a custom <code>Storage</code>. Ignored in <code>'memory'</code> mode.</td>
              </tr>
              <tr>
                <td><code>autoSave</code> <span class="badge badge-sm badge-outline opacity-50 ms-1 whitespace-nowrap">Default <code>false</code></span></td>
                <td><code>boolean</code></td>
                <td>Save on every scroll end (keeping the snapshot in memory too), so you do not have to call <code>save()</code> yourself.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 id="return-value-13" class="docs-prop-subheader">
          <a href="#return-value-13" aria-label="Link to Return Value section">
            Return Value
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 text-base-content/80">
          <p>
            On top of the <a href="#extension-contract" class="link link-primary">extension contract</a> (its
            <code>name</code> is <code>'snapshots'</code>) the extension adds:
          </p>
        </div>
        <div class="docs-table-container mb-8 text-base-content/80 text-xs @4xl:text-sm">
          <table class="docs-table">
            <thead>
              <tr><th class="w-1/4">Member</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="docs-prop-name">save</code></td>
                <td><code>() =&gt; <a :href="docsAnchorHref('scroll-snapshot')" class="link link-primary">ScrollSnapshot</a></code></td>
                <td>Capture the current scroll position, keep it in memory and persist it when a storage is configured; returns the captured snapshot.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">restore</code></td>
                <td><code>(snapshot?: ScrollSnapshot | null) =&gt; boolean</code></td>
                <td>Scroll back to the given snapshot, or to the last saved one when omitted. Returns <code>false</code> without scrolling when the snapshot is missing or invalid, or when its <code>total</code> no longer matches the item count.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">clear</code></td>
                <td><code>() =&gt; void</code></td>
                <td>Drop the in-memory snapshot and the stored entry.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 id="behavior-7" class="docs-prop-subheader">
          <a href="#behavior-7" aria-label="Link to Behavior section">
            Behavior
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <ul class="list-disc ps-5 space-y-1">
            <li>Scrolls back through the engine's scroll API, so the restored position is expressed in the same first-visible-index plus in-item offset terms that were captured.</li>
            <li>Refuses a snapshot whose <code>total</code> no longer matches the item count: a list that changed shape falls back to its normal start position instead of jumping to an unrelated index.</li>
            <li>Ignores anything that is not a usable snapshot (missing or non-numeric <code>index</code>/<code>offset</code>/<code>total</code>), including a corrupted stored entry.</li>
            <li>Restore after the items are back: the count check runs against the current list, so a snapshot taken with 100 items is refused while the list is still loading (or has grown or shrunk) and accepted once it holds 100 items again.</li>
            <li>A blocked or full storage is not fatal - the extension keeps working from memory.</li>
          </ul>
        </div>
      </section>

      <!-- useCoordinateScalingExtension -->
      <section id="use-coordinate-scaling-extension">
        <h3 class="docs-prop-header text-secondary">
          <a href="#use-coordinate-scaling-extension" aria-label="Link to useCoordinateScalingExtension section">
            useCoordinateScalingExtension
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            Lets a list scroll far past the browser's element size limit (roughly 10M to 30M px) by scaling the display coordinates, so virtual content can span billions of pixels.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8"
          :lang="docs.extensions.lang"
          :code="extensionSnippet('useCoordinateScalingExtension')"
          plain
        />

        <h4 id="parameters-12" class="docs-prop-subheader">
          <a href="#parameters-12" aria-label="Link to Parameters section">
            Parameters
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <p>This extension does not accept any parameters.</p>
        </div>

        <h4 id="behavior-6" class="docs-prop-subheader">
          <a href="#behavior-6" aria-label="Link to Behavior section">
            Behavior
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-6 text-base-content/80">
          <ul class="list-disc ps-5 space-y-1">
            <li>Calculates <code>scaleX</code> and <code>scaleY</code> factors when total size exceeds browser limits.</li>
            <li>Transparently maps physical scroll events to virtual positions.</li>
            <li>Automatically disabled when using <code>window</code> as the container (as the browser handles body scrolling differently).</li>
          </ul>
        </div>
      </section>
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
